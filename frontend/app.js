const express = require('express');
const { Client } = require('pg');
const app = express();

app.get('/', async (req, res) => {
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
        await client.query("INSERT INTO messages (text) VALUES ('Hello from the Tier 2 Frontend!')");
        
        const result = await client.query('SELECT text FROM messages ORDER BY text DESC LIMIT 1');
        await client.end();

        res.send('<h1>Tier 2 Microservice</h1><p>Database says: <strong>' + result.rows[0].text + '</strong></p>');
    } catch (error) {
        res.send('<h1>Tier 2 Microservice</h1><p style="color:red;">Error connecting to Database: ' + error.message + '</p>');
    }
});

app.listen(3000, () => console.log('Frontend running on port 3000'));