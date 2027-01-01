// The hub: a messenger. It takes requests without names in, gives offers back. No accounts, no names,
// no IP addresses stored. A brief is opened again only with the secret made on
// the sender's computer; the hub keeps just that secret's hash.
import { AppError, readAnswer, sameSecret, sha256, daysBetween, localDay, MOVE_ID } from './core.mjs';
import { readBrief, toService } from './move.mjs';
import { all, one, run, now, log, tx } from './db.mjs';
import { notice } from './notice.mjs';
import { regionOf, countryAt, coarse } from './geo.mjs';
import { answerOffer, eraseBundle } from './operate.mjs';

export const MOST = 5000;
const get = (id) => one('SELECT * FROM briefs WHERE id=?', id);
function authed(id, secret) {
  const row = MOVE_ID.test(id) ? get(id) : null;
  if (!row || !row.key_hash || !secret || !sameSecret(row.key_hash, sha256(secret))) throw new AppError('not_found', 404);
  return row;
}

export function receive(body, source = 'hub') {
  const brief = toService(readBrief(body?.brief));
  const key = String(body?.key || '');
  if (!/^[0-9a-f]{64}$/.test(key)) throw new AppError('bad_brief');
  return tx(() => {
    const known = get(brief.id);
    if (known) {
      if (!sameSecret(known.key_hash || '', key)) throw new AppError('id_taken', 409);
      return { id: brief.id, status: known.status };
    }
    // Far more than one service handles. It stops a flood from many addresses before it fills the disk.
    if (one('SELECT count(*) n FROM briefs').n >= MOST) throw new AppError('slow_down', 429);
    run('INSERT INTO briefs (id,source,status,key_hash,data,offer,created) VALUES (?,?,?,?,seal(?),?,?)', brief.id, source, 'open', key, JSON.stringify(brief), null, now());
    if (body.map === true) run("UPDATE briefs SET on_map='yes' WHERE id=?", brief.id);
    log(source, 'brief_received', brief.id);
    return { id: brief.id, status: 'open' };
  });
}

/** What the sender may see. The mover's contact details come only after accepting. */
export function progress(id, secret) {
  const row = authed(id, secret);
  const offer = row.offer ? JSON.parse(row.offer) : null;
  if (offer && row.status !== 'confirmed') delete offer.contact;
  const n = notice({ status: row.status, date_from: JSON.parse(row.data).date_from, sent: row.created, early: row.notice_early }), told = !!n?.due;
  if (told && !row.notice_seen) run('UPDATE briefs SET notice_seen=? WHERE id=?', now(), id);
  return { id, status: row.status, offer, notice: told, by: n?.day || null, short: !!n?.short, brief: JSON.parse(row.data) };
}
export function answer(id, secret, accept) { authed(id, secret); answerOffer(id, accept === true); return progress(id, secret); }
export function withdraw(id, secret) {
  const row = authed(id, secret);
  if (['confirmed', 'done'].includes(row.status)) throw new AppError('already_confirmed', 409);
  tx(() => { dropFromBundles(id); run('DELETE FROM briefs WHERE id=?', id); });
  return { id, status: 'withdrawn' };
}
/** For the map on the website. Only requests whose sender agreed to it, and only what a passer-by may know:
 *  two digits of the postal code or the name of a town with 50,000 people or more, whole cubic metres, how many days would suit, the stage. No number, no date, no list. */
export function publicMap(today = localDay()) {
  // Anyone may call this, so it is worked out again only after something has changed. A withdrawn request is gone at once.
  const at = `${today} ${one('PRAGMA data_version').data_version} ${one('SELECT total_changes() n').n}`;
  if (drawn.at !== at) drawn = { at, map: drawMap(today) };
  return drawn.map;
}
let drawn = {};
function drawMap(today) {
  const vans = new Map(), van = {};
  for (const b of all("SELECT id,data FROM bundles WHERE status<>'declined'")) for (const m of JSON.parse(b.data).members) van[m] = b.id;
  const rows = all("SELECT id,status,data FROM briefs WHERE on_map='yes' AND status<>'done' ORDER BY created DESC LIMIT 300").map((r) => ({ id: r.id, status: r.status, ...JSON.parse(r.data) })).filter((r) => r.date_to >= today);
  const spot = (exact) => { const area = coarse(exact), p = regionOf(area); return countryAt(area) === 'DE' || p.pop >= 50_000 ? { country: countryAt(area), town: p.name, at: [p.lat, p.lon] } : null; };
  return { requests: rows.filter((r) => spot(r.from.area) && spot(r.to.area)).map((r) => {
    if (van[r.id] && !vans.has(van[r.id])) vans.set(van[r.id], vans.size + 1);
    return { from: spot(r.from.area), to: spot(r.to.area), m3: Math.max(1, Math.round(r.volume_m3)), days: daysBetween(r.date_from, r.date_to) + 1, stage: r.status === 'confirmed' ? 'confirmed' : r.status === 'open' ? 'open' : 'bundled', van: vans.get(van[r.id]) || null };
  }).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))).slice(0, 60) };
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
  let res, data;
  try {
    res = await fetch(`${base}/hub/v1${route}`, { method, redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(secret ? { authorization: `Bearer ${secret}` } : {}) },
      body: body ? JSON.stringify(body) : undefined });
    data = await readAnswer(res).catch((e) => { if (e instanceof AppError) throw e; return {}; }) || {};
  } catch { throw new AppError('hub_unreachable', 502); }
  if (!res.ok) throw new AppError(res.status === 404 ? 'hub_not_found' : /^[a-z_]{3,30}$/.test(data.error) ? data.error : 'hub_unreachable', res.status === 404 ? 404 : 502);
  return data;
}
