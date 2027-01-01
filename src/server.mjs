// The dashboard's API and, if switched on, the public hub. One Node process,
// no dependencies. It listens on this computer only.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AppError, ROOT, catalog, ensureHome, sameSecret, sha256, localDay } from './core.mjs';
import { settings } from './settings.mjs';
import { all, one } from './db.mjs';
import { readPrivate, putPrivate, forgetPrivate } from './vault.mjs';
import { suggest, countries, zones } from './places.mjs';
import { regionOf, countryAt, endName, talk } from './geo.mjs';
import * as moves from './moves.mjs';
import { toService } from './move.mjs';
import * as ops from './operate.mjs';
import * as asks from './asks.mjs';
import * as off from './stop.mjs';
import * as hub from './hub.mjs';
import { ring, check, send as mail, saveMailbox, forgetMailbox, mailbox } from './alert.mjs';
import { handover, posted, answerTo } from './messages.mjs';
import { remote, ask } from './remote.mjs';
import * as bundler from './bundler.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

export function dashboardToken() {
  const f = path.join(ensureHome(), 'dashboard-token');
  try { const t = fs.readFileSync(f, 'utf8').trim(); if (t.length >= 32) return t; } catch { /* first start */ }
  const t = crypto.randomBytes(32).toString('base64url');
  fs.writeFileSync(f, t, { mode: 0o600 });
  return t;
}

/** Shows that this server knows the key, without telling it. The start command asks before it sends the key: another program could hold the port. */
export const proof = (key, nonce) => crypto.createHmac('sha256', key).update(`hello ${nonce}`).digest('hex');
// The browser is opened with a code that works once. Other users of a computer can often read command lines, so the key itself must not stand there.
const codes = new Map(), CODE_MS = 600_000;
export function onceCode() { const c = crypto.randomBytes(24).toString('base64url'); for (const [k, t] of codes) if (t < Date.now()) codes.delete(k); codes.set(c, Date.now() + CODE_MS); return c; }
const redeem = (c) => { const until = codes.get(c); codes.delete(c); return !!until && until >= Date.now(); };

async function readJson(req, max = 200_000) {
  const parts = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new AppError('too_large', 413); parts.push(c); }
  if (!n) return {};
  try { const v = JSON.parse(Buffer.concat(parts).toString('utf8')); if (v && typeof v === 'object') return v; } catch { /* below */ }
  throw new AppError('bad_request');
}

/** What movers have named for a draft. There is no other price in the app. */
const priced = (m) => (m.status === 'draft' && !m.missing.length ? { prices: asks.prices(m.id) } : {});
/** The list of movers for the page. The person's own address goes into the request here, and only here: an agent sends from the mailbox it is connected to. */
const asking = (id, lang) => { const s = asks.state(id, lang), typed = readPrivate(id).email, email = asks.mailOk(typed) ? typed : ''; return { ...s, email, mails: Object.fromEntries(Object.entries(s.mails).map(([l, m]) => [l, answerTo(m, email, l)])) }; };
const full = (m) => {
  const shared = toService(m.brief); // what a service would get
  const priv = readPrivate(m.id), lang = m.move.language === 'en' ? 'en' : talk(m.move.from.area); // what movers there read, unless the person wrote in English
  const text = m.offer?.contact ? handover(m.id, m.move, priv, m.offer, lang) : null;
  return { ...m, shared, ...priced(m), private: priv, handover: text, handover_missing: text ? ['name', 'phone', 'from_street', 'from_plz', 'from_city', 'to_street', 'to_plz', 'to_city'].filter((k) => !priv[k] && !(k.endsWith('_plz') && !countries[countryAt(m.move[k.split('_')[0]].area)].zip)) : [] };
};
/** Every place in an answer gets its name in the reader's language, its country and where it is on the map. */
function named(v, lang) {
  if (Array.isArray(v)) return v.map((x) => named(x, lang));
  if (!v || typeof v !== 'object') return v;
  const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, named(x, lang)]));
  if (o.area && typeof o.region === 'string' && regionOf(o.area)) { const r = regionOf(o.area); Object.assign(o, { region: endName(o, lang), country: countryAt(o.area), at: [r.lat, r.lon] }); }
  return o;
}
/** Someone who typed only a German postal code still gets the town in the address. */
const withTown = (p) => { const o = { ...p }; for (const s of ['from', 'to']) if (/^\d{5}$/.test(o[`${s}_plz`] || '') && o[`${s}_city`] === '') o[`${s}_city`] = regionOf(o[`${s}_plz`])?.name || ''; return o; };
const tongue = (req) => /^[a-z]{2}/.exec(req.headers['accept-language'] || '')?.[0] || 'en';
let demo = false;
/** What the page may know. The owner's side is not even mentioned to anyone else. */
const publicSettings = (owner) => { const { hub_url, van_m3 } = settings(); return { hub_url, van_m3, demo, operator: owner, pool: demo || (owner && !remote()) }; };

