// The dashboard's API and, if switched on, the public hub. One Node process,
// no dependencies. It listens on this computer only.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { AppError, ROOT, catalog, regions, ensureHome, sameSecret, localDay } from './core.mjs';
import { settings, saveSettings } from './settings.mjs';
import { all, one } from './db.mjs';
import { understand } from './dictation.mjs';
import { understandWithAi, provider } from './ai.mjs';
import { readPrivate, putPrivate, forgetPrivate } from './vault.mjs';
import { handover } from './messages.mjs';
import * as moves from './moves.mjs';
import * as ops from './operate.mjs';
import * as hub from './hub.mjs';

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

export function dashboardToken() {
  const f = path.join(ensureHome(), 'dashboard-token');
  try { const t = fs.readFileSync(f, 'utf8').trim(); if (t.length >= 32) return t; } catch { /* first start */ }
  const t = crypto.randomBytes(32).toString('base64url');
  fs.writeFileSync(f, t, { mode: 0o600 });
  return t;
}

async function readJson(req, max = 200_000) {
  const parts = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > max) throw new AppError('too_large', 413); parts.push(c); }
  if (!n) return {};
  try { const v = JSON.parse(Buffer.concat(parts).toString('utf8')); if (v && typeof v === 'object') return v; } catch { /* below */ }
  throw new AppError('bad_request');
}

const full = (m) => {
  const priv = readPrivate(m.id), lang = m.move.language;
  const text = m.offer?.contact ? handover(m.id, m.move, priv, m.offer, lang) : null;
  return { ...m, private: priv, handover: text, handover_missing: text ? ['name', 'phone', 'from_street', 'from_plz', 'from_city', 'to_street', 'to_plz', 'to_city'].filter((k) => !priv[k]) : [] };
};
let demo = false;
const publicSettings = () => { const p = provider(); return { ...settings(), ai_ready: p?.name || null, demo }; };

function overview() {
  const s = settings(), mine = moves.listMoves(), needs = [];
  for (const m of mine) {
    if (m.status === 'draft') needs.push({ kind: m.missing.length ? 'finish' : 'send', id: m.id, count: m.missing.length, move: m });
    if (m.status === 'offered') needs.push({ kind: 'offer', id: m.id, move: m });
    if (m.notice?.due && !m.notice.acked) needs.push({ kind: 'notfound', id: m.id, move: m });
    if (m.status === 'confirmed') needs.push({ kind: 'handover', id: m.id, move: m });
  }
  if (s.operator) {
    const drafts = one("SELECT count(*) n FROM messages WHERE status='draft'").n, ready = one("SELECT count(*) n FROM messages WHERE status='approved'").n;
    const sug = ops.suggestions();
    const soon = ops.requests().filter((r) => r.notice.soon && !r.expired).length;
    if (soon) needs.push({ kind: 'deadline', count: soon });
    if (sug.length) needs.push({ kind: 'bundles', count: sug.length, saved: sug.reduce((a, b) => a + b.saved_km, 0) });
    if (drafts) needs.push({ kind: 'approve', count: drafts });
    if (ready) needs.push({ kind: 'mail', count: ready });
    for (const b of ops.bundles().filter((x) => x.status === 'asking')) { const q = one('SELECT count(*) n FROM quotes WHERE bundle_id=?', b.id).n; if (q) needs.push({ kind: 'quotes', id: b.id, count: q }); }
  }
  const pool = s.operator ? ops.briefs() : [];
  return { needs, moves: mine, pool: { open: pool.filter((b) => b.status === 'open').length, total: pool.length },
    saved_km: ops.bundles().filter((b) => ['confirmed', 'done'].includes(b.status)).reduce((a, b) => a + b.saved_km, 0),
    events: all('SELECT * FROM events ORDER BY id DESC LIMIT 60') };
}

