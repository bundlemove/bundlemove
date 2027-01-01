// Moves outside Germany and across borders: places, prices, money, messages, dictation.
import { aMove, soon, instance } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { countries, zones, suggest, towns } from '../src/places.mjs';
import { findArea, areaName, coarse, countryAt, currency, customs, drivable, tripKm, talk } from '../src/geo.mjs';
import { cleanMove, estimate, missing, toBrief, readBrief } from '../src/move.mjs';
import { findBundles, planBundle, split } from '../src/match.mjs';
import { newMoveId } from '../src/core.mjs';
import { understand } from '../src/dictation.mjs';
import { scrub } from '../src/scrub.mjs';
import { quoteRequest, ownRequest, handover } from '../src/messages.mjs';
import { run } from '../src/db.mjs';
import { saveMover, movers, createBundle, askMovers, addQuote, chooseQuote, bundle, messages, brief as stored } from '../src/operate.mjs';
import { receive, publicMap } from '../src/hub.mjs';
import { handle } from '../src/mcp.mjs';

const at = (q, o) => { const a = findArea(q, o); return a && `${areaName(a, 'en')} ${countryAt(a)}`; };
const move = (from, to, o = {}) => cleanMove(aMove({ from: { area: from, floor: 0 }, to: { area: to, floor: 0 }, ...o }));

