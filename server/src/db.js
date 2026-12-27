'use strict';
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'stritfc27.db');

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  is_guest INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS leagues (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  owner_id INTEGER NOT NULL,
  season INTEGER NOT NULL DEFAULT 1,
  current_round INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',
  state_json TEXT,
  state_version INTEGER NOT NULL DEFAULT 0,
  state_updated_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS league_members (
  league_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  team_name TEXT,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (league_id, user_id),
  FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS matches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  league_id INTEGER NOT NULL,
  round INTEGER NOT NULL,
  home TEXT NOT NULL,
  away TEXT NOT NULL,
  home_goals INTEGER NOT NULL,
  away_goals INTEGER NOT NULL,
  pen_home INTEGER,
  pen_away INTEGER,
  result_json TEXT,
  simulated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS match_claims (
  league_id INTEGER NOT NULL,
  season INTEGER NOT NULL DEFAULT 0,
  comp TEXT NOT NULL,
  phase INTEGER NOT NULL,
  home TEXT NOT NULL,
  away TEXT NOT NULL,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (league_id, season, comp, phase, home, away),
  FOREIGN KEY (league_id) REFERENCES leagues(id) ON DELETE CASCADE
);
`);

// Migration: ensure new columns exist on older databases.
try {
  const cols = db.prepare("PRAGMA table_info(leagues)").all().map(c => c.name);
  if (!cols.includes('state_json')) db.exec('ALTER TABLE leagues ADD COLUMN state_json TEXT;');
  if (!cols.includes('state_version')) db.exec('ALTER TABLE leagues ADD COLUMN state_version INTEGER NOT NULL DEFAULT 0;');
  if (!cols.includes('state_updated_at')) db.exec('ALTER TABLE leagues ADD COLUMN state_updated_at TEXT;');
} catch (e) { /* ignore */ }
try {
  const userCols = db.prepare('PRAGMA table_info(users)').all().map(c => c.name);
  if (!userCols.includes('is_guest')) db.exec('ALTER TABLE users ADD COLUMN is_guest INTEGER NOT NULL DEFAULT 0;');
} catch (e) { /* ignore */ }

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

const stmts = {
  findUserByName: db.prepare('SELECT * FROM users WHERE username = ?'),
  findUserById: db.prepare('SELECT id, username, created_at FROM users WHERE id = ?'),
  insertUser: db.prepare('INSERT INTO users (username, password_hash, is_guest) VALUES (?, ?, ?)'),
  updateUserPassword: db.prepare('UPDATE users SET password_hash = ? WHERE id = ?'),
  findLeagueByCode: db.prepare('SELECT * FROM leagues WHERE code = ?'),
  findLeagueById: db.prepare('SELECT * FROM leagues WHERE id = ?'),
  insertLeague: db.prepare('INSERT INTO leagues (name, code, owner_id) VALUES (?, ?, ?)'),
  listLeaguesForUser: db.prepare(`
    SELECT l.* FROM leagues l
    JOIN league_members m ON m.league_id = l.id
    WHERE m.user_id = ?
    ORDER BY l.created_at DESC
  `),
  listOpenLeagues: db.prepare(`SELECT id, name, code, season, status, created_at FROM leagues WHERE status = 'open' ORDER BY created_at DESC LIMIT 50`),
  insertMember: db.prepare('INSERT OR IGNORE INTO league_members (league_id, user_id, team_name) VALUES (?, ?, ?)'),
  removeMember: db.prepare('DELETE FROM league_members WHERE league_id = ? AND user_id = ?'),
  findMember: db.prepare('SELECT * FROM league_members WHERE league_id = ? AND user_id = ?'),
  listMembers: db.prepare(`
    SELECT m.user_id, m.team_name, m.joined_at, u.username
    FROM league_members m JOIN users u ON u.id = m.user_id
    WHERE m.league_id = ? ORDER BY m.joined_at ASC
  `),
  setTeam: db.prepare('UPDATE league_members SET team_name = ? WHERE league_id = ? AND user_id = ?'),
  memberCount: db.prepare('SELECT COUNT(*) AS c FROM league_members WHERE league_id = ?'),
  insertMatch: db.prepare('INSERT INTO matches (league_id, round, home, away, home_goals, away_goals, pen_home, pen_away, result_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'),
  listMatches: db.prepare('SELECT * FROM matches WHERE league_id = ? ORDER BY round ASC, id ASC'),
  listMatchesByRound: db.prepare('SELECT * FROM matches WHERE league_id = ? AND round = ?'),
  deleteRoundMatches: db.prepare('DELETE FROM matches WHERE league_id = ? AND round = ?'),
  getState: db.prepare('SELECT state_json, state_version, state_updated_at FROM leagues WHERE id = ?'),
  saveState: db.prepare('UPDATE leagues SET state_json = ?, state_version = ?, state_updated_at = datetime(\'now\'), current_round = COALESCE(?, current_round) WHERE id = ?'),
  findClaim: db.prepare('SELECT * FROM match_claims WHERE league_id = ? AND season = ? AND comp = ? AND phase = ? AND home = ? AND away = ?'),
  insertClaim: db.prepare('INSERT INTO match_claims (league_id, season, comp, phase, home, away, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)'),
};

function createUser(username, passwordHash, isGuest) {
  const r = stmts.insertUser.run(username, passwordHash, isGuest ? 1 : 0);
  return stmts.findUserById.get(r.lastInsertRowid);
}

function createLeague(ownerId, name) {
  // ensure unique code
  let code = genCode();
  for (let i = 0; i < 10; i++) {
    if (!stmts.findLeagueByCode.get(code)) break;
    code = genCode();
  }
  const r = stmts.insertLeague.run(name, code, ownerId);
  const league = stmts.findLeagueById.get(r.lastInsertRowid);
  stmts.insertMember.run(league.id, ownerId, null);
  return league;
}

function getLeagueState(leagueId) {
  const r = stmts.getState.get(leagueId);
  if (!r || !r.state_json) return { version: r ? (r.state_version || 0) : 0, updatedAt: r ? r.state_updated_at : null, state: null };
  let state = null;
  try { state = JSON.parse(r.state_json); } catch (e) { state = null; }
  return { version: r.state_version || 0, updatedAt: r.state_updated_at, state };
}

function saveLeagueState(leagueId, state, version, currentRound) {
  const v = Number.isInteger(version) ? version : 0;
  stmts.saveState.run(JSON.stringify(state), v, (currentRound == null ? null : +currentRound), leagueId);
  return stmts.getState.get(leagueId);
}

// Run synchronous work atomically. Any throw rolls everything back.
function withTransaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (e) { /* ignore */ }
    throw err;
  }
}

module.exports = {
  db, stmts, createUser, createLeague, genCode, getLeagueState, saveLeagueState, withTransaction,
};
