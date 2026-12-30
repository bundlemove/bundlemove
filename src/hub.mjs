// The hub: takes anonymous briefs in, gives offers back. No accounts, no names,
// no IP addresses stored. A brief is opened again only with the secret made on
// the sender's computer; the hub keeps just that secret's hash.
import { AppError, sameSecret, sha256, MOVE_ID } from './core.mjs';
import { readBrief } from './move.mjs';
import { all, one, run, now, log, tx } from './db.mjs';
import { notice } from './notice.mjs';
import { answerOffer, eraseBundle } from './operate.mjs';

const get = (id) => one('SELECT * FROM briefs WHERE id=?', id);
function authed(id, secret) {
  const row = MOVE_ID.test(id) ? get(id) : null;
  if (!row || !row.key_hash || !secret || !sameSecret(row.key_hash, sha256(secret))) throw new AppError('not_found', 404);
  return row;
}

export function receive(body, source = 'hub') {
  const brief = readBrief(body?.brief);
  const key = String(body?.key || '');
  if (!/^[0-9a-f]{64}$/.test(key)) throw new AppError('bad_brief');
  return tx(() => {
    const known = get(brief.id);
    if (known) {
      if (!sameSecret(known.key_hash || '', key)) throw new AppError('id_taken', 409);
      return { id: brief.id, status: known.status };
    }
    run('INSERT INTO briefs (id,source,status,key_hash,data,offer,created) VALUES (?,?,?,?,seal(?),?,?)', brief.id, source, 'open', key, JSON.stringify(brief), null, now());
    log(source, 'brief_received', brief.id);
    return { id: brief.id, status: 'open' };
  });
}

/** What the sender may see. The mover's contact details come only after accepting. */
export function progress(id, secret) {
  const row = authed(id, secret);
  const offer = row.offer ? JSON.parse(row.offer) : null;
  if (offer && row.status !== 'confirmed') delete offer.contact;
  const told = !!notice({ status: row.status, date_from: JSON.parse(row.data).date_from, sent: row.created, early: row.notice_early })?.due;
  if (told && !row.notice_seen) run('UPDATE briefs SET notice_seen=? WHERE id=?', now(), id);
  return { id, status: row.status, offer, notice: told };
}
export function answer(id, secret, accept) { authed(id, secret); answerOffer(id, accept === true); return progress(id, secret); }
export function withdraw(id, secret) {
  const row = authed(id, secret);
  if (['confirmed', 'accepted'].includes(row.status)) throw new AppError('already_confirmed', 409);
  tx(() => { dropFromBundles(id); run('DELETE FROM briefs WHERE id=?', id); });
  return { id, status: 'withdrawn' };
}
function dropFromBundles(id) {
  for (const b of all("SELECT id,data FROM bundles WHERE status NOT IN ('confirmed','done','declined')")) {
    const { members } = JSON.parse(b.data);
    if (!members.includes(id)) continue;
    for (const m of members) run("UPDATE briefs SET status='open', offer=NULL WHERE id=?", m);
    eraseBundle(b.id);
  }
}

// ---- the other side: a mover's own app talking to a hub
export async function callHub(base, method, route, { secret, body } = {}) {
  let res;
  try {
    res = await fetch(`${base}/hub/v1${route}`, { method, redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(secret ? { authorization: `Bearer ${secret}` } : {}) },
      body: body ? JSON.stringify(body) : undefined });
  } catch { throw new AppError('hub_unreachable', 502); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AppError(res.status === 404 ? 'hub_not_found' : /^[a-z_]{3,30}$/.test(data.error) ? data.error : 'hub_unreachable', res.status === 404 ? 404 : 502);
  return data;
}
