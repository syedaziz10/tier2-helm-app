const express = require('express');
const { Client } = require('pg');
const app = express();

// Middleware to parse JSON bodies from the frontend
app.use(express.json());

// GET: Fetch the latest message
app.get('/api', async (req, res) => {
    const client = new Client({
        host: 'database-service', 
        port: 5432,
        user: 'admin',
        password: process.env.DB_PASSWORD,
        database: 'mydb'
    });

    try {
        await client.connect();
        await client.query('CREATE TABLE IF NOT EXISTS messages (text VARCHAR(100))');
        const result = await client.query('SELECT text FROM messages ORDER BY text DESC LIMIT 1');
        await client.end();

        res.json({ message: result.rows.length > 0 ? result.rows[0].text : "No messages yet!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST: Insert a new message
app.post('/api', async (req, res) => {
    const newMessage = req.body.message;
    
    if (!newMessage) {
        return res.status(400).json({ error: "Message is required" });
    }

    const client = new Client({
        host: 'database-service', 
        port: 5432,
        user: 'admin',
        password: process.env.DB_PASSWORD,
        database: 'mydb'
    });

    try {
        await client.connect();
        await client.query('INSERT INTO messages (text) VALUES ($1)', [newMessage]);
        await client.end();
        
        res.status(201).json({ success: true, message: "Message saved!" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(5000, () => console.log('Backend API running on port 5000'));