async function overview(owner, lang) {
  const mine = moves.listMoves(), needs = [];
  for (const m of mine) {
    if (m.status === 'draft') {
      const by = asks.progress(m.id), n = asks.waiting(m.id); // what an agent has sent is counted, not listed
      needs.push(!m.missing.length && by.sent ? { kind: by.offers ? 'offers' : 'sent', id: m.id, count: by.offers || by.sent, answered: by.answered, move: m } : { kind: m.missing.length ? 'finish' : n ? 'replies' : 'send', id: m.id, count: m.missing.length || n, move: m });
    }
    if (m.status === 'offered') needs.push({ kind: 'offer', id: m.id, move: m });
    const waiting = ['open', 'bundled'].includes(m.status);
    if (waiting && m.past) needs.push({ kind: 'past', id: m.id, move: m });
    else if (m.notice?.due && !m.notice.acked) needs.push({ kind: 'notfound', id: m.id, move: m });
    if (m.status === 'confirmed' && !m.past && !m.handed) needs.push({ kind: 'handover', id: m.id, move: m });
  }
  const far = owner && remote();
  // A service that cannot be reached right now must not hide the person's own moves.
  const its = far ? await ask(far, 'GET', '/overview', { lang }).catch(() => ({ needs: [{ kind: 'service_down' }], pool: { open: 0, total: 0 }, saved_km: 0, events: [] })) : owner ? ownerPart() : { needs: [], pool: { open: 0, total: 0 }, saved_km: 0, events: [] };
  const events = all('SELECT * FROM events ORDER BY id DESC LIMIT 60').map(whose).filter((e) => !e.owner);
  return { needs: [...needs, ...its.needs], moves: mine.map((m) => ({ ...m, ...priced(m) })), stopped: off.state(), pool: its.pool, saved_km: its.saved_km, events: [...events, ...its.events].sort((a, b) => b.at.localeCompare(a.at)) };
}
const whose = (e) => ({ ...e, owner: !(moves.CUSTOMER_EVENTS.includes(e.kind) && ['you', 'agent'].includes(e.actor)) });
/** What the owner sees on the first page, about everyone's requests. */
function ownerPart() {
  const needs = [];
  const drafts = one("SELECT count(*) n FROM messages WHERE status='draft'").n, ready = one("SELECT count(*) n FROM messages WHERE status='approved' AND auto IS NULL").n;
  const sug = bundler.state().on ? bundler.vans().filter((p) => p.by_hand || (p.ready && !p.movers)) : ops.suggestions(); // the others go out by themselves
  const soon = ops.requests().filter((r) => r.notice.soon && !r.expired).length;
  if (soon) needs.push({ kind: 'deadline', count: soon });
  if (sug.length) needs.push({ kind: 'bundles', count: sug.length, saved: sug.reduce((a, b) => a + b.saved_km, 0) });
  if (drafts) needs.push({ kind: 'approve', count: drafts });
  if (ready) needs.push({ kind: 'mail', count: ready });
  for (const b of ops.bundles().filter((x) => x.status === 'asking')) { const q = one('SELECT count(*) n FROM quotes WHERE bundle_id=?', b.id).n; if (q) needs.push({ kind: 'quotes', id: b.id, count: q }); }
  const pool = ops.briefs();
  return { needs, pool: { open: pool.filter((b) => b.status === 'open').length, total: pool.length },
    saved_km: ops.bundles().filter((b) => ['confirmed', 'done'].includes(b.status)).reduce((a, b) => a + b.saved_km, 0),
    events: all('SELECT * FROM events ORDER BY id DESC LIMIT 60').map(whose).filter((e) => e.owner) };
}

