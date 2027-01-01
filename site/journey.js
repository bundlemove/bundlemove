// The story of the week: one of 52 small films (films.js) with its eight sentences as subtitles. The film repeats as long as it is in view. The story changes by itself every Monday, and the sky over it every day.
// The same for everybody, by the clock in Berlin. Nothing is stored and nothing is sent.
import { dayOf, mod, since, weekOf } from './week.js';
const root = document.documentElement, $$ = (s, e = document) => [...e.querySelectorAll(s)];
const month = () => new Date().getMonth();

async function panel(part) {
  const t = JSON.parse(part.querySelector('script').textContent), $ = (s) => part.querySelector(s), [{ film }, { get }] = await Promise.all([import('./film.js'), import('./visitor.js')]);
  let told = [], shown = -1, show;
  const put = async () => {
    const day = dayOf(); if (day === shown) return; shown = day; const n = weekOf(day), story = (await get(`stories/${root.lang}.json`))[n], [title, ...lines] = story, from = since(day);
    told = lines; $('h2').textContent = title; $('canvas').setAttribute('aria-label', title); $('.tell').textContent = lines.join(' '); $('.daily').textContent = t.lines[mod(day, t.lines.length)];
    const date = $('time'); date.dateTime = from; date.textContent = new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(from));
    part.dataset.story = n + 1; if (show) show(n, day); else show = film($('canvas'), { n, day, month: month(), tell: (b) => { const s = document.createElement('span'); s.textContent = told[b < 0 ? told.length - 1 : b]; $('.sub').replaceChildren(s); } }); part.dataset.ready = '1';
  };
  await put(); document.addEventListener('visibilitychange', () => { if (!document.hidden) put(); }); // a page that stays open over midnight
}
/** On the page with all stories each film takes the place of its picture as soon as somebody sees it. The one in the middle of the screen plays. */
async function tale(part) {
  const { film } = await import('./film.js'), img = part.querySelector('img'), lines = $$('li', part), canvas = Object.assign(document.createElement('canvas'), { role: 'img' });
  canvas.setAttribute('aria-label', img.alt); img.after(canvas);
  film(canvas, { n: +part.dataset.n, day: +part.dataset.n, month: month(), rest: +part.dataset.rest, view: { rootMargin: '-35% 0px -35% 0px' }, tell: (b) => lines.forEach((x, i) => x.classList.toggle('on', i === b)) });
}
const once = (list, margin, f) => { const io = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { io.unobserve(e.target); f(e.target); } }, { rootMargin: margin }); for (const x of list) io.observe(x); };
once($$('.journey'), '300px', panel); once($$('.tale'), '100px', tale);
/** On the start page only people in Berlin see it. */
const only = document.querySelector('.journey[data-for="berlin"]');
if (only) { const see = (at) => { only.hidden = !(at?.cc === 'DE' && at.town?.n === 'Berlin'); }; document.addEventListener('town', (e) => see(e.detail)); import('./visitor.js').then((v) => see(v.here())); }
