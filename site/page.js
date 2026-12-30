import { tripKm, estimate } from './estimate.js';
const root = document.documentElement, de = root.lang === 'de';
if (document.querySelector('#scene')) import('./map.js');

// ---- calculator
const calc = document.querySelector('.calc');
if (calc) {
  const p = JSON.parse(calc.dataset.p), num = (n) => n.toLocaleString(de ? 'de-DE' : 'en-GB', { maximumFractionDigits: 1 }), eur = (s) => (de ? `${s} €` : `€${s}`);
  const at = (id) => calc.querySelector(id).value.split(',').map(Number), put = (k, v) => { calc.querySelector(`[data-o="${k}"]`).textContent = v; };
  const show = () => {
    const m3 = Math.round([...calc.querySelectorAll('output')].reduce((s, o) => s + o.dataset.m3 * o.textContent, 0) * 10) / 10, km = tripKm(at('#c-from'), at('#c-to'), p);
    put('km', `${km} km`); put('vol', `${num(m3)} m³`);
    const e = m3 ? estimate(m3, km, p) : null;
    put('share', e ? eur(e.low === e.high ? e.low : `${e.low} ${de ? 'bis' : 'to'} ${e.high}`) : eur(0)); put('own', e ? eur(e.own) : eur(0));
    put('hint', m3 ? (m3 > p.small_load_max_m3 ? calc.dataset.large : '') : calc.dataset.none);
    for (const o of calc.querySelectorAll('output')) { o.closest('li').classList.toggle('has', +o.textContent > 0); o.previousElementSibling.disabled = !+o.textContent; }
  };
  calc.addEventListener('click', (ev) => { const b = ev.target.closest('[data-d]'); if (!b) return; const o = b.parentElement.querySelector('output'); o.textContent = Math.min(99, Math.max(0, +o.textContent + +b.dataset.d)); show(); });
  calc.addEventListener('change', show);
  // Start with a sofa and six boxes, so there is a figure to look at.
  const first = calc.querySelectorAll('output'); first[0].textContent = 1; first[first.length - 1].textContent = 6; show();
}

// ---- checklist: ticks stay in this browser
const tools = document.querySelector('.tools');
if (tools) {
  const boxes = [...document.querySelectorAll('[data-tick]')], key = 'bundlemove-checklist';
  let on = []; try { on = JSON.parse(localStorage.getItem(key)) || []; } catch { /* storage switched off */ }
  boxes.forEach((b) => { b.checked = on.includes(+b.dataset.tick); });
  const show = () => { document.querySelector('#got').textContent = tools.dataset.got.replace('{a}', boxes.filter((b) => b.checked).length).replace('{b}', boxes.length); };
  const save = () => { try { localStorage.setItem(key, JSON.stringify(boxes.filter((b) => b.checked).map((b) => +b.dataset.tick))); } catch { /* storage switched off */ } show(); };
  boxes.forEach((b) => b.addEventListener('change', save));
  document.querySelector('#reset').onclick = () => { boxes.forEach((b) => { b.checked = false; }); save(); };
  document.querySelector('#print').onclick = () => print();
  show();
}
