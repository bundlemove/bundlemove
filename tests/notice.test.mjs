// The 14-day promise.
import { instance, aMove, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { notice } from '../src/notice.mjs';
import { seal, unseal } from '../src/seal.mjs';
import { handle } from '../src/mcp.mjs';

const sent = '2026-12-01T12:00:00.000Z', at = (today, o = {}) => notice({ status: 'open', date_from: '2027-01-30', sent, ...o }, today);
test('the notice comes exactly 14 days before the move, with a warning a week earlier', () => {
  assert.equal(at('2027-01-08').day, '2027-01-16');
  assert.deepEqual([at('2027-01-08'), at('2027-01-09'), at('2027-01-15'), at('2027-01-16')].map((n) => [n.soon, n.due]), [[false, false], [true, false], [true, false], [false, true]]);
});
test('a bundle without an offer is not enough; an offer is', () => {
  assert.equal(at('2027-01-16', { status: 'bundled' }).due, true);
  for (const status of ['offered', 'accepted', 'confirmed', 'done']) assert.equal(at('2027-01-20', { status }).due, false, status);
});
test('sent too late for 14 days: they hear the next day', () => {
  const o = { date_from: '2026-12-10' };
  assert.deepEqual([at('2026-12-01', o).short, at('2026-12-01', o).due, at('2026-12-02', o).due], [true, false, true]);
  assert.equal(at('2026-12-02', { date_from: '2026-12-02' }).due, true);
});
test('the organiser can say so sooner', () => assert.equal(at('2026-12-05', { early: 'x' }).due, true));

test('person and organiser both see it, and the organiser sees whether it arrived', async () => {
  const [me, hub] = await Promise.all([instance(5481), instance(5482)]);
  try {
    await hub.own(); hub.set({ accept_briefs: true }); me.set({ hub_url: hub.base });
    const send = async (o) => { const m = await me.api('POST', '/moves', { move: aMove(o) }); return me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } }); };
    const m = await send({ date_from: soon(30), date_to: soon(33) }), at = async () => (await hub.api('GET', '/requests')).requests.find((r) => r.id === m.id);
    assert.equal(m.notice.due, false); assert.equal((await me.api('POST', `/moves/${m.id}/keep`, {})).error, 'wrong_step');
    assert.equal((await at()).notice.due, false);
    await me.api('GET', `/moves/${m.id}?refresh=1`); assert.equal((await at()).notice.seen, null);

    await hub.api('POST', `/requests/${m.id}/tell`, {});
    assert.deepEqual([(await at()).notice.due, (await at()).notice.seen], [true, null]);
    assert.equal((await me.api('GET', `/moves/${m.id}?refresh=1`)).notice.due, true);
    assert.ok((await at()).notice.seen);
    assert.ok((await me.api('GET', '/overview')).needs.some((n) => n.kind === 'notfound'));
    await me.api('POST', `/moves/${m.id}/keep`, {});
    assert.ok(!(await me.api('GET', '/overview')).needs.some((n) => n.kind === 'notfound'));

    // Time passes: the request went out weeks ago and the move is now 12 days away. The hub is not asked.
    const old = await send({ date_from: soon(30), date_to: soon(33) }), f = new DatabaseSync(path.join(me.home, 'bundlemove.db'));
    const row = JSON.parse(unseal(f.prepare('SELECT data FROM moves WHERE id=?').get(old.id).data));
    f.prepare('UPDATE moves SET data=?, sent=? WHERE id=?').run(seal(JSON.stringify({ ...row, date_from: soon(12), date_to: soon(15) })), new Date(Date.now() - 30 * 864e5).toISOString(), old.id); f.close();
    assert.ok((await me.api('GET', '/overview')).needs.some((n) => n.kind === 'notfound' && n.id === old.id));

    const again = await me.api('POST', `/moves/${m.id}/reopen`, {});
    assert.equal(again.status, 'draft'); assert.equal(await at(), undefined, 'taken back at the hub');
    await me.api('PUT', `/moves/${m.id}`, { move: { ...again.move, date_from: soon(40), date_to: soon(50) } });
    const back = await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
    assert.deepEqual([back.status, back.notice.due, back.notice.acked, (await at()).date_from], ['open', false, false, soon(40)]);
  } finally { await Promise.all([me.stop(), hub.stop()]); }
});
test('data folders from the first version keep working', async () => {
  const { closeDb, open, all } = await import('../src/db.mjs');
  open().exec('DROP TABLE briefs; CREATE TABLE briefs (id TEXT PRIMARY KEY, source TEXT NOT NULL, status TEXT NOT NULL, key_hash TEXT, data TEXT NOT NULL, offer TEXT, created TEXT NOT NULL)');
  closeDb(); assert.deepEqual(all('SELECT notice_early,notice_seen FROM briefs'), []);
  assert.ok(handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'whats_next', arguments: {} } }).result.content);
});
