import { t, setLang, setRegion, getLang, locale, itemIn, LANGS, TEXT } from './i18n.js';

// ---- basics
const $ = (s, el = document) => el.querySelector(s);
const main = $('#main');
/** Tagged template that escapes every value. `raw()` marks markup we built ourselves. */
class Raw { constructor(s) { this.s = s; } }
const raw = (s) => new Raw(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const put = (v) => (v instanceof Raw ? v.s : Array.isArray(v) ? v.map(put).join('') : v === false || v === null || v === undefined ? '' : esc(v));
const html = (s, ...v) => raw(s.reduce((a, x, i) => a + x + (i < v.length ? put(v[i]) : ''), ''));

const hashToken = /^#token=([\w-]+)$/.exec(location.hash)?.[1];
// Kept for this address only, so a link your agent gives you opens without the key in it.
if (hashToken) { localStorage.setItem('token', hashToken); history.replaceState(null, '', location.pathname); }
// The start command opens the page with a code that works once and is exchanged for the key here.
const code = /^#once=([\w-]+)$/.exec(location.hash)?.[1];
if (code) { history.replaceState(null, '', location.pathname); try { const r = await fetch('/api/open', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code }) }); if (r.ok) localStorage.setItem('token', (await r.json()).token); } catch { /* then the page says how to open it */ } }
const token = localStorage.getItem('token') || '';
let unlocked = false;

async function api(method, path, body) {
  let res, data;
  try { res = await fetch(`/api${path}`, { method, headers: { authorization: `Bearer ${token}`, 'accept-language': getLang(), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }); } catch { throw new Error('offline'); }
  try { data = await res.json(); } catch { throw new Error('generic'); }
  if (!res.ok) throw new Error(data.error || 'generic');
  return data;
}
const errText = (e) => (TEXT[`e_${e.message}`] ? t(`e_${e.message}`) : t('e_generic'));
let toastTimer;
function toast(msg, ms = 4200) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), ms); }
const fail = (e) => toast(errText(e), 12_000); // longer, because it asks for something
/** Keyboards and screen readers go on from the heading when what they were on is gone. */
const toTop = () => { const h = $('h1', main); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
/** Runs a click's work with the button disabled, and says so if it fails. */
async function busy(btn, fn) { if (btn) btn.disabled = true; try { return await fn(); } catch (e) { fail(e); } finally { if (btn?.isConnected) btn.disabled = false; if (btn && document.activeElement === document.body) { if (btn.isConnected) btn.focus({ preventScroll: true }); else toTop(); } } }
function saveFile(name, type, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
const on = (sel, ev, fn, el = main) => el.querySelectorAll(sel).forEach((n) => n.addEventListener(ev, (e) => fn(e, n)));

let cat, conf;
const loc = locale;
/** Where the person is: what they last chose as the country of a pick-up, before that the time zone of the computer. Where countries share one, the language settings decide. */
let homeland = 'DE';
function settle(cc) {
  if (!cc) { try { cc = localStorage.getItem('country'); } catch { /* private mode */ } if (!cc) { const l = (cat.zones[Intl.DateTimeFormat().resolvedOptions().timeZone] || '').split(' '), said = navigator.languages.map((x) => new Intl.Locale(x).maximize().region); cc = l.find((c) => said.includes(c)) || l[0]; } } else try { localStorage.setItem('country', cc); } catch { /* private mode */ }
  homeland = cat.countries[cc] ? cc : 'DE'; tune();
}
const tune = () => { if (!cat) return; const c = cat.countries[homeland]; setRegion(c.talk === getLang() ? homeland : ''); };
// Miles and cubic feet where people use them. The app itself counts in kilometres and cubic metres.
const vol = (v, d = 1) => (cat.countries[homeland].ft ? new Intl.NumberFormat(loc(), { maximumFractionDigits: 0 }).format(v * 35.3147) + (getLang() === 'ar' ? ' قدم³' : getLang() === 'es' ? ' pies³' : getLang() === 'fr' ? ' pi³' : ' ft³') : `${nr(v, d)} ${getLang() === 'ar' ? 'م³' : 'm³'}`);
const dist = (n) => { const mi = cat.countries[homeland].mi; return new Intl.NumberFormat(loc(), { style: 'unit', unit: mi ? 'mile' : 'kilometer', maximumFractionDigits: 0 }).format(mi ? n * 0.621371 : n); };
const land = (cc) => new Intl.DisplayNames([getLang()], { type: 'region' }).of(cc);
/** An amount in its own currency. Older offers were all in euros and carry none. */
const cash = (n, cur, cents) => new Intl.NumberFormat(loc(), { style: 'currency', currency: cur || 'EUR', ...(cents ? {} : { minimumFractionDigits: 0, maximumFractionDigits: 0 }) }).format(n);
const offered = (o) => cash(o.cents / 100, o.cur, true);
const nr = (n, d = 1) => new Intl.NumberFormat(loc(), { maximumFractionDigits: d }).format(n);
const day = (d, o = { day: 'numeric', month: 'short' }) => (d ? new Intl.DateTimeFormat(loc(), { ...o, timeZone: 'UTC' }).format(new Date(d)) : '');
const span = (a, b) => (!a ? '–' : a === b ? day(a) : `${day(a)} – ${day(b)}`);
const itemName = (i) => (i.id ? itemIn(cat.items.find((x) => x.id === i.id)) : (i.name || t('own_thing')) + (!i.name && i.w && i.d && i.h ? ` (${i.w} × ${i.d} × ${i.h} cm)` : ''));
const place = (e) => e.region || '?';
const route = (m) => { const two = m.from.country && m.to.country && m.from.country !== m.to.country, at = (e) => place(e) + (two ? ` (${e.country})` : ''); return `${at(m.from)} – ${at(m.to)}`; };
const german = (e) => !e.country || e.country === 'DE';
const mailto = (to, s, b) => `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b.replace(/\n/g, '\r\n'))}`;
const back = (href, label) => html`<a class="back" href="${href}"><span class="arrow" aria-hidden="true">←</span> ${label}</a>`;
const pill = (s) => html`<span class="pill ${['confirmed', 'done', 'accepted'].includes(s) ? 'ok' : ['draft', 'offered'].includes(s) ? 'wait' : ''}">${t(`st_${s}`)}</span>`;
// In the USA and Canada the floor at street level is the first.
const american = (cc) => ['US', 'CA'].includes(cc);
const floorText = (n, cc) => (n === null ? '' : n < 0 ? t('fl_b') : n === 0 ? t(american(cc) ? 'fl_us' : 'fl_0') : n >= 6 && !american(cc) ? t('fl_6') : n >= 6 ? t('fl_us6') : t('fl_n', { n: american(cc) ? n + 1 : n }));
const onlyDE = (s, cc) => (cc === 'DE' ? s : s.replace(/ \([^()]*(Vorderhaus|Hinterhaus|Seitenflügel|Halteverbot)[^()]*\)/, '')); // the German words help only in Germany
const comma = () => (getLang() === 'ar' ? '، ' : ', ');
const endText = (e) => [german(e) ? (e.area.length === 5 ? (e.town ? `${e.area} ${e.region}` : `${e.area} (${t('region_of', { x: e.region })})`) : e.town ? e.region : `${e.area.padEnd(5, 'x')} ${e.region}`) : `${e.region}, ${land(e.country)}`, floorText(e.floor, e.country), e.building && onlyDE(t(`b_${e.building}`), e.country), e.lift !== 'unknown' && (e.lift === 'none' ? t('lift_none') : `${t('lift')}: ${t(`lift_${e.lift}`)}`), e.carry_m && `${e.carry_m} ${getLang() === 'ar' ? 'م' : 'm'}`, e.parking && onlyDE(t('parking'), e.country)].filter(Boolean).join(comma());
const loadText = (m) => [...m.items.map((i) => `${i.qty}× ${itemName(i)}`), m.boxes && `${m.boxes}× ${t('boxes')}`, m.small && `${m.small}× ${t('small')}`].filter(Boolean).join(comma());
const extraText = (m) => [...m.special.map((s) => t(`sp_${s}`)), ...m.services.map((s) => t(`sv_${s}`)), m.stops && `${m.stops}× ${t('stops')}`, m.slot !== 'any' && t(`slot_${m.slot}`)].filter(Boolean).join(comma());

// ---- pictures
/** The van seen from the side: every load is a block as wide as the space it takes. */
function van(loads, max) {
  const W = 300, sum = loads.reduce((a, b) => a + b.m3, 0), scale = W / Math.max(max, sum, 1);
  let x = 6;
  const blocks = loads.map((l, i) => { const w = l.m3 * scale, r = html`<rect class="c${i % 6}" x="${x + 1}" y="12" width="${Math.max(2, w - 2)}" height="70" rx="4"/>${w > 44 ? html`<text x="${x + w / 2}" y="51" text-anchor="middle">${vol(l.m3)}</text>` : ''}`; x += w; return r; });
  return html`<svg class="van" viewBox="0 0 382 112" role="img" aria-label="${t('vol', { v: vol(sum), max: vol(max) })}"><rect class="free" x="4" y="9" width="304" height="76" rx="6"/>${blocks}<rect class="shell" x="4" y="9" width="304" height="76" rx="6"/><path class="cab" d="M314 32h34q6 0 9 5l17 25q3 4 3 9v14h-63z"/><path fill="var(--card)" d="M324 41h22l13 20h-35z"/><circle class="cab" cx="62" cy="92" r="15"/><circle class="cab" cx="338" cy="92" r="15"/><circle fill="var(--card)" cx="62" cy="92" r="6"/><circle fill="var(--card)" cx="338" cy="92" r="6"/></svg>`;
}
const LAND = [[54.9, 8.4], [54.83, 9.4], [54.45, 10.0], [54.3, 11.1], [53.95, 10.85], [54.15, 12.1], [54.45, 12.6], [54.65, 13.4], [54.2, 13.8], [53.9, 14.2], [53.2, 14.4], [52.85, 14.15], [52.4, 14.6], [51.85, 14.65], [51.3, 15.03], [50.87, 14.82], [51.0, 14.3], [50.6, 13.5], [50.3, 12.3], [50.3, 12.1], [49.9, 12.5], [49.3, 13.0], [48.95, 13.6], [48.55, 13.8], [48.2, 12.8], [47.75, 13.0], [47.6, 12.8], [47.7, 12.2], [47.4, 11.2], [47.4, 10.4], [47.3, 10.2], [47.6, 9.7], [47.65, 8.9], [47.75, 8.6], [47.6, 7.6], [48.1, 7.6], [48.6, 7.85], [49.0, 8.2], [49.15, 7.4], [49.2, 6.75], [49.5, 6.4], [50.1, 6.15], [50.5, 6.3], [50.8, 6.0], [51.3, 6.15], [51.85, 6.0], [52.0, 6.8], [52.25, 7.05], [52.6, 6.75], [52.8, 7.05], [53.25, 7.2], [53.65, 7.2], [53.7, 8.0], [53.5, 8.3], [53.9, 8.7], [54.1, 8.9], [54.35, 8.65]];
const spot = (s) => s.at;
const xy = ([la, lo]) => [(lo - 5.6) * 40, (55.15 - la) * 64];
function map(routes) {
  if (routes.some((r) => r.stops.some((s) => !german(s)))) return wideMap(routes);
  const pts = (stops) => stops.map((s) => { return xy(spot(s)).map((n) => n.toFixed(1)).join(','); });
  const names = new Map();
  for (const r of routes.filter((x) => !x.dim)) for (const s of r.stops) names.set(s.region, xy(spot(s)));
  // A name that would sit on a neighbour's goes to the other side of its dot.
  const taken = [], left = ([x, y]) => { const l = x > 330 || taken.some(([a, b, s]) => !s && Math.abs(a - x) < 80 && Math.abs(b - y) < 15); taken.push([x, y, l]); return l; };
  return html`<svg class="map" viewBox="0 0 390 520" role="img" aria-label="${routes.map((r) => r.stops.map((s) => s.region).join(', ')).join('; ')}"><path class="land" d="M${LAND.map((p) => xy(p).map((n) => n.toFixed(1)).join(' ')).join('L')}Z"/>${routes.map((r) => html`<polyline class="way ${r.dim ? 'dim' : ''}" points="${pts(r.stops).join(' ')}"/>`)}${[...names].sort((a, b) => b[1][0] - a[1][0]).map(([n, p]) => { const [x, y] = p, l = left(p); return html`<circle class="p" cx="${x}" cy="${y}" r="5"/><text x="${l ? x - 9 : x + 9}" y="${y + 4}" ${l ? raw('text-anchor="end"') : ''}>${n}</text>`; })}</svg>`;
}
/** The same picture anywhere else: the stops where they lie, without an outline. */
function wideMap(routes) {
  const at = ([la, lo]) => [lo * Math.PI / 180, -Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360))], all = routes.flatMap((r) => r.stops.map((s) => at(s.at)));
  const [x0, x1] = [0, 0].map((_, i) => Math[i ? 'max' : 'min'](...all.map((p) => p[0]))), [y0, y1] = [0, 0].map((_, i) => Math[i ? 'max' : 'min'](...all.map((p) => p[1])));
  const k = Math.min(250 / Math.max(x1 - x0, 1e-3), 260 / Math.max(y1 - y0, 1e-3)), H = (y1 - y0) * k + 80, pos = (s) => { const [x, y] = at(s.at); return [195 + (x - (x0 + x1) / 2) * k, 40 + (y - y0) * k]; };
  const names = new Map(routes.flatMap((r) => r.stops.map((s) => [s.region, pos(s)])));
  return html`<svg class="map" viewBox="0 0 390 ${H.toFixed(0)}" role="img" aria-label="${[...names.keys()].join(', ')}">${routes.map((r) => html`<polyline class="way ${r.dim ? 'dim' : ''}" points="${r.stops.map((s) => pos(s).map((n) => n.toFixed(1)).join(',')).join(' ')}"/>`)}${[...names].map(([n, [x, y]]) => html`<circle class="p" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/><text x="${(x > 195 ? x - 9 : x + 9).toFixed(1)}" y="${(y + 4).toFixed(1)}" ${x > 195 ? raw('text-anchor="end"') : ''}>${n}</text>`)}</svg>`;
}
const dot = (i) => html`<svg class="dot" viewBox="0 0 12 12" aria-hidden="true"><rect class="c${i % 6}" width="12" height="12" rx="3"/></svg>`;

