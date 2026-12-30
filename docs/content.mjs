// One source for the FAQ and the price table. scripts/build-site.mjs puts them
// into both READMEs and the website, so they can never disagree.
import { cleanMove, estimate } from '../src/move.mjs';
import { areaOfCity } from '../src/geo.mjs';

const ROUTES = [['Berlin', 'Berlin'], ['Berlin', 'Hamburg'], ['Berlin', 'München'], ['Köln', 'Berlin'], ['Berlin', 'Leipzig'], ['Hamburg', 'Frankfurt'], ['Stuttgart', 'München']];
export const VOLUMES = [3, 5, 10];
/** Boxes are 0.1 m³ each, so the volume is exact. */
export const prices = ROUTES.map(([a, b]) => ({ a, b, cells: VOLUMES.map((v) => { const e = estimate(cleanMove({ from: { area: areaOfCity(a) }, to: { area: areaOfCity(b) }, boxes: v * 10 })); return { low: e.low, high: e.high, km: e.km }; }) }));
/** Single pieces, for the guide on shared vans. */
export const PIECES = ['sofa3', 'fridge', 'washer'];
export const pieces = [['Berlin', 'Berlin'], ['Berlin', 'Hamburg'], ['Berlin', 'München']].map(([a, b]) => ({ a, b, cells: PIECES.map((id) => { const e = estimate(cleanMove({ from: { area: areaOfCity(a) }, to: { area: areaOfCity(b) }, items: [{ id, qty: 1 }] })); return { low: e.low, high: e.high }; }) }));
const [town, , far] = prices.map((p) => p.cells);
/** The figures the first question about prices uses, for translations. */
export const FIGURES = { town_low: town[0].low, town_high: town[1].high, far_low: far[0].low, far_high: far[1].high };

