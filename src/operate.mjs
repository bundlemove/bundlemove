// The organiser's side: bundle briefs, ask movers, compare quotes, make offers.
// Whoever runs the hub does this, and so can anyone organising their own van.
import { AppError, readAnswer, seen as clip, VERSION, addDays, isDate, localDay } from './core.mjs';
import { all, one, run, now, log, tx } from './db.mjs';
import { findBundles, planBundle, split } from './match.mjs';
import { km, regionOf, isArea, findArea, countryAt, currency, talk } from './geo.mjs';
import { settings } from './settings.mjs';
import { slim } from './move.mjs';
import { notice } from './notice.mjs';
import { quoteRequest, confirmation } from './messages.mjs';

const parse = (r) => (r ? { ...r, data: JSON.parse(r.data), offer: r.offer ? JSON.parse(r.offer) : null } : null);
export const brief = (id) => parse(one('SELECT * FROM briefs WHERE id=?', id));
export const briefs = () => all('SELECT * FROM briefs ORDER BY created DESC').map((r) => ({ id: r.id, source: r.source, status: r.status, created: r.created, ...JSON.parse(r.data), offer: r.offer ? JSON.parse(r.offer) : null }));
const openBriefs = () => briefs().filter((b) => b.status === 'open' && b.date_to >= localDay());

let last = { key: '', list: [] };
/** Vans that are filling up. Worked out again only when a request has changed, because three pages ask for it. */
export function suggestions() {
  const { van_m3: van, auto_ask } = settings(), held = new Set(auto_ask ? all('SELECT id FROM briefs WHERE hold IS NOT NULL').map((r) => r.id) : []), open = openBriefs(), key = JSON.stringify([localDay(), van, [...held], open]);
  // Whoever was in a van that fell apart is not asked about by itself again. The same movers would get the same request twice.
  if (key !== last.key) last = { key, list: [...findBundles(open.filter((b) => !held.has(b.id)), van), ...findBundles(open.filter((b) => held.has(b.id)), van).map((p) => ({ ...p, by_hand: true }))] };
  return last.list;
}

/** Every request with its stage and its 14-day deadline, the most pressing first. */
export function requests(today = localDay()) {
  const fits = new Set(suggestions().flatMap((s) => s.members)), inBundle = new Map();
  for (const b of bundles()) if (b.status !== 'declined') for (const m of b.members) inBundle.set(m, b.id);
  const marks = new Map(all('SELECT id,notice_early,notice_seen FROM briefs').map((r) => [r.id, r]));
  const rank = (r) => (r.expired ? 4 : r.notice.due ? 0 : r.notice.soon ? 1 : ['open', 'bundled'].includes(r.status) ? 2 : 3);
  return briefs().map((b) => {
    const k = marks.get(b.id), expired = ['open', 'bundled'].includes(b.status) && b.date_to < today;
    const n = notice({ status: b.status, date_from: b.date_from, sent: b.created, early: k.notice_early }, today);
    return { ...b, expired, notice: { ...n, early: k.notice_early, seen: k.notice_seen }, bundle_id: inBundle.get(b.id) || null, fits: fits.has(b.id) };
  }).sort((a, b) => rank(a) - rank(b) || a.date_from.localeCompare(b.date_from));
}
/** Tells someone sooner that nothing was found. Their app picks it up the next time it asks. */
export function tellNow(id) {
  const b = brief(id);
  if (!b) throw new AppError('not_found', 404);
  if (!['open', 'bundled'].includes(b.status)) throw new AppError('wrong_step', 409);
  if (!b.notice_early) { run('UPDATE briefs SET notice_early=?, notice_seen=NULL WHERE id=?', now(), id); log('you', 'notice_given', id); }
}

export function createBundle(ids, actor = 'you') {
  const uniq = [...new Set(Array.isArray(ids) ? ids : [])];
  const members = uniq.map((id) => briefs().find((b) => b.id === id && b.status === 'open'));
  if (!members.length || members.some((b) => !b)) throw new AppError('brief_taken', 409);
  const plan = planBundle(members, settings().van_m3);
  if (!plan) throw new AppError('cannot_share');
  return tx(() => {
    const { lastInsertRowid } = run('INSERT INTO bundles (status,data,created) VALUES (?,seal(?),?)', 'planned', JSON.stringify(plan), now());
    for (const id of uniq) run("UPDATE briefs SET status='bundled' WHERE id=?", id);
    log(actor, 'bundle_created', lastInsertRowid);
    return Number(lastInsertRowid);
  });
}