/** Everyone's requests. Answered only to the owner: the switch set with `npm run owner`, and the key of this computer. */
const OWNER_ONLY = /^\/(requests|replies|bundles|bundler|quotes|movers|messages)(\/|$)/;
const routes = [
  ['GET', '/overview', (_, __, ___, owner, lang) => overview(owner, lang)],
  ['GET', '/catalog', () => ({ rooms: catalog.rooms, items: catalog.items, box_syn: catalog.box_syn, box_m3: catalog.box_m3, small_m3: catalog.small_m3, today: localDay(), countries, zones })],
  ['GET', '/places', (_, __, q) => suggest(q.get('q')?.slice(0, 80), { country: q.get('country') || '', lang: q.get('lang') || 'en' })],
  ['GET', '/settings', (_, __, ___, owner) => publicSettings(owner)],
  ['GET', '/blank', () => full(moves.blank())],
  ['GET', '/moves', () => moves.listMoves()],
  ['POST', '/moves', (_, b) => { const m = moves.createMove(b.move); putPrivate(m.id, withTown(b.private)); return full(m); }],
  // One that cannot be withdrawn does not keep the others from it. What is left is then deleted only here, if the person says so.
  ['DELETE', '/moves', async (_, __, q) => {
    let left;
    for (const { id } of moves.listMoves()) try { await moves.remove(id, { hereOnly: q.get('here') === '1' }); forgetPrivate(id); } catch (e) { left = e; }
    if (left) throw left;
    asks.setMandate(false); moves.forgetEvents(); return { ok: true };
  }],
  ['GET', '/export', () => ({ app: 'bundlemove', version: 1, exported: new Date().toISOString(), moves: moves.exportMoves().map((m) => ({ ...m, private: readPrivate(m.id), movers: asks.saved(m.id) })), events: moves.exportEvents() })],
  ['POST', '/import', (_, b) => {
    if (b.app !== 'bundlemove' || !Array.isArray(b.moves)) throw new AppError('bad_file');
    const added = moves.importMoves(b.moves, b.services);
    for (const m of b.moves) if (added.includes(m?.id)) { putPrivate(m.id, m.private || {}); asks.restore(m.id, m.movers); }
    return { added: added.length };
  }],
  ['GET', '/moves/:id', async ([id], _, q) => full(q.get('refresh') ? await moves.refresh(id) : moves.getMove(id))],
  ['PUT', '/moves/:id', ([id], b) => { const m = b.move ? moves.updateMove(id, b.move) : moves.getMove(id); if (b.private) putPrivate(id, withTown(b.private)); return full(m); }],
  ['DELETE', '/moves/:id', async ([id], _, q) => { await moves.remove(id, { hereOnly: q.get('here') === '1' }); forgetPrivate(id); return { ok: true }; }],
  ['POST', '/moves/:id/send', async ([id], b, _, owner) => { if (b.via === 'self' && !publicSettings(owner).pool) throw new AppError('no_hub', 409); return full(await moves.send(id, b)); }],
  ['POST', '/moves/:id/answer', async ([id], b) => full(await moves.answer(id, b.accept === true))],
  ['POST', '/moves/:id/keep', ([id]) => full(moves.keepLooking(id))],
  ['POST', '/moves/:id/handed', ([id]) => full(moves.handedOver(id))],
  ['POST', '/moves/:id/copy', ([id]) => { const m = moves.copyMove(id); putPrivate(m.id, readPrivate(id)); return full(m); }],
  ['POST', '/moves/:id/reopen', async ([id]) => full(await moves.reopen(id))],
  // The movers the person asks themselves, for this one move.
  ['GET', '/moves/:id/movers', ([id], _, __, ___, lang) => asking(id, lang)],
  ['POST', '/moves/:id/movers', ([id], b, _, __, lang) => { asks.addOwn(id, b); return asking(id, lang); }],
  ['POST', '/moves/:id/movers/find', async ([id], _, __, ___, lang) => { const { added } = await asks.find(id, demo ? asks.invented : undefined); return { ...asking(id, lang), added }; }],
  ['POST', '/moves/:id/movers/asked', ([id], b, _, __, lang) => { asks.markAsked(id, b.ids); return asking(id, lang); }],
  ['PUT', '/moves/:id/movers/:n', ([id, n], b, _, __, lang) => { asks.note(id, n, b); return asking(id, lang); }],
  ['DELETE', '/moves/:id/movers/:n', ([id, n], _, __, ___, lang) => { asks.drop(id, n); return asking(id, lang); }],
  ['POST', '/moves/:id/movers/:n/book', ([id, n]) => { asks.book(id, n); return full(moves.getMove(id)); }],
  ['GET', '/mandate', () => ({ mandate: asks.mandate() })],
  ['PUT', '/mandate', (_, b) => ({ mandate: asks.setMandate(b.on === true) })],
  // The person's own off switch. On again only here, never by an agent.
  ['GET', '/stop', () => ({ stopped: off.state() })],
  ['PUT', '/stop', (_, b) => (b.on === true ? off.stop() : off.start())],
  ['GET', '/recipients', () => asks.recipients()],
  ['GET', '/requests', () => { return { requests: ops.requests(), van_m3: settings().van_m3 }; }],
  ['POST', '/requests/:id/tell', ([id]) => { ops.tellNow(id); return { ok: true }; }],
  ['GET', '/bundles', () => { return { bundles: ops.bundles(), suggestions: bundler.vans(), auto: bundler.state(), briefs: ops.briefs(), van_m3: settings().van_m3 }; }],
  ['POST', '/bundles', (_, b) => { return ops.bundle(ops.createBundle(b.ids)); }],
  ['PUT', '/bundler', (_, b) => { const s = bundler.turn(b.on === true); bundler.wake(); return s; }],
  // What the owner's agent reads and notes. The vans it may write to are those that movers were asked about.
  ['GET', '/replies', () => ({ vans: ops.replies(), mailbox: bundler.state().mailbox })],
  ['POST', '/replies', (_, b) => ops.noteReply(b)],
  ['GET', '/bundles/:id', ([id]) => { return { ...ops.bundle(id), van_m3: settings().van_m3 }; }],
  ['DELETE', '/bundles/:id', ([id]) => { ops.dissolve(id); return { ok: true }; }],
  ['POST', '/bundles/:id/ask', ([id], b) => { return { written: ops.askMovers(id, b.movers) }; }],
  ['POST', '/bundles/:id/quotes', ([id], b) => { ops.addQuote(id, b); return ops.bundle(id); }],
  ['POST', '/bundles/:id/done', ([id]) => { ops.finish(id); return ops.bundle(id); }],
  ['POST', '/quotes/:id/choose', ([id]) => { ops.chooseQuote(id); return { ok: true }; }],
  ['GET', '/movers', () => { return ops.movers(); }],
  ['POST', '/movers', (_, b) => { return { id: ops.saveMover({ ...b, source: 'manual', source_id: null }) }; }],
  ['PUT', '/movers/:id', ([id], b) => { return { id: ops.saveMover(b, id) }; }],
  ['DELETE', '/movers/:id', ([id]) => { ops.removeMover(id); return { ok: true }; }],
  ['POST', '/movers/search', (_, b) => { return ops.searchMovers(b.area, undefined, b.country); }],
  ['GET', '/messages', () => { return ops.messages(); }],
  ['PUT', '/messages/:id', ([id], b) => { ops.moveMessage(id, b); return { ok: true }; }],
];
const hubRoutes = [
  ['GET', '/map', () => hub.publicMap()],
  // For a program that looks whether the service runs. It learns yes or no.
  ['GET', '/health', () => { one('SELECT 1 x FROM briefs LIMIT 1'); return { ok: true }; }],
  ['POST', '/briefs', (_, b) => { const r = hub.receive(b); ring(); bundler.wake(); return r; }],
  ['GET', '/briefs/:id', ([id], _, __, s) => hub.progress(id, s)],
  ['POST', '/briefs/:id/answer', ([id], b, _, s) => hub.answer(id, s, b.accept === true)],
  ['DELETE', '/briefs/:id', ([id], _, __, s) => hub.withdraw(id, s)],
];
/** What the owner's own computer may ask a service for: the owner's pages and the email about new moves, nothing else. */
const farRoutes = [
  ['GET', '/overview', () => ownerPart()],
  ['GET', '/alert', () => ({ to: mailbox()?.to || '' })],
  // Stored only once an example has gone out.
  ['PUT', '/alert', async (_, b) => { const box = check(b); await mail(box, posted(1, box.lang)); saveMailbox(box); return { to: box.to }; }],
  ['DELETE', '/alert', () => { forgetMailbox(); return { to: '' }; }],
  ...routes.filter(([, p]) => OWNER_ONLY.test(p)),
];
function find(table, method, pathname) {
  const parts = pathname.split('/');
  for (const [m, pattern, fn] of table) {
    const p = pattern.split('/');
    if (m !== method || p.length !== parts.length) continue;
    const args = [];
    if (p.every((x, i) => (x.startsWith(':') ? args.push(decodeURIComponent(parts[i])) : x === parts[i]))) return [fn, args];
  }
  return null;
}

