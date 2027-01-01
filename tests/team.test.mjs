// The evaluator, the permission, and the agents that only read. Invented movers only.
import { aMove, soon, onDisk, ROOT } from './setup.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { all } from '../src/db.mjs';
import { saveSettings } from '../src/settings.mjs';
import { merge, verdict, rank, rating } from '../src/check.mjs';
import { putPrivate } from '../src/vault.mjs';
import * as asks from '../src/asks.mjs';
import * as moves from '../src/moves.mjs';
import { handle } from '../src/mcp.mjs';

const use = async (name, args = {}) => { const r = (await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).result; return r.isError ? { error: r.content[0].text } : JSON.parse(r.content[0].text); };
const REAL = { company: 'yes', licence: 'yes', insurance: 'yes', sources: ['https://example.com/impressum'] };

test('the program works out the verdict, from facts with a page behind them', () => {
  assert.equal(verdict(null), ''); assert.equal(verdict(merge(null, REAL)), 'ok'); assert.throws(() => merge(null, { company: 'yes' }), /need_source/); assert.throws(() => merge(null, { ...REAL, sources: ['http://example.com', 'javascript:alert(1)'] }), /need_source/);
  assert.equal(verdict(merge(null, { ...REAL, insurance: 'not_found' })), 'unclear'); assert.equal(verdict(merge(null, { ...REAL, licence: 'not_found' })), 'ok', 'small vans often need none'); assert.equal(verdict(merge(null, { ...REAL, licence: 'no' })), 'unclear');
  for (const f of ['broker', 'deposit', 'closed', 'no_company', 'name_differs', 'bad_reports']) assert.equal(verdict(merge(null, { ...REAL, flags: [f] })), 'warning', f);
  const p = merge(null, REAL); assert.equal(verdict(p, soon(200)), 'unclear', 'a check gets old'); assert.equal(verdict(merge(p, { stars: 2.4, reviews: 80, reviews_from: 'Demo' })), 'unclear'); assert.throws(() => merge(p, { stars: 7, reviews: 3, reviews_from: 'x' }), /bad_rating/); assert.throws(() => merge(p, { stars: 5 }), /bad_rating/);
  assert.ok(rating({ stars: 5, reviews: 2 }) < rating({ stars: 4.7, reviews: 300 }), 'two friends do not beat three hundred customers');
  assert.equal(merge(null, { verdict: 'ok', day: '2020-01-01', by: 'owner', ...REAL }).by, 'agent', 'nobody hands in a verdict');
});
test('the best offer is price and rating together, and never one with a warning', () => {
  const good = merge(null, { ...REAL, stars: 4.8, reviews: 200, reviews_from: 'x' }), poor = merge(null, { ...REAL, stars: 3.6, reviews: 200, reviews_from: 'x' }), scam = merge(null, { ...REAL, flags: ['deposit'] });
  assert.equal(rank([{ id: 1, cents: 60000, insured: 1, profile: poor }, { id: 2, cents: 63000, insured: 1, profile: good }])[0].id, 2, 'a little more for a much better one');
  assert.equal(rank([{ id: 1, cents: 60000, insured: 1, profile: poor }, { id: 2, cents: 90000, insured: 1, profile: good }])[0].id, 1, 'but not half as much again');
  const r = rank([{ id: 1, cents: 10000, insured: 1, profile: scam }, { id: 2, cents: 60000, insured: 0, profile: null }]); assert.equal(r[0].id, 2); assert.equal(r[1].points, 0);
});
test('an agent that reads mail is stopped before it can send any', async () => {
  const run1 = (tool) => new Promise((ok) => { const c = spawn(process.execPath, [path.join(ROOT, 'scripts/read-only.mjs')], { stdio: ['pipe', 'ignore', 'ignore'] }); c.on('exit', ok); c.stdin.end(tool === null ? 'x' : JSON.stringify({ tool_name: tool })); });
  for (const x of ['mcp__gmail__search_threads', 'mcp__gmail__get_message', 'mcp__mail__messages_text', 'mcp__mail__account_current', 'mcp__ms__outlookEmailSearch', 'mcp__bundlemove__note_van_reply']) assert.equal(await run1(x), 0, x);
  for (const x of ['mcp__gmail__send_message', 'mcp__gmail__reply', 'mcp__gmail__forward', 'mcp__gmail__create_draft', 'mcp__gmail__update_message_labels', 'mcp__mail__messages_move-bulk', 'mcp__mail__send_email', 'mcp__ms__sendMailAndRead', 'mcp__gmail__download_gmail_attachment', 'mcp__bank__pay', null]) assert.equal(await run1(x), 2, String(x));
  for (const a of ['mover-reader', 'van-reader']) assert.match(fs.readFileSync(path.join(ROOT, '.claude/agents', `${a}.md`), 'utf8'), /PreToolUse:[^]*scripts\/read-only\.mjs/);
});
test('the standing permission needs a mailbox and a clear yes, covers each new move, and ends when taken back', async () => {
  saveSettings({ operator: false, mailbox: '' }); const full = () => moves.createMove(aMove({ from: { area: '50667', floor: 1, lift: 'none' }, to: { area: '10437', floor: 1, lift: 'none' }, date_from: soon(20), date_to: soon(24) })).id, id = full(), n = () => asks.state(id).movers;
  assert.ok((await use('note_yes', { id, words: 'Ja', covers: 'all_my_moves' })).error); await use('set_mailbox', { kind: 'gmail' }); assert.match((await use('note_yes', { id, words: 'Vielleicht?', covers: 'all_my_moves' })).error, /yes/); assert.equal(asks.mandate(), null);
  const f = await use('find_movers', { id }); assert.match(JSON.stringify(f), /You allow Bundlemove and your assistant to ask movers for quotes in your name/); assert.match(f.none, /OpenStreetMap does not answer/, 'the request is still shown');
  await use('note_yes', { id, words: 'Ja, für alle', covers: 'all_my_moves' }); assert.ok(asks.mandate()); assert.equal(asks.agreed(id).left, 5); const next = full(); assert.equal(asks.agreed(next).left, 5, 'the next move too');
  for (let i = 1; i <= 7; i++) await use('add_mover', { id, name: `Test ${i}`, email: `t${i}@example.com` }); const ids = n().map((m) => m.id);
  await use('note_mover_check', { id, mover: ids[6], ...REAL, warnings: ['broker'] }); assert.match((await use('mark_asked', { id, movers: [ids[6]] })).error, /warning/); assert.ok(!(await use('find_movers', { id })).movers.some((m) => m.mover === ids[6]));
  assert.ok((await use('mark_asked', { id, movers: ids.slice(0, 6) })).error, 'not six'); await use('mark_asked', { id, movers: ids.slice(0, 5) }); assert.equal(asks.agreed(id).left, 0);
  // Somebody who declines makes room for another.
  await use('note_reply', { id, mover: ids[0], answer: 'no_offer' }); assert.equal(asks.agreed(id).left, 1);
  await use('note_yes', { id, words: 'Nein, nehmt das zurück', covers: 'none' }); assert.equal(asks.mandate(), null); assert.equal(asks.agreed(next), null);
});
test('no name, street or note of a person gets into a message, a log or a tool of the agent', async () => {
  const said = [], old = [console.error, console.log]; console.error = console.log = (...x) => said.push(x.join(' '));
  try {
    saveSettings({ operator: false, mailbox: 'gmail' }); const m = moves.createMove(aMove({ date_from: soon(20), date_to: soon(24), note: 'Wasserbett von Zora Zitrone, Geheimgasse 7' })); putPrivate(m.id, { name: 'Zora Zitrone', phone: '01701234567', email: 'zora@example.com', from_street: 'Geheimgasse 7', to_street: 'Stillweg 3' });
    await use('add_mover', { id: m.id, name: 'Test', email: 'test@example.com' }); await use('add_mover', { id: m.id, name: 'Noch offen', email: 'offen@example.com' }); await use('note_yes', { id: m.id, words: 'Ja' }); const mover = asks.state(m.id).movers.find((x) => x.name === 'Test').id; await use('note_mover_check', { id: m.id, mover, ...REAL });
    const seen = [await use('find_movers', { id: m.id }), await use('mark_asked', { id: m.id, movers: [mover] }), await use('note_reply', { id: m.id, mover, answer: 'price', price: 300, day: soon(21) }), await use('compare_offers', { id: m.id }), await use('whats_next'), asks.state(m.id, 'de').mails, all('SELECT * FROM events'), said], text = JSON.stringify(seen);
    assert.match(text, /10437/); for (const w of ['Zitrone', '01701234567', 'zora@', 'Geheimgasse', 'Stillweg', 'Wasserbett']) assert.ok(!text.includes(w), w);
    // For checking a company, nothing about the move goes along.
    const c = await use('find_movers', { id: m.id, only_movers: true }); assert.ok(c.movers.length && c.where_to_check.length); assert.doesNotMatch(JSON.stringify({ ...c, id: '' }), /BM-|10437|m³|sofa/i);
    assert.ok(onDisk(process.env.BUNDLEMOVE_HOME).includes('Geheimgasse'), 'the vault has it, so the search above looks for the right words');
  } finally { [console.error, console.log] = old; }
});
