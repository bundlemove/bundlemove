// The map on the landing page. Trips are examples unless a service is set in site/config.mjs.
// The country comes from the visitor's IP address, looked up by country.php on our own server.
// Where that gives no answer, the computer's time zone decides.
const NS = 'http://www.w3.org/2000/svg', root = document.documentElement;
const el = (n, a = {}, text) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (text) e.textContent = text; return e; };
const $ = (s) => document.querySelector(s);
const lang = root.lang, base = root.dataset.base, hub = root.dataset.hub.replace(/\/+$/, '');
const { loads: LOADS, vans: VANS, t, names } = JSON.parse($('#scene').textContent);
const say = (k, v = {}) => t[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
const num = (n) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', { maximumFractionDigits: 1 });
const svg = $('#map svg'), live = svg.querySelector('.live'), play = $('#play'), line = $('#say'), pick = $('#land'), body = $('#board'), note = $('#board-note');
const home = { land: svg.querySelector('.land').getAttribute('d'), dots: [...svg.querySelectorAll('.dots circle')].map((c) => [c.getAttribute('cx'), c.getAttribute('cy')]), box: svg.getAttribute('viewBox') };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The order of stops for loads that go the same way: along the common direction. */
export function order(list) {
  const dx = list.reduce((s, l) => s + l.b.x - l.a.x, 0), dy = list.reduce((s, l) => s + l.b.y - l.a.y, 0), at = (p) => p.x * dx + p.y * dy;
  const stops = list.flatMap((l) => [{ load: l.i, up: true, at: at(l.a) }, { load: l.i, up: false, at: at(l.b) }]).sort((a, b) => a.at - b.at || b.up - a.up);
  const ok = list.every((l) => at(l.a) < at(l.b));
  return ok ? stops : [...stops.filter((s) => s.up), ...stops.filter((s) => !s.up)];
}
/** Example trips between the largest cities of another country: two vans that share, and two people still looking. */
export function invent(cities, samples) {
  const p = cities.map((c) => ({ x: c.x, y: c.y, n: c[lang] })), d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), loads = [], vans = [], seen = new Map();
  const add = (a, b, van) => { const l = { ...samples[loads.length % samples.length], a, b, price: '', van, i: loads.length }; loads.push(l); for (const c of [a, b]) seen.set(c.n, (seen.get(c.n) || 0) + 1); return l; };
  const taken = (a, b) => loads.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  const pairs = p.flatMap((a, i) => p.slice(i + 1).map((b) => [a, b])).sort((x, y) => d(...y) - d(...x)), far = d(...pairs[0]);
  // Cities that lie on the way, so sharing makes sense.
  const way = (a, b) => p.filter((c) => c !== a && c !== b && d(a, c) + d(c, b) < d(a, b) * 1.3).sort((x, y) => d(a, x) - d(a, y));
  const fresh = ([a, b]) => (seen.get(a.n) || 0) + (seen.get(b.n) || 0);
  for (let v = 0; v < 2; v++) {
    const [a, b] = pairs.filter(([x, y]) => !taken(x, y) && (d(x, y) > far * 0.35 || !v)).sort((x, y) => fresh(x) - fresh(y) || way(...y).length - way(...x).length || d(...y) - d(...x))[0] || [];
    if (!a) break;
    const w = way(a, b).filter((c) => !taken(a, c) || !taken(c, b)), list = [add(a, b, v)];
    if (w.length > 1) list.push(add(a, w.at(-1), v), add(w[0], b, v)); else if (w.length) list.push(add(w[0], b, v)); else list.push(add(a, b, v));
    vans.push({ stops: order(list) });
  }
  for (const [a, b] of pairs.filter(([x, y]) => !taken(x, y)).sort((x, y) => fresh(x) - fresh(y)).slice(0, 2)) add(b, a, null);
  return { loads, vans };
}

let scene = { loads: LOADS.map((l, i) => ({ ...l, i })), vans: VANS }, german = scene, shot, turn = 0, clock = 0, last = 0, playing = !calm, seen = true;