// Requests per address and minute, in memory only and forgotten every minute.
let seen = new Map();
const sweep = setInterval(() => { seen = new Map(); }, 60_000); sweep.unref();
const sender = (req) => { const peer = req.socket.remoteAddress || ''; return settings().public_host ? String(req.headers['x-forwarded-for'] || peer).split(',').at(-1).trim() : peer; };
/** One connection has billions of IPv6 addresses. They share their first four groups, so those count. */
const line = (ip) => { if (!ip.includes(':') || ip.includes('.')) return ip; const [a, b] = ip.toLowerCase().split('::').map((x) => (x ? x.split(':') : [])); return (b ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a).slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':'); };
/** So many different senders are remembered. More at once is an attack, and then new ones wait a minute. */
const MOST_SENDERS = 50_000;
function limited(req) {
  const who = line(sender(req)); if (!seen.has(who) && seen.size >= MOST_SENDERS) return true;
  const n = (seen.get(who) || 0) + 1; seen.set(who, n);
  return n > 60;
}
// New requests per address and hour, so that nobody can fill the list. Also in memory only.
let posts = new Map();
const hourly = setInterval(() => { posts = new Map(); }, 3_600_000); hourly.unref();
function flood(req) { const who = line(sender(req)); if (!posts.has(who) && posts.size >= MOST_SENDERS) return true; const n = (posts.get(who) || 0) + 1; posts.set(who, n); return n > 20; }

