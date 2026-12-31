// Asks movers by itself once a van is full enough or time is short. Off until the owner switches it on, on their own
// page. The emails leave from the mailbox set with `bundlemove alert`. They are written from anonymous requests, so
// they cannot hold a name or an address. Which loads share a van is worked out in match.mjs; no AI decides anything here.
import { AppError, localDay } from './core.mjs';
import { all, one, run, now, log } from './db.mjs';
import { settings, saveSettings } from './settings.mjs';
import { mailbox, send } from './alert.mjs';
import { asked } from './messages.mjs';
import { suggestions, createBundle, askMovers, nearbyMovers, bundle } from './operate.mjs';

export const MOST_MOVERS = 10, MOST_A_DAY = 50;
/** Movers near a van that can be asked by email, one per address. The nearest ones, licensed and insured first. */
export function reach(plan) { const seen = new Set(); return nearbyMovers(plan).filter((m) => { const k = (m.email || '').toLowerCase(); return k && !seen.has(k) && seen.add(k); }).slice(0, MOST_MOVERS); }
/** Vans that are filling up, with how many movers could be asked. */
export const vans = () => suggestions().map((p) => ({ ...p, movers: reach(p).length }));
export const state = () => ({ on: settings().auto_ask, mailbox: mailbox()?.user || '' });

/** Only the owner's page calls this. Switched off, what has not gone out yet goes back to being a draft. */
export function turn(on) {
  if (on === settings().auto_ask) return state();
  if (on && !mailbox()) throw new AppError('no_mailbox', 409);
  saveSettings({ auto_ask: on }); log('you', on ? 'auto_on' : 'auto_off');
  if (!on) run("UPDATE messages SET status='draft', auto=NULL WHERE auto='waiting' AND status='approved'");
  return state();
}

let busy = false;
/** Turns every van that is ready into a bundle and sends its requests. Returns how many went out. */
export async function work({ box = mailbox(), post = send, today = localDay() } = {}) {
  const on = () => { const s = settings(); return s.operator && s.auto_ask; };
  if (busy || !box || !on()) return 0;
  busy = true; let sent = 0;
  try {
    for (const p of suggestions().filter((x) => x.ready && !x.by_hand)) {
      const list = reach(p); if (!list.length) continue; // the van stays open, and the page says why
      let id; try { id = createBundle(p.members, 'bundlemove'); } catch (e) { if (e.code === 'cannot_share' || e.code === 'brief_taken') continue; throw e; }
      askMovers(id, list.map((m) => m.id), 'bundlemove');
      run("UPDATE messages SET status='approved', auto='waiting' WHERE bundle_id=? AND kind='request' AND status='draft'", id);
    }
    const done = new Map();
    for (const { id } of all("SELECT id FROM messages WHERE auto='waiting' AND status='approved' ORDER BY id")) {
      if (!on() || one('SELECT count(*) n FROM messages WHERE auto>=? AND auto<>?', new Date(`${today}T00:00`).toISOString(), 'waiting').n >= MOST_A_DAY) break;
      const m = one('SELECT x.*, m.email, m.no_contact, b.status AS stage FROM messages x JOIN movers m ON m.id=x.mover_id JOIN bundles b ON b.id=x.bundle_id WHERE x.id=?', id);
      if (!m || m.status !== 'approved') continue;
      if (m.no_contact || !m.email || m.stage !== 'asking') { run("UPDATE messages SET status='rejected' WHERE id=?", id); continue; }
      // Noted before it leaves: if the computer stops in between, a mover is rather not asked than asked twice.
      run("UPDATE messages SET status='sent', auto=? WHERE id=?", now(), id);
      try { await post({ ...box, to: m.email }, { subject: m.subject, body: m.body }); sent++; done.set(m.bundle_id, (done.get(m.bundle_id) || 0) + 1); }
      catch (e) {
        if (e.late) continue; // the text was already handed over, so it may have arrived
        if (e.about === 'gone') { run("UPDATE messages SET status='rejected' WHERE id=?", id); continue; } // this one address does not exist
        run("UPDATE messages SET status='approved', auto='waiting' WHERE id=?", id);
        if (e.about !== 'later') throw e; // only this address has to wait, not the others
      }
    }
    for (const [id, n] of done) { log('bundlemove', 'bucket_asked', id); await post(box, asked(bundle(id), n, box.lang)).catch(() => {}); }
    return sent;
  } finally { busy = false; }
}

let timer = null;
/** Soon after a new request, and once an hour. After a failure the next hour tries again. */
export function wake(wait = 5000) {
  if (timer || !settings().auto_ask) return;
  timer = setTimeout(() => { timer = null; work().catch((e) => console.error(`Movers were not asked (${e instanceof AppError ? e.code : 'broken'}). Trying again within the hour.`)); }, wait); timer.unref();
}
export function start() { wake(); setInterval(() => wake(0), 3_600_000).unref(); }