function row(l, abroad) {
  const tr = document.createElement('tr'); tr.dataset.load = l.i;
  const th = document.createElement('th'), way = document.createElement('span'); th.scope = 'row'; way.textContent = t.to; th.append(`${l.a.n} `, way, ` ${l.b.n}`); tr.append(th);
  const cell = (k, text) => { const td = document.createElement('td'); td.dataset.l = t[k]; td.append(text); tr.append(td); };
  cell('th_what', l.what || t.hidden); cell('th_m3', `${num(l.m3)} m³`); cell('th_days', say('days', { n: l.days }));
  if (!abroad) cell('th_price', l.price || t.hidden);
  const st = document.createElement('b'), stage = l.stage || (l.van === null ? 'open' : 'bundled'); st.className = `st ${stage}`; st.textContent = t[`st_${stage}`]; cell('th_state', st);
  const tag = document.createElement('i'), td = document.createElement('td'); tag.className = l.real ? 'tag real' : 'tag'; tag.textContent = l.real ? t.real : t.ex; td.append(tag); tr.append(td);
  return tr;
}

function setUp(i) {
  turn = i; clock = 0;
  const van = scene.vans[i], mine = [...new Set(van.stops.map((s) => s.load))].map((k) => scene.loads[k]);
  const others = scene.loads.filter((l) => !mine.includes(l));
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
      q = { n: p.n, first: k, g: el('g', { class: 'place', transform: `translate(${p.x} ${p.y})` }) };
      const right = p.x < mid; let dy = 9;
      for (const o of places) if (Math.abs(o.y - p.y) < 30 && Math.abs(o.x - p.x) < 220 && o.right === right) dy = p.y >= o.y ? 30 : -14;
      Object.assign(q, { x: p.x, y: p.y, right });
      q.g.append(el('circle', { r: 9 }), el('text', { x: right ? 18 : -18, y: dy, 'text-anchor': right ? 'start' : 'end' }, p.n)); live.append(q.g); places.push(q);
    }
    q.last = k;
  }
  const car = el('g', { class: 'car' }), icon = el('image', { href: `${base}logo.svg`, width: 84, height: 63, x: -42, y: -56 }); car.append(icon); live.append(car);
  shot = { van, mine, wishes, road, at, long: at.at(-1), places, car, icon, end: 5200 + Math.max(5200, van.stops.length * 1150) };
  for (const tr of body.rows) tr.classList.toggle('on', mine.some((l) => l.i === +tr.dataset.load));
  frame();
}
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
function frame() {
  const s = shot, n = s.mine.length, T1 = 2600, T2 = 4200, T3 = s.end - 200;
  s.wishes.forEach((w, i) => w.setAttribute('opacity', ease((clock - i * 420) / 500) * (1 - ease((clock - T1) / 700))));
  const drawn = ease((clock - T1) / 1500); s.road.setAttribute('stroke-dasharray', `${drawn * s.long} ${s.long + 5}`);
  const trip = (clock - T2) / (T3 - T2), steps = s.at.length - 1; let len = 0, stop = -1;
  if (trip >= 0) { const f = Math.min(trip, 1) * steps, k = Math.min(steps - 1, Math.floor(f)); len = s.at[k] + (s.at[k + 1] - s.at[k]) * ease((f - k) * 1.18); stop = trip >= 1 ? steps : (f - k) * 1.18 >= 1 ? k + 1 : k; }
  const p = s.road.getPointAtLength(len), q = s.road.getPointAtLength(Math.min(s.long, len + 3));
  s.car.setAttribute('transform', `translate(${p.x} ${p.y})`); s.car.setAttribute('opacity', ease((clock - T1 - 900) / 400));
  if (Math.abs(q.x - p.x) > 0.4) s.icon.setAttribute('transform', q.x < p.x ? 'scale(-1 1)' : '');
  for (const x of s.places) { x.g.setAttribute('opacity', ease((clock - x.first * 180) / 400)); x.g.classList.toggle('done', stop >= x.last); }
  const inside = s.van.stops.slice(0, stop + 1).reduce((m, e) => m + (e.up ? 1 : -1) * scene.loads[e.load].m3, 0);
  const text = clock < T1 ? say('s_find', { n }) : clock < T2 ? say('s_bundle', { n }) : clock < T3 ? say('s_drive', { m: num(Math.max(0, inside)) }) : s.van.saved ? say('s_saved', { km: s.van.saved }) : t.s_done;
  if (line.textContent !== text) line.textContent = text;
}
function tick(now) {
  const dt = Math.min(60, now - last); last = now;
  if (playing && seen) { clock += dt; if (clock > shot.end + 2400) setUp((turn + 1) % scene.vans.length); else frame(); }
  requestAnimationFrame(tick);
}
function label() { play.textContent = playing ? t.pause : t.play; play.hidden = false; }

