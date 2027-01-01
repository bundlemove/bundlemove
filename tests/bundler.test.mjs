// Many small moves into one full van, and asking movers by itself: off by default, never twice, never with a name.
import { aMove, soon, post } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanMove, toBrief } from '../src/move.mjs';
import { findBundles, planBundle, peakLoad, RULES } from '../src/match.mjs';
import { newMoveId } from '../src/core.mjs';
import { km } from '../src/geo.mjs';
import { all, one, run } from '../src/db.mjs';
import { saveSettings, settings } from '../src/settings.mjs';
import { saveMailbox, forgetMailbox, check } from '../src/alert.mjs';
import { receive } from '../src/hub.mjs';
import { asked } from '../src/messages.mjs';
import * as ops from '../src/operate.mjs';
import * as bundler from '../src/bundler.mjs';
import { handle } from '../src/mcp.mjs';

/** Only what the matcher reads. */
const load = (from, to, m3, a = 30, b = 36) => ({ id: newMoveId(), from: { area: from, region: from }, to: { area: to, region: to }, volume_m3: m3, date_from: soon(a), date_to: soon(b) });
const real = (o) => toBrief(newMoveId(), cleanMove(aMove(o)));

test('ten people with 2 cubic metres each fill one van', () => {
  const ten = Array.from({ length: 10 }, (_, i) => load(['506', '510', '503'][i % 3], ['104', '101', '130'][i % 3], 2)), [s, ...rest] = findBundles(ten);
  assert.equal(rest.length, 0); assert.equal(s.people, 10); assert.equal(s.volume, 20); assert.equal(s.full, 1); assert.equal(s.ready, 'full'); assert.ok(s.close); assert.equal(s.areas, 2); assert.ok(peakLoad(s.stops) <= 20);
  assert.deepEqual(findBundles([...ten].reverse()), findBundles(ten), 'the same moves give the same van, in whatever order they came');
});
test('a move that starts too far away stays out of a close van, and days that do not overlap never mix', () => {
  assert.ok(km('506', '441') > RULES.near_km);
  const near = Array.from({ length: 9 }, () => load('506', '104', 2)), far = load('441', '104', 2), [s] = findBundles([...near, far]);
  assert.ok(s.close && !s.members.includes(far.id)); assert.equal(s.people, 9);
  const early = [load('506', '104', 2, 30, 32), load('506', '104', 2, 30, 32)], late = [load('506', '104', 2, 33, 35), load('506', '104', 2, 33, 35)], vans = findBundles([...early, ...late]);
  assert.equal(vans.length, 2); for (const v of vans) assert.ok([early, late].some((g) => g.every((x) => v.members.includes(x.id))));
});
test('a van holds at most twelve people and is never too full, also with odd sizes', () => {
  for (const [n, m3] of [[30, 0.4], [30, 3.37], [25, 6.66], [12, 10.01]]) {
    const list = Array.from({ length: n }, () => load('506', '104', m3)), vans = findBundles(list), used = vans.flatMap((v) => v.members);
    assert.equal(new Set(used).size, used.length, 'nobody is in two vans'); for (const v of vans) { assert.ok(v.people <= RULES.most); assert.ok(peakLoad(v.stops) <= 20); }
  }
});
test('a half-full van waits, and goes 21 days before its first day', () => {
  const two = [load('506', '104', 3, 30, 36), load('506', '104', 3, 30, 36)];
  assert.equal(findBundles(two)[0].ready, ''); assert.equal(findBundles(two)[0].asks_on, soon(9)); assert.equal(findBundles(two, 20, soon(8))[0].ready, ''); assert.equal(findBundles(two, 20, soon(9))[0].ready, 'date');
  assert.deepEqual(findBundles(two.slice(0, 1), 20, soon(9)), [], 'one person alone is no bucket');
});
test('a long trip fills its space first, and a small van on its way joins with everybody in it', () => {
  const many = (n, from, to, m3, a, b) => Array.from({ length: n }, () => load(from, to, m3, a, b)), ids = (l) => l.map((x) => x.id).sort(), has = (v) => [...v.members].sort();
  // Cologne to Berlin has space left, and Hanover lies on the way: one full van instead of two half-empty ones.
  const berlin = many(6, '506', '104', 2), hanover = many(2, '506', '301', 2), vans = findBundles([...hanover, ...berlin]);
  assert.equal(vans.length, 1); assert.deepEqual(has(vans[0]), ids([...berlin, ...hanover])); assert.equal(vans[0].people, 8, 'more than six people'); assert.equal(vans[0].ready, 'full'); assert.equal(vans[0].areas, 3);
  assert.ok(planBundle(vans[0].members.map((id) => [...berlin, ...hanover].find((x) => x.id === id))), 'the owner can bundle it');
  assert.deepEqual(findBundles([...berlin, ...hanover]), vans, 'in whatever order they came');
  // Not on the way, not on the same days, or no space: both vans stay as they are, the long trip first.
  for (const other of [many(2, '506', '803', 2), many(2, '506', '301', 2, 38, 40), many(5, '506', '301', 2)]) {
    const two = findBundles([...other, ...berlin]); assert.equal(two.length, 2); assert.ok(two.some((v) => has(v).join() === ids(other).join()), 'nobody is left behind'); for (const v of two) assert.ok(peakLoad(v.stops) <= 20);
  }
  assert.deepEqual(has(findBundles([...many(6, '506', '401', 2), ...berlin])[0]), ids(berlin), 'as full, but further');
  // A short trip does not drive around for more than six people.
  assert.equal(findBundles([...many(5, '506', '401', 2), ...many(2, '441', '401', 1)]).every((v) => v.close || v.people <= RULES.most_apart), true);
});
test('150 moves are sorted in a few seconds', () => {
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, towns = ['506', '104', '200', '803', '601', '701', '040', '401', '901', '281'];
  const list = Array.from({ length: 150 }, () => { const d = Math.floor(r() * 30) + 3; return load(towns[Math.floor(r() * 10)], towns[Math.floor(r() * 10)], 0.3 + Math.round(r() * 50) / 10, d, d + 8); }), t = performance.now();
  const vans = findBundles(list); assert.ok(performance.now() - t < 20_000, `${performance.now() - t} ms`); assert.ok(vans.length > 5); for (const v of vans) assert.ok(planBundle(list.filter((x) => v.members.includes(x.id))) || !v.close);
});

