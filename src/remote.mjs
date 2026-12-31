// The owner's dashboard for a service that runs somewhere else. The requests stay on the server; this computer
// asks for them over HTTPS with a key made here. The server knows only the key's hash (BUNDLEMOVE_OWNER).
import fs from 'node:fs';
import path from 'node:path';
import { AppError, readAnswer, ensureHome, home, newSecret, sha256 } from './core.mjs';
import { hubUrl, saveSettings } from './settings.mjs';
import { seal, unseal } from './seal.mjs';

const file = () => path.join(home(), 'owner.json');
/** { url, key }, or null when the requests are on this computer. The file is encrypted. */
export function remote() { let s; try { s = fs.readFileSync(file(), 'utf8'); } catch { return null; } return JSON.parse(unseal(s)); }
/** Connects this computer to a service. The key is made once and kept. Returns the hash the service needs. */
export function connect(address) {
  const url = hubUrl(address); if (!url) throw new AppError('bad_hub');
  const key = remote()?.key || newSecret();
  ensureHome(); fs.writeFileSync(file(), seal(JSON.stringify({ url, key })), { mode: 0o600 }); saveSettings({ operator: true });
  return sha256(key);
}
export const disconnect = () => fs.rmSync(file(), { force: true });

export async function ask({ url, key }, method, route, { body, lang = 'en' } = {}) {
  let res;
  try {
    res = await fetch(`${url}/hub/v1/owner${route}`, { method, redirect: 'error', signal: AbortSignal.timeout(50_000),
      headers: { authorization: `Bearer ${key}`, 'accept-language': lang, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new AppError('hub_unreachable', 502); }
  const data = await readAnswer(res, 50_000_000).catch(() => null);
  if (res.ok && data) return data;
  throw new AppError(/^[a-z_]{3,30}$/.test(data?.error) ? data.error : 'hub_unreachable', data?.error ? res.status : 502);
}
