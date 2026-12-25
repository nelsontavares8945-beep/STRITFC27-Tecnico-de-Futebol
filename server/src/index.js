'use strict';
const express = require('express');
const http = require('http');
const path = require('path');
const authRoutes = require('./routes/auth');
const leagueRoutes = require('./routes/leagues');
const { authMiddleware } = require('./auth');
const ws = require('./ws');

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'stritfc27-online', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/leagues', leagueRoutes);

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