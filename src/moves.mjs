// Your own moves. Reads and writes the anonymous part only; the private part is
// joined in server.mjs, for the dashboard, and nowhere else.
import { AppError, isDate, seen, newMoveId, newSecret, sha256, localDay, MOVE_ID } from './core.mjs';
import { all, one, run, now, log, tx, fact } from './db.mjs';
import { cleanMove, missing, estimate, toBrief, toService } from './move.mjs';
import { settings, hubUrl } from './settings.mjs';
import { notice } from './notice.mjs';
import * as hub from './hub.mjs';

/** The last day it can still happen: the day of the offer once it is accepted, the end of the window before that. */
const lastDay = (status, move, offer) => (['accepted', 'confirmed', 'done'].includes(status) && offer?.day) || move.date_to;
const parse = (r) => { const move = JSON.parse(r.data), offer = r.offer ? JSON.parse(r.offer) : null, last = lastDay(r.status, move, offer); return { id: r.id, status: r.status, via: r.via, created: r.created, move, offer, past: !!last && last < localDay(), handed: !!r.handed, words: r.words ? JSON.parse(r.words) : [], missing: missing(move), estimate: estimate(move), brief: toBrief(r.id, move), notice: r.status === 'draft' ? null : { ...notice({ status: r.status, date_from: move.date_from, sent: r.sent || r.created, early: r.notice_early }), acked: !!r.notice_ack } }; };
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

/** The same load again as a new draft, without the dates. */
export function copyMove(id) { return createMove({ ...getMove(id).move, date_from: '', date_to: '' }); }