test('every country has a currency, a language and a land; towns lie in known countries', () => {
  for (const [cc, c] of Object.entries(countries)) { assert.match(c.cur, /^[A-Z]{3}$/, cc); assert.ok(['de', 'en', 'es', 'fr', 'ar'].includes(c.talk) && c.land, cc); if (c.fx) assert.ok(c.level > 0.1 && c.level < 1.8, `${cc} ${c.level}`); }
  assert.ok(towns().length > 60_000); for (const p of towns()) if (!countries[p.cc] || !(Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180)) assert.fail(p.name);
  assert.equal(zones['Europe/Paris'], 'FR'); assert.equal(zones['America/Chicago'], 'US'); assert.equal(zones['Africa/Tunis'], 'TN');
});
test('places are found the way people write them', () => {
  for (const [q, want, o] of [['Lyon', 'Lyon FR'], ['75011 Paris', 'Paris FR'], ['Vienna', 'Vienna AT'], ['Wien', 'Vienna AT'], ['Springfield, IL', 'Springfield US'], ['New York, NY 10001', 'New York City US'], ['تونس', 'Tunis TN'], ['SW1A 1AA London', 'London GB'], ['London, Canada', 'London CA'], ['10437', 'Berlin DE'], ['München', 'Munich DE'], ['Munich', 'Munich DE'], ['Saint-Étienne', 'Saint-Étienne FR'], ['saint etienne', 'Saint-Étienne FR'], ['10001', '', { country: 'US' }], ['Blablub', '']]) assert.equal(at(q, o), want, q);
  assert.notEqual(findArea('Springfield, IL'), findArea('Springfield, MO'));
  assert.equal(areaName(findArea('Tunis'), 'ar'), 'تونس العاصمة'); assert.equal(suggest('mun', { country: 'DE', lang: 'fr' })[0].name, 'Munich');
});
test('a mover reads the town itself, passers-by only the next larger one or three digits', () => {
  const small = towns().find((p) => p.cc === 'FR' && p.name === 'Marly-le-Roi'), a = coarse(small.area);
  assert.notEqual(a, small.area); assert.ok(towns().find((p) => p.area === a).pop >= 50_000); assert.equal(coarse(a), a); assert.equal(coarse('10437'), '104');
  const b = toBrief(newMoveId(), move('Marly-le-Roi, France', 'Lyon')); assert.equal(b.from.region, 'Marly-le-Roi'); receive({ brief: b, key: 'c'.repeat(64), map: true }); assert.ok(!JSON.stringify(publicMap()).includes('Marly')); assert.equal(publicMap().requests.length, 1);
  const k = toBrief(newMoveId(), cleanMove(aMove({ from: { area: '15711 Königs Wusterhausen', floor: 1, lift: 'none' } }))); assert.match(ownRequest(k, 'de').body, /15711 Königs Wusterhausen/); receive({ brief: k, key: 'd'.repeat(64), map: true }); assert.ok(!/15711|Wusterhausen/.test(JSON.stringify(publicMap())));
  // A code alone names only the region, because that is all the app knows about it.
  assert.match(ownRequest(toBrief(newMoveId(), cleanMove(aMove({ from: { area: '15711', floor: 1, lift: 'none' } }))), 'en').body, /15711 \(area of Frankfurt \(Oder\)\)/); run('DELETE FROM briefs');
});
test('prices come in local money, and only where there are figures', () => {
  for (const [a, b, cur] of [['Lyon', 'Paris', 'EUR'], ['London', 'Leeds', 'GBP'], ['Chicago', 'Austin', 'USD'], ['Tunis', 'Sousse', 'TND'], ['Tokyo', 'Osaka', 'JPY'], ['Berlin', 'Tunis', 'EUR'], ['Sofia', 'Varna', 'EUR']]) {
    const e = estimate(move(a, b)); assert.equal(e.cur, cur, a); assert.ok(e.rough && e.low < e.high && e.dedicated > e.mid, a);
  }
  const home = estimate(move('Berlin', 'München')); assert.ok(!home.rough); assert.equal(home.cur, 'EUR');
  assert.equal(estimate(move('Caracas', 'Maracaibo')), null); assert.equal(currency('104'), 'EUR'); assert.equal(talk(findArea('Buenos Aires')), 'es');
});
test('a van cannot cross an ocean, but takes a ferry', () => {
  for (const [a, b] of [['Berlin', 'New York'], ['Sydney', 'Auckland'], ['Los Angeles', 'Honolulu'], ['Miami', 'Bogotá']]) { const m = move(a, b); assert.ok(missing(m).includes('no_road'), `${a} ${b}`); assert.equal(estimate(m), null); assert.throws(() => readBrief(toBrief(newMoveId(), m)), /incomplete/); }
  for (const [a, b] of [['Marseille', 'Tunis'], ['London', 'Dublin'], ['Toronto', 'Chicago'], ['Berlin', 'Istanbul']]) assert.ok(drivable(findArea(a), findArea(b)), `${a} ${b}`);
  assert.ok(!customs(findArea('Berlin'), findArea('Paris'))); assert.ok(customs(findArea('Zürich'), findArea('München'))); assert.ok(toBrief('', move('London', 'Paris')).customs); assert.ok(!('customs' in toBrief('', move('Lyon', 'Paris'))));
});
test('loads share a van abroad and across a border; the bill adds up', () => {
  const b = (x, y, o) => toBrief(newMoveId(), move(x, y, o)), a = b('Lyon', 'Paris'), c = b('Mâcon', 'Paris'), d = b('Lyon', 'Berlin'), far = b('Chicago', 'Austin');
  const [s] = findBundles([a, c, far]); assert.deepEqual([...s.members].sort(), [a.id, c.id].sort()); assert.ok(!planBundle([a, d])?.members.includes(far.id));
  assert.equal(Object.values(split(100_01, [a, d, far])).reduce((x, y) => x + y, 0), 100_01);
  assert.equal(tripKm(a.from.area, a.to.area), a.distance_km);
});
test('asking, quoting and offering happen in the language and money of the country', () => {
  const mk = () => { const b = toBrief(newMoveId(), move('Tunis', 'Sousse')); receive({ brief: b, key: 'b'.repeat(64), map: true }); return b; }, one = mk(), two = mk();
  const m = saveMover({ name: 'Transport Exemple', area: 'Tunis', country: 'TN', email: 'info@example.com' }); assert.equal(movers().find((x) => x.id === m).city, 'Tunis');
  const id = createBundle([one.id, two.id]); assert.equal(askMovers(id, [m]), 1); assert.match(messages()[0].body, /مرحبًا/); assert.match(messages()[0].body, /TND/);
  addQuote(id, { mover_id: m, euros: 300, day: one.date_from }); assert.equal(bundle(id).cur, 'TND'); chooseQuote(bundle(id).quotes[0].id); assert.equal(stored(one.id).offer.cur, 'TND');
  const shown = publicMap().requests.find((r) => r.from.town); assert.equal(shown.from.country, 'TN'); assert.ok(!JSON.stringify(shown).includes(one.id));
});
test('every message exists in five languages and is complete', () => {
  const m = toBrief(newMoveId(), move('London', 'Lyon', { services: ['pack', 'storage'], special: ['piano'], slot: 'morning', small: 2, stops: 1, note: 'x' })), b = { ...planBundle([m]), id: 7, members: [m] };
  const seen = new Set();
  for (const l of ['de', 'en', 'es', 'fr', 'ar']) {
    const q = quoteRequest(b, l), h = handover(m.id, m, { name: 'N', phone: '1', from_city: 'London', from_plz: 'SW1A 1AA', to_city: 'Lyon', to_plz: '69001', from_street: 's', to_street: 's' }, { cents: 12345, cur: 'GBP', day: m.date_from }, l);
    for (const s of [q.subject, q.body, h.subject, h.body]) assert.ok(!/undefined|NaN|\[object|null/.test(s), `${l}: ${s}`);
    assert.match(h.body, /London SW1A 1AA/); assert.match(h.body, /69001 Lyon/); assert.match(h.body, /£|GBP/); seen.add(q.body);
  }
  assert.equal(seen.size, 5);
});
test('dictation knows towns all over the world', () => {
  const today = '2026-12-30', u = (s) => understand(s, { today }), ends = (s) => { const { move: m } = u(s); return [m.from.region, m.to.region].join(' > '); };
  assert.equal(ends('A sofa from Lyon to Paris'), 'Lyon > Paris'); assert.equal(ends('from berlin to paris, a piano'), 'Berlin > Paris'); assert.equal(ends('a washing machine from London to Reading in mid-March'), 'London > Reading');
  assert.equal(ends('I live in Nice and want to send a fridge to Milan'), 'Nice > Milan'); assert.equal(ends('Ein Sofa von Wien nach München'), 'Vienna > München');
  const s = u('A sofa from Springfield, IL to Springfield, MO').move; assert.notEqual(s.from.area, s.to.area);
  const us = u('A bed from Austin, Texas to Chicago, IL 60601 on 1/20/2027'); assert.equal(us.move.date_from, '2027-01-20'); assert.equal(us.private.to_plz, '60601'); assert.equal(u('A bed from Leeds to York on 12/1/2027').move.date_from, '2027-01-12');
  assert.equal(u('A bed from Boston, second floor, to New York').move.from.floor, 1); assert.equal(u('A bed from Leeds, second floor, to York').move.from.floor, 2);
  assert.ok(u('Six boxes from Berlin to New York').missing.includes('no_road'));
});
test('personal details are taken out in the formats of other countries', () => {
  for (const [s, secret] of [['call (212) 555-0100', '555'], ['06 12 34 56 78', '34'], ['12 bis rue de la Paix', 'Paix'], ['12 Baker Street, NW1 6XE', 'Baker'], ['at NW1 6XE', '6XE'], ['Calle Mayor 5', 'Mayor'], ['Kerkstraat 5, 1012 AB', 'Kerk'], ["Je m'appelle Anne Exemple", 'Anne'], ['شارع الحبيب بورقيبة 12', 'الحبيب']]) assert.ok(!scrub(s).includes(secret), `${s} > ${scrub(s)}`);
  for (const s of ['Bed 200 x 160, max 80 kg, 3 boxes', 'The piano is 150 cm wide, ring twice', '2 chairs from IKEA, 1998 model']) assert.equal(scrub(s), s);
});
test('an agent can enter a move in any country', () => {
  const call = (name, args) => JSON.parse(handle({ id: 1, method: 'tools/call', params: { name, arguments: args } }).result.content[0].text);
  const m = call('start_move', { said: 'A sofa and six boxes from Lyon, second floor without a lift, to Barcelona, ground floor, on 20 May 2027' }); assert.equal(m.estimate.currency, 'EUR'); assert.match(m.estimate.note, /Rough/); assert.deepEqual(m.still_to_ask, []);
  const n = call('update_move', { id: m.id, changes: { to: { area: 'Geneva', country: 'CH', postal_code: '1201' } } }); assert.match(n.customs, /customs/); assert.ok(!JSON.stringify(n).includes('1201'));
  assert.ok(call('estimate_price', { move: { from: { area: 'Tokyo, Japan' }, to: { area: 'Osaka, Japan' }, boxes: 10 } }).currency === 'JPY');
});
test('the dashboard answers in the reader\'s language; the file with your moves keeps what was stored', async () => {
  const me = await instance(5479);
  try {
    const get = (p, l) => fetch(`${me.base}/api${p}`, { headers: { authorization: `Bearer ${me.token}`, 'accept-language': l } }).then((r) => r.json());
    await me.api('POST', '/moves', { move: aMove({ from: { area: 'Wien', country: 'AT', floor: 0 }, to: { area: 'Tunis', country: 'TN', floor: 0 }, date_from: soon(20), date_to: soon(22) }) });
    const [fr] = await get('/moves', 'fr'), [ar] = await get('/moves', 'ar'); assert.equal(fr.move.from.region, 'Vienne'); assert.equal(fr.move.from.country, 'AT'); assert.equal(ar.move.to.region, 'تونس العاصمة');
    assert.equal((await get('/export', 'fr')).moves[0].move.from.region, 'Vienna');
    const towns = await get('/places?q=spring&country=US&lang=en', 'en'); assert.ok(towns.length > 3); for (const x of towns) assert.ok(cleanMove({ from: { area: x.area, country: 'US' } }).from.region, x.name); assert.equal((await fetch(`${me.base}/api/places?q=x`)).status, 401);
  } finally { await me.stop(); }
});
test('a mover reads the units people use at the pick-up', () => {
  const ask = (a, b, cc) => { const m = toBrief('BM-AAAA-AAAA', cleanMove({ from: { area: findArea(a, { country: cc }), floor: 0, carry_m: 10 }, to: { area: findArea(b, { country: cc }) }, date_from: soon(20), date_to: soon(21), boxes: 20 })); return quoteRequest({ id: 1, members: [m], volume: 2, km: 300, stops: [{ area: m.from.area }, { area: m.to.area }], date_from: m.date_from, date_to: m.date_to }, 'en').body; };
  assert.match(ask('Chicago', 'Austin', 'US'), /71 cu ft in total, about 186 miles\.[^]*33 ft to the vehicle/); assert.match(ask('London', 'Leeds', 'GB'), /2 m³ in total, about 186 miles\.[^]*10 m to the vehicle/); assert.match(ask('Lyon', 'Paris', 'FR'), /about 300 km\./);
});
test('an agent that leaves something out is told so, and no empty move stays behind', () => {
  const call = (name, args) => handle({ id: 1, method: 'tools/call', params: { name, arguments: args } }).result, moves = () => JSON.parse(call('show_moves', {}).content[0].text).moves.length, before = moves();
  for (const a of [undefined, {}, { said: ' ' }, { text: 'A sofa from Leeds to London' }]) { const r = call('start_move', a); assert.ok(r.isError); assert.match(r.content[0].text, /Nothing was saved\. Missing: said/); }
  assert.ok(call('update_move', { id: 'BM-AAAA-AAAA' }).isError); assert.equal(moves(), before);
});
