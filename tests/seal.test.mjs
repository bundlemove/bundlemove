// What is stored is encrypted, and only this account on this computer can open it.
import { instance, aMove, onDisk, rawDisk, tmp, ROOT, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { seal, unseal } from '../src/seal.mjs';

test('sealing is reversible, never the same twice, and notices tampering', () => {
  const a = seal('Geheimgasse 7, München'), b = seal('Geheimgasse 7, München');
  assert.notEqual(a, b); assert.equal(unseal(a), 'Geheimgasse 7, München'); assert.equal(seal(null), null);
  const raw = Buffer.from(a.slice(5), 'base64'); raw[raw.length - 1] ^= 1;
  assert.throws(() => unseal(`enc1:${raw.toString('base64')}`), /no_key/);
});
test('nothing readable is left in the files, on either side', async () => {
  const [me, hub] = await Promise.all([instance(5491), instance(5492)]);
  const words = ['Zitrone', '01701234567', 'zora@', 'Geheimgasse', '10437', 'Berlin', 'München', 'sofa3', 'Wasserbett', 'Beispiel Umzüge', 'mover@example.com', 'Vorsicht'];
  const bytes = (w) => Buffer.from(w).toString('latin1');
  try {
    await hub.own(); hub.set({ accept_briefs: true }); me.set({ hub_url: hub.base });
    const m = await me.api('POST', '/moves', { move: aMove({ note: 'Wasserbett' }), private: { name: 'Zora Zitrone', phone: '01701234567', email: 'zora@example.com', from_street: 'Geheimgasse 7', from_plz: '10437' } });
    await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
    const mover = await hub.api('POST', '/movers', { name: 'Beispiel Umzüge', area: '10115', email: 'mover@example.com' }), b = await hub.api('POST', '/bundles', { ids: [m.id] });
    await hub.api('POST', `/bundles/${b.id}/ask`, { movers: [mover.id] });
    const q = await hub.api('POST', `/bundles/${b.id}/quotes`, { mover_id: mover.id, euros: 300, day: soon(11), note: 'Vorsicht' });
    await hub.api('POST', `/quotes/${q.quotes[0].id}/choose`, {}); assert.equal((await me.api('GET', `/moves/${m.id}?refresh=1`)).offer.mover, 'Beispiel Umzüge');
    for (const side of [me, hub]) { const raw = rawDisk(side.home); assert.ok(raw.includes(m.id)); for (const w of words) assert.ok(!raw.includes(bytes(w)), `${w} is readable on disk`); }
    // The same words are found once decrypted, so the check above looks in the right place.
    for (const w of ['Zitrone', 'Geheimgasse', 'Wasserbett']) assert.ok(onDisk(me.home).includes(w), w);
    for (const w of ['mover@example.com', 'Vorsicht']) assert.ok(onDisk(hub.home).includes(w), w);
    for (const w of ['Zitrone', 'Wasserbett']) assert.ok(!onDisk(hub.home).includes(w), `${w} reached the service`);
  } finally { await Promise.all([me.stop(), hub.stop()]); }
});
test('the key comes from the system, and data without its key stays closed', () => {
  const home = tmp(), env = { ...process.env, BUNDLEMOVE_HOME: home }; delete env.BUNDLEMOVE_KEY;
  const go = (code, e = env) => spawnSync(process.execPath, ['--input-type=module', '-e', code], { cwd: ROOT, env: e, encoding: 'utf8' });
  const write = "const v=await import('./src/vault.mjs');v.putPrivate('BM-AAAA-AAAA',{name:'Zora Zitrone'});", read = "const v=await import('./src/vault.mjs');console.log(v.readPrivate('BM-AAAA-AAAA').name);";
  assert.equal(go(write).status, 0); assert.equal(go(read).stdout.trim(), 'Zora Zitrone', 'a second process opens it');
  const file = path.join(home, 'key'), kept = fs.readFileSync(file, 'utf8');
  if (process.platform === 'win32') assert.match(kept, /^dpapi:/);
  assert.notEqual(go(read, { ...env, BUNDLEMOVE_KEY: 'ab'.repeat(32) }).status, 0, 'another key does not open it');
  fs.rmSync(file); assert.match(go(read).stderr, /no_key/); assert.match(go(write).stderr, /no_key/); assert.ok(!fs.existsSync(file), 'no new key over old data');
  const start = spawnSync(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'start', '--no-open'], { env: { ...env, PORT: 5493 }, encoding: 'utf8' });
  assert.equal(start.status, 1); assert.match(start.stderr, /Nothing was changed/);
  fs.writeFileSync(file, kept); assert.equal(go(read).stdout.trim(), 'Zora Zitrone');
});
test('by default nothing is stored next to the program', () => {
  const env = { ...process.env }; delete env.BUNDLEMOVE_HOME;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', "const c=await import('./src/core.mjs');console.log(c.home())"], { cwd: ROOT, env, encoding: 'utf8' });
  assert.ok(!path.resolve(r.stdout.trim()).startsWith(ROOT)); assert.match(r.stdout, /\.bundlemove/);
});
