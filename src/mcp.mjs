// Bundlemove inside your agent: an MCP server over stdio for Claude Code, Claude
// desktop and Codex. The agent can listen, fill in, estimate and explain. It
// cannot send, accept or approve anything, and it cannot read the private vault:
// it only ever imports the function that writes to it.
import readline from 'node:readline';
import { catalog, AppError, VERSION } from './core.mjs';
import { understand } from './dictation.mjs';
import { cleanMove, estimate, BUILDINGS, LIFTS, SLOTS, SPECIAL, SERVICES, LANGUAGES } from './move.mjs';
import { areaOfCity } from './geo.mjs';
import { createMove, updateMove, getMove, listMoves } from './moves.mjs';
import { putPrivate as deposit } from './vault.mjs';
import { settings } from './settings.mjs';
import { bundles, suggestions } from './operate.mjs';

const DASH = 'http://127.0.0.1:5252';
const ASK = {
  'from.area': 'Where is it picked up? (postal code or city)', 'to.area': 'Where does it go? (postal code or city)',
  date: 'Which day, or between which days? A few days of leeway makes sharing a van much more likely.', date_past: 'The date is in the past. Which day is meant?', date_long: 'The window is longer than 14 days. Which 14 days suit best?',
  items: 'What needs to be moved?', 'from.floor': 'Which floor is the pick-up on?', 'to.floor': 'Which floor is the delivery on?', 'from.lift': 'Is there a lift at the pick-up, and is it small or large?', 'to.lift': 'Is there a lift at the delivery, and is it small or large?',
};
const view = (m) => ({ id: m.id, status: m.status, move: m.move, estimate_eur: m.estimate && { low: m.estimate.low, high: m.estimate.high, own_van_from: m.estimate.dedicated, volume_m3: m.estimate.volume, km: m.estimate.km, note: 'Estimate from guide prices, not an offer.' },
  still_to_ask: m.missing.map((k) => ASK[k]), offer: m.offer ? { euros: m.offer.cents / 100, day: m.offer.day, mover: m.offer.mover, insured: m.offer.insured } : null,
  next: m.status === 'draft' ? (m.missing.length ? 'Ask the open questions, one or two at a time.' : `Complete. The person checks and sends it themselves: ${DASH}/#move/${m.id}`) : m.notice?.due ? `No van has been found yet, and the move is close. Tell the person plainly. They can change the dates, keep looking, or book a van of their own (from about ${m.estimate?.dedicated} euros, an estimate): ${DASH}/#move/${m.id}` : m.status === 'offered' ? `There is an offer. Only the person can accept it: ${DASH}/#move/${m.id}` : `${DASH}/#move/${m.id}` });

const end = { type: 'object', description: 'One end of the trip', properties: { area: { type: 'string', description: 'German postal code' }, city: { type: 'string' }, floor: { type: 'integer', description: '0 is the ground floor' }, building: { enum: BUILDINGS }, lift: { enum: LIFTS, description: 'small: 2-4 people, medium: 4-8, large: more' }, carry_m: { type: 'integer', description: 'metres from the door to the van' }, parking: { type: 'boolean', description: 'wants a no-parking zone set up' } } };
const shape = { from: end, to: end, stops: { type: 'integer' }, date_from: { type: 'string', description: 'YYYY-MM-DD' }, date_to: { type: 'string', description: 'YYYY-MM-DD' }, slot: { enum: SLOTS },
  items: { type: 'array', description: 'Replaces the whole list', items: { type: 'object', properties: { id: { enum: catalog.items.map((i) => i.id) }, name: { type: 'string', description: 'only if no id fits' }, qty: { type: 'integer' }, w: { type: 'integer' }, d: { type: 'integer' }, h: { type: 'integer' } } } },
  boxes: { type: 'integer' }, small: { type: 'integer', description: 'loose things under 20 kg' }, special: { type: 'array', items: { enum: SPECIAL } }, services: { type: 'array', items: { enum: SERVICES } }, note: { type: 'string' }, language: { enum: LANGUAGES } };

function merge(old, ch) {
  const next = { ...old };
  for (const k of Object.keys(shape)) if (ch[k] !== undefined) next[k] = ch[k];
  const places = {};
  for (const s of ['from', 'to']) if (ch[s]) {
    const e = { ...old[s], ...ch[s] };
    if (!ch[s].area && ch[s].city) e.area = areaOfCity(ch[s].city) || old[s].area;
    next[s] = e;
    if (/^\d{5}$/.test(ch[s].area || '')) places[`${s}_plz`] = ch[s].area;
    if (typeof ch[s].city === 'string') places[`${s}_city`] = ch[s].city;
  }
  if (ch.date_from && !ch.date_to && old.date_to < ch.date_from) next.date_to = ch.date_from;
  return { next, places };
}