/** `hubOnly` is the service on its own: no dashboard, under no name. `open` drops the key for the customer's side of the demo. The owner's side needs it there too. The host and origin checks stay. */
export function createServer({ hubOnly = false, token = hubOnly ? '' : dashboardToken(), open = false } = {}) {
  demo = open;
  // A request has to arrive completely within 20 seconds. Otherwise a few computers could hold every connection open.
  return http.createServer({ headersTimeout: 10_000, requestTimeout: 20_000, connectionsCheckingInterval: 5_000 }, async (req, res) => {
    const reply = (status, body) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(body)); };
    try {
      const hostname = String(req.headers.host || '').replace(/:\d+$/, '').toLowerCase();
      const local = ['127.0.0.1', 'localhost', '[::1]'].includes(hostname);
      const url = new URL(req.url, 'http://localhost');
      const bearer = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];

      if (url.pathname.startsWith('/hub/v1/')) {
        const s = settings();
        if (!s.accept_briefs || !(local || (s.public_host && hostname === s.public_host))) throw new AppError('not_found', 404);
        const far = /^\/hub\/v1\/owner(\/.+)$/.exec(url.pathname)?.[1], hash = process.env.BUNDLEMOVE_OWNER || '';
        if (far && s.operator && /^[0-9a-f]{64}$/.test(hash) && bearer && sameSecret(hash, sha256(bearer))) {
          const hit = find(farRoutes, req.method, far); if (!hit) throw new AppError('not_found', 404);
          return reply(200, named(await hit[0](hit[1], ['POST', 'PUT'].includes(req.method) ? await readJson(req) : {}, url.searchParams, true, tongue(req)), tongue(req)));
        }
        // Everything below is open to any website: it needs no cookie, and what is private needs the sender's secret.
        if (!far) for (const [k, v] of [['origin', '*'], ['methods', 'GET, POST, DELETE'], ['headers', 'authorization, content-type'], ['max-age', '86400']]) res.setHeader(k === 'max-age' ? 'access-control-max-age' : `access-control-allow-${k}`, v);
        if (limited(req)) throw new AppError('slow_down', 429);
        if (req.method === 'OPTIONS' && !far) return res.writeHead(204).end();
        const hit = find(hubRoutes, req.method, url.pathname.slice(7));
        if (!hit) throw new AppError('not_found', 404);
        const body = req.method === 'POST' ? await readJson(req, 50_000) : {};
        if (url.pathname === '/hub/v1/briefs' && flood(req)) throw new AppError('slow_down', 429);
        return reply(200, named(hit[0](hit[1], body, null, bearer), tongue(req)));
      }
      // Everything else is for the person at this computer. A foreign host name means DNS rebinding.
      if (!local || hubOnly) throw new AppError('not_found', 404);
      if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) throw new AppError('not_allowed', 403);

      if (url.pathname.startsWith('/api/')) {
        if (req.method === 'GET' && url.pathname === '/api/hello' && /^[\w-]{20,64}$/.test(url.searchParams.get('n') || '') && token) return reply(200, { proof: proof(token, url.searchParams.get('n')) });
        if (req.method === 'POST' && url.pathname === '/api/open') { if (!redeem(String((await readJson(req, 1000)).code))) throw new AppError('locked', 401); return reply(200, { token }); }
        const keyed = !!bearer && sameSecret(bearer, token), owner = keyed && settings().operator;
        if (!open && !keyed) throw new AppError('locked', 401);
        if (req.method === 'POST' && url.pathname === '/api/code') { if (!keyed) throw new AppError('locked', 401); return reply(200, { code: onceCode() }); }
        if (OWNER_ONLY.test(url.pathname.slice(4)) && !owner) throw new AppError('operator_off', 403);
        const hit = find(routes, req.method, url.pathname.slice(4)), far = OWNER_ONLY.test(url.pathname.slice(4)) && remote();
        if (!hit) throw new AppError('not_found', 404);
        const body = ['POST', 'PUT'].includes(req.method) ? await readJson(req, url.pathname === '/api/import' ? 5_000_000 : undefined) : {};
        if (far) return reply(200, await ask(far, req.method, url.pathname.slice(4) + url.search, { body: ['POST', 'PUT'].includes(req.method) ? body : undefined, lang: tongue(req) }));
        const data = await hit[0](hit[1], body, url.searchParams, owner, tongue(req));
        // A copy for another day keeps the names as they are stored; what is shown gets them in the reader's language.
        return reply(200, url.pathname === '/api/export' ? data : named(data, tongue(req)));
      }
      if (req.method !== 'GET') throw new AppError('not_found', 404);
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      if (!/^(?:lang\/)?[a-z0-9.-]+$/i.test(file) || !TYPES[path.extname(file)]) throw new AppError('not_found', 404);
      const data = await fs.promises.readFile(path.join(ROOT, 'web', file)).catch(() => { throw new AppError('not_found', 404); });
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cache-control': 'no-cache' });
      res.end(data);
    } catch (e) {
      if (res.headersSent) return res.destroy();
      // An address that cannot be read, like /%zz, is a wrong address and no fault of ours.
      if (e instanceof URIError || e.code === 'ERR_INVALID_URL') e = new AppError('not_found', 404);
      if (!(e instanceof AppError)) console.error(e);
      reply(e instanceof AppError ? e.status : 500, { error: e instanceof AppError ? e.code : 'broken' });
    }
  });
}
export function listen(server, port) {
  return new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', () => resolve(server.address().port)); });
}
