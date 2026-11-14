
const assert = require('node:assert/strict');
const { resolveLWW } = require('./lww');

function createUpdate(clientId, timestamp, population, food) {
    return {
        clientId,
        clientUpdatedAt: timestamp,
        report: {
            shelter_id: 368579,
            occupied_population: population,
            available_food: food,
            available_water: 300
        }
    };
}

// Test 1: Later timestamp wins
const clientA = createUpdate(
    'ClientA', '2026-11-13T10:05:00Z', 65, 200
);

const clientB = createUpdate(
    'ClientB', '2026-11-13T10:07:00Z', 50, 150
);

const normalWinner = resolveLWW(clientA, clientB);

assert.equal(normalWinner.clientId, 'ClientB');
assert.equal(normalWinner.report.occupied_population, 50);

console.log('Test 1 PASSED: Later timestamp wins.');

// Test 2: Clock skew causes an incorrect winner
const skewedClientA = createUpdate(
    'ClientA', '2026-11-13T10:00:00Z', 65, 200
);

const skewedClientB = createUpdate(
    'ClientB', '2026-11-13T10:05:00Z', 50, 150
);

const skewWinner = resolveLWW(skewedClientA, skewedClientB);

// LWW chooses B because its recorded timestamp is later.
// This is incorrect according to the actual event order.
assert.equal(skewWinner.clientId, 'ClientB');
assert.notEqual(skewWinner.report.occupied_population, 65);

console.log('Test 2 PASSED: Clock skew produces the expected incorrect winner.');

// Test 3: Equal timestamps use alphabetical client ID tie-break
const equalTimeA = createUpdate(
    'ClientA', '2026-11-13T10:10:00Z', 65, 200
);

const equalTimeB = createUpdate(
    'ClientB', '2026-11-13T10:10:00Z', 50, 150
);

const tieWinner = resolveLWW(equalTimeB, equalTimeA);

assert.equal(tieWinner.clientId, 'ClientA');

console.log('Test 3 PASSED: Equal timestamps use the client ID tie-break.');

// Test 4: Missing update must be rejected
assert.throws(
    () => resolveLWW(null, clientA),
    /Both updates are required/
);

console.log('Test 4 PASSED: Missing updates are rejected.');

console.log('\nALL LWW TESTS PASSED.');
