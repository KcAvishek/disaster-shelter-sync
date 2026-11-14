
const TRIALS = 10;
const API_URL = 'http://localhost:5000/api/sync/compare';

const initialReport = {
    shelter_id: 368579,
    occupied_population: 28,
    available_food: 200,
    available_water: 300
};

const expectedFinalState = {
    shelter_id: 368579,
    occupied_population: 80,
    available_food: 200,
    available_water: 300
};

const updates = [
    {
        clientId: 'ClientA',
        clientUpdatedAt: '2026-11-13T10:05:00Z',
        report: {
            ...initialReport,
            occupied_population: 65
        },
        changedFields: {
            occupied_population: 65
        }
    },
    {
        clientId: 'ClientB',
        clientUpdatedAt: '2026-11-13T10:07:00Z',
        report: {
            ...initialReport,
            occupied_population: 80
        },
        changedFields: {
            occupied_population: 80
        }
    }
];

async function runExperiment() {
    console.log('SAME-FIELD CONFLICT EXPERIMENT');
    console.log('==============================');

    for (let trial = 1; trial <= TRIALS; trial++) {
        const datasetKey =
            `FEMA_368579_SAME_FIELD_TRIAL_${String(trial).padStart(2, '0')}`;

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                shelterId: 6,
                datasetKey,
                networkProfile: 'STABLE',
                initialReport,
                updates,
                expectedFinalState
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                `${datasetKey}: ${result.message || response.status}`
            );
        }

        const lww = result.results.find(
            item => item.algorithm === 'LWW'
        );

        const merge = result.results.find(
            item => item.algorithm === 'FIELD_LEVEL_MERGE'
        );

        console.log(`\nTrial ${trial}`);
        console.log('LWW population:', lww.actualState.occupied_population);
        console.log('LWW data loss:', lww.dataLossCount);
        console.log('Field merge population:', merge.actualState.occupied_population);
        console.log('Field merge data loss:', merge.dataLossCount);
    }

    console.log('\nALL SAME-FIELD CONFLICT TRIALS COMPLETED.');
}

runExperiment().catch(error => {
    console.error('EXPERIMENT FAILED:', error.message);
    process.exitCode = 1;
});