// ---- frame
// Two sides of one app: the person who moves, and whoever organises the vans.
// Only the owner gets the switch; the server refuses the owner's pages to anyone else. A page always opens on its own side.
const SIDE = { new: 'customer', move: 'customer', send: 'customer', ask: 'customer', requests: 'owner', bundles: 'owner', bundle: 'owner', movers: 'owner', outbox: 'owner' };
let view = 'customer'; try { view = localStorage.getItem('view') === 'owner' ? 'owner' : 'customer'; } catch { /* private mode */ }
const setView = (v) => { view = v; try { localStorage.setItem('view', v); } catch { /* private mode */ } };
const OWNER_NEEDS = ['deadline', 'bundles', 'approve', 'mail', 'quotes', 'service_down'];
function frame(active, n = {}) {
  document.documentElement.lang = getLang(); document.documentElement.dir = getLang() === 'ar' ? 'rtl' : 'ltr'; $('#skip').textContent = t('skip');
  const owner = view === 'owner';
  const links = [['today', n.needs], ...(owner ? [['requests'], ['bundles'], ['movers'], ['outbox', n.outbox]] : [['new']])];
  $('#top').innerHTML = html`<div class="bar"><a class="brand" href="#today"><img src="logo.svg" alt="">Bundlemove</a><nav>${unlocked ? links.map(([k, c]) => html`<a href="#${k}" ${k === active ? raw('aria-current="page"') : ''}>${t(`nav_${k}`)}${c ? html`<span class="n">${c}</span>` : ''}</a>`) : ''}</nav>${unlocked && conf?.operator ? html`<div class="lang view" role="group" aria-label="${t('view')}">${['customer', 'owner'].map((v) => html`<button data-view="${v}" aria-pressed="${view === v}">${t(`view_${v}`)}</button>`)}</div>` : ''}<select class="tongue" id="lang" aria-label="Sprache / Language">${Object.entries(LANGS).map(([l, [n]]) => html`<option value="${l}" lang="${l}" ${l === getLang() ? raw('selected') : ''}>${n}</option>`)}</select></div>`.s;
  on('[data-view]', 'click', (_, b) => { setView(b.dataset.view); if (['', '#today'].includes(location.hash)) go(); else location.hash = '#today'; }, $('#top'));
  on('#lang', 'change', (_, b) => { setLang(b.value); tune(); try { localStorage.setItem('language', b.value); } catch { /* private mode */ } go().then(() => $('#lang')?.focus()); }, $('#top'));
}
const show = (h, bind) => { main.innerHTML = put(h); bind?.(); };
const head = (h, p, right) => html`<div class="head"><div><h1>${h}</h1>${p ? html`<p>${p}</p>` : ''}</div>${right || ''}</div>`;

// ---- what is known about a mover
const chk = (p) => html`<span class="pill ${{ ok: 'ok', unclear: 'wait', warning: 'late' }[p?.verdict] || ''}">${t(`chk_${p?.verdict || 'none'}`)}</span>`;
const starsOf = (p) => (p?.stars ? t('stars', { s: nr(p.stars), n: nr(p.reviews, 0), x: p.reviews_from }) : '');
const known = (p) => html`${p?.stars ? html`<div class="soft small">${starsOf(p)}</div>` : ''}${p?.flags?.length ? html`<div class="small">${p.flags.map((f) => t(`f_${f}`)).join(comma())}</div>` : ''}${p?.services?.length ? html`<div class="soft small">${t('also', { x: p.services.map((s) => t(`sv_${s}`)).join(comma()) })}</div>` : ''}${p?.day ? html`<div class="soft small">${['company', 'licence', 'insurance'].map((k) => `${t(`chk_${k}`)}: ${t(`v_${p[k] || 'not_found'}`)}`).join(' · ')}${p.insured_up_to ? ` (${p.insured_up_to})` : ''}<br>${t('chk_on', { day: day(p.day) })}${(p.sources || []).map((s, i) => html` <a href="${s}" target="_blank" rel="noopener noreferrer">${i + 1}</a>`)}<br>${t('chk_note')}</div>` : ''}`;

// ---- today
const needText = (x) => { const v = { route: x.move && route(x.move.move), n: x.count, k: x.answered, km: dist(x.saved || 0), id: x.id }; return t(x.count === 1 && TEXT[`n_${x.kind}1`] ? `n_${x.kind}1` : `n_${x.kind}`, v); };
const needLink = (x) => ({ finish: `#move/${x.id}`, send: `#send/${x.id}`, replies: `#ask/${x.id}`, sent: `#ask/${x.id}`, offers: `#ask/${x.id}`, offer: `#move/${x.id}`, handover: `#move/${x.id}`, notfound: `#move/${x.id}`, past: `#move/${x.id}`, deadline: '#requests/soon', bundles: '#bundles', approve: '#outbox', mail: '#outbox', quotes: `#bundle/${x.id}`, service_down: '#today' }[x.kind]);
async function today() {
  const o = await api('GET', '/overview'), owner = view === 'owner';
  o.needs = o.needs.filter((x) => OWNER_NEEDS.includes(x.kind) === owner);
  o.events = o.events.filter((e) => e.owner === owner);
  frame('today', { needs: o.needs.length });
  if (!o.moves.length && !owner) { show(html`${stoppedCard(o.stopped)}${head(t('hello_h'), t(conf.hub_url || conf.pool ? 'hello_p' : 'hello_own'))}<div class="card empty"><h2>${t('first_h')}</h2><p>${t('first_p')}</p><a class="btn main gap" href="#new">${t('nav_new')}</a></div>${dataCard(false)}`, bindData); return bindStop(); }
  show(html`${owner ? '' : stoppedCard(o.stopped)}${head(o.needs.length === 0 ? t('today_quiet') : o.needs.length === 1 ? t('today_need1') : t('today_needs', { n: o.needs.length }), '', owner ? html`<a class="btn main" href="#requests">${t('rq_h')}</a>` : html`<a class="btn main" href="#new">${t('nav_new')}</a>`)}
  <div class="cols"><div class="stack">
    ${o.needs.length ? html`<section class="card"><h2>${t('needs_h')}</h2><ul class="list gap">${o.needs.map((x, i) => html`<li><b>${needText(x)}</b><a class="btn sm ${i ? '' : 'main'}" href="${needLink(x)}">${t('open')}</a></li>`)}</ul></section>` : ''}
    ${o.moves.length && !owner ? html`<h2>${t('moves_h')}</h2>${o.moves.map((m) => html`<section class="card"><div class="between wrap"><div><a href="#move/${m.id}"><b>${m.move.from.region || m.move.to.region ? route(m.move) : t('nav_new')}</b></a><div class="soft small">${span(m.move.date_from, m.move.date_to)}${m.offer ? ` · ${offered(m.offer)}` : ''}</div></div><div class="row">${pill(m.status)}${canEdit(m) ? html`<button class="btn sm" data-edit="${m.id}">${t('edit')}</button>` : ''}<button class="btn sm quiet danger" data-del="${m.id}">${t('del')}</button></div></div>${m.offer ? '' : summary(m)}</section>`)}` : ''}
  </div><aside class="stack">
    ${owner ? html`<section class="card"><div class="big">${o.pool.open}</div><div class="soft">${t('stat_open')}</div><div class="big gap">${dist(o.saved_km)}</div><div class="soft">${t('stat_saved')}</div></section>` : ''}
    <section class="card"><h2>${t('events_h')}</h2><ul class="list gap small">${o.events.slice(0, 7).map((e) => html`<li><span>${t(`ev_${e.kind}`)}</span><span class="soft">${new Intl.DateTimeFormat(loc(), { day: 'numeric', month: 'short' }).format(new Date(e.at))}</span></li>`)}</ul></section>
    ${owner ? '' : html`${dataCard(true)}${o.stopped ? '' : stopCard()}`}
  </aside></div>`, bindData); bindStop();
  on('[data-edit]', 'click', (_, b) => editMove(o.moves.find((m) => m.id === b.dataset.edit), b));
  on('[data-del]', 'click', (_, b) => deleteMove(b.dataset.del, b));
}
/** The person's own off switch, and what it says afterwards. */
const stopCard = () => html`<section class="card" id="stop"><h2>${t('stop_h')}</h2><p class="soft small gap">${t('stop_p')}</p><button class="btn danger gap" data-stop="1">${t('stop_do')}</button></section>`;
const stoppedCard = (s) => (s ? html`<section class="card alert" id="stopped" role="status"><h2>${t('stopped_h')}</h2><p class="gap">${t('stopped_p', { day: day(s.at.slice(0, 10)) })}</p><p class="gap">${s.sent ? t('stopped_sent', { n: s.sent }) : t('stopped_none')}</p>${s.left.length ? html`<p class="note warn gap">${t('stopped_left', { x: s.left.join(comma()) })}</p>` : ''}<p class="soft small gap">${t('stop_again_p')}</p><button class="btn gap" data-stop="">${t('stop_again')}</button></section>` : '');
const bindStop = () => on('[data-stop]', 'click', (_, b) => busy(b, async () => { await api('PUT', '/stop', { on: !!b.dataset.stop }); await go(); }));
/** Take everything along, bring it back, or wipe it. The browser saves the file; nothing is sent anywhere. */
const dataCard = (some) => html`<section class="card" id="data"><h2>${t('data_h')}</h2><p class="soft small gap">${t(some ? 'data_p' : 'data_p0')}</p><div class="row gap">${some ? html`<button class="btn sm" id="out">${t('data_save')}</button>` : ''}<button class="btn sm" id="in">${t('data_load')}</button><input type="file" id="file" accept=".json,application/json" aria-label="${t('data_load')}" hidden>${some ? html`<button class="btn sm quiet danger" id="wipe">${t('data_del')}</button>` : ''}</div>${some ? html`<details class="gap" id="who"><summary>${t('r_h')}</summary><div class="small gap"></div></details>` : ''}</section>`;
function bindData() {
  if (!$('#data')) return;
  if ($('#out')) $('#out').onclick = (e) => busy(e.target, async () => saveFile(`bundlemove-${cat.today}.json`, 'application/json', JSON.stringify(await api('GET', '/export'), null, 2)));
  if ($('#who')) $('#who').ontoggle = async (e) => {
    if (!e.target.open) return;
    const list = await api('GET', '/recipients');
    $('div', $('#who')).innerHTML = put(list.length ? [...new Set(list.map((r) => r.move_id))].map((id) => html`<p class="gap"><a href="#move/${id}" class="num">${id}</a></p><ul class="list">${list.filter((r) => r.move_id === id).map((r) => html`<li><div><b>${r.name}</b><div class="soft"><bdi dir="ltr">${r.email || r.website || r.phone}</bdi></div></div></li>`)}</ul>`) : html`<p class="soft">${t('r_none')}</p>`);
  };
  $('#in').onclick = () => $('#file').click();
  $('#file').onchange = (e) => busy($('#in'), async () => {
    let data; try { data = JSON.parse(await e.target.files[0].text()); } catch { throw new Error('bad_file'); } finally { e.target.value = ''; }
    const other = [...new Set((Array.isArray(data?.moves) ? data.moves : []).map((m) => (m?.via === 'hub' && typeof m.hub === 'string' ? m.hub : '')).filter((h) => h && h !== conf.hub_url))];
    const services = other.filter((h) => confirm(t('data_hub', { hub: h })));
    const { added } = await api('POST', '/import', { ...Object(data), services }); await go(); toast(added ? t('data_in', { n: added }) : t('data_same'));
  });
  if ($('#wipe')) $('#wipe').onclick = (e) => { if (confirm(t('data_sure'))) busy(e.target, async () => { if (await erase('/moves')) { localStorage.removeItem('notified'); await go(); toast(t('deleted')); } }); };
}
/** Deletes here and withdraws at the service. If that fails, the person decides whether to delete only here. */
async function erase(path) {
  try { await api('DELETE', path); } catch (e) { if (!['hub_unreachable', 'already_confirmed'].includes(e.message)) throw e; if (!confirm(t('del_here', { why: errText(e) }))) return false; await api('DELETE', `${path}?here=1`); }
  return true;
}
// Changing something that was already sent takes the request back first, so nobody works with the old one.
const canEdit = (m) => ['draft', 'open', 'bundled'].includes(m.status);
const goTo = (hash) => (location.hash === hash ? go() : (location.hash = hash));
function editMove(m, btn) {
  if (m.status === 'draft') return goTo(`#move/${m.id}`);
  if (confirm(t('nf_sure'))) return busy(btn, async () => { await api('POST', `/moves/${m.id}/reopen`, {}); goTo(`#move/${m.id}`); });
}
function deleteMove(id, btn) {
  if (confirm(t('del_sure'))) return busy(btn, async () => {
    if (await erase(`/moves/${id}`)) { toast(t('deleted')); goTo('#today'); }
  });
}

