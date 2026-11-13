
/**
 * Field-Level Merge synchronisation.
 * Each field keeps its own timestamp and client ID.
 */

function mergeFieldUpdates(currentState, incomingUpdate) {
    if (!currentState || !incomingUpdate) {
        throw new Error('Both states are required.');
    }

    if (!incomingUpdate.changedFields || !incomingUpdate.clientId) {
        throw new Error('Invalid incoming update.');
    }

    const incomingTime = new Date(
        incomingUpdate.clientUpdatedAt
    ).getTime();

    if (Number.isNaN(incomingTime)) {
        throw new Error('Invalid update timestamp.');
    }

    const result = {
        values: { ...currentState.values },
        metadata: { ...currentState.metadata }
    };

    for (const [field, value] of Object.entries(incomingUpdate.changedFields)) {
        const existing = result.metadata[field];

        const incomingWins =
            !existing ||
            incomingTime > existing.timestamp ||
            (
                incomingTime === existing.timestamp &&
                incomingUpdate.clientId.localeCompare(existing.clientId) < 0
            );

        if (incomingWins) {
            result.values[field] = value;

            result.metadata[field] = {
                timestamp: incomingTime,
                clientId: incomingUpdate.clientId
            };
        }
    }

    return result;
}

module.exports = { mergeFieldUpdates };
