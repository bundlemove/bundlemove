// Asking movers for your own move, without any service: find companies near both towns, write the request, note
// what they answer, book one. The messages go out from the person's own mailbox, sent by them or by their agent after their yes; nothing goes out from here.
import { AppError, VERSION, localDay } from './core.mjs';
import { all, one, run, now, log, tx } from './db.mjs';
import { regionOf, areaName, talk, currency } from './geo.mjs';
import { away } from './places.mjs';
import { ownRequest } from './messages.mjs';
import { getMove } from './moves.mjs';

const clip = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const mailOk = (v) => /^[^\s@,;?&<>"]+@[^\s@,;?&<>"]+\.[^\s@,;?&<>"]+$/.test(v);
const STATES = ['found', 'asked', 'quoted', 'no'];
const FIELDS = 'id,side,name,email,phone,website,km,status,cents,day,insured,source';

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
    data = await res.json();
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

const add = (id, side, m, km, source, key) => run('INSERT OR IGNORE INTO asks (move_id,source_id,side,name,email,phone,website,km,status,source,created) VALUES (?,?,?,seal(?),seal(?),seal(?),seal(?),?,?,?,?)', id, key, side, m.name, m.email, m.phone, m.website, km, 'found', source, now());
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

/** Everything the page needs. `mails` holds the request in every language it may go out in, `mine` in the reader's. */
export function state(id, tongue = 'en') {
  const m = getMove(id), lang = { from: talk(m.move.from.area), to: talk(m.move.to.area) }, rank = { quoted: 0, asked: 1, found: 2, no: 3 };
  if (m.missing.length) throw new AppError('incomplete');
  const movers = all(`SELECT ${FIELDS} FROM asks WHERE move_id=?`, id).map((a) => ({ ...a, insured: !!a.insured, lang: lang[a.side], town: areaName(m.move[a.side].area, tongue) }))
    .sort((a, b) => rank[a.status] - rank[b.status] || (a.cents ?? 0) - (b.cents ?? 0) || !!b.email - !!a.email || (a.km ?? 0) - (b.km ?? 0) || a.id - b.id);
  const mails = Object.fromEntries([...new Set([lang.from, lang.to, 'en', tongue])].map((l) => [l, ownRequest(m.brief, l)]));
  return { id, status: m.status, move: m.move, estimate: m.estimate, cur: currency(m.move.from.area), movers, mails };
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
export function note(id, n, { status, amount, day, insured }) {
  ready(id); own(id, n); if (!STATES.includes(status)) throw new AppError('bad_request');
  const cents = Math.round(Number(amount) * 100);
  if (status === 'quoted' && (!(cents > 0 && cents < 1e10) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day)) || day < localDay())) throw new AppError('bad_own_quote');
  const q = status === 'quoted'; run('UPDATE asks SET status=?, cents=?, day=?, insured=? WHERE id=?', status, q ? cents : null, q ? day : null, q && insured === true ? 1 : 0, Number(n));
}
/** Several at once, after one email to all of them. */
export function markAsked(id, ids, actor = 'you') {
  ready(id); const list = [...new Set(Array.isArray(ids) ? ids.map(Number) : [])].slice(0, 50).map((n) => own(id, n)); if (!list.length) throw new AppError('bad_request');
  tx(() => { for (const a of list) if (['found', 'no'].includes(a.status)) run("UPDATE asks SET status='asked' WHERE id=?", a.id); });
  log(actor, 'own_asked', id);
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
export const saved = (id) => all('SELECT side,name,email,phone,website,km,status,cents,day,insured,source,source_id FROM asks WHERE move_id=? ORDER BY id', id);
export function restore(id, list) {
  for (const x of Array.isArray(list) ? list.slice(0, 200) : []) {
    const c = clean(x || {}); if (!c) continue;
    const quoted = x.status === 'quoted' && Number.isInteger(x.cents) && x.cents > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.day), status = quoted ? 'quoted' : ['asked', 'no'].includes(x.status) ? x.status : 'found';
    const r = add(id, x.side === 'to' ? 'to' : 'from', c, Number.isFinite(x.km) ? Math.round(x.km) : null, x.source === 'osm' ? 'osm' : 'manual', x.source === 'osm' && /^osm:\w+\/\d+$/.test(x.source_id) ? x.source_id : null);
    if (r.changes && status !== 'found') run('UPDATE asks SET status=?, cents=?, day=?, insured=? WHERE id=?', status, quoted ? x.cents : null, quoted ? x.day : null, quoted && x.insured ? 1 : 0, Number(r.lastInsertRowid));
  }
}
