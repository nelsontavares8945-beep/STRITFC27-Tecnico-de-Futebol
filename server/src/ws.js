'use strict';
const { WebSocketServer } = require('ws');
const { stmts } = require('./db');
const { redeemTicket, SESSION_MS } = require('./realtime');

// Map: leagueCode -> Map<ws, member>
const rooms = new Map();
// Map: ws -> { room, member }
const clients = new Map();
const EVENT_RE = /^[A-Za-z0-9:_-]{1,40}$/;

function roomMap(code) {
  let set = rooms.get(code);
  if (!set) { set = new Map(); rooms.set(code, set); }
  return set;
}

function presenceList(code) {
  const set = rooms.get(code);
  if (!set) return [];
  return [...set.values()].map((m) => ({
    connectionId: m.connectionId,
    username: m.username,
    userId: m.userId,
    data: m.data || null,
  }));
}

function send(ws, payload) {
  if (ws.readyState === 1) {
    try { ws.send(JSON.stringify(payload)); } catch (e) { /* ignore */ }
  }
}

function broadcast(code, payload, except) {
  const set = rooms.get(code);
  if (!set) return;
  const data = JSON.stringify(payload);
  for (const ws of set.keys()) {
    if (ws === except) continue;
    if (ws.readyState === 1) {
      try { ws.send(data); } catch (e) { /* ignore */ }
    }
  }
}

function announcePresence(code) {
  broadcast(code, { type: 'presence', members: presenceList(code) });
}

function init(server) {
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 32 * 1024 });

  wss.on('connection', (ws, req) => {
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch (e) { ws.close(1008, 'Pedido inválido'); return; }
    const session = redeemTicket(url.searchParams.get('ticket') || '');
    if (!session) { ws.close(1008, 'Ticket inválido ou expirado'); return; }
    const league = stmts.findLeagueByCode.get(session.room);
    const member = league ? stmts.findMember.get(league.id, session.userId) : null;
    if (!league || !member) { ws.close(1008, 'Sem acesso a esta sala'); return; }

    const state = {
      room: league.code,
      member: {
        connectionId: session.connectionId,
        username: session.username,
        userId: session.userId,
        data: null,
      },
    };
    clients.set(ws, state);
    roomMap(league.code).set(ws, state.member);

    ws.isAlive = true;
    ws.on('pong', () => { ws.isAlive = true; });

    send(ws, { type: 'ready', username: session.username, expiresInMs: SESSION_MS, room: league.code });
    announcePresence(league.code);

    ws.on('message', (raw) => {
      const c = clients.get(ws);
      if (!c) return;
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch (e) { return; }
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'broadcast') {
        if (typeof msg.event !== 'string' || !EVENT_RE.test(msg.event)) return;
        let data = msg.data;
        try {
          if (JSON.stringify(data).length > 16 * 1024) return;
        } catch (e) { return; }
        broadcast(c.room, { type: 'broadcast', event: msg.event, data }, ws);
      } else if (msg.type === 'presence') {
        let data = msg.data;
        try {
          if (JSON.stringify(data).length > 1024) return;
        } catch (e) { return; }
        c.member.data = data;
        broadcast(c.room, { type: 'presence_update', member: { ...c.member } }, ws);
      } else if (msg.type === 'ping') {
        send(ws, { type: 'pong' });
      }
    });

    // One connection has a fixed lifetime; the client renews with a new ticket.
    const expiry = setTimeout(() => {
      try { ws.close(1000, 'session-expired'); } catch (e) { /* ignore */ }
      setTimeout(() => { try { ws.terminate(); } catch (e) { /* ignore */ } }, 2000).unref?.();
    }, SESSION_MS);
    if (typeof expiry.unref === 'function') expiry.unref();

    ws.on('close', () => {
      clearTimeout(expiry);
      const c = clients.get(ws);
      clients.delete(ws);
      if (!c) return;
      const set = rooms.get(c.room);
      if (set) {
        set.delete(ws);
        if (set.size === 0) rooms.delete(c.room);
        else announcePresence(c.room);
      }
    });
    ws.on('error', () => { try { ws.terminate(); } catch (e) { /* ignore */ } });
  });

  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (ws.isAlive === false) { try { ws.terminate(); } catch (e) { /* ignore */ } continue; }
      ws.isAlive = false;
      try { ws.ping(); } catch (e) { /* ignore */ }
    }
  }, 30000);
  if (typeof heartbeat.unref === 'function') heartbeat.unref();
  wss.on('close', () => clearInterval(heartbeat));

  return wss;
}

function broadcastLeague(leagueCode, payload) {
  broadcast(String(leagueCode).toUpperCase(), payload);
}

module.exports = { init, broadcast: broadcastLeague, broadcastLeague, rooms, clients };