export const faq = {
  en: [
    ['What is Beiladung?', 'Beiladung is the German word for sending your furniture as a part load: a van that is already going your way takes your things along, and everyone pays only for a share of the trip. It suits single pieces, student rooms and small flats. The price of sharing is some flexibility about the day.'],
    ['What does Bundlemove do?', 'Bundlemove is a free, open-source moving app for small furniture transports within Germany. You fill in what goes where, and it finds other loads on the same route and days, and splits a mover\'s quote fairly between them.'],
    ['How much does a shared furniture transport in Germany cost?', `As a guide, 3 to 5 m³ of furniture cost about €${town[0].low} to €${town[1].high} within a city and about €${far[0].low} to €${far[1].high} between Berlin and Munich. Volume and distance decide the price. These are estimates from Bundlemove\'s guide prices, not offers; the mover sets the final price.`],
    ['What is the cheapest way to move a few pieces of furniture in Germany?', 'It depends on the distance. For a short trip, renting a van and driving yourself is often cheapest if you have a licence and people to help carry. On longer routes, sharing a van (Beiladung) is often cheaper, because you pay only for the space you use. Always compare two or three quotes.'],
    ['Should I choose Beiladung or a furniture taxi (Möbeltaxi)?', 'A Möbeltaxi drives only for you, usually within one city and at a time you choose. With Beiladung you share the van with others, which mainly pays off on longer routes and when you are flexible about the day. Bundlemove is for the second case.'],
    ['Does Bundlemove see my name and address?', 'No. Your name, phone number, email and addresses are stored encrypted, and only on your computer. Bundlemove receives a random number, the first two or three digits of each postal code, floors, dates and the list of things. You send your address to the mover yourself after you accept an offer.'],
    ['Can I use the app without German?', 'Yes. The app is available in German, English, Arabic, Spanish and French. Requests to movers are written in German. So is the message that gives the mover your address at the end, unless you created the move in English. Expect that the team may only speak German on the day.'],
    ['What happens if no van is found?', 'If there is no offer 14 days before your move, your app tells you. You can then change the dates, keep looking or book a van of your own. If you send the request less than 14 days ahead, you hear the next day. The app has to be open for this, so it also offers a calendar reminder.'],
    ['Do I need a Claude or ChatGPT subscription?', 'No. The app works without AI. If you have a Claude or ChatGPT plan, you can also describe your move inside Claude Code, Claude desktop or Codex, and Bundlemove fills in the form from there. No API key is needed.'],
    ['Can I use it in the ChatGPT or claude.ai website?', 'Not yet. Those websites cannot reach an app on your own computer. Use Claude Code, Claude desktop or Codex, or simply the dashboard.'],
    ['Who is liable if something breaks?', 'The moving company you make the contract with. Bundlemove only introduces you. For removal goods, German law limits the carrier\'s liability to €620 per cubic metre (section 451e of the Commercial Code, HGB). Ask about extra cover for valuable things, and report visible damage no later than the day after delivery.'],
    ['How much can I send?', 'Bundlemove is made for loads of up to about 15 m³, roughly the contents of a small flat. Above that, a van of your own is often the better choice, and the app tells you so.'],
    ['Does it work outside Germany?', 'No. Pick-up and delivery must both be in Germany. Prices, postal codes and the legal notes are German.'],
  ],
  de: [
    ['Was ist eine Beiladung?', 'Bei einer Beiladung nimmt ein Transporter, der ohnehin in Ihre Richtung fährt, Ihre Möbel mit. Alle zahlen nur ihren Anteil an der Fahrt. Das eignet sich für Einzelstücke, WG-Zimmer und kleine Wohnungen. Dafür sollten Sie beim Termin etwas flexibel sein.'],
    ['Was macht Bundlemove?', 'Bundlemove ist eine kostenlose Open-Source-App für kleine Möbeltransporte innerhalb Deutschlands. Sie tragen ein, was wohin soll. Die App findet andere Ladungen mit derselben Strecke und denselben Tagen und teilt das Angebot des Transporteurs fair auf.'],
    ['Was kostet eine Beiladung in Deutschland?', `Als Richtwert kosten 3 bis 5 m³ Möbel innerhalb einer Stadt etwa ${town[0].low} bis ${town[1].high} € und zwischen Berlin und München etwa ${far[0].low} bis ${far[1].high} €. Entscheidend sind Volumen und Strecke. Das sind Schätzungen nach den Richtpreisen von Bundlemove, keine Angebote. Den endgültigen Preis nennt der Transporteur.`],
    ['Wie transportiere ich ein paar Möbel am günstigsten?', 'Das hängt von der Strecke ab. Für kurze Wege ist ein selbst gefahrener Mietwagen oft am günstigsten, wenn Sie einen Führerschein und Hilfe beim Tragen haben. Auf längeren Strecken ist eine Beiladung oft günstiger, weil Sie nur den Platz bezahlen, den Sie brauchen. Vergleichen Sie immer zwei oder drei Angebote.'],
    ['Beiladung oder Möbeltaxi: Was passt besser?', 'Ein Möbeltaxi fährt nur für Sie, meist innerhalb einer Stadt und zum Wunschtermin. Bei einer Beiladung teilen Sie sich den Transporter mit anderen. Das lohnt sich vor allem auf längeren Strecken und wenn Sie beim Termin flexibel sind. Bundlemove ist für den zweiten Fall gedacht.'],
    ['Sieht Bundlemove meinen Namen und meine Adresse?', 'Nein. Name, Telefonnummer, E-Mail und Adressen liegen verschlüsselt und nur auf Ihrem Computer. Bundlemove erhält eine Zufallsnummer, die ersten zwei oder drei Ziffern der Postleitzahlen, Stockwerke, Termine und die Möbelliste. Ihre Adresse schicken Sie dem Transporteur selbst, nachdem Sie ein Angebot angenommen haben.'],
    ['Kann ich die App ohne Deutschkenntnisse nutzen?', 'Ja. Die App gibt es auf Deutsch, Englisch, Arabisch, Spanisch und Französisch. Anfragen an Transporteure werden auf Deutsch geschrieben, ebenso die Nachricht, mit der Sie am Ende Ihre Adresse schicken. Nur wenn Sie den Transport auf Englisch angelegt haben, ist diese Nachricht englisch. Rechnen Sie damit, dass am Umzugstag nur Deutsch gesprochen wird.'],
    ['Was passiert, wenn kein Transporter gefunden wird?', 'Gibt es 14 Tage vor dem Termin noch kein Angebot, informiert Sie Ihre App. Sie können dann den Termin ändern, weiter suchen oder einen eigenen Transporter buchen. Schicken Sie die Anfrage weniger als 14 Tage vorher ab, erfahren Sie es am nächsten Tag. Dafür muss die App offen sein. Deshalb bietet sie auch eine Kalendererinnerung an.'],
    ['Brauche ich ein Abo von Claude oder ChatGPT?', 'Nein. Die App funktioniert ohne KI. Mit einem Claude- oder ChatGPT-Tarif können Sie Ihren Transport auch in Claude Code, Claude Desktop oder Codex beschreiben, und Bundlemove füllt daraus das Formular aus. Ein API-Schlüssel ist nicht nötig.'],
    ['Geht das auch auf der Website von ChatGPT oder claude.ai?', 'Noch nicht. Diese Websites erreichen keine App auf Ihrem eigenen Computer. Nutzen Sie Claude Code, Claude Desktop oder Codex oder einfach das Dashboard.'],
    ['Wer haftet, wenn etwas kaputtgeht?', 'Das Transportunternehmen, mit dem Sie den Vertrag schließen. Bundlemove vermittelt nur. Bei Umzugsgut ist die Haftung gesetzlich auf 620 € je Kubikmeter begrenzt (§ 451e HGB). Fragen Sie bei wertvollen Stücken nach zusätzlichem Schutz und melden Sie sichtbare Schäden spätestens am Tag nach der Lieferung.'],
    ['Wie viel kann ich mitgeben?', 'Bundlemove ist für Ladungen bis etwa 15 m³ gedacht, also ungefähr den Inhalt einer kleinen Wohnung. Darüber ist ein eigener Transporter oft die bessere Wahl. Die App weist Sie darauf hin.'],
    ['Funktioniert das auch außerhalb Deutschlands?', 'Nein. Abholung und Lieferung müssen in Deutschland liegen. Preise, Postleitzahlen und rechtliche Hinweise gelten für Deutschland.'],
  ],
};
