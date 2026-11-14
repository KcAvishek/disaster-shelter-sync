
const express = require('express');
const { performance } = require('node:perf_hooks');
const pool = require('../db');

const { resolveLWW } = require('../sync/lww');
const { mergeFieldUpdates } = require('../sync/fieldMerge');
const { simulateNetwork } = require('../sync/networkSimulator');

const router = express.Router();

router.post('/compare', async (req, res) => {
    const {
        shelterId,
        datasetKey,
        networkProfile,
        initialReport,
        updates,
        expectedFinalState,
        failedUpdateIndexes = []
    } = req.body || {};

    // Step 1: Validate the request
    if (
        !Number.isInteger(shelterId) ||
        !datasetKey ||
        !['STABLE', 'INTERMITTENT', 'OFFLINE_RECONNECT', 'PACKET_LOSS'].includes(networkProfile) ||
        !initialReport ||
        typeof initialReport !== 'object' ||
        Array.isArray(initialReport) ||
        !Array.isArray(updates) ||
        updates.length === 0 ||
        !expectedFinalState ||
        typeof expectedFinalState !== 'object' ||
        Array.isArray(expectedFinalState)
    ) {
        return res.status(400).json({
            message: 'Invalid request. Check shelterId, datasetKey, networkProfile, initialReport, updates and expectedFinalState.'
        });
    }

    // Step 2: Validate failed update indexes
    if (
        !Array.isArray(failedUpdateIndexes) ||
        failedUpdateIndexes.some(
            index =>
                !Number.isInteger(index) ||
                index < 0 ||
                index >= updates.length
        )
    ) {
        return res.status(400).json({
            message: 'failedUpdateIndexes must contain valid update indexes.'
        });
    }

    // Step 3: Validate individual updates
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
        // Step 4: Simulate network delivery
        const networkResult = await simulateNetwork(
            updates,
            networkProfile,
            { failedUpdateIndexes }
        );

        const deliveredUpdates = networkResult.deliveredUpdates;
        const networkMetrics = networkResult.metrics;

        // Step 5: Run LWW
        let lwwState = {
            clientId: 'SERVER_BASELINE',
            clientUpdatedAt: '1970-01-01T00:00:00.000Z',
            report: { ...initialReport }
        };

        const lwwStart = performance.now();

        for (const update of deliveredUpdates) {
            lwwState = resolveLWW(lwwState, update);
        }

        const lwwLatency = performance.now() - lwwStart;

        // Step 6: Run Field-Level Merge
        let fieldMergeState = {
            values: { ...initialReport },
            metadata: {}
        };

        const mergeStart = performance.now();

        for (const update of deliveredUpdates) {
            fieldMergeState = mergeFieldUpdates(
                fieldMergeState,
                update
            );
        }

        const mergeLatency = performance.now() - mergeStart;

        // Step 7: Count conflicting fields
        const fieldUpdateCounts = {};

        for (const update of deliveredUpdates) {
            for (const field of Object.keys(update.changedFields)) {
                fieldUpdateCounts[field] =
                    (fieldUpdateCounts[field] || 0) + 1;
            }
        }

        const conflictCount = Object.values(fieldUpdateCounts)
            .filter(count => count > 1).length;

        // Step 8: Compare actual state against expected state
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

        // Step 9: Save results to PostgreSQL
        client = await pool.connect();

        try {
            await client.query('BEGIN');

            for (const update of deliveredUpdates) {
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

            for (const result of results) {
                const run = await client.query(
                    `INSERT INTO sync_runs
                    (dataset_key, algorithm, network_profile, network_metrics)
                    VALUES ($1, $2, $3, $4)
                    RETURNING id`,
                    [
                        datasetKey,
                        result.algorithm,
                        networkProfile,
                        JSON.stringify(networkMetrics)
                    ]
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

        // Step 10: Return results
        res.json({
            message: 'Synchronisation comparison completed and saved to PostgreSQL.',
            networkMetrics,
            updatesReceived: updates.length,
            updatesProcessed: deliveredUpdates.length,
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
