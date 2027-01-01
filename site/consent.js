// What this browser may remember. Without a yes, only the answer itself is stored. Only a yes to statistics loads anything from elsewhere (stats.js).
const $ = (s, el = document) => el.querySelector(s);
/** Raise it when a yes covers somebody new, so that everybody is asked again. 2: Mouseflow as well as Google. */
const ROUND = 2;
const ASKED = 'bundlemove-consent', KEPT = 'bundlemove-settings', YEAR = 365 * 864e5;
/** Which part of the choice covers a setting. Advertising doesn't exist here, so there is nothing to ask. */
const PART = { look: 'look' }, partOf = (k) => PART[k] || 'use';
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage switched off */ } }, drop: (k) => { try { localStorage.removeItem(k); } catch { /* same */ } } };

let said = store.get(ASKED);
if (!said || typeof said !== 'object' || !(Date.now() - Date.parse(said.day) < YEAR)) { said = null; store.drop(ASKED); store.drop(KEPT); }
const mind = (said && store.get(KEPT)) || {}; // the settings of this visit
const save = () => { const keep = Object.fromEntries(Object.entries(mind).filter(([k]) => said?.[partOf(k)])); if (Object.keys(keep).length) store.set(KEPT, keep); else store.drop(KEPT); };
export const recall = (k) => mind[k];
export function remember(k, v) { mind[k] = v; if (said) save(); }

// ---- statistics
const { tag: TAG, flow: FLOW } = document.documentElement.dataset; let counting = false, watching = false;
/** A yes from before Mouseflow counts for Google only, until it is given anew. */
function count() {
  if (said?.stats) {
    const flow = said.round === ROUND && !watching && FLOW, tag = !counting && TAG; counting ||= Boolean(tag); watching ||= Boolean(flow);
    if (tag || flow) import('./stats.js').then((m) => { if (tag) m.start(tag); if (flow) m.watch(flow); });
    return;
  }
  const ours = (n) => /^(_ga(_|$)|mf_)/.test(n), names = document.cookie.split('; ').map((c) => c.split('=')[0]).filter(ours), host = location.hostname.split('.');
  for (const n of names) for (const d of ['', ...host.map((_, i) => `; domain=${host.slice(i).join('.')}`)]) document.cookie = `${n}=; max-age=0; path=/${d}`;
  try { for (const s of [localStorage, sessionStorage]) for (const k of Object.keys(s).filter(ours)) s.removeItem(k); } catch { /* storage switched off */ }
  if (counting || watching) { try { window.mouseflow?.stop(); } catch { /* not loaded yet */ } location.reload(); } // the only way to stop a script that is already running
}
count();

const bar = $('#ck'), box = $('#ck-box'), again = $('#ck-open'), boxes = [...box.querySelectorAll('[name]')];
const open = () => { for (const b of boxes) b.checked = Boolean(said?.[b.name]); box.showModal(); };
function decide(choice) {
  said = { day: new Date().toISOString().slice(0, 10), round: ROUND, ...choice }; store.set(ASKED, said); save(); count();
  const inside = bar.contains(document.activeElement); bar.hidden = true; if (box.open) box.close(); else if (inside) again.focus({ preventScroll: true });
}
for (const el of [bar, box]) el.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ck]')?.dataset.ck;
  if (a === 'yes' || a === 'no') decide({ use: a === 'yes', look: a === 'yes', stats: a === 'yes' });
  if (a === 'save') decide(Object.fromEntries(boxes.map((b) => [b.name, b.checked])));
  if (a === 'more') open();
  if (a === 'close' || e.target === box) box.close();
});
bar.hidden = said?.round === ROUND; // an answer to an earlier question: ask again
 again.hidden = false; again.onclick = open;
