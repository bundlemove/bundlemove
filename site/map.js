// The map and the moving list on the landing page. Both follow one clock: a request appears, joins others in a van,
// is on the way and arrives. Trips are simulated unless a service is set in site/config.mjs.
// They play in the visitor's own country and start or end in their town, see visitor.js.
import { order, invent, opening, saved } from './trips.js';
import { writer, nameOf } from './estimate.js';
import { get, world, here, choose as settleOn } from './visitor.js';
const NS = 'http://www.w3.org/2000/svg', root = document.documentElement;
const el = (n, a = {}, text) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (text) e.textContent = text; return e; };
const $ = (s) => document.querySelector(s);
const lang = root.lang, base = root.dataset.base, hub = root.dataset.hub.replace(/\/+$/, '');
const { samples, map: MAP, t, unit } = JSON.parse($('#scene').textContent), own = root.dataset.country;
const say = (k, v = {}) => t[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
const w = await world;
/** Volumes and distances in the units people use in the country on the map. */
const inUnits = () => writer(lang, pick.value, w, unit);
const svg = $('#map svg'), live = svg.querySelector('.live'), buttons = [$('#play')], line = $('#say'), pick = $('#land'), body = $('#board'), note = $('#board-note');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a-motion');
const ROWS = 7;

let scene, shot, turn = 0, clock = 0, last = 0, playing = !calm, seen = true, alone = 0, real = [], home = null;

function row(l, stage) {
  const tr = document.createElement('tr'); tr.dataset.load = l.i;
  const name = (n) => { const b = document.createElement('bdi'); b.textContent = n; return b; };
  const th = document.createElement('th'), way = document.createElement('span'); th.scope = 'row'; way.textContent = t.to; th.append(name(l.a.n), ' ', way, ' ', name(l.b.n)); tr.append(th);
  if (l.real) { const tag = document.createElement('i'); tag.className = 'tag'; tag.textContent = t.real; th.append(' ', tag); }
  const cell = (c, k, text) => { const td = document.createElement('td'); td.className = c; td.dataset.l = t[k]; td.append(text); tr.append(td); };
  cell('w', 'th_what', l.what || ''); cell('m', 'th_m3', inUnits().space(l.m3)); const free = document.createElement('span'); free.textContent = say('days', { n: l.days }); cell('d', 'th_days', free); tr.lastChild.dataset.l = say('days_m', { n: l.days });
  cell('s', 'th_state', document.createElement('b')); mark(tr, l, stage);
  return tr;
}
/** Sets the status of a row. A real request always keeps the status the service gave it. */
function mark(tr, l, stage) {
  const st = tr?.querySelector('.s b'), now = l.stage || stage; if (!st || st.className === `st ${now}`) return;
  st.className = `st ${now}`; st.textContent = t[`st_${now}`];
}
const find = (l) => body.querySelector(`[data-load="${l.i}"]`);
/** A request comes in at the top; the others move down and the oldest drops out. */
function enter(l) {
  const was = new Map([...body.rows].map((tr) => [tr, tr.getBoundingClientRect().top])), fresh = row(l, 'open');
  const top = window.scrollY; find(l)?.remove(); body.prepend(fresh); while (body.rows.length > ROWS) body.lastElementChild.remove();
  if (!playing || window.scrollY !== top) return;
  for (const [tr, y] of was) if (tr.isConnected) tr.animate([{ transform: `translateY(${y - tr.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
  fresh.animate([{ transform: 'translateY(-100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

function setUp(i) {
  turn = i; clock = 0;
  const van = scene.vans[i], mine = [...new Set(van.stops.map((s) => s.load))].map((k) => scene.loads[k]);
  const others = scene.loads.filter((l) => !mine.includes(l) && (l.van === null || l.real));
  const point = (s) => (s.up ? scene.loads[s.load].a : scene.loads[s.load].b), pts = van.stops.map(point);
  const bend = (a, b) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; return `Q${mx - (b.y - a.y) * 0.09} ${my + (b.x - a.x) * 0.09} ${b.x} ${b.y}`; };
  live.replaceChildren();
  for (const l of others) live.append(el('path', { d: `M${l.a.x} ${l.a.y}${bend(l.a, l.b)}`, class: 'other' }));
  const wishes = mine.map((l) => { const p = el('path', { d: `M${l.a.x} ${l.a.y}${bend(l.a, l.b)}`, class: 'wish' }); live.append(p); return p; });
  const at = [0]; let d = `M${pts[0].x} ${pts[0].y}`; const road = el('path', { class: 'road' }); live.append(road);
  for (let k = 1; k < pts.length; k++) { d += bend(pts[k - 1], pts[k]); road.setAttribute('d', d); at.push(road.getTotalLength()); }
  const mid = scene.w / 2, places = [];
  for (const [k, p] of pts.entries()) {
    let q = places.find((x) => x.n === p.n);
    if (!q) {
      q = { n: p.n, first: k, g: el('g', { class: p.home ? 'place home' : 'place', transform: `translate(${p.x} ${p.y})` }) };
      const right = p.x < mid; let dy = 9;
      for (const o of places) if (Math.abs(o.y - p.y) < 30 && Math.abs(o.x - p.x) < 220 && o.right === right) dy = p.y >= o.y ? 30 : -14;
      Object.assign(q, { x: p.x, y: p.y, right });
      q.g.append(el('circle', { r: p.home ? 14 : 9 }), el('text', { x: right ? 18 : -18, y: dy, 'text-anchor': right ? 'start' : 'end' }, p.n)); live.append(q.g); places.push(q);
    }
    q.last = k;
  }
  const car = el('g', { class: 'car' }), icon = el('image', { href: `${base}logo.svg`, width: 84, height: 63, x: -42, y: -56 }); car.append(icon); live.append(car);
  shot = { van, mine, came: 0, single: false, wishes, road, at, long: at.at(-1), places, car, icon, end: 5200 + Math.max(5200, van.stops.length * 1150) };
  frame();
}
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
function frame() {
  const s = shot, n = s.mine.length, T1 = 2900, T2 = 4500, T3 = s.end - 200;
  while (s.came < n && clock >= 300 + s.came * 750) enter(s.mine[s.came++]);
  s.wishes.forEach((w, i) => w.setAttribute('opacity', ease((clock - 300 - i * 750) / 500) * (1 - ease((clock - T1) / 700))));
  const drawn = ease((clock - T1) / 1500); s.road.setAttribute('stroke-dasharray', `${drawn * s.long} ${s.long + 5}`);
  const trip = (clock - T2) / (T3 - T2), steps = s.at.length - 1; let len = 0, stop = -1;
  if (trip >= 0) { const f = Math.min(trip, 1) * steps, k = Math.min(steps - 1, Math.floor(f)); len = s.at[k] + (s.at[k + 1] - s.at[k]) * ease((f - k) * 1.18); stop = trip >= 1 ? steps : (f - k) * 1.18 >= 1 ? k + 1 : k; }
  const p = s.road.getPointAtLength(len), q = s.road.getPointAtLength(Math.min(s.long, len + 3));
  s.car.setAttribute('transform', `translate(${p.x} ${p.y})`); s.car.setAttribute('opacity', ease((clock - T1 - 900) / 400));
  if (Math.abs(q.x - p.x) > 0.4) s.icon.setAttribute('transform', q.x < p.x ? 'scale(-1 1)' : '');
  for (const x of s.places) { x.g.setAttribute('opacity', ease((clock - x.first * 180) / 400)); x.g.classList.toggle('done', stop >= x.last); }
  if (clock >= T1) for (const l of s.mine) { const at = (up) => s.van.stops.findIndex((e) => e.load === l.i && e.up === up); mark(find(l), l, stop >= at(false) ? 'done' : stop >= at(true) ? 'moving' : 'bundled'); }
  // In between, somebody new who still travels alone.
  const free = scene.loads.filter((l) => l.van === null && !s.mine.includes(l));
  if (!s.single && free.length && clock > T2 + 1700) { s.single = true; enter(free[alone++ % free.length]); }
  for (const l of s.mine) find(l)?.classList.toggle('on', clock < T3 + 1500); for (const tr of body.rows) if (!s.mine.some((l) => l.i === +tr.dataset.load)) tr.classList.remove('on');
  const inside = s.van.stops.slice(0, stop + 1).reduce((m, e) => m + (e.up ? 1 : -1) * scene.loads[e.load].m3, 0);
  const text = clock < T1 ? say('s_find', { n }) : clock < T2 ? say('s_bundle', { n }) : clock < T3 ? say('s_drive', { m: inUnits().space(Math.max(0, inside)), cap: inUnits().space(20) }) : s.van.saved ? say('s_saved', { km: inUnits().way(s.van.saved) }) : t.s_done;
  if (line.textContent !== text) line.textContent = text;
}
function tick(now) {
  const dt = Math.min(60, now - last); last = now;
  if (playing && seen) { clock += dt; if (clock > shot.end + 2400) setUp((turn + 1) % scene.vans.length); else frame(); }
  requestAnimationFrame(tick);
}
function label() { for (const b of buttons) { b.textContent = playing ? t.pause : t.play; b.hidden = false; } }

function show(map) {
  const mine = real.map((r) => ({ ...r, a: spot(map, r.from), b: spot(map, r.to) })).filter((r) => r.a && r.b && [r.from.country, r.to.country].includes(map.code)).slice(0, 20), n = mine.length, play = invent(map, samples, lang, home && spot(map, home));
  mine.forEach((l, i) => { l.i = i; });
  const groups = [...new Set(mine.map((l) => l.group).filter(Boolean))].map((g) => mine.filter((l) => l.group === g)).filter((g) => g.length > 1);
  scene = { w: map.w, loads: [...mine, ...play.loads.map((l) => ({ ...l, i: l.i + n }))], vans: [...groups.map((g) => ({ stops: order(g), saved: saved(g, order(g), map.u) })), ...play.vans.map((v) => ({ ...v, stops: v.stops.map((s) => ({ ...s, load: s.load + n })) }))] };
  if (map.d) {
    svg.setAttribute('viewBox', `-20 -20 ${map.w + 40} ${map.h + 40}`); svg.querySelector('.land').setAttribute('d', map.d);
    svg.querySelector('.dots').replaceChildren(...map.cities.map((c) => el('circle', { cx: c.x, cy: c.y, r: 3 })));
  }
  const rows = opening(scene, ROWS); body.replaceChildren(...rows.map(([l, stage]) => row(l, stage)));
  $('.board').style.setProperty('--rows', rows.length); note.textContent = n ? t.board_mix : t.board_ex;
  setUp(0); if (calm && !playing) { clock = shot.end; frame(); }
}
async function choose(code) {
  try { const map = await get(`maps/${code.toLowerCase()}.json`); if (pick.value === code) show(map); }
  catch { pick.value = own; if (scene.w !== MAP.w) choose(own); }
}
/** Where a town lies on a map, if it is on it. */
function spot(map, { at: [lat, lon], town }) {
  const [l, top, k] = map.p, x = Math.round(((lon * Math.PI) / 180 - l) * k), y = Math.round((-Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) - top) * k);
  return x >= 0 && y >= 0 && x <= map.w && y <= map.h && { x, y, n: town };
}
/** Real requests, only from people who agreed. The service sends the larger town, whole cubic metres and a stage. */
async function ask() {
  const list = await fetch(`${hub}/hub/v1/map`).then((r) => r.json());
  real = list.requests.map((r) => ({ from: r.from, to: r.to, m3: +r.m3, days: +r.days, stage: ['open', 'bundled', 'confirmed'].includes(r.stage) ? r.stage : 'open', van: null, group: +r.van || 0, real: true }));
  if (real.length) choose(pick.value);
}

const run = (on) => { playing = on; if (on && clock >= shot.end) setUp(turn); label(); };
for (const b of buttons) b.onclick = () => run(!playing);
document.addEventListener('still', (e) => run(!e.detail));
const names = new Intl.DisplayNames(lang, { type: 'region' });
pick.replaceChildren(...w.maps.map((c) => [c, names.of(c)]).sort((a, b) => a[1].localeCompare(b[1], lang)).map(([c, n]) => new Option(n, c, c === own, c === own)));
pick.onchange = () => settleOn(pick.value);
label(); show(MAP);
/** The map follows the country and the town the page shows. */
function follow({ cc, town }) { if (!w.maps.includes(cc)) return; const was = home, before = pick.value; home = town && { at: town.at, town: nameOf(town, lang) }; if (cc === before && !home && !was) return; pick.value = cc; choose(cc); }
document.addEventListener('town', (e) => follow(e.detail)); if (here()) follow(here());
const visible = new Set(), eye = new IntersectionObserver((list) => { for (const e of list) visible[e.isIntersecting ? 'add' : 'delete'](e.target); seen = visible.size > 0; }); eye.observe(svg); eye.observe(body);
requestAnimationFrame((n) => { last = n; tick(n); });
if (hub) ask().catch(() => {});
