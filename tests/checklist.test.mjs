import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noon, notice, deadlines, stages, calendar, iso } from '../site/dates.js';
import { checklistPdf } from '../scripts/pdf.mjs';
import { guides, texts, L } from '../site/langs.mjs';

test('the notice date is the third working day two months before the month of the move', () => {
  // [moving day, notice by, contract ends]
  for (const [move, by, ends] of [['2027-03-31', '2027-01-04', '2027-03-31'], ['2027-04-15', '2027-02-03', '2027-04-30'], ['2027-01-20', '2026-11-04', '2027-01-31'], ['2028-02-10', '2027-12-03', '2028-02-29'], ['2027-07-01', '2027-05-04', '2027-07-31'], ['2027-10-09', '2027-08-04', '2027-10-31']]) {
    const n = notice(noon(move)); assert.deepEqual([iso(n.by), iso(n.ends)], [by, ends], move); assert.notEqual(n.by.getUTCDay(), 0);
  }
});
test('the other dates count from the moving day, across the change of the clocks and of the year', () => {
  assert.deepEqual(deadlines(noon('2027-03-31')).map(iso), ['2027-01-04', '2027-03-03', '2027-03-21', '2027-04-01', '2027-04-14', '2027-04-14']);
  assert.deepEqual(stages(noon('2027-01-01')).flat().map(iso), ['2026-11-04', '2026-11-20', '2026-12-04', '2026-12-18', '2026-12-31', '2027-01-01', '2027-01-15']);
});
test('ten days before the move leave five working days for the mail, whatever holidays there are', () => {
  const free = new Set(['2026-12-25', '2026-12-26', '2027-01-01', '2027-03-26', '2027-03-29', '2027-05-06', '2027-05-17']);
  for (let d = +noon('2026-12-31'); d < +noon('2027-12-31'); d += 864e5) {
    let n = 0; for (let x = +deadlines(new Date(d))[2]; x < d; x += 864e5) { const day = new Date(x); if (day.getUTCDay() && !free.has(iso(day))) n++; }
    assert.ok(n >= 5, `${iso(new Date(d))}: ${n}`);
  }
});
test('every language has a text for each date and each stage, and the first six lists are the stages', () => {
  const g = guides.find((x) => x.check), n = deadlines(noon('2027-03-31')).length, k = stages(noon('2027-03-31')).length;
  for (const l of L) { assert.equal(texts[l].day_list.length, n, l); assert.equal(texts[l].day_when.length, k, l); assert.ok(g[l].body.split('\n## ').filter((s) => s.includes('\n[ ] ')).length > k, l); }
});
test('the calendar file has whole days, short lines and escaped commas', () => {
  const c = calendar([['Kündigung muss beim Vermieter sein, Vertrag endet am 31. März 2027', noon('2027-01-04')]], new Date('2026-12-30T10:00:00Z'));
  assert.match(c, /DTSTART;VALUE=DATE:20270104\r\nDTEND;VALUE=DATE:20270105\r\n/); assert.match(c, /DTSTAMP:20261230T100000Z/);
  for (const line of c.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(c.replaceAll('\r\n ', '').includes('SUMMARY:Kündigung muss beim Vermieter sein\\, Vertrag'));
});
test('the PDF is well formed and refuses letters its font does not have', () => {
  const make = (t) => checklistPdf({ lang: 'de', title: t, day: 'Tag:', parts: [['Eins', Array.from({ length: 150 }, (_, i) => `Aufgabe ${i} mit Ä, ß, “ und €`)]], foot: 'example.com', link: 'https://example.com/' });
  const s = make('Liste').toString('latin1'), at = +/startxref\n(\d+)/.exec(s)[1]; assert.ok(s.startsWith('%PDF-1.4')); assert.equal(s.slice(at, at + 4), 'xref');
  for (const [i, m] of [...s.slice(at).matchAll(/^(\d{10}) 00000 n /gm)].entries()) assert.ok(s.slice(+m[1]).startsWith(`${i + 1} 0 obj`));
  assert.equal([...s.matchAll(/ re S/g)].length - +/\/Count (\d+)/.exec(s)[1], 150); assert.throws(() => make('قائمة'), /no "/);
});
