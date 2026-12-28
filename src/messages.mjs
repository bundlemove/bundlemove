// The texts. Requests to movers are written from anonymous briefs, so there is
// nothing personal in them to leak. Only `handover` uses the private vault, and
// it is built for the person themselves, to send from their own mailbox.
import { itemById } from './core.mjs';

const de = (n) => String(n).replace('.', ',');
const day = (d, l) => { const [y, m, t] = d.split('-'); return l === 'de' ? `${t}.${m}.${y}` : `${Number(t)} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}`; };
const span = (a, b, l) => (a === b ? day(a, l) : `${day(a, l)} ${l === 'de' ? 'bis' : 'to'} ${day(b, l)}`);
const T = {
  de: { floor: (n) => (n < 0 ? 'Keller' : n === 0 ? 'EG' : n >= 6 ? '6. OG oder höher' : `${n}. OG`), lift: { none: 'kein Aufzug', small: 'kleiner Aufzug', medium: 'mittlerer Aufzug', large: 'großer Aufzug' }, building: { front: 'Vorderhaus', back: 'Hinterhaus', side: 'Seitenflügel', house: 'Einfamilienhaus' },
    boxes: 'Umzugskartons', small: 'Kleinteile unter 20 kg', carry: (n) => `${n} m bis zum Fahrzeug`, parking: 'Halteverbotszone gewünscht', stops: (n) => `${n} Zusatzstopp${n > 1 ? 's' : ''}`,
    special: { over80: 'Einzelstück über 80 kg', piano: 'Klavier', sbs_fridge: 'Side-by-Side-Kühlschrank', glass: 'Glasmöbel' }, services: { pack: 'Einpacken', unpack: 'Auspacken', dismantle: 'Möbel abbauen', reassemble: 'Möbel aufbauen', storage: 'Lagerung', disposal: 'Entsorgung' }, slot: { morning: '7–12 Uhr', midday: '12–16 Uhr', evening: '16–21 Uhr' } },
  en: { floor: (n) => (n < 0 ? 'basement' : n === 0 ? 'ground floor' : n >= 6 ? 'floor 6 or higher' : `floor ${n}`), lift: { none: 'no lift', small: 'small lift', medium: 'medium lift', large: 'large lift' }, building: { front: 'front building', back: 'back building', side: 'side wing', house: 'detached house' },
    boxes: 'moving boxes', small: 'small items under 20 kg', carry: (n) => `${n} m to the vehicle`, parking: 'no-parking zone wanted', stops: (n) => `${n} extra stop${n > 1 ? 's' : ''}`,
    special: { over80: 'single item over 80 kg', piano: 'piano', sbs_fridge: 'side-by-side fridge', glass: 'glass furniture' }, services: { pack: 'packing', unpack: 'unpacking', dismantle: 'dismantling furniture', reassemble: 'reassembling furniture', storage: 'storage', disposal: 'disposal' }, slot: { morning: '7 am to 12', midday: '12 to 4 pm', evening: '4 to 9 pm' } },
};
export function describe(b, l) {
  const t = T[l], place = (e) => `${e.area.padEnd(5, 'x')} ${e.region}${[e.floor === null ? '' : t.floor(e.floor), t.building[e.building], t.lift[e.lift], e.carry_m ? t.carry(e.carry_m) : '', e.parking ? t.parking : ''].filter(Boolean).map((x) => `, ${x}`).join('')}`;
  const things = [...b.items.map((i) => `${i.qty}x ${i.id ? itemById.get(i.id)[l] : i.name + (i.w && i.d && i.h ? ` (${i.w}x${i.d}x${i.h} cm)` : '')}`), b.boxes ? `${b.boxes} ${t.boxes}` : '', b.small ? `${b.small} ${t.small}` : ''].filter(Boolean);
  const extra = [...b.special.map((s) => t.special[s]), ...b.services.map((s) => t.services[s]), b.stops ? t.stops(b.stops) : '', t.slot[b.slot]].filter(Boolean);
  return { from: place(b.from), to: place(b.to), things: things.join(', '), extra: extra.join(', ') };
}
const loads = (b, l) => b.members.map((m, i) => {
  const d = describe(m, l), [a, z, x, n] = l === 'de' ? ['Von', 'Nach', 'Extras', 'Hinweis'] : ['From', 'To', 'Extras', 'Note'];
  return `${l === 'de' ? 'Ladung' : 'Load'} ${i + 1} (${m.id}), ${l === 'de' ? de(m.volume_m3) : m.volume_m3} m³\n${a}: ${d.from}\n${z}: ${d.to}\n${d.things}${d.extra ? `\n${x}: ${d.extra}` : ''}${m.note ? `\n${n}: ${m.note}` : ''}`;
}).join('\n\n');

