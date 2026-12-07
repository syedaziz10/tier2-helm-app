const express = require('express');
const app = express();

app.get('/', async (req, res) => {
    try {
        // Talk to the internal Backend API
        const response = await fetch('http://backend-service:5000/api');
        const data = await response.json();
        
        res.send('<h1>Tier 3 Microservice, We just pushed a new update</h1><p>Backend says: <strong>' + data.message + '</strong></p>');
    } catch (error) {
        res.send('<h1>Tier 3 Microservice</h1><p style="color:red;">Error connecting to Backend: ' + error.message + '</p>');
    }
});

app.listen(3000, () => console.log('Frontend running on port 3000'));
