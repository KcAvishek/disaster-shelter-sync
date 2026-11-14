
const assert = require('node:assert/strict');
const { mergeFieldUpdates } = require('./fieldMerge');

// Test 1: Independent field updates must both be preserved.
let currentState = {
    values: {
        occupied_population: 50,
        available_food: 200,
        available_water: 300
    },
    metadata: {}
};

const clientA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    changedFields: { occupied_population: 65 }
};

const clientB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:07:00Z',
    changedFields: { available_food: 150 }
};

currentState = mergeFieldUpdates(currentState, clientA);
currentState = mergeFieldUpdates(currentState, clientB);

assert.equal(currentState.values.occupied_population, 65);
assert.equal(currentState.values.available_food, 150);
assert.equal(currentState.values.available_water, 300);

console.log('Test 1 PASSED: Independent field updates are preserved.');

// Test 2: Later timestamp wins a same-field conflict.
let conflictState = {
    values: { occupied_population: 50 },
    metadata: {}
};

const conflictA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    changedFields: { occupied_population: 65 }
};

const conflictB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:07:00Z',
    changedFields: { occupied_population: 80 }
};

conflictState = mergeFieldUpdates(conflictState, conflictA);
conflictState = mergeFieldUpdates(conflictState, conflictB);

assert.equal(conflictState.values.occupied_population, 80);
assert.equal(
    conflictState.metadata.occupied_population.clientId,
    'ClientB'
);

console.log('Test 2 PASSED: Later timestamp wins same-field conflict.');

// Test 3: Equal timestamps use alphabetical client ID tie-break.
let tieState = {
    values: { available_water: 300 },
    metadata: {}
};

const tieA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:10:00Z',
    changedFields: { available_water: 400 }
};

const tieB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:10:00Z',
    changedFields: { available_water: 500 }
};

tieState = mergeFieldUpdates(tieState, tieB);
tieState = mergeFieldUpdates(tieState, tieA);

assert.equal(tieState.values.available_water, 400);
assert.equal(
    tieState.metadata.available_water.clientId,
    'ClientA'
);

console.log('Test 3 PASSED: Equal timestamps use client ID tie-break.');

// Test 4: Clock skew can cause the wrong update to win.
let skewState = {
    values: { occupied_population: 50 },
    metadata: {}
};

const skewA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:00:00Z',
    changedFields: { occupied_population: 65 }
};

const skewB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    changedFields: { occupied_population: 50 }
};

skewState = mergeFieldUpdates(skewState, skewA);
skewState = mergeFieldUpdates(skewState, skewB);

assert.equal(skewState.values.occupied_population, 50);
assert.equal(
    skewState.metadata.occupied_population.clientId,
    'ClientB'
);

console.log('Test 4 PASSED: Clock skew produces the expected incorrect winner.');

// Test 5: Missing update must be rejected.
assert.throws(
    () => mergeFieldUpdates(null, clientA),
    /Both states are required/
);

console.log('Test 5 PASSED: Missing states are rejected.');

console.log('\nALL FIELD-LEVEL MERGE TESTS PASSED.');
