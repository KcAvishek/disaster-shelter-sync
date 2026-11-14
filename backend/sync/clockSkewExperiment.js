
const OFFSETS_MINUTES = [0, 1, 2, 3, 5, 10, 15];
const TRIALS_PER_OFFSET = 10;

const API_URL = 'http://localhost:5000/api/sync/compare';

const shelterId = 6;

const initialReport = {
    shelter_id: 368579,
    occupied_population: 28,
    available_food: 200,
    available_water: 300
};

const expectedFinalState = {
    shelter_id: 368579,
    occupied_population: 65,
    available_food: 200,
    available_water: 300
};

function createUpdates(offsetMinutes) {
    // Client B updates first at 10:05.
    const clientBTime = new Date('2026-11-13T10:05:00Z');

    // Client A updates later at 10:07.
    // Its clock may be slow by the selected offset.
    const clientAActualTime = new Date('2026-11-13T10:07:00Z');

    const clientARecordedTime = new Date(
        clientAActualTime.getTime() - offsetMinutes * 60 * 1000
    );

    const clientB = {
        clientId: 'ClientB',
        clientUpdatedAt: clientBTime.toISOString(),
        report: {
            ...initialReport,
            occupied_population: 50
        },
        changedFields: {
            occupied_population: 50
        }
    };

    const clientA = {
        clientId: 'ClientA',
        clientUpdatedAt: clientARecordedTime.toISOString(),
        report: {
            ...initialReport,
            occupied_population: 65
        },
        changedFields: {
            occupied_population: 65
        }
    };

    // Send B first, then A, matching the real event order.
    return [clientB, clientA];
}

async function runExperiment() {
    console.log('CLOCK SKEW EXPERIMENT');
    console.log('=====================');
    console.log(`Trials per offset: ${TRIALS_PER_OFFSET}`);

    for (const offset of OFFSETS_MINUTES) {
        console.log(`\nTesting ${offset}-minute clock offset...`);

        for (let trial = 1; trial <= TRIALS_PER_OFFSET; trial++) {
            const datasetKey =
                `FEMA_368579_CLOCK_CONTROL_${offset}MIN_TRIAL_${String(trial).padStart(2, '0')}`;

            const requestBody = {
                shelterId,
                datasetKey,
                networkProfile: 'STABLE',
                initialReport,
                updates: createUpdates(offset),
                expectedFinalState
            };

            try {
                const response = await fetch(API_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestBody)
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || `HTTP ${response.status}`
                    );
                }

                const lww = result.results.find(
                    item => item.algorithm === 'LWW'
                );

                const fieldMerge = result.results.find(
                    item => item.algorithm === 'FIELD_LEVEL_MERGE'
                );

                console.log(
                    `Trial ${trial}: ` +
                    `LWW loss=${lww.dataLossCount}, ` +
                    `Field merge loss=${fieldMerge.dataLossCount}, ` +
                    `LWW population=${lww.actualState.occupied_population}, ` +
                    `Field merge population=${fieldMerge.actualState.occupied_population}`
                );

            } catch (error) {
                console.error(
                    `FAILED: ${datasetKey}: ${error.message}`
                );

                throw error;
            }
        }
    }

    console.log('\nALL CLOCK SKEW EXPERIMENTS COMPLETED.');
}

runExperiment().catch(error => {
    console.error('\nEXPERIMENT STOPPED:', error.message);
    process.exitCode = 1;
});
