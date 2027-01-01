// Asking movers for your own move, without any service: find companies near both towns, write the request, note
// what they answer, book one. The messages go out from the person's own mailbox, sent by them or by their agent after their yes; nothing goes out from here.
import { AppError, readAnswer, seen as clip, VERSION, localDay, sha256, isDate } from './core.mjs';
import { settings } from './settings.mjs';
import { all, one, run, now, log, tx, fact, setFact } from './db.mjs';
import { merge, verdict, facts, covered, rank as order, better } from './check.mjs';
import { regionOf, areaName, talk, currency } from './geo.mjs';
import { away } from './places.mjs';
import { ownRequest, askBack } from './messages.mjs';
import { getMove } from './moves.mjs';

export const mailOk = (v) => /^[^\s@,;?&<>"]+@[^\s@,;?&<>"]+\.[^\s@,;?&<>"]+$/.test(v);
const STATES = ['found', 'asked', 'quoted', 'no'];
const FIELDS = 'id,side,name,email,phone,website,km,status,cents,day,insured,source,yes,profile,haggled';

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
/** After "Stop everything" nothing new begins. Noting an answer, looking and choosing stay possible for the person. */
const going = () => { if (fact('stopped')) throw new AppError('stopped', 409); };
/** A move can be asked about while it is a complete draft. */
function ready(id) { const m = getMove(id); if (m.status !== 'draft') throw new AppError('wrong_step', 409); if (m.missing.length) throw new AppError('incomplete'); return m; }
const ends = (m) => ['from', 'to'].map((side) => ({ side, area: m.move[side].area, ...regionOf(m.move[side].area) }));

/** Looks near both towns, and wider where hardly anybody is listed. Movers already on the list keep what was noted. */
export async function find(id, source = companies, actor = 'you') {
  going(); const m = ready(id), points = ends(m), spots = points[0].lat === points[1].lat && points[0].lon === points[1].lon ? points.slice(0, 1) : points;
  let list = await source(spots, 35_000); if (list.length < 5) list = await source(spots, 100_000);
  const before = count(id), seen = new Set(all('SELECT name,email,phone,website FROM asks WHERE move_id=?', id).flatMap(marks)), known = (c) => marks(c).some((k) => seen.has(k));
  const placed = list.map((c) => { const [km, side] = spots.map((p) => [away(p, c), p.side]).sort((a, b) => a[0] - b[0])[0]; return { ...c, km: Math.round(km), side }; })
    .sort((a, b) => !!b.email - !!a.email || a.km - b.km);
  tx(() => { for (const p of spots) for (const c of placed.filter((x) => x.side === p.side && !known(x)).slice(0, 20)) { if (known(c)) continue; marks(c).forEach((k) => seen.add(k)); add(id, c.side, c, c.km, c.key.split(':')[0], c.key); } });
  log(actor, 'own_found', id);
  return { ...state(id), added: count(id) - before };
}
/** One company with two offices or two names in the list is still one company: the same mailbox, number or page gets one request. */
const marks = (m) => { const tel = m.phone.replace(/\D/g, ''), page = m.website.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/+$/, ''); return [`n:${m.name.toLowerCase()}|${m.email || m.website || m.phone}`, m.email && `e:${m.email.toLowerCase()}`, tel.length > 6 && `t:${tel.slice(-9)}`, page && `w:${page}`].filter(Boolean); };
const count = (id) => one('SELECT count(*) n FROM asks WHERE move_id=?', id).n;
/** How many have been asked and have not answered or been given up yet. */
export const waiting = (id) => one("SELECT count(*) n FROM asks WHERE move_id=? AND status IN ('asked','quoted')", id).n;

/** The prices movers have named for this move, lowest first. */
export const prices = (id) => all("SELECT name,cents,day FROM asks WHERE move_id=? AND status='quoted' ORDER BY cents, id", id).map((r) => ({ ...r, cur: currency(getMove(id).move.from.area) }));
/** How many movers are at which stage. */
export const tally = (id) => Object.fromEntries(all('SELECT status, count(*) n FROM asks WHERE move_id=? GROUP BY status', id).map((r) => [r.status, r.n]));

