'use strict';
// Tiny .env loader (no dependency)
const fs = require('fs');
const path = require('path');
const envPath = process.env.ENV_FILE || path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

const express = require('express');
const http = require('http');
const authRoutes = require('./routes/auth');
const leagueRoutes = require('./routes/leagues');
const simRoutes = require('./routes/sim');
const { authMiddleware } = require('./auth');
const ws = require('./ws');
const { corsMiddleware } = require('./security');

const PORT = process.env.PORT || 3000;
const app = express();
app.set('trust proxy', 1);
app.use(corsMiddleware);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'stritfc27-online', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/leagues', leagueRoutes);
app.use('/api', simRoutes);

app.get('/api/me', authMiddleware, (req, res) => {
  res.json({ ok: true, user: req.user });
});

// static client
app.use(express.static(path.join(__dirname, '..', 'public')));

const server = http.createServer(app);
ws.init(server);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`STRITFC27 online server listening on http://0.0.0.0:${PORT}`);
});