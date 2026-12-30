// The accessibility menu. Every switch is a class on <html>; site.css does the rest.
import { recall, remember } from './consent.js';
const root = document.documentElement, $ = (s, el = document) => el.querySelector(s);
const menu = $('#ease'), box = $('#ease-box'), go = $('.ease-go'), tiles = [...menu.querySelectorAll('[data-look]')], size = $('#ease-size');
/** Of each of these, only one can be on. */
const ONE = [['dark', 'light', 'contrast'], ['vivid', 'pale', 'mono'], ['guide', 'mask']];
const PROFILES = { vision: [130, ['contrast', 'bold', 'links', 'cursor', 'focus']], dyslexia: [110, ['font', 'letter', 'line', 'guide']], calm: [100, ['mask', 'motion', 'pale']], epilepsy: [100, ['motion', 'pale']], keys: [100, ['focus', 'links', 'motion']] };
const start = recall('look') || {};
let look = { size: +start.size || 100, on: Array.isArray(start.on) ? start.on.filter((k) => $(`[data-look="${k}"]`, menu)) : [] }, wasStill = look.on.includes('motion');

function wear() {
  const on = new Set(look.on);
  for (const t of tiles) { const k = t.dataset.look; if (k === 'read') continue; root.classList.toggle(`a-${k}`, on.has(k)); t.setAttribute('aria-pressed', on.has(k)); }
  root.style.fontSize = look.size === 100 ? '' : `${look.size}%`; size.textContent = `${look.size} %`;
  $('[data-size="-10"]', menu).disabled = look.size <= 80; $('[data-size="10"]', menu).disabled = look.size >= 200;
  for (const p of menu.querySelectorAll('[data-profile]')) { const [s, l] = PROFILES[p.dataset.profile]; p.setAttribute('aria-pressed', s === look.size && l.length === on.size && l.every((k) => on.has(k))); }
  // Pictures of the app exist in light and dark.
  for (const s of document.querySelectorAll('picture source')) s.media = on.has('dark') ? 'all' : on.has('light') ? 'not all' : '(prefers-color-scheme:dark)';
  if (wasStill !== on.has('motion')) { wasStill = on.has('motion'); document.dispatchEvent(new CustomEvent('still', { detail: wasStill })); }
}
function change(next) { look = { ...look, ...next }; remember('look', look); wear(); }
function flip(k) {
  if (look.on.includes(k)) return change({ on: look.on.filter((x) => x !== k) });
  const rivals = ONE.find((g) => g.includes(k)) || []; change({ on: [...look.on.filter((x) => !rivals.includes(x)), k] });
}
const open = (on) => { box.hidden = !on; go.setAttribute('aria-expanded', on); (on ? $('[data-ease=close]', box) : go).focus(); };
go.onclick = () => open(box.hidden);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden && !$('dialog[open]')) open(false); });
box.addEventListener('click', (e) => {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.ease === 'close') open(false);
  if (d.ease === 'reset') { quiet(); change({ size: 100, on: [] }); }
  if (d.size) change({ size: Math.min(200, Math.max(80, look.size + +d.size)) });
  if (d.profile) change(e.target.closest('button').getAttribute('aria-pressed') === 'true' ? { size: 100, on: [] } : { size: PROFILES[d.profile][0], on: PROFILES[d.profile][1].filter((k) => $(`[data-look="${k}"]`, menu)) });
  if (d.look === 'read') speaking ? quiet() : speak(); else if (d.look) flip(d.look);
});

// ---- reading line and reading window follow the pointer and the keyboard
const line = $('#ease-line'), above = $('#ease-above'), below = $('#ease-below');
const follow = (y) => { if (!look.on.includes('guide') && !look.on.includes('mask')) return; const h = innerHeight; line.style.top = `${y}px`; above.style.height = `${Math.max(0, y - 80)}px`; below.style.height = `${Math.max(0, h - y - 80)}px`; };
addEventListener('pointermove', (e) => follow(e.clientY), { passive: true });
document.addEventListener('focusin', (e) => { const r = e.target.getBoundingClientRect(); follow(r.top + r.height / 2); });

// ---- reading aloud, only with voices on this device, so no text goes to a speech service
const talk = window.speechSynthesis, reader = $('[data-look=read]', menu); let speaking = false, now = null;
const voice = () => talk?.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith(root.lang));
const offer = () => { reader.hidden = !voice(); }; offer(); talk?.addEventListener?.('voiceschanged', offer);
function quiet() { speaking = false; talk?.cancel(); now?.classList.remove('a-now'); reader.setAttribute('aria-pressed', false); }
function speak() {
  const parts = [...document.querySelectorAll('main :is(h1,h2,h3,p,li,figcaption,td,th)')].filter((e) => !e.closest('.board,.calc,.map,[hidden]') && !$('p,li,h3', e) && e.checkVisibility() && e.textContent.trim());
  let i = Math.max(0, parts.findIndex((e) => e.getBoundingClientRect().top > 0)); speaking = true; reader.setAttribute('aria-pressed', true); talk.cancel();
  const next = () => {
    now?.classList.remove('a-now'); if (!speaking || i >= parts.length) return quiet();
    now = parts[i++]; now.classList.add('a-now'); now.scrollIntoView({ block: 'center', behavior: look.on.includes('motion') ? 'auto' : 'smooth' });
    const u = new SpeechSynthesisUtterance(now.textContent.trim()); u.voice = voice(); u.lang = root.lang; u.onend = next; u.onerror = quiet; talk.speak(u);
  };
  next();
}
addEventListener('pagehide', quiet);
menu.hidden = false; wear(); follow(innerHeight / 2);
