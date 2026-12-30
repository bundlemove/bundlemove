// The texts. Requests to movers are written from anonymous briefs, so there is
// nothing personal in them to leak. Only `handover` uses the private vault, and
// it is built for the person themselves, to send from their own mailbox.
import { itemById } from './core.mjs';
import { placeText, areaName, countryAt, currency } from './geo.mjs';
import { countries } from './places.mjs';
import { ITEMS as es } from '../web/lang/es.js';
import { ITEMS as fr } from '../web/lang/fr.js';
import { ITEMS as ar } from '../web/lang/ar.js';

const MORE = { es, fr, ar }, LOCALE = { de: 'de-DE', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', ar: 'ar-u-nu-latn' };
const thing = (id, l) => MORE[l]?.[id] || itemById.get(id)[l];
const num = (n, l) => new Intl.NumberFormat(LOCALE[l], { maximumFractionDigits: 2 }).format(n);
const cash = (cents, cur, l) => new Intl.NumberFormat(LOCALE[l], { style: 'currency', currency: cur || 'EUR', ...(cents % 100 ? {} : { minimumFractionDigits: 0 }) }).format(cents / 100);
const day = (d, l) => (l === 'de' ? d.split('-').reverse().join('.') : new Intl.DateTimeFormat(LOCALE[l], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(d)));

const T = {
  de: { floor: (n) => (n < 0 ? 'Keller' : n === 0 ? 'EG' : n >= 6 ? '6. OG oder höher' : `${n}. OG`), lift: { none: 'kein Aufzug', small: 'kleiner Aufzug', medium: 'mittlerer Aufzug', large: 'großer Aufzug' }, building: { front: 'Vorderhaus', back: 'Hinterhaus', side: 'Seitenflügel', house: 'Einfamilienhaus' },
    boxes: 'Umzugskartons', small: 'Kleinteile unter 20 kg', carry: (n) => `${n} bis zum Fahrzeug`, parking: 'Halteverbotszone gewünscht', stops: (n) => `${n} Zusatzstopp${n > 1 ? 's' : ''}`,
    special: { over80: 'Einzelstück über 80 kg', piano: 'Klavier', sbs_fridge: 'Side-by-Side-Kühlschrank', glass: 'Glasmöbel' }, services: { pack: 'Einpacken', unpack: 'Auspacken', dismantle: 'Möbel abbauen', reassemble: 'Möbel aufbauen', storage: 'Lagerung', disposal: 'Entsorgung' }, slot: { morning: '7–12 Uhr', midday: '12–16 Uhr', evening: '16–21 Uhr' },
    words: { load: 'Ladung', from: 'Von', to: 'Nach', extra: 'Extras', note: 'Hinweis', m3: 'm³', until: 'bis' },
    ask: (v) => [`Anfrage Beiladung ${v.route}, ${v.m3} (Nr. ${v.id})`, `Guten Tag,\n\nhaben Sie ${v.one ? 'am' : 'im Zeitraum'} ${v.days} Platz für ${v.n === 1 ? 'eine Ladung' : `${v.n} gebündelte Ladungen`}? Zusammen ${v.m3}, rund ${v.km}.\n\n${v.loads}\n\nBitte nennen Sie uns:\n- Ihren Gesamtpreis inkl. MwSt.${v.cur}\n- den Tag, an dem Sie fahren würden\n- ob die Ladung bei Ihnen versichert ist und bis zu welcher Summe${v.customs ? '\n- ob Sie die Zollformalitäten übernehmen und was das kostet' : ''}\n\nBundlemove vermittelt nur. Den Transportvertrag schließen Sie direkt mit den Auftraggebern, die sich nach der Zusage selbst bei Ihnen melden.\n\nWenn Sie keine Anfragen mehr möchten, genügt eine kurze Antwort.\n\nViele Grüße`],
    yes: (v) => [`Zusage Beiladung Nr. ${v.id} am ${v.day}`, `Guten Tag,\n\nalle Auftraggeber haben Ihr Angebot über ${v.sum} für den ${v.day} angenommen:\n\n${v.list}\n\nSie melden sich mit der jeweiligen Nummer direkt bei Ihnen und nennen Ihnen Adresse und Telefonnummer. Bitte verwenden Sie diese Daten nur für diesen Transport und löschen Sie sie danach, soweit keine gesetzliche Aufbewahrungspflicht besteht.\n\nViele Grüße`],
    hand: (v) => [`Transport ${v.id} am ${v.day}`, `Guten Tag,\n\nich habe Ihr Angebot über ${v.sum} für ${v.id} angenommen.\n\nAbholung: ${v.a}\n\nLieferung: ${v.b}\n\n${v.what}\n\nName: ${v.name}\nTelefon: ${v.phone}\n\nBitte bestätigen Sie mir den Termin und die Uhrzeit.\n\nViele Grüße\n${v.name}`] },
  en: { floor: (n, us) => (n < 0 ? 'basement' : n === 0 ? (us ? '1st floor (street level)' : 'ground floor') : n >= 6 ? `floor ${us ? 7 : 6} or higher` : `floor ${us ? n + 1 : n}`), lift: { none: 'no lift', small: 'small lift', medium: 'medium lift', large: 'large lift' }, building: { front: 'front building', back: 'back building', side: 'side wing', house: 'detached house' },
    boxes: 'moving boxes', small: 'small items under 20 kg (44 lb)', carry: (n) => `${n} to the vehicle`, parking: 'no-parking zone wanted', stops: (n) => `${n} extra stop${n > 1 ? 's' : ''}`,
    special: { over80: 'single item over 80 kg (176 lb)', piano: 'piano', sbs_fridge: 'side-by-side fridge', glass: 'glass furniture' }, services: { pack: 'packing', unpack: 'unpacking', dismantle: 'dismantling furniture', reassemble: 'reassembling furniture', storage: 'storage', disposal: 'disposal' }, slot: { morning: '7 am to 12', midday: '12 to 4 pm', evening: '4 to 9 pm' },
    words: { load: 'Load', from: 'From', to: 'To', extra: 'Extras', note: 'Note', m3: 'm³', until: 'to' },
    ask: (v) => [`Shared load request ${v.route}, ${v.m3} (no. ${v.id})`, `Hello,\n\nDo you have space ${v.one ? 'on' : 'from'} ${v.days} for ${v.n === 1 ? 'one load' : `${v.n} bundled loads`}? ${v.m3} in total, about ${v.km}.\n\n${v.loads}\n\nPlease tell us:\n- your total price including tax${v.cur}\n- the day you would drive\n- whether the load is insured with you, and up to what amount${v.customs ? '\n- whether you handle the customs papers, and what that costs' : ''}\n\nBundlemove only introduces you. You make the transport contract directly with the customers, who contact you themselves once they have accepted.\n\nIf you don't want further requests, a short reply is enough.\n\nKind regards`],
    yes: (v) => [`Confirmed: shared load no. ${v.id} on ${v.day}`, `Hello,\n\nAll customers accepted your quote of ${v.sum} for ${v.day}:\n\n${v.list}\n\nThey will contact you directly with their number and give you their address and phone number. Please use these details for this transport only and delete them afterwards, unless the law requires you to keep them.\n\nKind regards`],
    hand: (v) => [`Transport ${v.id} on ${v.day}`, `Hello,\n\nI have accepted your offer of ${v.sum} for ${v.id}.\n\nPick-up: ${v.a}\n\nDelivery: ${v.b}\n\n${v.what}\n\nName: ${v.name}\nPhone: ${v.phone}\n\nPlease confirm the day and time.\n\nKind regards\n${v.name}`] },
  es: { floor: (n) => (n < 0 ? 'sótano' : n === 0 ? 'planta baja' : n >= 6 ? '6.ª planta o más' : `${n}.ª planta`), lift: { none: 'sin ascensor', small: 'ascensor pequeño', medium: 'ascensor mediano', large: 'ascensor grande' }, building: { front: 'edificio exterior', back: 'edificio interior', side: 'ala lateral', house: 'casa unifamiliar' },
    boxes: 'cajas de mudanza', small: 'bultos pequeños de menos de 20 kg', carry: (n) => `${n} hasta el vehículo`, parking: 'se desea reserva de aparcamiento', stops: (n) => `${n} parada${n > 1 ? 's' : ''} adicional${n > 1 ? 'es' : ''}`,
    special: { over80: 'pieza de más de 80 kg', piano: 'piano', sbs_fridge: 'frigorífico americano', glass: 'muebles de cristal' }, services: { pack: 'embalaje', unpack: 'desembalaje', dismantle: 'desmontaje de muebles', reassemble: 'montaje de muebles', storage: 'almacenaje', disposal: 'retirada de enseres' }, slot: { morning: 'de 7 a 12 h', midday: 'de 12 a 16 h', evening: 'de 16 a 21 h' },
    words: { load: 'Carga', from: 'De', to: 'A', extra: 'Extras', note: 'Nota', m3: 'm³', until: 'al' },
    ask: (v) => [`Solicitud de carga compartida ${v.route}, ${v.m3} (n.º ${v.id})`, `Buenos días:\n\n¿Tienen espacio ${v.one ? 'el' : 'del'} ${v.days} para ${v.n === 1 ? 'una carga' : `${v.n} cargas agrupadas`}? En total ${v.m3}, unos ${v.km}.\n\n${v.loads}\n\nIndíquennos, por favor:\n- su precio total con impuestos incluidos${v.cur}\n- el día en que harían el viaje\n- si la carga está asegurada con ustedes y hasta qué importe${v.customs ? '\n- si se encargan de los trámites de aduana y cuánto cuesta' : ''}\n\nBundlemove solo pone en contacto. El contrato de transporte lo cierran ustedes directamente con los clientes, que les escribirán cuando hayan aceptado.\n\nSi no desean recibir más solicitudes, basta con una respuesta breve.\n\nSaludos cordiales`],
    yes: (v) => [`Confirmación de carga compartida n.º ${v.id} para el ${v.day}`, `Buenos días:\n\nTodos los clientes han aceptado su oferta de ${v.sum} para el ${v.day}:\n\n${v.list}\n\nSe pondrán en contacto con ustedes directamente, con su número, y les darán su dirección y su teléfono. Usen estos datos solo para este transporte y bórrenlos después, salvo que la ley les obligue a conservarlos.\n\nSaludos cordiales`],
    hand: (v) => [`Transporte ${v.id} del ${v.day}`, `Buenos días:\n\nHe aceptado su oferta de ${v.sum} para ${v.id}.\n\nRecogida: ${v.a}\n\nEntrega: ${v.b}\n\n${v.what}\n\nNombre: ${v.name}\nTeléfono: ${v.phone}\n\nConfírmenme, por favor, el día y la hora.\n\nSaludos cordiales\n${v.name}`] },
  fr: { floor: (n) => (n < 0 ? 'sous-sol' : n === 0 ? 'rez-de-chaussée' : n >= 6 ? '6e étage ou plus' : `${n}${n === 1 ? 'er' : 'e'} étage`), lift: { none: 'sans ascenseur', small: 'petit ascenseur', medium: 'ascenseur moyen', large: 'grand ascenseur' }, building: { front: 'bâtiment sur rue', back: 'bâtiment sur cour', side: 'aile latérale', house: 'maison individuelle' },
    boxes: 'cartons de déménagement', small: 'petits objets de moins de 20 kg', carry: (n) => `${n} jusqu’au véhicule`, parking: 'réservation de stationnement souhaitée', stops: (n) => `${n} arrêt${n > 1 ? 's' : ''} supplémentaire${n > 1 ? 's' : ''}`,
    special: { over80: 'pièce de plus de 80 kg', piano: 'piano', sbs_fridge: 'réfrigérateur américain', glass: 'meubles en verre' }, services: { pack: 'emballage', unpack: 'déballage', dismantle: 'démontage des meubles', reassemble: 'remontage des meubles', storage: 'garde-meubles', disposal: 'enlèvement d’encombrants' }, slot: { morning: 'de 7 h à 12 h', midday: 'de 12 h à 16 h', evening: 'de 16 h à 21 h' },
    words: { load: 'Chargement', from: 'De', to: 'À', extra: 'Options', note: 'Remarque', m3: 'm³', until: 'au' },
    ask: (v) => [`Demande de groupage ${v.route}, ${v.m3} (n° ${v.id})`, `Bonjour,\n\nAvez-vous de la place ${v.one ? 'le' : 'du'} ${v.days} pour ${v.n === 1 ? 'un chargement' : `${v.n} chargements regroupés`} ? En tout ${v.m3}, environ ${v.km}.\n\n${v.loads}\n\nMerci de nous indiquer :\n- votre prix total, taxes comprises${v.cur}\n- le jour où vous feriez le trajet\n- si le chargement est assuré chez vous, et jusqu’à quel montant${v.customs ? '\n- si vous vous chargez des formalités de douane, et à quel prix' : ''}\n\nBundlemove met seulement en relation. Vous concluez le contrat de transport directement avec les clients, qui vous écriront une fois l’offre acceptée.\n\nSi vous ne souhaitez plus recevoir de demandes, une courte réponse suffit.\n\nCordialement`],
    yes: (v) => [`Confirmation du groupage n° ${v.id} pour le ${v.day}`, `Bonjour,\n\nTous les clients ont accepté votre offre de ${v.sum} pour le ${v.day} :\n\n${v.list}\n\nIls vous contacteront directement avec leur numéro et vous donneront leur adresse et leur téléphone. Merci de n’utiliser ces données que pour ce transport et de les effacer ensuite, sauf obligation légale de les conserver.\n\nCordialement`],
    hand: (v) => [`Transport ${v.id} du ${v.day}`, `Bonjour,\n\nJ’ai accepté votre offre de ${v.sum} pour ${v.id}.\n\nEnlèvement : ${v.a}\n\nLivraison : ${v.b}\n\n${v.what}\n\nNom : ${v.name}\nTéléphone : ${v.phone}\n\nMerci de me confirmer le jour et l’heure.\n\nCordialement\n${v.name}`] },
  ar: { floor: (n) => (n < 0 ? 'القبو' : n === 0 ? 'الطابق الأرضي' : n >= 6 ? 'الطابق 6 أو أعلى' : `الطابق ${n}`), lift: { none: 'بدون مصعد', small: 'مصعد صغير', medium: 'مصعد متوسط', large: 'مصعد كبير' }, building: { front: 'المبنى الأمامي', back: 'المبنى الخلفي', side: 'الجناح الجانبي', house: 'منزل مستقل' },
    boxes: 'كرتونة نقل', small: 'أغراض صغيرة أقل من 20 كغ', carry: (n) => `${n} حتى المركبة`, parking: 'مطلوب حجز مكان للوقوف', stops: (n) => `عدد المحطات الإضافية: ${n}`,
    special: { over80: 'قطعة أثقل من 80 كغ', piano: 'بيانو', sbs_fridge: 'ثلاجة ببابين متجاورين', glass: 'أثاث زجاجي' }, services: { pack: 'التغليف', unpack: 'فك التغليف', dismantle: 'فك الأثاث', reassemble: 'تركيب الأثاث', storage: 'التخزين', disposal: 'التخلص من الأغراض القديمة' }, slot: { morning: 'من 7 إلى 12', midday: 'من 12 إلى 16', evening: 'من 16 إلى 21' },
    words: { load: 'الحمولة', from: 'من', to: 'إلى', extra: 'خدمات إضافية', note: 'ملاحظة', m3: 'م³', until: 'إلى' },
    ask: (v) => [`طلب نقل مشترك ${v.route}، ${v.m3} (رقم ${v.id})`, `مرحبًا،\n\nهل لديكم مكان ${v.one ? 'يوم' : 'في الفترة من'} ${v.days} ${v.n === 1 ? 'لحمولة واحدة' : `لحمولات مجمّعة عددها ${v.n}`}؟ المجموع ${v.m3}، والمسافة نحو ${v.km}.\n\n${v.loads}\n\nنرجو إخبارنا بما يلي:\n- السعر الإجمالي شاملًا الضرائب${v.cur}\n- اليوم الذي يناسبكم للرحلة\n- هل الحمولة مؤمَّن عليها لديكم، وحتى أي مبلغ${v.customs ? '\n- هل تتولّون الإجراءات الجمركية، وكم تكلفتها' : ''}\n\nدور Bundlemove هو التعريف بين الطرفين فقط. عقد النقل يكون بينكم وبين العملاء مباشرة، وهم يتواصلون معكم بعد قبول العرض.\n\nإذا كنتم لا ترغبون في تلقي طلبات أخرى، يكفي رد قصير.\n\nمع أطيب التحيات`],
    yes: (v) => [`تأكيد النقل المشترك رقم ${v.id} يوم ${v.day}`, `مرحبًا،\n\nوافق جميع العملاء على عرضكم بقيمة ${v.sum} ليوم ${v.day}:\n\n${v.list}\n\nسيتواصلون معكم مباشرة مع ذكر الرقم، ويعطونكم العنوان ورقم الهاتف. نرجو استخدام هذه البيانات لهذا النقل فقط ثم حذفها، ما لم يُلزمكم القانون بالاحتفاظ بها.\n\nمع أطيب التحيات`],
    hand: (v) => [`النقل ${v.id} يوم ${v.day}`, `مرحبًا،\n\nقبلت عرضكم بقيمة ${v.sum} للنقل ${v.id}.\n\nالاستلام: ${v.a}\n\nالتسليم: ${v.b}\n\n${v.what}\n\nالاسم: ${v.name}\nالهاتف: ${v.phone}\n\nنرجو تأكيد اليوم والساعة.\n\nمع أطيب التحيات\n${v.name}`] },
};
const known = (l) => (T[l] ? l : 'en');
const mail = ([subject, body]) => ({ subject, body });
/** Units people use at the pick-up: cubic feet, miles and feet in the USA, miles in Britain, metres elsewhere. */
const UNIT = { de: ['Kubikfuß', 'Meilen', 'Fuß', 'km', 'm'], en: ['cu ft', 'miles', 'ft', 'km', 'm'], es: ['pies³', 'millas', 'pies', 'km', 'm'], fr: ['pi³', 'miles', 'pi', 'km', 'm'], ar: ['قدم³', 'ميل', 'قدم', 'كم', 'م'] };
const habits = (area) => countries[countryAt(area)] || {}, whole = (n, l) => num(Math.round(n), l);
const m3 = (n, l, area) => (habits(area).ft ? `${whole(n * 35.3147, l)} ${UNIT[l][0]}` : `${num(n, l)} ${T[l].words.m3}`);
const way = (n, l, area) => (habits(area).mi ? `${whole(n * 0.621371, l)} ${UNIT[l][1]}` : `${num(n, l)} ${UNIT[l][3]}`);
const walk = (n, l, area) => (habits(area).ft ? `${whole(n * 3.28084, l)} ${UNIT[l][2]}` : `${n} ${UNIT[l][4]}`);

export function describe(b, lang) {
  const l = known(lang), t = T[l], sep = l === 'ar' ? '، ' : ', ';
  const place = (e) => [placeText(e.area, l), e.floor === null ? '' : t.floor(e.floor, ['US', 'CA'].includes(countryAt(e.area))), t.building[e.building], t.lift[e.lift], e.carry_m ? t.carry(walk(e.carry_m, l, e.area)) : '', e.parking ? t.parking : ''].filter(Boolean).join(sep);
  const things = [...b.items.map((i) => `${i.qty}x ${i.id ? thing(i.id, l) : i.name + (i.w && i.d && i.h ? ` (${i.w}x${i.d}x${i.h} cm)` : '')}`), b.boxes ? `${b.boxes} ${t.boxes}` : '', b.small ? `${b.small} ${t.small}` : ''].filter(Boolean);
  const extra = [...b.special.map((s) => t.special[s]), ...b.services.map((s) => t.services[s]), b.stops ? t.stops(b.stops) : '', t.slot[b.slot]].filter(Boolean);
  return { from: place(b.from), to: place(b.to), things: things.join(sep), extra: extra.join(sep) };
}
const loads = (b, l) => b.members.map((m, i) => {
  const d = describe(m, l), w = T[l].words;
  return `${w.load} ${i + 1} (${m.id}), ${m3(m.volume_m3, l, b.stops[0].area)}\n${w.from}: ${d.from}\n${w.to}: ${d.to}\n${d.things}${d.extra ? `\n${w.extra}: ${d.extra}` : ''}${m.note ? `\n${w.note}: ${m.note}` : ''}`;
}).join('\n\n');

export function quoteRequest(b, lang) {
  const l = known(lang), cur = currency(b.stops[0].area), one = b.date_from === b.date_to;
  return mail(T[l].ask({ id: b.id, n: b.members.length, one, m3: m3(b.volume, l, b.stops[0].area), km: way(b.km, l, b.stops[0].area), loads: loads(b, l), customs: b.members.some((m) => m.customs), cur: cur === 'EUR' ? '' : ` (${cur})`,
    route: `${areaName(b.stops[0].area, l)} – ${areaName(b.stops.at(-1).area, l)}`, days: one ? day(b.date_from, l) : `${day(b.date_from, l)} ${T[l].words.until} ${day(b.date_to, l)}` }));
}
export function confirmation(b, q, lang) {
  const l = known(lang);
  return mail(T[l].yes({ id: b.id, day: day(q.day, l), sum: cash(q.cents, b.cur, l), list: b.members.map((m) => `${m.id}: ${areaName(m.from.area, l)} – ${areaName(m.to.area, l)}, ${cash(q.shares[m.id], b.cur, l)}`).join('\n') }));
}
/** Sent by the person, from their own mail app, straight to the mover. Never through Bundlemove. */
export function handover(id, move, priv, offer, lang) {
  const l = known(lang), d = describe(move, l);
  // The postal code goes where the country puts it: after the town in English-speaking countries, before it elsewhere.
  const line = (s) => { const zip = priv[`${s}_plz`], city = priv[`${s}_city`]; return (/[A-Z]/i.test(zip) || ['US', 'CA', 'AU', 'IN', 'NZ', 'GB', 'IE'].includes(countryAt(move[s].area)) ? [city, zip] : [zip, city]).filter(Boolean).join(' '); };
  const at = (s) => `${[priv[`${s}_street`], priv[`${s}_extra`], line(s)].filter(Boolean).join(', ')}\n${d[s]}`;
  return mail(T[l].hand({ id, day: day(offer.day, l), sum: cash(offer.cents, offer.cur, l), a: at('from'), b: at('to'), what: `${d.things}${d.extra ? `\n${T[l].words.extra}: ${d.extra}` : ''}`, name: priv.name, phone: priv.phone }));
}
