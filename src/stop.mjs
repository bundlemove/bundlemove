// The person's own off switch. One press ends everything that runs for them: sending, asking for a better price, looking
// for answers, and sharing a van. It is checked where things happen (moves.mjs, asks.mjs, mcp.mjs), so no agent can go
// on by itself. Only the person switches it on again, in the dashboard, and their old permission does not come back.
import { all, run, now, log, fact, setFact } from './db.mjs';
import { takeBack } from './moves.mjs';
import { setMandate, recipients } from './asks.mjs';

const WITH_A_SERVICE = "via IS NOT 'own' AND status IN ('open','bundled','offered','accepted','confirmed')";
/** { at, left: requests a service still has, sent: how many movers have a request from the person's own mailbox }, or null. */
export function state() {
  const s = fact('stopped'); if (!s) return null;
  return { at: s.at, left: all(`SELECT id FROM moves WHERE ${WITH_A_SERVICE}`).map((r) => r.id), sent: recipients().length };
}
/** Safe to call again: what a service could not be told yet is tried once more. */
export async function stop(actor = 'you') {
  if (!fact('stopped')) { setFact('stopped', { at: now() }); log(actor, 'all_stopped'); }
  setMandate(false); run("UPDATE moves SET yes=NULL WHERE status='draft'");
  for (const id of state().left) await takeBack(id).catch(() => {}); // out of reach, or already agreed: it stays in the list
  return state();
}
/** Only the dashboard calls this. Nothing is allowed again by it. */
export function start() { if (fact('stopped')) { setFact('stopped', null); log('you', 'all_started'); } return state(); }
