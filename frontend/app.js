const express = require('express');

const app = express();

// ---------- Config (override via env vars / ConfigMap) ----------
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || 'http://backend-service:5000/api';
const BACKEND_TIMEOUT_MS = parseInt(process.env.BACKEND_TIMEOUT_MS || '3000', 10);
const REFRESH_SECONDS = parseInt(process.env.REFRESH_SECONDS || '10', 10);
const LINKEDIN_URL = 'https://www.linkedin.com/in/syedclouddevops/';

app.disable('x-powered-by');

// Basic security headers (no extra dependencies)
app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
    });
    next();
});

// ---------- Backend call with timeout + proper error handling ----------
async function fetchBackend() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), BACKEND_TIMEOUT_MS);
    const started = Date.now();

    try {
        const response = await fetch(BACKEND_URL, { signal: controller.signal });
        if (!response.ok) throw new Error(`Backend responded with HTTP ${response.status}`);
        const data = await response.json();
        return {
            ok: true,
            message: String(data.message ?? 'No message returned'),
            latencyMs: Date.now() - started,
            checkedAt: new Date().toISOString(),
        };
    } catch (err) {
        const reason = err.name === 'AbortError' ? `Timed out after ${BACKEND_TIMEOUT_MS}ms` : err.message;
        console.error(`[backend] ${reason}`);
        return {
            ok: false,
            message: 'Could not reach the Backend API.',
            latencyMs: Date.now() - started,
            checkedAt: new Date().toISOString(),
        };
    } finally {
        clearTimeout(timer);
    }
}

// ---------- Routes ----------
// Liveness: is this process up?
app.get('/healthz', (req, res) => res.status(200).json({ status: 'ok' }));

// Readiness: can we actually serve (is the backend reachable)?
app.get('/readyz', async (req, res) => {
    const result = await fetchBackend();
    res.status(result.ok ? 200 : 503).json({ ready: result.ok });
});

// JSON status used by the page for live refresh
app.get('/api/status', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(await fetchBackend());
});

app.get('/', async (req, res) => {
    const initial = await fetchBackend();
    res.set('Cache-Control', 'no-store');
    res.send(renderPage(initial));
});

// ---------- Helpers ----------
const escapeHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderPage(initial) {
    const state = initial.ok ? 'ok' : 'error';

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Three-tier Kubernetes demo: Frontend, Backend API, PostgreSQL">
    <title>Tier 3 Microservice | DevOps Dashboard</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --ok: #10b981;
            --ok-text: #34d399;
            --err: #ef4444;
            --err-text: #fca5a5;
            --muted: #94a3b8;
        }
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; }

        body {
            background-color: #0f172a; /* fallback if the image fails to load */
            background-image: linear-gradient(rgba(15, 23, 42, 0.8), rgba(15, 23, 42, 0.9)),
                url('https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=2034&auto=format&fit=crop');
            background-repeat: no-repeat;
            background-position: center;
            background-attachment: fixed;
            background-size: cover;
            color: #fff;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 1rem;
        }

        .dashboard-container {
            background: rgba(30, 41, 59, 0.7);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            padding: 3rem 2rem;
            width: 100%;
            max-width: 620px;
            text-align: center;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            animation: fadeIn 0.8s ease-out;
        }

        .icon { font-size: 4rem; margin-bottom: 1rem; animation: float 3s ease-in-out infinite; }

        h1 {
            font-size: clamp(1.7rem, 5vw, 2.2rem);
            font-weight: 800;
            margin-bottom: 0.5rem;
            background: linear-gradient(90deg, #38bdf8, #818cf8);
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
        }

        .subtitle { color: var(--muted); margin-bottom: 2rem; font-weight: 300; }

        .pipeline {
            display: flex; justify-content: center; align-items: center;
            gap: 0.5rem; flex-wrap: wrap; margin-bottom: 2rem; font-size: 0.8rem;
        }
        .node {
            padding: 0.35rem 0.8rem; border-radius: 9999px;
            background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12);
            color: #e2e8f0; font-weight: 600;
        }
        .arrow { color: var(--muted); }

        .message-box {
            background: rgba(15, 23, 42, 0.6);
            border-left: 4px solid var(--ok);
            padding: 1.5rem;
            border-radius: 8px;
            margin-bottom: 1.5rem;
            text-align: left;
            transition: border-color 0.3s;
        }
        [data-state="error"] .message-box { border-left-color: var(--err); }

        .message-box .label {
            font-size: 0.8rem; color: #cbd5e1; text-transform: uppercase;
            letter-spacing: 1px; margin-bottom: 0.5rem; font-weight: 600;
        }
        .db-text { font-size: 1.2rem; color: #f8fafc; word-break: break-word; }
        [data-state="error"] .db-text { color: var(--err-text); }

        .meta {
            display: flex; justify-content: space-between; gap: 1rem; flex-wrap: wrap;
            font-size: 0.8rem; color: var(--muted); margin-bottom: 1.5rem;
        }

        .status-badge {
            display: inline-flex; align-items: center;
            background: rgba(16, 185, 129, 0.1); color: var(--ok-text);
            padding: 0.5rem 1rem; border-radius: 9999px;
            font-size: 0.85rem; font-weight: 600;
            border: 1px solid rgba(16, 185, 129, 0.2);
        }
        [data-state="error"] .status-badge {
            background: rgba(239, 68, 68, 0.1); color: var(--err-text);
            border-color: rgba(239, 68, 68, 0.25);
        }

        .status-dot {
            width: 8px; height: 8px; border-radius: 50%; margin-right: 8px;
            background-color: var(--ok-text); box-shadow: 0 0 10px var(--ok-text);
            animation: pulse 2s infinite;
        }
        [data-state="error"] .status-dot { background-color: var(--err); box-shadow: 0 0 10px var(--err); animation: none; }

        .button-group { display: flex; flex-direction: column; gap: 12px; margin-top: 2rem; }

        .refresh-btn, .linkedin-btn {
            padding: 0.8rem 2rem; font-size: 1rem; font-weight: 600;
            border-radius: 8px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
        }
        .refresh-btn {
            background: linear-gradient(90deg, #4f46e5, #0ea5e9); color: #fff; border: none;
        }
        .refresh-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(79, 70, 229, 0.4); }
        .refresh-btn:disabled { opacity: 0.6; cursor: progress; transform: none; }

        .linkedin-btn {
            display: inline-flex; align-items: center; justify-content: center; gap: 10px;
            background: rgba(10, 102, 194, 0.15); color: #38bdf8;
            border: 1px solid rgba(10, 102, 194, 0.4); text-decoration: none;
        }
        .linkedin-btn:hover { background: rgba(10, 102, 194, 0.3); transform: translateY(-2px); box-shadow: 0 10px 15px -3px rgba(10, 102, 194, 0.2); }
        .linkedin-btn svg { width: 20px; height: 20px; fill: currentColor; }

        :focus-visible { outline: 2px solid #38bdf8; outline-offset: 3px; }

        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(52, 211, 153, 0); }
            100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation: none !important; transition: none !important; }
        }
    </style>
