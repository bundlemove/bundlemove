// What movers get is a request for a quote and nothing else: no links, no praise, no invitation to join anything.
import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMove, toBrief } from '../src/move.mjs';
import { findArea } from '../src/geo.mjs';
import { quoteRequest, ownRequest, askBack, confirmation } from '../src/messages.mjs';

const soon = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), L = ['en', 'de', 'es', 'fr', 'ar'];
const brief = (n, from, to) => toBrief(`BM-AAAA-AAA${n}`, cleanMove({ from: { area: findArea(...from), floor: 1, lift: 'none' }, to: { area: findArea(...to), floor: 2 }, date_from: soon(20), date_to: soon(24), items: [{ id: 'sofa3', qty: 1 }], boxes: 6, services: ['assembly'] }));
const ROUTES = [[['50667'], ['10437']], [['London', { country: 'GB' }], ['Paris', { country: 'FR' }]], [['Cairo', { country: 'EG' }], ['Alexandria', { country: 'EG' }]], [['Sydney', { country: 'AU' }], ['Melbourne', { country: 'AU' }]]];
const LINK = /https?:|www\.|\.(com|de|org|net)\b|@|<[a-z]/i;
const AD = /(?<!\p{L})(free|sign up|register|join us|partner|discount|visit|download|best|app|platform)(?!\p{L})|kostenlos|registrier|anmeld|partner|rabatt|besuchen|plattform|einzigartig|(?<!\p{L})beste[nrs]?(?!\p{L})|gratis|gratuit|regístr|registr|únase|descuento|visite|descargu|plataforma|inscri|rejoign|partenaire|remise|téléchar|plateforme|مجاني|سجّل|سجل|انضم|شريك|خصم|زوروا|منصة|الأفضل/iu;

test('every message to a mover is a request for a quote, without links or advertising', () => {
  for (const [from, to] of ROUTES) for (const l of L) {
    const a = brief(2, from, to), b = brief(3, from, to), cur = 'EUR';
    const van = (m) => ({ id: 'B-1', members: m, volume: m.reduce((s, x) => s + x.volume_m3, 0), km: 300, cur, stops: [{ area: a.from.area }, { area: a.to.area }], date_from: a.date_from, date_to: a.date_to });
    const own = ownRequest(a, l), back = [{}, { lower: 30000 }, { off: true }, { odd: true }, { insured: true }].map((x) => askBack(a, { cents: 35000, cur, day: soon(21), ...x }, l)), vans = [quoteRequest(van([a]), l), quoteRequest(van([a, b]), l)], yes = confirmation(van([a, b]), { day: soon(21), cents: 50000, shares: { [a.id]: 25000, [b.id]: 25000 } }, l);
    for (const m of [own, ...back, ...vans, yes]) { const s = `${m.subject}\n${m.body}`; assert.doesNotMatch(s, LINK, l); assert.doesNotMatch(s, AD, l); assert.doesNotMatch(m.subject, /Bundlemove/i, l); assert.doesNotMatch(s, /undefined|null|NaN/); }
    for (const m of [own, ...back]) assert.doesNotMatch(m.body, /Bundlemove/i, 'the person asks, not Bundlemove');
    for (const m of vans) { assert.equal(m.body.match(/Bundlemove/g).length, 1, 'once, to say who writes and for whom'); assert.ok(m.body.includes(a.id)); }
    for (const m of [own, ...vans]) assert.match(m.body, /price|Preis|precio|prix|السعر|سعر/i);
  }
});
