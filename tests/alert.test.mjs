// The owner's email about a new move: what it holds, when it goes out, and what happens if it cannot.
import { ROOT, instance, aMove, tmp, rawDisk } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { check, example, letter, send } from '../src/alert.mjs';
import { posted } from '../src/messages.mjs';
import { toBrief } from '../src/move.mjs';
import { newMoveId } from '../src/core.mjs';

/** A small mail server on this computer. `refuse` names the command it says no to. */
async function post({ refuse = '' } = {}) {
  const got = [], say = [], state = { refuse };
  const server = net.createServer((s) => {
    let data = false, text = '', login = 0; s.setEncoding('utf8'); s.on('error', () => {}); s.write('220 here\r\n');
    s.on('data', (d) => {
      text += d;
      if (data) { if (text.endsWith('\r\n.\r\n')) { got.push(text.slice(0, -5)); text = ''; data = false; s.write('250 ok\r\n'); } return; }
      if (!text.endsWith('\r\n')) return;
      const line = text.trim(); text = ''; say.push(line);
      if (state.refuse && (line.startsWith(state.refuse) || (state.refuse === 'password' && login === 2))) return void s.write('535 no\r\n');
      if (login === 1) { login = 2; return void s.write('334 more\r\n'); }
      if (login === 2) { login = 0; return void s.write('235 in\r\n'); }
      if (line === 'AUTH LOGIN') { login = 1; return void s.write('334 user\r\n'); }
      if (line === 'DATA') { data = true; return void s.write('354 go\r\n'); }
      s.write(line.startsWith('EHLO') ? '250-here\r\n250 AUTH LOGIN\r\n' : '250 ok\r\n'); if (line === 'QUIT') s.end();
    });
  });
  await new Promise((r) => { server.listen(0, '127.0.0.1', r); });
  return { got, say, state, port: server.address().port, stop: () => server.close() };
}
const body = (mail) => Buffer.from(mail.split('\r\n\r\n')[1], 'base64').toString();
/** Returns as soon as it is there. The limit is long because a busy test computer took 9 seconds for one email. */
const until = async (f, ms = 60_000) => { for (const end = Date.now() + ms; Date.now() < end;) { if (f()) return true; await new Promise((r) => { setTimeout(r, 50); }); } return false; };

test('the email shows the listing in every language, without the note and without gaps', () => {
  const b = { ...toBrief(newMoveId(), aMove({ note: 'Wasserbett' })), sent: new Date().toISOString() };
  const us = { ...toBrief(newMoveId(), aMove({ from: { area: 'US5128581', floor: 1, lift: 'none' }, to: { area: 'US4930956', floor: 1, lift: 'none' } })), sent: new Date().toISOString() };
  for (const l of ['en', 'de', 'es', 'fr', 'ar']) for (const list of [[b], [b, us], [example()]]) {
    const m = posted(list, l), s = m.subject + m.body;
    for (const x of list) assert.ok(m.body.includes(x.id)); assert.ok(!/undefined|NaN|null|\{|ليس رقم/.test(s), `${l}: ${s}`); assert.ok(!s.includes('Wasserbett') && !s.includes('10437'), l);
  }
  assert.match(posted([b], 'en').subject, /^New move: Berlin to Munich, /); assert.equal(posted([b, us], 'en').subject, '2 new moves');
  assert.match(posted([us], 'en').body, /cu ft/); assert.match(posted([b], 'en').body, /Guide price: €\d+ to €\d+/);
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
    const before = await go(); await new Promise((r) => { setTimeout(r, 900); }); assert.equal(m.say.length, 0, 'off until switched on');
    const on = inHub(`const a=await import('./src/alert.mjs');a.saveMailbox(a.check({user:'owner@example.com',host:'127.0.0.1:${m.port}',pass:'geheim-77'}))`); assert.equal(on.status, 0, on.stderr);
    assert.ok(!rawDisk(hub.home).includes('geheim-77') && !rawDisk(hub.home).includes('owner@example.com'), 'stored readable');
    const id = await go(); assert.ok(await until(() => m.got.length), 'no email');
    const text = body(m.got[0]); assert.ok(text.includes(id) && !text.includes(before)); for (const w of ['Zitrone', 'Geheimgasse', '10437', 'Wasserbett']) assert.ok(!text.includes(w), w);
    assert.ok(m.say.includes('RCPT TO:<owner@example.com>'));
    // The next one is refused first. It stays new and goes out with the following try, and only once.
    m.state.refuse = 'MAIL FROM'; const late = await go(), tell = "const a=await import('./src/alert.mjs');try{console.log(await a.tell())}catch(e){console.log(e.code)}";
    const run = () => new Promise((ok) => { let out = ''; const c = spawn(process.execPath, ['--input-type=module', '-e', tell], { cwd: ROOT, env: { ...process.env, BUNDLEMOVE_HOME: hub.home } }); c.stdout.on('data', (d) => { out += d; }); c.on('exit', () => ok(out.trim())); });
    assert.equal(await run(), 'mail_refused'); m.state.refuse = ''; assert.equal(await run(), '1'); assert.ok(body(m.got.at(-1)).includes(late)); assert.equal(await run(), '0'); assert.equal(m.got.length, 2);
  } finally { m.stop(); await Promise.all([me.stop(), hub.stop()]); }
});
test('the command shows an example and refuses to take a password it cannot hide', () => {
  const run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'alert', ...a], { env: { ...process.env, BUNDLEMOVE_HOME: tmp() }, encoding: 'utf8' });
  assert.match(run('--show').stdout, /New move: Berlin to Munich/); assert.match(run().stdout, /are off/);
  const r = run('owner@example.com', 'smtp.example.com'); assert.equal(r.status, 1); assert.match(r.stderr, /terminal/); assert.equal(run('--off').status, 0);
});
