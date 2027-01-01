// Two separate Bundlemoves talking over HTTP: one person's, and one acting as the hub.
import { instance, aMove, onDisk, soon, tmp, ROOT } from './setup.mjs';
import path from 'node:path';
import fs from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

let me, hub;
before(async () => { [me, hub] = await Promise.all([instance(5461), instance(5462)]); });
after(() => Promise.all([me.stop(), hub.stop()]));
const rawGet = (port, path, headers) => new Promise((ok, bad) => http.get({ port, host: '127.0.0.1', path, headers }, (r) => { r.resume(); ok(r.statusCode); }).on('error', bad));

test('the dashboard is closed to other sites and without the key', async () => {
  assert.equal((await fetch(`${me.base}/api/moves`)).status, 401);
  assert.equal((await fetch(`${me.base}/api/moves`, { headers: { authorization: 'Bearer wrong' } })).status, 401);
  assert.equal(await rawGet(5461, '/api/moves', { host: 'evil.example', authorization: `Bearer ${me.token}` }), 404);
  assert.equal(await rawGet(5461, '/api/moves', { origin: 'https://evil.example', authorization: `Bearer ${me.token}` }), 403);
  for (const p of ['/..%2fpackage.json', '/../package.json', '/%2e%2e/data', '/.env']) assert.equal(await rawGet(5461, p), 404, p);
  assert.match((await fetch(me.base)).headers.get('content-security-policy'), /script-src 'self'/);
});
test('the demo opens without a key, starting twice opens it again, and other sites stay out', async () => {
  const env = { ...process.env, PORT: 5463, BUNDLEMOVE_DEMO_HOME: tmp() }, run = (cmd, e = env) => spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), cmd, '--no-open'], { env: e });
  const says = (c, s) => new Promise((ok, bad) => { let o = ''; c.stdout.on('data', (d) => { o += d; if (o.includes(s)) ok(o); }); c.on('exit', () => setTimeout(() => bad(new Error(o)), 50)); });
  const demo = run('demo');
  try {
    assert.ok(!(await says(demo, 'Stop:')).includes('token'));
    const ask = async (p, key) => { const r = await fetch(`http://127.0.0.1:5463/api${p}`, { headers: key ? { authorization: `Bearer ${key}` } : {} }); return { status: r.status, body: await r.json() }; };
    assert.deepEqual((await ask('/moves')).body, [], 'no invented moves on the customer side');
    // Without the key, the demo neither shows nor mentions the owner's side.
    for (const p of ['/requests', '/bundles', '/movers', '/messages']) { assert.equal((await ask(p)).status, 403, p); assert.equal((await ask(p, 'wrong')).status, 403, p); }
    const o = (await ask('/overview')).body; assert.deepEqual([o.needs, o.events, o.pool.total, (await ask('/settings')).body.operator], [[], [], 0, false]);
    const key = /#token=([\w-]+)/.exec(await says(spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'demo', '--owner', '--no-open'], { env }), 'already running'))[1];
    assert.equal((await ask('/requests', key)).body.requests.length, 10); assert.equal((await ask('/settings', key)).body.operator, true);
    assert.equal(await rawGet(5463, '/api/moves', { origin: 'https://evil.example' }), 403);
    assert.equal(await rawGet(5463, '/api/moves', { host: 'evil.example' }), 404);
    await says(run('demo'), 'already running');
    assert.match(await says(run('start', { ...process.env, PORT: 5461, BUNDLEMOVE_HOME: me.home }), 'already running'), /#token=/);
  } finally { demo.kill(); }
});
test('the hub is off until switched on', async () => {
  assert.equal((await fetch(`${hub.base}/hub/v1/briefs/BM-AAAA-AAAA`)).status, 404);
  assert.equal((await hub.api('GET', '/bundles')).error, 'operator_off');
});
test('the service and the public name are set with commands', () => {
  const home = tmp(), run = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), ...a], { env: { ...process.env, BUNDLEMOVE_HOME: home }, encoding: 'utf8' }), saved = () => JSON.parse(fs.readFileSync(path.join(home, 'settings.json'), 'utf8'));
  assert.equal(run('service', 'https://hub.example.com/x').status, 0); assert.equal(saved().hub_url, 'https://hub.example.com');
  assert.equal(run('service', 'http://example.com').status, 1); assert.equal(saved().hub_url, 'https://hub.example.com');
  assert.equal(run('service').status, 0); assert.equal(saved().hub_url, '');
  assert.equal(run('owner', '--host=hub.example.com', '--off').status, 0); assert.deepEqual([saved().public_host, saved().accept_briefs, saved().operator], ['hub.example.com', true, false]);
  assert.equal(run('owner', '--host=not a host', '--off').status, 1);
});
test('nobody gets the owner side from inside the app', async () => {
  assert.equal((await me.api('PUT', '/settings', { operator: true })).status, 404); assert.equal((await me.api('GET', '/settings')).operator, false);
  for (const p of ['/requests', '/bundles', '/bundles/1', '/movers', '/messages']) assert.equal((await me.api('GET', p)).error, 'operator_off', p);
  const m = await me.api('POST', '/moves', { move: aMove() });
  assert.equal((await me.api('POST', `/moves/${m.id}/send`, { via: 'self', consent: { share: true, broker: true } })).error, 'no_hub');
  assert.equal((await me.api('POST', '/bundles', { ids: [m.id] })).error, 'operator_off');
  await me.api('DELETE', `/moves/${m.id}`);
});
test('from request to confirmed van, without personal details at the hub', async () => {
  await hub.own(); hub.set({ accept_briefs: true });
  me.set({ hub_url: hub.base });
  const priv = { name: 'Zora Zitrone', phone: '01701234567', email: 'zora@example.com', from_street: 'Geheimgasse 7', from_plz: '10437', from_city: 'Berlin', to_street: 'Stillweg 1', to_plz: '80331', to_city: 'München' };
  const one = await me.api('POST', '/moves', { move: aMove(), private: priv }), two = await me.api('POST', '/moves', { move: aMove({ from: { area: '04109', floor: 0, lift: 'none' } }) });
  assert.equal((await me.api('POST', `/moves/${one.id}/send`, { via: 'hub', consent: { share: true } })).error, 'consent');
  for (const m of [one, two]) assert.equal((await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } })).status, 'open');
  assert.equal((await fetch(`${hub.base}/hub/v1/briefs/${one.id}`)).status, 404, 'the number alone opens nothing');

  const { suggestions } = await hub.api('GET', '/bundles'); assert.equal(suggestions.length, 1);
  const b = await hub.api('POST', '/bundles', { ids: suggestions[0].members });
  const mover = await hub.api('POST', '/movers', { name: 'Beispiel Umzüge', area: '10115', email: 'mover@example.com' });
  assert.equal((await hub.api('POST', `/bundles/${b.id}/ask`, { movers: [mover.id] })).written, 1);
  const { list: [msg] } = await hub.api('GET', '/messages'); assert.equal(msg.status, 'draft');
  await hub.api('PUT', `/messages/${msg.id}`, { status: 'approved' }); await hub.api('PUT', `/messages/${msg.id}`, { status: 'sent' });
  assert.equal((await hub.api('POST', `/bundles/${b.id}/quotes`, { mover_id: mover.id, euros: 500, day: soon(60) })).error, 'quote_day');
  const q = await hub.api('POST', `/bundles/${b.id}/quotes`, { mover_id: mover.id, euros: 499.99, day: soon(11), insured: true });
  await hub.api('POST', `/quotes/${q.quotes[0].id}/choose`, {});

  const o1 = await me.api('GET', `/moves/${one.id}?refresh=1`), o2 = await me.api('GET', `/moves/${two.id}?refresh=1`);
  assert.equal(o1.offer.cents + o2.offer.cents, 49999); assert.equal(o1.offer.contact, undefined, 'no contact before everyone accepted');
  await me.api('POST', `/moves/${one.id}/answer`, { accept: true }); await me.api('POST', `/moves/${two.id}/answer`, { accept: true });
  const done = await me.api('GET', `/moves/${one.id}?refresh=1`);
  assert.equal(done.offer.contact.email, 'mover@example.com'); assert.match(done.handover.body, /Geheimgasse 7/); assert.deepEqual(done.handover_missing, []);

  const seen = onDisk(hub.home);
  for (const c of ['Zitrone', 'Geheimgasse', 'Stillweg', '01701234567', 'zora@']) assert.ok(!seen.includes(c), `${c} reached the hub`);
  // Everybody has agreed: the service keeps the route, the days and the volume. What was written to movers is gone, except the confirmation that still has to go out.
  const kept = (await hub.api('GET', '/requests')).requests.find((x) => x.id === one.id); assert.ok(kept.volume_m3 > 0); assert.deepEqual([kept.items, kept.boxes, kept.from.floor], [[], 0, null]);
  const texts = (await hub.api('GET', '/messages')).list; assert.ok(texts.filter((x) => x.kind === 'request').every((x) => !x.body)); assert.ok(texts.find((x) => x.kind === 'confirm').body);
  assert.equal((await me.api('DELETE', `/moves/${one.id}`)).error, 'already_confirmed');
  assert.equal((await me.api('DELETE', `/moves/${one.id}?here=1`)).ok, true);
  assert.equal((await me.api('GET', `/moves/${one.id}`)).error, 'not_found');
});
test('deleting a waiting move withdraws it at the hub', async () => {
  const m = await me.api('POST', '/moves', { move: aMove() });
  await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
  assert.ok((await hub.api('GET', '/bundles')).briefs.some((x) => x.id === m.id));
  await me.api('DELETE', `/moves/${m.id}`);
  assert.ok(!(await hub.api('GET', '/bundles')).briefs.some((x) => x.id === m.id));
});
test('the public map shows only who agreed, and only a rough picture', async () => {
  const map = () => fetch(`${hub.base}/hub/v1/map`), ids = [];
  for (const yes of [true, false]) {
    const m = await me.api('POST', '/moves', { move: aMove({ from: { area: yes ? '01067' : '28195', floor: 2, lift: 'none' } }) }); ids.push(m.id);
    await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true, map: yes } });
  }
  const r = await map(), text = await r.text(), { requests } = JSON.parse(text);
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
  assert.deepEqual(requests, [{ from: { country: 'DE', town: 'Dresden', at: [51.05, 13.74] }, to: { country: 'DE', town: 'München', at: [48.14, 11.58] }, m3: 2, days: 5, stage: 'open', van: null }]);
  for (const c of ['010', 'sofa', soon(10), ...ids]) assert.ok(!text.includes(c), c);
  // The form on the website may ask for a request as well, but only the sender's secret opens it. The dashboard and the owner's part stay closed to websites.
  const shut = await fetch(`${hub.base}/hub/v1/briefs/${ids[0]}`); assert.equal(shut.status, 404); assert.equal(shut.headers.get('access-control-allow-origin'), '*');
  for (const p of ['/api/overview', '/api/requests', '/hub/v1/owner/requests']) assert.equal((await fetch(hub.base + p)).headers.get('access-control-allow-origin'), null, p);
  assert.equal((await fetch(`${me.base}/hub/v1/map`)).status, 404, 'closed on a computer that is not a hub');
  for (const id of ids) await me.api('DELETE', `/moves/${id}`);
  assert.deepEqual((await (await map()).json()).requests, []);
  // Abroad: a town of 50,000 people or more, or nothing at all.
  const abroad = [];
  for (const [area, country] of [['Lyon', 'FR'], ['Longyearbyen', 'SJ']]) {
    const m = await me.api('POST', '/moves', { move: aMove({ from: { area, country, floor: 0, lift: 'none' }, to: { area: country === 'FR' ? 'Paris' : area, country, floor: 0, lift: 'none' } }) }); abroad.push(m.id);
    await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true, map: true } }).catch(() => {});
  }
  const far = (await (await map()).json()).requests; assert.deepEqual(far.map((x) => [x.from.country, x.from.town, x.to.town]), [['FR', 'Lyon', 'Paris']]);
  for (const id of abroad) await me.api('DELETE', `/moves/${id}`);
});
test('a withdrawn load takes the requests about it along', async () => {
  const m = await me.api('POST', '/moves', { move: aMove({ from: { area: '24103', floor: 0, lift: 'none' } }) });
  await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
  const b = await hub.api('POST', '/bundles', { ids: [m.id] }), { list: [mover] } = await hub.api('GET', '/movers');
  await hub.api('POST', `/bundles/${b.id}/ask`, { movers: [mover.id] });
  await me.api('DELETE', `/moves/${m.id}`);
  assert.ok(!(await hub.api('GET', '/messages')).list.some((x) => x.body.includes(m.id)));
});
test('own data: saved to a file, wiped, loaded again, and the request is still under control', async () => {
  const priv = { name: 'Zora Zitrone', from_street: 'Geheimgasse 7', from_plz: '10437' }, other = await instance(5464);
  try {
    const m = await me.api('POST', '/moves', { move: aMove(), private: priv }); await me.api('POST', `/moves/${m.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
    const file = await me.api('GET', '/export'), saved = file.moves.find((x) => x.id === m.id);
    assert.equal(saved.private.from_street, 'Geheimgasse 7'); assert.equal(saved.move.boxes, 5); assert.ok(file.events.every((e) => e.kind !== 'brief_received'));
    // A second computer, with a key of its own, takes over and can withdraw the request.
    assert.equal((await other.api('POST', '/import', { ...file, services: [hub.base] })).added, file.moves.length); assert.equal((await other.api('POST', '/import', file)).added, 0, 'nothing twice');
    const there = await other.api('GET', `/moves/${m.id}?refresh=1`); assert.equal(there.status, 'open'); assert.equal(there.private.name, 'Zora Zitrone');
    // One of them is confirmed by now and stays until the person says "only here". The rest is withdrawn all the same.
    assert.equal((await other.api('DELETE', '/moves')).error, 'already_confirmed'); assert.deepEqual((await other.api('GET', '/moves')).list.map((x) => x.status), ['confirmed']);
    assert.ok(!(await hub.api('GET', '/bundles')).briefs.some((x) => x.id === m.id), 'withdrawn');
    assert.equal((await other.api('DELETE', '/moves?here=1')).ok, true);
    const left = onDisk(other.home); for (const c of ['Zitrone', 'Geheimgasse', m.id]) assert.ok(!left.includes(c), `${c} is still there`);
    assert.deepEqual((await other.api('GET', '/export')).events, []);
    await me.api('DELETE', `/moves/${m.id}`);
  } finally { await other.stop(); }
});
test('a file from elsewhere brings in nothing it should not', async () => {
  for (const f of [{}, { app: 'x', moves: [] }, { app: 'bundlemove', moves: 'x' }]) assert.equal((await me.api('POST', '/import', f)).error, 'bad_file');
  const x = { id: 'BM-7777-7777', status: 'confirmed', via: 'hub', hub: 'http://evil.example.com', secret: 'short', move: { ...aMove(), evil: 'Kuckuck' }, offer: { cents: 'x' }, private: { name: 'Zora', evil: 'Kuckuck' } };
  assert.equal((await me.api('POST', '/import', { app: 'bundlemove', moves: [null, { id: '../x' }, x] })).added, 1);
  const m = await me.api('GET', `/moves/${x.id}`); assert.equal(m.status, 'draft'); assert.equal(m.offer, null); assert.ok(!onDisk(me.home).includes('Kuckuck'));
  await me.api('DELETE', `/moves/${x.id}`);
});
test('used again: the same load and addresses, without the dates', async () => {
  const a = await me.api('POST', '/moves', { move: aMove(), private: { from_street: 'Geheimgasse 7' } }), b = await me.api('POST', `/moves/${a.id}/copy`, {});
  assert.notEqual(b.id, a.id); assert.equal(b.status, 'draft'); assert.deepEqual(b.missing, ['date']); assert.equal(b.private.from_street, 'Geheimgasse 7'); assert.deepEqual(b.move.items, a.move.items);
  for (const m of [a, b]) await me.api('DELETE', `/moves/${m.id}`);
});
test('an address nobody can read is not found, and no fault', async () => { for (const p of ['/api/moves/%zz', '//']) assert.equal(await rawGet(5461, p, { authorization: `Bearer ${me.token}` }), 404, p); });
test('the hub slows down floods', async () => {
  const codes = await Promise.all(Array.from({ length: 80 }, () => fetch(`${hub.base}/hub/v1/briefs/BM-AAAA-AAAA`).then((r) => r.status)));
  assert.ok(codes.includes(429));
});