</head>
<body>
    <main class="dashboard-container" id="app" data-state="${state}">
        <div class="icon" aria-hidden="true">☸️</div>
        <h1>Tier 3 Microservice</h1>
        <p class="subtitle">Kubernetes three-tier demo</p>

        <div class="pipeline" aria-label="Request flow">
            <span class="node">Frontend</span><span class="arrow">&rarr;</span>
            <span class="node">Backend API</span><span class="arrow">&rarr;</span>
            <span class="node">PostgreSQL</span>
        </div>

        <section class="message-box" aria-live="polite">
            <p class="label">Live Database Payload</p>
            <div class="db-text" id="message">"${escapeHtml(initial.message)}"</div>
        </section>

        <div class="meta">
            <span>Latency: <strong id="latency">${initial.latencyMs} ms</strong></span>
            <span>Last checked: <strong id="checked">${escapeHtml(new Date(initial.checkedAt).toLocaleTimeString('en-GB'))}</strong></span>
        </div>

        <div class="status-badge" role="status">
            <div class="status-dot"></div>
            <span id="status-text">${initial.ok ? 'All Systems Operational' : 'Backend Unreachable'}</span>
        </div>

        <div class="button-group">
            <button class="refresh-btn" id="refresh" type="button">Refresh Data</button>
            <a href="${LINKEDIN_URL}" target="_blank" rel="noopener noreferrer" class="linkedin-btn">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                Connect on LinkedIn
            </a>
        </div>
    </main>

    <script>
        const REFRESH_MS = ${REFRESH_SECONDS * 1000};
        const app = document.getElementById('app');
        const btn = document.getElementById('refresh');

        async function refresh() {
            btn.disabled = true;
            btn.textContent = 'Refreshing...';
            try {
                const r = await fetch('/api/status', { cache: 'no-store' });
                const d = await r.json();
                app.dataset.state = d.ok ? 'ok' : 'error';
                document.getElementById('message').textContent = '"' + d.message + '"';
                document.getElementById('latency').textContent = d.latencyMs + ' ms';
                document.getElementById('checked').textContent = new Date(d.checkedAt).toLocaleTimeString('en-GB');
                document.getElementById('status-text').textContent = d.ok ? 'All Systems Operational' : 'Backend Unreachable';
            } catch (e) {
                app.dataset.state = 'error';
                document.getElementById('status-text').textContent = 'Frontend Unreachable';
            } finally {
                btn.disabled = false;
                btn.textContent = 'Refresh Data';
            }
        }

        btn.addEventListener('click', refresh);
        setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MS);
    </script>
</body>
</html>`;
}

// ---------- Start + graceful shutdown (important for K8s rolling updates) ----------
const server = app.listen(PORT, () => console.log(`Frontend running on port ${PORT}`));

function shutdown(signal) {
    console.log(`${signal} received, shutting down gracefully...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