const mover = (n, o = {}) => ops.saveMover({ name: `Muster ${n}`, area: '50667', city: 'Köln', email: `anfrage${n}@example.com`, licensed: 1, insured: 1, ...o });
const post4 = (day = 30) => Array.from({ length: 4 }, () => { const b = real({ from: { area: '50667', floor: 1, lift: 'none' }, to: { area: '10437', floor: 1, lift: 'none' }, items: [{ id: 'sofa3', qty: 2 }], boxes: 14, date_from: soon(day), date_to: soon(day + 4), note: 'Wasserbett' }); receive({ brief: b, key: 'a'.repeat(64) }); return b.id; });
const clear = () => { run('DELETE FROM bundles'); run('DELETE FROM briefs'); run('DELETE FROM movers'); };
const to = (m) => m.say.filter((x) => x.startsWith('RCPT TO')).map((x) => x.slice(9, -1));
const text = (mail) => Buffer.from(mail.split('\r\n\r\n')[1], 'base64').toString();

test('nothing goes out until the owner has a mailbox and presses the switch', async () => {
  const m = await post(); clear(); saveSettings({ operator: true, accept_briefs: true });
  try {
    mover(1); post4(10); assert.equal(settings().auto_ask, false); assert.equal(await bundler.work(), 0);
    assert.throws(() => bundler.turn(true), /no_mailbox/); assert.equal(settings().auto_ask, false);
    saveMailbox(check({ user: 'owner@example.com', host: `127.0.0.1:${m.port}`, pass: 'geheim-77' })); assert.equal(await bundler.work(), 0); assert.equal(m.say.length, 0); assert.equal(ops.bundles().length, 0);
    bundler.turn(true); saveSettings({ operator: false }); assert.equal(await bundler.work(), 0, 'not on a computer without the owner\'s side');
  } finally { m.stop(); saveSettings({ operator: true, auto_ask: false }); forgetMailbox(); }
});
test('a ready van goes to at most ten movers, once each, and the owner is told', async () => {
  const m = await post(); clear(); saveMailbox(check({ user: 'owner@example.com', host: `127.0.0.1:${m.port}`, pass: 'x', lang: 'de' }));
  try {
    for (let i = 1; i <= 12; i++) mover(i); mover(13, { no_contact: 1 }); mover(14, { email: '' }); mover(15, { email: 'ANFRAGE1@example.com' }); mover(16, { area: '80331', city: 'München' });
    const ids = post4(10); bundler.turn(true); assert.equal(await bundler.work(), 10);
    const got = to(m), asks = got.filter((x) => x !== 'owner@example.com'); assert.equal(asks.length, 10); assert.equal(new Set(asks.map((x) => x.toLowerCase())).size, 10); assert.ok(!asks.some((x) => /anfrage(13|14|16)@/.test(x))); assert.equal(got.at(-1), 'owner@example.com');
    const mails = m.got.map(text); for (const x of mails.slice(0, 10)) { assert.match(x, /m³/); assert.match(x, /50667/); assert.match(x, /10437/); assert.ok(!/Wasserbett|geheim|undefined|NaN/.test(x)); }
    assert.match(mails[10], /10 Transporteure/); assert.ok(!/anfrage\d/.test(mails[10]));
    assert.equal(await bundler.work(), 0); assert.equal(m.got.length, 11, 'nobody is asked twice'); assert.equal(ops.bundles()[0].status, 'asking');
    // The van falls apart. The same people are not sent round again without the owner.
    ops.dissolve(ops.bundles()[0].id); assert.equal(await bundler.work(), 0); assert.equal(m.got.length, 11); const [v] = bundler.vans(); assert.ok(v.by_hand && ids.every((x) => v.members.includes(x)));
  } finally { m.stop(); bundler.turn(false); forgetMailbox(); }
});
test('a van that is not ready stays open', async () => {
  const m = await post(); clear(); saveMailbox(check({ user: 'owner@example.com', host: `127.0.0.1:${m.port}`, pass: 'x' }));
  try { mover(1); post4(40); run('DELETE FROM briefs WHERE id NOT IN (SELECT id FROM briefs LIMIT 2)'); bundler.turn(true); assert.equal(bundler.vans()[0].ready, ''); assert.equal(await bundler.work(), 0); assert.equal(m.say.length, 0); assert.equal(await bundler.work({ today: soon(1) }), 0); }
  finally { m.stop(); bundler.turn(false); forgetMailbox(); }
});
test('a failed mail server loses nothing, a wrong address is dropped, and switching off stops the rest', async () => {
  const m = await post({ refuse: 'MAIL FROM' }); clear(); saveMailbox(check({ user: 'owner@example.com', host: `127.0.0.1:${m.port}`, pass: 'x' }));
  try {
    for (let i = 1; i <= 3; i++) mover(i); post4(10); bundler.turn(true);
    await assert.rejects(bundler.work(), /mail_refused/); assert.equal(all("SELECT id FROM messages WHERE auto='waiting' AND status='approved'").length, 3);
    m.state.refuse = 'RCPT TO:<anfrage2@'; m.state.code = 451; assert.equal(await bundler.work(), 2, 'one that has to wait does not hold up the others'); assert.equal(all("SELECT id FROM messages WHERE auto='waiting'").length, 1);
    m.state.code = 550; assert.equal(await bundler.work(), 0); assert.equal(all("SELECT id FROM messages WHERE status='sent'").length, 2); assert.equal(all("SELECT id FROM messages WHERE status='rejected'").length, 1);
    // Off in the middle: what has not gone becomes a draft again.
    clear(); m.state.refuse = ''; for (let i = 1; i <= 3; i++) mover(i); post4(10); let n = 0;
    assert.equal(await bundler.work({ post: async () => { if (++n === 1) bundler.turn(false); } }), 1); assert.equal(all("SELECT id FROM messages WHERE status='draft' AND auto IS NULL").length, 2); assert.equal(one("SELECT count(*) n FROM messages WHERE status='sent'").n, 1);
    // The receipt got lost: the mover may have the email, so nobody writes again.
    clear(); mover(1); post4(10); bundler.turn(true); const late = Object.assign(new Error('x'), { late: true }); assert.equal(await bundler.work({ post: async () => { throw late; } }), 0); assert.equal(one("SELECT count(*) n FROM messages WHERE status='sent'").n, 1);
  } finally { m.stop(); bundler.turn(false); forgetMailbox(); }
});
test('not more than fifty emails leave in one day', async () => {
  clear(); saveMailbox(check({ user: 'owner@example.com', host: '127.0.0.1:2525', pass: 'x' })); let n = 0;
  try { for (let i = 1; i <= 10; i++) mover(i); for (let v = 0; v < 6; v++) post4(6 + v * 2); saveSettings({ auto_ask: true }); await bundler.work({ post: async (b) => { if (b.to !== 'owner@example.com') n++; } }); assert.ok(ops.bundles().length >= 6); assert.equal(n, bundler.MOST_A_DAY);
    // Times are stored in UTC, and the day is the owner's. Emails from just after their midnight count for today too.
    const t = new Date(); t.setHours(0, 0, 1, 0); run("UPDATE messages SET auto=? WHERE status='sent'", t.toISOString()); await bundler.work({ post: async (b) => { if (b.to !== 'owner@example.com') n++; } }); assert.equal(n, bundler.MOST_A_DAY); }
  finally { bundler.turn(false); forgetMailbox(); }
});
test('the notice to the owner reads well in every language', () => {
  clear(); post4(10); const v = findBundles(ops.briefs())[0], b = { ...v, id: 7 };
  for (const l of ['en', 'de', 'es', 'fr', 'ar']) for (const n of [1, 4]) { const m = asked(b.id, n, l), s = m.subject + m.body; assert.ok(!/undefined|NaN|null|\{|Wasserbett/.test(s), s); assert.match(s, /7/); }
});
const use = async (name, args = {}) => { const r = (await handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).result; return r.isError ? { error: r.content[0].text } : JSON.parse(r.content[0].text); };
/** A van movers have been asked about, the requests approved and marked as sent, except the last one. */
const askedVan = (n, day = 10) => { const ids = post4(day), van = ops.createBundle(ids), movers = Array.from({ length: n }, (_, i) => mover(i + 1)); ops.askMovers(van, movers); for (const x of ops.messages().filter((m) => m.bundle_id === van && m.mover_id !== movers.at(-1))) { ops.moveMessage(x.id, { status: 'approved' }); ops.moveMessage(x.id, { status: 'sent' }); } return { van, movers }; };
test('an agent notes what asked movers answered about a van, and only that', async () => {
  clear(); saveSettings({ operator: true }); assert.match((await use('show_van_requests')).none, /No mover has been asked/);
  const { van, movers: [a, b, c, d] } = askedVan(4), says = (mover, o) => use('note_van_reply', { van, mover, answer: 'price', mail_date: soon(0), price: 640, day: soon(11), ...o }), at = (r, id) => r.movers.find((x) => x.mover === id);
  let s = (await use('show_van_requests')).vans; assert.equal(s.length, 1); assert.deepEqual(s[0].movers.map((x) => [x.mover, x.status, x.asked_on]), [a, b, c].map((x) => [x, 'asked', soon(0)])); assert.ok(s[0].subjects_sent[0].includes('m³')); assert.ok(!/50667|10437|Wasserbett/.test(JSON.stringify(s.map(({ movers, ...x }) => x))));
  // What does not count: nobody asked, too old, wrong day, no day, no total.
  assert.match((await says(d)).error, /was not asked/); assert.match((await says(99999)).error, /was not asked/); assert.match((await says(a, { mail_date: soon(-3) })).error, /older mail/); assert.match((await says(a, { mail_date: 'gestern' })).error, /older mail/); assert.match((await says(a, { mail_date: soon(5) })).error, /older mail/);
  assert.match((await says(a, { day: soon(20) })).error, /one of the days/); assert.match((await says(a, { day: undefined })).error, /one of the days/); assert.match((await says(a, { price: undefined })).error, /one total/); assert.match((await says(a, { answer: 'vielleicht' })).error, /bad_request/); assert.match((await use('note_van_reply', { van: van + 7, mover: a, answer: 'no_offer', mail_date: soon(0) })).error, /No van/);
  assert.equal(one('SELECT count(*) n FROM quotes').n, 0, 'nothing is half noted');
  let r = await says(a, { insured: true }); assert.deepEqual([at(r, a).price, at(r, a).insured, at(r, b).status], [640, true, 'asked']); r = await says(b, { price: 590.5, insured: false }); assert.equal(at(r, b).insured, 'not mentioned', 'a clear no counts'); r = await says(b, { price: 590.5 }); assert.equal(at(r, b).insured, true, 'the owner has ticked that it is insured');
  // The newest mail counts, whatever came before.
  r = await says(a, { price: 610, day: soon(12) }); assert.deepEqual([at(r, a).price, at(r, a).day], [610, soon(12)]); assert.equal(one('SELECT count(*) n FROM quotes WHERE mover_id=?', a).n, 1);
  r = await use('note_van_reply', { van, mover: c, answer: 'no_offer', mail_date: soon(0) }); assert.equal(at(r, c).status, 'no'); r = await says(c, { price: 700 }); assert.equal(at(r, c).status, 'quoted'); r = await use('note_van_reply', { van, mover: c, answer: 'no_offer', mail_date: soon(0) }); assert.equal(at(r, c).price, undefined);
  assert.deepEqual(ops.bundle(van).quotes.map((q) => [q.mover_id, q.cents, q.note]), [[b, 59050, ''], [a, 61000, '']]); assert.equal(ops.bundle(van).status, 'asking', 'a noted price chooses nothing'); assert.ok(ops.briefs().every((x) => x.status === 'bundled'), 'nobody in the van hears of it yet');
  ops.chooseQuote(ops.bundle(van).quotes[0].id); assert.match((await says(b)).error, /no longer waits/); assert.equal((await use('show_van_requests')).vans.length, 0);
});
test('a van number that comes back does not take the answers of the old van, and customers have no such tools', async () => {
  clear(); const { van, movers } = askedVan(2); run('UPDATE messages SET created=? WHERE bundle_id=?', `${soon(-1)}T12:00:00.000Z`, van); assert.equal((await use('note_van_reply', { van, mover: movers[0], answer: 'no_offer', mail_date: soon(-1) })).van, van);
  ops.dissolve(van); clear(); const next = askedVan(2); assert.equal(next.van, van, 'the number is used again'); assert.match((await use('note_van_reply', { van, mover: next.movers[0], answer: 'price', price: 500, day: soon(11), mail_date: soon(-4) })).error, /something else/);
  saveSettings({ operator: false }); for (const [n, a] of [['show_van_requests', {}], ['note_van_reply', { van, mover: next.movers[0], answer: 'no_offer', mail_date: soon(0) }]]) assert.match((await use(n, a)).error, /Only the owner/); saveSettings({ operator: true });
});
