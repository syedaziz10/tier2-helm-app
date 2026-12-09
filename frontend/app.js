const express = require('express');
const app = express();

// Add this so the frontend can read JSON from your browser
app.use(express.json());

app.get('/', async (req, res) => {
    let dbMessage = "Fetching data from the database...";
    let isError = false;

    try {
        const response = await fetch('http://backend-service:5000/api');
        const data = await response.json();
        dbMessage = data.message;
    } catch (error) {
        dbMessage = "Error: Could not reach the Backend API.";
        isError = true;
    }

    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Tier 3 Microservice | DevSecOps Dashboard</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap" rel="stylesheet">
        <style>
            * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', sans-serif; }
            body {
                background: linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.9)), 
                            url('https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2034&auto=format&fit=crop') no-repeat center center fixed;
                background-size: cover; color: white; height: 100vh; display: flex; justify-content: center; align-items: center;
            }
            .dashboard-container {
                background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 20px; padding: 3rem; width: 90%; max-width: 600px; text-align: center; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                animation: fadeIn 0.8s ease-out;
            }
            @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
            h1 {
                font-size: 2.2rem; font-weight: 800; margin-bottom: 0.5rem;
                background: linear-gradient(90deg, #38bdf8, #818cf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
            }
            .subtitle { font-size: 1rem; color: #94a3b8; margin-bottom: 2rem; font-weight: 300; }
            .message-box {
                background: rgba(15, 23, 42, 0.6); border-left: 4px solid ${isError ? '#ef4444' : '#10b981'};
                padding: 1.5rem; border-radius: 8px; margin-bottom: 2rem; text-align: left;
            }
            .message-box p { font-size: 0.9rem; color: #cbd5e1; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; font-weight: 600; }
            .message-box .db-text { font-size: 1.2rem; color: ${isError ? '#fca5a5' : '#f8fafc'}; font-weight: 400; word-wrap: break-word; }
            .status-badge {
                display: inline-flex; align-items: center; background: rgba(16, 185, 129, 0.1); color: #34d399;
                padding: 0.5rem 1rem; border-radius: 9999px; font-size: 0.85rem; font-weight: 600; border: 1px solid rgba(16, 185, 129, 0.2);
            }
            .status-dot { width: 8px; height: 8px; background-color: #34d399; border-radius: 50%; margin-right: 8px; box-shadow: 0 0 10px #34d399; animation: pulse 2s infinite; }
            @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); } }
            
            .input-group { display: flex; gap: 10px; margin-top: 2rem; margin-bottom: 1rem; }
            input[type="text"] {
                flex: 1; padding: 0.8rem 1rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.2);
                background: rgba(15, 23, 42, 0.6); color: white; font-size: 1rem; outline: none; transition: border 0.2s;
            }
            input[type="text"]:focus { border-color: #38bdf8; }
            .submit-btn {
                background: #10b981; color: white; border: none; padding: 0.8rem 1.5rem; font-size: 1rem; font-weight: 600;
                border-radius: 8px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
            }
            .submit-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(16, 185, 129, 0.4); }

            .linkedin-btn {
                display: inline-flex; align-items: center; justify-content: center; gap: 10px;
                background: rgba(10, 102, 194, 0.15); color: #38bdf8; border: 1px solid rgba(10, 102, 194, 0.4);
                padding: 0.8rem 2rem; font-size: 1rem; font-weight: 600; border-radius: 8px; cursor: pointer;
                text-decoration: none; transition: all 0.2s; margin-top: 1rem; width: 100%;
            }
            .linkedin-btn:hover { background: rgba(10, 102, 194, 0.3); transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(10, 102, 194, 0.2); }
            .linkedin-btn svg { width: 20px; height: 20px; fill: currentColor; }
        </style>
    </head>
    <body>
        <div class="dashboard-container">
            <h1>Tier 3 Microservices</h1>
            <p class="subtitle">Frontend UI &rarr; Backend API &rarr; PostgreSQL Database</p>

            <div class="message-box">
                <p>Live Database Payload</p>
                <div class="db-text">"${dbMessage}"</div>
            </div>

            <div class="status-badge">
                <div class="status-dot"></div>
                All Systems Operational
            </div>

            <form id="messageForm" class="input-group">
                <input type="text" id="messageInput" placeholder="Type a new message..." required>
                <button type="submit" class="submit-btn">Send</button>
            </form>

            <a href="https://www.linkedin.com/in/syedclouddevops/" target="_blank" rel="noopener noreferrer" class="linkedin-btn">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Connect on LinkedIn
            </a>
        </div>

        <script>
            document.getElementById('messageForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const message = document.getElementById('messageInput').value;

                try {
                    // FIX: Send to local /api (the frontend server) instead of backend-service
                    const response = await fetch('/api', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ message: message })
                    });

                    if (response.ok) {
                        window.location.reload();
                    } else {
                        alert('Failed to save message.');
                    }
                } catch (error) {
                    alert('Error connecting to backend.');
                }
            });
        </script>
    </body>
    </html>
    `;

    res.send(html);
});

// FIX: Add a POST route on the Frontend server to proxy the request to the Backend
app.post('/api', async (req, res) => {
    try {
        const response = await fetch('http://backend-service:5000/api', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(req.body)
        });
        
        if (response.ok) {
            res.status(201).json({ success: true });
        } else {
            res.status(500).json({ error: "Backend failed" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => console.log('Frontend running on port 3000'));
