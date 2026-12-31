// Every country in the world gets its own start page: country, town, map, trips and currency. See site/where.js.
import { ROOT } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { countries, zones, towns } from '../src/places.mjs';
import { countryFor, clockOf, townAt, sure } from '../site/where.js';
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