// ---- the form
let unsaved = () => {};
async function fresh() { draft(await api('GET', '/blank')); }
const sel = (name, value, opts) => html`<select name="${name}">${opts.map(([v, l]) => html`<option value="${v}" ${String(v) === String(value ?? '') ? raw('selected') : ''}>${l}</option>`)}</select>`;
const lands = () => Object.keys(cat.countries).map((c) => [c, land(c)]).sort((a, b) => a[1].localeCompare(b[1], getLang()));
const field = (label, input, cls = '') => html`<label class="f ${cls}"><span>${label}</span>${input}</label>`;
const chips = (label, name, list, chosen, type = 'checkbox') => html`<div class="chips" role="group" aria-label="${label}">${list.map(([v, l]) => html`<label><input type="${type}" name="${name}" value="${v}" ${chosen.includes(v) ? raw('checked') : ''}><span>${l}</span></label>`)}</div>`;
const stepper = (key, label, n) => html`<div class="step"><button type="button" data-step="${key}" data-by="-1" aria-label="${t('less', { x: label })}">−</button><input type="number" min="0" max="${key === 'boxes' || key === 'small' ? 200 : 99}" data-qty="${key}" aria-label="${label}" value="${n}"><button type="button" data-step="${key}" data-by="1" aria-label="${t('more', { x: label })}">+</button></div>`;

/** On the Today page: how full the van gets, what movers have named, and what is still missing. */
function summary(m) {
  const got = m.prices || [];
  return html`<div class="half gap"><div>${van([{ m3: m.brief.volume_m3 }].filter((x) => x.m3), conf.van_m3)}<p class="small soft num">${t('vol', { v: vol(m.brief.volume_m3), max: vol(conf.van_m3) })}${m.brief.distance_km ? ` · ${dist(m.brief.distance_km)}` : ''}</p></div>
    <div><h3>${t('pr_h')}</h3>${got.length ? html`<ul class="list" data-prices>${got.map((x) => html`<li><b>${cash(x.cents / 100, x.cur, true)}</b><span class="soft small">${x.name} · ${day(x.day)}</span></li>`)}</ul><a class="btn sm gap" href="#ask/${m.id}">${t('open')}</a>` : html`<p class="soft">${t('pr_none')}</p>`}${m.brief.volume_m3 > 15 ? html`<p class="note warn gap">${t('est_large', { v: vol(15) })}</p>` : ''}${m.brief.customs && !m.missing.includes('no_road') ? html`<p class="note gap">${t('customs')}</p>` : ''}
    ${m.status === 'draft' && m.missing.length ? missingList(m) : ''}</div></div>`;
}
const missKey = (k) => t(`miss_${k.replace('.', '_')}`);
const missingList = (m) => html`<h3 class="gap">${t('miss_h')}</h3><ul class="small">${m.missing.map((k) => html`<li>· ${missKey(k)}</li>`)}</ul>`;
function draft(m) {
  let mv = m.move, priv = m.private, timer = 0, saving = Promise.resolve();
  for (const s of ['from', 'to']) mv[s].country ||= (s === 'to' && mv.from.country) || homeland;
  const started = !!m.id;
  // One save at a time: the first one creates the move, and the next must find it. What changes while
  // a save is on its way stays as it is; the next save takes it along.
  const push = () => { clearTimeout(timer); timer = setTimeout(flush, 250); };
  const flush = () => { if (timer) { clearTimeout(timer); timer = 0; saving = saving.then(save); } return saving; };
  const save = async () => { try { const isNew = !m.id, sent = JSON.stringify(mv), r = await (isNew ? api('POST', '/moves', { move: { ...mv, language: getLang() }, private: priv }) : api('PUT', `/moves/${m.id}`, { move: mv, private: priv })); m = r; if (isNew && location.hash === '#new') history.replaceState(null, '', `#move/${r.id}`); if (f.isConnected) $('#del').hidden = false; if (JSON.stringify(mv) === sent) mv = { ...r.move, note: mv.note, from: { ...r.move.from, area: mv.from.area || r.move.from.area, country: mv.from.country }, to: { ...r.move.to, area: mv.to.area || r.move.to.area, country: mv.to.country } }; if (f.isConnected && !$('#gaps').hidden) gaps(); mark(); } catch (e) { timer ||= -1; fail(e); } }; // -1: still to be saved, the next step tries again
  unsaved = flush;
  // Only after "Continue": what still has to be filled in before it can go out.
  const gaps = () => { const el = $('#gaps'); el.hidden = !m.missing.length; el.innerHTML = put(m.missing.length ? missingList(m) : ''); };
  // The same at the field itself. A place nobody knows is said at once, the rest only after "Continue".
  const where = (k) => (k === 'no_road' ? $('[data-end=to] [name=area]') : k === 'items' ? $('#add') : k.startsWith('date') ? f[k === 'date_long' ? 'date_to' : 'date_from'] : $(`[data-end=${k.split('.')[0]}] [name=${k.split('.')[1]}]`));
  const mark = () => {
    if (!f.isConnected) return;
    f.querySelectorAll('.err').forEach((n) => n.remove()); f.querySelectorAll('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid'));
    for (const k of m.missing) {
      const el = where(k), typed = k.endsWith('.area') && el.value.trim();
      if ($('#gaps').hidden && !((typed || k === 'no_road') && el !== document.activeElement)) continue;
      const p = document.createElement('span'); p.className = 'err'; p.textContent = k === 'no_road' ? t('no_road') : typed ? t('area_unknown', { q: typed }) : `${t('miss_h')}: ${missKey(k)}`;
      el.setAttribute('aria-invalid', 'true'); el.closest('label').append(p);
    }
  };
  const builds = (cc) => [['', t('b_none')], ...['front', 'back', 'side', 'house'].map((v) => [v, onlyDE(t(`b_${v}`), cc)])];
  const floors = (cc) => [['', t('floor_none')], ...[-1, 0, 1, 2, 3, 4, 5, 6].map((n) => [n, floorText(n, cc)])], townLabel = (cc) => t(cc === 'DE' ? 'area' : 'town');
  const end = (s, title) => { const e = mv[s]; return html`<fieldset class="card" data-end="${s}"><legend class="skip">${title}</legend><h2>${title}</h2><div class="grid gap">
    ${field(t('country'), sel('country', e.country, lands()))}
    <div class="add">${field(html`<span data-town>${townLabel(e.country)}</span>`, html`<input name="area" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="towns-${s}" value="${(german(e) && priv[`${s}_plz`]) || priv[`${s}_city`] || e.region}">`)}<div class="opts" id="towns-${s}" hidden></div></div>
    ${field(t('floor'), sel('floor', e.floor, floors(e.country)))}
    ${field(t('lift'), sel('lift', e.lift, ['unknown', 'none', 'small', 'medium', 'large'].map((v) => [v, t(`lift_${v}`)])))}
    ${field(t('building'), sel('building', e.building, builds(e.country)))}
    ${field(t('carry'), html`<input name="carry_m" type="number" min="0" max="200" step="5" value="${e.carry_m || ''}">`)}
    <label class="check all"><input type="checkbox" name="parking" ${e.parking ? raw('checked') : ''}><span data-park>${onlyDE(t('parking'), e.country)}</span></label></div></fieldset>`; };
  frame(started ? 'today' : 'new');
  show(html`${back('#today', t('back'))}${head(t(started ? 'edit_h' : 'nav_new'), started ? '' : t('new_p'))}<form class="stack" autocomplete="off"><div class="half">${end('from', t('from_h'))}${end('to', t('to_h'))}</div>
    <section class="card"><h2>${t('when_h')}</h2><div class="grid four gap">${field(t('date_from'), html`<input type="date" name="date_from" min="${cat.today}" value="${mv.date_from}">`)}${field(t('date_to'), html`<input type="date" name="date_to" min="${cat.today}" value="${mv.date_to}">`)}${field(t('slot'), sel('slot', mv.slot, ['any', 'morning', 'midday', 'evening'].map((v) => [v, t(`slot_${v}`)])))}${field(t('stops'), sel('stops', mv.stops, [0, 1, 2, 3].map((n) => [n, n])))}</div><p class="soft small gap">${t('when_hint')}</p></section>
    <section class="card"><h2>${t('what_h')}</h2><div class="add gap">${field(t('add_item'), html`<input id="add" placeholder="${t('add_ph')}" autocomplete="off">`)}<div class="opts" id="opts" hidden></div><div class="unseen" id="hits" role="status"></div></div><ul class="list gap" id="items"></ul><h3 class="gap">${t('special_h')}</h3><div class="gap">${chips(t('special_h'), 'special', ['over80', 'piano', 'sbs_fridge', 'glass'].map((v) => [v, t(`sp_${v}`)]), mv.special)}</div></section>
    <section class="card"><h2>${t('extra_h')}</h2><div class="gap">${chips(t('extra_h'), 'services', ['pack', 'unpack', 'dismantle', 'reassemble', 'storage', 'disposal', 'paint', 'clean', 'kitchen'].map((v) => [v, t(`sv_${v}`)]), mv.services)}</div><div class="gap">${field(html`${t('note')} <small>${t('note_hint')}</small>`, html`<textarea name="note" rows="2" maxlength="500">${mv.note}</textarea>`)}</div></section></form>
    <p class="soft small gap">${t('src_places')}</p><div id="gaps" class="note warn gap" role="status" hidden></div><div class="row gap"><button class="btn main" id="next">${t('check_send')}</button><button class="btn quiet danger" id="del" ${started ? '' : raw('hidden')}>${t('del_move')}</button></div>`);
  $('#next').onclick = (e) => busy(e.target, async () => { await flush(); if (timer === -1) return; if (m.missing.length) { gaps(); mark(); where(m.missing[0]).focus(); } else location.hash = `#send/${m.id}`; });
  $('#del').onclick = (e) => deleteMove(m.id, e.target);
  const f = $('form'); f.onsubmit = (e) => e.preventDefault();

  const items = () => {
    $('#items').innerHTML = put(html`${mv.items.map((i, n) => html`<li><div><b>${itemName(i)}</b>${i.id ? '' : html`<div class="grid small gap" role="group" aria-label="${t('own_dims')}">${['w', 'd', 'h'].map((k) => html`<label class="f"><span>${t(k)} (cm)</span><input type="number" min="0" max="600" data-dim="${n}" data-k="${k}" value="${i[k] || ''}"></label>`)}</div>`}</div>${stepper(n, itemName(i), i.qty)}</li>`)}<li><b>${t('boxes')}</b>${stepper('boxes', t('boxes'), mv.boxes)}</li><li><b>${t('small')}</b>${stepper('small', t('small'), mv.small)}</li>`);
    on('[data-step]', 'click', (_, b) => {
      const k = b.dataset.step, by = Number(b.dataset.by);
      if (k === 'boxes' || k === 'small') mv[k] = Math.max(0, mv[k] + by);
      else { mv.items[k].qty += by; if (mv.items[k].qty < 1) mv.items.splice(k, 1); }
      mv.boxes = Math.min(200, mv.boxes); mv.small = Math.min(200, mv.small); items(); $(`[data-step="${k}"][data-by="${by}"]`)?.focus(); push();
    });
    // Forty boxes are typed, not clicked. An empty or impossible number counts as the nearest possible one.
    on('[data-qty]', 'input', (_, el) => {
      const k = el.dataset.qty, own = k !== 'boxes' && k !== 'small', n = Math.min(Number(el.max), Math.max(own ? 1 : 0, Math.floor(Number(el.value)) || 0));
      if (own) mv.items[k].qty = n; else mv[k] = n;
      push();
    });
    on('[data-qty]', 'change', (_, el) => { const k = el.dataset.qty; el.value = mv.items[k]?.qty ?? mv[k]; });
    on('[data-dim]', 'input', (_, el) => { mv.items[el.dataset.dim][el.dataset.k] = Number(el.value) || 0; push(); });
  };
  items();
  const add = $('#add'), opts = $('#opts'); let quiet = false;
  // After a choice the list stays shut, so that the new line below the field can be seen.
  const added = (name, n) => { add.value = ''; items(); push(); quiet = true; add.focus(); quiet = false; opts.hidden = true; $('#hits').textContent = `${n}× ${name}`; };
  const pick = (item) => { let it = item.id && mv.items.find((i) => i.id === item.id); if (it) it.qty++; else mv.items.push(it = item); added(itemName(it), it.qty); };
  const count = (k, n) => { mv[k] = Math.min(200, mv[k] + n); added(t(k), mv[k]); };
  const suggest = () => {
    if (quiet) return;
    const q = add.value.trim().toLowerCase(), named = (i) => [i.en, i.de, itemIn(i)].some((n) => n.toLowerCase().includes(q)), starts = (words, s) => words.some((w) => ` ${w.toLowerCase()}`.includes(` ${s}`));
    // The very word first ("couch" is the sofa, not the Couchtisch), then names, then other words for a thing.
    const rank = (i) => (i.syn.includes(q) ? 0 : named(i) ? 1 : starts(i.syn, q) ? 2 : 3);
    const hits = q ? cat.items.filter((i) => rank(i) < 3).sort((a, b) => rank(a) - rank(b)).slice(0, 8) : cat.items;
    // Boxes and small things have a counter of their own. "10 boxes" adds ten.
    const [, n, rest] = q.match(/^(\d+)\s*[x×]?\s*(.+)$/) || [, 1, q], own = rest.length > 1 ? [['boxes', [t('boxes'), ...cat.box_syn]], ['small', [t('small')]]].filter(([, words]) => starts(words, rest)) : [];
    opts.innerHTML = put(html`${own.map(([k]) => html`<button type="button" data-count="${k}"><span>${t(k)}</span><span class="soft num">${Number(n) || 1}×</span></button>`)}${hits.map((i) => html`<button type="button" data-id="${i.id}"><span>${itemIn(i)}</span><span class="soft num">${vol(i.m3, 2)}</span></button>`)}${q ? html`<button type="button" data-own>${t('add_own', { q: add.value.trim() })}</button>` : ''}`);
    opts.hidden = false; $('#hits').textContent = t('hits', { n: own.length + hits.length });
    on('[data-count]', 'click', (_, b) => count(b.dataset.count, Number(n) || 1), opts);
    on('[data-id]', 'click', (_, b) => pick({ id: b.dataset.id, qty: 1 }), opts); on('[data-own]', 'click', () => pick({ name: add.value.trim(), qty: 1, w: 0, d: 0, h: 0 }), opts);
  };
  add.oninput = add.onfocus = add.onclick = suggest;
  add.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); if (opts.hidden) suggest(); else if (add.value.trim()) $('button', opts)?.click(); } if (e.key === 'ArrowDown') { e.preventDefault(); if (opts.hidden) suggest(); $('button', opts)?.focus(); } if (e.key === 'Escape') opts.hidden = true; };
  opts.onkeydown = (e) => {
    const b = document.activeElement;
    if (e.key === 'ArrowDown') { e.preventDefault(); b.nextElementSibling?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (b.previousElementSibling || add).focus(); }
    if (e.key === 'Escape') { add.focus(); opts.hidden = true; }
  };
  const box = add.closest('.add'), leave = (el, list) => el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) setTimeout(() => { if (!el.contains(document.activeElement)) list.hidden = true; }, 150); });
  leave(box, opts);
  // Towns, from the list on this computer. Nothing typed here is looked up online.
  for (const s of ['from', 'to']) {
    const el = $(`[data-end=${s}] [name=area]`), list = $(`#towns-${s}`); let asked = 0;
    const shut = () => { list.hidden = true; el.setAttribute('aria-expanded', 'false'); };
    const take = (b) => { el.value = b.dataset.name; mv[s].area = b.dataset.area; mv[s].town = ''; priv = { ...priv, [`${s}_plz`]: '', [`${s}_city`]: b.dataset.name }; shut(); push(); el.focus(); };
    el.addEventListener('input', async () => {
      const q = el.value.trim(), n = ++asked; if (q.length < 2 || /^\d+$/.test(q)) return shut();
      const hits = await api('GET', `/places?${new URLSearchParams({ q, country: mv[s].country, lang: getLang() })}`).catch(() => []);
      if (n !== asked || !el.isConnected || document.activeElement !== el) return;
      list.innerHTML = put(hits.map((h) => html`<button type="button" data-area="${h.area}" data-name="${h.name}"><span>${h.name}</span><span class="soft">${h.near}</span></button>`)); list.hidden = !hits.length; el.setAttribute('aria-expanded', String(!!hits.length));
      $('#hits').textContent = t('hits', { n: hits.length }); on('[data-area]', 'click', (_, b) => take(b), list);
    });
    el.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && !list.hidden) { e.preventDefault(); $('button', list)?.focus(); } if (e.key === 'Escape') shut(); if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); take($('button', list)); } });
    list.onkeydown = (e) => { const b = document.activeElement; if (e.key === 'ArrowDown') { e.preventDefault(); b.nextElementSibling?.focus(); } if (e.key === 'ArrowUp') { e.preventDefault(); (b.previousElementSibling || el).focus(); } if (e.key === 'Escape') { shut(); el.focus(); } };
    leave(el.closest('.add'), list);
  }

  f.addEventListener('focusout', (e) => { if (e.target.name === 'area') setTimeout(mark); });
  f.addEventListener('input', (e) => {
    const el = e.target, s = el.closest('[data-end]')?.dataset.end;
    if (!el.name) return;
    if (s) {
      if (el.name === 'area') { const v = el.value.trim(), plz = mv[s].country === 'DE' && /^\d{5}$/.test(v); mv[s].area = v; mv[s].town = ''; priv = { ...priv, [`${s}_plz`]: plz ? v : '', [`${s}_city`]: plz ? '' : v }; }
      else if (el.name === 'country') {
        // Another country, another town. The delivery follows the pick-up until it has a town of its own.
        const change = (side) => { const box = $(`[data-end=${side}]`), a = $('[name=area]', box); mv[side].country = el.value; $('[name=country]', box).value = el.value; mv[side].area = mv[side].town = a.value = ''; priv = { ...priv, [`${side}_plz`]: '', [`${side}_city`]: '' }; $('[data-town]', box).textContent = townLabel(el.value); $('[name=floor]', box).outerHTML = put(sel('floor', mv[side].floor, floors(el.value))); $('[name=building]', box).outerHTML = put(sel('building', mv[side].building, builds(el.value))); $('[data-park]', box).textContent = onlyDE(t('parking'), el.value); };
        change(s); if (s === 'from') { settle(el.value); if (!mv.to.area) change('to'); }
      }
      else mv[s][el.name] = el.type === 'checkbox' ? el.checked : el.name === 'floor' ? (el.value === '' ? null : Number(el.value)) : el.name === 'carry_m' ? Number(el.value) || 0 : el.value;
    } else if (el.type === 'checkbox') mv[el.name] = [...f.querySelectorAll(`[name=${el.name}]:checked`)].map((x) => x.value);
    else mv[el.name] = el.name === 'stops' ? Number(el.value) : el.value;
    if (el.name === 'date_from' && mv.date_to < mv.date_from) { mv.date_to = mv.date_from; f.date_to.value = mv.date_from; }
    push();
  });
}

