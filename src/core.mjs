// Shared basics: where files live, reference data, errors, small helpers.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** Not next to the program: people keep that on the desktop, which OneDrive or iCloud often copies to the cloud. */
export const home = () => process.env.BUNDLEMOVE_HOME || path.join(os.homedir(), '.bundlemove');
export function ensureHome() { fs.mkdirSync(home(), { recursive: true, mode: 0o700 }); return home(); }

export const { version: VERSION } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
export const ref = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'reference', f), 'utf8'));
export const catalog = ref('catalog.json');
export const pricing = ref('pricing.json');
export const { regions, cities } = ref('regions.json');
export const itemById = new Map(catalog.items.map((i) => [i.id, i]));

/** An error the user can act on. `code` is translated in the dashboard. */
export class AppError extends Error {
  constructor(code, status = 400, detail) { super(detail || code); this.code = code; this.status = status; }
}

// No I, L, O, U: easy to read out loud.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const chars = (n) => Array.from(crypto.randomBytes(n), (b) => ALPHABET[b % 32]).join('');
/** Random per move. Never derived from a name, an email or a Claude account, so two moves can't be linked. */
export const newMoveId = () => `BM-${chars(4)}-${chars(4)}`;
export const MOVE_ID = /^BM-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;
export const newSecret = () => crypto.randomBytes(32).toString('base64url');
export const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
export function sameSecret(a, b) {
  return crypto.timingSafeEqual(Buffer.from(sha256(a), 'hex'), Buffer.from(sha256(b), 'hex'));
}
/** Reads JSON from another computer, but never more than it could honestly send. Endless answers would fill the memory. */
export async function readAnswer(res, max = 2_000_000) {
  if (!res.body?.getReader) return res.json();
  const parts = []; let n = 0;
  for await (const c of res.body) { n += c.length; if (n > max) throw new AppError('too_large', 502); parts.push(c); }
  return JSON.parse(Buffer.concat(parts).toString('utf8'));
}
/** Text of strangers in one line, without characters nobody sees or that turn the direction of writing. */
export const seen = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]+/g, ' ').trim().slice(0, n);
export const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
export const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
export const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const addDays = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
/** Only whole https addresses without a user name in them. */
export const link = (v) => { try { const u = new URL(String(v)); return u.protocol === 'https:' && !u.username && u.href.length <= 300 ? u.href : ''; } catch { return ''; } };
