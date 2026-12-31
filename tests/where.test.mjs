// Every country in the world gets its own start page: country, town, map, trips and currency. See site/where.js.
import { ROOT } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { countries, zones, towns } from '../src/places.mjs';
import { countryFor, clockOf, townAt, sure, spotAt, placeName, bigOf } from '../site/where.js';
import { invent } from '../site/trips.js';

const w = { countries, zones }, own = Map.groupBy(towns(), (t) => t.cc), all = Object.keys(countries), AMERICAN = ['en-US', 'en'];
const file = (cc) => path.join(ROOT, 'site/maps', `${cc.toLowerCase()}.json`), clocks = (cc) => Object.keys(zones).filter((z) => clockOf(z, w).includes(cc));

test('every country is recognised by every one of its clocks, whatever language the computer speaks', () => {
  assert.equal(all.length, 245);
  for (const cc of all) { const c = clocks(cc); assert.ok(c.length, `${cc} has no time zone`); for (const z of c) { assert.equal(countryFor(z, cc, AMERICAN, w), cc, `${cc} ${z}`); assert.ok(clockOf(z, w).includes(countryFor(z, null, AMERICAN, w)), z); } }
  // Without a clock the address decides, without either there is no answer.
  for (const cc of all) assert.equal(countryFor('Etc/UTC', cc, AMERICAN, w), cc); assert.equal(countryFor('Etc/UTC', null, [], w), '');
});
test('clock, language and address: who decides when they differ', () => {
  for (const [zone, ip, languages, want] of [
    ['Asia/Bangkok', 'TH', AMERICAN, 'TH'], ['Asia/Bangkok', null, AMERICAN, 'TH'], ['Asia/Saigon', null, AMERICAN, 'VN'], ['Europe/Belgrade', 'XK', AMERICAN, 'XK'], ['Europe/Belgrade', null, AMERICAN, 'RS'], ['Europe/Belgrade', null, ['sr'], 'RS'],
    ['Asia/Riyadh', 'QA', AMERICAN, 'QA'], ['Europe/Berlin', 'CH', ['en-US'], 'CH'], ['Europe/Paris', 'BE', ['en-GB', 'fr-BE'], 'BE'], // Windows with another region
    ['Europe/Berlin', 'NL', ['de'], 'DE'], ['Europe/Paris', 'DE', ['fr-FR', 'en'], 'FR'], // an address registered next door
    ['Europe/Berlin', 'US', AMERICAN, 'DE'], ['Asia/Singapore', 'FR', AMERICAN, 'SG'], ['America/New_York', 'DE', ['de-DE'], 'US'], // a VPN
  ]) assert.equal(countryFor(zone, ip, languages, w), want, `${zone} ${ip} ${languages}`);
  assert.equal(sure('Europe/Berlin', ['de'], w), 'DE'); assert.equal(sure('Asia/Bangkok', ['en-US'], w), ''); assert.equal(sure('Europe/Belgrade', ['sr'], w), '');
});
test('every country shows its own map or none, with places and trips of its own', () => {
  const maps = all.filter((cc) => fs.existsSync(file(cc))); assert.ok(maps.length >= 213, `${maps.length}`); assert.equal(fs.readdirSync(path.join(ROOT, 'site/maps')).length, maps.length);
  for (const cc of all) if (own.get(cc).length > 5 && own.get(cc)[0].pop > 100_000 && cc !== 'MV') /* every town of the Maldives is an island of its own */ assert.ok(maps.includes(cc), `${cc} has towns and no map`);
  for (const cc of maps) {
    const m = JSON.parse(fs.readFileSync(file(cc), 'utf8')), [l, top, k] = m.p, at = (t) => ({ x: ((t.lon * Math.PI) / 180 - l) * k, y: (-Math.log(Math.tan(Math.PI / 4 + (t.lat * Math.PI) / 360)) - top) * k });
    assert.equal(m.code, cc); assert.ok(m.d.startsWith('M') && m.cities.length > 2, cc); const spots = own.get(cc).map(at);
    // Natural Earth also names small places that our list of towns does not have.
    const known = m.cities.filter((c) => spots.some((s) => Math.hypot(s.x - c.x, s.y - c.y) * m.u < 45)).length; assert.ok(known > m.cities.length / 3, `${cc}: ${known} of ${m.cities.length} places lie in this country`);
    const names = new Set(m.cities.map((c) => c.en)); for (const x of invent(m, [{ m3: 1, days: 3, what: 'x' }], 'en').loads) assert.ok(names.has(x.a.n) && names.has(x.b.n), cc);
  }
});
test('the largest town of every country is found at its own place, and a district counts as its city', () => {
  const list = (cc) => own.get(cc).map((t) => ({ n: t.name, at: [t.lat, t.lon] }));
  for (const cc of all) { const l = list(cc); assert.equal(townAt(l, ...l[0].at).n, l[0].n, cc); }
  for (const [cc, lat, lon, want] of [['AE', 25.2, 55.27, 'Dubai'], ['SG', 1.29, 103.85, 'Singapore'], ['FR', 45.76, 4.84, 'Lyon'], ['US', 40.71, -74.0, 'New York City'], ['TH', 13.75, 100.5, 'Bangkok'], ['VN', 21.03, 105.85, 'Hanoi'], ['HK', 22.3, 114.17, 'Hong Kong'], ['DE', 49.48, 8.44, 'Ludwigshafen am Rhein'], ['DE', 51.57, 6.98, 'Gladbeck'], ['QA', 25.28, 51.53, 'Doha'], ['XK', 42.66, 21.16, 'Pristina']]) assert.equal(townAt(list(cc), lat, lon).n, want, cc);
});

