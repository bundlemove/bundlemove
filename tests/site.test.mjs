import { ROOT, tmp } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { cleanMove } from '../src/move.mjs';
import { estimate as inPages } from '../site/guide-price.mjs';
import { findArea, areaOfCity, coarse } from '../src/geo.mjs';
import { countries } from '../src/places.mjs';
import { estimate, townOf, start, writer, drivable } from '../site/estimate.js';
import { invent, saved } from '../site/trips.js';
import { L, LANG, texts, guides, faq } from '../site/langs.mjs';
import { cities } from '../site/cities.mjs';
import { posts } from '../site/posts.mjs';
import { ROUTES, pair } from '../site/routes.mjs';
import { check } from '../scripts/check-lang.mjs';

const OUT = path.join(tmp(), 'out');
const build = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/build-site.mjs'), ...a], { env: { ...process.env, OUT, SITE: '', REPO: '' }, encoding: 'utf8' });
const made = build(); assert.equal(made.status, 0, made.stderr);
const files = fs.readdirSync(OUT, { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => f.endsWith('.html'));
const pages = files.map((f) => ({ f, s: fs.readFileSync(path.join(OUT, f), 'utf8') }));
const one = (s, re) => re.exec(s)?.[1];

test('every page has its own title, description, language links and valid data for search engines', () => {
  const open = pages.filter((p) => !p.s.includes('content="noindex"')), titles = open.map((p) => one(p.s, /<title>(.+?)<\/title>/)), descs = open.map((p) => one(p.s, /name="description" content="(.+?)"/));
  const n = (9 + posts.length + guides.length + cities.length + ROUTES.length) * L.length; assert.equal(open.length, n); assert.equal(new Set(titles).size, n); assert.equal(new Set(descs).size, n);
  for (const x of titles) assert.ok(x.length <= 65, x); for (const x of descs) assert.ok(x.length >= 90 && x.length <= 165, `${x.length} ${x}`);
  for (const { f, s } of open) {
    assert.equal(one(s, /rel="canonical" href="(.+?)"/), `https://bundlemove.com/${f.replace(/index\.html$/, '')}`, f);
    const alt = Object.fromEntries([...s.matchAll(/rel="alternate" hreflang="(.+?)" href="https:\/\/bundlemove.com\/(.*?)"/g)].map((m) => [m[1], m[2]])); assert.deepEqual(Object.keys(alt), [...L, 'x-default']); assert.equal(alt['x-default'], alt.en);
    // Every version names all the others, and the address stands under its own language.
    assert.equal(alt[one(s, /<html lang="(.+?)"/)], f.replace(/index\.html$/, ''), f); for (const u of Object.values(alt)) { const o = pages.find((p) => p.f === `${u}index.html`); assert.ok(o && one(o.s, /hreflang="en" href="https:\/\/bundlemove.com\/(.*?)"/) === alt.en, `${f}: ${u}`); } assert.equal([...s.matchAll(/<h1/g)].length, 1, f);
    const types = JSON.parse(one(s, /ld\+json">(.+?)<\/script>/s))['@graph'].map((x) => x['@type']);
    if (/(ratgeber|guides|guias)\/.+\//.test(f)) for (const t of ['Article', 'FAQPage', 'BreadcrumbList']) assert.ok(types.includes(t), `${f}: ${t}`);
  }
});
test('every internal link, picture and jump mark exists', () => {
  for (const { f, s } of pages) for (const [, u] of s.matchAll(/(?:href|src|srcset)="(\/[^"]*|#[^"]*)"/g)) {
    const [p, hash] = u.replace(/\?v=\w+$/, '').split('#'), target = p ? path.join(OUT, p.endsWith('/') ? `${p}index.html` : p) : path.join(OUT, f);
    assert.ok(fs.existsSync(target), `${f}: ${u}`); if (hash) assert.ok(fs.readFileSync(target, 'utf8').includes(`id="${hash}"`), `${f}: ${u}`);
  }
});
test('every guide has its picture and a description of it', () => { for (const l of L) assert.equal(texts[l].g_alts.length, guides.length, l); for (const g of guides) assert.ok(fs.existsSync(new URL(`../docs/images/guide-${g.id}.png`, import.meta.url)), g.id); });
test('the texts keep to the rules: no dashes, nothing left to fill in', () => {
  for (const { f, s } of pages) { const text = s.replace(/<script[\s\S]*?<\/script>/g, ''); assert.doesNotMatch(text, /[–—]/, f); assert.doesNotMatch(s, /\{\{|undefined|NaN|guide:|page:/, f); assert.doesNotMatch(text, / style=|<script>/, f); }
});
for (const l of ['ar', 'es', 'fr']) test(`the ${l} version is complete and has the same facts, blanks and links`, async () => {
  assert.deepEqual(await check(l), []);
  // Every amount, share and year in the guides also stands in the translation.
  const nums = (s) => new Set((s.replace(/(\d)[.,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').replace(/(\d)[.,](?=\d)/g, '$1.').match(/\d+(?:\.\d+)?/g) || []).filter((x) => +x > 12));
  for (const g of guides) for (const k of ['body', 'answer', 'desc']) { const b = nums(g[l][k]); assert.deepEqual([...nums(g.en[k])].filter((x) => !b.has(x)), [], `${l} ${g.id}.${k}`); }
  faq.en.forEach((q, i) => { const b = nums(faq[l][i][1]); assert.deepEqual([...nums(q[1])].filter((x) => !b.has(x)), [], `${l} faq ${i}`); });
});
test('the moving list shows trips without prices and says that they are simulated', () => {
  for (const l of L) { const s = pages.find((p) => p.f === `${LANG[l].home}index.html`).s, list = one(s, /(<section class="board[\s\S]*?<\/section>)/);
    assert.equal([...list.matchAll(/<tr data-load/g)].length, 7); assert.doesNotMatch(list, /€|يورو|Beispiel|Example|Ejemplo|Exemple/); assert.ok(list.includes(texts[l].board_ex)); assert.match(texts[l].board_ex, /simul|محاكاة/i); }
});
test('every page asks before it remembers settings, with two equal buttons, and has the display panel', () => {
  for (const { f, s } of pages) { const [a, b] = [...s.matchAll(/<button type="button" class="([^"]+)" data-ck="(?:yes|no)">/g)].map((m) => m[1]); assert.ok(a && a === b, f); assert.match(s, /id="ck-open"/); assert.match(s, /id="ease"/); }
  for (const f of ['page.js', 'map.js', 'early.js', 'ease.js', 'estimate.js', 'trips.js', 'visitor.js', 'where.js', 'city.js', 'calc.js', 'dates.js', 'journey.js', 'week.js', 'film.js', 'films.js', 'films-more.js', 'film-parts.js']) assert.doesNotMatch(fs.readFileSync(path.join(OUT, f), 'utf8'), /setItem|document\.cookie|sessionStorage/, f);
});
test('the consent window switches nothing on by itself, and the accessibility menu names every button', () => {
  for (const { f, s } of pages) {
    const box = one(s, /(<dialog[\s\S]*?<\/dialog>)/), menu = one(s, /(<div class="ease"[\s\S]*)<\/body>/);
    assert.equal([...box.matchAll(/class="toggle"/g)].length, 3, f); assert.doesNotMatch(box, / checked/, f);
    const looks = [...menu.matchAll(/data-look="(\w+)" aria-pressed="false"(?: hidden)?>[\s\S]*?<span>([^<]*)<\/span>/g)]; assert.equal(looks.length, s.includes('lang="ar" dir') && f.startsWith('ar/') ? 18 : 20, f);
    for (const [, k, n] of looks) assert.ok(n && n !== 'undefined', `${f} ${k}`);
  }
});
test('Google and Mouseflow wait for a yes to statistics, and advertising is refused', () => {
  for (const { f, s } of pages) { if (/class="p-mine"/.test(s)) { assert.doesNotMatch(s, /google|mouseflow/, f); continue; } assert.match(s, /<html [^>]*data-tag="GTM-[^>]*data-flow="[0-9a-f-]{36}"/, f); assert.doesNotMatch(s, /cdn\.mouseflow|_mfq/, f); assert.doesNotMatch(s.replace(/<html [^>]+>/, ''), /GTM-|gtag\(/, f); assert.doesNotMatch(one(s, /content-security-policy" content="([^"]+)"/), /unsafe|doubleclick|google\.com\/ads/, f); }
  const files = fs.readdirSync(OUT).filter((f) => f.endsWith('.js')), js = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
  assert.deepEqual(files.filter((f) => /googletagmanager|dataLayer|cdn\.mouseflow|_mfq/.test(js(f))), ['stats.js']); assert.deepEqual(files.filter((f) => /import\('\.\/stats\.js|from '\.\/stats\.js/.test(js(f))), ['consent.js']);
  assert.match(js('stats.js'), /ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'/);
  for (const l of L) { assert.match(texts[l].privacy_b, /Google Analytics/); assert.match(texts[l].ck_p, /Google Analytics/); for (const k of ['privacy_b', 'ck_p', 'ck_set_p']) assert.match(texts[l][k], /Mouseflow/, `${l} ${k}`); assert.match(JSON.stringify(texts[l].ck_cats), /mf_user/); assert.doesNotMatch(texts[l].privacy_b + texts[l].privacy_rq, /GDPR|DSGVO|RGPD|TDDDG|§/, l); }
});
test('what visitors enter and where they are is hidden from the recordings', () => {
  const s = fs.readFileSync(path.join(OUT, 'index.html'), 'utf8'), hidden = (re) => assert.match(s, re);
  hidden(/class="calc mf-masked mf-listen"/); hidden(/class="in mf-masked mf-listen" id="city"/); hidden(/<span class="mf-masked mf-listen" data-town="h1">/);
  for (const { f, s: x } of pages) for (const m of x.matchAll(/class="(calc|tools|ticks|rq)[" ][^>]*/g)) assert.match(m[0], /mf-masked/, `${f}: ${m[0].slice(0, 60)}`);
});
test('the answer decides what loads, an answer from before Mouseflow is asked again, and a no cleans up', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-ck-')); fs.copyFileSync(path.join(OUT, 'consent.js'), path.join(dir, 'consent.mjs'));
  fs.writeFileSync(path.join(dir, 'stats.js'), 'exports.start = (x) => globalThis.loaded.push(x); exports.watch = (x) => globalThis.loaded.push(x);');
  const box = (o) => { const m = new Map(Object.entries(o)); return new Proxy({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }, { ownKeys: () => [...m.keys()], getOwnPropertyDescriptor: (_, k) => (m.has(k) ? { value: m.get(k), enumerable: true, configurable: true } : undefined) }); };
  const today = new Date().toISOString().slice(0, 10); let n = 0;
  const visit = async (answer) => {
    const on = {}, el = (id) => ({ querySelectorAll: () => [], contains: () => false, addEventListener: (_, f) => { on[id] = f; }, showModal() {}, close() {}, hidden: id === 'ck' }), els = { '#ck': el('ck'), '#ck-box': el('ck-box'), '#ck-open': el('ck-open') }, gone = [];
    Object.assign(globalThis, { loaded: [], reloads: 0, localStorage: box({ ...(answer ? { 'bundlemove-consent': JSON.stringify(answer) } : {}), mf_user: '1' }), sessionStorage: box({ mf_q: '1' }), location: { hostname: 'www.example.com', reload: () => { globalThis.reloads++; } }, window: {},
      document: { documentElement: { dataset: { tag: 'GTM-X', flow: 'flow-1' } }, querySelector: (s) => els[s], activeElement: null, get cookie() { return '_ga=1; mf_user=1; other=1'; }, set cookie(v) { gone.push(v.split('=')[0]); } } });
    await import(`${pathToFileURL(path.join(dir, 'consent.mjs'))}?${++n}`); await new Promise((r) => { setTimeout(r, 20); });
    return { asked: !els['#ck'].hidden, gone, press: async (a) => { on.ck({ target: { closest: () => ({ dataset: { ck: a } }) } }); await new Promise((r) => { setTimeout(r, 20); }); } };
  };
  const was = Object.fromEntries(['localStorage', 'sessionStorage', 'location', 'window', 'document'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  try {
    let v = await visit(null); assert.deepEqual([v.asked, globalThis.loaded], [true, []]); await v.press('yes'); assert.deepEqual(globalThis.loaded, ['GTM-X', 'flow-1']);
    await v.press('no'); assert.deepEqual([globalThis.reloads, [...new Set(v.gone)].sort(), globalThis.localStorage.getItem('mf_user'), globalThis.sessionStorage.getItem('mf_q')], [1, ['_ga', 'mf_user'], null, null]);
    v = await visit({ day: today, use: true, look: true, stats: true }); assert.deepEqual([v.asked, globalThis.loaded], [true, ['GTM-X']], 'an old yes covers Google only'); await v.press('yes'); assert.deepEqual(globalThis.loaded, ['GTM-X', 'flow-1']);
    v = await visit({ day: today, round: 2, stats: false }); assert.deepEqual([v.asked, globalThis.loaded], [false, []]);
  } finally { for (const [k, d] of Object.entries(was)) if (d) Object.defineProperty(globalThis, k, d); else delete globalThis[k]; }
});
test('nothing on the website is loaded from another address without a yes', () => {
  for (const { f, s } of pages) assert.doesNotMatch(s, /<(?:script|img|iframe)[^>]+(?:src)="https?:|<link rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/, f);
  for (const f of ['site.css', 'page.js', 'map.js', 'consent.js', 'ease.js', 'early.js', 'estimate.js', 'trips.js', 'visitor.js', 'where.js', 'city.js', 'calc.js', 'dates.js', 'journey.js', 'week.js', 'film.js', 'films.js', 'films-more.js', 'film-parts.js']) assert.doesNotMatch(fs.readFileSync(path.join(OUT, f), 'utf8').replaceAll('http://www.w3.org/2000/svg', ''), /https?:/, f);
});
const read = (f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')), world = read('world.json');
const town = (cc, name) => { const t = read(`places/${cc.toLowerCase()}.json`).map(townOf).find((x) => x.n === name); return { ...t, cc }; };
test('the calculator in the browser and the finished pages give the same price, in every kind of country', () => {
  for (const [ca, a, cb, b, boxes] of [['DE', 'Berlin', 'DE', 'Munich', 6], ['DE', 'Berlin', 'DE', 'Berlin', 40], ['DE', 'Hamburg', 'FR', 'Paris', 90], ['US', 'Chicago', 'US', 'Austin', 33], ['GB', 'London', 'GB', 'Leeds', 12], ['JP', 'Tokyo', 'JP', 'Osaka', 200], ['TN', 'Tunis', 'TN', 'Sousse', 25], ['DE', 'Berlin', 'US', 'New York City', 10], ['VE', 'Caracas', 'VE', 'Maracaibo', 10], ['CH', 'Zürich', 'IT', 'Milan', 8]]) {
    const m = cleanMove({ from: { area: findArea(a, { country: ca }) }, to: { area: findArea(b, { country: cb }) }, boxes }), app = inPages(m), web = estimate(boxes / 10, town(ca, a), town(cb, b), world);
    assert.deepEqual(web && [web.km, web.cur, web.low, web.high, web.own], app && [app.km, app.cur, app.low, app.high, app.dedicated], `${a} ${b}`);
  }
});
test('every country with towns has a list to choose from and a trip to start with', () => {
  const files = fs.readdirSync(path.join(OUT, 'places')); assert.ok(files.length > 230);
  for (const f of files) { const cc = f.slice(0, 2).toUpperCase(), list = read(`places/${f}`); assert.ok(countries[cc] && list.length && list.length <= 3000, f); const [a, b] = start(list.map(townOf), cc, world); assert.ok(a.n && b.n && drivable(a, b, world), f); assert.ok(fs.statSync(path.join(OUT, 'places', f)).size < 200_000, f); }
});
test('figures are written the way the country writes them', () => {
  const w = (l, cc) => writer(l, cc, world, LANG[l]);
  assert.equal(w('en', 'DE').space(2.4), '2.4 m³'); assert.equal(w('es', 'MX').cash(1200, 'MXN'), '$1,200'); assert.equal(w('en', 'US').space(1), '35 cu ft'); assert.equal(w('en', 'US').way(100), '62 miles'); assert.equal(w('en', 'GB').space(1.5), '1.5 m³'); assert.equal(w('de', 'DE').range({ low: 1000, high: 1200, cur: 'EUR' }).replace(/\s/g, ' '), '1.000 € bis 1.200 €'); assert.equal(w('en', 'US').cash(1200, 'USD'), '$1,200'); assert.match(w('ar', 'EG').cash(1200, 'EGP'), /1,200/);
});
test('the map has sensible trips in every country', () => {
  for (const cc of world.maps) for (const l of ['en', 'ar']) { const m = read(`maps/${cc.toLowerCase()}.json`), s = invent(m, [{ m3: 1, days: 3, what: 'x' }], l); assert.ok(world.countries[cc], cc); assert.ok(s.vans.length && s.loads.length > 2, cc);
    for (const v of s.vans) { const mine = s.loads.filter((x) => v.stops.some((y) => y.load === x.i)); assert.equal(v.stops.length, mine.length * 2, cc); for (const x of mine) assert.ok(v.stops.findIndex((y) => y.load === x.i && y.up) < v.stops.findIndex((y) => y.load === x.i && !y.up), cc); assert.equal(v.saved, saved(mine, v.stops, m.u)); assert.ok(v.saved < 9000, cc); }
    for (const x of s.loads) assert.ok(x.a.n && x.b.n && x.a.n !== x.b.n, `${cc} ${x.a.n}`); }
});
test('with a home town every van starts or ends there', () => {
  for (const cc of world.maps) { const m = read(`maps/${cc.toLowerCase()}.json`), s = invent(m, [{ m3: 1, days: 3, what: 'x' }], 'en', { x: Math.round(m.w / 2), y: Math.round(m.h / 2), n: 'Home' }); assert.ok(s.vans.length && s.loads.length > 1, cc); if (m.cities.length > 3) for (const v of s.vans) { const n = (x) => (x.up ? s.loads[x.load].a : s.loads[x.load].b).n; assert.ok(v.stops.some((x) => n(x) === 'Home'), cc); } }
});
test('no page mixes new files with old ones a browser has kept', () => {
  const v = /page\.js(\?v=[0-9a-f]{10})"/.exec(fs.readFileSync(path.join(OUT, 'index.html'), 'utf8'))[1];
  for (const { f, s } of pages) for (const m of s.matchAll(/(?:src|href)="[^"]*\/[\w-]+\.(?:js|css)([^"]*)"/g)) assert.equal(m[1], v, f);
  for (const f of fs.readdirSync(OUT).filter((x) => x.endsWith('.js'))) for (const m of fs.readFileSync(path.join(OUT, f), 'utf8').matchAll(/(?:from |import |import\()'\.\/[\w-]+\.js([^']*)'/g)) assert.equal(m[1], v, f);
});
test('old addresses lead to the new ones in one step', () => {
  const rules = [...fs.readFileSync(path.join(OUT, '.htaccess'), 'utf8').matchAll(/^RewriteRule (\^\S+) https:\/\/bundlemove\.com(\/\S*) \[R=301,L\]$/gm)].map((m) => [new RegExp(m[1]), m[2]]).filter(([re]) => re.source !== '^');
  const go = (u) => { const r = rules.find(([re]) => re.test(u)); return r && u.replace(...r); };
  for (const g of guides.slice(3)) { assert.equal(go(`ratgeber/${g.de.slug}/`), `/de/ratgeber/${g.de.slug}/`); assert.equal(go(`en/guides/${g.en.slug}/`), `/guides/${g.en.slug}/`); }
  for (const u of ['ratgeber/', 'umzugsrechner/', 'impressum/', 'datenschutz/', 'barrierefreiheit/', 'en/', 'en', 'en/moving-calculator/', 'en/imprint/']) { const t = go(u); assert.ok(fs.existsSync(path.join(OUT, t, 'index.html')), `${u} > ${t}`); assert.equal(go(t.slice(1)), undefined, 'no second step'); }
  for (const p of pages) assert.equal(go(p.f.replace(/index\.html$/, '')), undefined, p.f); assert.equal(go('hub/wp-admin/'), undefined);
});
test('what a city page says about fees, bulky waste and the zone has a source, and cities.json has no gaps', () => {
  const units = ['days', 'fulldays', 'workdays', 'weeks', 'hours'];
  for (const { city, park, bulky, lez } of cities) {
    assert.ok(park.fee || park.apply, city); for (const u of [park.url, bulky?.url ?? park.url, lez.url]) assert.match(u, /^https:\/\//, city);
    if (park.fee) assert.ok({ fixed: 1, from: 1, range: park.fee.b > park.fee.a, first: park.fee.b > 0, none: park.fee.days }[park.fee.kind] && (park.fee.a > 0 || park.fee.kind === 'none'), city);
    if (park.apply) assert.ok(['min', 'ask', 'takes', 'signs'].includes(park.apply.kind) && park.apply.n > 0 && units.includes(park.apply.unit) && park.quotes.apply, city);
    if (park.signs) assert.ok(park.signs.n > 0 && units.includes(park.signs.unit) && park.quotes.signs, city);
    if (bulky) assert.ok((bulky.kind === 'free' || bulky.a > 0) && bulky.quotes.cost, city); assert.equal(typeof lez.has, 'boolean'); assert.ok(lez.quote, city);
  }
});
test('every city page shows its own prices, fee and sources, in every language, without gaps', () => {
  const own = pages.filter((p) => /class="in guide city"/.test(p.s)); assert.equal(own.length, cities.length * L.length);
  for (const { f, s } of own) { assert.doesNotMatch(s.replace(/<script[\s\S]*?<\/script>/g, ''), /undefined|NaN|\{\w+\}|null/, f); assert.equal([...s.matchAll(/<tr><th scope="row">/g)].length, 6, f); assert.ok([...s.matchAll(/<li><a href="https:/g)].length >= 2, f); assert.match(s, /<svg viewBox/, f); }
  for (const l of L) { const s = pages.find((p) => p.f === `${LANG[l].cities}index.html`).s; assert.equal([...s.matchAll(/<tr><th scope="row"><a /g)].length, cities.length, l); }
});
test('every route page names the road, the guide prices and the facts of both cities, in every language', () => {
  const roads = JSON.parse(fs.readFileSync(path.join(ROOT, 'site/roads.json'), 'utf8')), own = pages.filter((p) => /class="in guide route"/.test(p.s)); assert.equal(own.length, ROUTES.length * L.length);
  for (const { f, s } of own) { assert.doesNotMatch(s.replace(/<script[\s\S]*?<\/script>/g, ''), /undefined|NaN|\{\w+\}|null|data-h="[^"]*</, f); assert.ok([...s.matchAll(/<tr><th scope="row">/g)].length >= 7, f); assert.match(s, /openstreetmap\.org\/copyright/, f); assert.match(s, /class="road"/, f); }
  for (const [a, b] of ROUTES) {
    const r = roads[pair(a, b)], e = inPages(cleanMove({ from: { area: areaOfCity(a) }, to: { area: areaOfCity(b) }, boxes: 30 })), s = own.find((p) => p.f.startsWith('de/') && p.s.includes(`<h1>Umzug von ${a} nach ${b}:`)).s;
    assert.ok(r.km > 50 && r.min > 30 && r.roads.length && r.line.length > 10, `${a} ${b}`); assert.match(s, new RegExp(`<title>[^<]*etwa ${e.low} bis ${e.high} €</title>`)); assert.ok(s.includes(`<dd>${r.km} km</dd>`), a + b);
  }
  // The road is never shorter than the straight line, and the calculator's figure is close to it.
  for (const [k, r] of Object.entries(roads)) { const [a, b] = [r.line[0], r.line.at(-1)], crow = Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 111.2 * Math.cos((a[0] * Math.PI) / 180)); assert.ok(r.km > crow && r.km < crow * 1.7, `${k} ${r.km} ${crow}`); }
});
test('the website does not go online without an imprint', async () => {
  const { site } = await import('../site/config.mjs'), full = Object.entries(site.legal).every(([k, v]) => v || (k === 'eu_representative' && !(process.env.HUB ?? site.hub)));
  assert.equal(build('--publish').status, full ? 0 : 1);
});
test('with a service the website has the form, the terms and the status page, and no word that it is still to come', () => {
  const out = path.join(tmp(), 'live'), env = { ...process.env, OUT: out, SITE: '', REPO: '', HUB: 'https://service.example.com' }, script = path.join(ROOT, 'scripts/build-site.mjs'), run = spawnSync(process.execPath, [script], { env, encoding: 'utf8' }); assert.equal(run.status, 0, run.stderr);
  const all = fs.readdirSync(out, { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => f.endsWith('.html')).map((f) => ({ f, s: fs.readFileSync(path.join(out, f), 'utf8') }));
  for (const { f, s } of [...all, ...pages]) assert.doesNotMatch(s, /\[\[[^\]]|\|\||\{\{/, f);
  for (const { f, s } of all) assert.doesNotMatch(s, /not started yet|no public service|noch nicht gestartet|noch keinen öffentlichen|no está en marcha|no ha empezado|pas encore (lancé|commencé)|لم تنطلق|لم تبدأ/, f);
  for (const l of L) { const page = (k) => all.find((p) => p.f === `${LANG[l][k]}index.html`).s; for (const k of ['home', 'calc']) assert.match(page(k), /id="rq-open"[\s\S]*id="rq"/); assert.match(page('mine'), /noindex/); assert.match(page('mine'), /name="referrer" content="no-referrer"/); assert.doesNotMatch(page('mine'), /google/); assert.match(page('privacy'), /50[.,\s]000|50 ألف/); assert.match(page('terms'), /Alden Peak/); }
  // What a request says instead of the town: a postal region or a town that is on the list of the app.
  for (const cc of ['de', 'fr', 'us']) { const areas = JSON.parse(fs.readFileSync(path.join(out, 'areas', `${cc}.json`), 'utf8')), towns = JSON.parse(fs.readFileSync(path.join(out, 'places', `${cc}.json`), 'utf8')); assert.equal(areas.length, towns.length); for (const a of areas) assert.equal(coarse(a), a); }
});
const KNOWN = [['8.8.8.8', 'US'], ['141.84.44.56', 'DE'], ['139.141.103.49', 'KW'], ['2a01:468:1000:9::4', 'AT'], ['2001:4ca0:4f06:1:141:84:44:56', 'DE'], ['127.0.0.1', null], ['10.0.0.1', null], ['::1', null], ['0.0.0.0', null], ['255.255.255.255', null], ['nonsense', null], ['', null]];
test('an IP address gives the right country, and private ones give none', async () => {
  const { placeOf } = await import('../scripts/ip-country.mjs');
  for (const [ip, c] of KNOWN) assert.equal(placeOf(ip, path.join(ROOT, 'site/ip')).country, c, ip);
});
const CITY = path.join(ROOT, 'site/ip-city');
test('the table with towns knows the universities of Cologne and Berlin', { skip: !fs.existsSync(CITY) && 'the large table is not here, see scripts/build-ip.mjs' }, async () => {
  const { placeOf } = await import('../scripts/ip-country.mjs'), near = (ip, lat, lon) => { const { country, at } = placeOf(ip, CITY); assert.equal(country, 'DE'); assert.ok(Math.hypot(at[0] - lat, at[1] - lon) < 0.05, ip); };
  near('134.95.19.1', 50.93, 6.95); near('130.133.4.1', 52.52, 13.41); assert.deepEqual(placeOf('10.0.0.1', CITY), { country: null, at: null });
});
const php = spawnSync('php', ['-v']).status === 0;
test('country.php gives the same answers', { skip: !php && 'PHP is not installed here' }, async () => {
  const { placeOf } = await import('../scripts/ip-country.mjs');
  for (const [ip] of KNOWN) assert.deepEqual(JSON.parse(spawnSync('php', [path.join(OUT, 'country.php')], { env: { ...process.env, REMOTE_ADDR: ip }, encoding: 'utf8' }).stdout), placeOf(ip, path.join(OUT, 'ip')), ip);
});
test('the country lookup keeps no address and asks nobody else', () => {
  const s = fs.readFileSync(path.join(OUT, 'country.php'), 'utf8');
  assert.doesNotMatch(s, /https?:|curl|error_log|file_put|fwrite|setcookie|session/);
  assert.ok(fs.existsSync(path.join(OUT, '.htaccess')) && fs.existsSync(path.join(OUT, 'ip/ipv4.bin')));
});

test('every crawler is told that search is allowed and AI training is not', () => {
  const s = fs.readFileSync(path.join(OUT, 'robots.txt'), 'utf8'), groups = s.split(/^User-agent: /m).slice(1); assert.ok(groups.length > 10);
  for (const g of groups) { assert.match(g, /^Content-Signal: search=yes, ai-train=no$/m, g); assert.match(g, /^Allow: \/$/m); assert.deepEqual(g.match(/^Disallow: .*$/gm), ['Disallow: /country.php'], 'only the lookup of the visitor, so that search engines read the general page'); }
  assert.match(s, /^Sitemap: https:\/\/bundlemove.com\/sitemap.xml$/m);
});

test('the icon for search results is square and in a format Google accepts', () => {
  const png = fs.readFileSync(path.join(OUT, 'icon.png')), ico = fs.readFileSync(path.join(OUT, 'favicon.ico'));
  assert.deepEqual([png.toString('latin1', 1, 4), png.readUInt32BE(16), png.readUInt32BE(20)], ['PNG', 192, 192]);
  assert.deepEqual([ico.readUInt16LE(2), ico.readUInt16LE(4)], [1, 2]);
  for (const o of [6, 22]) { const at = ico.readUInt32LE(o + 12); assert.equal(ico[o], ico[o + 1]); assert.equal(ico.toString('latin1', at + 1, at + 4), 'PNG'); assert.equal(ico.readUInt32BE(at + 16), ico[o]); assert.equal(ico.readUInt32BE(at + 20), ico[o]); }
  for (const { f, s } of pages) assert.match(s, /<link rel="icon" href="\/favicon\.ico"/, f);
});
test('the website is about every country and says what works today, not what has not started', () => {
  const late = /not started|not launched|does not exist yet|noch nicht gestartet|gibt es noch nicht|no ha empezado|aún no existe|no está en marcha|pas encore lancé|n’existe pas encore|no public service|todavía no hay un servicio|لا توجد بعد خدمة|لم تنطلق|لم تبدأ|غير موجودة بعد/i;
  for (const { f, s } of pages) assert.doesNotMatch(s, late, f); assert.doesNotMatch(fs.readFileSync(path.join(OUT, 'llms.txt'), 'utf8'), late);
  for (const l of L) {
    const { f, s } = pages.find((p) => p.s.includes(`<html lang="${l}"`) && p.s.includes(texts[l].la_h1) && /<h1/.test(p.s) && one(p.s, /<h1[^>]*>([^<]+)/) === texts[l].la_h1), ids = [...s.matchAll(/<tr id="([a-z]{2})">/g)].map((m) => m[1]);
    assert.ok(ids.length > 200, f); assert.equal(new Set(ids).size, ids.length); assert.ok(!/undefined|NaN|\{\w+\}/.test(one(s, /(<main[\s\S]*<\/main>)/)), f);
    const have = new Set(ids); for (const cc of Object.keys(countries)) if (!have.has(cc.toLowerCase()) && fs.existsSync(path.join(OUT, `places/${cc.toLowerCase()}.json`))) { const list = read(`places/${cc.toLowerCase()}.json`).map(townOf); assert.equal(estimate(3, ...start(list, cc, world), world), null, `${cc} has a price and is missing`); }
    const home = pages.find((p) => p.f === (l === 'en' ? 'index.html' : `${l}/index.html`)).s; for (const name of ['AU', 'EG', 'US'].map((cc) => new Intl.DisplayNames(l, { type: 'region' }).of(cc))) assert.ok(home.includes(name), `${l} home: ${name}`);
  }
});

test('every price the website calculates is marked as a rough estimate that can be wrong, in every language', () => {
  const say = { en: 'they can be wrong', de: 'sie können falsch sein', es: 'pueden estar equivocadas', fr: 'ils peuvent être faux', ar: 'وقد تكون خاطئة' };
  const pages = files.filter((f) => f.endsWith('.html')); let n = 0;
  for (const f of pages) {
    const s = fs.readFileSync(path.join(OUT, f), 'utf8'), l = s.match(/<html[^>]* lang="(\w+)"/)[1];
    if (!/class="calc |class="(city|route)|<th scope="col">3 |tr id="[a-z]{2}"/.test(s.replace(/<script[\s\S]*?<\/script>/g, ''))) continue;
    n++; assert.match(s, /<p class="note( est)?"><strong>/, f); assert.ok(s.includes(say[l]), `${f}: no notice`);
  }
  assert.ok(n > 150, `only ${n} pages`);
  for (const f of pages.filter((x) => /"calc /.test(fs.readFileSync(path.join(OUT, x), 'utf8')))) assert.match(fs.readFileSync(path.join(OUT, f), 'utf8'), /data-o="share">[^<]+<\/strong><em>[^<]+<\/em>/, f);
});
