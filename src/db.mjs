// Everything that is not personal. Personal details live in vault.mjs.
// Contents are encrypted: write them with seal(?) in the SQL; reading opens them by itself.
// Numbers, stages and times stay readable, because the database sorts and searches by them.
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ensureHome } from './core.mjs';
import { key, seal, unseal, mask } from './seal.mjs';

let db;
export function open() {
  if (db) return db;
  key();
  db = new DatabaseSync(path.join(ensureHome(), 'bundlemove.db'));
  db.function('seal', (v) => seal(v)); db.function('mask', (v) => mask(v));
  db.exec(`
    PRAGMA busy_timeout=4000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS moves (id TEXT PRIMARY KEY, status TEXT NOT NULL, via TEXT, hub TEXT, secret TEXT, data TEXT NOT NULL, offer TEXT, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS briefs (id TEXT PRIMARY KEY, source TEXT NOT NULL, status TEXT NOT NULL, key_hash TEXT, data TEXT NOT NULL, offer TEXT, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS bundles (id INTEGER PRIMARY KEY, status TEXT NOT NULL, data TEXT NOT NULL, quote_id INTEGER, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS movers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, area TEXT NOT NULL, city TEXT, email TEXT, phone TEXT, website TEXT, capacity REAL, licensed INTEGER DEFAULT 0, insured INTEGER DEFAULT 0, no_contact INTEGER DEFAULT 0, source TEXT, source_id TEXT UNIQUE);
    CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY, bundle_id INTEGER NOT NULL REFERENCES bundles(id) ON DELETE CASCADE, mover_id INTEGER NOT NULL REFERENCES movers(id) ON DELETE CASCADE, kind TEXT NOT NULL, language TEXT, subject TEXT, body TEXT, status TEXT NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS quotes (id INTEGER PRIMARY KEY, bundle_id INTEGER NOT NULL REFERENCES bundles(id) ON DELETE CASCADE, mover_id INTEGER NOT NULL REFERENCES movers(id) ON DELETE CASCADE, cents INTEGER NOT NULL, day TEXT NOT NULL, insured INTEGER, note TEXT, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS asks (id INTEGER PRIMARY KEY, move_id TEXT NOT NULL REFERENCES moves(id) ON DELETE CASCADE, source_id TEXT, side TEXT NOT NULL, name TEXT NOT NULL, email TEXT, phone TEXT, website TEXT, km REAL, status TEXT NOT NULL, cents INTEGER, day TEXT, insured INTEGER, source TEXT, created TEXT NOT NULL, UNIQUE(move_id, source_id));
    CREATE TABLE IF NOT EXISTS facts (name TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, at TEXT NOT NULL, actor TEXT NOT NULL, kind TEXT NOT NULL, ref TEXT);
  `);
  // Columns added after 0.1.0's first tables, for data folders that already exist.
  for (const [table, col] of [['moves', 'sent'], ['moves', 'notice_early'], ['moves', 'notice_ack'], ['moves', 'handed'], ['briefs', 'notice_early'], ['briefs', 'notice_seen'], ['briefs', 'on_map'], ['briefs', 'alerted'], ['briefs', 'hold'], ['moves', 'yes'], ['asks', 'yes'], ['moves', 'said'], ['messages', 'auto'], ['messages', 'answer'], ['asks', 'profile'], ['asks', 'haggled'], ['moves', 'words']])
    if (!db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} TEXT`);
  // Up to 0.1.2 these were readable in the file.
  for (const [table, col, as, old] of [['asks', 'source_id', 'mask', "NOT LIKE 'm:%'"], ['movers', 'source_id', 'mask', "NOT LIKE 'm:%'"], ['moves', 'hub', 'seal', "NOT LIKE 'enc1:%'"]])
    if (db.prepare(`SELECT 1 FROM ${table} WHERE ${col} ${old} LIMIT 1`).get()) db.exec(`UPDATE OR IGNORE ${table} SET ${col}=${as}(${col}) WHERE ${col} ${old}`);
  return db;
}
const clear = (row) => { if (row) for (const k of Object.keys(row)) row[k] = unseal(row[k]); return row; };
export const all = (sql, ...a) => open().prepare(sql).all(...a).map(clear);
export const one = (sql, ...a) => clear(open().prepare(sql).get(...a));
export const run = (sql, ...a) => open().prepare(sql).run(...a);
export const now = () => new Date().toISOString();
export const log = (actor, kind, ref = '') => run('INSERT INTO events (at,actor,kind,ref) VALUES (?,?,?,?)', now(), actor, kind, String(ref));
/** Small things to remember that are no list: such as what the person allowed. */
export const fact = (name) => { const r = one('SELECT value FROM facts WHERE name=?', name); return r ? JSON.parse(r.value) : null; };
export const setFact = (name, value) => (value === null ? run('DELETE FROM facts WHERE name=?', name) : run('INSERT INTO facts (name,value) VALUES (?,seal(?)) ON CONFLICT(name) DO UPDATE SET value=excluded.value', name, JSON.stringify(value)));
export function tx(fn) {
  open().exec('BEGIN IMMEDIATE');
  try { const r = fn(); open().exec('COMMIT'); return r; } catch (e) { open().exec('ROLLBACK'); throw e; }
}
export function closeDb() { db?.close(); db = undefined; }
