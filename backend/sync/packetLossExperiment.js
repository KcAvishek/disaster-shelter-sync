
const API_URL = 'http://localhost:5000/api/sync/compare';

async function runExperiment() {
    console.log('PACKET LOSS EXPERIMENT');
    console.log('======================');

    for (let trial = 1; trial <= 10; trial++) {
        const failedIndex = trial % 2 === 1 ? 1 : 0;

        const requestBody = {
            shelterId: 6,
            datasetKey: `FEMA_368579_PACKET_LOSS_TRIAL_${String(trial).padStart(2, '0')}`,
            networkProfile: 'PACKET_LOSS',
            failedUpdateIndexes: [failedIndex],

            initialReport: {
                shelter_id: 368579,
                occupied_population: 28,
                available_food: 200,
                available_water: 300
            },

            updates: [
                {
                    clientId: 'ClientA',
                    clientUpdatedAt: '2026-11-13T10:05:00Z',
                    report: {
                        shelter_id: 368579,
                        occupied_population: 65,
                        available_food: 200,
                        available_water: 300
                    },
                    changedFields: {
                        occupied_population: 65
                    }
                },
                {
                    clientId: 'ClientB',
                    clientUpdatedAt: '2026-11-13T10:07:00Z',
                    report: {
                        shelter_id: 368579,
                        occupied_population: 28,
                        available_food: 150,
                        available_water: 300
                    },
                    changedFields: {
                        available_food: 150
                    }
                }
            ],

            expectedFinalState: {
                shelter_id: 368579,
                occupied_population: 65,
                available_food: 150,
                available_water: 300
            }
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(result));
        }

        console.log(`\nTrial ${trial} — lost update index ${failedIndex}`);

        for (const algorithmResult of result.results) {
            console.log(
                algorithmResult.algorithm,
                '| Data loss:',
                algorithmResult.dataLossCount,
                '| Actual:',
                JSON.stringify(algorithmResult.actualState)
            );
        }
    }

    console.log('\nALL 10 TRIALS COMPLETED.');
}

runExperiment().catch(error => {
    console.error('EXPERIMENT FAILED:', error.message);
    process.exitCode = 1;
});
