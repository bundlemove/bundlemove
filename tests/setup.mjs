// Gives every test file its own empty data folder. Import it before anything else.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'bm-test-'));
process.env.BUNDLEMOVE_HOME = tmp();
export const soon = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
export const aMove = (o = {}) => ({ from: { area: '10437', floor: 3, lift: 'none' }, to: { area: '80331', floor: 1, lift: 'small' }, date_from: soon(10), date_to: soon(14), items: [{ id: 'sofa3', qty: 1 }], boxes: 5, language: 'de', ...o });

/** Starts a second, separate Bundlemove as its own process. */
export async function instance(port) {
  const home = tmp();
  const child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'start', '--no-open'], { env: { ...process.env, PORT: port, BUNDLEMOVE_HOME: home }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, bad) => { child.stdout.on('data', (d) => { if (String(d).includes('Open:')) ok(); }); child.on('exit', () => bad(new Error('did not start'))); });
  const token = fs.readFileSync(path.join(home, 'dashboard-token'), 'utf8').trim(), base = `http://127.0.0.1:${port}`;
  const api = async (method, p, body) => { const r = await fetch(`${base}/api${p}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, ...await r.json().then((j) => (Array.isArray(j) ? { list: j } : j)) }; };
  /** Switches the owner's side on, with the command the owner uses. */
  const own = () => new Promise((ok, bad) => { spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'owner', '--no-open'], { env: { ...process.env, PORT: port, BUNDLEMOVE_HOME: home }, stdio: 'ignore' }).on('exit', (c) => (c ? bad(new Error('owner')) : ok())); });
  /** The settings file, as the start commands write it. */
  const set = (v) => { const file = path.join(home, 'settings.json'); let s = {}; try { s = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* none yet */ } fs.writeFileSync(file, JSON.stringify({ ...s, ...v })); };
  return { own, set, home, token, base, api, stop: () => new Promise((r) => { child.once('exit', r); child.kill(); }) };
}
/** Everything written to disk in a data folder, as one string. */
export const onDisk = (home, skip = []) => fs.readdirSync(home).filter((f) => !skip.some((s) => f.startsWith(s))).map((f) => fs.readFileSync(path.join(home, f), 'latin1')).join('');