// The way scripts/build-site.mjs and site/visitor.js prepare them.
const lists = new Map(), listOf = (cc) => { if (!lists.has(cc)) lists.set(cc, own.get(cc).slice(0, 3000).map((t, i) => ({ n: t.name, adm: t.adm, at: [t.lat, t.lon], cc, i, id: t.area }))); return lists.get(cc); };
const parts = JSON.parse(fs.readFileSync(path.join(ROOT, 'site/parts.json'), 'utf8')), partsOf = (cc) => (parts[cc] || []).map(([n, ar, lat, lon, id]) => ({ n, more: ar ? { ar } : undefined, at: [lat, lon], of: listOf(cc).findIndex((t) => t.id === cc + id) })).filter((x) => x.of >= 0);
const bigs = new Map([...own].map(([cc, l]) => [cc, bigOf(l.slice(0, 3000).map((t) => ({ pop: t.pop, state: t.adm, at: [t.lat, t.lon] })))]));
const spot = (cc, lat, lon) => spotAt(listOf(cc), partsOf(cc), lat, lon, bigs.get(cc)), named = (cc, lat, lon, l = 'en') => { const s = spot(cc, lat, lon); return s.town ? placeName(s.town, s.part, l) : ''; };
test('an exact spot gets its district and its town, on every continent', () => {
  for (const [cc, lat, lon, want] of [
    ['DE', 52.499, 13.403, 'Kreuzberg, Berlin'], ['GB', 51.513, -0.133, 'Soho, London'], ['IT', 41.888, 12.468, 'Trastevere, Rome'], ['CH', 47.41, 8.545, 'Oerlikon, Zürich'], ['US', 40.812, -73.946, 'Harlem, Manhattan'], ['US', 37.76, -122.415, 'Mission District, San Francisco'], ['CA', 45.522, -73.58, 'Le Plateau-Mont-Royal, Montréal'],
    ['BR', -22.97, -43.185, 'Copacabana, Rio de Janeiro'], ['AR', -34.58, -58.43, 'Palermo, Buenos Aires'], ['JP', 35.66, 139.7, 'Shibuya, Tokyo'], ['SG', 1.31, 103.866, 'Lavender, Singapore'], ['AE', 25.08, 55.14, 'Dubai Marina'], ['AE', 25.27, 55.32, 'Al Muteena, Dubai'], ['ZA', -26.107, 28.056, 'Sandton, Johannesburg'], ['TN', 35.77, 10.79, 'Skanes, Monastir'], ['AU', -33.89, 151.274, 'Bondi Beach, Sydney'], ['NZ', -36.85, 174.74, 'Ponsonby, Auckland'],
    // No district close enough: the city, and not the small place next to it.
    ['TR', 40.99, 29.03, 'Istanbul'], ['KR', 37.5, 127.03, 'Seoul'], ['EG', 30.09, 31.32, 'Cairo'], ['PE', -12.12, -77.03, 'Lima'], ['IN', 12.978, 77.64, 'Bengaluru'], ['SA', 24.69, 46.685, 'Riyadh'], ['KE', -1.265, 36.805, 'Nairobi'],
    ['US', 40.7, -74.09, 'Jersey City'], // another state than New York City, seven kilometres away
    // Far from any town: the country only.
    ['AU', -25.3, 131, ''], ['DZ', 24.5, 3, ''], ['GL', 70.67, -52.12, ''], ['US', 43.1, -107.9, ''],
  ]) assert.equal(named(cc, lat, lon).replace('Roma', 'Rome'), want, `${cc} ${lat} ${lon}`);
  const b = { n: 'Köln', more: { en: 'Cologne', ar: 'كولونيا' } }; for (const [l, part, want] of [['de', 'Deutz', 'Köln-Deutz'], ['de', 'Porz am Rhein', 'Porz am Rhein, Köln'], ['en', 'Deutz', 'Deutz, Cologne'], ['ar', 'Deutz', 'Deutz، كولونيا'], ['fr', 'Köln Mitte', 'Köln Mitte'], ['en', 'Köln', 'Cologne']]) assert.equal(placeName(b, { n: part }, l), want);
});
test('near a border the nearest place decides', () => {
  for (const [lat, lon, want, ...from] of [[47.558, 7.588, 'CH', 'DE', 'CH', 'FR'], [47.594, 7.612, 'DE', 'CH', 'DE', 'FR'], [47.585, 7.565, 'FR', 'CH', 'DE', 'FR'], [48.573, 7.815, 'DE', 'FR', 'DE'], [48.58, 7.75, 'FR', 'DE', 'FR'], [47.645, 9.175, 'CH', 'DE', 'CH'], [46.204, 6.143, 'CH', 'FR', 'CH'], [31.761, -106.485, 'US', 'MX', 'US'], [42.66, 21.16, 'XK', 'RS', 'XK'], [1.492, 103.741, 'MY', 'SG', 'MY'], [47.8, 13.045, 'AT', 'DE', 'AT'], [50.85, 5.69, 'NL', 'BE', 'NL', 'DE']]) assert.equal(from.map((cc) => [cc, spot(cc, lat, lon).km]).sort((a, b) => a[1] - b[1])[0][0], want, `${lat} ${lon}`);
});
test('every district lies near the town it is said to belong to', () => {
  let n = 0; assert.ok(Object.keys(parts).length > 100);
  for (const cc of Object.keys(parts)) for (const p of partsOf(cc)) { const t = listOf(cc)[p.of], km = Math.hypot((t.at[0] - p.at[0]) * 111, (t.at[1] - p.at[1]) * 111 * Math.cos((p.at[0] * Math.PI) / 180)); assert.ok(km < 60 && p.n && p.n !== t.n, `${cc} ${p.n} ${t.n} ${km}`); n++; }
  assert.ok(n > 4500, `${n}`);
});
