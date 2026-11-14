
const { simulateNetwork } = require('./networkSimulator');

const updates = [
    { clientId: 'ClientA', changedFields: { occupied_population: 65 } },
    { clientId: 'ClientB', changedFields: { available_food: 150 } }
];

async function runTests() {
    console.log('TESTING PACKET LOSS');
    console.log('===================');

    // Test 1: No updates fail
    const noLoss = await simulateNetwork(
        updates,
        'PACKET_LOSS'
    );

    console.log('\nTest 1: No packet loss');
    console.log('Delivered:', noLoss.metrics.updatesDelivered);
    console.log('Interrupted:', noLoss.metrics.interruptedUpdates);

    if (
        noLoss.metrics.updatesDelivered !== 2 ||
        noLoss.metrics.interruptedUpdates !== 0
    ) {
        throw new Error('No packet loss test failed.');
    }

    // Test 2: Second update fails
    const oneLoss = await simulateNetwork(
        updates,
        'PACKET_LOSS',
        { failedUpdateIndexes: [1] }
    );

    console.log('\nTest 2: Second update lost');
    console.log('Delivered:', oneLoss.metrics.updatesDelivered);
    console.log('Interrupted:', oneLoss.metrics.interruptedUpdates);

    if (
        oneLoss.metrics.updatesDelivered !== 1 ||
        oneLoss.metrics.interruptedUpdates !== 1 ||
        oneLoss.deliveredUpdates[0].clientId !== 'ClientA'
    ) {
        throw new Error('Single packet loss test failed.');
    }

    // Test 3: Both updates fail
    const totalLoss = await simulateNetwork(
        updates,
        'PACKET_LOSS',
        { failedUpdateIndexes: [0, 1] }
    );

    console.log('\nTest 3: Both updates lost');
    console.log('Delivered:', totalLoss.metrics.updatesDelivered);
    console.log('Interrupted:', totalLoss.metrics.interruptedUpdates);

    if (
        totalLoss.metrics.updatesDelivered !== 0 ||
        totalLoss.metrics.interruptedUpdates !== 2
    ) {
        throw new Error('Total packet loss test failed.');
    }

    console.log('\nALL PACKET LOSS TESTS PASSED.');
}

runTests().catch(error => {
    console.error('TEST FAILED:', error.message);
    process.exitCode = 1;
});
