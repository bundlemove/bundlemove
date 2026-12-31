// The calculator: two towns anywhere, furniture, and a price in the money of the country. Everything is worked out here in the browser.
import { estimate, tripKm, drivable, customs, start, writer, nameOf, plain } from './estimate.js';
import { world, places as load, here, live } from './visitor.js';
import { moved } from './where.js';
const calc = document.querySelector('.calc'), lang = document.documentElement.lang, say = JSON.parse(calc.dataset.say), $ = (s, el = calc) => el.querySelector(s);
const w = await world, names = new Intl.DisplayNames(lang, { type: 'region' }), ends = {};
const put = (k, v) => { const o = $(`[data-o="${k}"]`); o.textContent = v; if (['share', 'km', 'own'].includes(k)) o.parentElement.hidden = !v; };

function show() {
  const m3 = Math.round([...calc.querySelectorAll('output')].reduce((s, o) => s + o.dataset.m3 * o.textContent, 0) * 100) / 100, a = ends.from.town, b = ends.to.town, f = writer(lang, ends.from.land.value, w, say);
  for (const o of calc.querySelectorAll('output')) { o.closest('li').classList.toggle('has', +o.textContent > 0); o.previousElementSibling.disabled = !+o.textContent; }
  put('vol', f.space(m3)); const road = a && b && drivable(a, b, w), e = road && m3 ? estimate(m3, a, b, w) : null;
  put('km', road ? f.way(tripKm(a, b, w.pricing)) : ''); put('share', e ? f.range(e) : ''); put('own', e ? f.cash(e.own, e.cur) : '');
  put('hint', !m3 ? say.none : !a || !b ? say.choose : !road ? say.sea : !e ? say.nofig : m3 > w.pricing.small_load_max_m3 ? say.large.replace('{v}', f.space(15)) : '');
  put('note', !e ? '' : e.rough ? say.rough.replace('{y}', w.year) : say.note); $('.over').hidden = !(road && customs(a, b, w));
}
function end(box) {
  const me = { land: $('select', box), field: $('input', box), list: $('.towns', box), town: null }; let shown = [];
  const all = Object.keys(w.countries).map((c) => [c, names.of(c)]).sort((x, y) => x[1].localeCompare(y[1], lang));
  me.land.replaceChildren(...all.map(([c, n]) => new Option(n, c)));
  const close = () => { me.list.hidden = true; me.field.setAttribute('aria-expanded', 'false'); };
  me.set = (t) => { me.town = t; me.field.value = t ? nameOf(t, lang) : ''; close(); };
  const keys = (t) => (t.keys ??= [t.n, ...Object.values(t.more || {})].map(plain));
  me.field.oninput = async () => {
    const q = plain(me.field.value), cc = me.land.value, towns = await load(cc).catch(() => []); if (q !== plain(me.field.value)) return;
    me.town = null; shown = q ? towns.filter((t) => keys(t).some((k) => k.startsWith(q))).slice(0, 8) : [];
    me.list.replaceChildren(...shown.map((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.append(nameOf(t, lang)); if (t.adm) { const s = document.createElement('span'); s.textContent = t.adm; b.append(' ', s); } return b; }));
    me.list.hidden = !shown.length; me.field.setAttribute('aria-expanded', String(Boolean(shown.length)));
    const same = shown.filter((t) => keys(t).includes(q)); if (same.length === 1) me.town = { ...same[0], cc }; show();
  };
  me.list.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; me.set({ ...shown[b.dataset.i], cc: me.land.value }); me.field.focus(); show(); };
  box.addEventListener('focusout', (e) => { if (box.contains(e.relatedTarget)) return; if (!me.town && shown[0] && me.field.value) me.set({ ...shown[0], cc: me.land.value }); close(); show(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return close(); if (!['ArrowDown', 'ArrowUp'].includes(e.key) || me.list.hidden || e.target === me.land) return;
    e.preventDefault(); const b = [...me.list.children], i = b.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); (b[i] || me.field).focus();
  });
  return me;
}
/** Counts what fills the two ends. Lists of towns take a moment to load, and whoever has typed or chosen something since then keeps it. */
let turn = 0;
/** Puts both ends into one country. Starts in the visitor's town or in the largest one and goes to the next large town. */
async function begin(cc, town) {
  const mine = ++turn, all = await load(cc); if (mine !== turn) return;
  const towns = town ? [town, ...all.filter((t) => t.i !== town.i)] : all, [a, b] = start(towns, cc, w);
  for (const [k, t] of [['from', a], ['to', b]]) { ends[k].land.value = cc; ends[k].set(t); } show();
}
for (const k of ['from', 'to']) ends[k] = end($(`[data-end=${k}]`));
let touched = false; const own = document.documentElement.dataset.country;
for (const k of ['from', 'to']) ends[k].land.onchange = async () => {
  touched = true; const cc = ends[k].land.value; if (k === 'from') return begin(cc);
  const mine = ++turn, l = await load(cc); if (mine === turn) ends.to.set({ ...l[0], cc }); show();
};
calc.addEventListener('input', () => { touched = true; turn++; });
calc.addEventListener('click', (ev) => { const b = ev.target.closest('[data-d]'); if (!b) return; const o = b.parentElement.querySelector('output'); o.textContent = Math.min(99, Math.max(0, +o.textContent + +b.dataset.d)); show(); });
for (const k of ['from', 'to']) ends[k].land.value = own;
await begin(own);
if (document.documentElement.dataset.hub) (await import('./request.js')).form(ends, () => { const n = [...calc.querySelectorAll('output')].map((o) => [o.dataset.id, +o.textContent]).filter((x) => x[1]); return { items: n.filter(([id]) => id !== 'boxes').map(([id, qty]) => ({ id, qty })), boxes: n.find(([id]) => id === 'boxes')?.[1] || 0 }; });
/** Follows the town the page shows, until somebody fills in the calculator. A town chosen at the top always counts. */
const follow = ({ cc, town, how, at }) => { if (how === 'typed') return; if (how === 'chosen' || !touched) begin(cc, at && town ? moved(town, at) : town).catch(() => {}); };
document.addEventListener('town', (e) => follow(e.detail)); if (here()) follow(here());
/** Whoever enters where the furniture starts has said where they are. The rest of the page follows once they leave the field. */
let typed = false; ends.from.field.addEventListener('input', () => { typed = true; });
$('[data-end=from]').addEventListener('focusout', async (e) => {
  if (!typed || e.currentTarget.contains(e.relatedTarget) || !ends.from.town) return; typed = false;
  const { cc, n, adm } = ends.from.town, town = (await load(cc)).find((t) => t.n === n && t.adm === adm); if (town && here()?.town !== town) live(cc, town);
});
