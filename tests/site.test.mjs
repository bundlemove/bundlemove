import { ROOT, tmp } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pricing, regions } from '../src/core.mjs';
import { cleanMove, estimate as inApp } from '../src/move.mjs';
import { tripKm, estimate } from '../site/estimate.js';
import { L, texts, guides, faq } from '../site/langs.mjs';
import { check } from '../scripts/check-lang.mjs';

const OUT = path.join(tmp(), 'out');
const build = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'scripts/build-site.mjs'), ...a], { env: { ...process.env, OUT, SITE: '', REPO: '' }, encoding: 'utf8' });
const made = build(); assert.equal(made.status, 0, made.stderr);
const files = fs.readdirSync(OUT, { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => f.endsWith('.html'));
const pages = files.map((f) => ({ f, s: fs.readFileSync(path.join(OUT, f), 'utf8') }));
const one = (s, re) => re.exec(s)?.[1];

test('every page has its own title, description, language links and valid data for search engines', () => {
  const open = pages.filter((p) => !p.s.includes('content="noindex"')), titles = open.map((p) => one(p.s, /<title>(.+?)<\/title>/)), descs = open.map((p) => one(p.s, /name="description" content="(.+?)"/));
  const n = 11 * L.length; assert.equal(open.length, n); assert.equal(new Set(titles).size, n); assert.equal(new Set(descs).size, n);
  for (const x of titles) assert.ok(x.length <= 65, x); for (const x of descs) assert.ok(x.length >= 90 && x.length <= 165, `${x.length} ${x}`);
  for (const { f, s } of open) {
    assert.equal(one(s, /rel="canonical" href="(.+?)"/), `https://bundlemove.com/${f.replace(/index\.html$/, '')}`, f);
    assert.equal([...s.matchAll(/rel="alternate" hreflang="(.+?)" href="(.+?)"/g)].length, L.length + 1); assert.equal([...s.matchAll(/<h1/g)].length, 1, f);
    const types = JSON.parse(one(s, /ld\+json">(.+?)<\/script>/s))['@graph'].map((x) => x['@type']);
    if (/(ratgeber|guides|guias)\/.+\//.test(f)) for (const t of ['Article', 'FAQPage', 'BreadcrumbList']) assert.ok(types.includes(t), `${f}: ${t}`);
  }
});
test('every internal link, picture and jump mark exists', () => {
  for (const { f, s } of pages) for (const [, u] of s.matchAll(/(?:href|src|srcset)="(\/[^"]*|#[^"]*)"/g)) {
    const [p, hash] = u.split('#'), target = p ? path.join(OUT, p.endsWith('/') ? `${p}index.html` : p) : path.join(OUT, f);
    assert.ok(fs.existsSync(target), `${f}: ${u}`); if (hash) assert.ok(fs.readFileSync(target, 'utf8').includes(`id="${hash}"`), `${f}: ${u}`);
  }
});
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
  for (const l of L) { const s = pages.find((p) => p.f === (l === 'de' ? 'index.html' : `${l}/index.html`)).s, list = one(s, /(<section class="board[\s\S]*?<\/section>)/);
    assert.equal([...list.matchAll(/<tr data-load/g)].length, 7); assert.doesNotMatch(list, /€|يورو|Beispiel|Example|Ejemplo|Exemple/); assert.ok(list.includes(texts[l].board_ex)); assert.match(texts[l].board_ex, /simul|محاكاة/i); }
});
test('every page asks before it remembers settings, with two equal buttons, and has the display panel', () => {
  for (const { f, s } of pages) { const [a, b] = [...s.matchAll(/<button type="button" class="([^"]+)" data-ck="(?:yes|no)">/g)].map((m) => m[1]); assert.ok(a && a === b, f); assert.match(s, /id="ck-open"/); assert.match(s, /id="ease"/); }
  for (const f of ['page.js', 'map.js', 'early.js', 'ease.js', 'estimate.js']) assert.doesNotMatch(fs.readFileSync(path.join(OUT, f), 'utf8'), /setItem|document\.cookie|sessionStorage/, f);
});
test('the consent window switches nothing on by itself, and the accessibility menu names every button', () => {
  for (const { f, s } of pages) {
    const box = one(s, /(<dialog[\s\S]*?<\/dialog>)/), menu = one(s, /(<div class="ease"[\s\S]*)<\/body>/);
    assert.equal([...box.matchAll(/class="toggle"/g)].length, 2, f); assert.doesNotMatch(box, / checked/, f);
    const looks = [...menu.matchAll(/data-look="(\w+)" aria-pressed="false"(?: hidden)?>[\s\S]*?<span>([^<]*)<\/span>/g)]; assert.equal(looks.length, s.includes('lang="ar" dir') && f.startsWith('ar/') ? 18 : 20, f);
    for (const [, k, n] of looks) assert.ok(n && n !== 'undefined', `${f} ${k}`);
  }
});
test('nothing on the website is loaded from another address', () => {
  for (const { f, s } of pages) assert.doesNotMatch(s, /<(?:script|img|iframe)[^>]+(?:src)="https?:|<link rel="(?:stylesheet|preload|preconnect)"[^>]+href="https?:/, f);
  for (const f of ['site.css', 'page.js', 'map.js', 'consent.js', 'ease.js', 'early.js', 'estimate.js']) assert.doesNotMatch(fs.readFileSync(path.join(OUT, f), 'utf8').replaceAll('http://www.w3.org/2000/svg', ''), /https?:/, f);
});
test('the calculator on the website and the app give the same price', () => {
  for (const [a, b, boxes] of [['10', '80', 6], ['10', '10', 40], ['20', '60', 90], ['01', '79', 200]]) {
    const app = inApp(cleanMove({ from: { area: a }, to: { area: b }, boxes })), at = (k) => [regions[k].lat, regions[k].lon], km = tripKm(at(a), at(b), pricing), web = estimate(app.volume, km, pricing);
    assert.deepEqual([km, web.low, web.high, web.own], [app.km, app.low, app.high, app.dedicated]);
  }
});
test('the website does not go online without an imprint', async () => {
  const { site } = await import('../site/config.mjs'), full = Object.entries(site.legal).every(([k, v]) => v || (k === 'eu_representative' && !site.hub));
  assert.equal(build('--publish').status, full ? 0 : 1);
});
const KNOWN = [['8.8.8.8', 'US'], ['141.84.44.56', 'DE'], ['139.141.103.49', 'KW'], ['2a01:468:1000:9::4', 'AT'], ['2001:4ca0:4f06:1:141:84:44:56', 'DE'], ['127.0.0.1', null], ['10.0.0.1', null], ['::1', null], ['0.0.0.0', null], ['255.255.255.255', null], ['nonsense', null], ['', null]];
test('an IP address gives the right country, and private ones give none', async () => {
  const { countryOf } = await import('../scripts/ip-country.mjs');
  for (const [ip, c] of KNOWN) assert.equal(countryOf(ip), c, ip);
});
const php = spawnSync('php', ['-v']).status === 0;
test('country.php gives the same answers', { skip: !php && 'PHP is not installed here' }, () => {
  for (const [ip, c] of KNOWN) assert.deepEqual(JSON.parse(spawnSync('php', [path.join(OUT, 'country.php')], { env: { ...process.env, REMOTE_ADDR: ip }, encoding: 'utf8' }).stdout), { country: c }, ip);
});
test('the country lookup keeps no address and asks nobody else', () => {
  const s = fs.readFileSync(path.join(OUT, 'country.php'), 'utf8');
  assert.doesNotMatch(s, /https?:|curl|error_log|file_put|fwrite|setcookie|session/);
  assert.ok(fs.existsSync(path.join(OUT, '.htaccess')) && fs.existsSync(path.join(OUT, 'ip/ipv4.bin')));
});
