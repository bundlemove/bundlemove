// What this browser may remember. Without a yes, only the answer itself is stored. Nothing is sent anywhere.
const $ = (s, el = document) => el.querySelector(s);
const ASKED = 'bundlemove-consent', KEPT = 'bundlemove-settings', YEAR = 365 * 864e5;
/** Which part of the choice covers a setting. Statistics and advertising don't exist here, so there is nothing to ask. */
const PART = { look: 'look' }, partOf = (k) => PART[k] || 'use';
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage switched off */ } }, drop: (k) => { try { localStorage.removeItem(k); } catch { /* same */ } } };

let said = store.get(ASKED);
if (!said || typeof said !== 'object' || !(Date.now() - Date.parse(said.day) < YEAR)) { said = null; store.drop(ASKED); store.drop(KEPT); }
const mind = (said && store.get(KEPT)) || {}; // the settings of this visit
const save = () => { const keep = Object.fromEntries(Object.entries(mind).filter(([k]) => said?.[partOf(k)])); if (Object.keys(keep).length) store.set(KEPT, keep); else store.drop(KEPT); };
export const recall = (k) => mind[k];
export function remember(k, v) { mind[k] = v; if (said) save(); }

const bar = $('#ck'), box = $('#ck-box'), again = $('#ck-open'), boxes = [...box.querySelectorAll('[name]')];
const open = () => { for (const b of boxes) b.checked = Boolean(said?.[b.name]); box.showModal(); };
function decide(choice) {
  said = { day: new Date().toISOString().slice(0, 10), ...choice }; store.set(ASKED, said); save();
  const inside = bar.contains(document.activeElement); bar.hidden = true; if (box.open) box.close(); else if (inside) again.focus({ preventScroll: true });
}
for (const el of [bar, box]) el.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ck]')?.dataset.ck;
  if (a === 'yes' || a === 'no') decide({ use: a === 'yes', look: a === 'yes' });
  if (a === 'save') decide(Object.fromEntries(boxes.map((b) => [b.name, b.checked])));
  if (a === 'more') open();
  if (a === 'close' || e.target === box) box.close();
});
bar.hidden = Boolean(said); again.hidden = false; again.onclick = open;
