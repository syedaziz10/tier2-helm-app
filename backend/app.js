const express = require('express');
const { Client } = require('pg');
const app = express();

app.get('/api', async (req, res) => {
    const client = new Client({
        host: 'database-service', 
        port: 5432,
        user: 'admin',
        password: 'supersecretpassword',
        database: 'mydb'
    });

    try {
        await client.connect();
        await client.query('CREATE TABLE IF NOT EXISTS messages (text VARCHAR(100))');
        await client.query("INSERT INTO messages (text) VALUES ('Hello from the Tier 3 Backend API!')");
        
        const result = await client.query('SELECT text FROM messages ORDER BY text DESC LIMIT 1');
        await client.end();

        // Send the data back as JSON
        res.json({ message: result.rows[0].text });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(5000, () => console.log('Backend API running on port 5000'));