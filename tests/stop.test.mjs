// The person's own off switch. It has to hold in the code: an agent that wants to go on must not be able to.
import { ROOT, aMove, instance, onDisk } from './setup.mjs';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMove, send } from '../src/moves.mjs';
import * as asks from '../src/asks.mjs';
import * as off from '../src/stop.mjs';
import { handle } from '../src/mcp.mjs';
import { saveSettings } from '../src/settings.mjs';
import { toBrief, toService, slim, readBrief } from '../src/move.mjs';
import { newMoveId } from '../src/core.mjs';

const call = async (name, args = {}) => (await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).result;
const consent = { share: true, broker: true };

test('no page opens the mail program by itself, and tests never do', () => {
  const js = fs.readFileSync(path.join(ROOT, 'web/app.js'), 'utf8'), guard = fs.readFileSync(path.join(ROOT, 'scripts/chrome.mjs'), 'utf8');
  assert.doesNotMatch(js, /location(\.href)?\s*=\s*[^=]*mail|location\.assign|window\.open/); assert.equal(js.match(/openMail\(/g).length, 2, 'only behind the button');
  assert.match(guard, /a\[href\^="mailto:"\]/); assert.match(guard, /preventDefault/);
});
test('one press ends the permission and every yes, and no agent can go on', async () => {
  const m = createMove(aMove()); saveSettings({ mailbox: 'gmail' }); asks.setMandate(true); asks.addOwn(m.id, { name: 'Example Movers', email: 'movers@example.com', side: 'from' });
  const [a] = asks.state(m.id).movers; await asks.markAsked(m.id, [a.id]); assert.ok(asks.agreed(m.id));
  const s = await off.stop(); assert.equal(s.sent, 1); assert.deepEqual(s.left, []);
  assert.equal(asks.mandate(), null); assert.equal(asks.agreed(m.id), null);
  for (const [name, args] of [['find_movers', { id: m.id }], ['note_yes', { id: m.id, words: 'yes', covers: 'all' }], ['mark_asked', { id: m.id, movers: [a.id] }], ['note_reply', { id: m.id, mover: a.id, answer: 'no_offer' }], ['note_haggled', { id: m.id, mover: a.id }], ['compare_offers', { id: m.id }]]) {
    const r = await call(name, args); assert.equal(r.isError, true, name); assert.match(r.content[0].text, /stopped everything/, name);
  }
  for (const go of [() => asks.setMandate(true), () => asks.agree(m.id), () => asks.haggled(m.id, a.id)]) assert.throws(go, /stopped/);
  await assert.rejects(asks.find(m.id, async () => []), /stopped/); await assert.rejects(send(m.id, { via: 'hub', consent }), /stopped/);
  // Writing a move down and looking at it stay possible, and so does noting an answer by hand.
  assert.ok(!(await call('show_moves')).isError); asks.note(m.id, a.id, { status: 'no' });
});
test('only the dashboard switches on again, and the old permission stays away', async () => {
  const tools = (await handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' })).result.tools; assert.ok(!tools.some((t) => /start_again|resume|switch_on/.test(t.name)));
  assert.equal(off.start(), null); assert.equal(off.state(), null); assert.equal(asks.mandate(), null); const m = createMove(aMove()); assert.equal(asks.agreed(m.id), null); assert.throws(() => asks.state('BM-0000-0000'));
  asks.setMandate(true); assert.ok(asks.agreed(m.id)); const r = await call('stop_everything'); assert.ok(!r.isError); assert.ok(off.state()); off.start();
});
test('what a service still has is withdrawn, and what it could not be told is tried again', async () => {
  const [me, hub] = await Promise.all([instance(5611), instance(5612)]);
  try {
    await hub.own(); hub.set({ accept_briefs: true }); me.set({ hub_url: hub.base });
    const post = async () => { const x = await me.api('POST', '/moves', { move: aMove({ items: [{ id: 'sofa3', qty: 1 }, { name: 'Erbstück Zitrone', w: 100, d: 50, h: 120, qty: 1 }] }), private: {} }); const r = await me.api('POST', `/moves/${x.id}/send`, { via: 'hub', consent }); assert.equal(r.status, 'open', r.error); return x.id; };
    const id = await post(), there = async () => JSON.stringify(await hub.api('GET', '/requests'));
    // The words for an own thing stay here; the thing itself and its size arrive.
    assert.ok(!onDisk(hub.home).includes('Zitrone'), 'the name of an own thing reached the service'); assert.ok(onDisk(hub.home).includes(id)); assert.ok(onDisk(me.home).includes('Zitrone'));
    let s = await me.api('PUT', '/stop', { on: true }); assert.deepEqual([s.left, (await me.api('GET', `/moves/${id}`)).status], [[], 'draft']); assert.ok(!(await there()).includes(id), 'still there');
    assert.equal((await me.api('POST', `/moves/${id}/send`, { via: 'hub', consent })).error, 'stopped'); await me.api('PUT', '/stop', { on: false });
    const late = await post(); await hub.stop(); s = await me.api('PUT', '/stop', { on: true }); assert.deepEqual([s.left, (await me.api('GET', `/moves/${late}`)).status], [[late], 'open']);
    const o = await me.api('GET', '/overview'); assert.deepEqual(o.stopped.left, [late]);
  } finally { await me.stop(); hub.stop(); }
});
test('a service keeps little: no free text, and nothing but route, days and volume once all have agreed', () => {
  const b = toBrief(newMoveId(), aMove({ items: [{ id: 'sofa3', qty: 1 }, { name: 'Bett von Zora', w: 100, d: 200, h: 50, qty: 2 }], services: [] })), w = toService(b), s = slim(b);
  assert.ok(!JSON.stringify(w).includes('Zora')); assert.equal(w.items.length, 2); assert.equal(w.volume_m3, b.volume_m3); assert.equal(w.items[1].qty, 2);
  assert.equal(readBrief({ ...w, items: w.items.map((i) => (i.id ? i : { ...i, name: 'own item' })) }).volume_m3, b.volume_m3, 'the volume arrives unchanged');
  assert.deepEqual([s.items.length, s.boxes, s.special.length, s.services.length, s.from.floor], [0, 0, 0, 0, null]); assert.deepEqual([s.id, s.from.area, s.to.area, s.date_from, s.volume_m3], [b.id, b.from.area, b.to.area, b.date_from, b.volume_m3]);
});
