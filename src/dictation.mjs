// Turns "I'm moving a sofa and six boxes from Berlin to Munich ..." into a filled
// form. Rules only, German and English, towns all over the world, no network, no AI.
import { catalog, cities, localDay, addDays, isDate } from './core.mjs';
import { cleanMove, missing } from './move.mjs';
import { regionOf, areaOf, countryAt, townOf } from './geo.mjs';
import { named, countryOf, plain } from './places.mjs';
import { extractPrivate } from './scrub.mjs';

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const W = '[\\p{L}\\d]';
const word = (s) => new RegExp(`(?<!${W})(?:${s})(?!${W})`, 'giu');
const has = (t, s) => word(s).test(t);

const NUM = { ein: 1, eine: 1, einen: 1, einem: 1, a: 1, an: 1, one: 1, zwei: 2, two: 2, drei: 3, three: 3, vier: 4, four: 4, fünf: 5, five: 5, sechs: 6, six: 6, sieben: 7, seven: 7, acht: 8, eight: 8, neun: 9, nine: 9, zehn: 10, ten: 10, elf: 11, eleven: 11, zwölf: 12, twelve: 12, fifteen: 15, fünfzehn: 15, zwanzig: 20, twenty: 20, dreißig: 30, thirty: 30, 'a couple of': 2, 'ein paar': 3 };
const NUMS = Object.keys(NUM).sort((a, b) => b.length - a.length).map(esc).join('|');
const num = (s) => (s === undefined ? 1 : /^\d+$/.test(s) ? Number(s) : NUM[s.toLowerCase()] ?? 1);

const MONTHS = ['januar|january|jan', 'februar|february|feb', 'märz|march|mar', 'april|apr', 'mai|may', 'juni|june|jun', 'juli|july|jul', 'august|aug', 'september|sept|sep', 'oktober|october|okt|oct', 'november|nov', 'dezember|december|dez|dec'];
const MONTH = MONTHS.join('|');
const monthNo = (s) => MONTHS.findIndex((m) => m.split('|').includes(s.toLowerCase())) + 1;

const FLOORS = [
  ['erdgeschoss|erdgeschoß|parterre|hochparterre|ground floor|ground level|eg', 0], ['keller|untergeschoss|basement|cellar', -1],
  ['erste[nrs]?|first', 1], ['zweite[nrs]?|second', 2], ['dritte[nrs]?|third', 3], ['vierte[nrs]?|fourth', 4], ['fünfte[nrs]?|fifth', 5], ['sechste[nrs]?|sixth', 6],
];
const LEVEL = 'stock|etage|og|obergeschoss|stockwerk|floor';

