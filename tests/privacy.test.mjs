// The promise: personal details stay on this computer. These tests fail if they don't.
import { ROOT, aMove, onDisk } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cleanMove, toBrief, readBrief } from '../src/move.mjs';
import { newMoveId } from '../src/core.mjs';
import { handle } from '../src/mcp.mjs';
import { closeDb } from '../src/db.mjs';
import { saveSettings } from '../src/settings.mjs';
import { closeVault } from '../src/vault.mjs';

const src = (f) => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8');
const CANARY = ['Zitronenfalter', 'zitro@example.com', '01701234567', 'Geheimgasse'];

test('only the dashboard server can read the vault', () => {
  for (const f of fs.readdirSync(path.join(ROOT, 'src'))) {
    if (['vault.mjs', 'server.mjs'].includes(f)) continue;
    const imports = src(f).match(/import[^;]+vault\.mjs[^;]*;?/g) || [];
    for (const i of imports) assert.match(i, /^import \{ putPrivate( as deposit)? \}/, `${f}: ${i}`);
    assert.ok(!src(f).includes('private.db') && !/import\(['"].*vault/.test(src(f)), f);
  }
});
test('a brief contains only the allowed fields', () => {
  const m = cleanMove({ ...aMove(), name: CANARY[0], email: CANARY[1], from: { area: '10437', floor: 1, street: CANARY[3], lat: 52.5 }, note: `Bitte ${CANARY[2]} anrufen, ${CANARY[1]}` });
  const b = toBrief(newMoveId(), m), s = JSON.stringify(b);
  for (const c of CANARY) assert.ok(!s.includes(c), c);
  // A mover needs the postal code and the town to name a price that holds. Nothing closer, and the person's note stays here.
  assert.equal(b.from.area, '10437'); assert.ok(!('note' in b) && !s.includes('Bitte') && !s.includes('52.5')); assert.deepEqual(Object.keys(b.from).sort(), ['area', 'building', 'carry_m', 'floor', 'lift', 'parking', 'region']);
  const t = toBrief(newMoveId(), { ...aMove(), from: { area: `15711 Königs Wusterhausen`, town: CANARY[3], floor: 1 } }); assert.deepEqual([t.from.area, t.from.region], ['15711', 'Königs Wusterhausen']); assert.match(t.from.town, /^DE\d+$/);
  assert.ok(!('town' in toBrief(newMoveId(), { ...aMove(), from: { area: '10437', town: CANARY[3] } }).from), 'only a town from the list gets through');
});
test('the hub refuses or strips what it must not have', () => {
  const good = toBrief(newMoveId(), cleanMove(aMove()));
  assert.deepEqual(readBrief(good), good);
  let out = ''; try { out = JSON.stringify(readBrief({ ...good, name: CANARY[0], note: CANARY[2], from: { ...good.from, street: CANARY[3] } })); } catch (e) { assert.equal(e.code, 'bad_brief'); }
  assert.ok(!out.includes(CANARY[0]) && !out.includes(CANARY[2]) && !out.includes(CANARY[3]));
  assert.throws(() => readBrief({ ...good, id: 'BM-1' }), /bad_brief/); assert.throws(() => readBrief(null), /bad_brief/);
});
test('what the agent hears goes to the vault and is not repeated back', () => {
  const r = handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'start_move', arguments: { said: `Mein Name ist Max ${CANARY[0]}, ${CANARY[1]}, ${CANARY[2]}. Ein Sofa aus der ${CANARY[3]} 5, 10437 Berlin nach München` } } });
  const text = r.result.content[0].text;
  for (const c of CANARY) assert.ok(!text.includes(c), `${c} came back to the agent`);
  closeDb(); closeVault();
  const open = onDisk(process.env.BUNDLEMOVE_HOME, ['private.db']);
  for (const c of CANARY) assert.ok(!open.includes(c), `${c} is outside the vault`);
  assert.ok(onDisk(process.env.BUNDLEMOVE_HOME).includes(CANARY[3]), 'the vault should have it');
});
test('the agent has no tool to send, accept or approve', () => {
  const names = handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' }).result.tools.map((t) => t.name);
  assert.deepEqual(names, ['start_move', 'update_move', 'show_moves', 'estimate_price', 'find_movers', 'add_mover', 'set_mailbox', 'note_yes', 'note_mover_check', 'note_haggled', 'mark_asked', 'note_reply', 'compare_offers', 'stop_everything', 'whats_next']);
  // The owner of a service gets three more. Two only look, and one notes what a mover answered.
  saveSettings({ operator: true }); const own = handle({ jsonrpc: '2.0', id: 1, method: 'tools/list' }).result.tools.map((t) => t.name); saveSettings({ operator: false }); assert.deepEqual(own, [...names, 'show_buckets', 'show_van_requests', 'note_van_reply']);
  assert.ok(!/import[^;]*\b(send|answer|chooseQuote|moveMessage|book)\b[^;]*from/.test(src('mcp.mjs')));
  assert.ok(!/asks\.(book|drop)\b|\bfetch\(|readPrivate/.test(src('mcp.mjs')), 'choosing a mover and sending stay out of here');
  assert.match(src('mcp.mjs'), /import \{ bundles, suggestions, replies, noteReply \} from '\.\/operate\.mjs'/, 'an agent can neither ask movers about a van nor choose a price');
  assert.match(src('mcp.mjs'), /import \{ vans, state as automatic \} from '\.\/bundler\.mjs'/, 'an agent sees the buckets but cannot switch automatic asking on or start it');
  for (const f of ['bundler.mjs', 'operate.mjs', 'check.mjs']) assert.ok(!/readPrivate|vault/.test(src(f)), f);
});
