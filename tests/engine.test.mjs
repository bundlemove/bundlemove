import { ROOT, aMove, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cleanMove, toBrief, missing } from '../src/move.mjs';
import { findBundles, planBundle, split, peakLoad } from '../src/match.mjs';
import { newMoveId, MOVE_ID, regions, catalog } from '../src/core.mjs';
import { searchMovers, movers, purge, briefs, createBundle, bundles } from '../src/operate.mjs';
import { receive } from '../src/hub.mjs';
import { quoteRequest } from '../src/messages.mjs';

const brief = (o) => toBrief(newMoveId(), cleanMove(aMove(o)));
test('two loads on one route are bundled; opposite dates are not', () => {
  const a = brief(), b = brief({ from: { area: '04109', floor: 0, lift: 'none' } }), late = brief({ date_from: soon(40), date_to: soon(41) });
  const [s, ...rest] = findBundles([a, b, late]);
  assert.equal(rest.length, 0); assert.deepEqual([...s.members].sort(), [a.id, b.id].sort()); assert.ok(s.km < s.solo_km && s.saved_km > 0);
  assert.equal(planBundle([a, late]), null);
});
test('a van is never overfilled', () => {
  const big = () => brief({ boxes: 60 });
  const [a, b, c, d] = [big(), big(), big(), big()];
  for (const s of findBundles([a, b, c, d], 15)) assert.ok(peakLoad(s.stops) <= 15);
});
test('every load is picked up before it is dropped off', () => {
  const s = planBundle([brief(), brief({ from: { area: '04109', floor: 0, lift: 'none' } })]);
  for (const id of s.members) assert.ok(s.stops.findIndex((x) => x.id === id && x.type === 'pickup') < s.stops.findIndex((x) => x.id === id && x.type === 'dropoff'));
});
test('shares add up to the cent', () => {
  for (const cents of [1, 100, 49999, 33333]) { const l = [brief(), brief({ boxes: 1 }), brief({ boxes: 9 })]; const s = split(cents, l); assert.equal(Object.values(s).reduce((a, b) => a + b, 0), cents); }
});
test('the app calculates no price anywhere', async () => {
  const app = await import('../src/move.mjs'), moves = await import('../src/moves.mjs'); assert.equal(app.estimate, undefined);
  for (const m of [moves.createMove(aMove()), moves.blank()]) assert.doesNotMatch(JSON.stringify(m), /estimate|dedicated|"(?:low|high)"/);
  for (const d of ['src', 'web', 'bin']) for (const f of fs.readdirSync(path.join(ROOT, d), { recursive: true }).filter((x) => /\.(mjs|js)$/.test(x))) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, d, f), 'utf8'), /\bestimate|priceFactor\((?!a, b\) \{)/i, f);
});
test('dates are checked', () => {
  assert.ok(missing(cleanMove(aMove({ date_from: '2020-01-01', date_to: '2020-01-02' }))).includes('date_past'));
  assert.ok(missing(cleanMove(aMove({ date_from: soon(1), date_to: soon(30) }))).includes('date_long'));
  assert.deepEqual(missing(cleanMove(aMove())), []);
});
test('IDs are random and well formed', () => { const ids = new Set(Array.from({ length: 2000 }, newMoveId)); assert.equal(ids.size, 2000); for (const i of ids) assert.match(i, MOVE_ID); });
test('reference data is complete', () => {
  assert.equal(Object.keys(regions).length, 95); assert.equal(new Set(catalog.items.map((i) => i.id)).size, catalog.items.length);
  for (const i of catalog.items) assert.ok(i.en && i.de && i.m3 > 0 && i.m3 < 6, i.id);
});
test('requests exist in both languages without personal data', () => {
  const one = brief(), b = { ...planBundle([one]), id: 1, members: [one] };
  const de = quoteRequest(b, 'de'), en = quoteRequest(b, 'en');
  assert.notEqual(de.body, en.body); assert.match(de.body, /Guten Tag/); assert.ok(!/undefined|NaN|\[object/.test(de.body + en.body + de.subject + en.subject));
});
test('old requests are deleted a week after their last day', () => {
  const b = brief(); receive({ brief: b, key: 'a'.repeat(64) }); createBundle([b.id]);
  purge(soon(14 + 6)); assert.equal(briefs().length, 1);
  purge(soon(14 + 8)); assert.equal(briefs().length, 0); assert.equal(bundles().length, 0);
});
test('movers come from OpenStreetMap once each', async () => {
  const fake = async () => ({ ok: true, json: async () => ({ elements: [{ type: 'node', id: 1, lat: 52.5, lon: 13.4, tags: { name: 'Beispiel Umzüge', 'addr:postcode': '10437', 'addr:city': 'Berlin', email: 'info@example.com' } }, { type: 'node', id: 2, tags: {} }] }) });
  assert.equal((await searchMovers('10437', fake)).added, 1); await searchMovers('10437', fake); assert.equal(movers().length, 1);
});
