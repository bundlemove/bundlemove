// What happens once a van is found, once the day is over, and when nothing was found in time.
import { aMove, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { run, one } from '../src/db.mjs';
import * as moves from '../src/moves.mjs';
import * as ops from '../src/operate.mjs';

const yes = { via: 'self', consent: { share: true, broker: true } };
const sentMove = async (o) => moves.send(moves.createMove(aMove(o)).id, yes);
const mover = () => ops.saveMover({ name: 'Beispiel Umzüge', area: '10115', email: 'mover@example.com' });
function offer(id, m) { const b = ops.createBundle([id]); ops.addQuote(b, { mover_id: m, euros: 300, day: soon(11) }); ops.chooseQuote(ops.bundle(b).quotes[0].id); return b; }
const offeredOn = (id, day) => { for (const t of ['briefs', 'moves']) run(`UPDATE ${t} SET offer=seal(?) WHERE id=?`, JSON.stringify({ ...JSON.parse(one(`SELECT offer FROM ${t} WHERE id=?`, id).offer), day }), id); };

test('a mover with a running offer cannot be removed, so accepting always works', async () => {
  const { id } = await sentMove(), m = mover(), b = offer(id, m);
  assert.throws(() => ops.removeMover(m), /mover_busy/);
  await moves.refresh(id); assert.equal((await moves.answer(id, true)).status, 'confirmed'); assert.throws(() => ops.removeMover(m), /mover_busy/);
  assert.equal(moves.getMove(id).handed, false); assert.equal(moves.handedOver(id).handed, true);
  // The owner finishes it, and the person's side hears of it by itself.
  ops.finish(b); await moves.refreshAll(); assert.equal(moves.getMove(id).status, 'done');
  ops.removeMover(m); assert.throws(() => moves.handedOver(id), /wrong_step/);
});
test('an offer whose day is over can only be declined', async () => {
  const { id } = await sentMove(); offer(id, mover()); await moves.refresh(id); offeredOn(id, soon(-2));
  await assert.rejects(moves.answer(id, true), /no_offer/); assert.equal((await moves.answer(id, false)).status, 'open');
});
test('a confirmed transport the service has forgotten is done, but not before its day', async () => {
  const { id } = await sentMove(), b = offer(id, mover()); await moves.refresh(id); await moves.answer(id, true);
  ops.eraseBundle(b); run('DELETE FROM briefs WHERE id=?', id);
  await assert.rejects(moves.refresh(id), /not_found/); assert.equal(moves.getMove(id).status, 'confirmed');
  run('UPDATE moves SET offer=seal(?) WHERE id=?', JSON.stringify({ ...moves.getMove(id).offer, day: soon(-40) }), id);
  assert.equal((await moves.refresh(id)).status, 'done');
});
test('a request whose days are over says so and can be sent again with new ones', async () => {
  const { id, move } = await sentMove(); assert.equal(moves.getMove(id).past, false);
  run('UPDATE moves SET data=seal(?) WHERE id=?', JSON.stringify({ ...move, date_from: soon(-6), date_to: soon(-3) }), id);
  assert.equal(moves.getMove(id).past, true);
  assert.deepEqual((await moves.reopen(id)).missing, ['date_past']);
});
