// The private vault: name, contact details and exact addresses. Its own,
// encrypted file on this computer. The hub client, the agent (MCP) and the AI code never read it;
// tests/privacy.test.mjs fails if one of them starts to.
import path from 'node:path';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { ensureHome } from './core.mjs';
import { key, seal, unseal } from './seal.mjs';

export const FIELDS = ['name', 'email', 'phone', 'from_street', 'from_extra', 'from_plz', 'from_city', 'to_street', 'to_extra', 'to_plz', 'to_city'];
let db;
function open() {
  if (db) return db;
  const file = path.join(ensureHome(), 'private.db');
  key();
  db = new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout=4000; PRAGMA secure_delete=ON; CREATE TABLE IF NOT EXISTS private (move_id TEXT PRIMARY KEY, data TEXT NOT NULL)');
  try { fs.chmodSync(file, 0o600); } catch { /* Windows: the folder's own permissions apply */ }
  return db;
}
const load = (id) => JSON.parse(unseal(open().prepare('SELECT data FROM private WHERE move_id=?').get(id)?.data) || '{}');

export function readPrivate(id) { return Object.fromEntries(FIELDS.map((f) => [f, load(id)[f] || ''])); }
/** Adds to what is stored. Returns nothing, so a caller that only writes learns nothing. */
export function putPrivate(id, fields = {}) {
  const data = load(id);
  for (const f of FIELDS) if (typeof fields[f] === 'string') data[f] = fields[f].trim().slice(0, 200);
  open().prepare('INSERT INTO private VALUES (?,?) ON CONFLICT(move_id) DO UPDATE SET data=excluded.data').run(id, seal(JSON.stringify(data)));
}
export function forgetPrivate(id) { open().prepare('DELETE FROM private WHERE move_id=?').run(id); }
export function closeVault() { db?.close(); db = undefined; }
