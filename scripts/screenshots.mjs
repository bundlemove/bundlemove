// npm run screenshots: takes every picture in docs/images from the running demo.
// All people, companies and prices in them are invented.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launch } from './chrome.mjs';
import { findArea, areaName } from '../src/geo.mjs';
import { cleanMove, toBrief } from '../src/move.mjs';
import { newMoveId } from '../src/core.mjs';

const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, 'docs/images'), PORT = 5263;
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-shots-'));
process.env.BUNDLEMOVE_HOME = path.join(home, 'agent');
fs.mkdirSync(OUT, { recursive: true });
const ALL = ['de', 'en', 'ar', 'es', 'fr'], WEB = new Set(['check', 'privacy', 'offer', 'today']); // the website shows these in five languages; the READMEs use German and English
const consent = { share: true, broker: true }, day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
/** Every language shows a move at home: the draft, a move that found no van, one that gets an offer, and somebody else on that route. Everyone here is invented. */
const HOME = {
  de: { cc: 'DE', a: 'Berlin', b: 'München', c: 'Hannover', d: 'Bremen', near: 'Leipzig', zip: ['10437', '80331'], street: ['Musterstraße 12', 'Beispielweg 3'], phone: '0151 23456789', price: 720 },
  en: { cc: 'GB', a: 'London', b: 'Leeds', c: 'Bristol', d: 'Cardiff', near: 'Croydon', zip: ['', ''], street: ['12 Sample Street', '3 Example Road'], phone: '07700 900123', price: 480 },
  es: { cc: 'ES', a: 'Madrid', b: 'Barcelona', c: 'Sevilla', d: 'Málaga', near: 'Getafe', zip: ['', ''], street: ['Calle Ejemplo 12', 'Calle Muestra 3'], phone: '600 000 000', price: 540 },
  fr: { cc: 'FR', a: 'Lyon', b: 'Paris', c: 'Nantes', d: 'Rennes', near: 'Villeurbanne', zip: ['', ''], street: ['12 rue de l’Exemple', '3 rue du Modèle'], phone: '06 00 00 00 00', price: 560 },
  ar: { cc: 'EG', a: 'Cairo', b: 'Alexandria', c: 'Tanta', d: 'Mansoura', near: 'Giza', zip: ['', ''], street: ['شارع المثال 12', 'شارع النموذج 3'], phone: '0100 000 0000', price: 5200 },
};
const chrome = await launch(), jobs = [], homes = [], kids = [];
async function shoot(l, port) {
  const h = HOME[l], data = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-shots-')); homes.push(data);
  fs.writeFileSync(path.join(data, 'settings.json'), JSON.stringify({ accept_briefs: true }));
  const child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'demo', '--no-open'], { env: { ...process.env, PORT: port, BUNDLEMOVE_DEMO_HOME: data }, stdio: ['ignore', 'pipe', 'inherit'] }); kids.push(child);
  await new Promise((r) => child.stdout.on('data', (d) => String(d).includes('Open:') && r()));
  const token = fs.readFileSync(path.join(data, 'dashboard-token'), 'utf8').trim(), base = `http://127.0.0.1:${port}`;
  const api = async (method, p, body) => { const r = await fetch(`${base}/api${p}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); const j = await r.json(); if (!r.ok) throw new Error(`${l} ${p}: ${j.error}`); return j; };
  const flat = (area, floor, lift, building = 'front') => ({ area: findArea(area, { country: h.cc }), country: h.cc, floor, lift, building, carry_m: 10 });
  const sent = async (move) => { const m = await api('POST', '/moves', { move: { ...move, language: l } }); await api('POST', `/moves/${m.id}/send`, { via: 'self', consent }); return m; };
  const draft = await api('POST', '/moves', { move: { from: flat(h.a, 3, 'none', ''), to: flat(h.b, 1, 'small', ''), items: [{ id: 'sofa3', qty: 1 }, { id: 'desk', qty: 1 }], boxes: 10, date_from: day(20), date_to: day(24), language: l }, private: { name: 'Jana Beispiel', phone: h.phone, from_street: h.street[0], to_street: h.street[1], from_plz: h.zip[0], to_plz: h.zip[1], from_city: areaName(findArea(h.a, { country: h.cc }), l), to_city: areaName(findArea(h.b, { country: h.cc }), l) } });
  if (draft.missing.length) throw new Error(`${l}: ${draft.missing}`);
  const late = await sent({ from: flat(h.c, 1, 'none'), to: flat(h.d, 0, 'none', 'house'), items: [{ id: 'desk', qty: 1 }, { id: 'bookcase', qty: 2 }], boxes: 4, date_from: day(15), date_to: day(16) });
  await api('POST', `/requests/${late.id}/tell`, {}); await api('GET', `/moves/${late.id}?refresh=1`);
  const mine = await sent({ from: flat(h.a, 3, 'none', 'back'), to: flat(h.b, 1, 'small'), items: [{ id: 'sofa2', qty: 1 }, { id: 'desk', qty: 1 }], boxes: 8, date_from: day(17), date_to: day(21) });
  // Somebody else, whose app sends to this one.
  const other = newMoveId(), brief = toBrief(other, cleanMove({ from: flat(h.near, 1, 'small'), to: flat(h.b, 2, 'none'), items: [{ id: 'sofa3', qty: 1 }], boxes: 6, date_from: day(17), date_to: day(21) }));
  const r = await fetch(`${base}/hub/v1/briefs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ brief, key: 'a'.repeat(64) }) }); if (!r.ok) throw new Error(`${l}: ${await r.text()}`);
  // The owner's key stays on 127.0.0.1; at localhost the page is what a customer sees.
  const session = async (scheme, owner) => {
    const p = await chrome.page(); await p.size(1240, 900, 1.5); await p.scheme(scheme); const at = owner ? `${base}/#token=${token}` : `http://localhost:${port}/`;
    await p.goto(at); await p.until("document.querySelector('h1')"); await p.run(`localStorage.setItem('country','${h.cc}')`); await p.goto('about:blank'); await p.goto(at); await p.until("document.querySelector('h1')");
    await p.run(`(()=>{const s=document.querySelector('#lang');s.value='${l}';s.dispatchEvent(new Event('change'))})()`); await p.until(`document.documentElement.lang==='${l}'`);
    return async (name, hash, ready) => {
      if (!['de', 'en'].includes(l) && !WEB.has(name)) return;
      await p.run(`location.hash='${hash}'`); await p.until(`document.querySelector('${ready}')`); await new Promise((r) => setTimeout(r, 150)); await p.run('document.activeElement?.blur()');
      const height = Math.min(1100, Math.ceil(await p.run("Math.max(...[...document.querySelectorAll('main .card, main .btn')].map(e=>e.getBoundingClientRect().bottom+scrollY))")) + 34);
      jobs.push([`${name}-${l}-${scheme}`, await p.shot(null, { x: 0, y: 0, width: 1240, height }), height]);
    };
  };
  const both = await Promise.all(['light', 'dark'].map((x) => session(x))), each = (...a) => Promise.all(both.map((snap) => snap(...a)));
  await each('check', `#move/${draft.id}`, '#next'); await each('privacy', `#send/${draft.id}`, '#c1'); await each('notice', `#move/${late.id}`, '#keep');
  if (['de', 'en'].includes(l)) for (const snap of await Promise.all(['light', 'dark'].map((x) => session(x, true)))) { await snap('requests', '#requests', '#rows tr'); await snap('bundle', '#bundle/1', '.stops'); }
  await api('DELETE', `/moves/${draft.id}`); await each('today', '#today', '[data-del]');
  // Now play the user's own move through to an offer.
  const b = await api('POST', '/bundles', { ids: [mine.id, other] }), mover = await api('POST', '/movers', { name: { de: 'Beispiel Umzüge', en: 'Example Movers', es: 'Mudanzas Ejemplo', fr: 'Déménagements Exemple', ar: 'شركة المثال للنقل' }[l], area: h.a, country: h.cc, email: 'mover@example.com', insured: true });
  await api('POST', `/bundles/${b.id}/ask`, { movers: [mover.id] });
  const q = await api('POST', `/bundles/${b.id}/quotes`, { mover_id: mover.id, euros: h.price, day: b.date_from, insured: true });
  await api('POST', `/quotes/${q.quotes[0].id}/choose`, {}); await api('GET', `/moves/${mine.id}?refresh=1`);
  await each('offer', `#move/${mine.id}`, '#yes');
}
await Promise.all(ALL.map((l, i) => shoot(l, PORT + i)));

