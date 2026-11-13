
/**
 * Last-Write-Wins synchronisation.
 *
 * Each update contains a complete shelter report snapshot.
 * The update with the latest client timestamp wins.
 * If timestamps are equal, the alphabetically first client ID wins.
 */

function resolveLWW(currentUpdate, incomingUpdate) {
    if (!currentUpdate || !incomingUpdate) {
        throw new Error('Both updates are required.');
    }

    if (!currentUpdate.report || !incomingUpdate.report) {
        throw new Error('Both updates must contain a complete report.');
    }

    if (!currentUpdate.clientId || !incomingUpdate.clientId) {
        throw new Error('Both updates must have a client ID.');
    }

    const currentTime = new Date(currentUpdate.clientUpdatedAt).getTime();
    const incomingTime = new Date(incomingUpdate.clientUpdatedAt).getTime();

    if (Number.isNaN(currentTime) || Number.isNaN(incomingTime)) {
        throw new Error('Both updates must have valid timestamps.');
    }

    // The update with the later timestamp wins.
    if (incomingTime > currentTime) {
        return incomingUpdate;
    }

    if (incomingTime < currentTime) {
        return currentUpdate;
    }

    // Equal timestamps: alphabetically first client ID wins.
    if (incomingUpdate.clientId.localeCompare(currentUpdate.clientId) < 0) {
        return incomingUpdate;
    }

    return currentUpdate;
}

module.exports = { resolveLWW };
