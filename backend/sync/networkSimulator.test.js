
const { simulateNetwork } = require('./networkSimulator');

const updates = [
    { clientId: 'ClientA', changedFields: { occupied_population: 65 } },
    { clientId: 'ClientB', changedFields: { available_food: 150 } }
];

const fourUpdates = [
    ...updates,
    { clientId: 'ClientC', changedFields: { available_water: 400 } },
    { clientId: 'ClientD', changedFields: { occupied_population: 80 } }
];

async function expectError(testName, operation, expectedMessage) {
    try {
        await operation();
        throw new Error(`${testName}: Expected an error but none occurred.`);
    } catch (error) {
        if (error.message !== expectedMessage) {
            throw error;
        }

        console.log(`${testName}: PASSED`);
    }
}

async function runTests() {

    // Test all three network profiles with two updates.
    for (const profile of [
        'STABLE',
        'INTERMITTENT',
        'OFFLINE_RECONNECT'
    ]) {
        console.log(`\nTesting ${profile}...`);

        const result = await simulateNetwork(updates, profile);

        console.log('Metrics:', result.metrics);

        if (result.deliveredUpdates.length !== 2) {
            throw new Error(`${profile}: Expected 2 delivered updates.`);
        }

        if (result.metrics.updatesSent !== 2) {
            throw new Error(`${profile}: Incorrect sent count.`);
        }

        if (result.metrics.updatesDelivered !== 2) {
            throw new Error(`${profile}: Incorrect delivered count.`);
        }

        if (profile === 'STABLE') {
            if (result.metrics.retryAttempts !== 0) {
                throw new Error('STABLE: Unexpected retry.');
            }

            if (result.metrics.simulatedNetworkLatencyMs !== 40) {
                throw new Error('STABLE: Incorrect latency.');
            }
        }

        if (profile === 'INTERMITTENT') {
            if (result.metrics.interruptedUpdates !== 1) {
                throw new Error('INTERMITTENT: Expected 1 interruption.');
            }

            if (result.metrics.retryAttempts !== 1) {
                throw new Error('INTERMITTENT: Expected 1 retry.');
            }
        }

        if (profile === 'OFFLINE_RECONNECT') {
            if (result.metrics.reconnectDelayMs !== 1000) {
                throw new Error('OFFLINE_RECONNECT: Incorrect reconnect delay.');
            }

            if (result.metrics.queuedUpdates !== 0) {
                throw new Error('OFFLINE_RECONNECT: Queue was not cleared.');
            }
        }

        console.log(`${profile}: PASSED`);
    }

    // Test a larger batch of four updates.
    console.log('\nTesting INTERMITTENT with four updates...');

    const batchResult = await simulateNetwork(
        fourUpdates,
        'INTERMITTENT'
    );

    if (batchResult.deliveredUpdates.length !== 4) {
        throw new Error('Four-update test: Not all updates were delivered.');
    }

    if (batchResult.metrics.interruptedUpdates !== 2) {
        throw new Error('Four-update test: Expected 2 interruptions.');
    }

    if (batchResult.metrics.retryAttempts !== 2) {
        throw new Error('Four-update test: Expected 2 retries.');
    }

    console.log('Four-update intermittent test: PASSED');

    // Test empty updates.
    await expectError(
        'Empty updates test',
        () => simulateNetwork([], 'STABLE'),
        'A non-empty updates array is required.'
    );

    // Test unsupported network profile.
    await expectError(
        'Invalid profile test',
        () => simulateNetwork(updates, 'UNKNOWN'),
        'Unsupported network profile.'
    );

    console.log('\nALL NETWORK SIMULATOR TESTS PASSED');
}

runTests().catch(error => {
    console.error('Test failed:', error.message);
    process.exitCode = 1;
});
