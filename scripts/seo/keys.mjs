// The keys for Jina and DataForSEO. They are encrypted with the same system key
// store as the app (src/seal.mjs) and lie outside the project folder.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, ensureHome, home } from '../../src/core.mjs';
import { keyIsBare, seal, unseal } from '../../src/seal.mjs';

export const NAMES = ['JINA_API_KEY', 'DATAFORSEO_LOGIN', 'DATAFORSEO_PASSWORD'];
/** An error with a text we wrote ourselves. Answers and errors of a service are never passed on, they could repeat a key. */
export class SeoError extends Error { constructor(code, message) { super(message); this.code = code; } }

const file = () => path.join(home(), 'seo-keys.json');
const real = (p) => { try { return fs.realpathSync(p); } catch { return path.resolve(p); } };
function outside() {
  const rel = path.relative(real(ROOT), real(home()));
  if (!rel || (!rel.startsWith('..') && !path.isAbsolute(rel))) throw new SeoError('place', 'BUNDLEMOVE_HOME is inside the project folder. Keys are not stored there.');
}
const stored = () => { try { return JSON.parse(fs.readFileSync(file(), 'utf8')); } catch { return {}; } };

/** What a header can carry. Without this check, Node would name the whole value in its error. */
export const looksRight = (name, v) => (name === 'JINA_API_KEY' ? /^[\x21-\x7e]{8,300}$/.test(v) : v.length > 0 && v.length <= 300 && !/[\x00-\x1f\x7f]/.test(v) && !(name === 'DATAFORSEO_LOGIN' && v.includes(':')));

/** Nothing shows while a key is pasted, so people paste it twice. A Jina key starts with jina_: repeats of the same key count as one. */
export function once(name, v) {
  if (name !== 'JINA_API_KEY') return v;
  const parts = v.split(/(?=jina_)/), whole = parts.reduce((a, b) => (b.length > a.length ? b : a), '');
  return parts.length > 1 && parts.every((p) => whole.startsWith(p)) ? whole : v;
}

/** Environment variables win over stored keys. */
export function loadKeys(env = process.env) {
  const saved = stored(), keys = {};
  for (const name of NAMES) {
    let v = (env[name] || '').trim();
    if (!v && typeof saved[name] === 'string' && saved[name].startsWith('enc1:')) {
      try { v = unseal(saved[name]); } catch { throw new SeoError('locked', 'The stored keys cannot be opened on this computer. Enter them again with: npm run seo:key'); }
    }
    v = once(name, v);
    if (v && !looksRight(name, v)) throw new SeoError('shape', `${name} does not look right. Enter it again with: npm run seo:key`);
    if (v) keys[name] = v;
  }
  return keys;
}
/** Which keys are there, never what they are. */
export function status(env = process.env) {
  const saved = stored();
  return NAMES.map((name) => [name, (env[name] || '').trim() ? 'environment variable' : saved[name] ? 'stored, encrypted' : 'missing']);
}
export function saveKeys(values) {
  outside();
  const next = stored();
  for (const [name, given] of Object.entries(values)) {
    if (!NAMES.includes(name)) continue;
    const v = given === null ? null : once(name, given);
    if (v === null) { delete next[name]; continue; }
    if (!looksRight(name, v)) throw new SeoError('shape', `${name} does not look right. Nothing was stored.`);
    next[name] = seal(v);
    if (keyIsBare()) throw new SeoError('bare', 'This computer has no key store, so the keys were not stored. Set them as environment variables instead.');
  }
  ensureHome();
  const tmp = `${file()}.${process.pid}`;
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, file());
}