/** Services up to 0.1.6 leave out a thing without a name, so it gets one that says nothing. */
export const wire = (b) => ({ ...b, items: b.items.map((i) => (i.id ? i : { ...i, name: 'own item' })) });
/** via 'hub' sends the brief to Bundlemove; 'self' puts it in your own pool. */
export async function send(id, { via, consent } = {}) {
  if (fact('stopped')) throw new AppError('stopped', 409);
  const r = row(id), m = getMove(id);
  if (r.status !== 'draft') throw new AppError('already_sent', 409);
  if (consent?.share !== true || consent?.broker !== true) throw new AppError('consent');
  if (m.missing.length) throw new AppError('incomplete');
  const body = { brief: wire(toService(m.brief)), key: sha256(r.secret), map: consent.map === true };
  let base = '';
  if (via === 'hub') {
    base = settings().hub_url;
    if (!base) throw new AppError('no_hub', 409);
    await hub.callHub(base, 'POST', '/briefs', { body });
  } else if (via === 'self') hub.receive(body, 'local');
  else throw new AppError('bad_request');
  run("UPDATE moves SET status='open', via=?, hub=seal(?), sent=? WHERE id=?", via, base, now(), id);
  log('you', `sent_${via}`, id);
  return getMove(id);
}
async function talk(r, method, suffix, body, local) {
  return r.via === 'hub' ? hub.callHub(r.hub, method, `/briefs/${r.id}${suffix}`, { secret: r.secret, body }) : local();
}
const AGREED = ['accepted', 'confirmed', 'done'];
const STATES = ['open', 'bundled', 'offered', 'accepted', 'confirmed', 'done'];
const web = (v) => (/^https?:\/\/[^\s"<>]+$/i.test(v) ? v : ''), mail = (v) => (/^[^\s@,;?&<>"]+@[^\s@,;?&<>"]+\.[^\s@,;?&<>"]+$/.test(v) ? v : '');
const text = (v, n = 200) => (typeof v === 'string' ? v.slice(0, n) : '');
function cleanOffer(o) {
  if (!o || !Number.isInteger(o.cents) || !isDate(o.day)) return null;
  return { cents: o.cents, cur: /^[A-Z]{3}$/.test(o.cur) ? o.cur : 'EUR', day: o.day, mover: seen(text(o.mover), 80), city: seen(text(o.city), 80), insured: o.insured === true, licensed: o.licensed === true, ...(o.stars >= 1 && o.stars <= 5 && o.reviews >= 1 ? { stars: Number(o.stars), reviews: Math.floor(Number(o.reviews)), reviews_from: seen(text(o.reviews_from), 60) } : {}), loads: Number(o.loads) || 1, note: seen(text(o.note, 300), 300), ...(o.contact ? { contact: { email: mail(text(o.contact.email)), phone: seen(text(o.contact.phone), 60), website: web(text(o.contact.website, 300)) } } : {}) };
}
/** What an offer is about. The contact comes later and does not count. */
const gist = (o) => (o ? JSON.stringify([o.cents, o.cur, o.day, o.mover]) : '');
/** A service cannot say yes for the person: "accepted" and "confirmed" count only for the offer they agreed to here. Otherwise it stays an offer. */
function store(id, answer) {
  if (!STATES.includes(answer?.status)) throw new AppError('hub_unreachable', 502);
  const p = { ...answer }, r = row(id), offer = p.offer ? cleanOffer(p.offer) : null;
  if (AGREED.includes(p.status)) {
    const known = r.offer ? cleanOffer(JSON.parse(r.offer)) : null, yes = AGREED.includes(r.status) ? gist(known) : r.said;
    if (!yes || (offer && gist(offer) !== yes)) p.status = offer ? 'offered' : 'open';
  }
  run('UPDATE moves SET status=?, offer=seal(?), notice_early=? WHERE id=?', p.status, offer ? JSON.stringify(offer) : null, p.notice === true ? 'yes' : null, id);
  // What a mover wrote about this move, passed on by the service.
  if (Array.isArray(p.words)) run('UPDATE moves SET words=seal(?) WHERE id=?', JSON.stringify(p.words.slice(-5).map((w) => ({ text: seen(text(w?.text, 400), 400), at: seen(text(w?.at, 30), 30) })).filter((w) => w.text)), id);
  // Once there was an offer, a later "nothing found" is news again.
  if (!['open', 'bundled'].includes(p.status)) run('UPDATE moves SET notice_ack=NULL WHERE id=?', id);
}
export async function refresh(id) {
  const r = row(id);
  if (['draft', 'withdrawn', 'done'].includes(r.status)) return getMove(id);
  // Booked with a mover the person asked themselves (asks.mjs): no service knows about it.
  if (r.via === 'own') { if (getMove(id).past) run("UPDATE moves SET status='done' WHERE id=?", id); return getMove(id); }
  try { store(id, await talk(r, 'GET', '', undefined, () => hub.progress(id, r.secret))); } catch (e) {
    // The service forgets a finished transport after a week. That is no error.
    if (r.status !== 'confirmed' || !getMove(id).past || !['not_found', 'hub_not_found'].includes(e.code)) throw e;
    run("UPDATE moves SET status='done' WHERE id=?", id);
  }
  return getMove(id);
}
export async function answer(id, accept) {
  const r = row(id); if (r.via === 'own') throw new AppError('wrong_step', 409);
  run('UPDATE moves SET said=seal(?) WHERE id=?', accept && r.offer ? gist(cleanOffer(JSON.parse(r.offer))) : null, id);
  store(id, await talk(r, 'POST', '/answer', { accept }, () => hub.answer(id, r.secret, accept)));
  log('you', accept ? 'offer_accepted' : 'offer_declined', id);
  return getMove(id);
}
/** Asks after every request that is still running. Runs hourly; a hub that is down is simply asked again later. */
export async function refreshAll() {
  for (const { id } of all("SELECT id FROM moves WHERE status IN ('open','bundled','offered','accepted','confirmed')")) await refresh(id).catch(() => {});
}
/** "Keep looking": the person has read the notice. */
export function keepLooking(id) {
  if (!getMove(id).notice?.due) throw new AppError('wrong_step', 409);
  run('UPDATE moves SET notice_ack=? WHERE id=?', now(), id);
  return getMove(id);
}
/** The person has given the mover the address. */
export function handedOver(id) {
  if (row(id).status !== 'confirmed') throw new AppError('wrong_step', 409);
  run('UPDATE moves SET handed=? WHERE id=?', now(), id);
  return getMove(id);
}
/** Takes the request back and makes it a draft again, to change the dates and send it once more. With a mover asked directly, it undoes the booking here; telling the mover is up to the person. */
export async function reopen(id) {
  const r = row(id);
  const mine = r.via === 'own' && r.status === 'confirmed'; if (!mine && !['open', 'bundled'].includes(r.status)) throw new AppError('wrong_step', 409);
  if (!mine) return takeBack(id);
  return again(id);
}
/** Withdraws a request at the service, in whatever state it is there. Afterwards it is a draft again. */
export async function takeBack(id) {
  const r = row(id); try { await talk(r, 'DELETE', '', undefined, () => hub.withdraw(id, r.secret)); } catch (e) { if (!['not_found', 'hub_not_found'].includes(e.code)) throw e; }
  return again(id);
}
function again(id) {
  run("UPDATE moves SET status='draft', via=NULL, offer=NULL, sent=NULL, notice_early=NULL, notice_ack=NULL, handed=NULL, said=NULL, words=NULL WHERE id=?", id);
  log('you', 'move_reopened', id);
  return getMove(id);
}
/** Deletes the move here and, if it was sent, the brief at the hub too. `hereOnly` skips the hub: your own data must be deletable even if the hub is gone. */
export async function remove(id, { hereOnly = false } = {}) {
  const r = row(id);
  if (!hereOnly && r.via !== 'own' && r.status !== 'draft' && r.status !== 'done') {
    try { await talk(r, 'DELETE', '', undefined, () => hub.withdraw(id, r.secret)); } catch (e) { if (!['not_found', 'hub_not_found'].includes(e.code)) throw e; }
  }
  run('DELETE FROM moves WHERE id=?', id);
  log('you', 'move_deleted', id);
}

