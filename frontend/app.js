const express = require('express');
const app = express();

app.get('/', async (req, res) => {
    let dbMessage = "Fetching data from the database...";
    let isError = false;

    try {
        // Talk to the internal Backend API
        const response = await fetch('http://backend-service:5000/api');
        const data = await response.json();
        dbMessage = data.message;
    } catch (error) {
        dbMessage = "Error: Could not reach the Backend API.";
        isError = true;
    }

    // Aesthetic HTML/CSS Template
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Tier 3 Microservice | DevOps Dashboard</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap" rel="stylesheet">
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
                font-family: 'Inter', sans-serif;
            }

            body {
                /* High-quality server room background from Unsplash */
                background: linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.9)), 
                            url('https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2034&auto=format&fit=crop') no-repeat center center fixed;
                background-size: cover;
                color: white;
                height: 100vh;
                display: flex;
                justify-content: center;
                align-items: center;
            }

            .dashboard-container {
                background: rgba(30, 41, 59, 0.7);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 20px;
                padding: 3rem;
                width: 90%;
                max-width: 600px;
                text-align: center;
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                animation: fadeIn 0.8s ease-out;
            }

            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }

            .icon {
                font-size: 4rem;
                margin-bottom: 1rem;
                animation: float 3s ease-in-out infinite;
            }

            @keyframes float {
                0% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
                100% { transform: translateY(0px); }
            }

            h1 {
                font-size: 2.2rem;
                font-weight: 800;
                margin-bottom: 0.5rem;
                background: linear-gradient(90deg, #38bdf8, #818cf8);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
            }

            .subtitle {
                font-size: 1rem;
                color: #94a3b8;
                margin-bottom: 2rem;
                font-weight: 300;
            }

            .message-box {
                background: rgba(15, 23, 42, 0.6);
                border-left: 4px solid ${isError ? '#ef4444' : '#10b981'};
                padding: 1.5rem;
                border-radius: 8px;
                margin-bottom: 2rem;
                text-align: left;
            }

            .message-box p {
                font-size: 0.9rem;
                color: #cbd5e1;
                text-transform: uppercase;
                letter-spacing: 1px;
                margin-bottom: 0.5rem;
                font-weight: 600;
            }

            .message-box .db-text {
                font-size: 1.2rem;
                color: ${isError ? '#fca5a5' : '#f8fafc'};
                font-weight: 400;
            }

            .status-badge {
                display: inline-flex;
                align-items: center;
                background: rgba(16, 185, 129, 0.1);
                color: #34d399;
                padding: 0.5rem 1rem;
                border-radius: 9999px;
                font-size: 0.85rem;
                font-weight: 600;
                border: 1px solid rgba(16, 185, 129, 0.2);
            }

            .status-dot {
                width: 8px;
                height: 8px;
                background-color: #34d399;
                border-radius: 50%;
                margin-right: 8px;
                box-shadow: 0 0 10px #34d399;
                animation: pulse 2s infinite;
            }

            @keyframes pulse {
                0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
                70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
                100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
            }

            .refresh-btn {
                margin-top: 2rem;
                background: linear-gradient(90deg, #4f46e5, #0ea5e9);
                color: white;
                border: none;
                padding: 0.8rem 2rem;
                font-size: 1rem;
                font-weight: 600;
                border-radius: 8px;
                cursor: pointer;
                transition: transform 0.2s, box-shadow 0.2s;
            }

            .refresh-btn:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.4);
            }
        </style>
    </head>
    <body>
        <div class="dashboard-container">
            <div class="icon">☸️</div>
            <h1>Tier 3 Microservice</h1>
            <p class="subtitle">Frontend UI &rarr; Backend API &rarr; PostgreSQL Database</p>

            <div class="message-box">
                <p>Live Database Payload</p>
                <div class="db-text">"${dbMessage}"</div>
            </div>

            <div class="status-badge">
                <div class="status-dot"></div>
                All Systems Operational
            </div>

            <br>
            <button class="refresh-btn" onClick="window.location.reload();">Refresh Data</button>
        </div>
    </body>
    </html>
    `;

    res.send(html);
});

app.listen(3000, () => console.log('Frontend running on port 3000'));
