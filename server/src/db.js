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

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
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
`);

function genCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

const stmts = {
  findUserByName: db.prepare('SELECT * FROM users WHERE username = ?'),
  findUserById: db.prepare('SELECT id, username, created_at FROM users WHERE id = ?'),
  insertUser: db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)'),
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
};

function createUser(username, passwordHash) {
  const r = stmts.insertUser.run(username, passwordHash);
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

module.exports = { db, stmts, createUser, createLeague, genCode };