function show(next, map, country) {
  scene = next; const abroad = Boolean(country);
  svg.setAttribute('viewBox', map ? `-20 -20 ${map.w + 40} ${map.h + 40}` : home.box); scene.w = map ? map.w : 752;
  svg.querySelector('.land').setAttribute('d', map ? map.d : home.land);
  svg.querySelector('.dots').replaceChildren(...(map ? map.cities.map((c) => [c.x, c.y]) : home.dots).map(([cx, cy]) => el('circle', { cx, cy, r: 3 })));
  document.querySelector('.board').classList.toggle('abroad', abroad);
  body.replaceChildren(...scene.loads.map((l) => row(l, abroad)));
  note.textContent = abroad ? say('board_abroad', { c: country }) : scene.loads.some((l) => l.real) ? t.board_mix : t.board_ex;
  setUp(0); if (calm && !playing) { clock = shot.end; frame(); }
}
async function choose(code) {
  if (code === 'DE') return show(german);
  try { const map = await (await fetch(`${base}maps/${code.toLowerCase()}.json`)).json(); if (pick.value === code) show(invent(map.cities, LOADS), map, map.name[lang]); }
  catch { pick.value = 'DE'; show(german); }
}
/** Real requests, only from people who agreed. The service sends two digits, whole cubic metres and a stage. */
async function real() {
  const [list, map] = await Promise.all([fetch(`${hub}/hub/v1/map`).then((r) => r.json()), fetch(`${base}maps/de.json`).then((r) => r.json())]);
  const spot = (a) => { const r = map.regions[a]; return r && { x: r[0], y: r[1], n: names[r[2]] || r[2] }; };
  const got = list.requests.map((r) => ({ a: spot(r.from), b: spot(r.to), m3: +r.m3, days: +r.days, stage: ['open', 'bundled', 'confirmed'].includes(r.stage) ? r.stage : 'open', van: null, group: +r.van || 0, real: true })).filter((r) => r.a && r.b).slice(0, 20);
  if (!got.length) return;
  got.forEach((l, i) => { l.i = i; });
  const groups = [...new Set(got.map((l) => l.group).filter(Boolean))].map((g) => got.filter((l) => l.group === g)).filter((g) => g.length > 1);
  const n = got.length;
  german = { loads: [...got, ...LOADS.map((l, i) => ({ ...l, i: n + i }))], vans: [...groups.map((g) => ({ stops: order(g) })), ...VANS.map((v) => ({ ...v, stops: v.stops.map((s) => ({ ...s, load: s.load + n })) }))] };
  if (pick.value === 'DE') show(german);
}

play.onclick = () => { playing = !playing; if (playing && clock >= shot.end) clock = 0; label(); };
let moved = false; // somebody chose a country before the answer came
pick.onchange = () => { moved = true; choose(pick.value); };
label(); show(german);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(svg);
requestAnimationFrame((n) => { last = n; tick(n); });
(async () => {
  const json = (f) => fetch(`${base}${f}`).then((r) => r.json()), known = (c) => c && pick.querySelector(`[value="${c}"]`);
  let code = (await json('country.php').catch(() => ({}))).country;
  if (!known(code)) code = (await json('maps/index.json')).zones[Intl.DateTimeFormat().resolvedOptions().timeZone];
  if (moved) return;
  if (code !== 'DE' && known(code)) { pick.value = code; choose(code); }
})().catch(() => {});
if (hub) real().catch(() => {});
