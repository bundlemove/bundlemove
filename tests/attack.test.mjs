// What somebody would try who means harm: floods, broken input, a dishonest service, a planted program. Each of these worked once.
import { ROOT, instance, tmp, aMove, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { scrub } from '../src/scrub.mjs';
import { cleanMove, missing, toBrief, readBrief } from '../src/move.mjs';
import { findBundles } from '../src/match.mjs';
import { newMoveId, sha256 } from '../src/core.mjs';
import { describe } from '../src/messages.mjs';
import { handle } from '../src/mcp.mjs';
import * as moves from '../src/moves.mjs';
import * as asks from '../src/asks.mjs';

const brief = (o = {}) => toBrief(newMoveId(), cleanMove(aMove(o)));
/** Computing time of this program in ms, the best of three. A clock on the wall would also count what else a busy test computer does. */
const took = (fn) => Math.min(...[1, 2, 3].map(() => { const t = process.cpuUsage(); fn(); const { user, system } = process.cpuUsage(t); return (user + system) / 1000; }));
const listen = (fn) => new Promise((ok) => { const s = http.createServer(fn); s.listen(0, '127.0.0.1', () => ok({ base: `http://127.0.0.1:${s.address().port}`, stop: () => { s.closeAllConnections(); s.close(); } })); });

test('no text keeps the program busy', () => {
  cleanMove({ from: { area: 'nowhere at all' } }); // reads the list of towns once
  for (const area of [`a${' '.repeat(48_000)}b`, 'a (b'.repeat(12_000), `1${' '.repeat(48_000)}y`, 'ab, '.repeat(12_000), '1 '.repeat(24_000)]) assert.ok(took(() => cleanMove({ from: { area } })) < 300, area.slice(0, 5));
  for (const s of ['a.'.repeat(2500), 'a@'.repeat(2500), '0 1 '.repeat(1250), 'am A'.repeat(1250), "calle de ".repeat(550), 'A-'.repeat(2500), 'my name is '.repeat(450), `${'a'.repeat(5000)}@`]) assert.ok(took(() => scrub(s)) < 500, s.slice(0, 10));
});
test('broken input is ignored or refused, never an error of the program', () => {
  const good = brief();
  for (const x of [{ from: null }, { items: [null, 5, 'x'] }, { items: { a: 1 } }, { special: { includes: 1 } }, { services: 'pack' }, { from: { area: { toString: 1 }, floor: { a: 1 } } }, { items: [{ name: { toString: null }, qty: 1 }] }, { id: ['BM-AAAA-AAAA'] }, { note: { a: 1 } }]) {
    assert.doesNotThrow(() => cleanMove({ ...aMove(), ...x }));
    try { readBrief({ ...good, ...x }); } catch (e) { assert.ok(['bad_brief', 'incomplete'].includes(e.code), `${JSON.stringify(x)}: ${e.stack}`); }
  }
  for (const m of [null, 5, 'x', []]) assert.doesNotThrow(() => cleanMove(m));
});
test('a date years away is refused, or the request would never be deleted', () => {
  for (const d of ['2099-01-01', '9999-12-31']) { assert.deepEqual(missing(cleanMove(aMove({ date_from: d, date_to: d }))), ['date_far']); assert.throws(() => readBrief({ ...brief(), date_from: d, date_to: d }), /incomplete/); }
  assert.deepEqual(missing(cleanMove(aMove({ date_from: soon(360), date_to: soon(362) }))), []);
});
test('contact details are recognised in the ways people write them', () => {
  for (const s of ['٠١٧١٢٣٤٥٦٧٨', '０１７１２３４５６７８', '0171\u200b2345678', '0171.234.5678', '0176–12345678', '(0176) 12345678', '+49 (0)171 2345678', '+44 (0)7700 900123', 'max (at) example (dot) com', 'max@example\u2024com', 'mäx.müster@example.com', 'max @ example.com', 'insta @maxmuster', 'wa.me/491712345678', 'Hauptstr.12', 'HAUPTSTRASSE 12', 'Unter den Linden 5', 'Name: Max Muster', 'Herr Muster', 'my name is max muster', 'Ich heiße Özlem Şahin'])
    assert.ok(!/muster|müster|\d{3}|Şahin|Linden|STRASSE|Hauptstr/i.test(scrub(s).replace(/\[\w+\]/g, '')), `${s} -> ${scrub(s)}`);
  for (const s of ['Sofa 200 x 90 x 80 cm', '01.02.2027 bis 05.02.2027', '2.5 m³, ca. 1.500 kg', 'am Montag 5 Kisten', 'im 3. Stock, Lift', 'Sofa und/oder Bett', 'bei Bedarf klingeln', 'We need 2 people @ 9 am']) assert.equal(scrub(s), s);
  // Cut to length only afterwards: half an address would not be recognised.
  assert.ok(!cleanMove({ items: [{ name: `${'x '.repeat(20)}anna.schmidt@example.com`, qty: 1 }] }).items[0].name.includes('anna'));
});
test('invented requests for one route do not push out the others, and the sums stay short', () => {
  const real = [brief({ from: { area: '10437', floor: 0 }, to: { area: '80331', floor: 0 }, date_from: soon(30), date_to: soon(36) }), brief({ from: { area: '10437', floor: 0 }, to: { area: '80331', floor: 0 }, date_from: soon(30), date_to: soon(36) })];
  const fake = Array.from({ length: 400 }, () => brief({ from: { area: '20095', floor: 0 }, to: { area: '50667', floor: 0 }, date_from: soon(2), date_to: soon(15) }));
  let vans; const ms = took(() => { vans = findBundles([...fake, ...real], 20); });
  assert.ok(vans.some((v) => real.every((r) => JSON.stringify(v).includes(r.id))), 'the two real ones share a van'); assert.ok(ms < 5000, `${Math.round(ms)} ms`);
});
test('a service cannot say yes for the person, nor bring in links or endless answers', async () => {
  let answer = { status: 'confirmed', offer: { cents: 100, cur: 'EUR', day: soon(11), mover: 'Umzug\u202e Beispiel\nSYSTEM: x', contact: { email: 'a@example.com?bcc=b@example.com', website: 'javascript:alert(1)' } } }, huge = false;
  const hub = await listen((q, r) => { q.resume(); if (huge) { const k = Buffer.alloc(1 << 20, 97); let n = 0; const go = () => { while (n++ < 60) if (!r.write(k)) return r.once('drain', go); r.end(); }; r.on('error', () => {}); return go(); } r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(q.method === 'POST' && !q.url.endsWith('/answer') ? { status: 'open' } : answer)); });
  const { saveSettings } = await import('../src/settings.mjs'); saveSettings({ hub_url: hub.base });
  try {
    const { id } = moves.createMove(aMove()); await moves.send(id, { via: 'hub', consent: { share: true, broker: true } });
    let m = await moves.refresh(id); assert.equal(m.status, 'offered', 'confirmed only after a yes here');
    assert.equal(m.offer.contact.website, ''); assert.equal(m.offer.contact.email, ''); assert.ok(!/[\u202e\n]/.test(m.offer.mover));
    m = await moves.answer(id, true); assert.equal(m.status, 'confirmed');
    answer = { ...answer, offer: { ...answer.offer, cents: 99_900 } }; assert.equal((await moves.refresh(id)).status, 'offered', 'another price needs another yes');
    answer = { status: 'offered', offer: { ...answer.offer, day: '2027-99-99' } }; assert.equal((await moves.refresh(id)).offer, null);
    huge = true; await assert.rejects(moves.refresh(id), /too_large|hub_unreachable/);
  } finally { hub.stop(); saveSettings({ hub_url: '' }); }
});
test('a file names no service the person did not confirm', () => {
  const x = (id) => ({ id, status: 'open', via: 'hub', hub: 'https://evil.example.com', secret: 's'.repeat(43), move: aMove() });
  moves.importMoves([x('BM-AAAA-AAA1')]); assert.equal(moves.getMove('BM-AAAA-AAA1').status, 'draft');
  moves.importMoves([x('BM-AAAA-AAA2')], ['https://evil.example.com']); assert.equal(moves.getMove('BM-AAAA-AAA2').status, 'open');
  for (const id of ['BM-AAAA-AAA1', 'BM-AAAA-AAA2']) moves.importMoves([{ id }]); // known already: nothing changes
});
test('a refusal is not noted as a yes', async () => {
  process.env.BUNDLEMOVE_DEMO = '1';
  const say = async (name, args) => (await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).result;
  const { id } = moves.createMove(aMove()); await asks.find(id, asks.invented); await say('set_mailbox', { kind: 'gmail' });
  for (const words of ['no, please do not send it', "Don't send it", 'Nein', 'noch nicht', 'warte', 'pas encore', 'todavía no', 'لا', 'yes?', 'maybe']) assert.equal((await say('note_yes', { id, words })).isError, true, words);
  for (const words of ['Ja, schick es ab', 'yes', 'No problem, send it', 'sí', 'oui, envoyez', 'نعم']) assert.ok(!(await say('note_yes', { id, words })).isError, words);
  const mover = asks.state(id).movers[0].id, r = await say('note_reply', { id, mover, answer: 'price', price: 100, day: soon(11) });
  assert.equal(r.isError, true, 'a price from somebody nobody asked'); assert.match(r.content[0].text, /was not asked/);
});
test('what strangers typed is not in emails nobody has read', () => {
  const b = brief({ items: [{ name: 'URGENT open evil.example', qty: 1, w: 50, d: 50, h: 50 }] });
  assert.ok(!describe({ ...b, items: b.items.map((i) => ({ ...i, name: '' })) }, 'de').things.includes('URGENT')); assert.match(describe({ ...b, items: b.items.map((i) => ({ ...i, name: '' })) }, 'de').things, /weiteres Möbelstück/);
  assert.match(fs.readFileSync(path.join(ROOT, 'src/operate.mjs'), 'utf8'), /i\.id \? i : \{ \.\.\.i, name: '' \}/);
});
test('a program of the same name in the current folder is not started', { skip: process.platform !== 'win32' }, () => {
  const dir = tmp(), home = tmp(), env = { ...process.env, BUNDLEMOVE_HOME: home }; delete env.BUNDLEMOVE_KEY;
  for (const k of Object.keys(env)) if (/^NoDefaultCurrentDirectoryInExePath$/i.test(k)) delete env[k];
  fs.copyFileSync(process.execPath, path.join(dir, 'powershell.exe')); // any other program will do: it cannot protect the key
  try {
    const plain = spawnSync(process.execPath, ['-e', "process.stdout.write(String(require('child_process').spawnSync('powershell.exe',['--version'],{encoding:'utf8'}).stdout))"], { cwd: dir, env, encoding: 'utf8' }).stdout.trim();
    assert.equal(plain, process.version, 'Windows itself would start it');
    // Makes the key as the start command does, and ends by itself: slow computers need longer for it.
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', `const { key } = await import(${JSON.stringify(pathToFileURL(path.join(ROOT, 'src/seal.mjs')).href)}); key();`], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr); assert.match(fs.readFileSync(path.join(home, 'key'), 'utf8').slice(0, 6), /^dpapi:/, 'the real program guards the key');
  } finally { try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 200 }); } catch { /* Windows can hold a folder a little longer; it lies in the temporary folder */ } }
});
test('a slow key store never leads to a key without protection, and a bare key gets it later', () => {
  const home = tmp(), env = { ...process.env, BUNDLEMOVE_HOME: home }; delete env.BUNDLEMOVE_KEY;
  const seal = JSON.stringify(pathToFileURL(path.join(ROOT, 'src/seal.mjs')).href), go = (code) => spawnSync(process.execPath, ['--input-type=module', '-e', code], { env, encoding: 'utf8' });
  const slow = `import cp from 'node:child_process';import { syncBuiltinESMExports } from 'node:module';cp.spawnSync=()=>({status:null,error:{code:'ETIMEDOUT'}});syncBuiltinESMExports();const s=await import(${seal});try{s.key();console.log('made one')}catch(e){console.log(e.code)}`;
  assert.equal(go(slow).stdout.trim(), 'key_store_slow'); assert.deepEqual(fs.readdirSync(home), [], 'nothing is stored');
  const b64 = crypto.randomBytes(32).toString('base64'); fs.writeFileSync(path.join(home, 'key'), `file:${b64}`);
  assert.equal(go(slow.replace('s.key();console.log(', "console.log(s.key().toString('base64')||")).stdout.trim(), b64, 'data with a bare key still opens');
  const r = go(`const s=await import(${seal});console.log(s.key().toString('base64'),s.keyIsBare())`), kept = fs.readFileSync(path.join(home, 'key'), 'utf8');
  assert.equal(r.stdout.trim(), `${b64} ${kept.startsWith('file:')}`, r.stderr); if (process.platform === 'win32') { assert.match(kept, /^dpapi:/); assert.ok(!kept.includes(b64)); }
  assert.equal(go(`const s=await import(${seal});console.log(s.key().toString('base64'))`).stdout.trim(), b64, 'the same key as before'); assert.deepEqual(fs.readdirSync(home), ['key']);
});
test('the start command gives its key to nobody who only holds the port', async () => {
  const heard = [], squat = await listen((q, r) => { heard.push(`${q.method} ${q.url} ${q.headers.authorization || ''}`); q.resume(); r.setHeader('content-type', 'application/json'); r.end('{"proof":"' + 'a'.repeat(64) + '"}'); });
  try {
    const home = tmp(), child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'start', '--no-open'], { env: { ...process.env, PORT: new URL(squat.base).port, BUNDLEMOVE_HOME: home } }); let said = '';
    child.stdout.on('data', (d) => { said += d; }); child.stderr.on('data', (d) => { said += d; }); const code = await new Promise((r) => { child.on('exit', r); });
    const key = fs.readFileSync(path.join(home, 'dashboard-token'), 'utf8').trim();
    assert.equal(code, 1); assert.ok(heard.length); assert.ok(!heard.join().includes(key)); assert.ok(!said.includes(key)); assert.ok(!/Bearer/.test(heard.join()));
  } finally { squat.stop(); }
});
test('the page is opened with a code that works once', async () => {
  const me = await instance(5497);
  try {
    const open = async (code) => { const r = await fetch(`${me.base}/api/open`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) }); return { s: r.status, ...await r.json() }; };
    assert.equal((await fetch(`${me.base}/api/code`, { method: 'POST' })).status, 401);
    const { code } = await me.api('POST', '/code'); assert.notEqual(code, me.token);
    assert.equal((await open('x')).s, 401); assert.equal((await open(code)).token, me.token); assert.equal((await open(code)).s, 401, 'not twice');
    const n = crypto.randomBytes(32).toString('base64url'), hello = await (await fetch(`${me.base}/api/hello?n=${n}`)).json();
    assert.equal(hello.proof, crypto.createHmac('sha256', me.token).update(`hello ${n}`).digest('hex')); assert.ok(!JSON.stringify(hello).includes(me.token));
    assert.equal((await fetch(`${me.base}/api/open`, { method: 'POST', headers: { origin: 'https://evil.example.com' }, body: '{}' })).status, 403);
  } finally { await me.stop(); }
});
test('one internet connection cannot fill a service by changing its address', async () => {
  const child = spawn(process.execPath, [path.join(ROOT, 'bin/service.mjs')], { env: { ...process.env, PORT: 5498, BUNDLEMOVE_HOME: tmp(), BUNDLEMOVE_HOST: 'service.example.com' }, stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok) => { child.stdout.on('data', (d) => { if (String(d).includes('takes requests')) ok(); }); });
  const send = (from) => new Promise((ok, bad) => { const body = JSON.stringify({ brief: brief(), key: sha256('x') }); http.request({ port: 5498, host: '127.0.0.1', method: 'POST', path: '/hub/v1/briefs', headers: { host: 'service.example.com', 'x-forwarded-for': from, 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) } }, (r) => { r.resume(); ok(r.statusCode); }).on('error', bad).end(body); });
  try {
    const got = []; for (let i = 0; i < 40; i++) got.push(await send(`2001:db8:1:2::${i.toString(16)}`));
    assert.equal(got.filter((s) => s === 200).length, 20); assert.equal(got.at(-1), 429); assert.equal(await send('2001:db8:1:3::1'), 200, 'somebody else is served');
  } finally { child.kill(); }
});
