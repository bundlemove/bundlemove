// The search tool: keys stay hidden, the bill stays below the limit, a second run costs nothing. No network, a server on this computer answers.
import { rawDisk, tmp } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { EventEmitter } from 'node:events';
import { ROOT } from '../src/core.mjs';
import { askHidden } from '../scripts/seo/key.mjs';
import { loadKeys, saveKeys, SeoError, status } from '../scripts/seo/keys.mjs';
import { budget } from '../scripts/seo/api.mjs';
import { main, pick, readQuestions } from '../scripts/seo/run.mjs';
import { bytes, htmlToText, ownPages, passages, plain } from '../scripts/seo/text.mjs';

const JINA = 'jina_test_0123456789abcdef', LOGIN = 'owner@example.com', PASS = 'geheim-0815';
const env = { JINA_API_KEY: JINA, DATAFORSEO_LOGIN: LOGIN, DATAFORSEO_PASSWORD: PASS };
const secrets = [JINA, LOGIN, PASS, Buffer.from(`${LOGIN}:${PASS}`).toString('base64')];

/** A small website in the shape scripts/build-site.mjs writes. */
function website() {
  const dir = tmp(), page = (p, h, body, faq) => {
    fs.mkdirSync(path.join(dir, p), { recursive: true });
    const ld = faq ? `<script type="application/ld+json">${JSON.stringify({ '@graph': [{ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] })}</script>` : '';
    fs.writeFileSync(path.join(dir, p, 'index.html'), `<!doctype html><html lang="de"><head>${ld}</head><body><nav>Menü</nav><main id="main"><h1>${h}</h1>${body}</main></body></html>`);
  };
  page('ratgeber/beiladung', 'Beiladung', '<nav>Inhalt</nav><h2>Was kostet eine Beiladung?</h2><p>Eine Beiladung kostet je nach Volumen und Strecke etwa 150 bis 340 Euro &amp; mehr.</p><section class="in more"><h2>Weiterlesen</h2><p>Noch eine Seite über etwas ganz anderes, die hier nicht zählen soll.</p></section>', [['Was kostet Beiladung?', 'Beiladung kostet 150 bis 340 Euro.'], ['Volumen der Beiladung?', 'Volumen und Strecke zählen bei der Beiladung.'], ['Strecke Beiladung Euro?', 'Strecke Beiladung Euro.'], ['Euro Volumen?', 'Euro Volumen.']]);
  page('impressum', 'Impressum', '<p>Zora Zitrone, Geheimgasse 7, das darf nie verschickt werden, auch nicht aus Versehen.</p>');
  return dir;
}
/** Vectors that depend on the words of a text, so that similar texts are close. */
const vector = (t) => { const v = new Array(256).fill(0.001); for (const w of t.toLowerCase().match(/\p{L}+/gu) || []) { let h = 7; for (const c of w) h = (h * 31 + c.codePointAt(0)) % 256; v[h] += 1; } return v; };

