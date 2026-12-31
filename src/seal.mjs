// Encryption of everything stored: AES-256-GCM, one random key per data folder.
// The key is guarded by the system this computer already has: Windows data
// protection (DPAPI), the macOS keychain or the Linux secret service. A copy of
// the data folder alone, from a backup, a sync folder or a stolen disk, is unreadable.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { AppError, ensureHome, sha256 } from './core.mjs';

const MARK = 'enc1:';
const call = (bin, args, input) => {
  const r = spawnSync(bin, args, { input, encoding: 'utf8', windowsHide: true, timeout: 120_000 });
  // Slow is not the same as missing. A computer that has just started must not end up with a key nobody guards.
  if (r.error?.code === 'ETIMEDOUT') throw new AppError('key_store_slow', 503);
  return r.status === 0 ? r.stdout.trim() : '';
};
// Full paths on Windows and macOS. Windows would otherwise look in the current folder first, and a program of the same name there would get the key.
const POWERSHELL = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe'), SECURITY = '/usr/bin/security';
const dpapi = (fn, b64) => call(POWERSHELL, ['-NoProfile', '-NonInteractive', '-Command', `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::${fn}([Convert]::FromBase64String([Console]::In.ReadLine()),$null,'CurrentUser'))`], `${b64}\n`);

/** Each store keeps a key and gives it back. Keys travel through stdin, never as an argument other programs could see. */
const STORES = {
  dpapi: { on: 'win32', put: (_, k) => dpapi('Protect', k), get: (_, v) => dpapi('Unprotect', v) },
  keychain: { on: 'darwin', put: (id, k) => { call(SECURITY, ['-i'], `add-generic-password -s Bundlemove -a ${id} -w ${k}\n`); return 'stored'; }, get: (id) => call(SECURITY, ['find-generic-password', '-s', 'Bundlemove', '-a', id, '-w']) },
  secrets: { on: 'linux', put: (id, k) => { call('secret-tool', ['store', '--label=Bundlemove', 'app', 'bundlemove', 'folder', id], k); return 'stored'; }, get: (id) => call('secret-tool', ['lookup', 'app', 'bundlemove', 'folder', id]) },
  // Where there is no such service, on a server for example. `keyIsBare` lets the start command say so.
  file: { put: (_, k) => k, get: (_, v) => v },
};
const valid = (b64) => { const b = Buffer.from(b64 || '', 'base64'); return b.length === 32 ? b : null; };

let cached, bare = false;
export const keyIsBare = () => bare;
/** Call this before a database file is created: a folder with data but without its key is refused, never given a new one. */
export function key() {
  if (cached) return cached;
  if (process.env.BUNDLEMOVE_KEY) {
    if (!/^[0-9a-f]{64}$/i.test(process.env.BUNDLEMOVE_KEY)) throw new AppError('bad_key');
    return (cached = Buffer.from(process.env.BUNDLEMOVE_KEY, 'hex'));
  }
  // A file kept apart from the data, on a server. Made at the first start, never when there is data already.
  if (process.env.BUNDLEMOVE_KEY_FILE) {
    const f = path.resolve(process.env.BUNDLEMOVE_KEY_FILE);
    if (!fs.existsSync(f)) {
      if (fs.readdirSync(ensureHome()).some((x) => x.endsWith('.db'))) throw new AppError('no_key');
      try { fs.mkdirSync(path.dirname(f), { recursive: true, mode: 0o700 }); fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { flag: 'wx', mode: 0o600 }); } catch (e) { if (e.code !== 'EEXIST') throw e; } // another process was first
    }
    const v = fs.readFileSync(f, 'utf8').trim(); if (!/^[0-9a-f]{64}$/i.test(v)) throw new AppError('bad_key');
    return (cached = Buffer.from(v, 'hex'));
  }
  const dir = ensureHome(), file = path.join(dir, 'key'), id = sha256(path.resolve(dir)).slice(0, 32);
  const read = () => {
    const [, name, value] = /^(\w+):(.*)$/s.exec(fs.readFileSync(file, 'utf8').trim()) || [];
    const k = STORES[name] && valid(STORES[name].get(id, value));
    if (!k) throw new AppError('no_key');
    bare = name === 'file' && !guard(value);
    return (cached = k);
  };
  /** Hands a key that lay next to the data to the system's store, if there is one by now. */
  const guard = (b64) => {
    try {
      for (const [name, s] of Object.entries(STORES)) {
        if (s.on !== process.platform) continue;
        const value = s.put(id, b64); if (!value || s.get(id, value) !== b64) continue;
        fs.writeFileSync(`${file}.${process.pid}`, `${name}:${value}`, { mode: 0o600 }); fs.renameSync(`${file}.${process.pid}`, file); return true;
      }
    } catch { fs.rmSync(`${file}.${process.pid}`, { force: true }); /* then it stays as it was, and the app says so */ }
    return false;
  };
  if (fs.existsSync(file)) return read();
  if (fs.readdirSync(dir).some((f) => f.endsWith('.db'))) throw new AppError('no_key');
  const fresh = crypto.randomBytes(32).toString('base64');
  for (const [name, s] of Object.entries(STORES)) {
    if (s.on && s.on !== process.platform) continue;
    const value = s.put(id, fresh);
    if (!value || s.get(id, value) !== fresh) continue; // only trust a store that gives the key back
    try { fs.writeFileSync(file, `${name}:${value}`, { flag: 'wx', mode: 0o600 }); } catch (e) { if (e.code !== 'EEXIST') throw e; } // another process was first: use its key
    return read();
  }
  throw new AppError('no_key');
}

export function seal(text) {
  if (text === null || text === undefined) return null;
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return MARK + Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
}
/** For finding an entry again without storing what it is. An OpenStreetMap number would lead to a place on the map. */
export const mask = (text) => (text === null || text === undefined || /^m:[0-9a-f]{32}$/.test(text) ? text ?? null : `m:${crypto.createHmac('sha256', key()).update(`mask ${text}`).digest('hex').slice(0, 32)}`);
export function unseal(value) {
  if (typeof value !== 'string' || !value.startsWith(MARK)) return value;
  const b = Buffer.from(value.slice(MARK.length), 'base64');
  try {
    const d = crypto.createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12), { authTagLength: 16 }); d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
  } catch (e) { throw e instanceof AppError ? e : new AppError('no_key'); }
}
