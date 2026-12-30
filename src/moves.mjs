// Your own moves. Reads and writes the anonymous part only; the private part is
// joined in server.mjs, for the dashboard, and nowhere else.
import { AppError, newMoveId, newSecret, sha256 } from './core.mjs';
import { all, one, run, now, log } from './db.mjs';
import { cleanMove, missing, estimate, toBrief } from './move.mjs';
import { settings } from './settings.mjs';
import { notice } from './notice.mjs';
import * as hub from './hub.mjs';

const parse = (r) => { const move = JSON.parse(r.data); return { id: r.id, status: r.status, via: r.via, created: r.created, move, offer: r.offer ? JSON.parse(r.offer) : null, missing: missing(move), estimate: estimate(move), brief: toBrief(r.id, move), notice: r.status === 'draft' ? null : { ...notice({ status: r.status, date_from: move.date_from, sent: r.sent || r.created, early: r.notice_early }), acked: !!r.notice_ack } }; };
const row = (id) => { const r = one('SELECT * FROM moves WHERE id=?', id); if (!r) throw new AppError('not_found', 404); return r; };
export const listMoves = () => all('SELECT * FROM moves ORDER BY created DESC').map(parse);
export const getMove = (id) => parse(row(id));

/** An empty form. Nothing is stored until something is filled in. */
export function blank() { const move = cleanMove({}); return { id: '', status: 'draft', move, offer: null, missing: missing(move), estimate: null, brief: toBrief('', move), notice: null }; }
export function createMove(input, actor = 'you') {
  const id = newMoveId();
  run('INSERT INTO moves (id,status,data,secret,created) VALUES (?,?,seal(?),seal(?),?)', id, 'draft', JSON.stringify(cleanMove(input)), newSecret(), now());
  log(actor, 'move_created', id);
  return getMove(id);
}
export function updateMove(id, input, actor = 'you') {
  if (row(id).status !== 'draft') throw new AppError('already_sent', 409);
  run('UPDATE moves SET data=seal(?) WHERE id=?', JSON.stringify(cleanMove(input)), id);
  if (actor !== 'you') log(actor, 'move_updated', id);
  return getMove(id);
}

/** via 'hub' sends the brief to Bundlemove; 'self' puts it in your own pool. */
export async function send(id, { via, consent } = {}) {
  const r = row(id), m = getMove(id);
  if (r.status !== 'draft') throw new AppError('already_sent', 409);
  if (consent?.share !== true || consent?.broker !== true) throw new AppError('consent');
  if (m.missing.length) throw new AppError('incomplete');
  const body = { brief: m.brief, key: sha256(r.secret), map: consent.map === true };
  let base = '';
  if (via === 'hub') {
    base = settings().hub_url;
    if (!base) throw new AppError('no_hub', 409);
    await hub.callHub(base, 'POST', '/briefs', { body });
  } else if (via === 'self') hub.receive(body, 'local');
  else throw new AppError('bad_request');
  run("UPDATE moves SET status='open', via=?, hub=?, sent=? WHERE id=?", via, base, now(), id);
  log('you', `sent_${via}`, id);
  return getMove(id);
}
async function talk(r, method, suffix, body, local) {
  return r.via === 'hub' ? hub.callHub(r.hub, method, `/briefs/${r.id}${suffix}`, { secret: r.secret, body }) : local();
}
const STATES = ['open', 'bundled', 'offered', 'accepted', 'confirmed', 'done'];
const text = (v, n = 200) => (typeof v === 'string' ? v.slice(0, n) : '');
function cleanOffer(o) {
  if (!o || !Number.isInteger(o.cents) || !/^\d{4}-\d{2}-\d{2}$/.test(o.day)) return null;
  return { cents: o.cents, day: o.day, mover: text(o.mover), city: text(o.city), insured: o.insured === true, licensed: o.licensed === true, loads: Number(o.loads) || 1, note: text(o.note, 300), ...(o.contact ? { contact: { email: text(o.contact.email), phone: text(o.contact.phone), website: text(o.contact.website, 300) } } : {}) };
}
function store(id, p) {
  if (!STATES.includes(p.status)) throw new AppError('hub_unreachable', 502);
  run('UPDATE moves SET status=?, offer=seal(?), notice_early=? WHERE id=?', p.status, p.offer ? JSON.stringify(cleanOffer(p.offer)) : null, p.notice === true ? 'yes' : null, id);
  // Once there was an offer, a later "nothing found" is news again.
  if (!['open', 'bundled'].includes(p.status)) run('UPDATE moves SET notice_ack=NULL WHERE id=?', id);
}
export async function refresh(id) {
  const r = row(id);
  if (!['draft', 'withdrawn', 'done'].includes(r.status)) store(id, await talk(r, 'GET', '', undefined, () => hub.progress(id, r.secret)));
  return getMove(id);
}
export async function answer(id, accept) {
  const r = row(id);
  store(id, await talk(r, 'POST', '/answer', { accept }, () => hub.answer(id, r.secret, accept)));
  log('you', accept ? 'offer_accepted' : 'offer_declined', id);
  return getMove(id);
}
/** Asks after every request that is still running. Runs hourly; a hub that is down is simply asked again later. */
export async function refreshAll() {
  for (const { id } of all("SELECT id FROM moves WHERE status IN ('open','bundled','offered','accepted')")) await refresh(id).catch(() => {});
}
/** "Keep looking": the person has read the notice. */
export function keepLooking(id) {
  if (!getMove(id).notice?.due) throw new AppError('wrong_step', 409);
  run('UPDATE moves SET notice_ack=? WHERE id=?', now(), id);
  return getMove(id);
}
/** Takes the request back and makes it a draft again, to change the dates and send it once more. */
export async function reopen(id) {
  const r = row(id);
  if (!['open', 'bundled'].includes(r.status)) throw new AppError('wrong_step', 409);
  try { await talk(r, 'DELETE', '', undefined, () => hub.withdraw(id, r.secret)); } catch (e) { if (!['not_found', 'hub_not_found'].includes(e.code)) throw e; }
  run("UPDATE moves SET status='draft', offer=NULL, sent=NULL, notice_early=NULL, notice_ack=NULL WHERE id=?", id);
  log('you', 'move_reopened', id);
  return getMove(id);
}
/** Deletes the move here and, if it was sent, the brief at the hub too. `hereOnly` skips the hub: your own data must be deletable even if the hub is gone. */
export async function remove(id, { hereOnly = false } = {}) {
  const r = row(id);
  if (!hereOnly && r.status !== 'draft' && r.status !== 'done') {
    try { await talk(r, 'DELETE', '', undefined, () => hub.withdraw(id, r.secret)); } catch (e) { if (!['not_found', 'hub_not_found'].includes(e.code)) throw e; }
  }
  run('DELETE FROM moves WHERE id=?', id);
  log('you', 'move_deleted', id);
}
