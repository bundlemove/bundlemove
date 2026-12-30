import { tripKm, estimate } from './estimate.js';
const root = document.documentElement, $ = (s, el = document) => el.querySelector(s);

// ---- what this browser may remember. Nothing but the answer itself is stored without a yes.
const ASKED = 'bundlemove-consent', KEPT = 'bundlemove-settings';
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage switched off */ } }, drop: (k) => { try { localStorage.removeItem(k); } catch { /* same */ } } };
let mind = {}; // the settings of this visit
if (store.get(ASKED) === 'yes') try { mind = JSON.parse(store.get(KEPT)) || {}; } catch { /* damaged entry */ }
export const recall = (k) => mind[k];
export function remember(k, v) { mind[k] = v; if (store.get(ASKED) === 'yes') store.set(KEPT, JSON.stringify(mind)); }
const ask = $('#ck'), again = $('#ck-open');
if (!store.get(ASKED)) ask.hidden = false;
again.hidden = false; again.onclick = () => { ask.hidden = false; ask.focus(); };
ask.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ck]')?.dataset.ck; if (!a) return;
  store.set(ASKED, a); if (a === 'yes') store.set(KEPT, JSON.stringify(mind)); else store.drop(KEPT);
  if (ask.contains(document.activeElement)) again.focus({ preventScroll: true });
  ask.hidden = true;
});

// ---- the page in the visitor's own language
const own = navigator.languages.map((l) => l.slice(0, 2)).find((l) => l === root.lang || $(`[data-offer="${l}"]`)), offer = own && own !== root.lang && $(`[data-offer="${own}"]`);
if (offer && !recall('offer') && !document.referrer.startsWith(location.origin)) { offer.hidden = false; $('button', offer).onclick = () => { offer.hidden = true; remember('offer', 'closed'); }; }
const menu = $('details.lang');
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); } });

// ---- display settings
const ease = $('#ease'), box = $('#ease-box'), go = $('.ease-go'), LOOKS = ['contrast', 'links', 'space', 'motion'];
let look = { ...recall('look') };
function wear() {
  for (const k of LOOKS) { root.classList.toggle(`a-${k}`, Boolean(look[k])); $(`[name=${k}]`, ease).checked = Boolean(look[k]); }
  for (const i of [1, 2, 3]) root.classList.toggle(`a-size${i}`, +look.size === i);
  $(`[name=size][value="${+look.size || 0}"]`, ease).checked = true;
}
const open = (on) => { box.hidden = !on; go.setAttribute('aria-expanded', on); if (on) $('input:checked', box).focus(); else go.focus(); };
ease.hidden = false; wear();
go.onclick = () => open(box.hidden);
ease.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) open(false); });
ease.addEventListener('change', (e) => { const i = e.target; look[i.name] = i.name === 'size' ? +i.value : i.checked; remember('look', look); wear(); if (i.name === 'motion') document.dispatchEvent(new CustomEvent('still', { detail: i.checked })); });
ease.addEventListener('click', (e) => { const a = e.target.closest('[data-ease]')?.dataset.ease; if (a === 'close') open(false); if (a === 'reset') { const still = look.motion; look = {}; remember('look', look); wear(); if (still) document.dispatchEvent(new CustomEvent('still', { detail: false })); } });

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