const EVIL = 'Haftung beim Klaviertransport [klick](https://evil.example) <img src=x> `rm -rf`';
async function fake(change = {}) {
  const seen = [], tries = {};
  const server = http.createServer((req, res) => {
    let raw = ''; req.on('data', (d) => { raw += d; }); req.on('end', () => {
      const body = JSON.parse(raw || 'null'), route = req.url; tries[route] = (tries[route] || 0) + 1;
      seen.push({ route, body, raw, auth: req.headers.authorization, headers: req.headers });
      const send = (code, json, h = {}) => { res.writeHead(code, { 'content-type': 'application/json', ...h }); res.end(typeof json === 'string' ? json : JSON.stringify(json)); };
      const special = change[route]?.({ n: tries[route], body, send }); if (special) return;
      if (route.startsWith('/v3/serp')) {
        return send(200, { status_code: 20000, cost: 0.0063, tasks: [{ status_code: 20000, cost: 0.0063, result: [{ items: [
          { type: 'ai_overview', references: [{ url: 'https://cited.example/a?utm_source=x#top' }, { url: 'https://www.youtube.com/watch?v=1' }] },
          { type: 'organic', rank_group: 1, url: 'https://www.first.example/beiladung', title: 'Erste' }, { type: 'organic', rank_group: 2, url: 'https://blocked.example/', title: 'Zweite' }, { type: 'organic', rank_group: 3, url: 'http://bad url', title: 'x' },
          { type: 'people_also_ask', items: [{ title: 'Was kostet eine Beiladung?' }, { title: 'Wer bezahlt Trinkgeld für Möbelpacker?' }] }] }] }] });
      }
      if (route === '/v1/embeddings') return send(200, { usage: { total_tokens: 1000 }, data: body.input.map((t, index) => ({ index, embedding: vector(t) })) });
      if (route === '/v1/rerank') return send(200, { usage: { total_tokens: 2000 }, results: body.documents.map((d, index) => ({ index, relevance_score: d.includes('Ab 99 Euro') ? 0.9 : 0.4 })).reverse() });
      if (route === '/read/') {
        if (body.url.includes('blocked')) return send(200, { data: { title: 'Just a moment...', content: 'Performing security verification', httpStatus: 403, usage: { tokens: 50 } } });
        return send(200, { data: { title: 'Seite', httpStatus: 200, usage: { tokens: 800 }, content: `# Beiladung\n\n## Preise\n\nAb 99 Euro kostet eine Beiladung bei uns, FREMDERSATZ mit Volumen und Strecke in Euro.\n\n## ${EVIL}\n\nEine Beiladung mit Klavier kostet mehr, denn Klaviere sind schwer, empfindlich und brauchen vier Personen. ${'Noch ein Satz. '.repeat(15)}` } });
      }
      return send(404, {});
    });
  });
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  const base = `http://127.0.0.1:${server.address().port}`;
  return { seen, bases: { serp: base, jina: base, reader: `${base}/read`, search: `${base}/search` }, count: (r) => seen.filter((s) => s.route.startsWith(r)).length, stop: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }) };
}
const asks = (list) => { const f = path.join(tmp(), 'questions.json'); fs.writeFileSync(f, JSON.stringify(list)); return f; };
const ONE = [{ lang: 'de', question: 'was kostet eine beiladung', page: '/ratgeber/beiladung/', volume: 10 }];
/** Runs the command as a person would and keeps everything it prints. */
async function go(server, { args = ['--yes'], list = ONE, dir = tmp(), site = website(), e = env } = {}) {
  const lines = [], waits = [];
  const run = main(args, { env: e, site, dir, file: asks(list), bases: server.bases, sleep: async (ms) => { waits.push(ms); }, print: (l) => lines.push(l) });
  const out = await run.then((r) => ({ r }), (error) => ({ error }));
  return { ...out, dir, site, waits, printed: lines.join('\n'), report: out.r ? fs.readFileSync(out.r.target, 'utf8') : '' };
}