// What the agent sees, built from the MCP server's real answer.
const { handle } = await import('../src/mcp.mjs');
const TALK = {
  de: ['Ich muss ein Sofa und sechs Kartons aus Berlin, dritter Stock ohne Aufzug, nach München bringen, irgendwann zwischen dem 15. und 19. Januar.', (e) => `Notiert: Sofa und 6 Kartons, ${String(e.volume_m3).replace('.', ',')} m³, Berlin – München, 15. bis 19. Januar.<br>Geteilt kostet das nach Richtpreisen etwa <b>${e.low} bis ${e.high} €</b>, ein eigener Transporter ab etwa ${e.own_van_from} €.`, 'Noch zwei Fragen: In welchem Stock ist die neue Wohnung in München, und gibt es dort einen Aufzug?', 'Schreiben Sie Claude …'],
  en: ['I need to get a sofa and six boxes from London, third floor without a lift, to Leeds, any day between 15 and 19 January.', (e) => `Got it: a sofa and 6 boxes, ${e.volume_m3} m³, London to Leeds, 15 to 19 January.<br>As a rough calculation, sharing a van costs about <b>£${e.low} to £${e.high}</b>. A van of your own starts at about £${e.own_van_from}.`, 'Two more questions: which floor is the new flat in Leeds on, and is there a lift?', 'Message Claude …'],
};
const agent = {};
for (const l of ['de', 'en']) { agent[l] = JSON.parse(handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'start_move', arguments: { said: TALK[l][0] } } }).result.content[0].text); const { from, to } = agent[l].move; if (from.floor !== 3 || to.floor !== null || agent[l].estimate.currency !== (l === 'de' ? 'EUR' : 'GBP')) throw new Error(`the picture of the chat no longer fits: ${JSON.stringify(agent[l].move)}`); }

