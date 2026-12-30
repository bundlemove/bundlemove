import { tripKm, estimate } from './estimate.js';
import { recall, remember } from './consent.js';
import './ease.js';
const root = document.documentElement, $ = (s, el = document) => el.querySelector(s);

// ---- the page in the visitor's own language
const own = navigator.languages.map((l) => l.slice(0, 2)).find((l) => l === root.lang || $(`[data-offer="${l}"]`)), offer = own && own !== root.lang && $(`[data-offer="${own}"]`);
if (offer && !recall('offer') && !document.referrer.startsWith(location.origin)) { offer.hidden = false; $('button', offer).onclick = () => { offer.hidden = true; remember('offer', 'closed'); }; }
const menu = $('details.lang');
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); } });

if ($('#scene')) import('./map.js');

// ---- calculator
const calc = document.querySelector('.calc');
if (calc) {
  const p = JSON.parse(calc.dataset.p), num = (n) => n.toLocaleString(root.dataset.locale, { maximumFractionDigits: 1 }), eur = (s) => calc.dataset.money.replace('{}', s);
  const at = (id) => calc.querySelector(id).value.split(',').map(Number), put = (k, v) => { calc.querySelector(`[data-o="${k}"]`).textContent = v; };
  const show = () => {
    const m3 = Math.round([...calc.querySelectorAll('output')].reduce((s, o) => s + o.dataset.m3 * o.textContent, 0) * 10) / 10, km = tripKm(at('#c-from'), at('#c-to'), p);
    put('km', `${km} ${calc.dataset.km}`); put('vol', `${num(m3)} ${calc.dataset.m3}`);
    const e = m3 ? estimate(m3, km, p) : null;
    put('share', e ? eur(e.low === e.high ? e.low : `${e.low} ${calc.dataset.upto} ${e.high}`) : eur(0)); put('own', e ? eur(e.own) : eur(0));
    put('hint', m3 ? (m3 > p.small_load_max_m3 ? calc.dataset.large : '') : calc.dataset.none);
    for (const o of calc.querySelectorAll('output')) { o.closest('li').classList.toggle('has', +o.textContent > 0); o.previousElementSibling.disabled = !+o.textContent; }
  };
  calc.addEventListener('click', (ev) => { const b = ev.target.closest('[data-d]'); if (!b) return; const o = b.parentElement.querySelector('output'); o.textContent = Math.min(99, Math.max(0, +o.textContent + +b.dataset.d)); show(); });
  calc.addEventListener('change', show);
  // Start with a sofa and six boxes, so there is a figure to look at.
  const first = calc.querySelectorAll('output'); first[0].textContent = 1; first[first.length - 1].textContent = 6; show();
}

// ---- checklist
const tools = document.querySelector('.tools');
if (tools) {
  const boxes = [...document.querySelectorAll('[data-tick]')], on = recall('ticks') || [];
  boxes.forEach((b) => { b.checked = on.includes(+b.dataset.tick); });
  const show = () => { document.querySelector('#got').textContent = tools.dataset.got.replace('{a}', boxes.filter((b) => b.checked).length).replace('{b}', boxes.length); };
  const save = () => { remember('ticks', boxes.filter((b) => b.checked).map((b) => +b.dataset.tick)); show(); };
  boxes.forEach((b) => b.addEventListener('change', save));
  document.querySelector('#reset').onclick = () => { boxes.forEach((b) => { b.checked = false; }); save(); };
  document.querySelector('#print').onclick = () => print();
  show();
}
