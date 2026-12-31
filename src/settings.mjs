import fs from 'node:fs';
import path from 'node:path';
import { AppError, ensureHome } from './core.mjs';

// There is no settings page. These are changed with commands (see bin/bundlemove.mjs) or in settings.json in the data folder.
export const DEFAULTS = {
  hub_url: '',             // the Bundlemove hub that finds a van for you
  operator: false,         // the owner's side; only `npm run owner` switches it on
  accept_briefs: false,    // lets other people's apps send briefs to this one
  public_host: '',         // host name of this hub behind its HTTPS proxy
  auto_ask: false,         // asks movers by itself, see bundler.mjs; only the owner's page switches it on
  mailbox: '',             // the kind of mailbox the person's agent sends from: gmail, microsoft or other. Never the address
  van_m3: 20,
};
export const MAILBOXES = ['gmail', 'microsoft', 'other'];
const file = () => path.join(ensureHome(), 'settings.json');
export function settings() {
  try { return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(file(), 'utf8')) }; } catch { return { ...DEFAULTS }; }
}
export function hubUrl(value) {
  if (!value) return '';
  let u; try { u = new URL(value); } catch { throw new AppError('bad_hub'); }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  if (!(u.protocol === 'https:' || (u.protocol === 'http:' && local)) || u.username) throw new AppError('bad_hub');
  return u.origin;
}
export function saveSettings(patch) {
  const s = settings();
  if ('hub_url' in patch) s.hub_url = hubUrl(patch.hub_url);
  for (const k of ['operator', 'accept_briefs', 'auto_ask']) if (k in patch) s[k] = patch[k] === true;
  if ('mailbox' in patch) s.mailbox = MAILBOXES.includes(patch.mailbox) ? patch.mailbox : '';
  if ('public_host' in patch) s.public_host = /^[a-z0-9.-]*$/i.test(patch.public_host || '') ? (patch.public_host || '').toLowerCase() : s.public_host;
  if ('van_m3' in patch) s.van_m3 = Math.min(100, Math.max(3, Number(patch.van_m3) || DEFAULTS.van_m3));
  fs.writeFileSync(file(), JSON.stringify(s, null, 2));
  return s;
}
