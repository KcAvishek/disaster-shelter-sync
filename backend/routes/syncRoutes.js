
const express = require('express');
const { performance } = require('node:perf_hooks');
const pool = require('../db');

const { resolveLWW } = require('../sync/lww');
const { mergeFieldUpdates } = require('../sync/fieldMerge');

const router = express.Router();

router.post('/compare', async (req, res) => {
    const {
        shelterId,
        datasetKey,
        networkProfile,
        initialReport,
        updates,
        expectedFinalState
    } = req.body;

    // Validate the request
    if (
        !Number.isInteger(shelterId) ||
        !datasetKey ||
        !['STABLE', 'INTERMITTENT', 'OFFLINE_RECONNECT'].includes(networkProfile) ||
        !initialReport ||
        !Array.isArray(updates) ||
        updates.length === 0 ||
        !expectedFinalState
    ) {
        return res.status(400).json({
            message: 'Invalid request. Check shelterId, datasetKey, networkProfile, initialReport, updates and expectedFinalState.'
        });
    }

    for (const update of updates) {
        if (
            !update.clientId ||
            !update.clientUpdatedAt ||
            Number.isNaN(new Date(update.clientUpdatedAt).getTime()) ||
            !update.report ||
            !update.changedFields ||
            typeof update.changedFields !== 'object' ||
            Array.isArray(update.changedFields)
        ) {
            return res.status(400).json({
                message: 'Each update must have a valid clientId, clientUpdatedAt, report and changedFields.'
            });
        }
    }

    let client;

    try {
        // Run LWW and measure its processing time
        let lwwState = {
            clientId: 'SERVER_BASELINE',
            clientUpdatedAt: '1970-01-01T00:00:00.000Z',
            report: { ...initialReport }
        };

        const lwwStart = performance.now();

        for (const update of updates) {
            lwwState = resolveLWW(lwwState, update);
        }

        const lwwLatency = performance.now() - lwwStart;

        // Run Field-Level Merge and measure its processing time
        let fieldMergeState = {
            values: { ...initialReport },
            metadata: {}
        };

        const mergeStart = performance.now();

        for (const update of updates) {
            fieldMergeState = mergeFieldUpdates(
                fieldMergeState,
                update
            );
        }

        const mergeLatency = performance.now() - mergeStart;

        // Count fields updated by more than one client
        const fieldUpdateCounts = {};

        for (const update of updates) {
            for (const field of Object.keys(update.changedFields)) {
                fieldUpdateCounts[field] =
                    (fieldUpdateCounts[field] || 0) + 1;
            }
        }

        const conflictCount = Object.values(fieldUpdateCounts)
            .filter(count => count > 1).length;

        // Count differences from the supplied ground truth
        function countDataLoss(actualState) {
            return Object.keys(expectedFinalState).filter(
                field => actualState[field] !== expectedFinalState[field]
            ).length;
        }

        const results = [
            {
                algorithm: 'LWW',
                actualState: lwwState.report,
                latency: lwwLatency
            },
            {
                algorithm: 'FIELD_LEVEL_MERGE',
                actualState: fieldMergeState.values,
                latency: mergeLatency
            }
        ];

        // Save all records in one database transaction
        client = await pool.connect();

        try {
            await client.query('BEGIN');

            // Save incoming updates once, not once per algorithm
            for (const update of updates) {
                await client.query(
                    `INSERT INTO report_updates
                    (shelter_id, dataset_key, client_id,
                     changed_fields, client_updated_at)
                    VALUES ($1, $2, $3, $4, $5)`,
                    [
                        shelterId,
                        datasetKey,
                        update.clientId,
                        JSON.stringify(update.changedFields),
                        update.clientUpdatedAt
                    ]
                );
            }

            // Save one experiment run and result per algorithm
            for (const result of results) {
                const run = await client.query(
                    `INSERT INTO sync_runs
                    (dataset_key, algorithm, network_profile)
                    VALUES ($1, $2, $3)
                    RETURNING id`,
                    [datasetKey, result.algorithm, networkProfile]
                );

                const runId = run.rows[0].id;

                await client.query(
                    `INSERT INTO sync_results
                    (sync_run_id, shelter_id, expected_final_state,
                     actual_final_state, conflict_count,
                     data_loss_count, sync_latency_ms)
                    VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                    [
                        runId,
                        shelterId,
                        JSON.stringify(expectedFinalState),
                        JSON.stringify(result.actualState),
                        conflictCount,
                        countDataLoss(result.actualState),
                        result.latency
                    ]
                );

                await client.query(
                    `UPDATE sync_runs
                    SET completed_at = CURRENT_TIMESTAMP
                    WHERE id = $1`,
                    [runId]
                );

                result.runId = runId;
                result.dataLossCount = countDataLoss(result.actualState);
            }

            await client.query('COMMIT');

        } catch (databaseError) {
            await client.query('ROLLBACK');
            throw databaseError;
        }

        res.json({
            message: 'Synchronisation comparison completed and saved to PostgreSQL.',
            updatesProcessed: updates.length,
            conflictCount,
            results,
            fieldMetadata: fieldMergeState.metadata
        });

    } catch (error) {
        console.error('Synchronisation comparison error:', error.message);

        res.status(500).json({
            message: 'Synchronisation comparison failed.',
            error: error.message
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

module.exports = router;
