// Asking movers for your own move, without any service: find companies near both towns, write the request, note
// what they answer, book one. The messages go out from the person's own mailbox, sent by them or by their agent after their yes; nothing goes out from here.
import { AppError, readAnswer, seen as clip, VERSION, localDay, sha256 } from './core.mjs';
import { settings } from './settings.mjs';
import { all, one, run, now, log, tx } from './db.mjs';
import { regionOf, areaName, talk, currency } from './geo.mjs';
import { away } from './places.mjs';
import { ownRequest, askBack } from './messages.mjs';
import { getMove } from './moves.mjs';

const mailOk = (v) => /^[^\s@,;?&<>"]+@[^\s@,;?&<>"]+\.[^\s@,;?&<>"]+$/.test(v);
const STATES = ['found', 'asked', 'quoted', 'no'];
const FIELDS = 'id,side,name,email,phone,website,km,status,cents,day,insured,source,yes';

/** Name and ways to reach a mover. Without one of them nobody can ask. */
function clean(m) {
  const email = clip(m.email, 200), website = clip(m.website, 300), c = { name: clip(m.name, 120), email: mailOk(email) ? email : '', phone: clip(m.phone, 60), website: /^https?:\/\/[^\s"<>]+$/i.test(website) ? website : /^www\.[^\s"<>]+$/i.test(website) ? `https://${website}` : '' };
  return c.name && (c.email || c.phone || c.website) ? c : null;
}
/** Moving companies around points on the map, from OpenStreetMap. It gets the points and this computer's address, nothing about the move. */
export async function companies(points, radius, fetcher = fetch) {
  const near = points.map((p) => ['office', 'shop'].map((k) => `nwr["${k}"="moving_company"](around:${radius},${p.lat.toFixed(2)},${p.lon.toFixed(2)});`).join('')).join('');
  let data;
  try {
    const res = await fetcher('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'user-agent': `bundlemove/${VERSION}`, 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ data: `[out:json][timeout:25];(${near});out center 300;` }), signal: AbortSignal.timeout(40_000) });
    if (!res.ok) throw 0;
    data = await readAnswer(res, 20_000_000);
  } catch { throw new AppError('osm_unreachable', 502); }
  const first = (v) => String(v || '').split(';')[0].trim();
  return (Array.isArray(data.elements) ? data.elements : []).map((e) => {
    const t = e.tags || {}, at = e.center || e;
    return { key: `osm:${e.type}/${e.id}`, lat: Number(at.lat), lon: Number(at.lon), ...clean({ name: t.name, email: first(t.email || t['contact:email']), phone: first(t.phone || t['contact:phone'] || t['contact:mobile']), website: first(t.website || t['contact:website']) }) };
  }).filter((m) => m.name && Number.isFinite(m.lat) && Number.isFinite(m.lon));
}
/** Movers for the demo. Nobody real gets a message from somebody who only tries the app. */
const INVENTED = [['Beispiel Umzüge', 'umzug@example.com', '', 4], ['Example Movers', 'movers@example.com', '', 9], ['Demo Transport', '', '+49 30 000000', 15]];
export const invented = async (points) => points.flatMap((p, i) => INVENTED.map(([name, email, phone, km], n) => ({ key: `demo:${i}${n}`, name: i ? `${name} ${i + 1}` : name, email: i ? email.replace('@', `${i + 1}@`) : email, phone: i && phone ? `${phone}${i + 1}` : phone, website: '', lat: p.lat + km / 111, lon: p.lon })));

const add = (id, side, m, km, source, key) => run('INSERT OR IGNORE INTO asks (move_id,source_id,side,name,email,phone,website,km,status,source,created) VALUES (?,mask(?),?,seal(?),seal(?),seal(?),seal(?),?,?,?,?)', id, key, side, m.name, m.email, m.phone, m.website, km, 'found', source, now());
const own = (id, n) => { const r = one(`SELECT ${FIELDS} FROM asks WHERE id=? AND move_id=?`, Number(n), id); if (!r) throw new AppError('not_found', 404); return r; };
/** A move can be asked about while it is a complete draft. */
function ready(id) { const m = getMove(id); if (m.status !== 'draft') throw new AppError('wrong_step', 409); if (m.missing.length) throw new AppError('incomplete'); return m; }
const ends = (m) => ['from', 'to'].map((side) => ({ side, area: m.move[side].area, ...regionOf(m.move[side].area) }));

/** Looks near both towns, and wider where hardly anybody is listed. Movers already on the list keep what was noted. */
export async function find(id, source = companies, actor = 'you') {
  const m = ready(id), points = ends(m), spots = points[0].lat === points[1].lat && points[0].lon === points[1].lon ? points.slice(0, 1) : points;
  let list = await source(spots, 35_000); if (list.length < 5) list = await source(spots, 100_000);
  const before = count(id), seen = new Set(all('SELECT name,email,phone,website FROM asks WHERE move_id=?', id).map(who));
  const placed = list.map((c) => { const [km, side] = spots.map((p) => [away(p, c), p.side]).sort((a, b) => a[0] - b[0])[0]; return { ...c, km: Math.round(km), side }; })
    .sort((a, b) => !!b.email - !!a.email || a.km - b.km);
  tx(() => { for (const p of spots) for (const c of placed.filter((x) => x.side === p.side && !seen.has(who(x))).slice(0, 20)) { if (seen.has(who(c))) continue; seen.add(who(c)); add(id, c.side, c, c.km, c.key.split(':')[0], c.key); } });
  log(actor, 'own_found', id);
  return { ...state(id), added: count(id) - before };
}
/** One company with two offices in the list is still one company. */
const who = (m) => `${m.name.toLowerCase()}|${m.email || m.website || m.phone}`;
const count = (id) => one('SELECT count(*) n FROM asks WHERE move_id=?', id).n;
/** How many have been asked and have not answered or been given up yet. */
export const waiting = (id) => one("SELECT count(*) n FROM asks WHERE move_id=? AND status IN ('asked','quoted')", id).n;

/** How many movers are at which stage. */
export const tally = (id) => Object.fromEntries(all('SELECT status, count(*) n FROM asks WHERE move_id=? GROUP BY status', id).map((r) => [r.status, r.n]));

// ---- the one yes: the person agrees once to one message and to at most MOST movers. Their agent then sends it.
export const MOST = 5;
/** Changes as soon as the message does, so an old yes never covers a new text. */
const print = (m) => sha256(['from', 'to'].map((s) => { const { subject, body } = ownRequest(m.brief, talk(m.move[s].area)); return subject + body; }).join('\n')).slice(0, 16);
/** What the person agreed to: { at, left }, or null. */
export function agreed(id) {
  const m = getMove(id), yes = one('SELECT yes FROM moves WHERE id=?', id)?.yes; if (!yes || m.missing.length || yes.split(' ')[1] !== print(m)) return null;
  return { at: yes.split(' ')[0], left: Math.max(0, MOST - one('SELECT count(*) n FROM asks WHERE move_id=? AND yes=?', id, yes).n) };
}
/** Notes the yes. Without a connected mailbox there is nothing to say yes to, because nothing could be sent. */
export function agree(id) {
  const m = ready(id); if (!settings().mailbox) throw new AppError('mailbox_first', 409);
  run('UPDATE moves SET yes=? WHERE id=?', `${now()} ${print(m)}`, id); log('you', 'own_yes', id); return agreed(id);
}
/** How far the person's agent has come: sent to so many, so many have answered. */
export const progress = (id) => { const r = one("SELECT count(*) sent, sum(status IN ('quoted','no')) answered, sum(status='quoted') offers FROM asks WHERE move_id=? AND yes IS NOT NULL AND status<>'found'", id); return { sent: r.sent, answered: r.answered || 0, offers: r.offers || 0 }; };
/** Who has received a request, for the person who wants to know. */
export const recipients = () => all("SELECT move_id,name,email,phone,website,status FROM asks WHERE status IN ('asked','quoted','no') ORDER BY move_id, id");

/** Everything the page needs. `mails` holds the request in every language it may go out in, `mine` in the reader's. */
export function state(id, tongue = 'en') {
  const m = getMove(id), lang = { from: talk(m.move.from.area), to: talk(m.move.to.area) }, rank = { quoted: 0, asked: 1, found: 2, no: 3 };
  if (m.missing.length) throw new AppError('incomplete');
  const mark = print(m), movers = all(`SELECT ${FIELDS} FROM asks WHERE move_id=?`, id).map((a) => ({ ...a, insured: !!a.insured, by_agent: !!a.yes, old: !!a.yes && a.yes.split(' ')[1] !== mark, yes: undefined, lang: lang[a.side], town: areaName(m.move[a.side].area, tongue) }))
    .sort((a, b) => rank[a.status] - rank[b.status] || (a.cents ?? 0) - (b.cents ?? 0) || !!b.email - !!a.email || (a.km ?? 0) - (b.km ?? 0) || a.id - b.id);
  const mails = Object.fromEntries([...new Set([lang.from, lang.to, 'en', tongue])].map((l) => [l, ownRequest(m.brief, l)]));
  return { id, status: m.status, move: m.move, estimate: m.estimate, cur: currency(m.move.from.area), movers, mails, mailbox: settings().mailbox, agreed: agreed(id), most: MOST };
}
/** The prices side by side. Only offers for this version of the move, on a day the person wanted, compete with each other. A price far below the estimate stands apart until the mover has said what it includes, unless all of them are that low: then the estimate is off. No AI does these sums, and nothing here chooses. */
export function compare(id) {
  ready(id); const s = state(id), { date_from, date_to } = s.move, e = s.estimate?.cur === s.cur ? s.estimate : null, quoted = s.movers.filter((m) => m.status === 'quoted').sort((a, b) => a.cents - b.cents || a.day.localeCompare(b.day) || a.id - b.id);
  const off = (m) => m.day < date_from || m.day > date_to, fit = quoted.filter((m) => !m.old && !off(m)), tiny = (m) => !!e && m.cents < e.low * 60, odd = fit.length > 1 && fit.every(tiny) ? [] : fit.filter(tiny), fair = fit.filter((m) => !odd.includes(m)), low = fair[0]?.cents, ids = (list) => list.map((m) => m.id), first = fair.map((m) => m.day).sort()[0], safe = fair.filter((m) => m.insured);
  const offers = fair.map((m) => ({ ...m, more: m.cents - low, percent: Math.round((m.cents / low - 1) * 100), estimate: !e ? '' : m.cents < e.low * 100 ? 'below' : m.cents > e.high * 100 ? 'above' : 'within' }));
  // A lower offer is held against a mover only if it is worth the same: an insured load is not compared with one nobody insures. A price that stands apart is no argument either.
  const back = quoted.filter((m) => !m.old).map((m) => { const lower = off(m) || odd.includes(m) ? 0 : offers.find((x) => x.cents < m.cents && (x.insured || !m.insured))?.cents || 0; return { id: m.id, name: m.name, lang: m.lang, lower, ...askBack(getMove(id).brief, { cents: m.cents, cur: s.cur, day: m.day, lower, off: off(m), odd: odd.includes(m), insured: m.insured }, m.lang) }; });
  return { id, cur: s.cur, date_from, date_to, estimate: s.estimate, offers, apart: quoted.filter((m) => !fair.includes(m)).map((m) => ({ ...m, why: m.old ? 'old' : off(m) ? 'day' : 'odd' })), cheapest: ids(fair.filter((m) => m.cents === low)), earliest: ids(fair.filter((m) => m.day === first)), insured: ids(safe), cheapest_insured: ids(safe.filter((m) => m.cents === safe[0].cents)), back, waiting: s.movers.filter((m) => m.status === 'asked').length, declined: s.movers.filter((m) => m.status === 'no').length };
}
/** Somebody the person knows themselves, or found. The same name again completes the entry that is there. */
export function addOwn(id, input) {
  ready(id); if (clip(input.email, 200) && !mailOk(clip(input.email, 200))) throw new AppError('bad_email');
  const c = clean(input); if (!c) throw new AppError('need_contact');
  const same = all(`SELECT ${FIELDS} FROM asks WHERE move_id=? AND status='found'`, id).find((m) => m.name.toLowerCase() === c.name.toLowerCase() && (!m.email || !c.email || m.email === c.email) && ['email', 'phone', 'website'].some((k) => !m[k] && c[k]));
  if (same) run('UPDATE asks SET email=seal(?), phone=seal(?), website=seal(?) WHERE id=?', same.email || c.email, same.phone || c.phone, same.website || c.website, same.id);
  else add(id, input.side === 'to' ? 'to' : 'from', c, null, 'manual', null);
  return state(id);
}
/** What happened with a mover: asked, a price came, or no offer. */
export function note(id, n, { status, amount, day, insured }, actor = 'you') {
  ready(id); const was = own(id, n); if (!STATES.includes(status)) throw new AppError('bad_request');
  const cents = Math.round(Number(amount) * 100);
  if (status === 'quoted' && (!(cents > 0 && cents < 1e10) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day)) || day < localDay())) throw new AppError('bad_own_quote');
  if (actor === 'agent' && status === 'quoted' && was.status === 'found') throw new AppError('not_asked', 409); // an answer to a request nobody sent: a forged mail
  const q = status === 'quoted'; run('UPDATE asks SET status=?, cents=?, day=?, insured=? WHERE id=?', status, q ? cents : null, q ? day : null, q && insured === true ? 1 : 0, Number(n));
}
/** Several at once, after one email to all of them. */
export function markAsked(id, ids, actor = 'you') {
  ready(id); const list = [...new Set(Array.isArray(ids) ? ids.map(Number) : [])].slice(0, 50).map((n) => own(id, n)); if (!list.length) throw new AppError('bad_request');
  if (actor === 'agent') return byAgent(id, list);
  tx(() => { for (const a of list) if (['found', 'no'].includes(a.status)) run("UPDATE asks SET status='asked' WHERE id=?", a.id); });
  log(actor, 'own_asked', id);
}
/** Only under a yes, and never more than it covers. Whoever knows an older version may get the new one. */
function byAgent(id, list) {
  if (!settings().mailbox) throw new AppError('mailbox_first', 409);
  // In one step, so that two agents at the same time cannot use the same yes twice.
  tx(() => {
  const yes = one('SELECT yes FROM moves WHERE id=?', id).yes, a = agreed(id); if (!a) throw new AppError('need_yes', 409);
  const fresh = list.filter((x) => x.status === 'found' || (x.yes && x.yes.split(' ')[1] !== yes.split(' ')[1])); if (fresh.length > a.left) throw new AppError('yes_used', 409);
  for (const x of fresh) run("UPDATE asks SET status='asked', cents=NULL, day=NULL, insured=0, yes=? WHERE id=?", yes, x.id);
  });
  log('agent', 'own_asked', id);
}
export function drop(id, n) { ready(id); own(id, n); run('DELETE FROM asks WHERE id=?', Number(n)); }
/** The person has chosen. From here on it goes like any confirmed transport: they give the mover their address. */
export function book(id, n) {
  const m = ready(id), a = own(id, n); if (a.status !== 'quoted') throw new AppError('wrong_step', 409);
  const offer = { cents: a.cents, cur: currency(m.move.from.area), day: a.day, mover: a.name, city: '', insured: !!a.insured, licensed: false, loads: 1, note: '', contact: { email: a.email, phone: a.phone, website: a.website } };
  run("UPDATE moves SET status='confirmed', via='own', hub=NULL, offer=seal(?), sent=?, handed=NULL WHERE id=?", JSON.stringify(offer), now(), id);
  log('you', 'own_booked', id);
}