// ---- the person's own data: take it along, bring it back, wipe it
export const CUSTOMER_EVENTS = ['move_created', 'move_updated', 'move_deleted', 'move_reopened', 'sent_hub', 'sent_self', 'offer_accepted', 'offer_declined', 'own_found', 'own_yes', 'own_asked', 'own_booked', 'own_checked', 'own_haggled', 'mandate_on', 'mandate_off', 'all_stopped', 'all_started'];
const OWN = `actor IN ('you','agent') AND kind IN (${CUSTOMER_EVENTS.map((k) => `'${k}'`)})`;
/** Everything stored about the person's moves, except the private part, which server.mjs adds. The secret goes along: without it another computer could not follow a request. */
export const exportMoves = () => all('SELECT * FROM moves ORDER BY created').map((r) => ({ ...r, data: undefined, move: JSON.parse(r.data), offer: r.offer ? JSON.parse(r.offer) : null }));
export const exportEvents = () => all(`SELECT at,actor,kind,ref FROM events WHERE ${OWN} ORDER BY id`);
/** Also empties SQLite's write-ahead log, where deleted rows would otherwise stay for a while. */
export function forgetEvents() { run(`DELETE FROM events WHERE ${OWN}`); all('PRAGMA wal_checkpoint(TRUNCATE)'); }
const time = (v) => (Number.isNaN(Date.parse(v)) ? null : new Date(v).toISOString());
/** Reads moves from such a file. What is already here stays as it is. Returns the numbers that were added. */
/** `services` are the ones the person confirmed. A file from somebody else could name any computer, and this app would ask it every hour. */
export function importMoves(list, services = []) {
  const added = [], trusted = [settings().hub_url, ...(Array.isArray(services) ? services : [])];
  tx(() => {
    for (const x of list) {
      if (!MOVE_ID.test(x?.id) || one('SELECT 1 x FROM moves WHERE id=?', x.id)) continue;
      let base = ''; try { base = x.via === 'hub' ? hubUrl(x.hub) : ''; } catch { /* then it comes back as a draft */ }
      if (!trusted.includes(base)) base = '';
      const known = /^[\w-]{43}$/.test(x.secret), offer = cleanOffer(x.offer);
      // Only the service still knows a request that is under way. A search of one's own starts again as a draft.
      const booked = x.via === 'own' && x.status === 'confirmed' && !!offer?.contact;
      const status = x.status === 'done' || booked || (base && known && STATES.includes(x.status)) ? x.status : 'draft', sent = status !== 'draft';
      run('INSERT INTO moves (id,status,via,hub,secret,data,offer,created,sent,notice_ack,handed) VALUES (?,?,?,seal(?),seal(?),seal(?),seal(?),?,?,?,?)', x.id, status, sent ? (base ? 'hub' : x.via === 'own' ? 'own' : 'self') : null, sent ? base : null, known ? x.secret : newSecret(),
        JSON.stringify(cleanMove(x.move)), sent && offer ? JSON.stringify(offer) : null, time(x.created) || now(), sent ? time(x.sent) || now() : null, sent ? time(x.notice_ack) : null, sent ? time(x.handed) : null);
      log('you', 'move_created', x.id); added.push(x.id);
    }
  });
  return added;
}
