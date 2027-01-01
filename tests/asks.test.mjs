// Asking movers for your own move, without any service.
import { instance, aMove, rawDisk, soon } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as asks from '../src/asks.mjs';
import * as moves from '../src/moves.mjs';
import { putPrivate } from '../src/vault.mjs';
import { run } from '../src/db.mjs';

const el = (id, lat, lon, tags) => ({ type: 'node', id, lat, lon, tags });
const reply = (elements) => async (url, o) => { reply.last = String(o.body); return { ok: true, json: async () => ({ elements }) }; };
const LIST = [el(1, 52.52, 13.4, { name: 'Beispiel Umzüge', email: 'a@example.com;b@example.com', phone: '+49 30 1' }), el(2, 48.14, 11.58, { name: 'Muster Transporte', 'contact:website': 'www.example.com' }), el(3, 52.5, 13.3, { name: 'Ohne Kontakt' }),
  el(4, 52.6, 13.4, { name: 'Beispiel Umzüge', email: 'a@example.com' }), el(5, 52.51, 13.4, { name: 'Falsche Adresse', email: 'x@example.com?bcc=y@example.com', phone: '030 2', website: 'javascript:alert(1)' })];
const from = (list) => (p, r) => asks.companies(p, r, reply(list));

test('finds movers near both towns, once each, and only those who can be reached', async () => {
  const m = moves.createMove(aMove()), s = await asks.find(m.id, from(LIST));
  assert.deepEqual(s.movers.map((x) => [x.name, x.side, x.email]), [['Beispiel Umzüge', 'from', 'a@example.com'], ['Muster Transporte', 'to', ''], ['Falsche Adresse', 'from', '']].sort((a, b) => !!b[2] - !!a[2] || s.movers.findIndex((x) => x.name === a[0]) - s.movers.findIndex((x) => x.name === b[0])));
  assert.equal(s.movers.find((x) => x.name === 'Muster Transporte').website, 'https://www.example.com'); assert.equal(s.movers.find((x) => x.name === 'Falsche Adresse').website, '');
  assert.equal(s.added, 3); assert.equal((await asks.find(m.id, from(LIST))).added, 0, 'searching again adds nobody twice');
  // OpenStreetMap gets two rough points and nothing about the move.
  const q = decodeURIComponent(reply.last); assert.match(q, /around:100000,5\d\.\d\d?,13\.\d/); for (const w of [m.id, 'sofa', '10437', m.move.date_from]) assert.ok(!q.includes(w), w);
  await assert.rejects(asks.find(m.id, (p, r) => asks.companies(p, r, async () => { throw 0; })), /osm_unreachable/);
});
test('the request holds the brief and no personal details, in the language movers there read', async () => {
  const m = moves.createMove(aMove({ from: { area: 'FR2996944', floor: 3, lift: 'none' }, to: { area: '80331', floor: 1, lift: 'small' }, note: 'Ruf an: 01701234567' })); putPrivate(m.id, { name: 'Zora Zitrone', from_street: 'Geheimgasse 7' });
  const s = asks.state(m.id, 'es'); assert.deepEqual(Object.keys(s.mails).sort(), ['de', 'en', 'es', 'fr']);
  for (const [l, { subject, body }] of Object.entries(s.mails)) { assert.ok(subject.includes(m.id), l); assert.ok(body.includes('80331'), l); for (const w of ['Zitrone', 'Geheimgasse', '01701234567', 'Ruf an', 'undefined', 'null', 'NaN']) assert.ok(!(subject + body).includes(w), `${l} ${w}`); }
  assert.match(s.mails.fr.body, /Lyon/); assert.match(s.mails.fr.body, /Bonjour/); assert.doesNotMatch(s.mails.en.body, /Bundlemove/);
});
test('asked, priced, chosen, undone, and gone with the move', async () => {
  const m = moves.createMove(aMove()); let s = await asks.find(m.id, from(LIST)); const [a, b, c] = s.movers;
  asks.markAsked(m.id, [a.id, b.id]); assert.equal(asks.waiting(m.id), 2);
  assert.throws(() => asks.book(m.id, a.id), /wrong_step/);
  for (const bad of [{ amount: 0, day: soon(11) }, { amount: 'x', day: soon(11) }, { amount: 5, day: '2020-01-01' }, { amount: 5, day: '' }]) assert.throws(() => asks.note(m.id, a.id, { status: 'quoted', ...bad }), /bad_own_quote/);
  asks.note(m.id, a.id, { status: 'quoted', amount: '280', day: soon(11), insured: true }); asks.note(m.id, b.id, { status: 'quoted', amount: 245.5, day: soon(12) }); asks.note(m.id, c.id, { status: 'no' });
  s = asks.state(m.id); assert.deepEqual(s.movers.map((x) => x.cents), [24550, 28000, null], 'cheapest first');
  const other = moves.createMove(aMove()); assert.throws(() => asks.note(other.id, a.id, { status: 'no' }), /not_found/); assert.throws(() => asks.drop(other.id, a.id), /not_found/);
  asks.book(m.id, a.id); let now = moves.getMove(m.id); assert.deepEqual([now.status, now.via, now.offer.cents, now.offer.mover, now.offer.contact.email], ['confirmed', 'own', 28000, a.name, a.email]);
  assert.throws(() => asks.drop(m.id, a.id), /wrong_step/); await assert.rejects(moves.answer(m.id, false), /wrong_step/); assert.equal((await moves.refresh(m.id)).status, 'confirmed');
  await moves.reopen(m.id); now = moves.getMove(m.id); assert.deepEqual([now.status, now.via, now.offer], ['draft', null, null]); assert.equal(asks.state(m.id).movers.length, 3, 'the prices are still there');
  // After the day has passed it is done, without asking any service.
  asks.book(m.id, a.id); const late = { ...now.move, date_from: soon(-9), date_to: soon(-8) };
  run("UPDATE moves SET data=seal(?), offer=seal(?) WHERE id=?", JSON.stringify(late), JSON.stringify({ ...moves.getMove(other.id).offer, cents: 1, day: soon(-8), mover: 'x', contact: {} }), m.id);
  assert.equal((await moves.refresh(m.id)).status, 'done');
  await moves.remove(m.id); assert.deepEqual(asks.saved(m.id), []);
});
test('works for everyone, is encrypted, and survives saving to a file', async () => {
  const me = await instance(5521), two = await instance(5522);
  try {
    const m = await me.api('POST', '/moves', { move: aMove() }), url = `/moves/${m.id}/movers`;
    assert.equal((await me.api('POST', url, { name: 'Nur Name' })).error, 'need_contact'); assert.equal((await me.api('POST', url, { name: 'X', email: 'kaputt' })).error, 'bad_email');
    let s = await me.api('POST', url, { name: 'Muster Umzüge', email: 'muster@example.com' }); const n = s.movers[0].id;
    await me.api('POST', `${url}/asked`, { ids: [n] }); assert.equal((await me.api('GET', '/overview')).needs[0].kind, 'replies');
    s = await me.api('PUT', `${url}/${n}`, { status: 'quoted', amount: '199', day: soon(11), insured: true }); assert.equal(s.movers[0].cents, 19900);
    const raw = rawDisk(me.home); for (const w of ['Muster Umzüge', 'muster@example.com']) assert.ok(!raw.includes(Buffer.from(w).toString('latin1')), `${w} is readable on disk`);
    const draft = await me.api('GET', '/export'); assert.equal((await two.api('POST', '/import', draft)).added, 1); assert.deepEqual((await two.api('GET', url)).movers.map((x) => [x.name, x.status, x.cents]), [['Muster Umzüge', 'quoted', 19900]]);
    const b = await me.api('POST', `${url}/${n}/book`, {}); assert.equal(b.status, 'confirmed'); assert.equal(b.handover_missing.includes('name'), true); assert.equal((await me.api('GET', '/overview')).needs[0].kind, 'handover');
    await two.api('DELETE', `/moves/${m.id}`); assert.equal((await two.api('POST', '/import', await me.api('GET', '/export'))).added, 1); const back = await two.api('GET', `/moves/${m.id}`); assert.deepEqual([back.status, back.via, back.offer.mover], ['confirmed', 'own', 'Muster Umzüge']);
    assert.equal((await me.api('DELETE', `/moves/${m.id}`)).status, 200, 'no service to ask before deleting');
    assert.equal((await fetch(`${me.base}/api${url}`)).status, 401);
  } finally { await Promise.all([me.stop(), two.stop()]); }
});
test('one company is listed once, whatever it calls itself', async () => {
  const at = (id, name, tags) => el(id, 52.52 + id / 1000, 13.4, { name, ...tags }), m = moves.createMove(aMove());
  const s = await asks.find(m.id, from([at(1, 'Beispiel Umzüge', { email: 'info@example.com' }), at(2, 'Beispiel Umzüge Nord', { email: 'Info@example.com' }), at(3, 'Muster', { email: 'm@example.com', phone: '+49 30 1234567' }), at(4, 'Muster Transporte', { phone: '030 1234567' }),
    at(5, 'Seite', { website: 'https://www.example.com/a/' }), at(6, 'Seite zwei', { website: 'http://example.com/a' }), at(7, 'Andere Seite', { website: 'https://example.com/b' })]));
  assert.deepEqual(s.movers.map((x) => x.name).sort(), ['Andere Seite', 'Beispiel Umzüge', 'Muster', 'Seite']);
});
test('a real company that says it is insured is taken at its word, unless its answer says no', async () => {
  const m = moves.createMove(aMove()), [a, b, c] = (await asks.find(m.id, from(LIST))).movers.map((x) => x.id), real = { company: 'yes', insurance: 'yes', sources: ['https://example.com/'] }, says = () => Object.fromEntries(asks.state(m.id).movers.map((x) => [x.id, x.insured]));
  asks.check(m.id, a, real); asks.check(m.id, b, { ...real, company: 'not_found' }); asks.markAsked(m.id, [a, b, c]);
  for (const n of [a, b, c]) asks.note(m.id, n, { status: 'quoted', amount: 300, day: soon(11) });
  assert.deepEqual(says(), { [a]: true, [b]: false, [c]: false }); const r = asks.compare(m.id); assert.deepEqual(r.insured, [a]); assert.equal(r.best, a);
  assert.doesNotMatch(r.back.find((x) => x.id === a).body, /versichert ist/); assert.match(r.back.find((x) => x.id === c).body, /versichert ist/);
  asks.note(m.id, a, { status: 'quoted', amount: 300, day: soon(11), insured: false }); assert.equal(says()[a], false); assert.equal(asks.saved(m.id).find((x) => x.status === 'quoted' && x.insured === -1)?.cents, 30000);
  const copy = moves.createMove(aMove()); asks.restore(copy.id, asks.saved(m.id)); assert.ok(asks.state(copy.id).movers.every((x) => !x.insured), 'a clear no survives a file');
  asks.note(m.id, a, { status: 'quoted', amount: 300, day: soon(11) }); asks.check(m.id, a, { flags: ['deposit'], sources: ['https://example.com/'] }); assert.equal(says()[a], false, 'not with a warning');
  asks.check(m.id, a, { flags: [], sources: ['https://example.com/'] }); asks.book(m.id, a); assert.equal(moves.getMove(m.id).offer.insured, true);
});
