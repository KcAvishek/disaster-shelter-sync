
const { resolveLWW } = require('./lww');

// Test 1: Normal timestamp comparison
const clientA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    report: {
        shelter_id: 368579,
        occupied_population: 65,
        available_food: 200,
        available_water: 300
    }
};

const clientB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:07:00Z',
    report: {
        shelter_id: 368579,
        occupied_population: 50,
        available_food: 150,
        available_water: 300
    }
};

const normalWinner = resolveLWW(clientA, clientB);

console.log('\nTEST 1: Normal timestamps');
console.log('Winning client:', normalWinner.clientId);
console.log('Final report:', normalWinner.report);

// Test 2: Clock skew
// Client A makes the later real-world update at 10:10,
// but its clock is 10 minutes slow and records 10:00.
// Client B updated earlier at 10:05 with a correct clock.

const skewedClientA = {
    clientId: 'ClientA',
    clientUpdatedAt: '2026-11-13T10:00:00Z',
    report: {
        shelter_id: 368579,
        occupied_population: 65,
        available_food: 200,
        available_water: 300
    }
};

const skewedClientB = {
    clientId: 'ClientB',
    clientUpdatedAt: '2026-11-13T10:05:00Z',
    report: {
        shelter_id: 368579,
        occupied_population: 50,
        available_food: 150,
        available_water: 300
    }
};

const skewWinner = resolveLWW(skewedClientA, skewedClientB);

console.log('\nTEST 2: Clock skew');
console.log('Actual latest update: ClientA (10:10 real time)');
console.log('Client A recorded time: 10:00 (10 minutes slow)');
console.log('Client B recorded time: 10:05');
console.log('LWW selected:', skewWinner.clientId);
console.log('Final report:', skewWinner.report);

if (skewWinner.clientId === 'ClientB') {
    console.log('RESULT: CLOCK SKEW CAUSED AN INCORRECT WINNER.');
} else {
    console.log('RESULT: CLOCK SKEW TEST DID NOT SHOW THE EXPECTED FAILURE.');
}