// ---- what leaves this computer
const briefList = (b) => html`<dl class="kv"><dt>${t('b_id')}</dt><dd><b class="num">${b.id}</b></dd><dt>${t('b_from')}</dt><dd>${endText(b.from)}</dd><dt>${t('b_to')}</dt><dd>${endText(b.to)}</dd><dt>${t('b_when')}</dt><dd>${span(b.date_from, b.date_to)}</dd><dt>${t('b_what')}</dt><dd>${loadText(b)}</dd><dt>${t('b_vol')}</dt><dd>${vol(b.volume_m3)}</dd>${b.customs ? html`<dt>${t('b_customs')}</dt><dd>${t('b_customs_y')}</dd>` : ''}${extraText(b) ? html`<dt>${t('b_extra')}</dt><dd>${extraText(b)}</dd>` : ''}</dl>`;
async function sendPage(id) {
  const m = await api('GET', `/moves/${id}`);
  if (m.status !== 'draft') { location.replace(`#move/${id}`); return; }
  if (m.missing.length) { location.replace(`#move/${id}`); return; }
  if (!conf.hub_url && !conf.pool) { location.replace(`#ask/${id}`); return; } // no service: the person asks movers themselves
  frame('today'); const { stopped } = await api('GET', '/stop'); if (stopped) { show(html`${back(`#move/${id}`, t('back'))}${stoppedCard(stopped)}`); return bindStop(); }
  const p = m.private, empty = html`<span class="soft">${t('p_notyet')}</span>`, addr = (s) => [p[`${s}_street`], p[`${s}_plz`] !== m.brief[s].area && p[`${s}_plz`]].filter(Boolean).join(comma()) || empty; // the town goes out, and in Germany its postal code
  show(html`${back(`#move/${id}`, t('back'))}${head(t('send_h'))}
    <div class="half"><section class="card keep"><h2>${t('keep_h')}</h2><p class="soft small gap">${t('keep_p')}</p><dl class="kv gap"><dt>${t('p_name')}</dt><dd>${p.name || empty}</dd><dt>${t('p_phone')}</dt><dd>${p.phone ? html`<bdi dir="ltr">${p.phone}</bdi>` : empty}</dd><dt>${t('p_email')}</dt><dd>${p.email || empty}</dd><dt>${t('p_from')}</dt><dd>${addr('from')}</dd><dt>${t('p_to')}</dt><dd>${addr('to')}</dd></dl></section>
    <section class="card goes"><h2>${t('goes_h')}</h2><p class="soft small gap">${t('goes_p')}</p><div class="gap">${briefList(m.shared)}</div>${m.brief.items.some((i) => !i.id) ? html`<p class="soft small gap">${t('goes_own')}</p>` : ''}</section></div>${m.brief.volume_m3 >= conf.van_m3 ? html`<section class="card keep"><p>${t('send_full')}</p><a class="btn main gap" href="#ask/${id}">${t('a_self')}</a></section>` : ''}
    <section class="card"><label class="check"><input type="checkbox" id="c1"><span>${t('c_share')}</span></label><label class="check"><input type="checkbox" id="c2"><span>${t('c_broker')}</span></label>${conf.hub_url ? html`<label class="check"><input type="checkbox" id="c3"><span>${t('c_map')}</span></label>` : ''}
    ${daysTo(m.move.date_from) < 14 ? html`<p class="note warn gap">${t('wt_short')}</p>` : ''}<div class="row gap">${conf.hub_url ? html`<button class="btn main" data-via="hub">${t('send_hub')}</button>` : ''}${conf.pool ? html`<button class="btn ${conf.hub_url ? '' : 'main'}" data-via="self">${t(conf.demo && !conf.hub_url ? 'send_hub' : 'send_self')}</button>` : ''}<a class="btn" href="#ask/${id}">${t('a_self')}</a></div></section>`);
  on('[data-via]', 'click', (_, b) => busy(b, async () => {
    await api('POST', `/moves/${id}/send`, { via: b.dataset.via, consent: { share: $('#c1').checked, broker: $('#c2').checked, map: !!$('#c3')?.checked } });
    toast(t('sent')); location.hash = `#move/${id}`;
  }));
}

