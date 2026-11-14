
const wait = (milliseconds) =>
    new Promise(resolve => setTimeout(resolve, milliseconds));

// Simulate one transmission attempt.
async function transmitUpdate(update, connected, delay) {
    await wait(delay);

    if (!connected) {
        return {
            delivered: false,
            update: null
        };
    }

    return {
        delivered: true,
        update
    };
}

async function simulateNetwork(updates, networkProfile, options = {}) {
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
            const result = await transmitUpdate(update, true, 20);

            simulatedNetworkLatencyMs += 20;

            if (result.delivered) {
                deliveredUpdates.push(result.update);
            }
        }

    } else if (networkProfile === 'INTERMITTENT') {

        for (let i = 0; i < updates.length; i++) {
            const update = updates[i];

            if ((i + 1) % 2 === 0) {
                const failedAttempt = await transmitUpdate(
                    update, false, 700
                );

                simulatedNetworkLatencyMs += 700;

                if (!failedAttempt.delivered) {
                    interruptedUpdates++;
                    retryAttempts++;

                    const retryResult = await transmitUpdate(
                        update, true, 100
                    );

                    simulatedNetworkLatencyMs += 100;

                    if (retryResult.delivered) {
                        deliveredUpdates.push(retryResult.update);
                    }
                }

            } else {
                const result = await transmitUpdate(
                    update, true, 100
                );

                simulatedNetworkLatencyMs += 100;

                if (result.delivered) {
                    deliveredUpdates.push(result.update);
                }
            }
        }

    } else if (networkProfile === 'OFFLINE_RECONNECT') {

        const offlineQueue = [...updates];

        queuedUpdates = offlineQueue.length;
        reconnectDelayMs = 1000;

        await wait(reconnectDelayMs);
        simulatedNetworkLatencyMs += reconnectDelayMs;

        for (const update of offlineQueue) {
            const result = await transmitUpdate(update, true, 20);

            simulatedNetworkLatencyMs += 20;

            if (result.delivered) {
                deliveredUpdates.push(result.update);
                queuedUpdates--;
            }
        }

    } else if (networkProfile === 'PACKET_LOSS') {

        const failedUpdateIndexes =
            options.failedUpdateIndexes || [];

        for (let i = 0; i < updates.length; i++) {
            const update = updates[i];

            const shouldFail = failedUpdateIndexes.includes(i);

            const result = await transmitUpdate(
                update,
                !shouldFail,
                100
            );

            simulatedNetworkLatencyMs += 100;

            if (result.delivered) {
                deliveredUpdates.push(result.update);
            } else {
                interruptedUpdates++;
            }
        }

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