// ---- the one yes: the person agrees once to one message and to at most MOST movers. Their agent then sends it.
export const MOST = 5;
/** Changes as soon as the message does, so an old yes never covers a new text. */
const print = (m) => sha256(['from', 'to'].map((s) => { const { subject, body } = ownRequest(m.brief, talk(m.move[s].area)); return subject + body; }).join('\n')).slice(0, 16);
/** With the standing permission: whoever declines is replaced, but never more than this many movers for one move. */
export const MOST_EVER = 15;
/** Which text the person agreed to. A new text needs a new yes. The text itself is TERMS.md, and `permit_p` on the page. */
export const TERMS = 3;
/** The standing permission: movers may be asked in the person's name for every move they complete, and asked for a better price. { at }, or null. */
export const mandate = () => { const m = fact('mandate'); return m?.terms === TERMS ? { at: m.at } : null; };
export function setMandate(on, actor = 'you') {
  if (on && fact('stopped')) throw new AppError('stopped', 409); if (!!mandate() === on) return mandate(); setFact('mandate', on ? { terms: TERMS, at: now() } : null); log(actor, on ? 'mandate_on' : 'mandate_off');
  // Taken back, it also covers nothing it has covered so far. Who was asked stays noted.
  if (!on) run("UPDATE moves SET yes=NULL WHERE status='draft' AND yes LIKE '% % standing'");
  return mandate();
}
/** What the person agreed to: { at, left, standing }, or null. A yes covers one message. The standing permission covers every complete move, also after a change. */
export function agreed(id) {
  const m = getMove(id); if (fact('stopped') || m.missing.length || m.status !== 'draft') return null;
  let yes = one('SELECT yes FROM moves WHERE id=?', id)?.yes; const all = mandate(), mark = print(m);
  if (all && yes?.split(' ')[1] !== mark) { yes = `${now()} ${mark} standing`; run('UPDATE moves SET yes=? WHERE id=?', yes, id); }
  if (!yes || yes.split(' ')[1] !== mark) return null;
  const n = (sql, ...a) => one(`SELECT count(*) n FROM asks WHERE move_id=? AND ${sql}`, id, ...a).n;
  return { at: yes.split(' ')[0], standing: !!all, left: Math.max(0, all ? Math.min(MOST - n("yes=? AND status<>'no'", yes), MOST_EVER - n('yes IS NOT NULL')) : MOST - n('yes=?', yes)) };
}
/** Notes the yes. Without a connected mailbox there is nothing to say yes to, because nothing could be sent. */
export function agree(id) {
  going(); const m = ready(id); if (!settings().mailbox) throw new AppError('mailbox_first', 409); if (mandate()) return agreed(id);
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
  const mark = print(m), movers = all(`SELECT ${FIELDS} FROM asks WHERE move_id=?`, id).map((a) => ({ ...a, insured: covered(a.insured, a.profile ? JSON.parse(a.profile) : null), profile: facts(a.profile ? JSON.parse(a.profile) : null), by_agent: !!a.yes, old: !!a.yes && a.yes.split(' ')[1] !== mark, yes: undefined, lang: lang[a.side], town: areaName(m.move[a.side].area, tongue) }))
    .sort((a, b) => rank[a.status] - rank[b.status] || (a.cents ?? 0) - (b.cents ?? 0) || (a.status === 'found' ? better(a, b) : 0) || !!b.email - !!a.email || (a.km ?? 0) - (b.km ?? 0) || a.id - b.id);
  const mails = Object.fromEntries([...new Set([lang.from, lang.to, 'en', tongue])].map((l) => [l, ownRequest(m.brief, l)]));
  return { id, status: m.status, move: m.move, cur: currency(m.move.from.area), movers, mails, mailbox: settings().mailbox, agreed: agreed(id), most: MOST, mandate: mandate() };
}
/** The prices side by side. Only offers for this version of the move, on a day the person wanted, compete with each other. Less than half of the middle price of three or more stands apart until the mover has said what it includes. No AI does these sums, and nothing here chooses. */
export function compare(id) {
  ready(id); const s = state(id), { date_from, date_to } = s.move, quoted = s.movers.filter((m) => m.status === 'quoted').sort((a, b) => a.cents - b.cents || a.day.localeCompare(b.day) || a.id - b.id);
  const off = (m) => m.day < date_from || m.day > date_to, fit = quoted.filter((m) => !m.old && !off(m)), middle = fit.length > 2 ? fit[Math.floor(fit.length / 2)].cents : 0, odd = fit.filter((m) => m.cents * 2 < middle), fair = fit.filter((m) => !odd.includes(m)), low = fair[0]?.cents, ids = (list) => list.map((m) => m.id), first = fair.map((m) => m.day).sort()[0], safe = fair.filter((m) => m.insured);
  const offers = fair.map((m) => ({ ...m, more: m.cents - low, percent: Math.round((m.cents / low - 1) * 100) }));
  const ranked = order(offers), points = new Map(ranked.map((m) => [m.id, m.points]));
  // A lower offer is held against a mover only if it is worth the same: an insured load is not compared with one nobody insures. A price that stands apart is no argument either.
  const back = quoted.filter((m) => !m.old && !m.haggled).map((m) => { const lower = off(m) || odd.includes(m) ? 0 : offers.find((x) => x.cents < m.cents && (x.insured || !m.insured))?.cents || 0; return { id: m.id, name: m.name, lang: m.lang, lower, ...askBack(getMove(id).brief, { cents: m.cents, cur: s.cur, day: m.day, lower, off: off(m), odd: odd.includes(m), insured: m.insured }, m.lang) }; });
  return { id, cur: s.cur, date_from, date_to, offers: offers.map((m) => ({ ...m, points: points.get(m.id) })), best: ranked[0] && verdict(ranked[0].profile) !== 'warning' ? ranked[0].id : null, mandate: mandate(), talked: quoted.filter((m) => m.haggled).map((m) => m.id), apart: quoted.filter((m) => !fair.includes(m)).map((m) => ({ ...m, why: m.old ? 'old' : off(m) ? 'day' : 'odd' })), cheapest: ids(fair.filter((m) => m.cents === low)), earliest: ids(fair.filter((m) => m.day === first)), insured: ids(safe), cheapest_insured: ids(safe.filter((m) => m.cents === safe[0].cents)), back, waiting: s.movers.filter((m) => m.status === 'asked').length, declined: s.movers.filter((m) => m.status === 'no').length };
}
/** Somebody the person knows themselves, or found. The same name again completes the entry that is there. */
export function addOwn(id, input) {
  ready(id); if (clip(input.email, 200) && !mailOk(clip(input.email, 200))) throw new AppError('bad_email');
  const c = clean(input); if (!c) throw new AppError('need_contact');
  const keys = marks(c).filter((k) => !k.startsWith('n:')), here = all(`SELECT ${FIELDS} FROM asks WHERE move_id=?`, id), twin = here.find((m) => marks(m).some((k) => keys.includes(k)));
  const same = twin || here.filter((m) => m.status === 'found').find((m) => m.name.toLowerCase() === c.name.toLowerCase() && (!m.email || !c.email || m.email === c.email) && ['email', 'phone', 'website'].some((k) => !m[k] && c[k]));
  if (twin && twin.status !== 'found') return { ...state(id), entry: twin.id, listed: true };
  if (same) run('UPDATE asks SET email=seal(?), phone=seal(?), website=seal(?) WHERE id=?', same.email || c.email, same.phone || c.phone, same.website || c.website, same.id);
  const fresh = same ? null : add(id, input.side === 'to' ? 'to' : 'from', c, null, 'manual', null);
  return { ...state(id), entry: Number(same ? same.id : fresh.lastInsertRowid), listed: !!same };
}
/** What happened with a mover: asked, a price came, or no offer. */
export function note(id, n, { status, amount, day, insured }, actor = 'you') {
  ready(id); const was = own(id, n); if (!STATES.includes(status)) throw new AppError('bad_request');
  const cents = Math.round(Number(amount) * 100);
  if (status === 'quoted' && (!(cents > 0 && cents < 1e10) || !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day)) || day < localDay())) throw new AppError('bad_own_quote');
  if (actor === 'agent' && status === 'quoted' && was.status === 'found') throw new AppError('not_asked', 409); // an answer to a request nobody sent: a forged mail
  const q = status === 'quoted'; run('UPDATE asks SET status=?, cents=?, day=?, insured=? WHERE id=?', status, q ? cents : null, q ? day : null, !q ? 0 : insured === true ? 1 : insured === false ? -1 : 0, Number(n));
}
/** What somebody looked up about a mover: ways to reach it, other services, ratings, whether it is a real and insured company. */
export function check(id, n, found) {
  ready(id); const a = own(id, n), p = merge(a.profile ? JSON.parse(a.profile) : null, found); run('UPDATE asks SET profile=seal(?) WHERE id=?', JSON.stringify(p), a.id); log('agent', 'own_checked', id);
  if (p.form && !a.website) run('UPDATE asks SET website=seal(?) WHERE id=?', p.form, a.id);
}
/** A mover is asked for a better price once. The price it had then stays noted. */
export function haggled(id, n) {
  going(); ready(id); const a = own(id, n); if (a.status !== 'quoted') throw new AppError('no_price_yet', 409); if (a.haggled) throw new AppError('asked_once', 409);
  run('UPDATE asks SET haggled=? WHERE id=?', `${now()} ${a.cents}`, a.id); log('agent', 'own_haggled', id);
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
  if (list.some((x) => verdict(x.profile ? JSON.parse(x.profile) : null) === 'warning')) throw new AppError('mover_warning', 409);
  tx(() => {
  const a = agreed(id), yes = one('SELECT yes FROM moves WHERE id=?', id).yes; if (!a) throw new AppError('need_yes', 409);
  const fresh = list.filter((x) => x.status === 'found' || (x.yes && x.yes.split(' ')[1] !== yes.split(' ')[1])); if (fresh.length > a.left) throw new AppError('yes_used', 409);
  for (const x of fresh) run("UPDATE asks SET status='asked', cents=NULL, day=NULL, insured=0, haggled=NULL, yes=? WHERE id=?", yes, x.id);
  });
  log('agent', 'own_asked', id);
}
export function drop(id, n) { ready(id); own(id, n); run('DELETE FROM asks WHERE id=?', Number(n)); }
/** The person has chosen. From here on it goes like any confirmed transport: they give the mover their address. */
export function book(id, n) {
  const m = ready(id), a = own(id, n); if (a.status !== 'quoted') throw new AppError('wrong_step', 409);
  const p = a.profile ? JSON.parse(a.profile) : null;
  const offer = { cents: a.cents, cur: currency(m.move.from.area), day: a.day, mover: a.name, city: '', insured: covered(a.insured, p), licensed: p?.licence === 'yes', ...(p?.stars ? { stars: p.stars, reviews: p.reviews, reviews_from: p.reviews_from } : {}), loads: 1, note: '', contact: { email: a.email, phone: a.phone, website: a.website } };
  run("UPDATE moves SET status='confirmed', via='own', hub=NULL, offer=seal(?), sent=?, handed=NULL WHERE id=?", JSON.stringify(offer), now(), id);
  log('you', 'own_booked', id);
}