// ---- asking movers yourself: no service needed, every message goes out from the person's own mailbox
const chosen = { id: '', ticked: new Set(), lang: {}, wrote: {} }, AT_ONCE = 10, SHOWN = 8;
async function askPage(id, s) {
  s ||= await api('GET', `/moves/${id}/movers`); const { stopped } = await api('GET', '/stop'); // then only the answers are shown
  if (s.status !== 'draft') { location.replace(`#move/${id}`); return; }
  if (chosen.id !== id) Object.assign(chosen, { id, ticked: new Set(), lang: {}, wrote: {}, hand: false });
  frame('today');
  const again = (n) => askPage(id, n), url = `/moves/${id}/movers`, of = (st) => s.movers.filter((m) => m.status === st && (st === 'quoted' || st === 'found' || !m.by_agent)), found = of('found');
  // What the agent has sent shows as a number. The person meets a mover once there is an offer.
  const by = s.movers.filter((m) => m.by_agent && m.status !== 'found'), box = s.mailbox, agent = by.length ? html`<section class="card keep"><h2>${t('s_h', { n: by.length, k: by.filter((m) => m.status !== 'asked').length })}</h2><p class="gap">${t('s_p')}</p>${by.some((m) => m.old) ? html`<p class="note warn gap">${t('s_old')}</p>` : ''}</section>`
    : stopped ? '' : box ? html`<section class="card keep"><h2>${t('b_ok_h', { box: t(`box_${box}`) })}</h2><p class="gap">${t(s.agreed ? 'b_yes' : 'b_ok_p', { n: s.most })}</p></section>` : '';
  for (const n of chosen.ticked) if (!found.some((m) => m.id === n && m.email)) chosen.ticked.delete(n);
  const two = place(s.move.from) !== place(s.move.to), towns = new Intl.ListFormat(loc(), { type: 'conjunction' }).format(two ? [place(s.move.from), place(s.move.to)] : [place(s.move.from)]);
  const reach = (m) => html`${m.phone ? html`<a href="tel:${m.phone.replace(/[^+\d]/g, '')}"><bdi dir="ltr">${m.phone}</bdi></a>` : ''}${m.phone && (m.website || m.email) ? ' · ' : ''}${m.website ? html`<a href="${m.website}" target="_blank" rel="noopener noreferrer">${t('m_web')}</a>` : ''}${m.website && m.email ? ' · ' : ''}${m.email ? html`<bdi dir="ltr">${m.email}</bdi>` : ''}`;
  const about = (m) => (m.profile?.day || m.profile?.stars || m.profile?.services?.length || m.profile?.flags?.length ? html`<div>${chk(m.profile)}</div>${known(m.profile)}` : '');
  const who = (m) => html`<b>${m.name}</b><div class="soft small">${m.km === null ? '' : `${t('a_km', { km: dist(m.km), town: m.town })} · `}${reach(m)}</div>${about(m)}`;
  const quote = (m) => html`<details><summary>${t(m.cents ? 'edit' : 'a_price')}</summary><form class="grid gap" data-quote="${m.id}">${field(t('q_total', { cur: s.cur }), html`<input name="amount" type="number" min="0.01" step="0.01" required value="${m.cents ? m.cents / 100 : ''}">`)}${field(t('q_day'), html`<input name="day" type="date" required min="${cat.today}" value="${m.day || s.move.date_from}">`)}<label class="check all"><input type="checkbox" name="insured" ${m.insured ? raw('checked') : ''}><span>${t('q_ins')}</span></label><div class="all"><button class="btn main">${t('save')}</button></div></form></details>`;
  const set = (m, st, key) => html`<button class="btn sm" data-set="${st}" data-n="${m.id}">${t(key)}</button>`, gone = (m) => html`<button class="btn sm quiet danger" data-drop="${m.id}" aria-label="${t('remove')}: ${m.name}">${t('remove')}</button>`;
  const row = (m) => html`<li><div>${m.email ? html`<label class="check"><input type="checkbox" data-tick="${m.id}" ${chosen.ticked.has(m.id) ? raw('checked') : ''}><span><b>${m.name}</b></span></label><div class="soft small">${m.km === null ? '' : `${t('a_km', { km: dist(m.km), town: m.town })} · `}${reach(m)}</div>${about(m)}` : who(m)}</div><div class="row end">${m.email ? '' : set(m, 'asked', 'a_mark')}${gone(m)}</div></li>`;
  const wrote = (k) => (chosen.wrote[k] || []).filter((n) => found.some((m) => m.id === n));
  const side = (k) => { const list = found.filter((m) => m.side === k); if (!list.length) return ''; const l = (chosen.lang[k] ||= list[0].lang), mail = s.mails[l];
    return html`<section class="card" data-side="${k}"><h2>${t('a_near', { town: list[0].town })}</h2><p class="soft small gap">${t('a_notyet')}</p><ul class="list gap">${list.slice(0, SHOWN).map(row)}</ul>${list.length > SHOWN ? html`<details><summary>${t('a_more', { n: list.length - SHOWN })}</summary><ul class="list gap">${list.slice(SHOWN).map(row)}</ul></details>` : ''}
      ${list.some((m) => m.email) ? html`<div class="row gap"><button class="btn main" data-mail="${k}"></button></div><p class="soft small gap">${t('a_bcc', { n: AT_ONCE })}</p>` : ''}
      ${wrote(k).length ? html`<div class="note warn gap" role="group" aria-label="${t('w_sent_h')}"><b>${t('w_sent_h')}</b><p>${t('w_sent_p')}</p><div class="row gap"><button class="btn main" data-sent="${k}">${t('w_sent_y')}</button><button class="btn" data-unsent="${k}">${t('w_sent_n')}</button></div></div>` : ''}
      <details class="gap"><summary>${t('a_text')}</summary><div class="row gap">${field(t('a_lang'), sel('lang', l, Object.keys(s.mails).map((x) => [x, LANGS[x][0]])))}<button class="btn" data-copy="${l}">${t('copy')}</button></div><p class="gap"><b dir="auto">${mail.subject}</b></p><pre class="mail gap" dir="auto">${mail.body}</pre></details></section>`; };
  const search = html`<button class="btn ${found.length ? '' : 'main'}" id="search">${t('a_find', { x: towns })}</button><p class="soft small gap">${t('a_osm')}</p><p class="note gap" id="nobody" hidden>${t('a_none')}</p>`, alone = by.length || box;
  // Two ways, side by side: nobody needs an assistant, and nobody has to do it by hand.
  const mailCard = stopped ? '' : html`<section class="card" id="reply"><h2>${t('re_h')}</h2><p class="soft small gap">${t('re_p')}</p><form class="gap" id="reply-form">${field(t('re_f'), html`<input name="email" type="email" autocomplete="email" required maxlength="200" pattern="[^\\s@]+@[^\\s@]+\\.[^\\s@]+" value="${s.email || ''}">`)}<div class="row gap"><button class="btn ${s.email ? '' : 'main'}">${t('save')}</button>${s.email ? html`<span class="pill ok" id="reply-ok">${t('re_ok')}</span>` : ''}</div></form><p class="soft small gap">${t('re_auto')}</p></section>`;
  const ways = html`<div class="half"><section class="card goes" id="self"><h2>${t('w_self_h')}</h2><p class="gap">${t('w_self_p')}</p><div class="gap">${search}</div></section><section class="card keep" id="auto"><h2>${t('w_auto_h')}</h2><p class="gap">${t('w_auto_p')}</p><p class="gap">${t('b_p')}</p></section></div>`;
  const hand = () => html`${alone ? html`<section class="card">${search}</section>` : ways}
    ${side('from')}${side('to')}
    <section class="card"><details><summary>${t('m_add')}</summary><form class="grid gap" id="add-own">${field(t('m_name'), html`<input name="name" required maxlength="120">`)}${field(t('p_email'), html`<input name="email" type="email">`)}${field(t('p_phone'), html`<input name="phone">`)}${field(t('m_web'), html`<input name="website">`)}<div class="all"><button class="btn main">${t('save')}</button></div></form></details></section>`;
  show(html`${back(`#move/${id}`, t('edit_move'))}${stoppedCard(stopped)}${head(t('a_h'), t(by.length || box ? 'a_p2' : 'a_p'))}<div class="cols"><div class="stack">
    ${of('quoted').length ? html`<section class="card goes"><h2>${t('a_quotes')}</h2><ul class="list gap">${of('quoted').map((m) => html`<li><div><div class="big">${cash(m.cents / 100, s.cur, true)}</div>${who(m)}<p class="small">${day(m.day, { weekday: 'long', day: 'numeric', month: 'long' })} · ${t(m.insured ? 'insured_y' : 'insured_n')}${m.haggled ? ` · ${t('talked')}` : ''}</p>${quote(m)}</div><div class="row end"><button class="btn main" data-book="${m.id}">${t('a_book')}</button>${set(m, 'no', 'a_no')}</div></li>`)}</ul></section>` : ''}
    ${mailCard}
    ${agent}
    ${of('asked').length ? html`<section class="card"><h2>${t('a_asked')}</h2><ul class="list gap">${of('asked').map((m) => html`<li><div>${who(m)}${quote(m)}</div><div class="row end">${set(m, 'no', 'a_no')}${set(m, 'found', 'a_undo')}</div></li>`)}</ul></section>` : ''}
    ${stopped ? '' : alone ? html`<details id="hand" ${chosen.hand ? raw('open') : ''}><summary>${t('s_hand')}</summary><div class="stack gap">${hand()}</div></details>` : hand()}
    ${of('no').length ? html`<section class="card"><details><summary>${t('a_nos', { n: of('no').length })}</summary><ul class="list gap">${of('no').map((m) => html`<li><div>${who(m)}</div><div class="row end">${set(m, 'asked', 'a_back')}${gone(m)}</div></li>`)}</ul></details></section>` : ''}
  </div><aside class="stack">${stopped ? '' : permitCard(s)}<section class="card"><p class="small">${t('a_check')}</p><p class="soft small gap">${t('osm')}</p></section></aside></div>`);
  bindStop(); if ($('#permit')) $('#permit').onclick = (ev) => busy(ev.target, async () => { await api('PUT', '/mandate', { on: !s.mandate }); await askPage(id); });
  if ($('#hand')) $('#hand').ontoggle = (ev) => { chosen.hand = ev.target.open; };
  const picked = (k) => found.filter((m) => m.side === k && chosen.ticked.has(m.id));
  const count = () => main.querySelectorAll('[data-mail]').forEach((b) => { const n = picked(b.dataset.mail).length; b.disabled = !n || n > AT_ONCE; b.textContent = n === 1 ? t('a_mail1') : t('a_mail', { n }); });
  count();
  on('[data-tick]', 'change', (ev, x) => { chosen.ticked[ev.target.checked ? 'add' : 'delete'](Number(x.dataset.tick)); count(); });
  if ($('#reply-form')) $('#reply-form').onsubmit = (ev) => { ev.preventDefault(); busy(ev.submitter, async () => { await api('PUT', `/moves/${id}`, { private: { email: ev.target.email.value.trim() } }); await askPage(id); toast(t('saved')); }); };
  on('[data-mail]', 'click', (_, b) => {
    // Without an address for answers nobody is written to: a price would find no way back.
    if (!s.email) { toast(t('re_need')); const el = $('#reply-form [name=email]'); el.setAttribute('aria-invalid', 'true'); el.scrollIntoView({ block: 'center' }); el.focus(); return; }
    const k = b.dataset.mail, list = picked(k), mail = s.mails[chosen.lang[k]], one = list.length === 1;
    const a = document.createElement('a'); a.href = mailto(one ? list[0].email : '', mail.subject, mail.body) + (one ? '' : `&bcc=${list.map((m) => encodeURIComponent(m.email)).join(',')}`); document.body.append(a); a.click(); a.remove();
    // Opening the mail app sends nothing yet, so the person says whether it went out.
    chosen.wrote[k] = list.map((m) => m.id); again(s).then(() => $(`[data-sent=${k}]`)?.focus());
  });
  on('[data-sent]', 'click', (_, b) => busy(b, async () => { const k = b.dataset.sent, n = await api('POST', `${url}/asked`, { ids: wrote(k) }); delete chosen.wrote[k]; await again(n); toast(t('saved')); }));
  on('[data-unsent]', 'click', (_, b) => { delete chosen.wrote[b.dataset.unsent]; again(s); });
  on('[name=lang]', 'change', (ev, x) => { chosen.lang[x.closest('[data-side]').dataset.side] = ev.target.value; const k = x.closest('[data-side]').dataset.side; again(s).then(() => { const d = $(`[data-side=${k}] details:last-of-type`); d.open = true; $('[name=lang]', d).focus(); }); });
  on('[data-copy]', 'click', (_, b) => navigator.clipboard.writeText(s.mails[b.dataset.copy].body).then(() => toast(t('copied'))));
  on('[data-set]', 'click', (_, b) => busy(b, async () => again(await api('PUT', `${url}/${b.dataset.n}`, { status: b.dataset.set }))));
  on('[data-drop]', 'click', (_, b) => busy(b, async () => again(await api('DELETE', `${url}/${b.dataset.drop}`))));
  on('[data-quote]', 'submit', (ev, f) => { ev.preventDefault(); busy(ev.submitter, async () => { again(await api('PUT', `${url}/${f.dataset.quote}`, { status: 'quoted', amount: f.amount.value, day: f.day.value, ...(f.insured.checked ? { insured: true } : s.movers.find((m) => m.id === Number(f.dataset.quote))?.insured ? { insured: false } : {}) })); toast(t('saved')); }); });
  on('[data-book]', 'click', (_, b) => { const m = s.movers.find((x) => x.id === Number(b.dataset.book)); if (confirm(t('a_sure', { name: m.name, eur: cash(m.cents / 100, s.cur, true) }))) busy(b, async () => { await api('POST', `${url}/${m.id}/book`, {}); location.hash = `#move/${id}`; }); });
  if (stopped) return;
  $('#add-own').onsubmit = (ev) => { ev.preventDefault(); busy(ev.submitter, async () => again(await api('POST', url, Object.fromEntries(new FormData(ev.target))))); };
  $('#search').onclick = (ev) => busy(ev.target, async () => {
    const n = await api('POST', `${url}/find`, {}), old = new Set(s.movers.map((m) => m.id));
    // The nearest ones are ticked to start with; the person sees them and decides.
    for (const m of n.movers.filter((x) => x.side === 'from' && x.email && x.status === 'found' && !old.has(x.id)).slice(0, 5)) chosen.ticked.add(m.id);
    await again(n); toast(t('found', { n: n.added })); if (!n.movers.length) $('#nobody').hidden = false;
  });
}

/** The standing permission. The words are the same as in TERMS.md. */
const permitCard = (s) => html`<section class="card"><div class="between wrap"><h2>${t('permit_h')}</h2>${s.mandate ? html`<span class="pill ok">${t('permit_is', { day: day(s.mandate.at.slice(0, 10)) })}</span>` : ''}</div><details class="gap" ${s.mandate ? '' : raw('open')}><summary>${t('text')}</summary><p class="small gap">${t('permit_p', { n: s.most })}</p><p class="small gap">${t('permit_p2')}</p></details><button class="btn ${s.mandate ? '' : 'main'} gap" id="permit">${t(s.mandate ? 'permit_off' : 'permit_on')}</button></section>`;

// ---- a sent move
async function movePage(id) {
  const m = await api('GET', `/moves/${id}`);
  if (m.status === 'draft') return draft(m);
  frame('today');
  const steps = ['open', 'bundled', 'offered', 'accepted', 'confirmed'], at = m.status === 'done' ? 5 : steps.indexOf(m.status), o = m.offer;
  show(html`${back('#today', t('back'))}${head(route(m.move), html`<bdi>${m.id}</bdi> · ${span(m.move.date_from, m.move.date_to)}`, html`<div class="row"><button class="btn" id="print">${t('print')}</button>${m.via === 'own' ? '' : html`<button class="btn" id="ref">${t('refresh')}</button>`}</div>`)}
  <div class="cols"><div class="stack">${m.via === 'own' ? html`<section class="card">${m.status === 'done' ? html`<p>${t('ex_done')}</p>` : html`<p>${t('a_ex')}</p><button class="btn gap" id="unbook">${t('a_unbook')}</button>`}</section>` : html`<section class="card"><h2>${t('track_h')}</h2><ol class="track gap">${steps.map((s, i) => html`<li class="${i <= at ? 'on' : ''}" ${i === at ? raw('aria-current="step"') : ''}>${t(`st_${s}`)}</li>`)}</ol>${TEXT[`ex_${m.status}`] && !(m.past && m.status !== 'done') ? html`<p class="gap">${t(`ex_${m.status}`)}</p>` : ''}</section>`}
  ${m.via === 'self' && !conf.demo && m.status === 'open' ? html`<section class="card"><p>${t('self_p')}</p><a class="btn gap" href="#requests">${t('self_go')}</a></section>` : ''}${noticeCard(m)}
  ${m.words?.length ? html`<section class="card alert"><h2>${t('words_h')}</h2>${m.words.map((w) => html`<blockquote class="gap" dir="auto">${w.text}</blockquote>`)}<p class="soft small gap">${t('words_p')}</p></section>` : ''}
  ${o ? html`<section class="card goes"><h2>${t('offer_h')}</h2><div class="big gap">${offered(o)}</div><p>${t('offer_by', { mover: o.mover, city: o.city, day: day(o.day, { weekday: 'long', day: 'numeric', month: 'long' }) }).replace(/([,،])\s*[,،]/, '$1')}</p>${o.stars ? html`<p>${starsOf(o)}</p>` : ''}${m.via === 'own' ? '' : html`<p class="soft">${o.loads > 1 ? t('offer_loads', { n: o.loads }) : t('offer_solo')}</p>`}<p class="note ${o.insured ? '' : 'warn'} gap">${t(o.insured ? 'insured_y' : 'insured_n')}</p>${o.note ? html`<p class="gap">${o.note}</p>` : ''}${m.status === 'offered' ? html`<div class="row gap"><button class="btn main" id="yes">${t('accept')}</button><button class="btn" id="no">${t('decline')}</button></div>` : ''}</section>` : ''}
  ${m.handover && m.status !== 'done' ? html`<section class="card keep"><h2>${t('hand_h', { mover: o.mover })}</h2>${m.handed ? html`<p class="note gap">${t('hand_done')}</p>` : ''}<p class="soft gap">${t('hand_p')}</p><p class="gap">${t('hand_contact', { x: [o.contact.email, o.contact.phone, o.contact.website].filter(Boolean).join(', ') || '–' })}</p><form class="grid gap" id="priv">${field(t('p_name'), html`<input name="name" autocomplete="name" value="${m.private.name}">`)}${field(t('p_phone'), html`<input name="phone" autocomplete="tel" value="${m.private.phone}">`)}${['from', 'to'].map((s) => html`<h3 class="all">${t(`p_${s}`)}</h3>${field(t('p_street'), html`<input name="${s}_street" value="${m.private[`${s}_street`]}">`)}${field(t('p_extra'), html`<input name="${s}_extra" value="${m.private[`${s}_extra`]}">`)}${field(t('p_plz'), html`<input name="${s}_plz" value="${m.private[`${s}_plz`]}">`)}${field(t('p_city'), html`<input name="${s}_city" value="${m.private[`${s}_city`]}">`)}`)}<div class="all"><button class="btn">${t('save')}</button></div></form>
    ${m.handover_missing.length ? html`<p class="note warn gap">${t('hand_miss')} ${m.handover_missing.map((k) => (/^(from|to)_/.test(k) ? `${t(`p_${k.split('_')[0]}`)}: ${t(`p_${k.split('_')[1]}`)}` : t(`p_${k}`))).join(' · ')}</p>` : html`<pre class="mail gap" dir="auto">${m.handover.body}</pre><div class="row gap">${o.contact.email ? html`<a class="btn main" href="${mailto(o.contact.email, m.handover.subject, m.handover.body)}">${t('hand_mail')}</a>` : html`<span>${t('hand_nomail', { phone: o.contact.phone || o.contact.website })}</span>`}<button class="btn" id="cp">${t('copy')}</button>${m.handed ? '' : html`<button class="btn" id="handed">${t('mark_sent')}</button>`}</div>`}</section>` : ''}
  </div><aside><section class="card">${van([{ m3: m.brief.volume_m3 }], conf.van_m3)}<div class="gap">${briefList(m.brief)}</div></section>${canEdit(m) ? html`<button class="btn wide gap" id="edit">${t('edit_move')}</button>` : ''}<button class="btn wide gap" id="again">${t('copy_move')}</button><button class="btn quiet danger wide gap" id="del">${t('del_move')}</button></aside></div>`);
  $('#del').onclick = (e) => deleteMove(id, e.target); if ($('#edit')) $('#edit').onclick = (e) => editMove(m, e.target);
  if ($('#ref')) $('#ref').onclick = (e) => busy(e.target, async () => { const n = await api('GET', `/moves/${id}?refresh=1`); if (n.status === 'open' && ['offered', 'accepted', 'bundled'].includes(m.status)) toast(t('reopened')); await movePage(id); });
  if ($('#unbook')) $('#unbook').onclick = (e) => { if (confirm(t('a_unsure'))) busy(e.target, async () => { await api('POST', `/moves/${id}/reopen`, {}); goTo(`#ask/${id}`); }); };
  bindNotice(m); $('#print').onclick = () => print();
  $('#again').onclick = (e) => busy(e.target, async () => { const n = await api('POST', `/moves/${id}/copy`, {}); toast(t('copied_move')); location.hash = `#move/${n.id}`; });
  if ($('#handed')) $('#handed').onclick = (e) => busy(e.target, async () => { await api('POST', `/moves/${id}/handed`, {}); await movePage(id); });
  if ($('#yes')) $('#yes').onclick = (e) => { if (confirm(t('accept_sure', { eur: offered(o) }))) busy(e.target, async () => { await api('POST', `/moves/${id}/answer`, { accept: true }); await movePage(id); }); };
  if ($('#no')) $('#no').onclick = (e) => { if (confirm(t('decline_sure'))) busy(e.target, async () => { await api('POST', `/moves/${id}/answer`, { accept: false }); await movePage(id); }); };
  if ($('#priv')) $('#priv').onsubmit = (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); busy(e.submitter, async () => { await api('PUT', `/moves/${id}`, { private: v }); toast(t('saved')); await movePage(id); }); };
  if ($('#cp')) $('#cp').onclick = () => navigator.clipboard.writeText(m.handover.body).then(() => toast(t('copied')));
}