export function quoteRequest(b, l) {
  const from = b.stops[0].region, to = b.stops.at(-1).region, n = b.members.length;
  if (l === 'de') return { subject: `Anfrage Beiladung ${from} – ${to}, ${de(b.volume)} m³ (Nr. ${b.id})`,
    body: `Guten Tag,\n\nhaben Sie ${b.date_from === b.date_to ? 'am' : 'im Zeitraum'} ${span(b.date_from, b.date_to, l)} Platz für ${n === 1 ? 'eine Ladung' : `${n} gebündelte Ladungen`}? Zusammen ${de(b.volume)} m³, rund ${b.km} km.\n\n${loads(b, l)}\n\nBitte nennen Sie uns:\n- Ihren Gesamtpreis inkl. MwSt.\n- den Tag, an dem Sie fahren würden\n- ob die Ladung bei Ihnen versichert ist und bis zu welcher Summe\n\nBundlemove vermittelt nur. Den Transportvertrag schließen Sie direkt mit den Auftraggebern, die sich nach der Zusage selbst bei Ihnen melden.\n\nWenn Sie keine Anfragen mehr möchten, genügt eine kurze Antwort.\n\nViele Grüße` };
  return { subject: `Shared load request ${from} – ${to}, ${b.volume} m³ (no. ${b.id})`,
    body: `Hello,\n\nDo you have space ${b.date_from === b.date_to ? 'on' : 'from'} ${span(b.date_from, b.date_to, l)} for ${n === 1 ? 'one load' : `${n} bundled loads`}? ${b.volume} m³ in total, about ${b.km} km.\n\n${loads(b, l)}\n\nPlease tell us:\n- your total price including VAT\n- the day you would drive\n- whether the load is insured with you, and up to what amount\n\nBundlemove only introduces you. You make the transport contract directly with the customers, who contact you themselves once they have accepted.\n\nIf you don't want further requests, a short reply is enough.\n\nKind regards` };
}
export function confirmation(b, q, l) {
  const eur = (c) => (c / 100).toFixed(2).replace('.', l === 'de' ? ',' : '.') + ' €';
  const list = b.members.map((m) => `${m.id}: ${m.from.region} – ${m.to.region}, ${eur(q.shares[m.id])}`).join('\n');
  return l === 'de' ? { subject: `Zusage Beiladung Nr. ${b.id} am ${day(q.day, l)}`, body: `Guten Tag,\n\nalle Auftraggeber haben Ihr Angebot über ${eur(q.cents)} für den ${day(q.day, l)} angenommen:\n\n${list}\n\nSie melden sich mit der jeweiligen Nummer direkt bei Ihnen und nennen Ihnen Adresse und Telefonnummer. Bitte verwenden Sie diese Daten nur für diesen Transport und löschen Sie sie danach, soweit keine gesetzliche Aufbewahrungspflicht besteht.\n\nViele Grüße` }
    : { subject: `Confirmed: shared load no. ${b.id} on ${day(q.day, l)}`, body: `Hello,\n\nAll customers accepted your quote of ${eur(q.cents)} for ${day(q.day, l)}:\n\n${list}\n\nThey will contact you directly with their number and give you their address and phone number. Please use these details for this transport only and delete them afterwards, unless the law requires you to keep them.\n\nKind regards` };
}
/** Sent by the person, from their own mail app, straight to the mover. Never through Bundlemove. */
export function handover(id, move, priv, offer, l) {
  const d = describe(move, l);
  const addr = (s) => [priv[`${s}_street`], priv[`${s}_extra`], [priv[`${s}_plz`], priv[`${s}_city`]].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const price = (offer.cents / 100).toFixed(2).replace('.', l === 'de' ? ',' : '.') + ' €';
  return l === 'de' ? { subject: `Transport ${id} am ${day(offer.day, l)}`, body: `Guten Tag,\n\nich habe Ihr Angebot über ${price} für ${id} angenommen.\n\nAbholung: ${addr('from')}\n${d.from}\n\nLieferung: ${addr('to')}\n${d.to}\n\n${d.things}${d.extra ? `\nExtras: ${d.extra}` : ''}\n\nName: ${priv.name}\nTelefon: ${priv.phone}\n\nBitte bestätigen Sie mir den Termin und die Uhrzeit.\n\nViele Grüße\n${priv.name}` }
    : { subject: `Transport ${id} on ${day(offer.day, l)}`, body: `Hello,\n\nI have accepted your offer of ${price} for ${id}.\n\nPick-up: ${addr('from')}\n${d.from}\n\nDelivery: ${addr('to')}\n${d.to}\n\n${d.things}${d.extra ? `\nExtras: ${d.extra}` : ''}\n\nName: ${priv.name}\nPhone: ${priv.phone}\n\nPlease confirm the day and time.\n\nKind regards\n${priv.name}` };
}