export const TOOLS = [
  { name: 'start_move', description: 'Start a small furniture transport within Germany from what the person said. Pass their words as they said them, German or English. Returns what was understood and the questions still open. Do not ask for a name, phone number, email or street: Bundlemove does not need them yet, and the person enters them on their own computer later.',
    inputSchema: { type: 'object', properties: { said: { type: 'string' } }, required: ['said'] },
    run: ({ said }) => { const u = understand(said); const m = createMove(u.move, 'agent'); deposit(m.id, u.private); return view(m); } },
  { name: 'update_move', description: 'Add or correct details of a draft move. Send only what changes. `items` replaces the whole list. Use this for anything start_move missed.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' }, changes: { type: 'object', properties: shape } }, required: ['id', 'changes'] },
    run: ({ id, changes }) => { const { next, places } = merge(getMove(id).move, changes || {}); const m = updateMove(id, next, 'agent'); deposit(id, places); return view(m); } },
  { name: 'show_moves', description: 'The person\'s moves: status, open questions, price estimate and any offer.', readOnly: true, inputSchema: { type: 'object', properties: {} }, run: () => ({ moves: listMoves().map(view) }) },
  { name: 'estimate_price', description: 'A rough price for a shared load, without saving anything.', readOnly: true, inputSchema: { type: 'object', properties: { move: { type: 'object', properties: shape } }, required: ['move'] },
    run: ({ move }) => { const e = estimate(cleanMove(merge(cleanMove({}), move || {}).next)); return e ? { euros_low: e.low, euros_high: e.high, own_van_from: e.dedicated, km: e.km, volume_m3: e.volume, note: 'Estimate from guide prices, not an offer.' } : { error: 'Needs a pick-up area, a delivery area and at least one item.' }; } },
  { name: 'whats_next', description: 'What needs the person now, across their moves and, if they organise vans, their bundles.', readOnly: true, inputSchema: { type: 'object', properties: {} },
    run: () => { const op = settings().operator; return { moves: listMoves().filter((m) => m.status !== 'done').map((m) => { const v = view(m); return { id: v.id, route: `${m.move.from.region || '?'} to ${m.move.to.region || '?'}`, status: v.status, still_to_ask: v.still_to_ask, next: v.next }; }),
      ...(op ? { possible_bundles: suggestions().map(trim), bundles: bundles().filter((b) => b.status !== 'done').map((b) => ({ id: b.id, status: b.status, ...trim(b) })) } : {}), dashboard: `${DASH} (start it with "npm start")` }; } },
];
const trim = (b) => ({ loads: b.members.length, volume_m3: b.volume, km: b.km, saved_km: b.saved_km, from: b.date_from, to: b.date_to, stops: b.stops.map((s) => `${s.type === 'pickup' ? 'load' : 'unload'} ${s.region}`) });

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
export function handle(msg) {
  const ok = (result) => ({ jsonrpc: '2.0', id: msg.id, result });
  if (msg.id === undefined || msg.id === null) return null;
  switch (msg.method) {
    case 'initialize': return ok({ protocolVersion: VERSIONS.includes(msg.params?.protocolVersion) ? msg.params.protocolVersion : VERSIONS[0], capabilities: { tools: {} }, serverInfo: { name: 'bundlemove', version: VERSION },
      instructions: 'Bundlemove finds shared vans for small furniture transports within Germany. Let the person describe their move freely, call start_move with their words, then ask only the open questions, briefly and in their language. Prices are estimates. You cannot send a request or accept an offer; point to the dashboard link for that.' });
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: TOOLS.map(({ run, readOnly, ...t }) => ({ ...t, annotations: { readOnlyHint: !!readOnly, destructiveHint: false, openWorldHint: false } })) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === msg.params?.name);
      if (!tool) return { jsonrpc: '2.0', id: msg.id, error: { code: -32602, message: 'Unknown tool' } };
      try { return ok({ content: [{ type: 'text', text: JSON.stringify(tool.run(msg.params.arguments || {}), null, 1) }] }); }
      catch (e) { return ok({ isError: true, content: [{ type: 'text', text: e instanceof AppError ? ({ already_sent: 'This move was already sent and can no longer be changed.', not_found: 'No move with that id.' }[e.code] || e.code) : 'Something went wrong.' }] }); }
    }
    default: return { jsonrpc: '2.0', id: msg.id, error: { code: -32601, message: 'Method not found' } };
  }
}
export function serve() {
  readline.createInterface({ input: process.stdin }).on('line', (line) => {
    if (!line.trim()) return;
    let out; try { out = handle(JSON.parse(line)); } catch { out = { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }; }
    if (out) process.stdout.write(JSON.stringify(out) + '\n');
  });
}
