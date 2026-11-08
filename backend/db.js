const { Pool } = require('pg');

const pool = new Pool({
    user: 'avi',
    host: 'localhost',
    database: 'disaster_shelter_sync',
    port: 5432,
});

module.exports = pool;