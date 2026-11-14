
const { simulateNetwork } = require('./networkSimulator');

const updates = [
    { clientId: 'ClientA', changedFields: { occupied_population: 65 } },
    { clientId: 'ClientB', changedFields: { available_food: 150 } }
];

async function runTests() {
    for (const profile of [
        'STABLE',
        'INTERMITTENT',
        'OFFLINE_RECONNECT'
    ]) {
        console.log(`\nTesting ${profile}...`);

        const result = await simulateNetwork(updates, profile);

        console.log('Metrics:', result.metrics);

        if (result.deliveredUpdates.length !== updates.length) {
    throw new Error(`${profile}: Not all updates were delivered.`);
}

if (profile === 'INTERMITTENT') {
    if (result.metrics.interruptedUpdates !== 1) {
        throw new Error('INTERMITTENT: Expected 1 interruption.');
    }

    if (result.metrics.retryAttempts !== 1) {
        throw new Error('INTERMITTENT: Expected 1 retry.');
    }
}

        console.log(`${profile}: PASSED`);
    }
}

runTests().catch(error => {
    console.error('Test failed:', error.message);
    process.exitCode = 1;
});