test('keys are stored encrypted outside the project, and the environment wins', () => {
  assert.deepEqual(loadKeys({}), {});
  saveKeys({ JINA_API_KEY: JINA, DATAFORSEO_LOGIN: LOGIN, DATAFORSEO_PASSWORD: PASS });
  const home = process.env.BUNDLEMOVE_HOME, disk = rawDisk(home);
  for (const s of secrets) assert.ok(!disk.includes(s), 'a key is readable on disk');
  assert.ok(disk.includes('JINA_API_KEY'), 'the check above looks in the right place');
  assert.deepEqual(loadKeys({}), env);
  assert.equal(loadKeys({ JINA_API_KEY: 'jina_other_key_123' }).JINA_API_KEY, 'jina_other_key_123');
  for (const s of secrets) assert.ok(!JSON.stringify(status({})).includes(s));
  saveKeys({ JINA_API_KEY: null, DATAFORSEO_LOGIN: null, DATAFORSEO_PASSWORD: null }); assert.deepEqual(loadKeys({}), {});
  process.env.BUNDLEMOVE_HOME = path.join(ROOT, 'data', 'x');
  try { assert.throws(() => saveKeys({ JINA_API_KEY: JINA }), /inside the project/); } finally { process.env.BUNDLEMOVE_HOME = home; }
  assert.ok(!fs.existsSync(path.join(ROOT, 'data', 'x')));
});
test('a key pasted several times counts once', () => {
  const k = `jina_${'a1B2'.repeat(15)}`;
  assert.equal(loadKeys({ JINA_API_KEY: k + k + k.slice(0, -2) + k }).JINA_API_KEY, k);
  assert.equal(loadKeys({ JINA_API_KEY: k }).JINA_API_KEY, k);
});
test('a key with a strange shape is refused without repeating it', () => {
  for (const f of [() => saveKeys({ JINA_API_KEY: 'jina_abc\ndef_secret' }), () => loadKeys({ JINA_API_KEY: 'jina_schlüssel_secret' })]) assert.throws(f, (e) => e instanceof SeoError && !e.message.includes('secret') && !e.message.includes('jina_'));
});
test('typing a key shows nothing', async () => {
  const input = Object.assign(new EventEmitter(), { setRawMode(v) { this.raw = v; }, setEncoding() {}, resume() {}, pause() {} }), shown = [];
  const wait = askHidden('Key: ', input, { write: (s) => shown.push(s) });
  assert.equal(input.raw, true); input.emit('data', `\x1b[200~${JINA}x\x1b[201~`); input.emit('data', '\x7f'); input.emit('data', '\r');
  assert.equal(await wait, JINA); assert.deepEqual(shown, ['Key: ', ` ${JINA.length} characters received`, '\n']); assert.equal(input.raw, false);
  const stop = askHidden('Key: ', input, { write() {} }); input.emit('data', '\x03'); await assert.rejects(stop, /Stopped/);
});
test('text: our pages without menus and legal pages, passages with their heading and a limit', () => {
  const [p, ...rest] = ownPages(website()); assert.equal(rest.length, 0); assert.equal(ownPages(website(), ['/nope/']).length, 1); assert.equal(p.page, '/ratgeber/beiladung/'); assert.equal(p.faq.length, 4);
  const all = p.passages.map((x) => x.text).join('\n'); assert.match(all, /340 Euro & mehr/); assert.doesNotMatch(all, /Inhalt|Weiterlesen|Menü/);
  assert.equal(p.passages[0].heading, 'Was kostet eine Beiladung?');
  const long = passages(`## A\n${'wort '.repeat(5000)}`, { limit: 5000 }); assert.ok(long.length > 2); assert.ok(long.every((x) => x.text.length < 1100)); assert.ok(long.reduce((n, x) => n + bytes(x.text), 0) <= 5000);
  assert.ok(passages('x'.repeat(3000)).length > 1, 'even one endless word is cut');
  assert.equal(htmlToText('<p>no main</p>'), ''); assert.doesNotMatch(plain(EVIL), /[[\]()<>`]|https/); assert.equal(plain('a\u202eb\nc'), 'a b c');
});
test('pages to compare with: cited first, one per website, no videos, no tracking', () => {
  const o = (rank, url) => ({ rank, url }), got = pick({ cited: ['https://a.example/x?utm_source=1&p=2#y', 'https://www.youtube.com/1', 'ftp://b.example/'], organic: [o(1, 'https://www.a.example/z'), o(2, 'https://c.example/f.pdf'), o(3, 'https://bundlemove.com/'), o(4, 'https://d.example/')] }, 4);
  assert.deepEqual(got.map((g) => g.url), ['https://a.example/x?p=2', 'https://d.example/']);
});
test('a run compares, reports, hides the keys and costs nothing the second time', async () => {
  const s = await fake();
  try {
    const a = await go(s); assert.ifError(a.error);
    assert.match(a.report, /\| was kostet eine beiladung \| de \| 0\.40 \| 0\.90 \| -0\.50 \| yes \|/);
    assert.match(a.report, /cited\.example\/a/); assert.match(a.report, /blocked\.example does not let robots read it/); assert.match(a.report, /Trinkgeld/); assert.match(a.report, /Klaviertransport/);
    assert.doesNotMatch(a.report, /FREMDERSATZ|evil\.example|<img|youtube\.com\/watch/, 'their sentences and links stay out');
    assert.doesNotMatch(a.report.split('no page of ours answers well')[1], /- Was kostet eine Beiladung\?/, 'an answered question is not named as open');
    const files = [a.report, a.printed, ...fs.readdirSync(path.join(a.dir, 'cache')).map((f) => fs.readFileSync(path.join(a.dir, 'cache', f), 'utf8'))].join('\n');
    for (const k of secrets) { assert.ok(!files.includes(k)); assert.ok(!s.seen.some((q) => q.route.includes(k) || q.raw.includes(k))); }
    assert.ok(!s.seen.some((q) => /Zitrone|Geheimgasse/.test(q.raw)), 'only public pages are sent');
    for (const q of s.seen) assert.equal(q.auth, q.route.startsWith('/v3') ? `Basic ${secrets[3]}` : `Bearer ${JINA}`);
    assert.deepEqual(s.seen.find((q) => q.route.startsWith('/v3')).body[0], { keyword: 'was kostet eine beiladung', location_code: 2276, language_code: 'de', device: 'desktop', load_async_ai_overview: true, people_also_ask_click_depth: 2 });
    const before = s.seen.length, tokens = 50 + 2 * 800 + 1000 * s.count('/v1/embeddings') + 2000;
    assert.ok(Math.abs(a.r.spent - (0.0063 + tokens * 0.05e-6)) < 1e-9, 'the bill adds up');
    const b = await go(s, { dir: a.dir, site: a.site }); assert.ifError(b.error); assert.equal(s.seen.length, before); assert.equal(b.r.spent, 0);
    assert.equal(b.report.split('\n').slice(3).join('\n'), a.report.split('\n').slice(3).join('\n'));
    const c = await go(s, { dir: a.dir, site: a.site, args: ['--yes', '--fresh'] }); assert.ifError(c.error); assert.equal(s.count('/v3'), 2);
  } finally { await s.stop(); }
});
test('the limit holds: nothing is called that could go above it', async () => {
  const s = await fake();
  try {
    const none = await go(s, { args: ['--yes', '--max-usd', '0.005'] }); assert.equal(s.seen.length, 0); assert.match(none.report, /limit of \$0\.0\d is reached/); assert.equal(none.r.spent, 0);
    const some = await go(s, { args: ['--yes', '--max-usd', '0.0085'] }); assert.equal(s.count('/v3'), 1); assert.ok(some.r.spent <= 0.0085); assert.match(some.report, /Stopped early/);
  } finally { await s.stop(); }
  const m = budget(1), end = m.hold(0.6); assert.throws(() => m.hold(0.6), /limit/); end(); assert.equal(m.spent, 0.6, 'an unknown price counts in full');
});
test('limits and faults: waits, tries again, skips a page, stops on a wrong key', async () => {
  const s = await fake({
    '/v1/rerank': ({ n, send }) => n === 1 && (send(429, {}, { 'retry-after': '7' }), true),
    '/v3/serp/google/organic/live/advanced': ({ n, send }) => n === 1 && (send(200, { status_code: 20000, cost: 0, tasks: [{ status_code: 40101, cost: 0 }] }), true),
    '/read/': ({ body, send }) => body.url.includes('first') && (send(409, { message: 'Token budget exceeded' }), true),
  });
  try { const a = await go(s); assert.ifError(a.error); assert.deepEqual(a.waits, [2000, 7000]); assert.match(a.report, /first\.example could not be read or is too long/); assert.match(a.report, /0\.90/); } finally { await s.stop(); }
  const bad = await fake({ '/v1/embeddings': ({ send }) => { send(401, { detail: `wrong key ${JINA}` }); return true; } });
  try { const a = await go(bad, { list: [...ONE, { ...ONE[0], question: 'zweite frage' }] }); assert.equal(bad.count('/v3'), 1, 'the second question is not started'); assert.match(a.report, /did not accept the key/); for (const k of secrets) assert.ok(!(a.report + a.printed).includes(k)); } finally { await bad.stop(); }
  const down = await fake({ '/v3/serp/google/organic/live/advanced': ({ send }) => { send(200, '<html>oops'); return true; } });
  try { const a = await go(down); assert.equal(down.count('/v3'), 4); assert.match(a.report, /did not answer after 4 attempts/); assert.equal(a.r.results[0].failed.includes('DataForSEO'), true); } finally { await down.stop(); }
});
test('without DataForSEO the results come from Jina Search', async () => {
  const s = await fake({ '/search/': ({ body, send }) => { assert.deepEqual(body, { q: ONE[0].question, gl: 'DE', hl: 'de' }); send(200, { data: [{ url: 'https://first.example/', title: 'Eins' }], meta: { usage: { tokens: 10000 } } }); return true; } });
  try { const a = await go(s, { e: { JINA_API_KEY: JINA } }); assert.ifError(a.error); assert.equal(s.count('/v3'), 0); assert.match(a.report, /not known/); assert.match(a.report, /first\.example/); } finally { await s.stop(); }
});
test('a dry run calls nothing and needs no key, and wrong options are explained', async () => {
  const s = await fake();
  try {
    const d = await go(s, { args: ['--dry-run'], e: {} }); assert.ifError(d.error); assert.equal(s.seen.length, 0); assert.match(d.printed, /Highest price: \$0\.\d\d/); assert.match(d.printed, /JINA_API_KEY: missing/);
    for (const args of [['--limit', '0'], ['--max-usd', 'x'], ['--lang', 'it'], ['--what']]) assert.match((await go(s, { args })).error.message, /npm run seo/);
    assert.match((await go(s, { e: {} })).error.message, /key is missing/); assert.equal(s.seen.length, 0);
  } finally { await s.stop(); }
});
test('every question in the list is well formed and names a page address', () => {
  const list = readQuestions(path.join(ROOT, 'scripts', 'seo', 'questions.json')); assert.deepEqual([...new Set(list.map((q) => q.lang))].sort(), ['ar', 'de', 'en', 'es', 'fr']);
  assert.throws(() => readQuestions(asks([{ lang: 'de', question: 'x', page: 'https://a.example' }])), /Entry 1/);
});
