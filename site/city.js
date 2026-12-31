// The start page for the visitor's own town: headings, prices from there, what the city charges for a parking zone,
// and the way to another town. Without a known town the page keeps its general text.
import { estimate, tripKm, drivable, writer, nameOf, plain } from './estimate.js';
import { world, places, here, choose, townAt } from './visitor.js';
const root = document.documentElement, lang = root.lang, $ = (s) => document.querySelector(s), t = JSON.parse($('#town-words').textContent), w = await world;
const heads = [...document.querySelectorAll('[data-town]')].map((e) => [e, e.textContent]), box = $('#town'), form = $('#town-form'), field = $('#town-in'), hint = $('#town-hint'), part = $('#city');
const lands = new Intl.DisplayNames(lang, { type: 'region' });
/** French joins the article of a town: "à Le Mans" is "au Mans". */
const put = (s, town) => { const x = s.replaceAll('{town}', town); return lang === 'fr' ? x.replace(/\b([Dd])e (?=[AEIOUÉ])/g, '$1’').replace(/(^|\s)à Le /g, '$1au ').replace(/(^|\s)à Les /g, '$1aux ') : x; };
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

function prices(list, a, name) {
  const f = writer(lang, a.cc, w, t.unit), far = list.filter((b) => b !== a && drivable(a, b, w)), rows = [];
  for (const b of [...far.filter((x) => tripKm(a, x, w.pricing) >= 120), ...far].slice(0, 9)) if (rows.length < 4 && !rows.some((x) => x.n === b.n)) rows.push(b);
  const all = [a, ...rows].map((b) => [b, [3, 5].map((m3) => estimate(m3, a, b, w))]).filter(([, e]) => e.every(Boolean)); if (!all.length) return null;
  const table = make('table'), head = make('tr'); for (const h of [t.route, f.space(3), f.space(5)]) { const th = make('th', h); th.scope = 'col'; head.append(th); }
  table.append(make('thead')); table.tHead.append(head); const body = table.createTBody();
  for (const [b, e] of all) {
    const tr = body.insertRow(), th = make('th', b === a ? t.within.replace('{a}', name) : `${t.trip.replace('{a}', name).replace('{b}', nameOf(b, lang))}, ${f.way(e[0].km)}`); th.scope = 'row'; tr.append(th);
    [f.range(e[0]), f.range(e[1])].forEach((x, i) => { const td = make('td', x); td.dataset.h = [f.space(3), f.space(5)][i]; tr.append(td); });
  }
  const scroll = make('div', '', 'scroll'); scroll.tabIndex = 0; scroll.append(table); return [scroll, make('p', all[0][1][0].rough ? t.rough.replace('{y}', w.year) : t.note, 'tiny')];
}
function parking(a, name) {
  if (a.cc !== 'DE') return [];
  const facts = t.park[a.n], out = [make('h3', put(t.park_h, name))];
  if (facts) { const dl = make('dl', '', 'facts'); facts.forEach((x, i) => { const d = make('div'); d.append(make('dt', t.park_head[i]), make('dd', x)); dl.append(d); }); out.push(dl); } else out.push(make('p', put(t.park_other, name)));
  const p = make('p'), link = make('a', t.park_link); link.href = t.park_to; p.append(link); return [...out, p];
}
async function show({ cc, town, how }) {
  const name = town && nameOf(town, lang); root.dataset.town = town?.n || '';
  for (const [e, was] of heads) e.textContent = town ? put(e.dataset.town === 'city' && cc !== 'DE' ? t.prices : t[e.dataset.town], name) : was;
  $('#town-now').textContent = town ? put(t.here, name) : t.none; $('#town-open').textContent = town ? t.change : t.pick; $('#town-how').classList.toggle('on', Boolean(town) && how === 'guess');
  $('#town-label').textContent = t.field.replace('{land}', lands.of(cc)); box.hidden = false; part.hidden = !town; if (!town) return;
  const rows = prices(await places(cc), town, name); if (here().town !== town) return;
  const own = cc === 'DE' && t.pages[town.n] && make('p'); if (own) { const a = make('a', put(t.more, name), 'btn'); a.href = t.pages[town.n]; own.append(a); }
  $('#city-in').replaceChildren(...(rows || []), ...parking(town, name), ...(own ? [own] : [])); part.hidden = !rows && cc !== 'DE';
}
const keys = (x) => (x.keys ??= [x.n, ...Object.values(x.more || {})].map(plain));
const done = () => { form.hidden = true; hint.textContent = ''; $('#town-open').setAttribute('aria-expanded', 'false'); $('#town-open').focus({ preventScroll: true }); };
$('#town-open').onclick = () => { form.hidden = !form.hidden; $('#town-open').setAttribute('aria-expanded', String(!form.hidden)); if (!form.hidden) { field.value = ''; field.focus(); } };
field.oninput = async () => {
  const q = plain(field.value), list = q ? (await places(here().cc)).filter((x) => keys(x).some((k) => k.startsWith(q))).slice(0, 8) : [];
  $('#town-list').replaceChildren(...list.map((x) => { const o = new Option(x.adm || '', nameOf(x, lang)); return o; }));
};
form.onsubmit = async (e) => {
  e.preventDefault(); const q = plain(field.value), list = q ? await places(here().cc) : [], town = list.find((x) => keys(x).includes(q)) || list.find((x) => keys(x).some((k) => k.startsWith(q)));
  if (!town) { hint.textContent = t.miss; field.focus(); return; } choose(here().cc, town); done();
};
/** The exact place, only after a click and only with the browser's own question. It stays in this browser. */
if (!navigator.geolocation) $('#town-gps').hidden = true;
$('#town-gps').onclick = () => {
  hint.textContent = '…'; const fail = () => { hint.textContent = t.nogps; };
  navigator.geolocation.getCurrentPosition(async ({ coords: c }) => { const cc = here().cc, town = townAt(await places(cc), c.latitude, c.longitude); if (!town) return fail(); choose(cc, town); done(); }, fail, { maximumAge: 6e5, timeout: 12000 });
};
document.addEventListener('town', (e) => show(e.detail)); if (here()) show(here());
