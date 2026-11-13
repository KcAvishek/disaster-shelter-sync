
const { resolveLWW } = require('./lww');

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

const winner = resolveLWW(clientA, clientB);

console.log('Winning client:', winner.clientId);
console.log('Final shelter report:', winner.report);
