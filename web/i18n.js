import * as ar from './lang/ar.js';
import * as es from './lang/es.js';
import * as fr from './lang/fr.js';
// Every text in the dashboard: [English, German]. tests/i18n.test.mjs checks both are there.
export const TEXT = {
  skip: ['Skip to content', 'Zum Inhalt'],
  view: ['View', 'Ansicht'], view_customer: ['Customer', 'Kundensicht'], view_owner: ['Owner', 'Betreibersicht'], self_p: ['You are looking for a van yourself. Bundle this load and ask movers on the owner side.', 'Sie suchen selbst einen Transporter. In der Betreibersicht bündeln Sie die Ladung und fragen Transporteure an.'], self_go: ['Go to the owner side', 'Zur Betreibersicht'],
  nav_today: ['Today', 'Heute'], nav_new: ['New move', 'Neuer Transport'], nav_requests: ['Requests', 'Anfragen'], nav_bundles: ['Bundles', 'Bündel'], nav_movers: ['Movers', 'Transporteure'], nav_outbox: ['Outbox', 'Postausgang'],
  locked_h: ['This dashboard is locked', 'Dieses Dashboard ist gesperrt'], locked_p: ['Your addresses are in here, so it only opens with your key. Run "npm start" in the Bundlemove folder again: it opens the dashboard with the key.', 'Hier liegen Ihre Adressen, deshalb öffnet es sich nur mit Ihrem Schlüssel. Starten Sie im Bundlemove-Ordner noch einmal „npm start“: Das öffnet das Dashboard mit dem Schlüssel.'],
  back: ['Back', 'Zurück'], save: ['Save', 'Speichern'], saved: ['Saved', 'Gespeichert'], cancel: ['Cancel', 'Abbrechen'], open: ['Open', 'Öffnen'], remove: ['Remove', 'Entfernen'], copy: ['Copy text', 'Text kopieren'], copied: ['Copied', 'Kopiert'], edit: ['Edit', 'Bearbeiten'],
  first_h: ['No moves yet', 'Noch keine Transporte'], first_p: ['Once you have filled in a request, you will find it here. You can change or delete it.', 'Sobald Sie eine Anfrage ausgefüllt haben, finden Sie sie hier. Sie können sie ändern oder löschen.'],
  new_p: ['Your entries are saved as you go. Nothing is sent until you say so.', 'Ihre Angaben werden laufend gespeichert. Abgeschickt wird erst, wenn Sie es sagen.'], del: ['Delete', 'Löschen'], edit_move: ['Edit this move', 'Transport bearbeiten'],
  hello_h: ['Moving a few things? Share the van.', 'Nur ein paar Möbel? Teilen Sie sich den Transporter.'],
  hello_p: ['Fill in what goes where. Bundlemove looks for others going the same way, so you split the cost of the trip.', 'Tragen Sie ein, was wohin soll. Bundlemove sucht andere mit derselben Strecke, damit Sie sich die Fahrt teilen.'],
  hello_own: ['Fill in what goes where. You find movers near you, ask them for a price and compare their answers. Your request says that sharing the van with other loads is fine.', 'Tragen Sie ein, was wohin soll. Sie finden Transporteure in Ihrer Nähe, fragen sie nach dem Preis und vergleichen die Antworten. In Ihrer Anfrage steht, dass eine Beiladung für Sie passt.'],
  today_needs: ['{n} things need you', '{n} Dinge warten auf Sie'], today_need1: ['One thing needs you', 'Eine Sache wartet auf Sie'], today_quiet: ['Nothing needs you right now', 'Gerade gibt es nichts zu tun'],
  needs_h: ['Needs you', 'Wartet auf Sie'], moves_h: ['Your moves', 'Ihre Transporte'], events_h: ['What happened', 'Was passiert ist'],
  n_finish: ['{route}: {n} answers missing', '{route}: noch {n} Angaben offen'], n_notfound: ['No van yet for {route}. Please decide what to do.', 'Noch kein Transporter für {route}. Bitte entscheiden Sie, wie es weitergeht.'], n_deadline: ['{n} requests need an offer within 7 days', '{n} Anfragen brauchen in den nächsten 7 Tagen ein Angebot'], n_deadline1: ['One request needs an offer within 7 days', 'Eine Anfrage braucht in den nächsten 7 Tagen ein Angebot'],
  n_bundles1: ['One possible bundle, {km} saved', 'Ein mögliches Bündel, {km} gespart'], n_approve1: ['One message to approve', 'Eine Nachricht zum Freigeben'], n_mail1: ['One approved message to send', 'Eine freigegebene Nachricht zum Senden'], n_quotes1: ['Bundle {id}: one quote is in', 'Bündel {id}: ein Angebot liegt vor'],
  n_finish1: ['{route}: one answer missing', '{route}: noch eine Angabe offen'], n_send: ['{route} is ready to send', '{route} kann abgeschickt werden'], n_offer: ['Offer for {route}', 'Angebot für {route}'], n_handover: ['{route} is confirmed. Give the mover your address.', '{route} ist bestätigt. Geben Sie dem Transporteur Ihre Adresse.'],
  n_bundles: ['{n} possible bundles, {km} saved', '{n} mögliche Bündel, {km} gespart'], n_approve: ['{n} messages to approve', '{n} Nachrichten zum Freigeben'], n_mail: ['{n} approved messages to send', '{n} freigegebene Nachrichten zum Senden'], n_quotes: ['Bundle {id}: {n} quotes to compare', 'Bündel {id}: {n} Angebote zum Vergleichen'],
  stat_open: ['Loads waiting for a van', 'Ladungen ohne Transporter'], stat_saved: ['Kilometres saved by confirmed bundles', 'Gesparte Kilometer durch bestätigte Bündel'],

  edit_h: ['Check your move', 'Transport prüfen'], from_h: ['Pick-up', 'Abholung'], to_h: ['Delivery', 'Lieferung'], area: ['Postal code or city', 'Postleitzahl oder Stadt'], floor: ['Floor', 'Stockwerk'], floor_none: ['Please choose', 'Bitte wählen'], fl_b: ['Basement', 'Keller'], fl_0: ['Ground floor', 'Erdgeschoss'], fl_n: ['Floor {n}', '{n}. Stock'], fl_6: ['Floor 6 or higher', '6. Stock oder höher'],
  lift: ['Lift', 'Aufzug'], lift_unknown: ['Don\'t know', 'Weiß nicht'], lift_none: ['No lift', 'Kein Aufzug'], lift_small: ['Small, 2 to 4 people', 'Klein, 2 bis 4 Personen'], lift_medium: ['Medium, 4 to 8 people', 'Mittel, 4 bis 8 Personen'], lift_large: ['Large, more than 8 people', 'Groß, über 8 Personen'],
  building: ['Building', 'Gebäude'], b_none: ['Not stated', 'Keine Angabe'], b_front: ['Front building', 'Vorderhaus'], b_back: ['Back building', 'Hinterhaus'], b_side: ['Side wing', 'Seitenflügel'], b_house: ['Detached house', 'Einfamilienhaus'], carry: ['Metres from door to van', 'Meter von der Tür zum Fahrzeug'], parking: ['Reserve a parking spot (no-parking zone)', 'Parkplatz reservieren (Halteverbotszone)'],
  when_h: ['When', 'Wann'], date_from: ['Earliest day', 'Frühester Tag'], date_to: ['Latest day', 'Spätester Tag'], when_hint: ['The more days, the better the chance of a shared van. Up to 14.', 'Je mehr Tage, desto größer die Chance auf eine gemeinsame Fahrt. Höchstens 14.'], slot: ['Time of day', 'Tageszeit'], slot_any: ['Any time', 'Egal'], slot_morning: ['7 to 12', '7 bis 12 Uhr'], slot_midday: ['12 to 16', '12 bis 16 Uhr'], slot_evening: ['16 to 21', '16 bis 21 Uhr'], stops: ['Extra stops', 'Zusatzstopps'],
  what_h: ['What', 'Was'], add_item: ['Add furniture', 'Möbel hinzufügen'], add_ph: ['Sofa, desk, bicycle …', 'Sofa, Schreibtisch, Fahrrad …'], add_own: ['Add "{q}" as my own item', '„{q}“ als eigenes Stück hinzufügen'], own_dims: ['Width × depth × height in cm', 'Breite × Tiefe × Höhe in cm'], w: ['Width', 'Breite'], d: ['Depth', 'Tiefe'], h: ['Height', 'Höhe'], boxes: ['Moving boxes', 'Umzugskartons'], small: ['Small items under 20 kg', 'Kleinteile unter 20 kg'], less: ['One less: {x}', 'Eins weniger: {x}'], more: ['One more: {x}', 'Eins mehr: {x}'],
  special_h: ['Anything special?', 'Etwas Besonderes dabei?'], sp_over80: ['Single item over 80 kg', 'Einzelstück über 80 kg'], sp_piano: ['Piano', 'Klavier'], sp_sbs_fridge: ['Side-by-side fridge', 'Side-by-Side-Kühlschrank'], sp_glass: ['Glass furniture', 'Glasmöbel'],
  extra_h: ['Help you would like', 'Gewünschte Hilfe'], sv_pack: ['Pack boxes', 'Kartons packen'], sv_unpack: ['Unpack boxes', 'Kartons auspacken'], sv_dismantle: ['Take furniture apart', 'Möbel abbauen'], sv_reassemble: ['Put furniture together', 'Möbel aufbauen'], sv_storage: ['Storage', 'Lagerung'], sv_disposal: ['Disposal', 'Entsorgung'], note: ['Your own notes', 'Eigene Notizen'], note_hint: ['They stay on this computer. Movers do not see them.', 'Sie bleiben auf diesem Computer. Transporteure sehen sie nicht.'], region_of: ['area of {x}', 'Region {x}'],
  est_large: ['Over {v} your own van is often the better choice.', 'Ab {v} ist ein eigener Transporter oft die bessere Wahl.'], vol: ['{v} of {max} in the van', '{v} von {max} im Transporter'],
  miss_h: ['Still missing', 'Fehlt noch'], miss_from_area: ['Where it is picked up', 'Wo abgeholt wird'], miss_to_area: ['Where it goes', 'Wohin es geht'], miss_date: ['Which days suit you', 'Welche Tage passen'], miss_date_past: ['A date that isn\'t in the past', 'Ein Datum, das nicht vorbei ist'], miss_date_long: ['A window of 14 days at most', 'Ein Zeitraum von höchstens 14 Tagen'], miss_date_far: ['A date within the next twelve months', 'Ein Datum innerhalb der nächsten zwölf Monate'], miss_items: ['What you are moving', 'Was transportiert wird'], miss_from_floor: ['Floor at pick-up', 'Stockwerk bei der Abholung'], miss_to_floor: ['Floor at delivery', 'Stockwerk bei der Lieferung'], miss_from_lift: ['Lift at pick-up', 'Aufzug bei der Abholung'], miss_to_lift: ['Lift at delivery', 'Aufzug bei der Lieferung'],
  check_send: ['Continue', 'Weiter'], del_move: ['Delete this move', 'Transport löschen'], del_sure: ['Delete this move and everything stored about it? If it was sent, it is withdrawn too.', 'Diesen Transport und alles, was dazu gespeichert ist, löschen? Falls er abgeschickt war, wird er auch zurückgezogen.'], del_here: ['It could not be withdrawn: {why} Delete everything on this computer anyway?', 'Zurückziehen war nicht möglich: {why} Trotzdem alles auf diesem Computer löschen?'], deleted: ['Deleted', 'Gelöscht'],
  send_h: ['See exactly what leaves this computer', 'Sehen Sie genau, was diesen Computer verlässt'], keep_h: ['Stays on this computer', 'Bleibt auf diesem Computer'], keep_p: ['You give these to the mover yourself, once you have accepted an offer.', 'Das geben Sie dem Transporteur selbst, sobald Sie ein Angebot angenommen haben.'], goes_h: ['Goes to Bundlemove and movers', 'Geht an Bundlemove und Transporteure'], goes_p: ['A random number instead of your name. It is made for this move only and tied to no account.', 'Eine Zufallsnummer statt Ihres Namens. Sie gilt nur für diesen Transport und gehört zu keinem Konto.'],
  p_name: ['Name', 'Name'], p_email: ['Email', 'E-Mail'], p_phone: ['Phone', 'Telefon'], p_from: ['Pick-up address', 'Abholadresse'], p_to: ['Delivery address', 'Lieferadresse'], p_street: ['Street and number', 'Straße und Hausnummer'], p_extra: ['Name on the bell, entrance', 'Klingelname, Aufgang'], p_plz: ['Postal code', 'Postleitzahl'], p_city: ['City', 'Stadt'], p_notyet: ['not needed yet', 'noch nicht nötig'],
  b_id: ['Number', 'Nummer'], b_from: ['From', 'Von'], b_to: ['To', 'Nach'], b_when: ['When', 'Wann'], b_what: ['Load', 'Ladung'], b_extra: ['Extras', 'Extras'], b_vol: ['Volume', 'Volumen'],
  c_map: ['Optional: show my transport on the map on the Bundlemove website. Visitors see only the two regions, the rough size, how many days would suit and whether a van was found.', 'Freiwillig: Mein Transport darf auf der Karte der Bundlemove-Website erscheinen. Besucher sehen nur die beiden Regionen, die ungefähre Menge, wie viele Tage passen und ob ein Transporter gefunden ist.'],
  c_share: ['Bundlemove may pass on the details on the right to moving companies in my name, on its own or together with other loads, ask them for a better price and send me their offers. I can take this back at any time by deleting the move.', 'Bundlemove darf die Angaben rechts in meinem Namen an Transportunternehmen weitergeben, allein oder zusammen mit anderen Ladungen, nach einem besseren Preis fragen und mir die Angebote schicken. Ich kann das jederzeit widerrufen, indem ich den Transport lösche.'], c_broker: ['I understand that Bundlemove only introduces us and promises no price, no mover and no result. My transport contract is with the moving company, which is liable for the transport.', 'Mir ist klar, dass Bundlemove nur vermittelt und keinen Preis, keinen Transporteur und kein Ergebnis verspricht. Den Transportvertrag schließe ich mit dem Transportunternehmen, das auch für den Transport haftet.'],
  send_hub: ['Let Bundlemove find a van', 'Bundlemove sucht einen Transporter'], send_self: ['Look for a van myself', 'Selbst einen Transporter suchen'], sent: ['Sent', 'Abgeschickt'],
  st_draft: ['Draft', 'Entwurf'], st_open: ['Looking for a van', 'Suche läuft'], st_bundled: ['Asking movers', 'Transporteure angefragt'], st_offered: ['Offer waiting', 'Angebot liegt vor'], st_accepted: ['Accepted by you', 'Von Ihnen angenommen'], st_confirmed: ['Confirmed', 'Bestätigt'], st_done: ['Done', 'Erledigt'], st_planned: ['Planned', 'Geplant'], st_asking: ['Asking movers', 'Transporteure angefragt'], st_declined: ['Declined', 'Abgelehnt'],
  track_h: ['Where it stands', 'Stand der Dinge'], ex_open: ['We are looking for loads that go the same way.', 'Wir suchen Ladungen mit derselben Strecke.'], ex_bundled: ['Your load is in a bundle. Movers are being asked for a price.', 'Ihre Ladung ist in einem Bündel. Transporteure werden nach einem Preis gefragt.'], ex_accepted: ['You said yes. It is confirmed as soon as everyone in the bundle has.', 'Sie haben zugesagt. Bestätigt ist es, sobald alle im Bündel zugesagt haben.'], ex_done: ['This transport is finished.', 'Dieser Transport ist abgeschlossen.'], refresh: ['Check for news', 'Nach Neuigkeiten sehen'], reopened: ['Someone declined, so the search goes on.', 'Jemand hat abgelehnt, die Suche geht weiter.'],
  offer_h: ['Your offer', 'Ihr Angebot'], offer_by: ['{mover}, {city}, on {day}', '{mover}, {city}, am {day}'], offer_loads: ['{n} loads share this van. This is your part.', '{n} Ladungen teilen sich den Transporter. Das ist Ihr Anteil.'], offer_solo: ['Your load alone in this van.', 'Nur Ihre Ladung in diesem Transporter.'], insured_y: ['The mover says the load is insured', 'Laut Transporteur ist die Ladung versichert'], insured_n: ['No word on insurance. Ask before you accept.', 'Keine Angabe zur Versicherung. Fragen Sie vor der Zusage nach.'], accept: ['Accept', 'Annehmen'], decline: ['Decline', 'Ablehnen'], accept_sure: ['Accept this offer of {eur}? Once everyone has accepted, the van is booked.', 'Dieses Angebot über {eur} annehmen? Sobald alle zugesagt haben, ist der Transporter gebucht.'],
  hand_h: ['Give {mover} your address', 'Geben Sie {mover} Ihre Adresse'], hand_p: ['This goes from your mailbox straight to the mover. Bundlemove never sees it.', 'Das geht aus Ihrem Postfach direkt an den Transporteur. Bundlemove sieht es nicht.'], hand_mail: ['Open in my mail app', 'In meinem Mailprogramm öffnen'], hand_nomail: ['No email known. Call {phone} or copy the text.', 'Keine E-Mail bekannt. Rufen Sie {phone} an oder kopieren Sie den Text.'],
  rq_h: ['All requests', 'Alle Anfragen'], rq_p: ['If there is no offer 14 days before a move, the person is told in their app. The most pressing ones are at the top.', 'Gibt es 14 Tage vor dem Termin noch kein Angebot, erfährt es die Person in ihrer App. Die dringendsten stehen oben.'], rq_none: ['No requests yet', 'Noch keine Anfragen'], rq_none_p: ['They appear here as soon as someone sends one.', 'Sie erscheinen hier, sobald jemand eine abschickt.'], rq_nomatch: ['No request matches', 'Keine passende Anfrage'],
  rf_all: ['All', 'Alle'], rf_soon: ['Decide within 7 days', 'In 7 Tagen fällig'], rf_told: ['No van found', 'Nichts gefunden'], rf_waiting: ['Waiting', 'Warten'], rf_offered: ['Offer out', 'Angebot liegt vor'], rf_confirmed: ['Confirmed', 'Bestätigt'], rf_past: ['Past', 'Vorbei'],
  rq_find: ['Search number or place', 'Nummer oder Ort suchen'], rq_req: ['Request', 'Anfrage'], rq_dates: ['Move', 'Termin'], rq_stage: ['Stage', 'Stand'], rq_notice: ['14-day notice', '14-Tage-Nachricht'], rq_details: ['Details', 'Details'], rq_fits: ['Fits a bundle', 'Passt in ein Bündel'], rq_bundle: ['Bundle {id}', 'Bündel {id}'], rq_expired: ['Date has passed', 'Termin vorbei'], rq_waiting: ['Waiting for a van', 'Wartet auf Transporter'],
  nt_by: ['Offer needed by {day}', 'Angebot nötig bis {day}'], nt_left: ['{n} days left', 'noch {n} Tage'], nt_left1: ['1 day left', 'noch 1 Tag'], nt_got: ['Told in their app', 'In der App informiert'], nt_not: ['Not reached yet', 'Noch nicht erreicht'], nt_short: ['Came in less than 14 days ahead', 'Kam weniger als 14 Tage vorher'], nt_none: ['Not needed', 'Nicht nötig'], tell: ['Tell them now', 'Jetzt informieren'], tell_sure: ['Tell this person now that no van has been found?', 'Dieser Person jetzt mitteilen, dass kein Transporter gefunden wurde?'], told_ok: ['Their app will show it the next time it checks', 'Die App zeigt es bei der nächsten Abfrage an'],
  nf_h: ['No van found yet', 'Noch kein Transporter gefunden'], nf_p: ['Your move is on {day}. There is still no offer, so please plan ahead. These are your options:', 'Ihr Transport ist am {day}. Es gibt noch kein Angebot, planen Sie deshalb bitte vor. Das können Sie tun:'], nf_dates: ['Change dates and send again', 'Termin ändern und neu senden'], nf_keep: ['Keep looking', 'Weiter suchen'], nf_own: ['Book a van just for you. Ask two or three movers for a price.', 'Einen eigenen Transporter buchen. Fragen Sie zwei oder drei Transporteure nach dem Preis.'], nf_dates_p: ['More days make a shared van more likely.', 'Mehr mögliche Tage erhöhen die Chance auf eine gemeinsame Fahrt.'], nf_kept: ['No van found yet. The search goes on, and you will see any offer here.', 'Noch kein Transporter gefunden. Die Suche läuft weiter, ein Angebot erscheint hier.'], nf_sure: ['Take the request back to change it? You can send it again right after.', 'Anfrage zurückholen, um sie zu ändern? Danach können Sie sie gleich wieder abschicken.'],
  wt_p: ['If there is no offer by {day}, you will be told here.', 'Gibt es bis {day} kein Angebot, erfahren Sie es hier.'], wt_short: ['Your move is less than 14 days away. Please have another plan ready in case no van is found.', 'Bis zu Ihrem Termin sind es weniger als 14 Tage. Halten Sie bitte eine Alternative bereit, falls sich kein Transporter findet.'], wt_note: ['Bundlemove has no email or phone number of yours. Your app has to be open to tell you, so a calendar reminder is the safest.', 'Bundlemove kennt weder Ihre E-Mail-Adresse noch Ihre Telefonnummer. Die App muss offen sein, um Sie zu informieren. Am sichersten ist ein Kalendereintrag.'], wt_cal: ['Add calendar reminder', 'Erinnerung für den Kalender'], wt_push: ['Notify me on this computer', 'Auf diesem Computer benachrichtigen'], wt_push_ok: ['Notifications are on while Bundlemove is open in the browser', 'Benachrichtigungen sind an, solange Bundlemove im Browser offen ist'], wt_push_no: ['The browser blocks notifications for this page.', 'Der Browser blockiert Benachrichtigungen für diese Seite.'],
  cal_title: ['Bundlemove: is there a van for {route}?', 'Bundlemove: Gibt es einen Transporter für {route}?'], cal_text: ['Start Bundlemove and check move {id}. If there is no offer yet, change the dates or book another van.', 'Bundlemove starten und Transport {id} ansehen. Ohne Angebot den Termin ändern oder einen anderen Transporter buchen.'],
  auto_h: ['Ask movers automatically', 'Transporteure automatisch anfragen'], auto_p: ['As soon as a van is full enough or time is short, the request goes by email to up to 10 movers near the route. It holds no name and no address. You get an email each time.', 'Sobald ein Transporter voll genug ist oder die Zeit knapp wird, geht die Anfrage per E-Mail an bis zu 10 Transporteure nahe der Strecke. Sie enthält keinen Namen und keine Adresse. Sie bekommen jedes Mal eine E-Mail.'], auto_from: ['Sent from {box}.', 'Gesendet wird aus {box}.'], auto_box: ['Set up your mailbox first. Run this command on your computer:', 'Richten Sie zuerst Ihr Postfach ein. Führen Sie dazu auf Ihrem Computer diesen Befehl aus:'], auto_on: ['Switch on', 'Einschalten'], auto_off: ['Switch off', 'Ausschalten'], auto_is: ['On', 'Eingeschaltet'], auto_sure: ['From now on, requests go to movers without asking you first. Switch it on?', 'Ab jetzt gehen Anfragen an Transporteure, ohne dass Sie vorher gefragt werden. Einschalten?'], bk_full: ['{n}% full', '{n} % voll'], bk_areas: ['Stop areas: {n}', 'Haltegebiete: {n}'], bk_r_full: ['Ready: full enough', 'Bereit: voll genug'], bk_r_date: ['Ready: time is short', 'Bereit: Zeit wird knapp'], bk_open: ['Takes in more moves until {day}', 'Nimmt bis {day} weitere Umzüge auf'], bk_movers: ['Checked, insured movers nearby: {n}', 'Geprüfte, versicherte Transporteure in der Nähe: {n}'], bk_hand: ['This van fell apart before, so it waits for you.', 'Diese Fahrt ist schon einmal geplatzt. Deshalb wartet sie auf Sie.'], out_auto: ['Goes out by itself', 'Geht von selbst hinaus'], ev_auto_on: ['Automatic asking switched on', 'Automatisches Anfragen eingeschaltet'], ev_auto_off: ['Automatic asking switched off', 'Automatisches Anfragen ausgeschaltet'], ev_bucket_asked: ['Movers asked automatically', 'Transporteure automatisch angefragt'], e_no_mailbox: ['Set up your mailbox first.', 'Richten Sie zuerst Ihr Postfach ein.'],
  b_p: ['To use this, connect Gmail, Microsoft 365 or another mailbox first. In Claude: Settings, Connectors. Then say “My mailbox is connected”.', 'Verbinden Sie dafür zuerst Gmail, Microsoft 365 oder ein anderes Postfach. In Claude: Einstellungen, Konnektoren. Sagen Sie danach: „Mein Postfach ist verbunden“.'], b_ok_h: ['Your mailbox is connected: {box}', 'Ihr Postfach ist verbunden: {box}'], b_ok_p: ['Say to Claude: “Ask movers for a quote”. You see the message once and say yes. Then Claude sends it to up to {n} movers near you.', 'Sagen Sie zu Claude: „Frag Umzugsfirmen nach einem Angebot“. Sie sehen die Nachricht einmal und sagen Ja. Dann schickt Claude sie an bis zu {n} Transporteure in Ihrer Nähe.'], b_yes: ['You have said yes. Claude can send it now.', 'Sie haben Ja gesagt. Claude kann die Nachricht jetzt verschicken.'], box_gmail: ['Gmail', 'Gmail'], box_microsoft: ['Microsoft 365', 'Microsoft 365'], box_other: ['another provider', 'anderer Anbieter'], s_h: ['Movers asked: {n}. Answers: {k}.', 'Angefragte Transporteure: {n}. Antworten: {k}.'], s_p: ['Offers appear here with the mover’s name, price and day. Say to Claude: “Any answers from the movers?”', 'Angebote erscheinen hier mit Firma, Preis und Tag. Sagen Sie zu Claude: „Haben die Umzugsfirmen geantwortet?“'], s_old: ['You have changed your move since. The movers know the old version. Ask Claude to send the new one.', 'Sie haben Ihren Umzug inzwischen geändert. Die Transporteure kennen die alte Fassung. Bitten Sie Claude, die neue zu schicken.'], s_hand: ['Ask movers yourself instead', 'Lieber selbst anfragen'], r_h: ['Who received my request', 'Wer meine Anfrage bekommen hat'], r_none: ['Nobody so far.', 'Bisher niemand.'], n_sent: ['{route}: {n} movers asked, {k} have answered.', '{route}: {n} Transporteure angefragt, {k} haben geantwortet.'], n_sent1: ['{route}: one mover asked. Answers: {k}.', '{route}: ein Transporteur angefragt, Antworten: {k}.'], n_offers: ['{route}: {n} offers to choose from.', '{route}: {n} Angebote zur Auswahl.'], n_offers1: ['{route}: one offer has come in.', '{route}: Ein Angebot ist da.'], ev_own_yes: ['You agreed to the request', 'Anfrage freigegeben'],
  bundles_h: ['Loads that can share a van', 'Ladungen für einen Transporter'], bundles_p: ['Same days, enough space, and a trip clearly shorter than driving each load alone.', 'Gleiche Tage, genug Platz und eine Fahrt, die deutlich kürzer ist als jede Ladung einzeln.'], sug_h: ['Vans that are filling up', 'Transporter, die sich füllen'], sug_none: ['No matching loads at the moment. New ones appear here by themselves.', 'Zurzeit passt nichts zusammen. Neue Vorschläge erscheinen hier von selbst.'], loads: ['{n} loads', '{n} Ladungen'], load1: ['1 load', '1 Ladung'], saves: ['{a} instead of {b}', '{a} statt {b}'], make: ['Bundle these', 'Bündeln'], running_h: ['Under way', 'In Arbeit'], open_h: ['Waiting for a van', 'Warten auf einen Transporter'], alone: ['Ask movers for this one', 'Allein anfragen'], bundle_n: ['Bundle {id}', 'Bündel {id}'],
  route_h: ['Route', 'Strecke'], load: ['Load {x}', '{x} einladen'], unload: ['Unload {x}', '{x} ausladen'], in_van: ['In the van', 'Im Transporter'], dissolve: ['Dissolve bundle', 'Bündel auflösen'], dissolve_sure: ['Dissolve this bundle? Its loads go back to waiting.', 'Dieses Bündel auflösen? Die Ladungen warten dann wieder.'],
  ask_h: ['Ask movers', 'Transporteure anfragen'], ask_p: ['Each one gets a draft in the Outbox. Nothing is sent until you approve it.', 'Für jeden entsteht ein Entwurf im Postausgang. Ohne Ihre Freigabe geht nichts raus.'], ask_btn: ['Write requests', 'Anfragen schreiben'], ask_none: ['No movers near this route yet.', 'Noch keine Transporteure an dieser Strecke.'], ask_find: ['Find movers', 'Transporteure suchen'], asked: ['asked', 'angefragt'], written: ['{n} drafts in the Outbox', '{n} Entwürfe im Postausgang'], away: ['{n} away', '{n} entfernt'],
  quotes_h: ['Quotes', 'Angebote'], quote_add: ['Enter a quote', 'Angebot eintragen'], q_mover: ['Mover', 'Transporteur'], q_total: ['Total price ({cur})', 'Gesamtpreis ({cur})'], q_day: ['Day', 'Tag'], q_ins: ['Load is insured', 'Ladung ist versichert'], q_note: ['Note', 'Hinweis'], q_split: ['Split by load', 'Aufteilung'], choose: ['Offer this', 'Dieses anbieten'], choose_sure: ['Offer everyone their share of {eur}?', 'Allen ihren Anteil von {eur} anbieten?'], chosen: ['chosen', 'ausgewählt'], mark_done: ['Transport is finished', 'Transport ist erledigt'], ans_h: ['Answers', 'Antworten'],
  movers_h: ['Movers', 'Transporteure'], movers_p: ['Search OpenStreetMap for free, or add the ones you know. Check licence and insurance yourself before you tick them.', 'Suchen Sie kostenlos in OpenStreetMap oder tragen Sie bekannte ein. Prüfen Sie Genehmigung und Versicherung selbst, bevor Sie sie abhaken.'], find_near: ['Find moving companies near', 'Umzugsfirmen suchen bei'], find: ['Search', 'Suchen'], found: ['{n} new movers added', '{n} neue Transporteure hinzugefügt'], m_add: ['Add a mover', 'Transporteur hinzufügen'], m_name: ['Company', 'Firma'], m_cap: ['Van size in m³', 'Laderaum in m³'], m_lic: ['Licence checked', 'Genehmigung geprüft'], m_ins: ['Insurance checked', 'Versicherung geprüft'], m_no: ['Do not contact', 'Nicht kontaktieren'], m_web: ['Website', 'Website'], osm: ['Map data © OpenStreetMap contributors', 'Kartendaten © OpenStreetMap-Mitwirkende'], movers_none: ['No movers yet', 'Noch keine Transporteure'],
  outbox_h: ['Outbox', 'Postausgang'], outbox_p: ['Read, approve, then send from your own mail app.', 'Lesen, freigeben und dann aus dem eigenen Mailprogramm senden.'], outbox_none: ['Nothing waiting', 'Nichts offen'], ms_draft: ['Waiting for your OK', 'Wartet auf Freigabe'], ms_approved: ['Approved, not sent yet', 'Freigegeben, noch nicht gesendet'], ms_sent: ['Sent', 'Gesendet'], ms_rejected: ['Discarded', 'Verworfen'], approve: ['Approve', 'Freigeben'], reject: ['Discard', 'Verwerfen'], mail_open: ['Open in mail app', 'Im Mailprogramm öffnen'], mark_sent: ['I sent it', 'Habe ich gesendet'], no_mail: ['No email. Try {x}', 'Keine E-Mail. Versuchen Sie {x}'], subject: ['Subject', 'Betreff'], text: ['Text', 'Text'],
  a_self: ['Ask movers myself', 'Transporteure selbst anfragen'],
  pr_h: ['Prices from movers', 'Preise von Transporteuren'], pr_none: ['None yet. A price appears here only once a mover has named it.', 'Noch keine. Ein Preis steht hier erst, wenn ein Transporteur ihn genannt hat.'], re_h: ['Where should movers answer?', 'Wohin sollen die Transporteure antworten?'], re_p: ['Movers send their prices by email. Your address goes into the request. It is stored encrypted on this computer, and only movers you write to see it.', 'Transporteure schicken ihre Preise per E-Mail. Ihre Adresse steht in der Anfrage. Sie wird verschlüsselt auf diesem Computer gespeichert, und nur die Transporteure, denen Sie schreiben, sehen sie.'], re_f: ['Your email address', 'Ihre E-Mail-Adresse'], re_ok: ['Is in the request', 'Steht in der Anfrage'], re_need: ['Enter your email address first, so that movers know where to answer.', 'Tragen Sie zuerst Ihre E-Mail-Adresse ein, damit die Transporteure wissen, wohin sie antworten sollen.'], re_auto: ['If Claude sends the request, the answers arrive in the mailbox you connected to Claude.', 'Verschickt Claude die Anfrage, kommen die Antworten in dem Postfach an, das Sie mit Claude verbunden haben.'], a_notyet: ['From OpenStreetMap, or added by you. Nobody here has been asked, and nobody has named a price yet.', 'Aus OpenStreetMap oder von Ihnen eingetragen. Hier wurde noch niemand angefragt, und niemand hat einen Preis genannt.'],
  w_self_h: ['Send it yourself', 'Selbst verschicken'], w_self_p: ['Find movers, tick the ones you like and send the request from your own mail program. You need nothing else.', 'Transporteure suchen, passende ankreuzen und die Anfrage aus Ihrem eigenen Mailprogramm senden. Mehr brauchen Sie nicht.'], w_auto_h: ['Let Claude do it', 'Claude machen lassen'], w_auto_p: ['Claude finds and checks the movers, sends your request, collects the answers and compares the prices. You choose the offer.', 'Claude sucht und prüft die Transporteure, verschickt Ihre Anfrage, sammelt die Antworten und vergleicht die Preise. Das Angebot wählen Sie.'], w_sent_h: ['Did you send the email?', 'Haben Sie die E-Mail gesendet?'], w_sent_p: ['Press send in your mail app first. If no window has opened, copy the text below and send it yourself. The movers count as asked only after you say yes here.', 'Klicken Sie zuerst in Ihrem Mailprogramm auf Senden. Hat sich kein Fenster geöffnet, kopieren Sie den Text unten und senden ihn selbst. Erst nach Ihrem Ja hier gelten die Transporteure als angefragt.'], w_sent_y: ['Yes, sent', 'Ja, gesendet'], w_sent_n: ['Not sent', 'Nicht gesendet'],
  a_h: ['Ask movers for a price', 'Transporteure nach dem Preis fragen'],
  a_p: ['Find moving companies near you and send them your request. It goes out from your own mailbox, and their answers come back to you.', 'Finden Sie Umzugsfirmen in Ihrer Nähe und schicken Sie ihnen Ihre Anfrage. Sie geht aus Ihrem eigenen Postfach raus, und die Antworten kommen zu Ihnen.'],
  a_p2: ['Your request goes out from your own mailbox, and the answers come back to you.', 'Ihre Anfrage geht aus Ihrem eigenen Postfach raus, und die Antworten kommen zu Ihnen.'],
  a_find: ['Find moving companies near {x}', 'Umzugsfirmen suchen bei {x}'],
  a_osm: ['Only the towns go to OpenStreetMap, nothing else about your move.', 'An OpenStreetMap gehen nur die Orte, sonst nichts über Ihren Umzug.'],
  a_none: ['OpenStreetMap lists no moving company within 100 km. If you know one, add it below.', 'OpenStreetMap kennt im Umkreis von 100 km keine Umzugsfirma. Wenn Sie eine kennen, tragen Sie sie unten ein.'],
  a_near: ['Near {town}', 'Bei {town}'],
  a_km: ['{km} from {town}', '{km} von {town}'],
  a_more: ['{n} more', '{n} weitere'],
  a_mail: ['Write one email to {n} movers', 'Eine E-Mail an {n} Transporteure schreiben'],
  a_mail1: ['Write an email to one mover', 'Eine E-Mail an einen Transporteur schreiben'],
  a_bcc: ['Up to {n} at a time. The movers don’t see each other.', 'Bis zu {n} auf einmal. Die Transporteure sehen einander nicht.'],
    a_pasted: ['The text is copied. Paste it into the email.', 'Der Text ist kopiert. Fügen Sie ihn in die E-Mail ein.'],
  a_text: ['What the movers read', 'Was die Transporteure lesen'],
  a_lang: ['Language of the request', 'Sprache der Anfrage'],
  a_mark: ['I asked them', 'Habe ich angefragt'],
  a_quotes: ['Prices you received', 'Preise, die Sie bekommen haben'],
  a_asked: ['Asked, no answer yet', 'Angefragt, noch keine Antwort'],
  a_price: ['Enter their price', 'Preis eintragen'],
  a_no: ['No offer', 'Kein Angebot'],
  a_nos: ['No offer: {n}', 'Kein Angebot: {n}'],
  a_undo: ['Not sent after all', 'Doch nicht gesendet'],
  a_back: ['They answered after all', 'Doch noch geantwortet'],
  a_book: ['Choose this mover', 'Diesen Transporteur wählen'],
  a_sure: ['Choose {name} for {eur}? Nothing is sent yet. On the next page you give them your address.', '{name} für {eur} wählen? Es wird noch nichts gesendet. Auf der nächsten Seite geben Sie Ihre Adresse weiter.'],
  a_check: ['Anyone can add a company to OpenStreetMap. Look at the licence and the reviews before you choose. What a company says about itself, such as being insured, is its own responsibility.', 'In OpenStreetMap kann jeder eine Firma eintragen. Sehen Sie sich Genehmigung und Bewertungen an, bevor Sie sich entscheiden. Für Angaben über sich selbst, etwa zur Versicherung, ist die Firma verantwortlich.'],
  a_ex: ['You have chosen this mover. Send them your address and confirm the day with them.', 'Sie haben diesen Transporteur gewählt. Schicken Sie ihm Ihre Adresse und bestätigen Sie den Tag.'],
  a_unbook: ['Undo this choice', 'Auswahl zurücknehmen'],
  a_unsure: ['Undo your choice? Nobody is told automatically. If the mover already knows, tell them yourself.', 'Auswahl zurücknehmen? Niemand wird automatisch benachrichtigt. Wenn der Transporteur schon Bescheid weiß, sagen Sie ihm selbst ab.'],
  n_replies: ['{route}: {n} movers asked. Enter their prices here.', '{route}: {n} Transporteure angefragt. Tragen Sie die Preise hier ein.'],
  n_replies1: ['{route}: one mover asked. Enter the price here.', '{route}: ein Transporteur angefragt. Tragen Sie den Preis hier ein.'],
  ev_own_found: ['Movers searched', 'Transporteure gesucht'],
  ev_own_asked: ['Movers asked', 'Transporteure angefragt'],
  ev_own_booked: ['Mover chosen', 'Transporteur gewählt'],
  e_need_contact: ['Please enter a company and an email address, phone number or website.', 'Bitte geben Sie eine Firma und dazu E-Mail, Telefon oder Website ein.'],
  e_bad_own_quote: ['Please enter a price and a day from today on.', 'Bitte geben Sie einen Preis und einen Tag ab heute ein.'],
  ev_move_created: ['Move created', 'Transport angelegt'], ev_move_updated: ['Move completed by your agent', 'Transport vom Agenten ergänzt'], ev_move_reopened: ['Request taken back', 'Anfrage zurückgeholt'], ev_notice_given: ['Person told: no van yet', 'Person informiert: noch kein Transporter'], ev_move_deleted: ['Move deleted', 'Transport gelöscht'], ev_sent_hub: ['Request sent to Bundlemove', 'Anfrage an Bundlemove geschickt'], ev_sent_self: ['Search started', 'Suche gestartet'], ev_brief_received: ['Load received', 'Ladung eingegangen'], ev_bundle_created: ['Bundle created', 'Bündel angelegt'], ev_bundle_dissolved: ['Bundle dissolved', 'Bündel aufgelöst'], ev_movers_found: ['Movers searched', 'Transporteure gesucht'], ev_requests_written: ['Requests written', 'Anfragen geschrieben'], ev_message_approved: ['Message approved', 'Nachricht freigegeben'], ev_message_sent: ['Message sent', 'Nachricht gesendet'], ev_message_rejected: ['Message discarded', 'Nachricht verworfen'], ev_message_draft: ['Approval withdrawn', 'Freigabe zurückgenommen'], ev_quote_added: ['Quote entered', 'Angebot eingetragen'], ev_offers_made: ['Shares offered', 'Anteile angeboten'], ev_offer_accepted: ['Offer accepted', 'Angebot angenommen'], ev_offer_declined: ['Offer declined', 'Angebot abgelehnt'], ev_bundle_confirmed: ['Van confirmed', 'Transporter bestätigt'], ev_bundle_done: ['Transport finished', 'Transport erledigt'],
  area_unknown: ['We don\'t recognise "{q}". Check the country, or enter the next larger town.', '„{q}“ kennen wir nicht. Prüfen Sie das Land, oder geben Sie die nächste größere Stadt ein.'], hits: ['{n} suggestions. Use the arrow keys to choose.', '{n} Vorschläge. Mit den Pfeiltasten auswählen.'], print: ['Print', 'Drucken'], copy_move: ['Use as a new move', 'Als neuen Transport übernehmen'], copied_move: ['Copied. Please choose new dates.', 'Übernommen. Bitte wählen Sie neue Tage.'], decline_sure: ['Decline this offer? The search starts again, also for anyone sharing this van with you.', 'Dieses Angebot ablehnen? Die Suche beginnt dann von vorn, auch für alle, die sich den Transporter mit Ihnen teilen.'],
  n_service_down: ["The service can't be reached right now. Only your own moves are shown.","Der Dienst ist gerade nicht erreichbar. Sie sehen nur Ihre eigenen Transporte."], n_past: ['{route}: the dates have passed and no van was found', '{route}: Der Termin ist vorbei, es wurde kein Transporter gefunden'], past_h: ['The dates have passed', 'Der Termin ist vorbei'], past_p: ['No van was found in time. You can choose new dates and send the request again, or delete it.', 'Es wurde rechtzeitig kein Transporter gefunden. Sie können einen neuen Termin wählen und die Anfrage noch einmal senden oder sie löschen.'], hand_miss: ['Still needed for the message to the mover:', 'Für die Nachricht an den Transporteur fehlt noch:'], hand_contact: ['How to reach the mover: {x}', 'So erreichen Sie den Transporteur: {x}'], hand_done: ['You have given the mover your address.', 'Sie haben dem Transporteur Ihre Adresse gegeben.'],
  data_h: ['Your data', 'Ihre Daten'], data_p: ['Save all your moves as a file, as a backup or to use them on another computer. Your name and addresses are in it, and the file is not encrypted, so keep it safe.', 'Speichern Sie alle Transporte in einer Datei, als Sicherung oder für einen anderen Computer. Darin stehen auch Ihr Name und Ihre Adressen, und die Datei ist nicht verschlüsselt. Bewahren Sie sie sicher auf.'], data_p0: ['Do you have a file with your moves, from another computer for example? You can load it here.', 'Haben Sie eine Datei mit Ihren Transporten, zum Beispiel von einem anderen Computer? Hier können Sie sie laden.'], data_save: ['Save as a file', 'Als Datei speichern'], data_load: ['Load a file', 'Datei laden'], data_del: ['Delete everything', 'Alles löschen'], data_sure: ['Delete all your moves with every name, address and entry? Requests already sent are withdrawn. This cannot be undone.', 'Alle Transporte mit sämtlichen Namen, Adressen und Einträgen löschen? Abgeschickte Anfragen werden zurückgezogen. Das lässt sich nicht rückgängig machen.'], data_in: ['Moves loaded: {n}', 'Geladene Transporte: {n}'], data_hub: ['Moves in this file are with this service:\n{hub}\n\nDid you send them there yourself? With OK, this app asks there for news. With Cancel they come back as drafts.', 'Transporte in dieser Datei liegen bei diesem Dienst:\n{hub}\n\nHaben Sie sie selbst dorthin geschickt? Mit OK fragt diese App dort nach Neuigkeiten. Mit Abbrechen kommen sie als Entwürfe zurück.'], data_same: ['Nothing new. All moves in this file are already here.', 'Nichts Neues. Alle Transporte aus dieser Datei sind schon da.'],
  rq_csv: ['Save this list as a table', 'Liste als Tabelle speichern'], m_find: ['Search company or place', 'Firma oder Ort suchen'], m_del_sure: ['Remove {name}? The messages and quotes belonging to this mover are deleted too.', '{name} entfernen? Nachrichten und Angebote dieses Transporteurs werden mit gelöscht.'],
  e_mover_busy: ['People have been offered or promised a van from this mover. Finish that transport first.', 'Für diesen Transporteur läuft gerade ein Angebot oder ein bestätigter Transport. Schließen Sie das zuerst ab.'], e_bad_file: ['This is not a file saved by Bundlemove.', 'Diese Datei wurde nicht von Bundlemove gespeichert.'], e_offline: ['Bundlemove is no longer running, so nothing is being saved. Leave this page open, start Bundlemove again with "npm start" and repeat the last step.', 'Bundlemove läuft nicht mehr, es wird nichts gespeichert. Lassen Sie diese Seite offen, starten Sie Bundlemove mit „npm start“ neu und wiederholen Sie den letzten Schritt.'],
  e_generic: ['That didn\'t work. Please try again.', 'Das hat nicht geklappt. Bitte versuchen Sie es noch einmal.'], e_consent: ['Please tick both boxes first.', 'Bitte setzen Sie zuerst beide Häkchen.'], e_incomplete: ['Some answers are still missing.', 'Es fehlen noch Angaben.'], e_hub_unreachable: ['The Bundlemove service can\'t be reached. Nothing was changed.', 'Der Bundlemove-Dienst ist nicht erreichbar. Es wurde nichts geändert.'], e_hub_not_found: ['The Bundlemove service doesn\'t know this request.', 'Der Bundlemove-Dienst kennt diese Anfrage nicht.'], e_bad_hub: ['The address must start with https://', 'Die Adresse muss mit https:// beginnen.'], e_brief_taken: ['One of these loads is already in another bundle.', 'Eine dieser Ladungen ist schon in einem anderen Bündel.'], e_cannot_share: ['These loads don\'t fit into one van on the same days.', 'Diese Ladungen passen nicht am selben Tag in einen Transporter.'], e_already_confirmed: ['This is already confirmed. Please settle it with the mover directly.', 'Das ist schon bestätigt. Bitte klären Sie es direkt mit dem Transporteur.'], e_bad_mover: ['Please enter a company and a town, or a German postal code.', 'Bitte geben Sie eine Firma und einen Ort oder eine deutsche Postleitzahl ein.'], e_bad_email: ['Please check the email address.', 'Bitte prüfen Sie die E-Mail-Adresse.'], e_bad_area: ['Please choose a country and enter a town, or a German postal code.', 'Bitte wählen Sie ein Land und geben Sie einen Ort oder eine deutsche Postleitzahl ein.'], e_bad_quote: ['Please choose a mover and enter a price.', 'Bitte Transporteur wählen und Preis eingeben.'], e_quote_day: ['The day must be one that suits every load.', 'Der Tag muss für alle Ladungen passen.'], e_osm_unreachable: ['OpenStreetMap isn\'t answering. Please try again in a minute.', 'OpenStreetMap antwortet nicht. Bitte versuchen Sie es in einer Minute noch einmal.'], e_wrong_step: ['That is no longer possible at this point.', 'Das geht an dieser Stelle nicht mehr.'], e_no_offer: ['This offer is no longer open.', 'Dieses Angebot ist nicht mehr offen.'], e_slow_down: ['Too many requests. Please wait a minute.', 'Zu viele Anfragen. Bitte warten Sie eine Minute.'], e_not_found: ['This no longer exists.', 'Das gibt es nicht mehr.'],
  country: ['Country', 'Land'],
  town: ['Town or city', 'Stadt oder Gemeinde'],
  fl_us: ['1st floor (street level)', '1. Stock (Straßenebene)'],
  fl_us6: ['Floor 7 or higher', '7. Stock oder höher'],
  no_road: ['No van can drive between these two places. Such a move goes by ship or plane, and Bundlemove does not arrange that.', 'Zwischen diesen beiden Orten kann kein Transporter fahren. Solche Umzüge gehen per Schiff oder Flugzeug, das vermittelt Bundlemove nicht.'],
  miss_no_road: ['Two places a van can drive between', 'Zwei Orte, zwischen denen ein Transporter fahren kann'],

  customs: ['This move crosses a customs border. Household goods can often be brought in without duty, but papers are needed. Ask the customs office of the country you are moving to.', 'Dieser Transport geht über eine Zollgrenze. Umzugsgut ist oft zollfrei, aber es braucht Papiere. Fragen Sie beim Zoll des Landes nach, in das Sie ziehen.'],
  b_customs: ['Customs', 'Zoll'],
  b_customs_y: ['crosses a customs border', 'über eine Zollgrenze'],
  src_places: ['Towns: GeoNames, CC BY 4.0.', 'Orte: GeoNames, CC BY 4.0.'],
  sv_paint: ['Painting', 'Streichen'],
  sv_clean: ['Clean the old flat', 'Alte Wohnung reinigen'],
  sv_kitchen: ['Take down and fit the kitchen', 'Küche ab- und aufbauen'],
  permit_h: ['Ask movers in my name', 'Transporteure in meinem Namen fragen'],
  permit_p: ['I allow Bundlemove and my assistant to ask movers for quotes in my name, for every move I complete here: up to {n} movers per move, others in place of those who decline, and each of them once for a better price. Movers get the town, in Germany with its postal code, the floors, the days, the things, the volume and my email address, so that they can answer. They do not get my name, my street or my phone number.', 'Ich erlaube Bundlemove und meinem Assistenten, in meinem Namen Angebote einzuholen, für jeden Transport, den ich hier fertig ausfülle: bei bis zu {n} Transporteuren je Transport, bei weiteren anstelle derer, die absagen, und bei jedem einmal nach einem besseren Preis. Transporteure bekommen den Ort, in Deutschland mit der Postleitzahl, die Stockwerke, die Tage, die Sachen, das Volumen und meine E-Mail-Adresse, damit sie antworten können. Meinen Namen, meine Straße und meine Telefonnummer bekommen sie nicht.'],
  permit_p2: ['I decide on every offer myself. What a mover says about itself, such as being insured, is the mover’s responsibility, and a real company is taken at its word. Nobody promises me a price, a mover or a good result, and I accept the outcome as it is. I can take this back here at any time.', 'Über jedes Angebot entscheide ich selbst. Für das, was ein Transporteur über sich sagt, etwa dass er versichert ist, ist er selbst verantwortlich, und einer echten Firma wird das geglaubt. Niemand verspricht mir einen Preis, einen Transporteur oder ein gutes Ergebnis, und ich nehme das Ergebnis so an, wie es ausfällt. Ich kann das hier jederzeit zurücknehmen.'],
  permit_on: ['I allow this', 'Ich erlaube das'],
  permit_off: ['Take it back', 'Zurücknehmen'],
  permit_is: ['Allowed since {day}', 'Erlaubt seit {day}'],
  chk_ok: ['Checked', 'Geprüft'],
  chk_unclear: ['Not fully confirmed', 'Nicht ganz belegt'],
  chk_warning: ['Warning', 'Warnung'],
  chk_none: ['Not checked yet', 'Noch nicht geprüft'],
  chk_note: ['This is what public pages said that day. A mover can still be dishonest or break a promise.', 'Das stand an dem Tag auf öffentlichen Seiten. Ein Transporteur kann trotzdem unehrlich sein oder eine Zusage brechen.'],
  chk_on: ['Looked up on {day}', 'Nachgesehen am {day}'],
  chk_company: ['Real company', 'Echte Firma'],
  chk_licence: ['Licence', 'Genehmigung'],
  chk_insurance: ['Insures the load', 'Versichert die Ladung'],
  v_yes: ['yes', 'ja'],
  v_no: ['no', 'nein'],
  v_not_found: ['not found', 'nicht gefunden'],
  f_broker: ['passes requests on and does not drive itself', 'gibt Anfragen nur weiter und fährt nicht selbst'],
  f_no_company: ['no company name or address', 'kein Firmenname oder keine Adresse'],
  f_closed: ['closed', 'geschlossen'],
  f_deposit: ['wants money before the drive', 'will Geld vor der Fahrt'],
  f_name_differs: ['name and register do not match', 'Name und Register passen nicht zusammen'],
  f_bad_reports: ['several serious complaints', 'mehrere schwere Beschwerden'],
  stars: ['{s} of 5 stars, {n} reviews ({x})', '{s} von 5 Sternen, {n} Bewertungen ({x})'],
  also: ['Also offers: {x}', 'Bietet auch: {x}'],



























  talked: ['asked for a better price', 'nach besserem Preis gefragt'],
  words_h: ['A message from a mover', 'Eine Nachricht von einem Transporteur'],
  words_p: ['This is a short summary. Bundlemove passes it on and has not checked it. To answer, change your request and send it again. Never pay before the drive.', 'Das ist eine kurze Zusammenfassung. Bundlemove gibt sie nur weiter und hat sie nicht geprüft. Zum Antworten ändern Sie Ihre Anfrage und senden sie neu. Zahlen Sie nie vor der Fahrt.'],












































  stop_h: ['Stop everything', 'Alles stoppen'],
  stop_p: ['One press, and nothing more goes out for you: no requests to movers, no talks about prices, no search for answers and no shared van. Requests at a service are withdrawn, and your permission ends.', 'Ein Klick, und für Sie geht nichts mehr hinaus: keine Anfragen an Transporteure, keine Preisverhandlung, keine Suche nach Antworten und keine gemeinsame Fahrt. Anfragen bei einem Dienst werden zurückgezogen, und Ihre Erlaubnis endet.'],
  stop_do: ['Stop everything now', 'Jetzt alles stoppen'],
  stopped_h: ['Everything is stopped', 'Alles ist gestoppt'],
  stopped_p: ['Since {day}, nothing more goes out for you, and your assistant may not ask movers, negotiate or look for answers.', 'Seit {day} geht für Sie nichts mehr hinaus, und Ihr Assistent darf keine Transporteure anfragen, nicht verhandeln und nicht nach Antworten suchen.'],
  stopped_sent: ['What has already been sent cannot be called back. Movers who have a request: {n}. You find them below under “Your data”. Write to them if you no longer want their answer.', 'Was schon verschickt ist, lässt sich nicht zurückholen. Transporteure mit einer Anfrage: {n}. Sie finden sie unten unter „Ihre Daten“. Schreiben Sie ihnen, wenn Sie keine Antwort mehr möchten.'],
  stopped_none: ['No mover has received a request from your mailbox.', 'Aus Ihrem Postfach hat kein Transporteur eine Anfrage bekommen.'],
  stopped_left: ['Could not be withdrawn yet: {x}. The service did not answer, or the transport is already agreed. The app tries again every hour while it runs.', 'Noch nicht zurückgezogen: {x}. Der Dienst hat nicht geantwortet, oder der Transport ist schon vereinbart. Die App versucht es jede Stunde erneut, solange sie läuft.'],
  stop_again: ['Switch on again', 'Wieder einschalten'],
  stop_again_p: ['Your old permission stays ended. Before anything goes out again, you are asked anew.', 'Ihre alte Erlaubnis bleibt beendet. Bevor wieder etwas hinausgeht, werden Sie neu gefragt.'],
  e_stopped: ['You have stopped everything. Switch it on again on the page Today first.', 'Sie haben alles gestoppt. Schalten Sie es zuerst auf der Seite Heute wieder ein.'],
  ev_all_stopped: ['Everything stopped', 'Alles gestoppt'],
  ev_all_started: ['Switched on again', 'Wieder eingeschaltet'],
  nf_self_sure: ['Take the request back and ask movers yourself? Nothing stays at the service.', 'Anfrage zurückholen und Transporteure selbst fragen? Beim Dienst bleibt nichts.'],
  nf_ask_p: ['Your own assistant can ask movers for a van of your own, from your mailbox.', 'Ihr eigener Assistent kann Transporteure nach einer Fahrt nur für Sie fragen, aus Ihrem Postfach.'],
  send_full: ['Your load fills a van on its own, so you do not need to share. Ask movers directly with your own assistant. Then nothing goes to a service.', 'Ihre Ladung füllt allein einen Transporter, Sie brauchen also niemanden zum Teilen. Fragen Sie Transporteure direkt mit Ihrem eigenen Assistenten. Dann geht nichts an einen Dienst.'],
  goes_own: ['The names you typed for your own things are replaced by “other piece of furniture”. Movers see the size.', 'Die Namen, die Sie für eigene Sachen eingetippt haben, werden durch „weiteres Möbelstück“ ersetzt. Transporteure sehen die Größe.'],
  own_thing: ['other piece of furniture', 'weiteres Möbelstück'],
  ev_mandate_on: ['You allowed asking movers', 'Anfragen bei Transporteuren erlaubt'],
  ev_mandate_off: ['Permission taken back', 'Erlaubnis zurückgenommen'],
  ev_own_checked: ['A mover was looked up', 'Transporteur nachgesehen'],
  ev_own_haggled: ['Asked for a better price', 'Nach besserem Preis gefragt'],

  ev_message_sent: ['Requests sent', 'Anfragen gesendet'],







  e_bad_rating: ['A rating needs stars from 1 to 5, the number of reviews and where it stands.', 'Eine Bewertung braucht 1 bis 5 Sterne, die Anzahl und die Quelle.'],
};
/** The languages of the dashboard, with the locale for dates and numbers. Arabic keeps the digits German forms use. */
export const LANGS = { de: ['Deutsch', 'de-DE'], en: ['English', 'en-GB'], ar: ['العربية', 'ar-u-nu-latn'], es: ['Español', 'es-ES'], fr: ['Français', 'fr-FR'] };
const MORE = { ar, es, fr };
let lang = 'de', region = '';
/** The country the person is in decides how dates and numbers look, where its people read this language: 1/20/2027 in the USA, 20/01/2027 in Britain. */
export const setRegion = (cc) => { region = cc || ''; };
export const getLang = () => lang;
export const setLang = (l) => { lang = LANGS[l] ? l : 'en'; };
export const locale = () => (region ? `${lang}-${region}${lang === 'ar' ? '-u-nu-latn' : ''}` : LANGS[lang][1]);
/** Names from the catalogue: German and English are in the catalogue itself. */
export const itemIn = (i) => MORE[lang]?.ITEMS[i.id] || i[lang] || i.en;
export function t(key, vars = {}) {
  if (!TEXT[key]) return key;
  return (MORE[lang]?.TEXT[key] ?? TEXT[key][lang === 'de' ? 1 : 0]).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}