/** For the file with the person's own data, and back from it. */
export const saved = (id) => all('SELECT side,name,email,phone,website,km,status,cents,day,insured,source,source_id,yes FROM asks WHERE move_id=? ORDER BY id', id);
export function restore(id, list) {
  for (const x of Array.isArray(list) ? list.slice(0, 200) : []) {
    const c = clean(x || {}); if (!c) continue;
    const quoted = x.status === 'quoted' && Number.isInteger(x.cents) && x.cents > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.day), status = quoted ? 'quoted' : ['asked', 'no'].includes(x.status) ? x.status : 'found';
    const r = add(id, x.side === 'to' ? 'to' : 'from', c, Number.isFinite(x.km) ? Math.round(x.km) : null, x.source === 'osm' ? 'osm' : 'manual', x.source === 'osm' && /^(?:osm:\w+\/\d+|m:[0-9a-f]{32})$/.test(x.source_id) ? x.source_id : null);
    if (r.changes && typeof x.yes === 'string' && /^[\dTZ:.-]{20,30} [0-9a-f]{16}$/.test(x.yes)) run('UPDATE asks SET yes=? WHERE id=?', x.yes, Number(r.lastInsertRowid));
    if (r.changes && status !== 'found') run('UPDATE asks SET status=?, cents=?, day=?, insured=? WHERE id=?', status, quoted ? x.cents : null, quoted ? x.day : null, quoted && x.insured ? 1 : 0, Number(r.lastInsertRowid));
  }
}
