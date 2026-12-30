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

if ($('.calc')) import('./calc.js');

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
