'use strict';
const crypto = require('crypto');

const TICKET_TTL_MS = 60 * 1000;       // a ticket lives 60 s
const SESSION_MS = 5 * 60 * 1000;      // one WebSocket connection lives 5 min
const MAX_TICKETS = 20000;

const tickets = new Map();

function cleanup() {
  const now = Date.now();
  for (const [token, rec] of tickets) {
    if (rec.expiresAt <= now) tickets.delete(token);
  }
}
const timer = setInterval(cleanup, 30000);
if (typeof timer.unref === 'function') timer.unref();

// Issues one short, single-use ticket for one room.
function issueTicket({ userId, username, room }) {
  cleanup();
  if (tickets.size >= MAX_TICKETS) return null;
  const token = crypto.randomBytes(32).toString('base64url');
  const connectionId = crypto.randomBytes(8).toString('hex');
  tickets.set(token, {
    userId, username, room, connectionId,
    expiresAt: Date.now() + TICKET_TTL_MS,
  });
  return { token, expiresInMs: TICKET_TTL_MS, connectionId };
}

// A ticket works once. It is deleted even when it is expired.
function redeemTicket(token) {
  if (typeof token !== 'string' || token.length < 16 || token.length > 128) return null;
  const rec = tickets.get(token);
  if (!rec) return null;
  tickets.delete(token);
  if (rec.expiresAt <= Date.now()) return null;
  return rec;
}

module.exports = { issueTicket, redeemTicket, TICKET_TTL_MS, SESSION_MS };
