// npm run screenshots: takes every picture in docs/images from the running demo.
// All people, companies and prices in them are invented.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { launch } from './chrome.mjs';
import { understand } from '../src/dictation.mjs';

const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, 'docs/images'), PORT = 5263;
const home = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-shots-'));
process.env.BUNDLEMOVE_HOME = path.join(home, 'agent');
fs.mkdirSync(OUT, { recursive: true });
const child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'demo', '--no-open'], { env: { ...process.env, PORT, BUNDLEMOVE_DEMO_HOME: home }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((r) => child.stdout.on('data', (d) => String(d).includes('Open:') && r()));
const token = fs.readFileSync(path.join(home, 'dashboard-token'), 'utf8').trim(), base = `http://127.0.0.1:${PORT}`;
const api = async (method, p, body) => { const r = await fetch(`${base}/api${p}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); const j = await r.json(); if (!r.ok) throw new Error(`${p}: ${j.error}`); return j; };

const SAY = {
  de: 'Ich bin Jana Beispiel, 0151 23456789. Ein Sofa, ein Schreibtisch und zehn Kartons aus der Musterstraße 12, 10437 Berlin, dritter Stock ohne Aufzug, nach München, erster Stock mit kleinem Aufzug. Irgendwann zwischen dem 15. und 19. Januar.',
  en: 'I am Jana Beispiel, 0151 23456789. A sofa, a desk and ten boxes from Musterstraße 12, 10437 Berlin, third floor without a lift, to Munich, first floor with a small lift. Any day between 15 and 19 January.',
};
// The website shows these pictures in five languages; the READMEs use German and English.
const ALL = ['de', 'en', 'ar', 'es', 'fr'], WEB = new Set(['check', 'privacy', 'offer', 'today']);
const draft = {};
for (const l of ['de', 'en']) { const u = understand(SAY[l]); const m = await api('POST', '/moves', { move: { ...u.move, language: l }, private: u.private }); if (m.missing.length) throw new Error(`demo text ${l} leaves gaps: ${m.missing}`); draft[l] = m.id; }

for (const l of ALL) draft[l] ??= draft.de;

// The customer's side starts empty, so its pictures need moves of their own: one that found no van, and one that gets an offer.
const consent = { share: true, broker: true }, day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const flat = (area, floor, lift, building = 'front') => ({ area, floor, lift, building, carry_m: 10 });
const sent = async (move) => { const m = await api('POST', '/moves', { move }); await api('POST', `/moves/${m.id}/send`, { via: 'self', consent }); return m; };
const late = await sent({ from: flat('30159', 1, 'none'), to: flat('28195', 0, 'none', 'house'), items: [{ id: 'desk', qty: 1 }, { id: 'bookcase', qty: 2 }], boxes: 4, date_from: day(15), date_to: day(16) });
await api('POST', `/requests/${late.id}/tell`, {}); await api('GET', `/moves/${late.id}?refresh=1`);
const mine = await sent({ from: flat('10437', 3, 'none', 'back'), to: flat('80331', 1, 'small'), items: [{ id: 'sofa2', qty: 1 }, { id: 'desk', qty: 1 }], boxes: 8, date_from: day(17), date_to: day(21) });
const chrome = await launch();
const jobs = [];
// The owner's key stays on 127.0.0.1; at localhost the page is what a customer sees.
async function session(l, scheme, owner) {
  const p = await chrome.page(); await p.size(1240, 900, 1.5); await p.scheme(scheme);
  await p.goto(owner ? `${base}/#token=${token}` : `http://localhost:${PORT}/`); await p.until("document.querySelector('h1')");
  await p.run(`(()=>{const s=document.querySelector('#lang');s.value='${l}';s.dispatchEvent(new Event('change'))})()`); await p.until(`document.documentElement.lang==='${l}'`);
  return async (name, hash, { ready, before, max = 1100 } = {}) => {
    if (!SAY[l] && !WEB.has(name)) return;
    await p.run(`location.hash='${hash}'`); await p.until(`document.querySelector('${ready}')`); await new Promise((r) => setTimeout(r, 150));
    if (before) await p.run(before);
    await p.run("document.activeElement?.blur()");
    const height = Math.min(max, Math.ceil(await p.run("Math.max(...[...document.querySelectorAll('main .card, main .btn')].map(e=>e.getBoundingClientRect().bottom+scrollY))")) + 34);
    const buf = await p.shot(null, { x: 0, y: 0, width: 1240, height });
    jobs.push([`${name}-${l}-${scheme}`, buf, height]);
  };
}
const each = (fn, owner) => Promise.all((owner ? ['de', 'en'] : ALL).flatMap((l) => ['light', 'dark'].map(async (s) => fn(await session(l, s, owner), l))));
const { suggestions } = await api('GET', '/bundles'), fit = suggestions.find((x) => x.members.includes(mine.id));
if (!fit) throw new Error('nothing to share a van with');
await each(async (snap, l) => {
  await snap('check', `#move/${draft[l]}`, { ready: '#next' });
  await snap('privacy', `#send/${draft[l]}`, { ready: '#c1' });
  await snap('notice', `#move/${late.id}`, { ready: '#keep' });
});
await each(async (snap) => {
  await snap('requests', '#requests', { ready: '#rows tr' });
  await snap('bundle', '#bundle/1', { ready: '.stops' });
}, true);
for (const l of ['de', 'en']) await api('DELETE', `/moves/${draft[l]}`);
await each((snap) => snap('today', '#today', { ready: '[data-del]' }));
// Now play the user's own move through to an offer.
const b = await api('POST', '/bundles', { ids: fit.members }), mover = b.movers.find((m) => m.insured) || b.movers[0];
await api('POST', `/bundles/${b.id}/ask`, { movers: [mover.id] });
const q = await api('POST', `/bundles/${b.id}/quotes`, { mover_id: mover.id, euros: 720, day: b.date_from, insured: true });
await api('POST', `/quotes/${q.quotes[0].id}/choose`, {}); await api('GET', `/moves/${mine.id}?refresh=1`);
await each((snap) => snap('offer', `#move/${mine.id}`, { ready: '#yes' }));

// What the agent sees, built from the MCP server's real answer.
const { handle } = await import('../src/mcp.mjs');
const agent = {};
for (const l of ['de', 'en']) agent[l] = JSON.parse(handle({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'start_move', arguments: { said: l === 'de' ? 'Ich muss ein Sofa und sechs Kartons von Berlin nach München bringen, dritter Stock ohne Aufzug, irgendwann zwischen dem 15. und 19. Januar.' : 'I need to get a sofa and six boxes from Berlin to Munich, third floor without a lift, any day between 15 and 19 January.' } } }).result.content[0].text);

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
const TALK = {
  de: ['Ich muss ein Sofa und sechs Kartons von Berlin nach München bringen, dritter Stock ohne Aufzug, irgendwann zwischen dem 15. und 19. Januar.', (e) => `Notiert: Sofa und 6 Kartons, ${String(e.volume_m3).replace('.', ',')} m³, Berlin – München, 15. bis 19. Januar.<br>Geteilt kostet das nach Richtpreisen etwa <b>${e.low} bis ${e.high} €</b>, ein eigener Transporter ab etwa ${e.own_van_from} €.`, 'Noch zwei Fragen: In welchem Stock ist die neue Wohnung in München, und gibt es dort einen Aufzug?', 'Schreiben Sie Claude …'],
  en: ['I need to get a sofa and six boxes from Berlin to Munich, third floor without a lift, any day between 15 and 19 January.', (e) => `Got it: a sofa and 6 boxes, ${e.volume_m3} m³, Berlin to Munich, 15 to 19 January.<br>By guide prices, sharing a van costs about <b>€${e.low} to €${e.high}</b>. A van of your own starts at about €${e.own_van_from}.`, 'Two more questions: which floor is the new flat in Munich on, and is there a lift?', 'Message Claude …'],
};
for (const l of ['de', 'en']) for (const dark of [false, true]) {
  const [said, got, ask, ph] = TALK[l], c = dark ? { bg: '#262624', card: '#30302e', user: '#141413', ink: '#f5f4ee', soft: '#a6a49b', line: '#45443f' } : { bg: '#faf9f5', card: '#fff', user: '#efece2', ink: '#1f1e1b', soft: '#75736a', line: '#dedbd0' };
  draw(`agent-${l}-${dark ? 'dark' : 'light'}.png`, 1000, 520, `<div style="margin:24px 34px;height:462px;box-sizing:border-box;border-radius:14px;box-shadow:0 14px 32px #1b123035,0 0 0 1px ${c.line};background:${c.bg};color:${c.ink};${font};font-size:17px;line-height:1.5;padding:30px 44px;display:flex;flex-direction:column"><div style="align-self:end;max-width:560px;background:${c.user};border-radius:16px;padding:12px 18px">${said}</div><div style="margin:20px 0 12px;font-size:14px;color:${c.soft};border:1px solid ${c.line};border-radius:9px;padding:6px 12px;align-self:start">bundlemove · start_move</div><div>${got(agent[l].estimate_eur)}</div><div style="margin-top:10px">${ask}</div><div style="margin-top:auto;border:1px solid ${c.line};background:${c.card};border-radius:14px;padding:12px 18px;color:${c.soft}">${ph}</div></div>`);
}
const logo = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, 'web/logo.svg')).toString('base64')}`;
const hero = (l) => b64(jobs.find(([n]) => n === `today-${l}-light`)[1]);
for (const [l, h, p] of [['en', 'Share the van.<br>Split the cost.', 'Open-source Beiladung for Germany. Your name and address stay on your computer.'], ['de', 'Transporter teilen.<br>Kosten teilen.', 'Beiladung für Deutschland, Open Source. Name und Adresse bleiben auf Ihrem Computer.'],
  ['ar', 'شاحنة واحدة.<br>والتكلفة مشتركة.', 'نقل الأثاث داخل ألمانيا، مفتوح المصدر. الاسم والعنوان يبقيان على حاسوبك.'], ['es', 'Una furgoneta.<br>Gastos compartidos.', 'Mudanzas pequeñas en Alemania, código abierto. Su nombre y su dirección se quedan en su ordenador.'], ['fr', 'Un seul fourgon.<br>Des frais partagés.', 'Petits déménagements en Allemagne, open source. Votre nom et votre adresse restent sur votre ordinateur.']])
  draw(`social-${l}.png`, 1280, 640, `<div style="width:1280px;height:640px;background:#401966;color:#fff;${font};position:relative;overflow:hidden"><div style="position:absolute;left:70px;top:70px;width:490px"><div style="display:flex;align-items:center;gap:16px;font-size:34px;font-weight:700"><img src="${logo}" style="width:76px">Bundlemove</div><div style="font-size:58px;line-height:1.1;font-weight:750;letter-spacing:${l === 'ar' ? 0 : '-1.5px'};margin-top:76px"${l === 'ar' ? ' dir="rtl"' : ''}>${h}</div><div${l === 'ar' ? ' dir="rtl"' : ''} style="font-size:25px;line-height:1.4;margin-top:28px;color:#e4d8f3">${p}</div></div><img src="${hero(l)}" style="position:absolute;left:620px;top:80px;width:1000px;border-radius:14px;box-shadow:0 20px 60px #0008"></div>`, '#401966');
await Promise.all(drawing);
await chrome.close(); child.kill(); await new Promise((r) => (child.exitCode !== null || child.signalCode ? r() : child.once('exit', r)));
(await import('../src/db.mjs')).closeDb(); (await import('../src/vault.mjs')).closeVault();
fs.rmSync(home, { recursive: true, force: true });
console.log(`${fs.readdirSync(OUT).length} pictures in docs/images`);
