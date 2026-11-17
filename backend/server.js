
const express = require('express');
const pool = require('./db');
const syncRoutes = require('./routes/syncRoutes');

const app = express();
const PORT = 5000;

app.use(express.json());
app.use('/api/sync', syncRoutes);

// API health check
app.get('/', (req, res) => {
    res.json({
        message: 'Disaster Shelter Sync API is running'
    });
});

// PostgreSQL connection check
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

// Retrieve FEMA shelter records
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

// Retrieve operational shelter reports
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

// Retrieve historical synchronisation results
app.get('/api/sync/results', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                sr.id AS run_id,
                sr.dataset_key,
                sr.algorithm,
                sr.network_profile,
                sr.started_at,
                sr.completed_at,
                sr.network_metrics,
                r.shelter_id,
                r.expected_final_state,
                r.actual_final_state,
                r.conflict_count,
                r.data_loss_count,
                r.sync_latency_ms
            FROM sync_runs sr
            INNER JOIN sync_results r
                ON sr.id = r.sync_run_id
            ORDER BY sr.id DESC
        `);

        res.json({
            message: 'Synchronisation results retrieved successfully',
            count: result.rows.length,
            results: result.rows
        });
    } catch (error) {
        console.error(
            'Error retrieving synchronisation results:',
            error.message
        );

        res.status(500).json({
            message: 'Failed to retrieve synchronisation results'
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