const free = await Promise.all([1, 2, 3, 4].map(async () => { const f = await chrome.page(); await f.goto('about:blank'); await f.clear(); return f; }));
const drawing = [], waiting = [];
const take = () => (free.length ? free.pop() : new Promise((r) => waiting.push(r)));
const give = (f) => (waiting.length ? waiting.shift()(f) : free.push(f));
const b64 = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
const font = 'font-family:system-ui,Segoe UI,Roboto,sans-serif';
const draw = (...a) => drawing.push(drawOne(...a));
const drawOne = async (file, w, h, markup, bg) => {
  const f = await take();
  await f.size(w, h, 1.5);
  await f.run(`document.documentElement.style.background=${JSON.stringify(bg || 'transparent')};document.body.style.margin=0;document.body.innerHTML=${JSON.stringify(markup)}`);
  await f.until('[...document.images].every(i=>i.complete&&i.naturalWidth)');
  await f.shot(path.join(OUT, file));
  give(f);
};
for (const [name, buf, h] of jobs) {
  if (/^today-(ar|es|fr)/.test(name)) continue; // only needed for the social picture
  const dark = name.endsWith('dark'), bar = dark ? '#2a1e40' : '#e9e3f1', ink = dark ? '#b3a9c7' : '#5d5873';
  draw(`${name}.png`, 1320, h + 124, `<div style="margin:30px 40px 50px;border-radius:14px;overflow:hidden;box-shadow:0 18px 40px #1b123040,0 0 0 1px ${dark ? '#4a3a66' : '#cfc6de'}"><div style="height:44px;background:${bar};display:flex;align-items:center;gap:8px;padding:0 16px;${font};font-size:13px;color:${ink}">${'<i style="width:12px;height:12px;border-radius:50%;background:#a99bc2"></i>'.repeat(3)}<span style="margin:auto;padding:4px 60px;border-radius:7px;background:${dark ? '#150f22' : '#fff'}">127.0.0.1:5252</span><span style="width:52px"></span></div><img src="${b64(buf)}" style="display:block;width:1240px;height:${h}px"></div>`);
}
for (const l of ['de', 'en']) for (const dark of [false, true]) {
  const [said, got, ask, ph] = TALK[l], c = dark ? { bg: '#262624', card: '#30302e', user: '#141413', ink: '#f5f4ee', soft: '#a6a49b', line: '#45443f' } : { bg: '#faf9f5', card: '#fff', user: '#efece2', ink: '#1f1e1b', soft: '#75736a', line: '#dedbd0' };
  draw(`agent-${l}-${dark ? 'dark' : 'light'}.png`, 1000, 520, `<div style="margin:24px 34px;height:462px;box-sizing:border-box;border-radius:14px;box-shadow:0 14px 32px #1b123035,0 0 0 1px ${c.line};background:${c.bg};color:${c.ink};${font};font-size:17px;line-height:1.5;padding:30px 44px;display:flex;flex-direction:column"><div style="align-self:end;max-width:560px;background:${c.user};border-radius:16px;padding:12px 18px">${said}</div><div style="margin:20px 0 12px;font-size:14px;color:${c.soft};border:1px solid ${c.line};border-radius:9px;padding:6px 12px;align-self:start">bundlemove · start_move</div><div>${got(agent[l].estimate)}</div><div style="margin-top:10px">${ask}</div><div style="margin-top:auto;border:1px solid ${c.line};background:${c.card};border-radius:14px;padding:12px 18px;color:${c.soft}">${ph}</div></div>`);
}
const logo = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, 'web/logo.svg')).toString('base64')}`;
const hero = (l) => b64(jobs.find(([n]) => n === `today-${l}-light`)[1]);
for (const [l, h, p] of [['en', 'Share the van.<br>Split the cost.', 'The open-source moving app for every country. Your name and address stay on your computer.'], ['de', 'Transporter teilen.<br>Kosten teilen.', 'Die Open-Source-App für Beiladungen, in jedem Land. Name und Adresse bleiben auf Ihrem Computer.'],
  ['ar', 'شاحنة واحدة.<br>والتكلفة مشتركة.', 'تطبيق مفتوح المصدر لنقل الأثاث في كل بلد. الاسم والعنوان يبقيان على حاسوبك.'], ['es', 'Una furgoneta.<br>Gastos compartidos.', 'La app de código abierto para mudanzas pequeñas en cualquier país. Su nombre y su dirección se quedan en su ordenador.'], ['fr', 'Un seul fourgon.<br>Des frais partagés.', 'L’appli open source des petits déménagements, dans tous les pays. Votre nom et votre adresse restent sur votre ordinateur.']])
  draw(`social-${l}.png`, 1280, 640, `<div style="width:1280px;height:640px;background:#401966;color:#fff;${font};position:relative;overflow:hidden"><div style="position:absolute;left:70px;top:70px;width:490px"><div style="display:flex;align-items:center;gap:16px;font-size:34px;font-weight:700"><img src="${logo}" style="width:76px">Bundlemove</div><div style="font-size:58px;line-height:1.1;font-weight:750;letter-spacing:${l === 'ar' ? 0 : '-1.5px'};margin-top:76px"${l === 'ar' ? ' dir="rtl"' : ''}>${h}</div><div${l === 'ar' ? ' dir="rtl"' : ''} style="font-size:25px;line-height:1.4;margin-top:28px;color:#e4d8f3">${p}</div></div><img src="${hero(l)}" style="position:absolute;left:620px;top:80px;width:1000px;border-radius:14px;box-shadow:0 20px 60px #0008"></div>`, '#401966');
await Promise.all(drawing);
await chrome.close(); await Promise.all(kids.map((c) => { c.kill(); return new Promise((r) => (c.exitCode !== null || c.signalCode ? r() : c.once('exit', r))); }));
(await import('../src/db.mjs')).closeDb(); (await import('../src/vault.mjs')).closeVault();
for (const h of [home, ...homes]) fs.rmSync(h, { recursive: true, force: true });
console.log(`${fs.readdirSync(OUT).length} pictures in docs/images`);
