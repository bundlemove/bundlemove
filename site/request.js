// The request form below the calculator. It is there only when the website has a service (site.hub in site/config.mjs).
// The secret is made here; the service gets its hash. What goes out is the same brief the app sends (toBrief in src/move.mjs).
import { get } from './visitor.js';
const root = document.documentElement, hub = root.dataset.hub, $ = (s, el = document) => el.querySelector(s);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha256 = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
const secretOf = () => btoa(String.fromCharCode(...random(32))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
const newId = () => { const c = [...random(8)].map((x) => '0123456789ABCDEFGHJKMNPQRSTVWXYZ'[x % 32]).join(''); return `BM-${c.slice(0, 4)}-${c.slice(4)}`; };
const DAY = 864e5, today = () => new Date().toLocaleDateString('sv');

/** Talks to the service. An error carries the name the service gave it. */
export async function call(method, route, { secret, body } = {}) {
  let res;
  try { res = await fetch(`${hub}/hub/v1${route}`, { method, credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(25_000), headers: { 'accept-language': root.lang, ...(body ? { 'content-type': 'application/json' } : {}), ...(secret ? { authorization: `Bearer ${secret}` } : {}) }, body: body && JSON.stringify(body) }); } catch { throw new Error('hub_unreachable'); }
  const data = await res.json().catch(() => null); if (res.ok && data) return data; throw new Error(data?.error || 'hub_unreachable');
}
/** Floors are counted from the street in the USA and Canada. */
export const floors = (cc, say) => { const us = ['US', 'CA'].includes(cc); return [-1, 0, 1, 2, 3, 4, 5, 6].map((n) => [n, n < 0 ? say.fl_b : !n ? say[us ? 'fl_us' : 'fl_0'] : n > 5 ? say[us ? 'fl_us6' : 'fl_6'] : say.fl_n.replace('{n}', us ? n + 1 : n)]); };

/** ends: the two towns of the calculator. load(): what is in the van, as { items, boxes }. */
export function form(ends, load) {
  const open = $('#rq-open'), box = $('#rq'), f = box.elements, say = JSON.parse(box.dataset.say), err = $('#rq-err'), send = $('[type=submit]', box); let sent = null;
  const fail = (k, field) => { err.textContent = say[`e_${k}`] || say.e_generic; err.hidden = false; (field || err).focus(); };
  const draw = () => { for (const k of ['from', 'to']) {
    const cc = ends[k].land.value, s = f[`${k}_floor`]; $(`[data-town-of=${k}]`, box).textContent = ends[k].field.value;
    if (s.dataset.cc === cc) continue; const was = s.value; s.dataset.cc = cc; s.replaceChildren(new Option('–', ''), ...floors(cc, say).map(([n, t]) => new Option(t, n))); s.value = was;
  } };
  open.hidden = false; open.onclick = () => { box.hidden = false; open.setAttribute('aria-expanded', 'true'); f.date_from.min = f.date_to.min = today(); draw(); $('h3', box).focus(); };
  $('.calc').addEventListener('focusout', draw); $('.calc').addEventListener('change', draw); $('.calc').addEventListener('click', draw);
  f.date_from.onchange = () => { f.date_to.min = f.date_from.value || today(); if (f.date_to.value && f.date_to.value < f.date_from.value) f.date_to.value = f.date_from.value; };
  box.addEventListener('submit', async (e) => {
    e.preventDefault(); err.hidden = true; const a = ends.from.town, b = ends.to.town, what = load();
    if (!a || !b) return fail('town', ends[a ? 'to' : 'from'].field); if (!what.items.length && !what.boxes) return fail('items');
    for (const k of ['from_floor', 'to_floor', 'date_from', 'date_to']) if (!f[k].value) return fail('incomplete', f[k]);
    const first = f.date_from.value, last = f.date_to.value;
    if (first < today()) return fail('date_past', f.date_from); if (last < first || (Date.parse(last) - Date.parse(first)) / DAY > 14) return fail('date_long', f.date_to);
    if (!f.share.checked || !f.broker.checked) return fail('consent', f.share.checked ? f.broker : f.share);
    send.disabled = true; const label = send.textContent; send.textContent = say.wait;
    try {
      // A town leaves this browser as its postal region or as the next town of 50,000 people, the way the app does it.
      const area = async (t) => (await get(`areas/${t.cc.toLowerCase()}.json`))[t.i], end = async (k, t) => ({ area: await area(t), floor: +f[`${k}_floor`].value, lift: f[`${k}_lift`].value });
      sent ??= { id: newId(), secret: secretOf() }; // a second try after a lost answer is the same request
      const brief = { v: 1, id: sent.id, from: await end('from', a), to: await end('to', b), date_from: first, date_to: last, ...what, language: root.lang };
      await call('POST', '/briefs', { body: { brief, key: await sha256(sent.secret), map: f.map.checked } });
      location.href = `${box.dataset.mine}#${sent.id}.${sent.secret}`;
    } catch (x) { fail(x.message); send.disabled = false; send.textContent = label; }
  });
}
