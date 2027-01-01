// Asking movers through the person's own agent: the tools find, write and note. Nothing here sends anything.
import { ROOT, tmp, aMove, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { spawn } from 'node:child_process';
import { handle, TOOLS } from '../src/mcp.mjs';
import { FLAGS } from '../src/check.mjs';
import * as moves from '../src/moves.mjs';
import * as asks from '../src/asks.mjs';
import { exportEvents } from '../src/moves.mjs';
import { putPrivate } from '../src/vault.mjs';
import { askBack, answerTo, ownRequest } from '../src/messages.mjs';

process.env.BUNDLEMOVE_DEMO = '1'; // invented movers, no internet
const raw = async (name, args) => (await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).result;
const call = async (name, args) => { const r = await raw(name, args); assert.ok(!r.isError, r.content[0].text); return JSON.parse(r.content[0].text); };
const fails = async (name, args, why) => { const r = await raw(name, args); assert.equal(r.isError, true, name); assert.match(r.content[0].text, why); };

/** The person's mailbox is connected, and they said yes to the message. */
const yes = async (id) => { await call('set_mailbox', { kind: 'gmail' }); await call('note_yes', { id, words: 'Ja, schick es ab' }); };

test('no address leaves before there is a mailbox and a yes, and the yes covers one message and five movers', async () => {
  const m = moves.createMove(aMove()), n = { id: m.id }; await asks.find(m.id, asks.invented); const ids = asks.state(m.id).movers.map((x) => x.id), hidden = (s) => { assert.equal(s.movers, undefined); assert.equal(s.how_to_ask, undefined); assert.ok(!/example\.com|Beispiel|000000/.test(JSON.stringify(s))); };
  let s = await call('find_movers', n); hidden(s); assert.equal(s.messages, undefined); assert.match(s.connect_first[0], /Connect your mailbox first\. .*Settings, Connectors/);
  await fails('note_yes', { ...n, words: 'ja' }, /Connect your mailbox/); await fails('mark_asked', { ...n, movers: [ids[0]] }, /Connect your mailbox/); await fails('set_mailbox', { kind: 'someone@example.com' }, /bad_request/); assert.match((await call('show_moves', {})).moves[0].next, /mailbox has to be connected/);
  assert.equal((await call('set_mailbox', { kind: 'gmail' })).mailbox, 'gmail');
  s = await call('find_movers', n); hidden(s); assert.ok(s.messages.de.subject.includes(m.id)); assert.match(s.ask_for_a_yes[0], /We send this to up to 5 movers near you/); assert.equal(Object.values(s.movers_nearby).reduce((a, b) => a + b), 6);
  await fails('note_yes', { ...n, words: ' ' }, /Missing: words/); await fails('mark_asked', { ...n, movers: [ids[0]] }, /no yes from the person/); assert.equal(asks.waiting(m.id), 0);
  assert.equal((await call('note_yes', { ...n, words: 'Ja' })).may_still_ask, 5); s = await call('find_movers', n); assert.equal(s.movers.length, 6); assert.ok(s.movers[0].email); assert.equal(s.agreed.may_still_ask, 5);
  await fails('mark_asked', { ...n, movers: ids }, /up to 5 movers/); assert.equal(asks.waiting(m.id), 0, 'nothing is half noted');
  assert.deepEqual([(await call('mark_asked', { ...n, movers: ids.slice(0, 3) })).may_still_ask, (await call('mark_asked', { ...n, movers: ids.slice(0, 5) })).may_still_ask], [2, 0]); await fails('mark_asked', { ...n, movers: [ids[5]] }, /up to 5 movers/);
  // The move changes: the old yes is void, and those who know the old version are marked.
  await call('update_move', { ...n, changes: { boxes: 30 } }); s = await call('find_movers', n); assert.ok(s.ask_for_a_yes); assert.equal(s.movers.length, 5); assert.ok(s.movers.every((x) => /older version/.test(x.knows))); await fails('mark_asked', { ...n, movers: [ids[0]] }, /no yes/);
  await yes(m.id); assert.equal((await call('mark_asked', { ...n, movers: ids.slice(0, 2) })).may_still_ask, 3); s = await call('find_movers', n); assert.equal(s.movers.filter((x) => x.knows).length, 3);
  await call('set_mailbox', { kind: 'none' }); s = await call('find_movers', n); assert.ok(s.connect_first && s.movers.every((x) => x.status === 'asked'), 'who was asked stays readable');
  assert.deepEqual(asks.recipients().map((x) => x.move_id), Array(5).fill(m.id)); const kept = asks.saved(m.id); assert.equal(kept.filter((x) => x.yes).length, 5); await moves.remove(m.id);
});
test('from a complete move to noted prices, and the choice stays with the person', async () => {
  const m = moves.createMove(aMove()); putPrivate(m.id, { name: 'Zora Zitrone', phone: '01701234567', from_street: 'Geheimgasse 7' });
  assert.match((await call('show_moves', {})).moves[0].next, /find_movers/); await yes(m.id); assert.match((await call('show_moves', {})).moves[0].next, /has agreed/);
  const s = await call('find_movers', { id: m.id }); assert.equal(s.movers.length, 6);
  assert.deepEqual([...new Set(s.movers.map((x) => x.ask_by))].sort(), ['email', 'phone']); assert.ok(s.messages.de.subject.includes(m.id)); assert.match(s.how_to_ask[0], /send nothing/); assert.match(s.how_to_ask[1], /has said yes/);
  for (const w of ['Zitrone', '01701234567', 'Geheimgasse']) assert.ok(!JSON.stringify(s).includes(w), w);
  assert.equal((await call('find_movers', { id: m.id })).added, undefined, 'the second look only reads the list'); assert.equal((await call('find_movers', { id: m.id, search_again: true })).added, 0);
  const [a, b] = s.movers; const sent = await call('mark_asked', { id: m.id, movers: [a.mover, b.mover] }); assert.equal(sent.sent_to, 2); assert.ok(!JSON.stringify(sent).includes(a.name)); assert.ok(sent.next[0].includes(m.id));
  assert.match((await call('whats_next', {})).moves[0].next, /Sent to 2 movers, 0 have answered/); assert.ok((await call('find_movers', { id: m.id })).how_to_read_answers);
  let r = await call('note_reply', { id: m.id, mover: a.mover, answer: 'price', price: 280, day: soon(11), insured: true }); assert.equal(r.no_answer_yet, 1);
  r = await call('note_reply', { id: m.id, mover: b.mover, answer: 'price', price: 245.5, day: soon(12) }); assert.deepEqual(r.prices.map((x) => [x.price, x.currency, x.insured]), [[245.5, 'EUR', 'not mentioned'], [280, 'EUR', true]]);
  assert.match((await call('show_moves', {})).moves[0].next, /Only the person chooses/); assert.equal(moves.getMove(m.id).status, 'draft', 'a noted price accepts nothing');
  assert.ok(exportEvents().some((e) => e.actor === 'agent' && e.kind === 'own_asked'), 'the log says that it was the agent');
  asks.book(m.id, a.mover); await fails('mark_asked', { id: m.id, movers: [b.mover] }, /already been chosen/);
});
test('a mover with only a website is asked there, and mistakes are explained', async () => {
  const m = moves.createMove(aMove()), n = { id: m.id }; await yes(m.id);
  const s = await call('add_mover', { ...n, name: 'Muster Umzüge', website: 'www.example.com/kontakt' }); assert.deepEqual([s.movers[0].ask_by, s.movers[0].website], ['website', 'https://www.example.com/kontakt']); const how = (await call('find_movers', n)).how_to_ask.join(' '); assert.match(how, /contact form/); assert.match(how, /captcha/);
  const mover = s.movers[0].mover;
  await fails('add_mover', { ...n, name: 'Nur Name' }, /email address, a website or a phone/); await fails('add_mover', { ...n, name: 'X', email: 'kaputt' }, /not an email/);
  await fails('note_reply', { ...n, mover, answer: 'price', price: 200 }, /named no day/); await fails('note_reply', { ...n, mover, answer: 'price', price: 200, day: '2020-01-01' }, /not in the past/); await fails('note_reply', { ...n, mover, answer: 'maybe' }, /bad_request/);
  await fails('mark_asked', { ...n, movers: [] }, /Missing: movers/); await fails('mark_asked', { ...n, movers: [999999] }, /no mover with that number/); await fails('note_reply', { ...n, answer: 'no_offer' }, /Missing: mover/);
  await fails('find_movers', { id: moves.createMove({}).id }, /not complete/);
  assert.deepEqual((await call('note_reply', { ...n, mover, answer: 'no_offer' })).prices, []);
});
test('nobody hears that there are no movers before anybody has looked', async () => {
  const m = moves.createMove(aMove()); await call('set_mailbox', { kind: 'none' }); const s = await call('find_movers', { id: m.id }); assert.ok(s.connect_first); assert.equal(s.none, undefined); await moves.remove(m.id);
});
test('the agent is told to search Google or Bing for ten different movers, with the town only', async () => {
  const m = moves.createMove(aMove()), n = { id: m.id }, was = process.env.BUNDLEMOVE_DEMO; await yes(m.id);
  try {
    process.env.BUNDLEMOVE_DEMO = '1'; assert.equal((await call('add_mover', { ...n, name: 'Erste', website: 'https://erste.example.com' })).movers.length, 1); assert.equal((await call('find_movers', n)).how_to_search, undefined, 'the demo sends nobody to real companies');
    process.env.BUNDLEMOVE_DEMO = ''; const how = (await call('find_movers', n)).how_to_search.join(' '); assert.match(how, /google\.com\/search.*bing\.com\/search/); assert.match(how, /at least 10 different/); assert.match(how, /Berlin/); assert.match(how, /Munich/); assert.match(how, /1 added so far/);
    // Found under another name, but with the same page: one company.
    const s = await call('add_mover', { ...n, name: 'Erste Umzüge GmbH', website: 'http://www.erste.example.com/', email: 'post@erste.example.com' }); assert.ok(s.already_listed); assert.equal(s.companies_listed, 1); assert.equal(s.movers[0].email, 'post@erste.example.com'); assert.deepEqual(Object.keys(s).sort(), ['already_listed', 'companies_listed', 'id', 'movers'], 'the instructions are not repeated for every company');
    for (let i = 2; i <= 14; i++) await call('add_mover', { ...n, name: `Firma ${i}`, website: `https://firma${i}.example.com` }); const all = await call('find_movers', n); assert.equal(all.movers.length, 14, 'whoever was found by hand is always listed'); assert.equal(all.how_to_search, undefined);
  } finally { process.env.BUNDLEMOVE_DEMO = was; }
});
test('a looked up address completes the entry, and one more company can be at the other end', async () => {
  const m = moves.createMove(aMove()), n = { id: m.id }; await yes(m.id);
  const first = await call('add_mover', { ...n, name: 'Muster Umzüge', website: 'https://www.example.com' }), again = await call('add_mover', { ...n, name: 'muster umzüge', email: 'post@example.com', website: 'https://www.example.com/kontakt' });
  assert.deepEqual(again.movers.map((x) => [x.mover, x.ask_by, x.email, x.website]), [[first.movers[0].mover, 'email', 'post@example.com', 'https://www.example.com']]);
  assert.equal((await call('add_mover', { ...n, name: 'Muster Umzüge', email: 'zweites@example.com' })).companies_listed, 2, 'another address is another office');
  assert.ok((await call('add_mover', { ...n, name: 'Drüben', phone: '030 000', near: 'to' })).movers.some((x) => x.name === 'Drüben' && x.near === 'Munich'));
  await call('mark_asked', { ...n, movers: [again.movers[0].mover] }); assert.equal((await call('add_mover', { ...n, name: 'Muster Umzüge', email: 'post@example.com', phone: '040 000' })).movers[0].phone, undefined, 'an asked company stays as it was');
});
test('offers stand side by side, and only those that can be compared', async () => {
  const m = moves.createMove(aMove()), n = { id: m.id }; await yes(m.id); assert.match((await call('compare_offers', n)).none, /No mover has named a price/);
  const ids = (await call('find_movers', n)).movers.map((x) => x.mover), say = (i, price, day, insured) => call('note_reply', { ...n, mover: ids[i], answer: 'price', price, day, insured }), low = 180; await call('mark_asked', { ...n, movers: ids.slice(0, 5) });
  await say(0, low + 60, soon(11), true); let c = await call('compare_offers', n); assert.deepEqual([c.offers.length, c.offers[0].more_than_cheapest, c.no_answer_yet, c.drafts[0].names_lower_offer], [1, 0, 4, false]); assert.match(c.drafts[0].text, /Spielraum/);
  await say(1, low + 20.5, soon(12), true); await say(2, low, soon(13)); await say(3, low - 1, soon(20), true); await call('note_reply', { ...n, mover: ids[4], answer: 'no_offer' }); c = await call('compare_offers', n);
  assert.deepEqual(c.offers.map((x) => [x.mover, x.price, x.more_than_cheapest, x.insured]), [[ids[2], low, 0, 'not mentioned'], [ids[1], low + 20.5, 20.5, true], [ids[0], low + 60, 60, true]]);
  assert.deepEqual([c.cheapest, c.earliest, c.says_insured, c.cheapest_insured, c.no_answer_yet, c.declined], [[ids[2]], [ids[0]], [ids[1], ids[0]], [ids[1]], 0, 1]); assert.equal(c.offers[2].more_in_percent, Math.round((60 / low) * 100)); assert.deepEqual([c.offers[0].open.length, c.offers[1].open.length], [1, 0]);
  assert.deepEqual(c.not_comparable.map((x) => [x.mover, x.why]), [[ids[3], 'on a day the person did not ask for']], 'the lowest price of all is on the wrong day');
  const d = Object.fromEntries(c.drafts.map((x) => [x.mover, x])), all = c.drafts.map((x) => x.subject + x.text).join(' ');
  assert.equal(d[ids[0]].names_lower_offer, low + 20.5, 'an insured offer is held against an insured one'); assert.equal(d[ids[1]].names_lower_offer, false); assert.equal(d[ids[2]].names_lower_offer, false); assert.match(d[ids[2]].text, /versichert ist/); assert.doesNotMatch(d[ids[0]].text, /versichert ist/); assert.match(d[ids[3]].text, /an einem dieser Tage/); assert.doesNotMatch(d[ids[3]].text, /günstigeres|Spielraum/);
  for (const x of c.drafts) { assert.ok(x.subject.startsWith('Re: ') && x.subject.includes(m.id)); assert.match(x.text, /noch keine Zusage/); } for (const x of (await call('find_movers', n)).movers) assert.ok(!all.includes(x.name) && !(x.email && JSON.stringify(c).includes(x.email)), 'no text says who else was asked, and no address is handed out');
  assert.match(c.next.join(' '), /DEMO.*does not cover this.*once is not asked again/s); assert.match((await call('show_moves', {})).moves.find((x) => x.id === m.id).next, /compare_offers/); assert.equal(asks.state(m.id).movers.filter((x) => x.status === 'quoted').length, 4, 'comparing changes nothing');
  // One that looks like a mistake stands apart: it is not the cheapest, is no argument against the others, and is asked what it includes.
  await say(2, 60, soon(13), true); c = await call('compare_offers', n); assert.match(c.not_comparable.find((x) => x.mover === ids[2]).why, /far below the other offers/); assert.deepEqual([c.cheapest, c.offers.length], [[ids[1]], 2]); assert.equal(c.drafts.find((x) => x.mover === ids[1]).names_lower_offer, false); assert.match(c.drafts.find((x) => x.mover === ids[2]).text, /ganzen Transport/);
  // If all prices are close together, none is odd, however low they are. With two there is nothing to judge by.
  await say(1, 70, soon(12)); await say(0, 80, soon(11)); c = await call('compare_offers', n); assert.deepEqual([c.offers.length, c.cheapest, c.estimate], [3, [ids[2]], undefined]);
  await say(0, 500, soon(20)); c = await call('compare_offers', n); assert.deepEqual([c.offers.length, c.cheapest], [2, [ids[2]]]); await say(0, 80, soon(11));
  // The move changes: every price was for something else.
  await call('update_move', { ...n, changes: { boxes: 40 } }); c = await call('compare_offers', n); assert.deepEqual([c.offers.length, c.not_comparable.length, c.drafts.length, c.cheapest], [0, 4, 0, undefined]); assert.match(c.not_comparable[0].why, /older version/);
  await fails('compare_offers', { id: 'BM-0000-0000' }, /No move with that id/); await fails('compare_offers', { id: moves.createMove({}).id }, /not complete/);
});
test('the address for answers stands in the request, and nowhere an agent can read it', () => {
  const m = moves.createMove(aMove());
  for (const l of ['de', 'en', 'es', 'fr', 'ar']) {
    const plain = ownRequest(m.brief, l), got = answerTo(plain, 'jana@example.com', l), parts = got.body.split('\n\n'); assert.equal(answerTo(plain, '', l), plain);
    assert.equal(got.subject, plain.subject); assert.match(parts.at(-2), /: jana@example\.com$/); assert.equal(parts.at(-1), plain.body.split('\n\n').at(-1), 'the greeting stays last');
  }
  assert.ok(!JSON.stringify(asks.state(m.id)).includes('@example.com'));
});
test('the answer to a mover reads well in every language and names no company', () => {
  const m = moves.createMove(aMove()), one = moves.createMove(aMove({ date_to: soon(10) })), o = { cents: 28000, cur: 'EUR', day: soon(11) };
  for (const l of ['de', 'en', 'es', 'fr', 'ar']) {
    const a = askBack(m.brief, { ...o, lower: 24550 }, l), b = askBack(m.brief, { ...o, insured: true }, l), c = askBack(one.brief, { ...o, off: true, insured: true }, l), d = askBack(m.brief, { ...o, odd: true, insured: true }, l);
    for (const x of [a, b, c, d]) { assert.ok(x.subject.includes(x === c ? one.id : m.id)); assert.doesNotMatch(x.subject + x.body, /undefined|null|NaN|[—]/); assert.match(x.body, /280/); assert.equal(x.body.split('\n\n').length, 5); }
    assert.match(a.body, /245[.,]50/); assert.doesNotMatch(b.body, /245/); assert.ok(a.body.length > b.body.length); assert.equal(new Set([a, b, c, d].map((x) => x.body)).size, 4);
  }
});
test('the agents for Claude Code know only tools that exist, and nobody has more than the job needs', () => {
  const dir = path.join(ROOT, '.claude/agents'), files = fs.readdirSync(dir), fields = fs.readFileSync(path.join(ROOT, 'src/mcp.mjs'), 'utf8'); assert.ok(files.includes('mover-finder.md'));
  for (const f of files) {
    const s = fs.readFileSync(path.join(dir, f), 'utf8'), head = /^---\n([\s\S]+?)\n---\n/.exec(s.replaceAll('\r', ''))[1], get = (k) => new RegExp(`^${k}: (.+)$`, 'm').exec(head)?.[1];
    assert.equal(get('name'), f.replace('.md', '')); assert.ok(get('description').length > 60); assert.doesNotMatch(s, /[–—]/);
    for (const t of `${get('tools') || ''}, ${get('disallowedTools') || ''}`.split(', ')) if (t.startsWith('mcp__bundlemove__')) assert.ok(TOOLS.some((x) => t === `mcp__bundlemove__${x.name}`), t);
    for (const [, t] of s.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)) assert.ok(TOOLS.some((x) => x.name === t) || fields.includes(`${t}:`) || FLAGS.includes(t), t);
  }
  // The sender needs the mail tool of whoever uses it, so it is told what it does not get.
  const held = /^disallowedTools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-sender.md'), 'utf8'))[1].split(', '); for (const t of ['Bash', 'PowerShell', 'Write', 'Agent', 'mcp__bundlemove__note_yes', 'mcp__bundlemove__set_mailbox', 'mcp__bundlemove__note_reply', 'mcp__bundlemove__add_mover']) assert.ok(held.includes(t), t);
  // So does the reader. It meets the mails of strangers, so it can neither browse nor note who was asked or agreed.
  const kept = /^disallowedTools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-reader.md'), 'utf8'))[1].split(', '); for (const t of ['Bash', 'PowerShell', 'Write', 'WebFetch', 'Agent', 'mcp__claude-in-chrome__*', 'mcp__bundlemove__mark_asked', 'mcp__bundlemove__note_yes', 'mcp__bundlemove__add_mover']) assert.ok(kept.includes(t), t);
  // The van reader sees nothing of a person's own moves, and gets every tool of the server named that it may not use.
  const van = /^disallowedTools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'van-reader.md'), 'utf8'))[1].split(', '); for (const t of ['Bash', 'PowerShell', 'Write', 'WebFetch', 'Agent', 'mcp__claude-in-chrome__*', ...TOOLS.filter((x) => !x.readOnly && x.name !== 'note_van_reply').map((x) => `mcp__bundlemove__${x.name}`)]) assert.ok(van.includes(t), t); for (const l of [held, kept]) assert.ok(l.includes('mcp__bundlemove__note_van_reply'));
  assert.equal(/^tools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-comparer.md'), 'utf8'))[1], 'mcp__bundlemove__compare_offers');
  assert.equal(/^tools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-bundler.md'), 'utf8'))[1], 'mcp__bundlemove__show_buckets');
  // Who reads strange pages has no mail tool, and who writes mails cannot browse.
  assert.doesNotMatch(/^tools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-evaluator.md'), 'utf8'))[1], /mark_asked|note_reply|note_sent|note_yes|mail|Bash|Write/i);
  assert.match(/^disallowedTools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-negotiator.md'), 'utf8'))[1], /WebFetch.*mark_asked/);
  assert.doesNotMatch(/^tools: (.+)$/m.exec(fs.readFileSync(path.join(dir, 'mover-finder.md'), 'utf8'))[1], /mark_asked|note_reply|note_yes|mail|Bash|Write/i);
});
test('works over the wire as an agent starts it, in the demo', async () => {
  const child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'mcp', '--demo'], { env: { ...process.env, BUNDLEMOVE_DEMO: '', BUNDLEMOVE_DEMO_HOME: tmp() }, stdio: ['pipe', 'pipe', 'inherit'] });
  try {
    const lines = readline.createInterface({ input: child.stdout })[Symbol.asyncIterator](); let id = 0;
    const say = async (method, params) => { child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: ++id, method, params })}\n`); const r = JSON.parse((await lines.next()).value); assert.equal(r.id, id); return r.result; };
    const use = async (name, args) => JSON.parse((await say('tools/call', { name, arguments: args })).content[0].text);
    assert.match((await say('initialize', { protocolVersion: '2025-06-18' })).instructions, /find_movers/); assert.equal((await say('tools/list')).tools.find((t) => t.name === 'find_movers').annotations.openWorldHint, true);
    const m = await use('start_move', { said: 'Ein Sofa und sechs Kartons von Berlin nach München' });
    const done = await use('update_move', { id: m.id, changes: { from: { floor: 3, lift: 'none' }, to: { floor: 1, lift: 'none' }, date_from: soon(20), date_to: soon(24) } }); assert.deepEqual(done.still_to_ask, []); assert.match(done.next, /find_movers/); assert.ok((await use('find_movers', { id: m.id })).connect_first); await use('set_mailbox', { kind: 'other' }); assert.ok((await use('find_movers', { id: m.id })).ask_for_a_yes); await use('note_yes', { id: m.id, words: 'Ja' });
    const s = await use('find_movers', { id: m.id }); assert.ok(s.movers.every((x) => !x.email || x.email.endsWith('@example.com')));
    await use('mark_asked', { id: m.id, movers: [s.movers[0].mover] }); assert.equal((await use('note_reply', { id: m.id, mover: s.movers[0].mover, answer: 'price', price: 210, day: soon(21) })).prices[0].price, 210);
  } finally { child.kill(); }
});
