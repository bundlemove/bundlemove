// The service on a server of its own, and four computers around it: somebody on the website, somebody with the app,
// the owner at home, and somebody curious. Each has its own data folder; only HTTP goes between them.
import { instance, tmp, soon, aMove, onDisk, rawDisk, ROOT } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { unseal } from '../src/seal.mjs';
import { launch } from '../scripts/chrome.mjs';

const fine = (r) => assert.ok(!r.error, JSON.stringify(r));
const HOST = 'service.example.com';
const command = (home, ...a) => spawnSync(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), ...a], { env: { ...process.env, BUNDLEMOVE_HOME: home }, encoding: 'utf8', timeout: 30_000 });
async function service(port, home, env = {}) {
  const e = { ...process.env, PORT: port, BUNDLEMOVE_HOME: home, BUNDLEMOVE_HOST: HOST, BUNDLEMOVE_KEY_FILE: path.join(home, '..', `${path.basename(home)}.key`) }; delete e.BUNDLEMOVE_KEY; Object.assign(e, env);
  const child = spawn(process.execPath, [path.join(ROOT, 'bin/service.mjs')], { env: e, stdio: ['ignore', 'pipe', 'pipe'] }); let said = '';
  await new Promise((ok, bad) => { child.stdout.on('data', (d) => { if (String(d).includes('takes requests')) ok(); }); child.stderr.on('data', (d) => { said += d; }); child.on('exit', () => bad(new Error(said))); });
  return { base: `http://127.0.0.1:${port}`, key: e.BUNDLEMOVE_KEY_FILE, stop: () => new Promise((r) => { child.once('exit', r); child.kill(); }) };
}
const site = (dir, port) => new Promise((ok) => { const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' }; const s = http.createServer((q, r) => { let f = path.join(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith(path.sep)) f += 'index.html'; if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); }).listen(port, '127.0.0.1', () => ok(s)); });

test('the service starts with a key of its own, shows no dashboard and never makes a second key for old data', async () => {
  const home = tmp(), s = await service(5511, home);
  try {
    assert.match(fs.readFileSync(s.key, 'utf8'), /^[0-9a-f]{64}$/);
    for (const p of ['/', '/app.js', '/api/moves', '/api/overview', '/api/requests', '/hub/v1/owner/requests', '/hub/v1/owner/overview', '/hub/v1/requests']) assert.equal((await fetch(s.base + p)).status, 404, p);
    assert.equal((await fetch(`${s.base}/hub/v1/owner/requests`, { headers: { authorization: `Bearer ${'x'.repeat(43)}` } })).status, 404, 'without a hash nobody is the owner');
    // Any website may ask, the owner's part answers no website.
    const pre = await fetch(`${s.base}/hub/v1/briefs/BM-AAAA-AAAA`, { method: 'OPTIONS', headers: { origin: 'https://www.example.com', 'access-control-request-method': 'DELETE' } });
    assert.equal(pre.status, 204); assert.equal(pre.headers.get('access-control-allow-origin'), '*'); assert.match(pre.headers.get('access-control-allow-methods'), /DELETE/);
    assert.equal((await fetch(`${s.base}/hub/v1/owner/requests`, { method: 'OPTIONS' })).headers.get('access-control-allow-origin'), null);
  } finally { await s.stop(); }
  assert.ok(!fs.readdirSync(home).includes('dashboard-token'), 'no dashboard, no key to it');
  fs.rmSync(s.key); await assert.rejects(service(5511, home), /no key for it/); assert.ok(!fs.existsSync(s.key));
});

test('one address cannot fill the list', async () => {
  const s = await service(5512, tmp());
  try {
    const post = (ip) => fetch(`${s.base}/hub/v1/briefs`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: '{}' }).then((r) => r.status);
    const got = []; for (let i = 0; i < 21; i++) got.push(await post('203.0.113.5')); assert.deepEqual([got[19], got[20]], [400, 429]); assert.equal(await post('203.0.113.6'), 400, 'others go on');
  } finally { await s.stop(); }
});

const chrome = await launch().catch(() => null);
test('a stranger on the website and one with the app share a van the owner arranges from home', { skip: !chrome && 'no Chrome', timeout: 180_000 }, async () => {
  const home = tmp(), boss = await instance(5515), app = await instance(5516), out = path.join(tmp(), 'site'); let s, web;
  try {
    // The owner's computer makes the key and prints only its hash.
    const said = command(boss.home, 'owner', '--service=http://127.0.0.1:5513'), hash = /BUNDLEMOVE_OWNER=([0-9a-f]{64})/.exec(said.stdout)?.[1]; assert.ok(hash, said.stdout + said.stderr);
    assert.ok(!fs.readFileSync(path.join(boss.home, 'owner.json'), 'utf8').includes('key"'), 'the key is stored encrypted');
    s = await service(5513, home, { BUNDLEMOVE_OWNER: hash, BUNDLEMOVE_KEY: process.env.BUNDLEMOVE_KEY });
    const built = spawnSync(process.execPath, [path.join(ROOT, 'scripts/build-site.mjs')], { env: { ...process.env, OUT: out, HUB: s.base, SITE: 'http://127.0.0.1:5514/' }, encoding: 'utf8' }); assert.equal(built.status, 0, built.stderr);
    web = await site(out, 5514);

    // Somebody on the website, in German, without installing anything.
    const p = await chrome.page(); await p.size(1240, 900, 1);
    const set = (q, v) => p.run(`(()=>{const e=document.querySelector(${JSON.stringify(q)});if(e.type==='checkbox')e.checked=${JSON.stringify(v)};else e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`), click = (q) => p.run(`document.querySelector(${JSON.stringify(q)}).click()`);
    const town = async (k, n) => { await set(`#c-${k}`, n); await p.until(`document.querySelector('#c-${k}-list button')`); await click(`#c-${k}-list button`); };
    await p.goto('http://127.0.0.1:5514/de/umzugsrechner/'); await p.until("!document.querySelector('#rq-open').hidden");
    await town('from', 'Berlin'); await town('to', 'München'); await click('#rq-open'); await p.until("!document.querySelector('#rq').hidden");
    const error = "document.querySelector('#rq-err').textContent"; await click('#rq [type=submit]'); await p.until(`${error}.length`); assert.equal(await p.run('document.activeElement.name'), 'from_floor', 'the first gap has the focus');
    await set('#rq-from-floor', '3'); await set('#rq-from-lift', 'none'); await set('#rq-to-floor', '0'); await set('#rq-date_from', soon(20)); await set('#rq-date_to', soon(40));
    await click('#rq [type=submit]'); await p.until(`${error}.includes('14')`); await set('#rq-date_to', soon(24)); await click('#rq [type=submit]'); await p.until("document.activeElement.name==='share'");
    await set('[name=share]', true); await set('[name=broker]', true); await click('#rq [type=submit]');
    await p.until("document.querySelector('.rq-steps')"); const link = await p.run('location.href'), [, id, secret] = /\/de\/meine-anfrage\/#(BM-[\w-]{9})\.([\w-]{43})$/.exec(link);
    assert.match(await p.run("document.querySelector('#mine').innerText"), /Berlin nach München[\s\S]*3\. Stock/); assert.deepEqual(await p.run('[localStorage.length, document.cookie]'), [0, ''], 'nothing stays in the browser');
    assert.equal(await p.run('document.documentElement.dataset.tag||document.documentElement.innerHTML.includes("googletagmanager")'), false);

    // Somebody else with the app on another computer.
    app.set({ hub_url: s.base }); const m = await app.api('POST', '/moves', { move: aMove({ date_from: soon(21), date_to: soon(25) }), private: { name: 'Zora Zitrone', from_street: 'Geheimgasse 7' } });
    fine(await app.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } }));

    // The owner sees both from home. The other two see nothing of the kind.
    const got = await boss.api('GET', '/requests'); const seen = got.requests; assert.deepEqual(seen.map((r) => r.id).sort(), [id, m.id].sort()); assert.equal(seen.find((r) => r.id === id).boxes, 6);
    assert.equal((await app.api('GET', '/requests')).status, 403); assert.equal((await fetch(`${s.base}/hub/v1/owner/requests`, { headers: { authorization: `Bearer ${secret}` } })).status, 404);
    assert.ok((await boss.api('GET', '/overview')).needs.some((n) => n.kind === 'bundles')); assert.equal((await boss.api('GET', '/overview')).pool.open, 2);
    assert.ok(!onDisk(boss.home).includes(id), 'the requests stay on the server');

    // From the owner's dashboard: bundle, ask, enter the price, offer.
    const mover = await boss.api('POST', '/movers', { name: 'Beispiel Umzüge', area: '10115', email: 'mover@example.com' }), b = await boss.api('POST', '/bundles', { ids: [id, m.id] }); fine(b);
    const ask = await boss.api('POST', `/bundles/${b.id}/ask`, { movers: [mover.id] }); fine(ask);
    // The owner's agent, at home, notes the price on the server. Neither a customer nor a stranger can.
    assert.deepEqual((await boss.api('GET', '/replies')).vans, [], 'a draft has not been sent'); for (const x of (await boss.api('GET', '/messages')).list) for (const status of ['approved', 'sent']) fine(await boss.api('PUT', `/messages/${x.id}`, { status }));
    const agent = (name, args) => JSON.parse(spawnSync(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'mcp'], { env: { ...process.env, BUNDLEMOVE_HOME: boss.home }, encoding: 'utf8', input: `${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })}\n` }).stdout).result;
    const waits = JSON.parse(agent('show_van_requests', {}).content[0].text).vans[0]; assert.equal(waits.movers[0].email, 'mover@example.com'); const noted = agent('note_van_reply', { van: waits.van, mover: mover.id, answer: 'price', price: 660, day: soon(22), mail_date: soon(0) }); assert.ok(!noted.isError, noted.content[0].text);
    assert.match(agent('note_van_reply', { van: waits.van, mover: mover.id, answer: 'price', price: 660, day: soon(60), mail_date: soon(0) }).content[0].text, /one of the days/); assert.equal((await boss.api('GET', `/bundles/${b.id}`)).quotes[0].cents, 66000); assert.equal((await app.api('GET', '/replies')).status, 403); assert.equal((await fetch(`${s.base}/hub/v1/owner/replies`)).status, 404);
    const q = await boss.api('POST', `/bundles/${b.id}/quotes`, { mover_id: mover.id, euros: 640, day: soon(22), insured: true }); fine(q);
    const offer = await boss.api('POST', `/quotes/${q.quotes[0].id}/choose`); fine(offer);

    // Both say yes, one on the website, one in the app. Only then does the mover's address appear.
    await p.goto('about:blank'); await p.goto(link); await p.until("document.querySelector('.rq-price')"); const text = () => p.run("document.querySelector('#mine').innerText");
    assert.match(await text(), /Beispiel Umzüge/); assert.ok(!(await text()).includes('mover@example.com'));
    await p.run("[...document.querySelectorAll('.rq-card button')].find(b=>b.textContent==='Annehmen').click()"); await p.until("document.querySelector('[aria-current=step]').textContent.includes('angenommen')");
    fine(await app.api('GET', `/moves/${m.id}?refresh=1`)); fine(await app.api('POST', `/moves/${m.id}/answer`, { accept: true }));
    await p.goto('about:blank'); await p.goto(link); await p.until("document.querySelector('a[href^=\"mailto:mover@example.com\"]')");
    fine(await app.api('GET', `/moves/${m.id}?refresh=1`));

    // What the server holds: no names, nothing readable, and with the wrong secret nothing at all.
    for (const x of ['Zora', 'Geheimgasse']) assert.ok(!onDisk(home).includes(x), x); assert.ok(!rawDisk(home).includes('sofa3')); assert.ok(!rawDisk(home).includes(secret));
    assert.equal((await fetch(`${s.base}/hub/v1/briefs/${id}`, { headers: { authorization: `Bearer ${'y'.repeat(43)}` } })).status, 404);

    // A second request, deleted again on the page. A wrong link shows nothing.
    await p.goto('http://127.0.0.1:5514/moving-calculator/'); await p.until("!document.querySelector('#rq-open').hidden"); await set('#c-from-land', 'GB'); await p.until("document.querySelector('#c-to-land').value==='GB'"); await town('from', 'Leeds'); await town('to', 'London'); await click('#rq-open');
    for (const [k, v] of [['#rq-from-floor', '0'], ['#rq-to-floor', '0'], ['#rq-date_from', soon(30)], ['#rq-date_to', soon(31)], ['[name=share]', true], ['[name=broker]', true]]) await set(k, v);
    await click('#rq [type=submit]'); await p.until("document.querySelector('.rq-steps')"); assert.equal((await boss.api('GET', '/requests')).requests.length, 3);
    await p.run("[...document.querySelectorAll('.rq-card button')].find(b=>b.textContent==='Delete request').click()"); await p.until("document.querySelector('#mine').innerText.includes('is deleted')"); assert.equal((await boss.api('GET', '/requests')).requests.length, 2);
    await p.goto('about:blank'); await p.goto(`http://127.0.0.1:5514/my-request/#${id}.${'z'.repeat(43)}`); await p.until("document.querySelector('#mine .note')"); assert.ok(!(await text()).includes('Berlin'));
    assert.deepEqual(p.errors.filter((e) => !/404/.test(e)), []);

    // The email about new moves is set up from the owner's computer too. Without a mailbox that works, nothing is stored.
    const owner = JSON.parse(unseal(fs.readFileSync(path.join(boss.home, 'owner.json'), 'utf8'))), far = (method, body) => fetch(`${s.base}/hub/v1/owner/alert`, { method, headers: { authorization: `Bearer ${owner.key}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
    assert.notEqual((await far('PUT', { to: 'boss@example.com', user: 'boss@example.com', host: '127.0.0.1', port: 1, pass: 'x', lang: 'en' })).status, 200); assert.deepEqual(await (await far('GET')).json(), { to: '' }); assert.equal(command(boss.home, 'alert').status, 0);

    // The service stops: the owner still sees their own page, and the website says so instead of hanging.
    await s.stop(); s = null; assert.deepEqual((await boss.api('GET', '/overview')).needs.map((n) => n.kind), ['service_down']);
    await p.goto('about:blank'); await p.goto(link); await p.until("document.querySelector('#mine').innerText.includes('nicht erreichbar')");
  } finally { await Promise.all([boss.stop(), app.stop(), s?.stop()]); web?.close(); }
});
test.after(() => chrome?.close());