// ---- the 14-day notice, as the person sees it
const longDay = (d) => day(d, { weekday: 'long', day: 'numeric', month: 'long' });
const daysTo = (d) => Math.round((Date.parse(d) - Date.parse(cat.today)) / 864e5);
const canPush = () => 'Notification' in window;
function noticeCard(m) {
  const n = m.notice;
  if (!['open', 'bundled'].includes(m.status) || !n) return '';
  if (m.past) return html`<section class="card alert"><h2>${t('past_h')}</h2><p class="gap">${t('past_p')}</p><button class="btn main gap" id="reopen">${t('nf_dates')}</button></section>`;
  if (n.due && !n.acked) return html`<section class="card alert"><h2>${t('nf_h')}</h2><p class="gap">${t('nf_p', { day: longDay(m.move.date_from) })}</p><ul class="list gap"><li><div><b>${t('nf_dates_p')}</b></div><button class="btn main" id="reopen">${t('nf_dates')}</button></li><li><div><b>${t('nf_own')}</b></div></li><li><div><b>${t('nf_ask_p')}</b></div><button class="btn" id="selfask">${t('a_self')}</button></li><li><div><b>${t('ex_open')}</b></div><button class="btn" id="keep">${t('nf_keep')}</button></li></ul></section>`;
  if (n.due) return html`<section class="card"><p>${t('nf_kept')}</p><button class="btn gap" id="reopen">${t('nf_dates')}</button></section>`;
  return html`<section class="card"><p>${n.short ? t('wt_short') : html`<b>${t('wt_p', { day: longDay(n.day) })}</b>`}</p><p class="soft small gap">${t('wt_note')}</p><div class="row gap">${n.short ? '' : html`<button class="btn" id="cal">${t('wt_cal')}</button>`}${canPush() && Notification.permission !== 'granted' ? html`<button class="btn" id="push">${t('wt_push')}</button>` : ''}</div>${canPush() && Notification.permission === 'granted' ? html`<p class="small gap">${t('wt_push_ok')}</p>` : ''}</section>`;
}
function bindNotice(m) {
  const act = (id, fn) => { const b = $(id); if (b) b.onclick = () => busy(b, fn); };
  act('#keep', async () => { await api('POST', `/moves/${m.id}/keep`, {}); await movePage(m.id); });
  act('#selfask', async () => { if (!confirm(t('nf_self_sure'))) return; await api('POST', `/moves/${m.id}/reopen`, {}); goTo(`#ask/${m.id}`); });
  if ($('#reopen')) $('#reopen').onclick = (e) => editMove(m, e.target);
  act('#push', async () => { if (await Notification.requestPermission() === 'granted') await movePage(m.id); else toast(t('wt_push_no')); });
  act('#cal', () => saveFile(`bundlemove-${m.id}.ics`, 'text/calendar', calendar(m)));
}
function calendar(m) {
  const d = (x) => x.replace(/-/g, ''), txt = (x) => x.replace(/[\\;,]/g, '\\$&'), next = new Date(Date.parse(m.notice.day) + 864e5).toISOString().slice(0, 10);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bundlemove//EN', 'BEGIN:VEVENT', `UID:${m.id}@bundlemove`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d(m.notice.day)}`, `DTEND;VALUE=DATE:${d(next)}`, `SUMMARY:${txt(t('cal_title', { route: route(m.move) }))}`, `DESCRIPTION:${txt(t('cal_text', { id: m.id }))}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Bundlemove', 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
/** While the page is open: looks for news and shows a notification once for each. */
async function watch() {
  if (!unlocked || !canPush() || Notification.permission !== 'granted') return;
  try {
    const seen = new Set(JSON.parse(localStorage.getItem('notified') || '[]'));
    for (const x of (await api('GET', '/overview')).needs) {
      if (!['notfound', 'offer', 'handover', 'deadline'].includes(x.kind)) continue;
      const key = `${x.kind}:${x.id || cat.today}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const n = new Notification('Bundlemove', { body: needText(x), icon: 'logo.svg', tag: key });
      n.onclick = () => { focus(); location.hash = needLink(x); };
    }
    localStorage.setItem('notified', JSON.stringify([...seen].slice(-200)));
  } catch { /* the next round tries again */ }
}
setInterval(watch, 300_000);

// ---- organising
const GROUPS = { all: () => true, soon: (r) => r.notice.soon && !r.expired, told: (r) => r.notice.due && !r.expired, waiting: (r) => ['open', 'bundled'].includes(r.status) && !r.expired, offered: (r) => ['offered', 'accepted'].includes(r.status), confirmed: (r) => r.status === 'confirmed', past: (r) => r.expired || r.status === 'done' };
/** The list as a file for Excel or LibreOffice. Other people wrote parts of it, so nothing in it may start a formula. */
function table(rows) {
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const lines = rows.map((r) => [r.id, r.from.region, r.to.region, r.date_from, r.date_to, nr(r.volume_m3), r.expired ? t('rq_expired') : r.status === 'open' ? t('rq_waiting') : t(`st_${r.status}`), ['open', 'bundled'].includes(r.status) && !r.expired ? r.notice.day : '', loadText(r), extraText(r), r.offer ? nr(r.offer.cents / 100, 2) : '']);
  return `\ufeff${[[t('rq_req'), t('b_from'), t('b_to'), t('date_from'), t('date_to'), `${t('b_vol')} (m³)`, t('rq_stage'), t('rq_notice'), t('b_what'), t('b_extra'), 'EUR'], ...lines].map((l) => l.map(cell).join(';')).join('\r\n')}\r\n`;
}
async function requestsPage(group) {
  const { requests } = await api('GET', '/requests');
  frame('requests');
  if (!requests.length) return show(html`${head(t('rq_h'), t('rq_p'))}<div class="card empty"><h2>${t('rq_none')}</h2><p>${t('rq_none_p')}</p></div>`);
  let g = GROUPS[group] ? group : 'all', q = '';
  const told = (r) => {
    const n = r.notice;
    if (r.expired || !['open', 'bundled'].includes(r.status)) return html`<span class="soft">${t('nt_none')}</span>`;
    if (n.due) return html`<span class="pill ${n.seen ? 'ok' : 'late'}">${t(n.seen ? 'nt_got' : 'nt_not')}</span>${n.short ? html`<div class="soft small">${t('nt_short')}</div>` : ''}`;
    return html`<div>${t('nt_by', { day: day(n.day) })}</div><span class="${n.soon ? 'pill wait' : 'soft small'}">${n.days_left === 1 ? t('nt_left1') : t('nt_left', { n: n.days_left })}</span>`;
  };
  const act = (r) => (r.bundle_id ? html`<a class="btn sm" href="#bundle/${r.bundle_id}">${t('rq_bundle', { id: r.bundle_id })}</a>` : r.status !== 'open' || r.expired ? '' : r.fits ? html`<a class="btn sm" href="#bundles">${t('rq_fits')}</a>` : html`<button class="btn sm" data-make="${r.id}">${t('alone')}</button>`);
  const row = (r) => html`<tr><td><b>${route(r)}</b><div class="soft small num">${r.id}</div></td><td class="num">${span(r.date_from, r.date_to)}</td><td class="num">${vol(r.volume_m3)}</td><td>${r.expired ? html`<span class="pill">${t('rq_expired')}</span>` : r.status === 'open' ? html`<span class="pill">${t('rq_waiting')}</span>` : pill(r.status)}</td><td>${told(r)}</td><td><div class="row end">${act(r)}<button class="btn sm quiet" data-more="${r.id}" aria-expanded="false">${t('rq_details')}</button></div></td></tr>
    <tr class="more" id="more-${r.id}" hidden><td colspan="6"><div class="half">${briefList(r)}<div>${r.offer ? html`<p><b>${offered(r.offer)}</b> · ${r.offer.mover}, ${day(r.offer.day)}</p>` : ''}${['open', 'bundled'].includes(r.status) && !r.notice.due && !r.expired ? html`<button class="btn" data-tell="${r.id}">${t('tell')}</button>` : ''}</div></div></td></tr>`;
  const found = () => requests.filter(GROUPS[g]).filter((r) => `${r.id} ${route(r)}`.toLowerCase().includes(q));
  const list = () => {
    const hits = found();
    $('#rows').innerHTML = put(hits.length ? html`<div class="table"><table><thead><tr>${['rq_req', 'rq_dates', 'b_vol', 'rq_stage', 'rq_notice'].map((k) => html`<th>${t(k)}</th>`)}<th></th></tr></thead><tbody>${hits.map(row)}</tbody></table></div>` : html`<p class="soft">${t('rq_nomatch')}</p>`);
    on('[data-more]', 'click', (_, b) => { const el = $(`#more-${b.dataset.more}`); el.hidden = !el.hidden; b.setAttribute('aria-expanded', !el.hidden); });
    on('[data-make]', 'click', (_, b) => busy(b, async () => { const n = await api('POST', '/bundles', { ids: [b.dataset.make] }); location.hash = `#bundle/${n.id}`; }));
    on('[data-tell]', 'click', (_, b) => { if (confirm(t('tell_sure'))) busy(b, async () => { await api('POST', `/requests/${b.dataset.tell}/tell`, {}); toast(t('told_ok')); await requestsPage(g); }); });
  };
  show(html`${head(t('rq_h'), t('rq_p'))}<section class="card"><div class="between wrap"><div>${chips(t('rq_stage'), 'group', Object.keys(GROUPS).map((k) => [k, `${t(`rf_${k}`)} ${requests.filter(GROUPS[k]).length}`]), [g], 'radio')}</div><input id="find" type="search" aria-label="${t('rq_find')}" placeholder="${t('rq_find')}"><button class="btn sm" id="csv">${t('rq_csv')}</button></div><div id="rows" class="gap"></div></section>`);
  list();
  on('[name=group]', 'change', (_, el) => { g = el.value; list(); });
  $('#find').oninput = (e) => { q = e.target.value.trim().toLowerCase(); list(); };
  $('#csv').onclick = () => saveFile(`bundlemove-${cat.today}.csv`, 'text/csv;charset=utf-8', table(found()));
}
const count = (n) => (n === 1 ? t('load1') : t('loads', { n }));
const path = (stops) => stops.map((s) => s.region).filter((r, i, a) => r !== a[i - 1]).join(getLang() === 'ar' ? ' ← ' : ' → ');
/** The one switch that lets requests leave without a look at each. Off until the owner presses it. */
const autoCard = (a) => html`<section class="card"><div class="between wrap"><h2>${t('auto_h')}</h2>${a.on ? html`<span class="pill ok">${t('auto_is')}</span>` : ''}</div><p class="gap">${t('auto_p')}${a.mailbox ? ` ${t('auto_from', { box: a.mailbox })}` : ''}</p>${a.mailbox || a.on ? html`<button class="btn gap" id="auto">${t(a.on ? 'auto_off' : 'auto_on')}</button>` : html`<p class="gap">${t('auto_box')}<br><code dir="ltr">node bin/bundlemove.mjs alert</code></p>`}</section>`;
async function bundlesPage() {
  const d = await api('GET', '/bundles'), by = Object.fromEntries(d.briefs.map((b) => [b.id, b]));
  frame('bundles');
  const running = d.bundles.filter((b) => !['done', 'declined'].includes(b.status)), used = new Set(d.suggestions.flatMap((s) => s.members)), waiting = d.briefs.filter((b) => b.status === 'open' && !used.has(b.id));
  const line = (b) => html`${van(b.members.map((id) => ({ m3: by[id]?.volume_m3 || 0 })), d.van_m3)}<p class="soft small num">${count(b.members.length)} · ${vol(b.volume)} · ${span(b.date_from, b.date_to)}</p>`;
  show(html`${head(t('bundles_h'), t('bundles_p'))}<div class="cols"><div class="stack">${autoCard(d.auto)}<section class="card"><h2>${t('sug_h')}</h2>${d.suggestions.length ? html`<ul class="list gap">${d.suggestions.map((s, i) => html`<li><div class="half"><div><b>${path(s.stops)}</b><p class="gap">${s.ready ? html`<span class="pill ok">${t(`bk_r_${s.ready}`)}</span>` : html`<span class="pill">${t('bk_open', { day: day(s.asks_on) })}</span>`}</p><p class="soft small gap">${t('saves', { a: dist(s.km), b: dist(s.solo_km) })}<br>${t('bk_areas', { n: s.areas })}<br>${s.movers ? t('bk_movers', { n: s.movers }) : html`${t('ask_none')} <a href="#movers">${t('ask_find')}</a>`}${s.by_hand ? html`<br>${t('bk_hand')}` : ''}</p><button class="btn ${i ? '' : 'main'} gap" data-make="${s.members.join(',')}">${t('make')}</button></div><div>${line(s)}<p class="num"><b>${t('bk_full', { n: Math.round(s.full * 100) })}</b></p></div></div></li>`)}</ul>` : html`<p class="soft gap">${t('sug_none')}</p>`}</section>
    ${running.length ? html`<section class="card"><h2>${t('running_h')}</h2><ul class="list gap">${running.map((b) => html`<li><div><a href="#bundle/${b.id}"><b>${t('bundle_n', { id: b.id })}: ${path(b.stops)}</b></a><div class="soft small num">${count(b.members.length)} · ${vol(b.volume)} · ${span(b.date_from, b.date_to)}</div></div>${pill(b.status)}</li>`)}</ul></section>` : ''}
    ${waiting.length ? html`<section class="card"><h2>${t('open_h')}</h2><ul class="list gap">${waiting.map((b) => html`<li><div><b>${route(b)}</b><div class="soft small num">${vol(b.volume_m3)} · ${span(b.date_from, b.date_to)}</div></div><button class="btn sm" data-make="${b.id}">${t('alone')}</button></li>`)}</ul></section>` : ''}</div>
    <aside class="side card">${map([...running.map((b) => ({ stops: b.stops, dim: true })), ...d.suggestions])}</aside></div>`);
  if ($('#auto')) $('#auto').onclick = (e) => { if (d.auto.on || confirm(t('auto_sure'))) busy(e.target, async () => { await api('PUT', '/bundler', { on: !d.auto.on }); await bundlesPage(); }); };
  on('[data-make]', 'click', (_, b) => busy(b, async () => { const n = await api('POST', '/bundles', { ids: b.dataset.make.split(',') }); location.hash = `#bundle/${n.id}`; }));
}
async function bundlePage(id) {
  const b = await api('GET', `/bundles/${id}`);
  frame('bundles');
  const idx = Object.fromEntries(b.members.map((m, i) => [m.id, i])), asked = new Set(b.messages.filter((x) => x.kind === 'request' && x.status !== 'rejected').map((x) => x.mover_id)), sent = b.messages.filter((x) => x.kind === 'request' && x.status === 'sent'), refused = new Set(sent.filter((x) => x.answer === 'no').map((x) => x.mover_id)), priced = new Set(b.quotes.map((q) => q.mover_id)), openStep = ['planned', 'asking'].includes(b.status);
  show(html`${back('#bundles', t('nav_bundles'))}${head(`${t('bundle_n', { id })}: ${path(b.stops)}`, `${span(b.date_from, b.date_to)} · ${t('saves', { a: dist(b.km), b: dist(b.solo_km) })}`, pill(b.status))}
  <div class="cols"><div class="stack"><section class="card"><h2>${t('in_van')}</h2><div class="gap">${van(b.members.map((m) => ({ m3: m.volume_m3 })), b.van_m3)}</div><ul class="list gap">${b.members.map((m, i) => html`<li><div class="row">${dot(i)}<div><b>${route(m)}</b> <span class="soft small num">${m.id}</span><div class="soft small">${loadText(m)}</div></div></div>${['offered', 'accepted', 'confirmed', 'done'].includes(m.status) ? html`<div class="row"><span class="num">${m.offer ? offered(m.offer) : ''}</span>${pill(m.status)}</div>` : html`<span class="num">${vol(m.volume_m3)}</span>`}</li>`)}</ul></section>
  ${b.quotes.length || b.status === 'asking' ? html`<section class="card"><h2>${t('quotes_h')}</h2>${sent.length ? html`<p class="soft gap">${t('s_h', { n: sent.length, k: sent.filter((x) => priced.has(x.mover_id) || refused.has(x.mover_id)).length })}</p>` : ''}${b.quotes.length ? html`<div class="table gap"><table><thead><tr><th>${t('q_mover')}</th><th>${t('q_day')}</th><th>${t('q_total', { cur: b.cur })}</th><th>${t('q_split')}</th><th></th></tr></thead><tbody>${b.quotes.map((q, i) => html`<tr><td><b>${q.name}</b><div class="soft small">${q.insured ? t('q_ins') : ''}</div></td><td>${day(q.day)}</td><td class="num"><b>${cash(q.cents / 100, b.cur, true)}</b></td><td class="num small">${b.members.map((m) => html`<div class="row">${dot(idx[m.id])}${cash(q.shares[m.id] / 100, b.cur, true)}</div>`)}</td><td>${b.status === 'asking' ? html`<button class="btn sm ${i ? '' : 'main'}" data-choose="${q.id}" data-eur="${cash(q.cents / 100, b.cur, true)}">${t('choose')}</button>` : q.id === b.quote_id ? html`<span class="pill ok">${t('chosen')}</span>` : ''}</td></tr>`)}</tbody></table></div>` : ''}
    ${openStep ? html`<details class="gap" ${b.quotes.length ? '' : raw('open')}><summary>${t('quote_add')}</summary><form class="grid" id="quote">${field(t('q_mover'), sel('mover_id', '', b.movers.map((m) => [m.id, m.name])))}${field(t('q_total', { cur: b.cur }), html`<input name="euros" type="number" min="1" step="0.01" required>`)}${field(t('q_day'), html`<input name="day" type="date" min="${b.date_from}" max="${b.date_to}" value="${b.date_from}" required>`)}${field(t('q_note'), html`<input name="note" maxlength="300">`)}<label class="check all"><input type="checkbox" name="insured"><span>${t('q_ins')}</span></label><div class="all"><button class="btn">${t('save')}</button></div></form></details>` : ''}</section>` : ''}
  ${openStep ? html`<section class="card"><h2>${t('ask_h')}</h2><p class="soft gap">${t('ask_p')}</p>${b.movers.length ? html`<ul class="list gap">${b.movers.slice(0, 12).map((m) => html`<li><label class="check"><input type="checkbox" value="${m.id}" name="ask" ${asked.has(m.id) ? raw('disabled') : ''}><span><b>${m.name}</b><span class="soft small"> ${m.city} · ${t('away', { n: dist(m.km) })}${m.licensed ? ` · ${t('m_lic')}` : ''}${m.insured ? ` · ${t('m_ins')}` : ''}</span></span></label>${asked.has(m.id) ? html`<span class="pill">${t(refused.has(m.id) && !priced.has(m.id) ? 'a_no' : 'asked')}</span>` : ''}</li>`)}</ul>${b.movers.slice(0, 12).every((m) => asked.has(m.id)) ? '' : html`<button class="btn main gap" id="ask">${t('ask_btn')}</button>`}` : html`<p class="gap">${t('ask_none')} <a href="#movers">${t('ask_find')}</a></p>`}</section>` : ''}
  <div class="row">${b.status === 'confirmed' ? html`<button class="btn main" id="done">${t('mark_done')}</button>` : ''}${['confirmed', 'done'].includes(b.status) ? '' : html`<button class="btn quiet danger" id="dis">${t('dissolve')}</button>`}</div></div>
  <aside class="side stack"><section class="card">${map([b])}</section><section class="card"><h2>${t('route_h')}</h2><ol class="stops gap">${b.stops.map((s) => html`<li>${dot(idx[s.id])}<span>${t(s.type === 'pickup' ? 'load' : 'unload', { x: s.region })}</span></li>`)}</ol></section></aside></div>`);
  const again = () => bundlePage(id);
  on('[data-choose]', 'click', (_, x) => { if (confirm(t('choose_sure', { eur: x.dataset.eur }))) busy(x, async () => { await api('POST', `/quotes/${x.dataset.choose}/choose`, {}); await again(); }); });
  if ($('#quote')) $('#quote').onsubmit = (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); busy(e.submitter, async () => { await api('POST', `/bundles/${id}/quotes`, { ...v, insured: v.insured === 'on' }); await again(); }); };
  if ($('#ask')) $('#ask').onclick = (e) => busy(e.target, async () => { const movers = [...main.querySelectorAll('[name=ask]:checked')].map((x) => Number(x.value)); if (!movers.length) return; const r = await api('POST', `/bundles/${id}/ask`, { movers }); toast(t('written', { n: r.written })); location.hash = '#outbox'; });
  if ($('#done')) $('#done').onclick = (e) => busy(e.target, async () => { await api('POST', `/bundles/${id}/done`, {}); await again(); });
  if ($('#dis')) $('#dis').onclick = (e) => { if (confirm(t('dissolve_sure'))) busy(e.target, async () => { await api('DELETE', `/bundles/${id}`); location.hash = '#bundles'; }); };
}
async function moversPage(editing) {
  const list = await api('GET', '/movers');
  frame('movers');
  const form = (m = {}) => html`<form class="grid gap" data-id="${m.id || ''}">${field(t('m_name'), html`<input name="name" required value="${m.name}">`)}${field(t('country'), sel('country', (m.area && (/^[A-Z]{2}/.exec(m.area)?.[0] || 'DE')) || homeland, lands()))}${field(t('area'), html`<input name="area" required value="${/^[A-Z]{2}/.test(m.area || '') ? m.city : m.area}">`)}${field(t('p_email'), html`<input name="email" type="email" value="${m.email}">`)}${field(t('p_phone'), html`<input name="phone" value="${m.phone}">`)}${field(t('m_web'), html`<input name="website" type="url" value="${m.website}">`)}${field(t('m_cap'), html`<input name="capacity" type="number" min="1" max="200" value="${m.capacity}">`)}<div class="all">${[['licensed', 'm_lic'], ['insured', 'm_ins'], ['no_contact', 'm_no']].map(([k, l]) => html`<label class="check"><input type="checkbox" name="${k}" ${m[k] ? raw('checked') : ''}><span>${t(l)}</span></label>`)}</div><div class="all row"><button class="btn main">${t('save')}</button>${m.id ? html`<button type="button" class="btn quiet danger" data-del="${m.id}" data-name="${m.name}">${t('remove')}</button>` : ''}</div></form>`;
  show(html`${head(t('movers_h'), t('movers_p'))}<div class="half"><section class="card"><form id="near" class="row"><label class="f"><span>${t('find_near')}</span><input name="area" required></label>${field(t('country'), sel('country', homeland, lands()))}<button class="btn main">${t('find')}</button></form><p class="soft small gap">${t('osm')}</p></section><section class="card"><details><summary>${t('m_add')}</summary>${form()}</details></section></div>
  <section class="card gap">${list.length > 8 ? html`<input id="find" type="search" aria-label="${t('m_find')}" placeholder="${t('m_find')}">` : ''}${list.length ? html`<ul class="list">${list.map((m) => (editing === m.id ? html`<li><div>${form(m)}</div></li>` : html`<li><div><b>${m.name}</b><div class="soft small">${/^[A-Z]{2}/.test(m.area) ? `${m.city}, ${land(m.area.slice(0, 2))}` : `${m.area} ${m.city}`}${m.capacity ? ` · ${vol(m.capacity)}` : ''}${m.email ? ` · ${m.email}` : m.phone ? ` · ${m.phone}` : ''}</div></div><div class="row">${m.no_contact ? html`<span class="pill wait">${t('m_no')}</span>` : ''}${m.licensed ? html`<span class="pill ok">${t('m_lic')}</span>` : ''}${m.insured ? html`<span class="pill ok">${t('m_ins')}</span>` : ''}<button class="btn sm" data-edit="${m.id}">${t('edit')}</button></div></li>`))}</ul>` : html`<div class="empty"><h2>${t('movers_none')}</h2></div>`}</section>`);
  $('#near').onsubmit = (e) => { e.preventDefault(); busy(e.submitter, async () => { const r = await api('POST', '/movers/search', { area: e.target.area.value, country: e.target.country.value }); toast(t('found', { n: r.added })); await moversPage(); }); };
  on('form[data-id]', 'submit', (e, f) => { e.preventDefault(); const v = Object.fromEntries(new FormData(f)); for (const k of ['licensed', 'insured', 'no_contact']) v[k] = v[k] === 'on'; busy(e.submitter, async () => { await api(f.dataset.id ? 'PUT' : 'POST', `/movers${f.dataset.id ? `/${f.dataset.id}` : ''}`, v); toast(t('saved')); await moversPage(); }); });
  on('[data-edit]', 'click', (_, b) => moversPage(Number(b.dataset.edit)));
  on('[data-del]', 'click', (_, b) => { if (confirm(t('m_del_sure', { name: b.dataset.name }))) busy(b, async () => { await api('DELETE', `/movers/${b.dataset.del}`); await moversPage(); }); });
  if ($('#find')) $('#find').oninput = (e) => { const q = e.target.value.trim().toLowerCase(); main.querySelectorAll('.list>li').forEach((li, i) => { li.hidden = !`${list[i].name} ${list[i].area} ${list[i].city}`.toLowerCase().includes(q); }); };
}
async function outboxPage(editing) {
  const list = await api('GET', '/messages'), waiting = list.filter((m) => ['draft', 'approved'].includes(m.status)), past = list.filter((m) => !['draft', 'approved'].includes(m.status));
  frame('outbox', { outbox: waiting.length });
  show(html`${head(t('outbox_h'), t('outbox_p'))}${waiting.length ? waiting.map((m) => html`<section class="card"><div class="between"><h2>${m.mover}</h2><span class="pill ${m.status === 'draft' ? 'wait' : 'ok'}">${t(m.auto ? 'out_auto' : `ms_${m.status}`)}</span></div>${editing === m.id ? html`<form class="stack gap" data-save="${m.id}">${field(t('subject'), html`<input name="subject" value="${m.subject}">`)}${field(t('text'), html`<textarea name="body" rows="16">${m.body}</textarea>`)}<button class="btn main">${t('save')}</button></form>` : html`<p class="gap"><b>${m.subject}</b></p><pre class="mail gap" dir="auto">${m.body}</pre><div class="row gap">${m.status === 'draft' ? html`<button class="btn main" data-to="approved" data-m="${m.id}">${t('approve')}</button><button class="btn" data-edit="${m.id}">${t('edit')}</button>` : html`${m.auto ? '' : m.email ? html`<a class="btn main" href="${mailto(m.email, m.subject, m.body)}">${t('mail_open')}</a>` : html`<span>${t('no_mail', { x: m.phone || m.website || '–' })}</span>`}<button class="btn" data-copy="${m.id}">${t('copy')}</button><button class="btn" data-to="sent" data-m="${m.id}">${t('mark_sent')}</button>`}<button class="btn quiet danger" data-to="rejected" data-m="${m.id}">${t('reject')}</button></div>`}</section>`) : html`<div class="card empty"><h2>${t('outbox_none')}</h2></div>`}
  ${past.length ? html`<section class="card"><ul class="list">${past.map((m) => html`<li><div><b>${m.mover}</b><div class="soft small">${m.subject}</div></div><span class="pill">${t(`ms_${m.status}`)}</span></li>`)}</ul></section>` : ''}`);
  on('[data-to]', 'click', (_, b) => busy(b, async () => { await api('PUT', `/messages/${b.dataset.m}`, { status: b.dataset.to }); await outboxPage(); }));
  on('[data-edit]', 'click', (_, b) => outboxPage(Number(b.dataset.edit)));
  on('[data-copy]', 'click', (_, b) => navigator.clipboard.writeText(list.find((m) => m.id === Number(b.dataset.copy)).body).then(() => toast(t('copied'))));
  on('[data-save]', 'submit', (e, f) => { e.preventDefault(); busy(e.submitter, async () => { await api('PUT', `/messages/${f.dataset.save}`, Object.fromEntries(new FormData(f))); await outboxPage(); }); });
}

/** Windows cuts off long mail links, and Arabic makes them long. Then the text goes to the clipboard and only the rest into the link. */
const openMail = (href) => { const a = document.createElement('a'); a.href = href; a.dataset.asis = ''; document.body.append(a); a.click(); a.remove(); };
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="mailto:"]'); if (!a || 'asis' in a.dataset || a.href.length <= 1900) return;
  e.preventDefault(); const full = a.href, short = full.replace(/([?&])body=[^&]*&?/, '$1').replace(/[?&]$/, ''), text = decodeURIComponent(/[?&]body=([^&]*)/.exec(full)[1]);
  navigator.clipboard.writeText(text.replace(/\r/g, '')).then(() => { toast(t('a_pasted'), 12_000); openMail(short); }, () => openMail(full));
});

