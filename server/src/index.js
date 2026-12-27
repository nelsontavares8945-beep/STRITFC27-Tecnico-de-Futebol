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
const realtimeRoutes = require('./routes/realtime');
const { authMiddleware } = require('./auth');
const ws = require('./ws');
const { corsMiddleware } = require('./security');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const BODY_LIMIT = '5mb';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(corsMiddleware);
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});
app.use(express.json({ limit: BODY_LIMIT }));
app.use(express.urlencoded({ extended: false, limit: BODY_LIMIT }));

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'stritfc27-online', time: new Date().toISOString() }));

app.use('/api/auth', authRoutes);
app.use('/api/realtime', realtimeRoutes);
app.use('/api/leagues', leagueRoutes);
app.use('/api', simRoutes);

app.get('/api/me', authMiddleware, (req, res) => {
  res.json({ ok: true, user: req.user });
});

// static client (the game files live in server/public)
app.use(express.static(PUBLIC_DIR, {
  etag: true,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
    else res.setHeader('Cache-Control', 'public, max-age=300');
  },
}));

app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, error: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Conteúdo grande demais. O limite é 5 MB.' });
  }
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ ok: false, error: 'JSON inválido no corpo do pedido.' });
  }
  console.error('Erro não tratado:', err);
  res.status(500).json({ ok: false, error: 'Erro interno do servidor.' });
});

const server = http.createServer(app);
ws.init(server);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`STRITFC27 online server listening on http://0.0.0.0:${PORT}`);
  console.log(`Servindo o jogo de ${PUBLIC_DIR}`);
});
