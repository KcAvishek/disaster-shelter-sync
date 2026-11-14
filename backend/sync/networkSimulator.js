
const wait = (milliseconds) =>
    new Promise(resolve => setTimeout(resolve, milliseconds));

async function simulateNetwork(updates, networkProfile) {
    if (!Array.isArray(updates) || updates.length === 0) {
        throw new Error('A non-empty updates array is required.');
    }

    const deliveredUpdates = [];
    let simulatedNetworkLatencyMs = 0;
    let queuedUpdates = 0;
    let reconnectDelayMs = 0;
    let interruptedUpdates = 0;
    let retryAttempts = 0;

    if (networkProfile === 'STABLE') {
        for (const update of updates) {
            const delay = 20;

            await wait(delay);
            simulatedNetworkLatencyMs += delay;
            deliveredUpdates.push(update);
        }

    } else if (networkProfile === 'INTERMITTENT') {
        for (let i = 0; i < updates.length; i++) {
            // Simulate an interruption on every second update.
            if ((i + 1) % 2 === 0) {
                interruptedUpdates++;

                // First delivery attempt fails during the outage.
                const outageDelay = 700;
                await wait(outageDelay);
                simulatedNetworkLatencyMs += outageDelay;

                // Retry after the connection becomes available.
                retryAttempts++;

                const retryDelay = 100;
                await wait(retryDelay);
                simulatedNetworkLatencyMs += retryDelay;

                deliveredUpdates.push(updates[i]);

            } else {
                const delay = 100;

                await wait(delay);
                simulatedNetworkLatencyMs += delay;
                deliveredUpdates.push(updates[i]);
            }
        }

    } else if (networkProfile === 'OFFLINE_RECONNECT') {
        // Updates wait in a temporary in-memory queue.
        queuedUpdates = updates.length;

        reconnectDelayMs = 1000;
        await wait(reconnectDelayMs);
        simulatedNetworkLatencyMs += reconnectDelayMs;

        for (const update of updates) {
            const delay = 20;

            await wait(delay);
            simulatedNetworkLatencyMs += delay;
            deliveredUpdates.push(update);
        }

        queuedUpdates = 0;

    } else {
        throw new Error('Unsupported network profile.');
    }

    return {
        deliveredUpdates,
        metrics: {
            networkProfile,
            updatesSent: updates.length,
            updatesDelivered: deliveredUpdates.length,
            queuedUpdates,
            interruptedUpdates,
            retryAttempts,
            reconnectDelayMs,
            simulatedNetworkLatencyMs
        }
    };
}

module.exports = { simulateNetwork };
