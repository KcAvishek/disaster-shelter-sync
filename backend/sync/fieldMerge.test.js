
const { mergeFieldUpdates } = require('./fieldMerge');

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
    changedFields: {
        occupied_population: 65
    }
};

const clientB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:07:00Z',
    changedFields: {
        available_food: 150
    }
};

currentState = mergeFieldUpdates(currentState, clientA);
currentState = mergeFieldUpdates(currentState, clientB);

console.log('Final shelter state:', currentState.values);
console.log('Field metadata:', currentState.metadata);


console.log('\n--- Same-field conflict test ---');

let conflictState = {
    values: {
        occupied_population: 50
    },
    metadata: {}
};

const conflictA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    changedFields: {
        occupied_population: 65
    }
};

const conflictB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:07:00Z',
    changedFields: {
        occupied_population: 80
    }
};

conflictState = mergeFieldUpdates(conflictState, conflictA);
conflictState = mergeFieldUpdates(conflictState, conflictB);

console.log('Final conflicting value:', conflictState.values.occupied_population);
console.log('Winning metadata:', conflictState.metadata.occupied_population);



console.log('\n--- Equal-timestamp conflict test ---');

let tieState = {
    values: {
        available_water: 300
    },
    metadata: {}
};

const tieA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:10:00Z',
    changedFields: {
        available_water: 400
    }
};

const tieB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:10:00Z',
    changedFields: {
        available_water: 500
    }
};

tieState = mergeFieldUpdates(tieState, tieB);
tieState = mergeFieldUpdates(tieState, tieA);

console.log('Final water value:', tieState.values.available_water);
console.log('Winning metadata:', tieState.metadata.available_water);