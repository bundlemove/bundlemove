// "Your request": shows one request to whoever has its link. The number and the secret stand behind the # of the address,
// which browsers never send to a server. Nothing is stored in the browser, and the page has no statistics.
import { call, floors } from './request.js';
import { calendar, noon } from './dates.js';
const root = document.documentElement, main = document.querySelector('#mine'), { say, items, locale } = JSON.parse(document.querySelector('#mine-say').textContent);
const fill = (k, v = {}) => say[k].replace(/\{(\w+)\}/g, (_, x) => v[x]), day = (d) => noon(d).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== '')); return e; };
const btn = (text, onclick, line = true) => el('button', { type: 'button', className: `btn small${line ? ' line' : ''}`, onclick }, text);
const card = (h, ...kids) => el('section', { className: 'rq-card' }, el('h2', {}, h), ...kids), p = (s, c = '') => el('p', { className: c }, s);
const [, id, secret] = /^#(BM-[0-9A-Z]{4}-[0-9A-Z]{4})\.([\w-]{43})$/.exec(location.hash) || [];
const again = () => el('p', {}, el('a', { href: root.querySelector('#mine').dataset.calc }, say.new));
const tell = (s) => { const o = document.querySelector('#mine-say-it'); o.textContent = ''; o.textContent = s; };

const act = (sure, f) => async () => { if (sure && !confirm(sure)) return; try { await f(); } catch (e) { tell(say[`e_${e.message}`] || say.e_generic); } };
function offer(o, status) {
  const price = (o.cents / 100).toLocaleString(locale, { style: 'currency', currency: o.cur || 'EUR' });
  const reply = (accept) => async () => draw(await call('POST', `/briefs/${id}/answer`, { secret, body: { accept } }));
  return card(say.offer_h, p(price, 'rq-price'), p(fill('offer_by', { mover: o.mover, city: o.city, day: day(o.day) })), p(o.loads > 1 ? fill('offer_loads', { n: o.loads }) : say.offer_solo), p(say[o.insured ? 'insured_y' : 'insured_n'], 'note'), o.note ? p(o.note) : null,
    status === 'offered' ? el('div', { className: 'acts' }, btn(say.accept, act(fill('accept_sure', { eur: price }), reply(true)), false), btn(say.decline, act(say.decline_sure, reply(false)))) : null);
}
function contact(o) {
  const c = o.contact, web = /^https?:\/\//.test(c.website) ? c.website : '', ways = [c.email && el('a', { href: `mailto:${encodeURIComponent(c.email).replace('%40', '@')}?subject=${encodeURIComponent(`Bundlemove ${id}`)}` }, c.email), c.phone && el('a', { href: `tel:${c.phone.replace(/[^\d+]/g, '')}` }, c.phone), web && el('a', { href: web, rel: 'noopener noreferrer' }, web)].filter(Boolean);
  return card(fill('hand_h', { mover: o.mover }), p(say.to_mover), el('ul', {}, ...ways.map((a) => el('li', {}, a))));
}
function draw(r) {
  const b = r.brief, over = b.date_to < new Date().toLocaleDateString('sv') && r.status !== 'done', waiting = ['open', 'bundled'].includes(r.status), at = ['open', 'bundled', 'offered', 'accepted', 'confirmed', 'done'], name = (e) => e.region, route = `${name(b.from)} ${say.to} ${name(b.to)}`;
  const steps = at.slice(0, 5).map((s) => { const li = el('li', { className: at.indexOf(s) <= at.indexOf(r.status) ? 'on' : '' }, say[`st_${s}`]); if (s === r.status) li.setAttribute('aria-current', 'step'); return li; });
  const floor = (e) => `${name(e)}${e.floor === null ? '' : `, ${floors(/^[A-Z]{2}/.exec(e.area)?.[0] || 'DE', say).find(([n]) => n === e.floor)[1]}`}${e.lift === 'unknown' ? '' : `, ${say[`lift_${e.lift}`]}`}`;
  const save = () => { const a = el('a', { href: URL.createObjectURL(new Blob([calendar([[fill('cal_title', { route }), noon(r.by)]])], { type: 'text/calendar' })), download: `${id}.ics` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  main.replaceChildren(
    ...(r.status === 'offered' || r.status === 'accepted' || r.offer ? [offer(r.offer, r.status)] : []),
    ...(r.offer?.contact ? [contact(r.offer)] : []),
    card(route, p(`${id} · ${b.date_from === b.date_to ? day(b.date_from) : `${day(b.date_from)} ${say.upto} ${day(b.date_to)}`}`), el('ol', { className: 'rq-steps' }, ...steps),
      over ? p(say.past_h, 'note') : r.notice && waiting ? el('div', { className: 'note' }, el('strong', {}, say.nf_h), p(say.nf_kept)) : say[`ex_${r.status}`] ? p(say[`ex_${r.status}`]) : null,
      over || !waiting || r.notice || !r.by ? null : p(r.short ? say.wt_short : fill('wt_p', { day: day(r.by) })),
      el('div', { className: 'acts' }, btn(say.refresh, act('', load), false), over || !waiting || r.notice || r.short || !r.by ? null : btn(say.wt_cal, save))),
    card(say.save_h, p(say.save_p), el('div', { className: 'acts' }, btn(say.copy, act('', async () => { await navigator.clipboard.writeText(location.href); tell(say.copied); }), false), el('a', { className: 'btn small line', href: `mailto:?subject=${encodeURIComponent(`Bundlemove ${id}`)}&body=${encodeURIComponent(location.href)}` }, say.self))),
    card(say.what_h, el('ul', {}, el('li', {}, floor(b.from)), el('li', {}, floor(b.to)), ...b.items.map((i) => el('li', {}, `${i.qty} × ${items[i.id] || i.name || `${i.w} × ${i.d} × ${i.h} cm`}`)), b.boxes ? el('li', {}, `${b.boxes} × ${say.box}`) : null),
      ['accepted', 'confirmed', 'done'].includes(r.status) ? null : el('div', { className: 'acts' }, btn(say.del, act(say.del_sure, async () => { await call('DELETE', `/briefs/${id}`, { secret }); history.replaceState(null, '', location.pathname); main.replaceChildren(p(say.deleted, 'note'), again()); })))));
}
async function load() {
  try { draw(await call('GET', `/briefs/${id}`, { secret })); }
  catch (e) { if (e.message === 'not_found') return main.replaceChildren(p(say.gone, 'note'), again()); main.replaceChildren(p(say[`e_${e.message}`] || say.e_generic, 'note'), btn(say.refresh, load)); }
}
if (id) { for (const a of document.querySelectorAll('.lang a, .ease-lang a, .offer a')) a.hash = location.hash; await load(); } else main.replaceChildren(p(say.none), again());
addEventListener('hashchange', () => location.reload());
