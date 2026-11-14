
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



console.log('\n--- Clock-skew experiment ---');

let skewState = {
    values: {
        occupied_population: 50
    },
    metadata: {}
};

// Client A updated later in real time,
// but its clock is 10 minutes slow.
const skewA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:00:00Z',
    changedFields: {
        occupied_population: 65
    }
};

// Client B updated earlier in real time,
// but its recorded timestamp is later.
const skewB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    changedFields: {
        occupied_population: 50
    }
};

skewState = mergeFieldUpdates(skewState, skewA);
skewState = mergeFieldUpdates(skewState, skewB);

console.log('Actual latest update: ClientA (10:10 real time)');
console.log('Client A recorded time: 10:00');
console.log('Client B recorded time: 10:05');
console.log('Field-level merge selected value:', 
    skewState.values.occupied_population);
console.log('Winning metadata:', 
    skewState.metadata.occupied_population);
