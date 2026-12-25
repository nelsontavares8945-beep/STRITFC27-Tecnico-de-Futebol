'use strict';
const { WebSocketServer } = require('ws');
const { verifyToken } = require('./auth');

// Map: leagueCode -> Set of ws clients
const rooms = new Map();
// Map: ws -> { userId, username, leagueCode }
const clients = new Map();

function init(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });
  wss.on('connection', (ws, req) => {
    const url = new URL(req.url, 'http://localhost');
    const token = url.searchParams.get('token');
    const payload = token ? verifyToken(token) : null;
    if (!payload) {
      ws.close(1008, 'Token inválido');
      return;
    }
    clients.set(ws, { userId: payload.sub, username: payload.username, leagueCode: null });
    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch (e) { return; }
      const c = clients.get(ws);
      if (!c) return;
      if (msg.type === 'join-room' && msg.leagueCode) {
        leaveRoom(ws);
        c.leagueCode = msg.leagueCode;
        if (!rooms.has(msg.leagueCode)) rooms.set(msg.leagueCode, new Set());
        rooms.get(msg.leagueCode).add(ws);
        broadcast(msg.leagueCode, { type: 'presence', leagueCode: msg.leagueCode, count: rooms.get(msg.leagueCode).size });
      } else if (msg.type === 'leave-room') {
        leaveRoom(ws);
      } else if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong' }));
      }
    });
    ws.on('close', () => {
      const c = clients.get(ws);
      if (c && c.leagueCode) leaveRoom(ws);
      clients.delete(ws);
    });
    ws.send(JSON.stringify({ type: 'welcome', username: payload.username }));
  });
  return wss;
}

function leaveRoom(ws) {
  const c = clients.get(ws);
  if (!c || !c.leagueCode) return;
  const set = rooms.get(c.leagueCode);
  if (set) {
    set.delete(ws);
    if (set.size === 0) rooms.delete(c.leagueCode);
    else broadcast(c.leagueCode, { type: 'presence', leagueCode: c.leagueCode, count: set.size });
  }
  c.leagueCode = null;
}

function broadcast(leagueCode, payload) {
  const set = rooms.get(leagueCode);
  if (!set) return;
  const data = JSON.stringify(payload);
  for (const ws of set) {
    if (ws.readyState === 1) ws.send(data);
  }
}

function broadcastLeague(leagueCode, payload) {
  broadcast(leagueCode, payload);
}

module.exports = { init, broadcast, broadcastLeague, rooms, clients };