// ---- go
const locked = () => { unlocked = false; frame(''); show(html`<div class="card empty"><h1>${t('locked_h')}</h1><p class="gap">${t('locked_p')}</p></div>`); };
// One page is drawn at a time, and only the latest click counts, so a slow page never lands on top of a newer one.
let turn = 0, drawing = Promise.resolve();
function go() { const mine = ++turn; return (drawing = drawing.then(() => (mine === turn ? draw() : undefined))); }
async function draw() {
  try {
    // Whatever was typed last is stored before the next page asks for it.
    await unsaved(); unsaved = () => {};
    if (!cat) { cat = await api('GET', '/catalog'); settle(); } conf ??= await api('GET', '/settings'); unlocked = true;
    const [page, id] = location.hash.slice(1).split('/');
    if (!conf.operator) view = 'customer'; else if (SIDE[page] && SIDE[page] !== view) setView(SIDE[page]);
    await ({ new: fresh, requests: () => requestsPage(id), move: () => movePage(id), send: () => sendPage(id), ask: () => askPage(id), bundles: bundlesPage, bundle: () => bundlePage(id), movers: () => moversPage(), outbox: () => outboxPage() }[page] || today)();
    document.title = `${$('h1')?.textContent || ''} · Bundlemove`;
  } catch (e) { if (e.message === 'locked') return locked(); fail(e); if (e.message === 'not_found' && location.hash !== '#today') location.replace('#today'); }
}
let saved; try { saved = localStorage.getItem('language'); } catch { /* private mode */ }
setLang(saved || navigator.languages.map((l) => l.slice(0, 2)).find((l) => LANGS[l]) || 'en');
addEventListener('hashchange', () => { scrollTo(0, 0); const mine = turn + 1; go().then(() => { if (mine === turn) toTop(); }); });
// Only moves the focus. Following the link would look like a new page and redraw a half-filled form.
$('#skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });
go().then(watch);
