// The owner's email about a new move: what it holds, when it goes out, and what happens if it cannot.
import { ROOT, instance, aMove, tmp, rawDisk, post } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { check, letter, send } from '../src/alert.mjs';
import { posted } from '../src/messages.mjs';

const body = (mail) => Buffer.from(mail.split('\r\n\r\n')[1], 'base64').toString();
/** Returns as soon as it is there. The limit is long because a busy test computer took 9 seconds for one email. */
const until = async (f, ms = 60_000) => { for (const end = Date.now() + ms; Date.now() < end;) { if (f()) return true; await new Promise((r) => { setTimeout(r, 50); }); } return false; };

test('the email says how many moves are new, and nothing about them', () => {
  for (const l of ['en', 'de', 'es', 'fr', 'ar']) for (const n of [1, 3]) { const m = posted(n, l), s = m.subject + m.body; assert.ok(!/undefined|NaN|null|\{/.test(s), `${l}: ${s}`); if (n > 1) assert.match(s, /3/); assert.doesNotMatch(s, /BM-|€|m³/); }
  assert.equal(posted(1, 'en').subject, 'One new move'); assert.equal(posted(2, 'en').subject, '2 new moves');
});
test('an address or subject cannot add lines of its own to the email', () => {
  for (const bad of [{ user: 'a@example.com\r\nBcc: x@example.com' }, { to: 'x' }, { host: 'mail.example.com/x' }, { pass: 'a\r\nb' }, { pass: '' }]) assert.throws(() => check({ user: 'owner@example.com', host: 'mail.example.com', pass: 'x', ...bad }), /bad_/);
  const box = check({ user: 'owner@example.com', host: 'mail.example.com', pass: 'x' }); assert.equal(box.port, 465); assert.equal(box.to, box.user);
  const s = letter(box, { subject: 'Neu\r\nBcc: x@example.com ü', body: 'a\n.\nb' }), head = s.split('\r\n\r\n')[0];
  assert.ok(!/^Bcc/m.test(head)); assert.ok(!/\r\n\.\r\n/.test(s)); for (const line of s.split('\r\n')) assert.ok(line.length <= 78 || /^(Message-ID|From|To)/.test(line), line);
});
test('a refused password is named without repeating it', async () => {
  const m = await post({ refuse: 'password' });
  try { await assert.rejects(send(check({ user: 'owner@example.com', host: `127.0.0.1:${m.port}`, pass: 'geheim-77' }), { subject: 'a', body: 'b' }), (e) => e.code === 'mail_password' && !String(e.stack).includes('geheim-77')); assert.equal(m.got.length, 0); } finally { m.stop(); }
});
test('a posted move reaches the owner once, and one that could not be sent is not lost', async () => {
  const m = await post(), [me, hub] = await Promise.all([instance(5501), instance(5502)]);
  const inHub = (code) => spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: ROOT, env: { ...process.env, BUNDLEMOVE_HOME: hub.home }, encoding: 'utf8' });
  const go = async () => { const x = await me.api('POST', '/moves', { move: aMove({ note: 'Wasserbett' }), private: { name: 'Zora Zitrone', from_street: 'Geheimgasse 7', from_plz: '10437' } }); const r = await me.api('POST', `/moves/${x.id}/send`, { via: 'hub', consent: { share: true, broker: true } }); assert.equal(r.status, 'open', `the request did not arrive: ${r.error}`); return x.id; };
  try {
    await hub.own(); hub.set({ accept_briefs: true }); me.set({ hub_url: hub.base });
    await go(); await new Promise((r) => { setTimeout(r, 900); }); assert.equal(m.say.length, 0, 'off until switched on');
    const on = inHub(`const a=await import('./src/alert.mjs');a.saveMailbox(a.check({user:'owner@example.com',host:'127.0.0.1:${m.port}',pass:'geheim-77'}))`); assert.equal(on.status, 0, on.stderr);
    assert.ok(!rawDisk(hub.home).includes('geheim-77') && !rawDisk(hub.home).includes('owner@example.com'), 'stored readable');
    const id = await go(); assert.ok(await until(() => m.got.length), 'no email');
    const text = body(m.got[0]); assert.match(m.got[0], /^Subject: One new move/m); for (const w of [id, 'Berlin', 'Munich', 'Zitrone', 'Geheimgasse', '10437', 'Wasserbett']) assert.ok(!text.includes(w), w);
    assert.ok(m.say.includes('RCPT TO:<owner@example.com>'));
    // The next one is refused first. It stays new and goes out with the following try, and only once.
    m.state.refuse = 'MAIL FROM'; await go(); const tell = "const a=await import('./src/alert.mjs');try{console.log(await a.tell())}catch(e){console.log(e.code)}";
    const run = () => new Promise((ok) => { let out = ''; const c = spawn(process.execPath, ['--input-type=module', '-e', tell], { cwd: ROOT, env: { ...process.env, BUNDLEMOVE_HOME: hub.home } }); c.stdout.on('data', (d) => { out += d; }); c.on('exit', () => ok(out.trim())); });
    assert.equal(await run(), 'mail_refused'); m.state.refuse = ''; assert.equal(await run(), '1'); assert.match(m.got.at(-1), /^Subject: One new move/m); assert.equal(await run(), '0'); assert.equal(m.got.length, 2);
  } finally { m.stop(); await Promise.all([me.stop(), hub.stop()]); }
});
test('the command shows an example and refuses to take a password it cannot hide', () => {
  const run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'alert', ...a], { env: { ...process.env, BUNDLEMOVE_HOME: tmp() }, encoding: 'utf8' });
  assert.match(run('--show').stdout, /One new move/); assert.match(run().stdout, /are off/);
  const r = run('owner@example.com', 'smtp.example.com'); assert.equal(r.status, 1); assert.match(r.stderr, /terminal/); assert.equal(run('--off').status, 0);
});