const row = (id) => { const b = one('SELECT * FROM bundles WHERE id=?', id); if (!b) throw new AppError('not_found', 404); return { ...b, data: JSON.parse(b.data) }; };
export function bundle(id) {
  const b = row(id);
  const members = b.data.members.map((m) => brief(m)).filter(Boolean).map((m) => ({ ...m.data, status: m.status, offer: m.offer, source: m.source }));
  const quotes = all('SELECT q.*, m.name, m.licensed, m.insured AS mover_insured FROM quotes q JOIN movers m ON m.id=q.mover_id WHERE bundle_id=? ORDER BY cents', id)
    .map((q) => ({ ...q, insured: safe(q.insured, q.mover_insured), shares: split(q.cents, members) }));
  return { id: b.id, status: b.status, quote_id: b.quote_id, created: b.created, ...b.data, cur: currency(b.data.stops[0].area), members, quotes,
    messages: all('SELECT id,mover_id,kind,status,answer FROM messages WHERE bundle_id=?', id), movers: nearbyMovers(b.data) };
}
export const bundles = () => all('SELECT * FROM bundles ORDER BY created DESC').map((b) => ({ id: b.id, status: b.status, created: b.created, ...JSON.parse(b.data) }));

export function dissolve(id) {
  const b = row(id);
  if (['confirmed', 'done'].includes(b.status)) throw new AppError('already_confirmed', 409);
  tx(() => { for (const m of b.data.members) run("UPDATE briefs SET status='open', offer=NULL, hold=? WHERE id=?", now(), m); run('DELETE FROM bundles WHERE id=?', id); log('you', 'bundle_dissolved', id); });
}