/** For the file with the person's own data, and back from it. */
export const saved = (id) => all('SELECT side,name,email,phone,website,km,status,cents,day,insured,source,source_id,yes,profile,haggled FROM asks WHERE move_id=? ORDER BY id', id);
/** A check from a file: cleaned like a new one, with the day it was made. */
function safe(p) { const q = merge(null, p, 'file'); if (q.day && isDate(p.day) && p.day < q.day) q.day = p.day; return q; }
export function restore(id, list) {
  for (const x of Array.isArray(list) ? list.slice(0, 200) : []) {
    const c = clean(x || {}); if (!c) continue;
    const quoted = x.status === 'quoted' && Number.isInteger(x.cents) && x.cents > 0 && /^\d{4}-\d{2}-\d{2}$/.test(x.day), status = quoted ? 'quoted' : ['asked', 'no'].includes(x.status) ? x.status : 'found';
    const r = add(id, x.side === 'to' ? 'to' : 'from', c, Number.isFinite(x.km) ? Math.round(x.km) : null, x.source === 'osm' ? 'osm' : 'manual', x.source === 'osm' && /^(?:osm:\w+\/\d+|m:[0-9a-f]{32})$/.test(x.source_id) ? x.source_id : null);
    if (r.changes && typeof x.yes === 'string' && /^[\dTZ:.-]{20,30} [0-9a-f]{16}( standing)?$/.test(x.yes)) run('UPDATE asks SET yes=? WHERE id=?', x.yes, Number(r.lastInsertRowid));
    if (r.changes && typeof x.profile === 'string') try { run('UPDATE asks SET profile=seal(?) WHERE id=?', JSON.stringify(safe(JSON.parse(x.profile))), Number(r.lastInsertRowid)); } catch { /* not ours */ }
    if (r.changes && status !== 'found') run('UPDATE asks SET status=?, cents=?, day=?, insured=? WHERE id=?', status, quoted ? x.cents : null, quoted ? x.day : null, !quoted ? 0 : x.insured === -1 ? -1 : x.insured ? 1 : 0, Number(r.lastInsertRowid));
  }
}
