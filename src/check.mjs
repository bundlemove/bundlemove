// What is known about a mover: how to reach it, what else it does, how people rate it, and whether it is a real,
// insured company. An agent looks these facts up on public pages. The verdict is worked out here from the facts, so
// neither a friendly website nor an agent can hand one out.
import { AppError, seen, localDay, daysBetween, link } from './core.mjs';
import { SERVICES } from './move.mjs';

/** What speaks against a mover. One of these is enough for a warning. */
export const FLAGS = ['broker', 'no_company', 'closed', 'deposit', 'name_differs', 'bad_reports'];
const SAID = ['yes', 'no', 'not_found'];
/** A check gets old: companies close, and insurance ends. */
export const FRESH_DAYS = 180;
/** Fewer stars than this, from enough people, and the mover is not asked by itself. */
export const LOW_STARS = 3.5, ENOUGH = 10;

/** Adds what somebody found out to what is known. Only fields that were given change; an unknown one is dropped. */
export function merge(old, n = {}, by = 'agent') {
  const p = { ...(old || {}) }, has = (k) => n[k] !== undefined && n[k] !== null;
  if (has('form')) p.form = link(n.form);
  if (has('services')) p.services = SERVICES.filter((s) => Array.isArray(n.services) && n.services.includes(s));
  for (const k of ['small_loads', 'far_trips']) if (has(k)) p[k] = n[k] === true;
  if (has('stars') || has('reviews')) {
    const stars = Number(n.stars), reviews = Math.floor(Number(n.reviews)), from = seen(n.reviews_from, 60);
    if (n.stars === 0 && !reviews) { delete p.stars; delete p.reviews; delete p.reviews_from; }
    else { if (!(stars >= 1 && stars <= 5) || !(reviews >= 1 && reviews < 1e6) || !from) throw new AppError('bad_rating'); Object.assign(p, { stars: Math.round(stars * 10) / 10, reviews, reviews_from: from }); }
  }
  let looked = false;
  for (const k of ['company', 'licence', 'insurance']) if (has(k)) { if (!SAID.includes(n[k])) throw new AppError('bad_request'); p[k] = n[k]; looked = true; }
  if (has('insured_up_to')) p.insured_up_to = seen(n.insured_up_to, 80);
  if (has('flags')) { p.flags = FLAGS.filter((f) => Array.isArray(n.flags) && n.flags.includes(f)); looked = true; }
  if (has('sources')) p.sources = [...new Set((Array.isArray(n.sources) ? n.sources : []).map(link).filter(Boolean))].slice(0, 6);
  if (looked) {
    // "Yes" needs a page that says so. Without one it is only what somebody claims.
    if (by === 'agent' && !p.sources?.length) throw new AppError('need_source');
    p.day = localDay(); p.by = by;
  }
  return p;
}
/** 'ok': a real company that says it insures the load. 'warning': better not. 'unclear': looked at, but something is missing. '' : nobody has looked. */
export function verdict(p, today = localDay()) {
  if (!p?.day) return '';
  if (p.flags?.length) return 'warning';
  if (daysBetween(p.day, today) > FRESH_DAYS) return 'unclear';
  if (p.stars < LOW_STARS && p.reviews >= ENOUGH) return 'unclear';
  return p.company === 'yes' && p.insurance === 'yes' && p.licence !== 'no' ? 'ok' : 'unclear';
}
/** A real company that writes it insures the load is taken at its word. Nobody asks it for proof: what it says about itself is its own responsibility. */
export const vouches = (p, today = localDay()) => !!p?.day && p.company === 'yes' && p.insurance === 'yes' && !p.flags?.length && daysBetween(p.day, today) <= FRESH_DAYS;
/** Insured, as far as anybody has said: in the answer itself (1), or on the website of a real company unless the answer says no (-1). */
export const covered = (said, p) => said > 0 || (!(said < 0) && vouches(p));
/** Stars that a handful of friends cannot push up: every mover starts with ten middling reviews. Nobody rated: middling. */
export const rating = (p) => (p?.stars ? (p.stars * p.reviews + 3.5 * 10) / (p.reviews + 10) : 3.5);
const RANK = { ok: 2, unclear: 1, '': 1, warning: 0 };
/** Who is asked first: checked ones, then the better rated, then the nearer. */
export const better = (a, b) => RANK[verdict(b.profile)] - RANK[verdict(a.profile)] || Math.round(rating(b.profile) * 4) - Math.round(rating(a.profile) * 4);
/** What a page or an agent gets to see. */
export const facts = (p) => ({ ...(p || {}), verdict: verdict(p) });

/** Puts offers in order: mostly the price, then how people rate the mover, then insurance. The weights are the owner's word: best price and best rating together.
 *  Each offer needs { cents, insured, profile }. Gives back the same offers with `points` from 0 to 100, best first. */
export const WEIGHTS = { price: 60, rating: 30, insured: 10 };
export function rank(offers) {
  const low = Math.min(...offers.map((o) => o.cents));
  return offers.map((o) => ({ ...o, points: verdict(o.profile) === 'warning' ? 0 : Math.round(WEIGHTS.price * (low / o.cents) + WEIGHTS.rating * ((rating(o.profile) - 1) / 4) + (o.insured ? WEIGHTS.insured : 0)) }))
    .sort((a, b) => b.points - a.points || a.cents - b.cents || String(a.day).localeCompare(String(b.day)) || a.id - b.id);
}