// ---- movers
export function cleanMover(m) {
  const name = clip(m.name, 120), area = findArea(clip(m.area, 80), { country: m.country });
  if (!name || !area) throw new AppError('bad_mover');
  const email = clip(m.email, 200);
  if (email && !/^[^\s@,;?&<>"]+@[^\s@,;?&<>"]+\.[^\s@,;?&<>"]+$/.test(email)) throw new AppError('bad_email');
  const website = /^https?:\/\/\S+$/i.test(m.website || '') ? clip(m.website, 300) : '';
  return { name, area, city: clip(m.city, 80) || regionOf(area).name, email, phone: clip(m.phone, 60), website, capacity: Number(m.capacity) > 0 ? Math.min(200, Number(m.capacity)) : null, licensed: m.licensed ? 1 : 0, insured: m.insured ? 1 : 0, no_contact: m.no_contact ? 1 : 0 };
}
export const movers = () => all('SELECT * FROM movers').sort((a, b) => a.name.localeCompare(b.name));
export function saveMover(input, id) {
  const m = cleanMover(input), v = [m.name, m.area, m.city, m.email, m.phone, m.website, m.capacity, m.licensed, m.insured, m.no_contact];
  if (id) { run('UPDATE movers SET name=seal(?),area=seal(?),city=seal(?),email=seal(?),phone=seal(?),website=seal(?),capacity=?,licensed=?,insured=?,no_contact=? WHERE id=?', ...v, id); return id; }
  return Number(run('INSERT INTO movers (name,area,city,email,phone,website,capacity,licensed,insured,no_contact,source,source_id) VALUES (seal(?),seal(?),seal(?),seal(?),seal(?),seal(?),?,?,?,?,?,mask(?))', ...v, input.source === 'osm' ? 'osm' : 'manual', input.source_id || null).lastInsertRowid);
}
/** Quotes and messages go with the mover, so not while people are being offered, or have been promised, this mover's van. */
export function removeMover(id) {
  if (one("SELECT 1 x FROM bundles b JOIN quotes q ON q.id=b.quote_id WHERE q.mover_id=? AND b.status IN ('offered','confirmed')", id)) throw new AppError('mover_busy', 409);
  run('DELETE FROM movers WHERE id=?', id);
}

export function nearbyMovers(b) {
  const points = b.stops.map((s) => s.area);
  return movers().filter((m) => !m.no_contact && (!m.capacity || m.capacity >= b.peak))
    .map((m) => ({ ...m, km: Math.round(Math.min(...points.map((p) => km(m.area, p)))) }))
    .filter((m) => m.km <= 120).sort((a, b2) => (b2.licensed + b2.insured) - (a.licensed + a.insured) || a.km - b2.km).slice(0, 30);
}

/** Moving companies near a postal region or a town anywhere in the world, from OpenStreetMap. Free, no key. */
export async function searchMovers(place, fetcher = fetch, country = '') {
  const area = findArea(clip(place, 80), { country }), r = regionOf(area);
  if (!r) throw new AppError('bad_area');
  const q = `[out:json][timeout:25];(nwr["office"="moving_company"](around:35000,${r.lat},${r.lon});nwr["shop"="moving_company"](around:35000,${r.lat},${r.lon}););out tags 200;`;
  let data;
  try {
    const res = await fetcher('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'user-agent': `bundlemove/${VERSION}`, 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ data: q }), signal: AbortSignal.timeout(40000) });
    if (!res.ok) throw 0;
    data = await readAnswer(res, 20_000_000);
  } catch { throw new AppError('osm_unreachable', 502); }
  let added = 0;
  for (const e of data.elements || []) {
    const t = e.tags || {}, id = `osm:${e.type}/${e.id}`;
    if (!t.name || one('SELECT 1 x FROM movers WHERE source_id=mask(?)', id)) continue;
    const zip = t['addr:postcode'] || '', plz = countryAt(area) !== 'DE' ? area : /^\d{5}$/.test(zip) && isArea(zip) ? zip : area.slice(0, 2);
    const first = (v) => String(v || '').split(';')[0].trim();
    const m = { name: t.name, area: plz, city: t['addr:city'], phone: first(t.phone || t['contact:phone']), email: first(t.email || t['contact:email']), website: first(t.website || t['contact:website']), source: 'osm', source_id: id };
    try { saveMover(m); added++; } catch { try { saveMover({ ...m, email: '' }); added++; } catch { /* unusable entry */ } }
  }
  log('you', 'movers_found', added);
  return { found: (data.elements || []).length, added };
}

// ---- asking, quotes, offers
export function askMovers(id, moverIds, actor = 'you') {
  const b = bundle(id);
  if (!['planned', 'asking'].includes(b.status)) throw new AppError('wrong_step', 409);
  let written = 0;
  tx(() => {
    for (const mid of new Set(moverIds || [])) {
      const m = one('SELECT * FROM movers WHERE id=? AND no_contact=0', mid);
      if (!m || b.messages.some((x) => x.mover_id === m.id && x.kind === 'request' && x.status !== 'rejected')) continue;
      const lang = talk(m.area), { subject, body } = quoteRequest(actor === 'you' ? b : { ...b, members: b.members.map((x) => ({ ...x, note: '', items: x.items.map((i) => (i.id ? i : { ...i, name: '' })) })) }, lang); // what nobody has read could hold a name, or advertising of a stranger
      run('INSERT INTO messages (bundle_id,mover_id,kind,language,subject,body,status,created) VALUES (?,?,?,?,seal(?),seal(?),?,?)', id, m.id, 'request', lang, subject, body, 'draft', now());
      written++;
    }
    if (written) { run("UPDATE bundles SET status='asking' WHERE id=?", id); log(actor, 'requests_written', id); }
  });
  return written;
}
export const messages = () => all('SELECT x.*, m.name AS mover, m.email, m.phone, m.website FROM messages x JOIN movers m ON m.id=x.mover_id ORDER BY x.id DESC');
const STEPS = { draft: ['approved', 'rejected'], approved: ['sent', 'draft', 'rejected'], sent: [], rejected: [] };
export function moveMessage(id, { status, subject, body }) {
  const m = one('SELECT * FROM messages WHERE id=?', id);
  if (!m) throw new AppError('not_found', 404);
  if (subject !== undefined || body !== undefined) {
    if (m.status !== 'draft') throw new AppError('wrong_step', 409);
    run('UPDATE messages SET subject=seal(?), body=seal(?) WHERE id=?', clip(subject ?? m.subject, 200), String(body ?? m.body).slice(0, 5000), id);
  }
  if (status) {
    if (!STEPS[m.status].includes(status)) throw new AppError('wrong_step', 409);
    run('UPDATE messages SET status=?, auto=NULL WHERE id=?', status, id); // from here on it is the owner's, not the bundler's
    log('you', `message_${status}`, m.bundle_id);
  }
}

/** Insured if the answer says so (1), or if the owner has ticked that the mover is and the answer does not say otherwise (-1). */
const safe = (said, mover) => said > 0 || (!(said < 0) && !!mover);
export function addQuote(id, { mover_id, euros, day, insured, note }) {
  const b = row(id), cents = Math.round(Number(euros) * 100);
  if (!['planned', 'asking'].includes(b.status)) throw new AppError('wrong_step', 409);
  if (!one('SELECT 1 x FROM movers WHERE id=?', mover_id) || !(cents > 0 && cents < 1e14)) throw new AppError('bad_quote');
  if (!isDate(day) || day < b.data.date_from || day > b.data.date_to) throw new AppError('quote_day');
  run('INSERT INTO quotes (bundle_id,mover_id,cents,day,insured,note,created) VALUES (?,?,?,?,?,seal(?),?)', id, mover_id, cents, day, insured ? 1 : 0, clip(note, 300), now());
  if (b.status === 'planned') run("UPDATE bundles SET status='asking' WHERE id=?", id);
  log('you', 'quote_added', id);
}

// ---- answers an agent of the owner finds in their mailbox
/** The vans movers have been asked about, with who really got the request, when, and what came back. */
export const replies = () => bundles().filter((b) => b.status === 'asking').map((b) => {
  const sent = all("SELECT x.mover_id, x.subject, x.created, x.auto, x.answer, m.name, m.email, m.website, m.insured FROM messages x JOIN movers m ON m.id=x.mover_id WHERE x.bundle_id=? AND x.kind='request' AND x.status='sent' ORDER BY x.id", b.id), last = (n) => one('SELECT cents,day,insured FROM quotes WHERE bundle_id=? AND mover_id=? ORDER BY id DESC LIMIT 1', b.id, n);
  return { id: b.id, stops: b.stops, volume: b.volume, people: b.members.length, date_from: b.date_from, date_to: b.date_to, cur: currency(b.stops[0].area), subjects: [...new Set(sent.map((x) => x.subject))],
    movers: sent.map((x) => { const q = last(x.mover_id); return { id: x.mover_id, name: x.name, email: x.email || '', website: x.website || '', asked_on: askedOn(x), status: q ? 'quoted' : x.answer === 'no' ? 'no' : 'asked', ...(q ? { cents: q.cents, day: q.day, insured: safe(q.insured, x.insured) } : {}) }; }) };
}).filter((b) => b.movers.length);
/** Sent by hand, only the day it was written is known. It cannot have gone out before. */
const askedOn = (m) => (/^\d{4}-/.test(m.auto || '') ? m.auto : m.created).slice(0, 10);
/** What one mail says. The newest one counts, so it replaces what was noted for this mover. A van number can come back after a van was dissolved, so a mail from before the request is about something else. */
export function noteReply({ van, mover, answer, price, day, insured, mail_date }) {
  const b = one('SELECT id FROM bundles WHERE id=?', Number(van) || 0) && row(Number(van)); if (!b) throw new AppError('no_van', 404); if (b.status !== 'asking') throw new AppError('van_closed', 409);
  const m = one("SELECT * FROM messages WHERE bundle_id=? AND mover_id=? AND kind='request' AND status='sent' ORDER BY id DESC LIMIT 1", b.id, Number(mover) || 0); if (!m) throw new AppError('not_asked', 409);
  // A day of leeway each way, because the server and the mailbox may be in different time zones.
  const near = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10); if (!isDate(mail_date) || mail_date < near(askedOn(m), -1) || mail_date > near(localDay(), 1)) throw new AppError('old_mail', 409);
  const cents = Math.round(Number(price) * 100), yes = answer === 'price'; if (!yes && answer !== 'no_offer') throw new AppError('bad_request');
  if (yes && !(cents > 0 && cents < 1e14)) throw new AppError('van_price'); if (yes && (!isDate(day) || day < b.data.date_from || day > b.data.date_to || day < localDay())) throw new AppError('van_day');
  tx(() => {
    run('DELETE FROM quotes WHERE bundle_id=? AND mover_id=?', b.id, m.mover_id); run('UPDATE messages SET answer=? WHERE id=?', yes ? null : 'no', m.id);
    if (yes) { run('INSERT INTO quotes (bundle_id,mover_id,cents,day,insured,note,created) VALUES (?,?,?,?,?,seal(?),?)', b.id, m.mover_id, cents, day, insured === true ? 1 : insured === false ? -1 : 0, '', now()); log('agent', 'quote_added', b.id); }
  });
  return replies().find((x) => x.id === b.id);
}

/** Offers every load its share of one quote. Nobody is committed until they accept. */
export function chooseQuote(quoteId) {
  const q = one('SELECT * FROM quotes WHERE id=?', quoteId);
  if (!q) throw new AppError('not_found', 404);
  const b = bundle(q.bundle_id);
  if (b.status !== 'asking') throw new AppError('wrong_step', 409);
  const m = one('SELECT * FROM movers WHERE id=?', q.mover_id), shares = split(q.cents, b.members);
  tx(() => {
    for (const x of b.members) run("UPDATE briefs SET status='offered', offer=seal(?), notice_early=NULL, notice_seen=NULL WHERE id=?", JSON.stringify({ cents: shares[x.id], cur: b.cur, day: q.day, mover: m.name, city: m.city, insured: safe(q.insured, m.insured), licensed: !!m.licensed, loads: b.members.length, note: q.note || '', contact: { email: m.email || '', phone: m.phone || '', website: m.website || '' } }), x.id);
    run("UPDATE bundles SET status='offered', quote_id=? WHERE id=?", q.id, b.id);
    log('you', 'offers_made', b.id);
  });
}

/** One load says yes or no. All yes confirms the van; one no reopens the bundle. */
export function answerOffer(id, accept) {
  const b = brief(id);
  if (!b || b.status !== 'offered' || (accept && b.offer.day < localDay())) throw new AppError('no_offer', 409);
  const found = bundles().find((x) => x.status === 'offered' && x.members.includes(id));
  if (!found) throw new AppError('no_offer', 409);
  tx(() => {
    log('mover', accept ? 'offer_accepted' : 'offer_declined', id);
    if (!accept) {
      for (const m of found.members) run("UPDATE briefs SET status='open', offer=NULL, hold=? WHERE id=?", now(), m);
      run("UPDATE bundles SET status='declined' WHERE id=?", found.id);
      return;
    }
    run("UPDATE briefs SET status='accepted' WHERE id=?", id);
    if (found.members.every((m) => one('SELECT status FROM briefs WHERE id=?', m).status === 'accepted')) {
      for (const m of found.members) run("UPDATE briefs SET status='confirmed' WHERE id=?", m);
      run("UPDATE bundles SET status='confirmed' WHERE id=?", found.id);
      const full = bundle(found.id), q = full.quotes.find((x) => x.id === full.quote_id);
      const lang = talk(one('SELECT area FROM movers WHERE id=?', q.mover_id).area), { subject, body } = confirmation(full, q, lang);
      run('INSERT INTO messages (bundle_id,mover_id,kind,language,subject,body,status,created) VALUES (?,?,?,?,seal(?),seal(?),?,?)', found.id, q.mover_id, 'confirm', lang, subject, body, 'draft', now());
      lighten(found.id, q.id);
      log('bundlemove', 'bundle_confirmed', found.id);
    }
  });
}
/** Everybody has agreed, so the list of things, the texts to movers and the other prices have done their work. */
function lighten(id, chosen) {
  for (const m of row(id).data.members) run('UPDATE briefs SET data=seal(?) WHERE id=?', JSON.stringify(slim(brief(m).data)), m);
  run("UPDATE messages SET subject=seal(''), body=seal('') WHERE bundle_id=? AND kind='request'", id); run('DELETE FROM quotes WHERE bundle_id=? AND id<>?', id, chosen);
}
export function finish(id) {
  const b = row(id);
  if (b.status !== 'confirmed') throw new AppError('wrong_step', 409);
  tx(() => { run("UPDATE bundles SET status='done' WHERE id=?", id); for (const m of b.data.members) run("UPDATE briefs SET status='done' WHERE id=?", m); log('you', 'bundle_done', id); });
}

/** Quotes and requests go with their bundle (see the foreign keys in db.mjs). */
export const eraseBundle = (id) => run('DELETE FROM bundles WHERE id=?', id);
/** So many days after its last possible day a request is gone, with everything about it. */
export const KEEP_DAYS = 7;
/** Data nobody needs any more goes a week after its last possible day. The log of what happened goes after 30 days. Runs at the start and once a day. */
export function purge(today = localDay()) {
  const gone = (x) => (Date.parse(today) - Date.parse(x.date_to)) / 864e5 > KEEP_DAYS, old = briefs().filter(gone);
  tx(() => { for (const b of bundles().filter(gone)) eraseBundle(b.id); for (const b of old) run('DELETE FROM briefs WHERE id=?', b.id); run('DELETE FROM events WHERE at<?', `${addDays(today, -30)}T00:00:00.000Z`); });
  return old.length;
}
