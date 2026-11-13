
const express = require('express');
const pool = require('./db');
const syncRoutes = require('./routes/syncRoutes');

const app = express();
const PORT = 5000;

// Middleware: Allow the server to receive JSON data
app.use(express.json());
app.use('/api/sync', syncRoutes);

// Home route: Check whether the API is running
app.get('/', (req, res) => {
    res.json({
        message: 'Disaster Shelter Sync API is running'
    });
});

// Database route: Test PostgreSQL connection
app.get('/db-test', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT current_database(), current_user'
        );

        res.json({
            message: 'PostgreSQL connected successfully',
            database: result.rows[0].current_database,
            user: result.rows[0].current_user
        });
    } catch (error) {
        console.error('Database connection error:', error.message);

        res.status(500).json({
            message: 'Database connection failed',
            error: error.message
        });
    }
});

// Get all shelter reports

app.get('/fema-shelters', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM fema_shelters ORDER BY shelter_id ASC'
        );

        res.json({
            message: 'FEMA shelter records retrieved successfully',
            count: result.rows.length,
            shelters: result.rows
        });
    } catch (error) {
        console.error('Error retrieving FEMA shelters:', error.message);
        res.status(500).json({
            message: 'Failed to retrieve FEMA shelter records'
        });
    }
});

// Get all experiment shelter reports
app.get('/shelters', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM shelter_reports ORDER BY id ASC'
        );

        res.json({
            message: 'Shelter reports retrieved successfully',
            count: result.rows.length,
            shelters: result.rows
        });
    } catch (error) {
        console.error('Error retrieving shelters:', error.message);

        res.status(500).json({
            message: 'Failed to retrieve shelter reports'
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
