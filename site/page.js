import { recall, remember } from './consent.js';
import './ease.js';
const root = document.documentElement, $ = (s, el = document) => el.querySelector(s);

// ---- the page in the visitor's own language; early.js has already decided and shown it
const own = /(?:^| )offer-(\w\w)/.exec(root.className)?.[1], offer = own && $(`[data-offer="${own}"]`);
if (offer) { offer.hidden = false; root.classList.remove(`offer-${own}`); $('button', offer).onclick = () => { offer.hidden = true; remember('offer', 'closed'); }; }
const menu = $('details.lang');
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
menu.addEventListener('keydown', (e) => { if (e.key === 'Escape') { menu.open = false; $('summary', menu).focus(); } });

if ($('#scene')) import('./map.js');

if ($('.calc')) import('./calc.js');
if ($('#mine')) import('./mine.js');
if ($('.journey, .tale')) import('./journey.js');
if ($('#town-words')) import('./city.js');

// ---- checklist: the reader's own dates, next to the headings, as a list and for the calendar
function days({ noon, notice, deadlines, stages, calendar }) {
  const field = $('#day'), box = $('#dates'), { locale, list, when, past, file } = JSON.parse(tools.dataset.dates);
  const say = (d) => d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), today = noon(new Date().toLocaleDateString('sv'));
  const heads = [...document.querySelectorAll('.prose .ticks')].slice(0, when.length).map((u) => { let h = u; while (h.tagName !== 'H2') h = h.previousElementSibling; const p = document.createElement('p'); p.className = 'when'; p.hidden = true; h.after(p); return p; });
  let entries = [];
  const draw = () => {
    const ok = /^20\d\d-\d\d-\d\d$/.test(field.value), move = ok && noon(field.value);
    box.hidden = !ok; for (const p of heads) p.hidden = !ok; if (!ok) return;
    entries = deadlines(move).map((d, i) => [list[i].replace('{d}', say(notice(move).ends)), d]).sort((a, b) => a[1] - b[1]);
    $('ul', box).replaceChildren(...entries.map(([name, d]) => { const li = document.createElement('li'), b = document.createElement('strong'); b.textContent = say(d); li.append(b, ` ${name}${d < today ? ` (${past})` : ''}`); return li; }));
    stages(move).forEach(([a, b], i) => { heads[i].textContent = when[i].replace('{a}', say(a)).replace('{b}', b ? say(b) : ''); });
  };
  field.value = recall('day') || ''; draw();
  field.addEventListener('change', () => { draw(); remember('day', field.value); });
  $('#ics').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([calendar(entries)], { type: 'text/calendar' })); a.download = `${file}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}

// ---- checklist: ticks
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
  days(await import('./dates.js'));
}