/** Towns outside the German list. After "to" or "from" any town counts, elsewhere only a large one written with a capital. */
function abroad(t, taken) {
  const words = [...t.matchAll(/[\p{L}\p{M}][\p{L}\p{M}'’.-]*/gu)], out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i], before = t.slice(0, w.index), cue = /(?<!\p{L})(?:von|aus|from|nach|to|into|in|bis|between|and|zwischen|und)\s+(?:\d[\w -]{2,9}\s+)?$/iu.test(before);
    if (taken(w.index) || NO_TOWN.has(plain(w[0]))) continue;
    if (ODD.has(plain(w[0])) && !(cue && /^\p{Lu}/u.test(w[0]))) continue;
    for (let n = Math.min(4, words.length - i); n > 0; n--) {
      const last = words[i + n - 1], end = last.index + last[0].replace(/[.'’-]+$/, '').length, s = t.slice(w.index, end);
      if (/[,;:!?\n]|\s{2}/.test(s)) continue;
      const cap = /^\p{Lu}|^\p{Lo}/u.test(s), near = named(s); if (!near.length) continue;
      const zip = /(?:^|[\s,])((?:[A-Z]{1,2}-)?\d{4,6})\s+$/.exec(before)?.[1] || '';
      // What follows the comma names the country or the state: "Springfield, IL 62701".
      const m = /^\s*(?:,|\()?\s*(?:in\s+)?([\p{L}. ]{2,30}?)(?:\s+(\d{5})(?:-\d{4})?)?(?=\)|[,.;!?\n]|\s+(?:and|und|to|nach|from|von|on|am|in|im|with|mit|between|zwischen)(?!\p{L})|$)/iu.exec(t.slice(end));
      const land = m && ((/^[A-Z]{2}$/.test(m[1]) && near.some((p) => p.cc === 'US' && p.adm === m[1])) || countryOf(m[1])), p = (land && near.find((x) => (land === true ? x.cc === 'US' && x.adm === m[1] : x.cc === land))) || near[0];
      if (!land && !(cap && p.pop >= 100_000) && !(cue && (cap || p.pop >= 50_000))) continue;
      const at = zip ? before.lastIndexOf(zip) : w.index;
      out.push({ at, end: land ? end + m[0].length : end, area: areaOf(p), plz: zip || (land && m[2]) || '', city: s });
      i += n - 1; break;
    }
  }
  return out;
}
/** Towns that are also words: only after "to", "from" or "in", and with a capital. */
const ODD = new Set(['nice', 'reading', 'bath', 'best', 'most', 'same', 'van', 'mobile', 'hall', 'essen', 'split', 'of', 'big']);
const NO_TOWN = new Set(('mai may march sofa bed box boxes moving move umzug an am im in on the a und and mit with lift floor stock ' + MONTHS.join(' ').replace(/\|/g, ' ')).split(' '));

function places(t) {
  const hits = [];
  for (const m of t.matchAll(/(?<![\d.,])(\d{5})(?!\d)/g)) if (regionOf(m[1])) hits.push({ at: m.index, end: m.index + 5, area: m[1], plz: m[1], city: '' });
  // Five digits next to a town that is not German are that town's postal code.
  const foreign = abroad(t, (at) => [...t.matchAll(word(Object.keys(cities).map(esc).join('|')))].some((m) => at >= m.index && at < m.index + m[0].length && !/^\s*,?\s*(?:OH|MD|NY|PA)(?!\w)/.test(t.slice(m.index + m[0].length))));
  for (const f of foreign) { for (let i = hits.length - 1; i >= 0; i--) if (hits[i].at >= f.at && hits[i].at < f.end) hits.splice(i, 1); hits.push(f); }
  const names = Object.keys(cities).sort((a, b) => b.length - a.length);
  for (const m of t.matchAll(word(names.map(esc).join('|')))) {
    const prev = hits.find((h) => h.plz && m.index >= h.end && m.index - h.end <= 2);
    if (prev) { prev.city = m[0]; prev.end = m.index + m[0].length; continue; }
    const next = hits.find((h) => h.plz && h.at >= m.index + m[0].length && h.at - m.index - m[0].length <= 2);
    if (next) { next.city = m[0]; next.at = m.index; continue; }
    if (hits.some((h) => m.index < h.end && m.index >= h.at)) continue;
    hits.push({ at: m.index, end: m.index + m[0].length, area: cities[m[0].toLowerCase()], plz: '', city: m[0] });
  }
  hits.sort((a, b) => a.at - b.at);
  for (const h of hits) {
    const before = t.slice(Math.max(0, h.at - 40), h.at);
    const cues = [...before.matchAll(word('von|aus|from|ab|out of|nach|to|into|bis'))];
    const cue = cues.at(-1)?.[0].toLowerCase();
    h.side = !cue ? null : ['nach', 'to', 'into', 'bis'].includes(cue) ? 'to' : 'from';
  }
  let from = hits.find((h) => h.side === 'from') || hits.find((h) => !h.side);
  let to = hits.find((h) => h.side === 'to' && h !== from) || hits.find((h) => h !== from && h.side !== 'from');
  return { from, to };
}

function dates(t, today, us) {
  const year = Number(today.slice(0, 4));
  const make = (d, m, y) => {
    let yy = y ? Number(y) : year; if (yy < 100) yy += 2000;
    let s = `${yy}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    if (!y && s < today) s = `${yy + 1}${s.slice(4)}`;
    return isDate(s) ? s : null;
  };
  const found = [];
  const add = (at, ...ds) => ds.filter(Boolean).forEach((d) => found.push([at, d]));
  let r = t;
  const eat = (re, fn) => { r = r.replace(re, (...a) => { fn(...a); return ';'.repeat(a[0].length); }); };
  eat(/(\d{4})-(\d{2})-(\d{2})/g, (_, y, m, d) => add(0, make(d, m, y)));
  // "Mid-January" is no exact day: a few days around the 15th.
  eat(word(`(?:mitte|mid|middle of)[-\\s]+(${MONTH})\\.?(?:\\s+(\\d{4}))?`), (_, m, y) => { const end = make(17, monthNo(m), y), start = end && addDays(end, -4); add(0, start < today && end >= today ? today : start, end); });
  const D = '(\\d{1,2})(?:\\.|st|nd|rd|th)?';
  const J = '\\s*(?:-|–|bis(?: zum)?|und(?: dem)?|to|and|until)\\s*(?:the\\s+)?';
  eat(word(`${D}${J}${D}\\s*(?:of\\s+)?(${MONTH})\\.?(?:\\s+(\\d{4}))?`), (_, a, b, m, y) => add(0, make(a, monthNo(m), y), make(b, monthNo(m), y)));
  eat(word(`(${MONTH})\\.?\\s+${D}${J}${D}(?:,?\\s+(\\d{4}))?`), (_, m, a, b, y) => add(0, make(a, monthNo(m), y), make(b, monthNo(m), y)));
  eat(word(`${D}\\s*(?:of\\s+)?(${MONTH})\\.?(?:\\s+(\\d{4}))?`), (_, d, m, y) => add(0, make(d, monthNo(m), y)));
  eat(word(`(${MONTH})\\.?\\s+${D}(?:,?\\s+(\\d{4}))?`), (_, m, d, y) => add(0, make(d, monthNo(m), y)));
  // 1/15/2027 in the USA, 15/1/2027 elsewhere. A number above 12 settles it.
  eat(/(?<!\d)(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?!\d)/g, (_, a, b, y) => add(0, (us && a <= 12) || b > 12 ? make(b, a, y) : make(a, b, y)));
  eat(/(?<!\d)(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2}(?!\d))?/g, (_, d, m, y) => add(0, make(d, m, y)));
  // "On 20 January, flexible until the 25th": a day without a month belongs to the date before it.
  const last = found.map((f) => f[1]).sort().at(-1);
  if (last) eat(word(`(?:bis(?: zum)?|until(?: the)?|till(?: the)?|to the)\\s+(\\d{1,2})(?:\\.|st|nd|rd|th)(?!\\s*(?:${LEVEL}|\\d))`), (_, d) => {
    const [y, m] = last.split('-').map(Number), same = make(d, m, y), end = same && same >= last ? same : m === 12 ? make(d, 1, y + 1) : make(d, m + 1, y);
    if (end && end <= addDays(last, 14)) add(0, end);
  });
  if (has(t, 'übermorgen|day after tomorrow')) add(0, addDays(today, 2));
  else if (has(t, 'tomorrow')) add(0, addDays(today, 1));
  const s = found.map((f) => f[1]).sort();
  return { rest: r, from: s[0], to: s.at(-1) };
}

export function understand(input, { today = localDay() } = {}) {
  const { text, found } = extractPrivate(String(input ?? '').slice(0, 5000).replace(/\S{80,}/g, (x) => x.slice(0, 80)));
  const move = { from: {}, to: {}, items: [], special: [], services: [] };
  const priv = {};
  if (found.name) priv.name = found.name[0];
  if (found.email) priv.email = found.email[0];
  if (found.phone) priv.phone = found.phone[0];

  const p = places(text);
  for (const side of ['from', 'to']) if (p[side]) {
    move[side].area = p[side].area; const town = townOf(p[side].city, p[side].area); if (town) move[side].town = town;
    if (p[side].plz) priv[`${side}_plz`] = p[side].plz;
    priv[`${side}_city`] = p[side].city || regionOf(p[side].area).name;
  }
  // In the USA and Canada the first floor is the one at street level.
  const american = (s) => ['US', 'CA'].includes(p[s] ? countryAt(p[s].area) : ''), us = american('from') || (!p.from && american('to'));
  if (found.street) {
    // One street belongs to the departure unless it was said well after it; two are in the order they were said.
    priv.from_street = found.street[0]; if (found.street[1]) priv.to_street = found.street[1];
    if (!found.street[1] && p.to && p.from && text.indexOf('[street]') > p.from.end + 25) { priv.to_street = priv.from_street; delete priv.from_street; }
  }

  const { rest, from, to } = dates(text, today, us);
  if (from) { move.date_from = from; move.date_to = to; }

  // Which end of the trip is a detail about? The last place named before it, unless a cue says otherwise.
  const sideAt = (at) => {
    const before = text.slice(0, at);
    const cues = [...before.matchAll(word('von|aus|from|abholung|auszug|pickup|pick-up|alte wohnung|old flat|old place|nach|to|lieferung|einzug|delivery|dropoff|drop-off|neue wohnung|new flat|new place|dort|there|ziel|destination'))]
      .filter((c) => !/^\s+(?:dem|the)?\s*\d/.test(before.slice(c.index + c[0].length)) || /\d{5}/.test(before.slice(c.index, c.index + 20)));
    const c = cues.at(-1)?.[0].toLowerCase();
    // "Cologne 2nd floor, Berlin 1st floor": a town named again says it more clearly than the last "to".
    const town = names.filter((n) => n.at < at).at(-1);
    if (town && town.at > (cues.at(-1)?.index ?? -1)) return town.side;
    if (!c) return 'from';
    return /^(nach|to|lieferung|einzug|delivery|dropoff|drop-off|neue wohnung|new flat|new place|dort|there|ziel|destination)$/.test(c) ? 'to' : 'from';
  };
  const said = (s) => p[s]?.city?.toLowerCase(), names = said('from') && said('to') && said('from') !== said('to')
    ? ['from', 'to'].flatMap((side) => [...text.matchAll(word(esc(said(side))))].map((m) => ({ at: m.index, side }))).sort((a, b) => a.at - b.at) : [];
  let turn = null; const other = (s) => (s === 'from' ? 'to' : 'from');
  const setEnd = (at, key, value) => { let s = sideAt(at); if (turn && at < turn.at && s === turn.side) s = other(s); if (move[s][key] !== undefined) s = s === 'from' ? 'to' : 'from'; if (move[s][key] === undefined) move[s][key] = key === 'floor' && value > 0 && american(s) ? value - 1 : value; };

  const floorHits = [];
  for (const [re, n] of FLOORS) for (const m of text.matchAll(word(n > 0 ? `(?:${re})\\s+(?:${LEVEL})` : re))) floorHits.push([m.index, n]);
  for (const m of text.matchAll(word(`(\\d{1,2})(?:\\.|st|nd|rd|th)?\\s*(?:${LEVEL})`))) floorHits.push([m.index, Math.min(6, Number(m[1]))]);
  floorHits.sort((a, b) => a[0] - b[0]);
  // "From Cologne to Berlin, second floor, in Berlin ground floor": Berlin gets a floor of its own later on, so what stands before that is about Cologne.
  if (floorHits.length === 2) { const [[a], [b]] = floorHits, side = sideAt(a); if (side === sideAt(b)) turn = names.find((n) => n.at > a && n.at < b && n.side === side) || null; }
  floorHits.forEach(([at, n]) => setEnd(at, 'floor', n));

  const none = 'kein(?:en|em)? (?:aufzug|fahrstuhl|lift)|ohne (?:aufzug|fahrstuhl|lift)|no (?:lift|elevator)|without (?:a |an )?(?:lift|elevator)';
  const liftHits = [...text.matchAll(word(none))].map((m) => [m.index, 'none', m[0].length]);
  for (const m of text.matchAll(word('(?:(kleine[mnr]?|small|große[mnr]?|large|big)\\s+)?(?:aufzug|fahrstuhl|lift|elevator)'))) {
    if (liftHits.some(([a, , l]) => m.index >= a && m.index < a + l)) continue;
    liftHits.push([m.index, /^(gro|lar|big)/i.test(m[1] || '') ? 'large' : /^(kl|sm)/i.test(m[1] || '') ? 'small' : 'medium', 0]);
  }
  liftHits.sort((a, b) => a[0] - b[0]).forEach(([at, v]) => setEnd(at, 'lift', v));
  for (const [re, v] of [['hinterhaus|back building|rear building', 'back'], ['seitenflügel|side wing', 'side'], ['vorderhaus|front building', 'front'], ['einfamilienhaus|detached house', 'house']])
    for (const m of text.matchAll(word(re))) setEnd(m.index, 'building', v);
  for (const m of text.matchAll(word('(\\d{1,3})\\s*(?:m|meter|metern|metres|meters)(?= (?:to|zum|bis|from|von|vom)\\b)'))) setEnd(m.index, 'carry_m', Number(m[1]));
  if (has(text, 'halteverbot|halteverbotszone|parkplatz reservieren|parking permit|reserve (?:a )?parking|no-parking zone')) move.from.parking = true;

  if (has(text, 'vormittags?|morgens|in the morning|morning')) move.slot = 'morning';
  else if (has(text, 'nachmittags?|mittags?|afternoon|midday|noon')) move.slot = 'midday';
  else if (has(text, 'abends?|evening')) move.slot = 'evening';

  // Items: longest name first, and each stretch of text counts once.
  let t = rest;
  const COUNT = `(?:(\\d{1,3}|${NUMS})\\s*(?:x|×)?\\s+)?(?:(?!(?:und|and|mit|with)\\s)[\\p{L}-]+\\s+){0,2}?`;
  const take = (names, fn) => {
    t = t.replace(new RegExp(`(?<!${W})${COUNT}(?:${names})(?:en|er|es|e|n|s)?(?!${W})`, 'giu'), (all, n) => {
      if (/(?:^|\s)(?:kein\p{L}*|no|ohne|without)\s/iu.test(all)) return all;
      fn(num(n)); return '§'.repeat(all.length);
    });
  };
  take('umzugskartons?|umzugskisten?|kartons?|kisten?|moving box(?:es)?|box(?:es)?', (n) => { move.boxes = (move.boxes || 0) + n; });
  const syn = catalog.items.flatMap((i) => i.syn.map((s) => [s, i.id])).sort((a, b) => b[0].length - a[0].length);
  for (const [s, id] of syn) take(esc(s), (n) => { move.items.push({ id, qty: n }); if (id === 'piano') move.special.push('piano'); });

  const flag = (re, list, v) => { if (has(text, re)) list.push(v); };
  flag('side[- ]by[- ]side', move.special, 'sbs_fridge');
  flag('glastisch|glasschrank|glasvitrine|vitrine|glass (?:table|cabinet|furniture)', move.special, 'glass');
  flag('(?:über|over|more than|mehr als) 80 ?(?:kg|kilos?)', move.special, 'over80');
  flag('einpacken|help(?: me)? pack(?:ing)?|packhilfe', move.services, 'pack');
  flag('auspacken|unpack(?:ing)?', move.services, 'unpack');
  flag('abbauen|zerlegen|demontage|demontieren|dismantl(?:e|ed|ing)|disassembl(?:e|ed|y)|take apart', move.services, 'dismantle');
  flag('aufbauen|zusammenbauen|montage|wieder aufgebaut|reassembl(?:e|ed|y)|put (?:it |them )?back together', move.services, 'reassemble');
  flag('einlagern|einlagerung|zwischenlagern|storage', move.services, 'storage');
  flag('entsorgen|entsorgung|sperrmüll|dispos(?:e|al)', move.services, 'disposal');
  flag('streichen|malerarbeiten|renovieren|repaint|paint (?:the|my|our)|decorating', move.services, 'paint');
  flag('endreinigung|wohnungsreinigung|putzen|clean(?:ing)? (?:the|my|our|of)|end[- ]of[- ]tenancy', move.services, 'clean');
  flag('küche (?:ab|auf|ein)bauen|küchenmontage|(?:fit|install|take down) (?:the|a|my|our) kitchen', move.services, 'kitchen');
  move.language = /\b(?:ich|und|nach|der|die|das|mit|ein|eine)\b/i.test(text) ? 'de' : 'en';

  const clean = cleanMove(move);
  return { move: clean, private: priv, removed: Object.keys(found), text, missing: missing(clean, today) };
}