const need = (s) => { if (!settings()[s]) throw new AppError('operator_off', 403); };
const routes = [
  ['GET', '/overview', () => overview()],
  ['GET', '/catalog', () => ({ rooms: catalog.rooms, items: catalog.items.map(({ syn, ...i }) => i), box_m3: catalog.box_m3, small_m3: catalog.small_m3, today: localDay(), regions })],
  ['GET', '/settings', () => publicSettings()],
  ['PUT', '/settings', (_, b) => { saveSettings(b); return publicSettings(); }],
  ['POST', '/understand', (_, b) => understand(b.text)],
  ['POST', '/understand-ai', (_, b) => understandWithAi(b.text)],
  ['GET', '/moves', () => moves.listMoves()],
  ['POST', '/moves', (_, b) => { const m = moves.createMove(b.move); putPrivate(m.id, b.private); return full(m); }],
  ['GET', '/moves/:id', async ([id], _, q) => full(q.get('refresh') ? await moves.refresh(id) : moves.getMove(id))],
  ['PUT', '/moves/:id', ([id], b) => { const m = b.move ? moves.updateMove(id, b.move) : moves.getMove(id); if (b.private) putPrivate(id, b.private); return full(m); }],
  ['DELETE', '/moves/:id', async ([id], _, q) => { await moves.remove(id, { hereOnly: q.get('here') === '1' }); forgetPrivate(id); return { ok: true }; }],
  ['POST', '/moves/:id/send', async ([id], b) => full(await moves.send(id, b))],
  ['POST', '/moves/:id/answer', async ([id], b) => full(await moves.answer(id, b.accept === true))],
  ['POST', '/moves/:id/keep', ([id]) => full(moves.keepLooking(id))],
  ['POST', '/moves/:id/reopen', async ([id]) => full(await moves.reopen(id))],
  ['GET', '/requests', () => { need('operator'); return { requests: ops.requests(), van_m3: settings().van_m3 }; }],
  ['POST', '/requests/:id/tell', ([id]) => { need('operator'); ops.tellNow(id); return { ok: true }; }],
  ['GET', '/bundles', () => { need('operator'); return { bundles: ops.bundles(), suggestions: ops.suggestions(), briefs: ops.briefs(), van_m3: settings().van_m3 }; }],
  ['POST', '/bundles', (_, b) => { need('operator'); return ops.bundle(ops.createBundle(b.ids)); }],
  ['GET', '/bundles/:id', ([id]) => { need('operator'); return { ...ops.bundle(id), van_m3: settings().van_m3 }; }],
  ['DELETE', '/bundles/:id', ([id]) => { need('operator'); ops.dissolve(id); return { ok: true }; }],
  ['POST', '/bundles/:id/ask', ([id], b) => { need('operator'); return { written: ops.askMovers(id, b.movers) }; }],
  ['POST', '/bundles/:id/quotes', ([id], b) => { need('operator'); ops.addQuote(id, b); return ops.bundle(id); }],
  ['POST', '/bundles/:id/done', ([id]) => { need('operator'); ops.finish(id); return ops.bundle(id); }],
  ['POST', '/quotes/:id/choose', ([id]) => { need('operator'); ops.chooseQuote(id); return { ok: true }; }],
  ['GET', '/movers', () => { need('operator'); return ops.movers(); }],
  ['POST', '/movers', (_, b) => { need('operator'); return { id: ops.saveMover({ ...b, source: 'manual', source_id: null }) }; }],
  ['PUT', '/movers/:id', ([id], b) => { need('operator'); return { id: ops.saveMover(b, id) }; }],
  ['DELETE', '/movers/:id', ([id]) => { need('operator'); ops.removeMover(id); return { ok: true }; }],
  ['POST', '/movers/search', (_, b) => { need('operator'); return ops.searchMovers(b.area); }],
  ['GET', '/messages', () => { need('operator'); return ops.messages(); }],
  ['PUT', '/messages/:id', ([id], b) => { need('operator'); ops.moveMessage(id, b); return { ok: true }; }],
];
const hubRoutes = [
  ['POST', '/briefs', (_, b) => hub.receive(b)],
  ['GET', '/briefs/:id', ([id], _, __, s) => hub.progress(id, s)],
  ['POST', '/briefs/:id/answer', ([id], b, _, s) => hub.answer(id, s, b.accept === true)],
  ['DELETE', '/briefs/:id', ([id], _, __, s) => hub.withdraw(id, s)],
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
function limited(req) {
  const peer = req.socket.remoteAddress || '';
  const who = settings().public_host ? String(req.headers['x-forwarded-for'] || peer).split(',').at(-1).trim() : peer;
  const n = (seen.get(who) || 0) + 1; seen.set(who, n);
  return n > 60;
}

/** `open` drops the key, for the demo and its invented data. The host and origin checks stay. */
export function createServer({ token = dashboardToken(), open = false } = {}) {
  demo = open;
  return http.createServer(async (req, res) => {
    const reply = (status, body) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); res.end(JSON.stringify(body)); };
    try {
      const hostname = String(req.headers.host || '').replace(/:\d+$/, '').toLowerCase();
      const local = ['127.0.0.1', 'localhost', '[::1]'].includes(hostname);
      const url = new URL(req.url, 'http://localhost');
      const bearer = /^Bearer (.+)$/.exec(req.headers.authorization || '')?.[1];

      if (url.pathname.startsWith('/hub/v1/')) {
        const s = settings();
        if (!s.accept_briefs || !(local || (s.public_host && hostname === s.public_host))) throw new AppError('not_found', 404);
        if (limited(req)) throw new AppError('slow_down', 429);
        const hit = find(hubRoutes, req.method, url.pathname.slice(7));
        if (!hit) throw new AppError('not_found', 404);
        const body = req.method === 'POST' ? await readJson(req, 50_000) : {};
        return reply(200, hit[0](hit[1], body, null, bearer));
      }
      // Everything else is for the person at this computer. A foreign host name means DNS rebinding.
      if (!local) throw new AppError('not_found', 404);
      if (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) throw new AppError('not_allowed', 403);

      if (url.pathname.startsWith('/api/')) {
        if (!open && (!bearer || !sameSecret(bearer, token))) throw new AppError('locked', 401);
        const hit = find(routes, req.method, url.pathname.slice(4));
        if (!hit) throw new AppError('not_found', 404);
        const body = ['POST', 'PUT'].includes(req.method) ? await readJson(req) : {};
        return reply(200, await hit[0](hit[1], body, url.searchParams));
      }
      if (req.method !== 'GET') throw new AppError('not_found', 404);
      const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      if (!/^[a-z0-9.-]+$/i.test(file) || !TYPES[path.extname(file)]) throw new AppError('not_found', 404);
      const data = await fs.promises.readFile(path.join(ROOT, 'web', file)).catch(() => { throw new AppError('not_found', 404); });
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)], 'content-security-policy': CSP, 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'cache-control': 'no-cache' });
      res.end(data);
    } catch (e) {
      if (res.headersSent) return res.destroy();
      if (!(e instanceof AppError)) console.error(e);
      reply(e instanceof AppError ? e.status : 500, { error: e instanceof AppError ? e.code : 'broken' });
    }
  });
}
export function listen(server, port) {
  return new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', () => resolve(server.address().port)); });
}
