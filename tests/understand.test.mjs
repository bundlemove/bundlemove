import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { understand } from '../src/dictation.mjs';
import { understandWithAi, parseAnswer } from '../src/ai.mjs';
import { extractPrivate, scrub } from '../src/scrub.mjs';

const today = '2026-12-29';
test('German dictation fills the form', () => {
  const { move, private: p } = understand('Ich bin Anna Beispiel, 0151 23456789. Ein Sofa, zwei Schreibtische und zehn Kartons aus der Musterstraße 12, 10437 Berlin, dritter Stock ohne Aufzug, nach München, erster Stock mit kleinem Aufzug. Irgendwann zwischen dem 15. und 19. Januar.', { today });
  assert.equal(move.from.area, '104'); assert.equal(move.from.floor, 3); assert.equal(move.from.lift, 'none');
  assert.equal(move.to.region, 'München'); assert.equal(move.to.floor, 1); assert.equal(move.to.lift, 'small');
  assert.equal(move.date_from, '2027-01-15'); assert.equal(move.date_to, '2027-01-19'); assert.equal(move.boxes, 10);
  assert.deepEqual(move.items.map((i) => i.qty).sort(), [1, 2]);
  assert.match(p.phone, /0151/); assert.match(p.from_street, /Musterstraße 12/); assert.equal(p.from_plz, '10437');
});
test('English dictation fills the form', () => {
  const { move } = understand('A desk and six boxes from Hamburg, second floor with a lift, to Cologne, ground floor, on 20 January.', { today });
  assert.equal(move.from.region, 'Hamburg'); assert.equal(move.from.floor, 2); assert.equal(move.to.region, 'Köln'); assert.equal(move.to.floor, 0);
  assert.equal(move.boxes, 6); assert.equal(move.date_from, '2027-01-20'); assert.equal(move.items.length, 1);
});
test('unknown things are asked for, not guessed', () => {
  const u = understand('Ein Regal nach Bremen', { today });
  assert.ok(u.missing.includes('from.area')); assert.ok(u.missing.includes('date')); assert.equal(u.move.from.floor, null);
});
test('names, streets, phones and emails are taken out of free text', () => {
  const s = scrub('Mein Name ist Max Muster, max@example.com, +49 170 1234567, Beispielweg 4a');
  for (const x of ['Muster', 'max@', '1234567', 'Beispielweg']) assert.ok(!s.includes(x), `${x} in: ${s}`);
  for (const x of ['Ich bin Max Muster und ziehe um', 'I am Max Muster, hello', "Hi, I'm Max Muster"]) assert.ok(!scrub(x).includes('Muster'), x);
  assert.equal(scrub('Ich bin Student in Berlin'), 'Ich bin Student in Berlin');
  assert.ok(extractPrivate('mail: a@example.com').found.email);
});
test('the AI gets scrubbed text and its answer passes the same checks', async () => {
  let seen = '';
  const r = await understandWithAi('Ich heiße Max Muster, Beispielweg 4, ein Sofa von Berlin nach Köln', async (prompt) => { seen = prompt; return 'Sure!\n{"from":{"city":"Berlin","floor":99},"to":{"area":"50667"},"items":[{"id":"nonsense","qty":1}],"evil":"x"}'; });
  assert.ok(!seen.includes('Beispielweg') && !seen.includes('Muster'));
  assert.equal(r.move.to.area, '506'); assert.equal(r.move.from.region, 'Berlin'); assert.equal(r.move.evil, undefined); assert.ok(!r.move.items.some((i) => i.id === 'nonsense'));
  assert.throws(() => parseAnswer('no json'), /ai_failed/);
});
