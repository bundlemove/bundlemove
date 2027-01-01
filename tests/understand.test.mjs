import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { understand } from '../src/dictation.mjs';
import { extractPrivate, scrub } from '../src/scrub.mjs';

const today = '2026-12-29';
test('German dictation fills the form', () => {
  const { move, private: p } = understand('Ich bin Anna Beispiel, 0151 23456789. Ein Sofa, zwei Schreibtische und zehn Kartons aus der Musterstraße 12, 10437 Berlin, dritter Stock ohne Aufzug, nach München, erster Stock mit kleinem Aufzug. Irgendwann zwischen dem 15. und 19. Januar.', { today });
  assert.equal(move.from.area, '10437'); assert.equal(move.from.floor, 3); assert.equal(move.from.lift, 'none');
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
test('mid-January is a few days around the 15th', () => {
  for (const s of ['I need to move a sofa and six boxes from Berlin to Munich in mid-January.', 'Ein Sofa und sechs Kartons von Berlin nach München, Mitte Januar', 'A sofa from Berlin to Munich, middle of January 2027']) {
    const { move, missing } = understand(s, { today }); assert.deepEqual([move.date_from, move.date_to], ['2027-01-13', '2027-01-17'], s);
    assert.equal(move.from.region, 'Berlin'); assert.equal(move.to.region, 'München'); assert.ok(!missing.includes('date'));
  }
  const late = understand('Mitte Januar', { today: '2027-01-15' }).move; assert.deepEqual([late.date_from, late.date_to], ['2027-01-15', '2027-01-17'], 'never in the past');
  assert.equal(understand('Mitte Januar', { today: '2027-01-18' }).move.date_from, '2028-01-13');
});
test('a town named again tells which end is meant, and a day without a month belongs to the date before it', () => {
  const ends = (s) => { const { move: m } = understand(s, { today }); return [m.from.region, m.from.floor, m.from.lift, m.to.region, m.to.floor, m.to.lift, m.date_from, m.date_to]; };
  assert.deepEqual(ends('Ich ziehe am 20. Januar 2027 mit einem Sofa von Köln nach Berlin um, flexibel bis zum 25. Köln 2. Stock ohne Aufzug, Berlin 1. Stock mit kleinem Aufzug.'), ['Köln', 2, 'none', 'Berlin', 1, 'small', '2027-01-20', '2027-01-25']);
  assert.deepEqual(ends('A sofa from Cologne to Berlin on 28 January, flexible until the 3rd. Berlin is on the first floor with no lift, Cologne on the second floor without a lift.'), ['Köln', 2, 'none', 'Berlin', 1, 'none', '2027-01-28', '2027-02-03']);
  // The first floor named belongs to the other end when the town named last comes up again with its own.
  const both = (s) => ends(s).slice(0, 6);
  assert.deepEqual(both('Ein Sofa von Köln nach Berlin, am 20. Januar, zweiter Stock ohne Aufzug, in Berlin Erdgeschoss'), ['Köln', 2, 'none', 'Berlin', 0, 'unknown']);
  assert.deepEqual(both('A sofa from Cologne to Berlin on 20 January, second floor with a lift, in Berlin 1st floor without a lift'), ['Köln', 2, 'medium', 'Berlin', 1, 'none']);
  assert.deepEqual(both('Ein Sofa von Köln nach Berlin, 3. Stock ohne Aufzug, am 20. Januar'), ['Köln', null, 'unknown', 'Berlin', 3, 'none'], 'a single floor stays where it was');
  assert.deepEqual(both('Ein Sofa von Köln nach Berlin, in Berlin 2. Stock, in Köln Erdgeschoss'), ['Köln', 0, 'unknown', 'Berlin', 2, 'unknown']);
  assert.deepEqual(ends('Ein Sofa am 20. Januar von Köln nach Berlin, wir tragen es bis zum 2. Stock').slice(6), ['2027-01-20', '2027-01-20'], 'a floor is no day');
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
