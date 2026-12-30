// The reader's own dates for the moving checklist. Everything is worked out in the browser.
const DAY = 864e5;
export const noon = (iso) => new Date(`${iso}T12:00:00Z`);
export const plus = (d, n) => new Date(+d + n * DAY);
export const iso = (d) => d.toISOString().slice(0, 10);

/** § 573c BGB: notice by the third working day of a month ends the contract with the month after next.
 *  Saturdays count and public holidays are left out, so the date is never too late. */
export function notice(move) {
  const y = move.getUTCFullYear(), m = move.getUTCMonth(), by = new Date(Date.UTC(y, m - 2, 1, 12));
  for (let n = by.getUTCDay() ? 1 : 0; n < 3;) { by.setUTCDate(by.getUTCDate() + 1); if (by.getUTCDay()) n++; }
  return { by, ends: new Date(Date.UTC(y, m + 1, 0, 12)) };
}
/** In the order of the texts "day_list": notice, no-parking zone, mail, visible damage, hidden damage, registration. */
export const deadlines = (move) => [notice(move).by, plus(move, -28), plus(move, -10), plus(move, 1), plus(move, 14), plus(move, 14)];
/** From and to of each stage of the checklist, in the order of the texts "day_when". */
export const stages = (move) => [[notice(move).by], [plus(move, -42), plus(move, -28)], [plus(move, -14)], [plus(move, -1)], [move], [plus(move, 14)]];

/** A calendar file (RFC 5545) with whole-day entries. */
export function calendar(entries, now = new Date()) {
  const flat = (d) => iso(d).replaceAll('-', ''), safe = (s) => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, ' ');
  const fold = (s) => [...s].reduce((r, c) => { if (r.at(-1).length >= 35) r.push(' '); r[r.length - 1] += c; return r; }, ['']).join('\r\n');
  const events = entries.map(([name, d], i) => ['BEGIN:VEVENT', `UID:${flat(d)}-${i}@bundlemove.com`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${flat(d)}`, `DTEND;VALUE=DATE:${flat(plus(d, 1))}`, fold(`SUMMARY:${safe(name)}`), 'END:VEVENT']);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bundlemove//Checklist//EN', ...events.flat(), 'END:VCALENDAR', ''].join('\r\n');
}
