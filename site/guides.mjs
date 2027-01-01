// The guides on the website, German and English. Rules: see docs/website.md.
// Every figure has a source at the end of its guide, or comes from the app itself ({{prices}}, {{volumes}}).
export const CHECKED = '2026-12-31';
const S = {
  mmd: ['Mon Meilleur Déménageur: déménagement groupé petit volume (France)', 'https://monmeilleurdemenageur.fr/blog/demenagement-groupe-petit-volume'],
  sireloes: ['Sirelo: mudanzas compartidas (Spain)', 'https://sirelo.es/consejos-mudanza/mudanzas-compartidas/'],
  sirelode: ['Sirelo: Beiladung beim Umzug (Germany)', 'https://sirelo.de/umzug/beiladung-umzug/'],
  mybuilder: ['MyBuilder: man with a van costs (United Kingdom)', 'https://www.mybuilder.com/moving-services/price-guides/man-with-a-van-costs'],
  homerem: ['The Home Removals Company: part loads (United Kingdom)', 'https://www.thehomeremovalscompany.co.uk/long-distance-moves-special-offers.html'],
  onebed: ['moveBuddha: Ship a one-bedroom cross-country (USA)', 'https://www.movebuddha.com/blog/ship-one-bedroom-cross-country/'],
  bgb568: ['§ 568 BGB (Form der Kündigung)', 'https://www.gesetze-im-internet.de/bgb/__568.html'],
  bgb126: ['§ 126 BGB (Schriftform)', 'https://www.gesetze-im-internet.de/bgb/__126.html'],
  bnetza: ['Bundesnetzagentur, Stromvertrag beim Umzug', 'https://www.bundesnetzagentur.de/DE/Vportal/Energie/KuendigungLieferantenwechsel/Lieferantenwechsel/start.html'],
  bgb616: ['BGB § 616 (gesetze-im-internet.de)', 'https://www.gesetze-im-internet.de/bgb/__616.html'],
  frei: ['Immowelt: Sonderurlaub beim Umzug', 'https://www.immowelt.de/ratgeber/umziehen/umzug-sonderurlaub'],
  bar: ['BAR Code of Practice (United Kingdom)', 'https://www.tradingstandards.uk/media/3178663/bar-code-of-practice-2023.pdf'],
  buddha: ['moveBuddha: Share a moving truck (USA)', 'https://www.movebuddha.com/blog/share-moving-truck/'],
  cfr375: ['49 CFR 375, Appendix A: Your rights when you move (USA)', 'https://www.law.cornell.edu/cfr/text/49/part-375/appendix-A'],
  muval: ['Muval: Backloading from Canberra (Australia)', 'https://www.muval.com.au/backloading/canberra'],
  transcor: ['Transcorp: What is backloading? (Australia)', 'https://www.transcorpremovalsandstorage.com.au/what-is-backloading/'],
  nsw: ['NSW Government: Choosing a removalist (Australia)', 'https://www.nsw.gov.au/legal-and-justice/consumer-rights-and-protection/be-a-smart-consumer/choosing-a-removalist'],
  inc: ['Institut national de la consommation: déménagement (France)', 'https://www.inc-conso.fr/node/10006'],
  justice: ['Justice.fr: déménageur professionnel (France)', 'https://www.justice.fr/fiche/demenagement-faire-appel-demenageur-professionnel'],
  trallero: ['Trallero: mudanzas compartidas o grupajes (Spain)', 'https://trallero.com/mudanzas-compartidas-o-grupajes-que-son-y-cuando-interesan/'],
  andalucia: ['Consumo Responde, Junta de Andalucía: mudanzas (Spain)', 'https://www.consumoresponde.es/art%C3%ADculos/informacion_sobre_la_contratacion_de_servicios_de_mudanzas'],
  hausjournal: ['Hausjournal: Möbeltransport Kosten (Germany)', 'https://www.hausjournal.net/moebeltransport-kosten'],
  vzumzug: ['Verbraucherzentrale: Umzugsunternehmen (Germany)', 'https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/umzugsunternehmen-so-fallen-sie-nicht-auf-umzugsabzocker-rein-10470'],
  zollde: ['Zoll: Transferring residence to Germany', 'https://www.zoll.de/EN/Private-individuals/Staying-in-Germany/Transferring-residence/transferring-residence_node.html'],
  douanefr: ['Douane: moving your main residence to France', 'https://www.douane.gouv.fr/en/demarche/you-want-know-applicable-deductibles-when-transferring-your-main-residence-france'],
  bmfat: ['Bundesministerium für Finanzen: Übersiedlung aus EU-Staat (Austria)', 'https://www.bmf.gv.at/themen/zoll/uebersiedlung-fahrzeugeigenimport/uebersiedlung-aus-eu-staat.html'],
  torgb: ['GOV.UK: Transfer of residence to Great Britain', 'https://www.gov.uk/guidance/transfer-of-residence-to-great-britain'],
  bazg: ['BAZG: Relocation, import to Switzerland', 'https://www.bazg.admin.ch/en/relocation-import-switzerland-procedure'],
  bazg44: ['BAZG: Formular 18.44 (Switzerland)', 'https://www.bazg.admin.ch/dam/en/sd-web/lokVGdOnQG-l/18_44_uebersiedlungsgut_d.pdf'],
  cbp: ['CBP: Duty-free household items (USA)', 'https://www.cbp.gov/travel/us-citizens/know-before-you-go/shopping-abroad-duty-free-gifts-household-items'],
  cfr148: ['19 CFR 148.52: Household effects (USA)', 'https://www.govinfo.gov/content/pkg/CFR-2024-title19-vol2/xml/CFR-2024-title19-vol2-sec148-52.xml'],
  cbsa: ['CBSA: Settling in Canada', 'https://www.cbsa-asfc.gc.ca/travel-voyage/mrc-drc-eng.html'],
  douanetn: ['Douane tunisienne: retour définitif', 'https://www.douane.gov.tn/retour-definitif/'],
  hgb451e: ['§ 451e HGB (Haftungshöchstbetrag)', 'https://www.gesetze-im-internet.de/hgb/__451e.html'],
  hgb451f: ['§ 451f HGB (Schadensanzeige)', 'https://www.gesetze-im-internet.de/hgb/__451f.html'],
  hgb451g: ['§ 451g HGB (Unterrichtung von Verbrauchern)', 'https://www.gesetze-im-internet.de/hgb/__451g.html'],
  hgb451d: ['§ 451d HGB (Haftungsausschluss)', 'https://www.gesetze-im-internet.de/hgb/__451d.html'],
  hgb438: ['§ 438 HGB (Form der Schadensanzeige)', 'https://www.gesetze-im-internet.de/hgb/__438.html'],
  bmg17: ['§ 17 BMG (Anmeldung)', 'https://www.gesetze-im-internet.de/bmg/__17.html'],
  bmg19: ['§ 19 BMG (Bestätigung des Wohnungsgebers)', 'https://www.gesetze-im-internet.de/bmg/__19.html'],
  bgb573c: ['§ 573c BGB (Kündigungsfristen)', 'https://www.gesetze-im-internet.de/bgb/__573c.html'],
  tkg60: ['§ 60 TKG (Internetvertrag beim Umzug)', 'https://www.gesetze-im-internet.de/tkg_2021/__60.html'],
  estg35a: ['§ 35a EStG (haushaltsnahe Dienstleistungen)', 'https://www.gesetze-im-internet.de/estg/__35a.html'],
  stvo22: ['§ 22 StVO (Ladung sichern)', 'https://www.gesetze-im-internet.de/stvo_2013/__22.html'],
  fev6: ['§ 6 FeV (Führerscheinklassen)', 'https://www.gesetze-im-internet.de/fev_2010/__6.html'],
  post: ['Deutsche Post, Nachsendeservice', 'https://www.deutschepost.de/de/n/nachsendeservice.html'],
  spark: ['Sparkasse, Umzugskosten', 'https://www.sparkasse.de/pk/ratgeber/wohnen/zu-hause/umzugskosten.html'],
  is24: ['ImmoScout24, Kosten Umzugsunternehmen', 'https://www.immobilienscout24.de/umzug/umzugskosten.html'],
  umz: ['umziehen.de, Umzug per Beiladung', 'https://umziehen.de/umzug-transport/umzug-per-beiladung-wann-lohnt-sich-der-sammeltransport-12019'],
  umzk: ['umziehen.de, Umzugskosten berechnen', 'https://umziehen.de/suche-planung/umzugskosten-ermitteln-12039'],
  umzw: ['umziehen.de, Waschmaschine transportieren', 'https://umziehen.de/umzug-transport/waschmaschine-transportieren-so-gehts-sicher-in-die-neue-wohnung-12213'],
  lieb: ['Liebherr, Kühlschrank transportieren', 'https://www.liebherr.com/de-de/gefrier-kuehlschraenke/ratgeber-kuehlschrank-transportieren-2451743'],
  aeg: ['AEG, Kühlschrank transportieren', 'https://support.aeg.de/support-articles/article/wie-kann-ich-meinen-kuhlschrank-transportieren'],
  bmg21: ['§ 21 BMG (Mehrere Wohnungen)', 'https://www.gesetze-im-internet.de/bmg/__21.html'],
  bmg23: ['§ 23 BMG (Meldeschein und Unterlagen)', 'https://www.gesetze-im-internet.de/bmg/__23.html'],
  rbstv: ['§ 8 RBeitrStV (Rundfunkbeitrag, Anzeigepflicht)', 'https://www.gesetze-bayern.de/Content/Document/RBeitrStV-8'],
  stromgvv: ['§ 2 StromGVV (Strom ohne Vertrag)', 'https://www.gesetze-im-internet.de/stromgvv/__2.html'],
  gasgvv: ['§ 2 GasGVV (Gas ohne Vertrag)', 'https://www.gesetze-im-internet.de/gasgvv/__2.html'],
  beanm: ['Service-Portal Berlin, Anmeldung einer Wohnung', 'https://service.berlin.de/dienstleistung/120686/'],
  bmg23a: ['§ 23a BMG (Elektronische Anmeldung)', 'https://www.gesetze-im-internet.de/bmg/__23a.html'],
  bmg54: ['§ 54 BMG (Bußgeld)', 'https://www.gesetze-im-internet.de/bmg/__54.html'],
  fzv15: ['§ 15 FZV (Adresse beim Auto ändern)', 'https://www.gesetze-im-internet.de/fzv_2023/__15.html'],
  pausw27: ['§ 27 PAuswG (Personalausweis)', 'https://www.gesetze-im-internet.de/pauswg/__27.html'],
  rund: ['Beitragsservice, Rundfunkbeitrag', 'https://www.rundfunkbeitrag.de/'],
  fabw: ['Finanzämter Baden-Württemberg, Adressänderung', 'https://finanzamt-bw.fv-bwl.de/,Lde/Startseite/Service/Ich+bin+umgezogen_+Muss+ich+dem+Finanzamt+meine+Adressaenderung+mitteilen_'],
  otto: ['OTTO, Waschmaschine transportieren', 'https://www.otto.de/updated/ratgeber/waschmaschine-sicher-transportieren-so-gehts-749/'],
  beko: ['Beko, Waschmaschine beim Umzug', 'https://www.beko.com/de-de/service/Waschmaschine--Verwendung--Artikel/Wie-transportiere-ich-die-Waschmaschine-beim-Umzug'],
  ftip: ['Finanztip, Umzugskostenpauschale', 'https://www.finanztip.de/umzugskosten/'],
  mfz: ['Die Möbel-Mitfahr-Zentrale, Preise', 'https://www.die-moebel-mitfahr-zentrale.de/'],
  mtb: ['Möbeltaxi Berlin', 'https://www.moebeltaxi-berlin.de/'], mth: ['Möbeltaxi Hamburg', 'https://www.moebeltaxi-hamburg.de/'],
  be: ['Service-Portal Berlin, Haltverbot für Umzüge', 'https://service.berlin.de/dienstleistung/325649/'],
  hh: ['Stadt Hamburg, Halteverbotszone beantragen', 'https://www.hamburg.de/service/info/11263054/n0/'],
  k: ['Stadt Köln, Umzug oder Anlieferung', 'https://www.stadt-koeln.de/service/produkt/umzug-oder-anlieferung-durchfuehren'],
  le: ['Stadt Leipzig, Haltverbot bei Umzug', 'https://www.leipzig.de/service-portal/dienstleistung/antrag-fuer-eine-haltverbotszone-bei-umzug-598ad33d5cc1a'],
  st: ['Stadt Stuttgart, Halteverbotszone für Umzug', 'https://www.stuttgart.de/organigramm/leistungen/parkplatzabsperrung-oder-halteverbotszone-fuer-umzug-beantragen'],
  ki: ['Stadt Kiel, Halteverbotszone', 'https://www.kiel.de/de/politik_verwaltung/service/_leistung.php?id=296543894'],
  c24: ['CHECK24, Umzugsunternehmen', 'https://umzug.check24.de/umzug/umzugsunternehmen'],
  c24agb: ['CHECK24 Profis, Geschäftsbedingungen', 'https://consumer.profis.check24.de/portal/cs/agb'],
  is24v: ['ImmoScout24, Umzugsunternehmen vergleichen', 'https://www.immobilienscout24.de/umzug/umzugsunternehmen/vergleichen.html'],
  mov: ['Movinga, Geschäftsbedingungen', 'https://movinga.com/de/de/terms-and-conditions/'],
  uzde: ['umzuege.de, Häufige Fragen', 'https://www.umzuege.de/de/faq/'],
  uznutz: ['umzuege.de, Nutzungsbedingungen', 'https://www.umzuege.de/de/nutzungsbedingungen/'],
  uorg: ['umzug.org', 'https://umzug.org/'],
  amoe: ['AMÖ, Schlichtungsstelle Umzug', 'https://www.amoe.de/umziehen/schlichtungsstelle-umzug/'],
  u365: ['Umzug-365, Datenschutz', 'https://www.umzug-365.de/privacy'],
  upv: ['umzugspreisvergleich.de, Häufige Fragen', 'https://www.umzugspreisvergleich.de/faq/'],
  upvimp: ['umzugspreisvergleich.de, Impressum', 'https://www.umzugspreisvergleich.de/impressum/'],
  uport: ['Umzugsportal.de, Datenschutz', 'https://www.umzugsportal.de/impressum-datenschutz/'],
  upstart: ['Umzugsportal.de, Startseite', 'https://www.umzugsportal.de/'],
  is24imp: ['ImmoScout24, Impressum', 'https://www.immobilienscout24.de/impressum.html'],
  movimp: ['Movinga, Impressum', 'https://movinga.com/de/de/imprint/'],
  uzimp: ['umzuege.de, Impressum', 'https://www.umzuege.de/de/impressum/'],
  uorgpriv: ['umzug.org, Datenschutz', 'https://umzug.org/index.php/privacy-policy/'],
  u365ang: ['Umzug-365, Umzugsangebote (Germany)', 'https://www.umzug-365.de/umzugskosten/umzugsangebote/'],
  u365mini: ['Umzug-365, Kleiner Umzug Kosten', 'https://www.umzug-365.de/umzugsunternehmen/mini-umzug/'],
  movehaus: ['Movehaus, Kleinumzug', 'https://movehaus.de/kleinumzug/'],
  umzugb: ['Umzug-Berlin.de, Mini-Umzug', 'https://www.umzug-berlin.de/leistungen/miniumzug/'],
  u365home: ['Umzug-365, Startseite', 'https://www.umzug-365.de/'],
  bmfuk: ['BMF-Schreiben vom 28. Dezember 2023 zu Umzugskosten (Lohnsteuer-Handbuch 2026)', 'https://esth.bundesfinanzministerium.de/lsth/2026/B-Anhaenge/Anhang-29/IV/inhalt.html'],
  lsth99: ['Lohnsteuer-Handbuch 2026, Umzugskosten (H 9.9)', 'https://lsth.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/II-Einkommen-2-24b/4-Ueberschuss-d-Einnahmen-ueber-die-Werbungsk-8-9a/Paragraf-9/h-9-9.html'],
  fanrw: ['Finanzamt NRW, Umzugskosten', 'https://www.finanzamt.nrw.de/steuerinfos/privatpersonen/arbeitnehmende/werbungskosten/umzugskosten'],
  bukg6: ['§ 6 BUKG (Beförderung des Umzugsguts)', 'https://www.gesetze-im-internet.de/bukg_1990/__6.html'],
  bukg7: ['§ 7 BUKG (Reisekosten)', 'https://www.gesetze-im-internet.de/bukg_1990/__7.html'],
  bukg8: ['§ 8 BUKG (Mietentschädigung)', 'https://www.gesetze-im-internet.de/bukg_1990/__8.html'],
  bukg9: ['§ 9 BUKG (Maklergebühren)', 'https://www.gesetze-im-internet.de/bukg_1990/__9.html'],
  bukg10: ['§ 10 BUKG (Pauschvergütung)', 'https://www.gesetze-im-internet.de/bukg_1990/__10.html'],
  estg9a: ['§ 9a EStG (Arbeitnehmer-Pauschbetrag)', 'https://www.gesetze-im-internet.de/estg/__9a.html'],
  estg3: ['§ 3 EStG (Erstattung durch den Arbeitgeber, Nr. 16)', 'https://www.gesetze-im-internet.de/estg/__3.html'],
  bva: ['Bundesverwaltungsamt, Umzugsratgeber ab 1. Mai 2026', 'https://www.bva.bund.de/SharedDocs/Downloads/DE/Bundesbedienstete/Mobilitaet-Reisen/RV_RK_TG_UK/Informationen_Umzugskosten/Umzugsratgeber_ab_01_05_2026.pdf?__blob=publicationFile&v=3'],
  bfhaz: ['Bundesfinanzhof, Pressemitteilung zu VI R 3/23', 'https://www.bundesfinanzhof.de/de/presse/pressemeldungen/detail/kein-werbungskostenabzug-bei-umzug-des-steuerpflichtigen-wegen-einrichtung-eines-arbeitszimmers'],
  fgmv: ['Finanzgericht Mecklenburg-Vorpommern, 3 K 75/18', 'https://www.iww.de/ssp/quellenmaterial/id/216814'],
  haufe: ['Haufe, Umzugskostenpauschale nach BUKG', 'https://www.haufe.de/steuern/finanzverwaltung/umzugskostenpauschale-nach-bukg-steigt-an_164_395666.html'],
  kpankow: ['Umzugsfirma in Berlin-Pankow, Klaviertransport', 'https://umzugsunternehmen-berlin-pankow.de/klaviertransport-pankow'],
  kberlin: ['klaviertransport-in-berlin.de, Preise', 'https://klaviertransport-in-berlin.de/preise/'],
  kumzb: ['umzug-berlin.de, Klaviertransport Kosten', 'https://www.umzug-berlin.de/blog/klaviertransport-kosten/'],
  kmeister: ['meister-job.de, Klavier transportieren', 'https://meister-job.de/was-kostet-klavier-transportieren/'],
  krothe: ['Rothe Piano, Preisliste', 'https://www.rothe-piano.com/index.php/preisliste-klaviertransport-fluegeltransport'],
  khaus: ['Hausjournal, Klaviertransport Kosten', 'https://www.hausjournal.net/klaviertransport-kosten'],
  kbonedo: ['bonedo, Klavier und Flügel transportieren', 'https://www.bonedo.de/artikel/klavier-und-fluegel-transportieren-worauf-muss-man-achten/'],
  kgallery: ['The Piano Gallery: moving house with a piano (United Kingdom)', 'https://www.thepianogallery.co.uk/blogs/news/moving-house-with-a-piano'],
  khire: ['HireAHelper: cost to move a piano (USA)', 'https://www.hireahelper.com/advice/cost-to-move-a-piano/'],
  kposte: ['La Poste: déménager un piano (France)', 'https://www.laposte.fr/demenager/piano-demenagement'],
  kpta: ["Pianoforte Tuners' Association: piano moving (United Kingdom)", 'https://pianotuner.org.uk/piano-moving/'],
  ksteinuk: ['Steinway: caring for your Steinway', 'https://steinway.co.uk/services/caring-for-your-steinway/'],
  kb1: ['Yamaha b1, specifications', 'https://europe.yamaha.com/en/musical-instruments/pianos/products/upright-pianos/b-series-2026/specs.html'],
  ku1: ['Yamaha U1, specifications', 'https://ca.yamaha.com/en/musical-instruments/pianos/products/upright-pianos/u-series/specs.html'],
  kyus: ['Yamaha YUS5, specifications', 'https://ca.yamaha.com/en/musical-instruments/pianos/products/upright-pianos/yus-series/specs.html'],
  kgb1: ['Yamaha GB1K, specifications', 'https://europe.yamaha.com/en/musical-instruments/pianos/products/grand-pianos/gb1k/specs.html'],
  kd274: ['Steinway D-274', 'https://eu.steinway.com/en/pianos/grand-pianos/d-274'],
  kswiss: ['Klaviertransportprofis, Fragen (Schweiz)', 'https://www.klaviertransportprofis.ch/faq/'],
  kbdk: ['Bundesverband Klavier, Stimmung', 'https://www.bdk-piano.de/index.php?id=37'],
  kbdkluft: ['Bundesverband Klavier, Raumklima', 'https://www.bdk-piano.de/index.php?id=39'],
  kpetrof: ['Petrof: how often should a piano be tuned', 'https://www.petrof.com/news-how-often-should-a-piano-be-tuned'],
};
const src = (...k) => k.map((x) => S[x]);

export const guides = [
{ id: 'teilen', world: true, sources: src('bar', 'cfr375', 'buddha', 'nsw', 'muval', 'transcor', 'justice', 'inc', 'andalucia', 'trallero', 'vzumzug', 'hausjournal', 'mmd', 'sireloes'),
  de: { slug: 'transporter-teilen', title: 'Transporter teilen: So heißt es in anderen Ländern', short: 'Transporter teilen weltweit', desc: 'Wie ein geteilter Möbeltransport in Deutschland, Großbritannien, den USA, Australien, Frankreich und Spanien heißt und wer zahlt, wenn etwas kaputtgeht.',
    answer: 'Bei einem geteilten Möbeltransport fahren die Sachen mehrerer Kunden in einem Wagen. In Deutschland fragen Sie nach einer Beiladung, in Großbritannien nach part load, in den USA nach consolidated load, in Australien nach backloading, in Frankreich nach groupage und in Spanien nach mudanza compartida.',
    faq: [['Was ist der Unterschied zwischen part load und backload?', 'Part load heißt, dass Ihre Sachen nur einen Teil des Wagens füllen. Backload heißt, dass Sie den freien Platz auf einer Fahrt nutzen, die jemand anderes schon gebucht hat. Für Sie ist das Ergebnis dasselbe: Sie teilen sich den Wagen.'], ['Kann ich einen festen Tag verlangen?', 'Bei einem geteilten Wagen meist nicht. Lassen Sie sich den Zeitraum für Abholung und Lieferung in den Vertrag schreiben.'], ['Lohnt sich das auch für ein einzelnes Möbelstück?', 'Ja, vor allem auf langen Strecken. In einem Beispiel aus Deutschland kosteten zwei Kommoden auf 220 km als Beiladung 141,36 Euro. Ein Kurier, der sie innerhalb von zwei Stunden abholt, kostete 465,71 Euro. Die Preise sind von 2023.']],
    body: `## Was ist ein geteilter Möbeltransport?

Bei einem geteilten Möbeltransport teilen sich mehrere Kunden einen Wagen. Sie zahlen für den Platz, den Sie brauchen, und nicht für die ganze Fahrt. Dafür nennen Sie der Firma mehrere mögliche Tage. In Deutschland heißt das Beiladung.

## Was ist Backloading?

Backloading heißt, dass Ihre Möbel im freien Platz eines Lastwagens mitfahren, der für die Strecke schon gebucht ist. Das Wort ist in Australien üblich. Ab Canberra kostet Backloading nach Angaben von Muval im Durchschnitt 147,24 australische Dollar je m³.

## Wie heißt es in welchem Land?

| Land | Danach fragen | Was Sie beim Termin erwartet |
| --- | --- | --- |
| Deutschland | Beiladung | Etwas Spielraum, oft klappt es in wenigen Tagen |
| Großbritannien | Part load, groupage | Mitglieder des Verbands BAR sollen klare Angaben zum Zeitraum machen |
| USA | Consolidated load | Ein Zeitraum für die Lieferung statt eines festen Tages |
| Australien | Backloading | Ein Zeitfenster für die Abholung |
| Frankreich | Groupage, déménagement groupé | Günstiger, wenn Sie beim Termin flexibel sind |
| Spanien | Mudanza compartida, grupaje | Der Termin richtet sich nach den anderen Ladungen |

## Wann lohnt es sich?

- **Wenige Sachen.** Sirelo nennt für Spanien etwa 3 bis 15 m³ als passende Größe für einen geteilten Umzug.
- **Eine lange Strecke.** Nach einem französischen Umzugsportal macht erst die Entfernung das Teilen lohnend.
- **Flexible Termine.** Je mehr Tage Sie anbieten, desto leichter passen Ihre Sachen in eine geplante Fahrt.

Wie viel Sie sparen, hängt von der Strecke ab. Das französische Portal nennt 25 bis 40 % weniger als für einen eigenen Wagen, Sirelo in Spanien 30 bis 50 %. Alle Wege im Vergleich: [Möbel günstig transportieren](guide:guenstig).

## Wie läuft es ab?

1. **Liste machen.** Schreiben Sie alle Möbel und die Zahl der Kartons auf. Das Volumen zeigt der [Rechner](page:calc).
2. **Angebote holen.** Fragen Sie zwei oder drei Firmen und nennen Sie beide Orte, die Stockwerke und mehrere mögliche Tage.
3. **Zeitraum festhalten.** Abholung und Lieferung gehören mit dem frühesten und dem spätesten Tag in den Vertrag.
4. **Alles beschriften.** Im Wagen stehen auch die Sachen anderer Leute.
5. **Bei der Lieferung prüfen.** Schreiben Sie Schäden auf den Lieferschein, bevor Sie unterschreiben.

## Was kostet es?

Diese Beispiele haben die genannten Seiten veröffentlicht. Es sind Einzelfälle und Durchschnitte, keine Angebote.

| Land | Beispiel | Preis |
| --- | --- | --- |
| Deutschland | Zwei Kommoden, 220 km, Stand 2023 | 141,36 € |
| Australien | Durchschnitt ab Canberra, je m³ | 147,24 australische Dollar |
| USA | Ein Einzelfall von 2022, Brooklyn nach Miami | 2.181,60 US-Dollar |

Eine grobe Schätzung für Ihre Strecke gibt der [Umzugsrechner](page:calc).

## Wer zahlt, wenn etwas kaputtgeht?

| Land | Was gilt | Frist |
| --- | --- | --- |
| Deutschland | Bei Umzugsgut höchstens 620 € je m³ | Sichtbare Schäden bis zum Tag danach, verdeckte bis 14 Tage |
| USA, zwischen Bundesstaaten | Voller Ersatz, außer Sie verzichten schriftlich. Dann 60 Cent je Pfund und Gegenstand | 9 Monate |
| Frankreich | Bis zur Grenze im Vertrag | Einschreiben innerhalb von 10 Kalendertagen, 3 Monate, wenn die Firma Sie nicht über die Frist informiert hat |
| Spanien | Gesetzliche Höchstgrenze je m³ | Sichtbare Schäden sofort, verdeckte in 7 Tagen ohne Sonn- und Feiertage. Das gilt nur, wenn die Firma Sie schriftlich darüber informiert hat |
| Großbritannien | Mitglieder des Verbands BAR müssen eine Versicherung anbieten oder nach Ihrer Wertangabe haften | Steht im Vertrag |
| Australien | Die Firma muss Ihre Sachen nicht versichern | Fragen Sie vorher |

## Was sollten Sie vorher fragen?

- Von welchem bis zu welchem Tag kann geladen und geliefert werden?
- Sind Tragen, Abbau und Aufbau im Preis enthalten?
- Bis zu welchem Betrag haftet die Firma, und was kostet mehr Schutz?
- Werden die Sachen unterwegs umgeladen oder gelagert?
- Geht die Fahrt über eine Grenze? Dann lesen Sie [Zoll beim Umzug](guide:zoll).
` },
  en: { slug: 'shared-moving-van', title: 'Part load, backloading, shared van: prices and rules', short: 'Sharing a moving van', desc: 'What a shared furniture transport is called in the UK, USA, Australia, France, Spain and Germany, what it costs and who pays if something breaks.',
    answer: 'In a shared furniture transport, the things of several customers travel in one van. Ask for a part load in the UK, a consolidated load in the USA, backloading in Australia, groupage in France, mudanza compartida in Spain and Beiladung in Germany.',
    faq: [['What is the difference between a part load and a backload?', 'Part load means your things fill only part of the van. Backload means you use the free space on a trip somebody else has already booked. For you the result is the same: you share the van.'], ['Can I insist on a fixed day?', 'With a shared van, usually not. Have the period for pick-up and delivery written into the contract.'], ['Is it worth it for a single piece of furniture?', 'Yes, above all on long routes. In one example from Germany, two chests of drawers over 220 km cost €141.36 as a shared load. A courier who collects within two hours cost €465.71. The prices are from 2023.']],
    body: `## What is a part load?

A part load is a small move that shares the van with the things of other customers. You pay for the space you use, not for the whole trip. In return, you give the company several possible days. Part load removals, backloading, consolidated moves and groupage all work this way.

## What is backloading?

Backloading means that your furniture travels in the free space of a truck that is already booked for the route. The word is common in Australia. From Canberra, backloading costs 147.24 Australian dollars per m³ on average, according to Muval.

## What is it called in each country?

| Country | Ask for | What to expect about the date |
| --- | --- | --- |
| United Kingdom | Part load, groupage | Members of the trade body BAR should give you clear information on timing |
| USA | Consolidated load | A period for delivery instead of a fixed day |
| Australia | Backloading | A window for pick-up |
| France | Groupage, déménagement groupé | Cheaper if you are flexible about the date |
| Spain | Mudanza compartida, grupaje | The date depends on the other loads |
| Germany | Beiladung | Some flexibility, often it works within a few days |

## When is it worth it?

- **Few things.** Sirelo names about 3 to 15 m³ as a good size for a shared move in Spain.
- **A long way.** A French moving portal says the distance is what makes sharing pay off.
- **Flexible dates.** The more days you offer, the easier your things fit into a planned trip.

How much you save depends on the route. The French portal says 25 to 40% less than a truck of your own, Sirelo in Spain says 30 to 50%. All ways are compared in [the cheapest way to move furniture](guide:guenstig).

## How does it work?

1. **Make a list.** Write down all the furniture and the number of boxes. The [calculator](page:calc) shows the volume.
2. **Get quotes.** Ask two or three companies and give them both towns, the floors and several possible days.
3. **Fix the period.** The contract should name the earliest and the latest day for pick-up and delivery.
4. **Label everything.** Other people's things are in the van too.
5. **Check on delivery.** Write any damage on the delivery note before you sign.

## What does it cost?

These examples were published by the pages named below. They are single cases and averages, not offers.

| Country | Example | Price |
| --- | --- | --- |
| Germany | Two chests of drawers, 220 km, in 2023 | €141.36 |
| Australia | Average from Canberra, per m³ | 147.24 Australian dollars |
| USA | One customer in 2022, Brooklyn to Miami | 2,181.60 US dollars |

For a rough estimate for your route, use the [moving calculator](page:calc).

## Who pays if something breaks?

| Country | What applies | Time limit |
| --- | --- | --- |
| Germany | For a household move, at most €620 per m³ | Visible damage by the next day, hidden damage within 14 days |
| USA, between states | Full value, unless you waive it in writing. Then 60 cents per pound and article | 9 months |
| France | Up to the limit in the contract | Registered letter within 10 calendar days, or 3 months if the company didn't tell you about the deadline |
| Spain | A legal maximum per m³ | Visible damage at once, hidden damage within 7 days without Sundays and holidays. This only applies if the company told you in writing |
| United Kingdom | Members of the trade body BAR must offer insurance or accept liability based on the value you declare | See the contract |
| Australia | The company does not have to insure your things | Ask before you book |

## What should you ask first?

- Between which days can you load and deliver?
- Are carrying, taking apart and putting together included?
- Up to what amount are you liable, and what does more cover cost?
- Will my things be moved to another van or stored on the way?
- Does the trip cross a border? Then read [customs when you move abroad](guide:zoll).
` } },
{ id: 'guenstig', world: true, sources: src('mybuilder', 'homerem', 'onebed', 'cfr375', 'muval', 'mmd', 'sireloes', 'sirelode'),
  de: { slug: 'moebel-guenstig-transportieren', title: 'Einzelne Möbel günstig transportieren: der Vergleich', short: 'Möbel günstig transportieren', desc: 'Beiladung, Fahrer mit Transporter, Mietwagen oder Palette: Was für wenige Möbel am günstigsten ist, mit veröffentlichten Preisen aus sechs Ländern.',
    answer: 'Für wenige Möbel auf langer Strecke ist ein geteilter Transporter oft am günstigsten, wenn Sie beim Termin flexibel sind. In derselben Stadt passt meist ein Fahrer mit Transporter, der nach Stunden abrechnet. Ein Mietwagen lohnt sich, wenn Sie Helfer haben und selbst fahren.',
    faq: [['Wie transportiere ich ein einzelnes Sofa am günstigsten?', 'In derselben Stadt fragen Sie nach einem Fahrer mit Transporter und zahlen nach Stunden. In eine andere Stadt fragen Sie nach einer Beiladung. In Deutschland kostet sie nach Angaben von Sirelo 30 bis 70 Euro je Kubikmeter.'],
      ['Ist ein Mietwagen günstiger?', 'Auf kurzer Strecke mit Helfern oft ja. Auf langer Strecke kommen Kraftstoff, Versicherung, Ihre Zeit und der Rückweg dazu. Vergleichen Sie diese Summe mit einem Angebot für eine Beiladung.'],
      ['Warum wurde mein Angebot teurer?', 'Oft war die Liste nicht vollständig. In einer Umfrage von moveBuddha in den USA zahlten 13 von 21 Personen mehr als im ersten Angebot. Die Hälfte dieser 13 zahlte mindestens 900 US-Dollar mehr. Schicken Sie allen Firmen dieselbe vollständige Liste und verlangen Sie einen schriftlichen Preis.']],
    body: `## Wie transportiert man Möbel am günstigsten?

Am günstigsten transportieren Sie wenige Möbel in eine andere Stadt oft mit einer Beiladung, in den USA auch auf Paletten. Für eine Einzimmerwohnung quer durch das Land kosten Paletten dort 900 bis 2.100 US-Dollar und eine Umzugsfirma 1.500 bis 4.500 US-Dollar. Kann Ihr Auto einen Anhänger ziehen, ist ein Lastenanhänger noch günstiger: 100 bis 700 US-Dollar ohne Kraftstoff. Für ein einzelnes Möbelstück in derselben Stadt nehmen Sie einen Fahrer mit Transporter nach Stunden.

## Was ist für Sie am günstigsten?

| Ihr Transport | Danach zuerst fragen | Warum |
| --- | --- | --- |
| Wenige Möbel, andere Stadt, flexibler Termin | Geteilter Transporter | Sie zahlen Ihren Platz, nicht den ganzen Wagen |
| Wenige Möbel, dieselbe Stadt | Ein Fahrer mit Transporter, nach Stunden | Die Strecke ist kurz und die Arbeit schnell getan |
| Helfer und ein Führerschein | Mietwagen | Sie zahlen nur Wagen, Kraftstoff und Versicherung |
| Ein fester Tag | Ein eigener Wagen | Die Termine anderer spielen keine Rolle |
| Abgenutzte oder billige Möbel | Verkaufen und am neuen Ort neu kaufen | Der Transport kann mehr kosten als das Möbelstück |

Wie der geteilte Wagen in Ihrem Land heißt, steht unter [Transporter teilen](guide:teilen).

## Was kostet es?

Diese Preise haben die unten genannten Seiten veröffentlicht. Es sind Richtwerte, keine Angebote.

| Land | Was Sie buchen | Preis |
| --- | --- | --- |
| Deutschland | Beiladung, je m³ | 30 bis 70 € |
| Großbritannien | Ein Fahrer mit Transporter | 35 bis 60 Pfund je Stunde |
| Großbritannien | Kleine Beiladung, lange Strecke | Etwa 250 Pfund |
| USA | Paletten für wenige Möbel und Kartons, quer durch das Land | 900 bis 2.100 US-Dollar |
| USA | Umzugsfirma, Einzimmerwohnung, quer durch das Land | 1.500 bis 4.500 US-Dollar |
| Australien | Backloading ab Canberra, Durchschnitt je m³ | 147,24 australische Dollar |
| Spanien | Geteilter Umzug im Land | 400 bis 900 € |
| Frankreich | Eigener Wagen, 10 m³, 200 bis 400 km | 800 bis 1.200 € |
| Frankreich | Derselbe Umzug, geteilt | 25 bis 40 % weniger |

Für Ihre Strecke rechnet der [Umzugsrechner](page:calc).

## Wie zahlen Sie weniger?

1. **Weniger mitnehmen.** Verkaufen oder verschenken Sie, was im Transport mehr kostet als neu. Bezahlt wird das Volumen.
2. **Mehrere Tage nennen.** Ein französisches Umzugsportal rät zu einem Zeitraum von 5 bis 10 Tagen. So passen Ihre Sachen in eine Fahrt, die schon geplant ist.
3. **Möbel abbauen.** Ein zerlegtes Bett oder ein zerlegter Schrank braucht weniger Platz.
4. **Alles aufschreiben.** Zählen Sie jeden Karton und nennen Sie Stockwerk und Aufzug. Dann steigt der Preis nicht am Umzugstag.
5. **Zwei oder drei Angebote vergleichen.** Schicken Sie allen dieselbe Liste und fragen Sie, was enthalten ist.

## Wann ist der günstigste Weg der falsche?

- **Sie brauchen einen festen Tag.** Beim geteilten Wagen bekommen Sie einen Zeitraum, keinen Termin.
- **Etwas ist zerbrechlich oder wertvoll.** In den USA zahlt der kostenlose Grundschutz zwischen Bundesstaaten 60 Cent je Pfund. Für einen Tisch von 100 Pfund gäbe es 60 Dollar.
- **Sie haben eine ganze Wohnung.** Ab einer gewissen Größe kostet ein eigener Wagen kaum mehr. Holen Sie beide Preise ein.
- **Der Preis liegt weit unter allen anderen.** Verlangen Sie vor jeder Zahlung die volle Anschrift, die Versicherung und einen schriftlichen Vertrag.
` },
  en: { slug: 'cheapest-way-to-move-furniture', title: 'Cheapest way to move a few pieces of furniture', short: 'Cheapest way to move furniture', desc: 'Shared van, man and van, rental van or pallets: which is the cheapest way to move a few pieces of furniture, with published prices from six countries.',
    answer: 'For a few pieces of furniture over a long distance, sharing a van is often the cheapest way, if your dates are flexible. In the same town, a driver with a van paid by the hour usually fits better. A rental van pays off if you have helpers and drive yourself.',
    faq: [['What is the cheapest way to move one sofa?', 'In the same town, ask for one person with a van and pay by the hour. For another city, ask for a shared load. In the UK, one moving company names about £250 for a small part load over a long distance.'],
      ['Is it cheaper to rent a van yourself?', 'For a short trip with helpers, often yes. For a long trip, add fuel, insurance, your time and the way back. Compare that total with a quote for a shared van.'],
      ['Why did my quote go up?', 'Often because the list was not complete. In a US survey by moveBuddha, 13 of 21 people paid more than their first quote. Half of those 13 paid at least 900 US dollars more. Send every company the same full list and ask for a written price.']],
    body: `## What are the cheapest ways to move across the country?

The cheapest ways to move across the country with a few pieces of furniture are a cargo trailer behind your own car, pallets and a shared van. For a one-bedroom flat across the USA, a cargo trailer costs $100 to $700 before fuel, pallets $900 to $2,100 for a small load and a moving company $1,500 to $4,500. To move one piece of furniture within a town, hire one person with a van by the hour.

## Which way is cheapest for you?

| Your move | Ask for this first | Why |
| --- | --- | --- |
| A few pieces, another city, flexible dates | Shared van | You pay for your space, not for the whole van |
| A few pieces, same town | One person with a van, by the hour | The trip is short and the job is done quickly |
| Helpers and a driving licence | Rental van | You pay for the van, fuel and insurance only |
| A fixed day | A van of your own | Nobody else's dates count |
| Worn or cheap furniture | Sell it and buy again there | The transport can cost more than the piece |

What a shared van is called in your country is in [sharing a moving van](guide:teilen).

## What does it cost?

These prices were published by the pages named below. They are guide prices, not offers.

| Country | What you book | Price |
| --- | --- | --- |
| United Kingdom | One person with a van | £35 to £60 an hour |
| United Kingdom | Small part load, long distance | About £250 |
| USA | Pallets for a few pieces and boxes, across the country | $900 to $2,100 |
| USA | Moving company, one bedroom, across the country | $1,500 to $4,500 |
| Australia | Backloading from Canberra, average per m³ | 147.24 Australian dollars |
| Germany | Shared load, per m³ | €30 to €70 |
| Spain | Shared move within the country | €400 to €900 |
| France | A van of your own, 10 m³, 200 to 400 km | €800 to €1,200 |
| France | The same move, shared | 25 to 40% less |

For your own route, use the [moving calculator](page:calc).

## How do you pay less?

1. **Leave things behind.** Sell or give away what costs more to move than to replace. You pay for volume.
2. **Give several days.** A French moving portal advises naming a window of 5 to 10 days, so that your things fit into a trip that is already planned.
3. **Take furniture apart.** A bed or a wardrobe in parts needs less room.
4. **Write a full list.** Count every box and name the floor and the lift. This keeps the price from rising on the day.
5. **Compare two or three quotes.** Send everyone the same list and ask what is included.

## When is the cheapest way the wrong one?

- **You need a fixed day.** With a shared van you get a period, not a date.
- **You have something fragile or valuable.** In the USA, the free basic cover between states pays 60 cents per pound. A table of 100 pounds would bring 60 dollars.
- **You have a whole flat.** From a certain size, a van of your own costs little more. Get both prices.
- **The price is far below all others.** Ask for the company's full address, its insurance and a written contract before you pay anything.
` } },
{ id: 'zoll', world: true, sources: src('zollde', 'douanefr', 'bmfat', 'torgb', 'bazg', 'bazg44', 'cbp', 'cfr148', 'cbsa', 'douanetn'),
  de: { slug: 'umzug-ins-ausland-zoll', title: 'Zoll beim Umzug: Möbel ins Ausland mitnehmen', short: 'Zoll beim Umzug ins Ausland', desc: 'Wann Möbel beim Umzug ins Ausland zollfrei sind: Fristen und Formulare für EU, Großbritannien, Schweiz, USA, Kanada und Tunesien, geprüft bei den Behörden.',
    answer: 'Innerhalb der EU brauchen Sie für Möbel beim Umzug keine Zollpapiere. Über eine Zollgrenze ist gebrauchtes Umzugsgut meist zollfrei, wenn Sie wirklich umziehen, die Sachen schon länger benutzen und sie anmelden. In die EU gilt: mindestens 12 Monate außerhalb gewohnt und die Sachen 6 Monate benutzt.',
    faq: [['Brauche ich für einen Umzug von Deutschland nach Frankreich Zollpapiere?', 'Nein. Der französische Zoll schreibt, dass bei einem Umzug aus einem EU-Land keine besonderen Zollformalitäten nötig sind.'], ['Darf ich zollfrei eingeführte Möbel verkaufen?', 'In der EU und in Großbritannien erst nach 12 Monaten. In Kanada werden beim Verkauf innerhalb von 12 Monaten Abgaben fällig.'], ['Gelten die Regeln auch für neue Möbel?', 'Meist nicht. Neue Sachen erfüllen die Bedingung nicht, dass Sie sie schon mehrere Monate benutzt haben. Fragen Sie vorher beim Zoll.']],
    body: `## Wann brauchen Sie Zollpapiere?

- **Innerhalb der EU:** Der Zoll in Frankreich und das Finanzministerium in Österreich schreiben beide, dass Umzugsgut aus einem EU-Land keine besonderen Formalitäten braucht.
- **In die EU oder aus ihr hinaus:** Ja. Das gilt auch für Großbritannien und die Schweiz. Von der EU nach Nordirland brauchen Sie keine Zollpapiere.
- **Zwischen zwei Ländern außerhalb der EU:** In der Regel. Fragen Sie beim Zoll des Ziellandes.

## Welche Bedingungen gelten?

| Ziel | Vorher im Ausland gewohnt | Sachen benutzt | Einfuhr bis | Danach |
| --- | --- | --- | --- | --- |
| EU, Beispiel Deutschland | 12 Monate | 6 Monate | 12 Monate nach dem Umzug | 12 Monate nicht verkaufen oder verleihen |
| Großbritannien | 12 Monate am Stück | 6 Monate im Besitz | 12 Monate nach dem Umzug | 12 Monate nicht verkaufen oder verleihen |
| Schweiz | Umzug des Wohnsitzes | 6 Monate | 2 Jahre nach dem Umzug | Weiter selbst benutzen |
| USA | Keine Angabe | 1 Jahr im Ausland | In der Regel 10 Jahre nach Ihrer Ankunft | Nicht für andere und nicht zum Verkauf |
| Kanada, erster Wohnsitz | Keine Angabe | Vor der Ankunft | Auf der Liste bei der Ankunft | 12 Monate nicht verkaufen |
| Tunesien, Rückkehrer | 1 Jahr | Keine Angabe | 2 Jahre nach der letzten Einreise | Keine Angabe |

Wer nach Tunesien zurückkehrt, kann Einrichtung bis 50.000 Dinar mitbringen. Das gilt einmal und für tunesische Staatsangehörige ab 18 Jahren. In den 365 Tagen vor der Rückkehr dürfen sie höchstens 183 Tage in Tunesien gewesen sein.

## Welches Formular brauchen Sie?

| Ziel | Formular | Wann |
| --- | --- | --- |
| Deutschland | 0350 | Bei der Einfuhr |
| Großbritannien | ToR1 | Vor dem Umzug, Sie brauchen die Zusage |
| Schweiz | 18.44 | Bei der Einfuhr, zur Vorprüfung mindestens zwei Arbeitstage vorher per E-Mail |
| USA | CBP 3299 | Bei der Einfuhr |
| Kanada | BSF186 und zwei Kopien der Liste | Bei der Ankunft |
| Tunesien | 6.3.41 | Beim Zollamt |

## Was ist nicht zollfrei?

In der EU und in Großbritannien gehören Alkohol, Tabak und gewerbliche Fahrzeuge nicht dazu. In den USA zählen Kleidung, Schmuck und Elektronik nicht als Hausrat. Als persönliche Sachen sind sie in der Regel trotzdem zollfrei, wenn sie älter als ein Jahr sind. Fahrzeuge sind immer zu verzollen.

## Wie bereiten Sie sich vor?

1. **Liste schreiben.** Führen Sie alle Sachen mit ungefährem Wert auf. Kanada verlangt zwei Kopien, Frankreich auch.
2. **Belege sammeln.** Rechnungen und Verträge zeigen, seit wann Ihnen etwas gehört.
3. **Umzug nachweisen.** Halten Sie Mietverträge, Abmeldung oder Arbeitsvertrag bereit.
4. **Firma fragen.** Klären Sie, wer die Zollanmeldung für Ihren Teil der Ladung macht und was das kostet.

Die Zollbefreiung gilt für die Person, die umzieht. Teilen sich mehrere Leute einen Wagen, klären Sie mit der Firma, welche Papiere sie für Ihren Teil braucht. Wie das Teilen sonst funktioniert, steht unter [Transporter teilen](guide:teilen).
` },
  en: { slug: 'moving-abroad-customs', title: 'Moving furniture abroad: customs rules and forms', short: 'Customs when you move abroad', desc: 'When your furniture is duty-free if you move abroad: time limits and forms for the EU, UK, Switzerland, USA, Canada and Tunisia, checked with the authorities.',
    answer: 'Within the EU, you need no customs papers for furniture when you move. Across a customs border, used household goods are usually duty-free if you really move, have used the things for some time and declare them. For the EU: at least 12 months lived outside and the goods used for 6 months.',
    faq: [['Do I need customs papers to move from Germany to France?', 'No. French customs says there is no special customs formality when you move from an EU country.'], ['Can I sell furniture I brought in duty-free?', 'In the EU and Great Britain only after 12 months. In Canada, duty is due if you sell within 12 months.'], ['Do the rules cover new furniture?', "Usually not. New things don't meet the condition that you have used them for several months. Ask customs first."]],
    body: `## When do you need customs papers?

- **Within the EU:** Customs in France and the finance ministry in Austria both say that household goods from an EU country need no special formalities.
- **Into or out of the EU:** Yes. This includes Great Britain and Switzerland. From the EU to Northern Ireland, no customs papers are needed.
- **Between two countries outside the EU:** As a rule, yes. Ask customs in the country you are moving to.

## What are the conditions?

| Destination | Lived abroad before | Goods used | Bring them in by | Afterwards |
| --- | --- | --- | --- | --- |
| EU, example Germany | 12 months | 6 months | 12 months after the move | No selling or lending for 12 months |
| Great Britain | 12 months in a row | Owned for 6 months | 12 months after the move | No selling or lending for 12 months |
| Switzerland | You move your home | 6 months | 2 years after the move | Keep using them yourself |
| USA | Not stated | 1 year abroad | As a rule 10 years after you arrive | Not for others and not for sale |
| Canada, first home there | Not stated | Before you arrive | On your list when you arrive | No selling for 12 months |
| Tunisia, returning citizens | 1 year | Not stated | 2 years after the last entry | Not stated |

People returning to Tunisia can bring furnishings worth up to 50,000 dinars. This applies once, to Tunisian citizens aged 18 or over. In the 365 days before their return they may have spent at most 183 days in Tunisia.

## Which form do you need?

| Destination | Form | When |
| --- | --- | --- |
| Germany | 0350 | When the goods arrive |
| Great Britain | ToR1 | Before you move, you need the approval |
| Switzerland | 18.44 | On import, or by email at least two working days before for an early check |
| USA | CBP 3299 | When the goods arrive |
| Canada | BSF186 and two copies of your list | When you arrive |
| Tunisia | 6.3.41 | At the customs office |

## What is not duty-free?

In the EU and Great Britain, alcohol, tobacco and commercial vehicles are not included. In the USA, clothing, jewellery and electronics don't count as household effects. As personal effects they are usually still duty-free if they are more than one year old. Vehicles are always dutiable.

## How do you prepare?

1. **Write a list.** Put down everything with its rough value. Canada wants two copies, and so does France.
2. **Collect proof.** Invoices and contracts show how long you have owned something.
3. **Show that you are moving.** Have rental contracts, a deregistration or a work contract ready.
4. **Ask the company.** Settle who makes the customs declaration for your part of the load and what it costs.

The exemption applies to the person who is moving. If several people share a van, ask the company which papers it needs for your part. How sharing works otherwise is in [sharing a moving van](guide:teilen).
` } },
{ id: 'angebote', world: true, howto: true, sources: src('vzumzug', 'justice', 'inc', 'andalucia', 'cfr375', 'nsw', 'hgb451e', 'u365ang'),
  de: { slug: 'umzugsangebote-einholen', title: 'Umzugsangebote einholen in 6 Schritten, mit Vorlage', short: 'Umzugsangebote einholen', desc: 'So holen Sie Umzugsangebote ein: was in die Anfrage gehört, eine Vorlage zum Kopieren, Festpreis oder Abrechnung nach Stunden und was im Angebot stehen muss.',
    answer: 'Schicken Sie mindestens drei Umzugsfirmen dieselbe Liste mit Möbeln, Kartons, Stockwerken und möglichen Tagen. Lassen Sie sich jeden Preis schriftlich geben, am besten als Festpreis. Vergleichen Sie erst, was enthalten ist, und dann den Preis.',
    faq: [['Wie viele Umzugsangebote sollte ich einholen?', 'Die Verbraucherzentrale rät zu Angeboten von mehreren Firmen. Drei sind ein guter Anfang. Ziehen Sie in eine andere Stadt, fragen Sie auch eine Firma am neuen Wohnort.'], ['Kostet ein Umzugsangebot etwas?', 'Meist nicht. In Frankreich muss es kostenlos sein. In Spanien darf die Firma Geld verlangen, wenn Sie ablehnen, und in den USA darf ein bindendes Angebot etwas kosten. Fragen Sie vorher.'], ['Darf die Rechnung höher sein als das Angebot?', 'Bei einem Festpreis trägt die Firma den Mehraufwand, wenn sie sich verrechnet hat. Bei Abrechnung nach Stunden hält die Verbraucherzentrale 15 bis 20 Prozent mehr für noch akzeptabel.'], ['Reicht ein Angebot am Telefon?', 'Als erster Anhaltspunkt ja. Das französische Verbraucherinstitut INC warnt, dass Angebote per Telefon oder Internet nur eine Schätzung sind. Lassen Sie sich den Preis schriftlich bestätigen.']],
    body: `
## Wie holen Sie Umzugsangebote ein?

1. **Liste schreiben.** Notieren Sie jedes Möbelstück und die Zahl der Kartons. Der [Umzugsrechner](page:calc) zeigt das Volumen in Kubikmetern.
2. **Zugang beschreiben.** Nennen Sie Stockwerk, Aufzug und den Weg bis zum Wagen, für beide Adressen.
3. **Firmen suchen.** Suchen Sie nach Umzugsunternehmen in Ihrer Nähe und am neuen Wohnort.
4. **Allen dasselbe schicken.** Nur mit derselben Liste lassen sich die Preise vergleichen.
5. **Schriftliches Angebot verlangen.** Ein Preis am Telefon ist noch kein Angebot.
6. **Vergleichen und nachfragen.** Prüfen Sie zuerst die Leistungen und fragen Sie dann nach einem besseren Preis.

## Was gehört in die Anfrage?

| Angabe | Beispiel | Warum die Firma das braucht |
| --- | --- | --- |
| Orte | Köln nach Berlin, mit Postleitzahl | für Strecke und Fahrzeit |
| Möbel und Kartons | Sofa, Bett, Waschmaschine, 10 Kartons | für die Größe des Wagens |
| Stockwerk und Aufzug | 3. Stock ohne Aufzug, dann Erdgeschoss | für Zeit und Helfer |
| Tage | zwischen dem 3. und 10. März | mit mehreren Tagen passt Ihre Ladung eher in eine andere Fahrt |
| Hilfe | Tragen ja, Packen nein | sonst fehlt ein Posten im Preis |

Namen, Telefonnummer und die genaue Adresse braucht eine Firma für einen ersten Preis meist noch nicht.

## Vorlage für Ihre Anfrage

> Guten Tag, ich möchte einige Möbel von Köln nach Berlin bringen lassen. Es geht um ein Sofa, ein Bett, eine Waschmaschine und 10 Kartons. In Köln ist es der 3. Stock ohne Aufzug, in Berlin das Erdgeschoss. Möglich ist jeder Tag vom 3. bis 10. März. Bitte nennen Sie mir einen Festpreis mit Mehrwertsteuer und schreiben Sie dazu, was enthalten ist: Tragen, Abbau und Aufbau, Halteverbot und Versicherung. Vielen Dank.

Die App Bundlemove schreibt diese Nachricht aus Ihren Angaben: auf Deutsch, Englisch, Spanisch, Französisch oder Arabisch, je nach Land der Firma. Für alle anderen Länder schreibt sie Englisch.

## Festpreis oder Abrechnung nach Stunden?

Die Verbraucherzentrale empfiehlt in den meisten Fällen einen Festpreis. Dann kennen Sie die Kosten vorher und können genau vergleichen. Verrechnet sich die Firma, geht der Mehraufwand zu ihren Lasten. Alle Leistungen müssen dafür genau im Vertrag stehen.

Rechnet die Firma nach Stunden ab, zählt nicht nur der Stundenpreis. Fragen Sie, wie viele Stunden und wie viele Helfer sie ansetzt.

## Was muss im Angebot stehen?

- **Alle Leistungen:** Tragen, Abbau und Aufbau, Packmaterial, Außenlift und Halteverbotsschilder.
- **Der ganze Preis** mit Mehrwertsteuer.
- **Tag, Orte und Volumen** oder die Möbelliste.
- **Die Haftung bei Schäden.** In Deutschland sind es in der Regel höchstens 620 Euro je Kubikmeter.
- **Name und Anschrift der Firma,** die tatsächlich fährt.

Fehlt ein Punkt, fragen Sie nach, bevor Sie zusagen. Ein niedriger Preis ohne Tragen ist am Ende oft nicht der günstigste.

## Welche Regeln gelten in anderen Ländern?

| Land | Regel für Angebote |
| --- | --- |
| Frankreich | Ein schriftliches Angebot ist Pflicht und kostenlos. Mehrkosten gibt es nur, wenn Sie einer Änderung zustimmen |
| Spanien | Die Firma muss vorher ein schriftliches Angebot vorlegen. Lehnen Sie ab, darf sie dafür Geld verlangen |
| USA, Umzug zwischen Bundesstaaten | Ein schriftliches Angebot ist Pflicht. Ist es nicht bindend, zahlen Sie bei der Lieferung höchstens 110 Prozent davon, den Rest später |
| Australien, New South Wales | Die Behörde rät: immer ein schriftliches Angebot mit allen Posten verlangen |

In den USA sieht sich die Firma Ihre Sachen vorher vor Ort oder per Video an, außer Sie verzichten schriftlich darauf.

## Wann sollten Sie Angebote einholen?

Fragen Sie, sobald die neue Adresse und der ungefähre Tag feststehen. Das Portal Umzug-365 rät zu 1 bis 3 Monaten vor dem Umzug. Mit einer kleinen Ladung und mehreren möglichen Tagen kann es auch später noch klappen.

## Wie hilft Bundlemove dabei?

Bundlemove ist unsere kostenlose App für kleine Umzüge. [[Sie findet Umzugsfirmen in Ihrer Nähe, schreibt die Anfrage und stellt die Antworten nebeneinander. Sie schicken die Anfrage selbst ab, oder Ihr KI-Assistent tut es aus Ihrem Postfach.||Sie schicken eine Anfrage ohne Namen und Adresse ab, und Bundlemove fragt bei Umzugsfirmen nach.]] Jeder Preis in der App kommt von einer Umzugsfirma. Den Vertrag schließen Sie direkt mit ihr.

Möchten Sie lieber ein Portal nutzen, lesen Sie [Umzugsunternehmen vergleichen](guide:vergleich). Was ein Umzug im Schnitt kostet, steht unter [Umzugskosten](guide:umzugskosten).
` },
  en: { slug: 'how-to-get-moving-quotes', title: 'How to get moving quotes: 6 steps and a template', short: 'How to get moving quotes', desc: 'How to get moving quotes you can compare: what to put in your request, a message to copy, fixed price or hourly rate, and what belongs in a written quote.',
    answer: 'Send the same list of furniture, boxes, floors and possible days to at least three movers. Get every price in writing, if possible as a fixed price. First compare what is included, then compare the price.',
    faq: [['How many moving quotes should I get?', 'The German consumer advice centre (Verbraucherzentrale) recommends quotes from several companies. Three is a good start. If you move to another town, ask a mover there too.'], ['Do moving quotes cost anything?', 'Usually not. In France they must be free. In Spain a mover may charge for the quote if you decline it, and in the USA a mover may charge for a binding estimate. Ask first.'], ['Can the bill be higher than the quote?', 'With a fixed price, the mover bears the extra work if it got the sums wrong. With an hourly rate, the German consumer advice centre calls 15 to 20 percent more still acceptable.'], ['Is a quote over the phone enough?', 'As a first idea, yes. The French consumer institute INC warns that quotes by phone or online are only an estimate. Ask for the price in writing.']],
    body: `
## How do you get moving quotes?

1. **Write a list.** Note every piece of furniture and the number of boxes. The [moving calculator](page:calc) shows the volume.
2. **Describe the access.** Give the floor, the lift and the distance to the van for both addresses.
3. **Look for movers.** Search for movers near you and near your new home.
4. **Send everyone the same.** You can only compare prices that are based on the same list.
5. **Ask for a written quote.** A price over the phone is not a quote yet.
6. **Compare and ask again.** Check what is included first, then ask for a better price.

## What should your request say?

| Detail | Example | Why the mover needs it |
| --- | --- | --- |
| Places | Leeds to London, with postcodes | for the distance and the driving time |
| Furniture and boxes | sofa, bed, washing machine, 10 boxes | for the size of the van |
| Floor and lift | 3rd floor without a lift, then ground floor | for the time and the helpers |
| Days | between 3 and 10 March | with several days, your load is more likely to fit into another trip |
| Help | carrying yes, packing no | otherwise something is missing from the price |

A mover usually doesn't need your name, phone number or exact address to give you a first price.

## A message you can copy

> Hello, I would like to have a few pieces of furniture moved from Leeds to London. It is a sofa, a bed, a washing machine and 10 boxes. In Leeds it is the 3rd floor without a lift, in London the ground floor. Any day from 3 to 10 March is possible. Please give me a fixed price including tax and say what it covers: carrying, taking apart and putting together, parking and insurance. Thank you.

The Bundlemove app writes this message from your details: in English, German, Spanish, French or Arabic, depending on the mover's country. For all other countries it writes in English.

## Fixed price or hourly rate?

The German consumer advice centre recommends a fixed price in most cases. You know the cost in advance and can compare exactly. If the mover got the sums wrong, the extra work is at its own expense. For this, the contract has to list every service.

If the mover charges by the hour, the hourly rate is not all that counts. Ask how many hours and how many helpers it has planned.

## What belongs in a written quote?

- **Every service:** carrying, taking apart and putting together, packing material, outside lift and parking signs.
- **The full price** including tax.
- **Day, places and volume,** or the list of furniture.
- **Liability for damage.** In Germany it is usually up to €620 per cubic metre.
- **Name and address of the company** that actually drives.

If something is missing, ask before you say yes. A low price without carrying is often not the cheapest in the end.

## What are the rules in other countries?

| Country | Rule for quotes |
| --- | --- |
| France | A written quote is compulsory and free. Extra costs only arise if you agree to a change |
| Spain | The mover must give you a written quote first. If you decline, it may charge for it |
| USA, moves between states | A written estimate is compulsory. If it is non-binding, you pay at most 110 percent of it on delivery and the rest later |
| Australia, New South Wales | The state government says: always ask for a written quote with every item listed |

In the USA, the mover looks at your things first, on site or by video, unless you waive this in writing.

## When should you ask for quotes?

Ask as soon as you know the new address and the rough date. The German website Umzug-365 suggests 1 to 3 months before the move. With a small load and several possible days, later can still work.

## How does Bundlemove help?

Bundlemove is our free app for small moves. [[It finds movers near you, writes the request and puts the answers side by side. You send the request yourself, or your AI assistant does it from your mailbox.||You send a request without your name or address, and Bundlemove asks moving companies.]] Every price in the app comes from a mover. You make the contract directly with that mover.

If you move in Germany and would rather use a website, read [Compare moving companies in Germany](guide:vergleich). Average prices there are in [moving costs in Germany](guide:umzugskosten).
` } },
{ id: 'beiladung', sources: src('umz', 'umzk', 'mfz', 'hgb451e', 'hgb451f', 'hgb451g'),
  de: { slug: 'beiladung', title: 'Beiladung: Was ist das und was kostet sie? Mit Preistabelle', short: 'Beiladung einfach erklärt', desc: 'Was ist eine Beiladung, was kostet sie und wann lohnt sie sich? Mit Preistabelle für sieben Strecken, Volumen typischer Möbel und den Regeln zur Haftung.',
    answer: 'Bei einer Beiladung fahren Ihre Möbel in einem Transporter mit, der ohnehin in Ihre Richtung unterwegs ist. Sie zahlen nur für den Platz, den Sie brauchen. Innerhalb Deutschlands liegt der Schätzwert für 3 bis 5 m³ je nach Strecke bei etwa {{range}}.',
    faq: [['Was bedeutet Beiladung?', 'Beiladung heißt, dass Möbel oder Kartons zusätzlich zu einer anderen Ladung mitfahren. Der Transporter ist sowieso unterwegs, deshalb kostet der freie Platz weniger als eine eigene Fahrt.'], ['Wie lange dauert eine Beiladung?', 'Das hängt davon ab, wann ein passender Transporter fährt. Wer nur einen einzigen Tag nennen kann, findet seltener etwas. Mehrere mögliche Tage helfen sehr.'], ['Ist eine Beiladung versichert?', 'Bei einem Umzug haftet der Transporteur gesetzlich mit bis zu 620 Euro je Kubikmeter Laderaum. Für ein einzeln gekauftes Möbelstück gelten andere Grenzen. Für wertvolle Stücke können Sie eine höhere Haftung oder eine Versicherung vereinbaren.']],
    body: `
## Wie funktioniert eine Beiladung?

Umzugsfirmen brauchen oft nicht die ganze Ladefläche. Den freien Platz geben sie günstiger ab. Ihre Möbel werden also mit der Ladung anderer Kunden zusammen transportiert. Deshalb nennt man das auch Sammeltransport oder Teilladung.

1. Sie beschreiben, was wohin soll, und nennen einen Zeitraum.
2. Die Firma sucht eine Fahrt, die dazu passt.
3. Sie bekommen einen Preis für Ihren Anteil.
4. Kurz vor dem Termin erfahren Sie, wann der Wagen kommt.

Der Hauptkunde bestimmt in der Regel Tag und Strecke. Sie richten sich danach. Dieser Punkt ist der Grund für den niedrigen Preis.

## Was kostet eine Beiladung?

Volumen und Strecke entscheiden. Diese Tabelle zeigt Schätzwerte für den Anteil an einem geteilten Transporter. Berechnet sind sie mit der Formel dieser Website.

{{prices}}

Fahren nur einzelne Stücke mit, sieht es so aus:

{{pieces}}

Unter 150 Euro geht unsere Formel nicht. Andere Anbieter werben auch mit niedrigeren Preisen.

Zum Vergleich: Die Möbel-Mitfahr-Zentrale nennt für einzelne Möbelstücke Preise ab rund 200 Euro. Etagen ohne Aufzug, lange Wege zum Wagen und Montage können extra kosten. Fragen Sie danach, bevor Sie zusagen.

Ihren eigenen Wert berechnen Sie mit dem [Umzugsrechner](page:calc).

## Wie viel Platz brauchen Ihre Möbel?

Firmen rechnen in Kubikmetern. Messen müssen Sie dafür nicht alles. Diese Werte reichen für eine Anfrage:

{{volumes}}

## Wann lohnt sich eine Beiladung?

| Ihre Situation | Passt Beiladung? |
| --- | --- |
| Ein Sofa oder einzelne Möbel in eine andere Stadt | Ja, dafür ist sie gedacht |
| WG-Zimmer oder kleine Wohnung, Termin flexibel | Ja |
| Übergabe der Wohnung an einem festen Tag | Nur mit Puffer davor und danach |
| Haushalt mit mehr als 15 m³ | Eher ein eigener Transporter |
| Transport innerhalb der Stadt, heute noch | Eher ein Möbeltaxi |

Mehr zu den Alternativen steht im Ratgeber [Möbeltransport: Kosten im Vergleich](guide:moebeltransport).

## Wer haftet, wenn etwas kaputtgeht?

Es haftet das Transportunternehmen, mit dem Sie den Vertrag schließen. Das Handelsgesetzbuch begrenzt die Haftung bei Umzugsgut auf 620 Euro je Kubikmeter Laderaum. Bei 4 m³ sind das höchstens 2.480 Euro.

> **Fristen für Schäden:** Sichtbare Schäden melden Sie spätestens am Tag nach der Lieferung. Für versteckte Schäden haben Sie 14 Tage. Danach erlischt der Anspruch. Schreiben Sie eine E-Mail und machen Sie Fotos.

Die Firma muss Verbraucher beim Vertragsabschluss über die Haftung informieren, und spätestens bei der Lieferung über Form und Frist der Schadensanzeige. Tut sie das nicht, kann sie sich nicht darauf berufen.

## So wird Ihre Anfrage schneller beantwortet

- Nennen Sie Postleitzahl und Stockwerk an beiden Orten.
- Schreiben Sie dazu, ob ein Aufzug da ist und wie groß er ist.
- Geben Sie einen Zeitraum an und keinen einzelnen Tag.
- Zählen Sie Kartons und listen Sie große Möbel einzeln auf.
- Erwähnen Sie alles, was schwerer als 80 kg oder zerbrechlich ist.
` },
  en: { slug: 'beiladung-germany', title: 'Beiladung explained: how to share a moving van in Germany', short: 'Beiladung explained', desc: 'Beiladung means your furniture shares a van that is already going your way. What it costs, how much space you need and what German law says about damage.',
    answer: 'Beiladung is the German word for a part load. Your furniture travels in a van that is already going your way, and you pay only for the space you use. Within Germany, 3 to 5 m³ cost roughly {{range}}, depending on the route.',
    faq: [['What does Beiladung mean?', 'It means your things ride along with someone else\'s load. The van is on the road anyway, so the free space costs less than a trip of your own.'], ['How long does it take to find a van?', 'It depends on who is driving your route. If only one day works for you, finding a match is harder. Several possible days help a lot.'], ['Is my furniture insured?', 'For a household move, the mover is by law liable for up to €620 per cubic metre of loading space. Other limits apply to a single piece you have bought. For valuable things you can agree on higher liability or insurance.']],
    body: `
## How does Beiladung work?

Moving companies often don't need the whole van. They sell the free space for less. Your furniture travels with the things of other customers.

1. You say what goes where and give a range of days.
2. The company looks for a trip that fits.
3. You get a price for your share.
4. Shortly before the day, you hear when the van arrives.

The main customer usually decides the day and the route. You fit in around that, and this is why it costs less.

## What does it cost?

Volume and distance decide the price. These are rough estimates for your share of a van, worked out with the formula of this website.

{{prices}}

For single pieces it looks like this:

{{pieces}}

Our formula never goes below €150. Others also advertise lower prices.

For comparison, the German company Die Möbel-Mitfahr-Zentrale names prices from about €200 for single pieces. Floors without a lift, a long walk to the van and assembly can cost extra. Ask before you agree.

You can work out your own figure with the [moving calculator](page:calc).

## How much space do you need?

German movers think in cubic metres. You don't have to measure everything. These figures are good enough for a request:

{{volumes}}

## When is it worth it?

| Your situation | Does Beiladung fit? |
| --- | --- |
| A sofa or a few pieces to another city | Yes, that is what it is for |
| A shared flat room or small flat, flexible dates | Yes |
| You hand over the flat on a fixed day | Only with some days to spare |
| More than 15 m³ | A van of your own is usually better |
| Across town, today | A furniture taxi is usually better |

The other options are in our guide to [furniture transport costs in Germany](guide:moebeltransport).

## Who pays if something breaks?

The moving company you have the contract with. For removal goods, the German Commercial Code limits liability to €620 per cubic metre of loading space. For 4 m³ that is €2,480 at most.

> **Deadlines for damage:** Report visible damage no later than the day after delivery. For hidden damage you have 14 days. After that the claim is gone. Send an email and take photos.

The company has to tell private customers about its liability when the contract is made, and about the form and deadline for reporting damage by the time of delivery. If it doesn't, it cannot rely on these rules.

## How to get a quick answer

- Give the postal code and the floor at both ends.
- Say whether there is a lift and how big it is.
- Offer a range of days, not a single date.
- Count the boxes and list large pieces one by one.
- Mention anything fragile or heavier than 80 kg.
` } },

{ id: 'moebeltransport', sources: src('is24', 'mtb', 'mth', 'mfz', 'fev6', 'stvo22'),
  de: { slug: 'moebeltransport-kosten', title: 'Möbeltransport: Kosten von Beiladung, Möbeltaxi und Mietwagen', short: 'Möbeltransport: Kosten im Vergleich', desc: 'Sofa, Schrank oder WG-Zimmer transportieren lassen: Vier Wege im Vergleich, mit Preisen, Vor- und Nachteilen und einer Empfehlung für jede Strecke.',
    answer: 'Für kurze Wege in der Stadt ist ein Möbeltaxi oder ein gemieteter Transporter meist am einfachsten. Für längere Strecken ist eine Beiladung oft günstiger, weil Sie nicht für die ganze Fahrt zahlen. Eine Umzugsfirma lohnt sich, wenn alles an einem festen Tag fertig sein muss.',
    faq: [['Was kostet es, ein Sofa transportieren zu lassen?', 'Ein Dreisitzer braucht etwa 1,8 m³. Bei einer geteilten Fahrt liegt der Schätzwert von Bundlemove bei mindestens 150 Euro. Für einzelne Fahrten in der Stadt werben Möbeltaxis mit Preisen ab 29 oder 39 Euro. Was dafür enthalten ist, steht in der Werbung nicht. Der Endpreis hängt von Strecke, Zeit und Helfern ab.'], ['Welchen Führerschein brauche ich für einen Umzugswagen?', 'Mit Klasse B dürfen Sie Fahrzeuge bis 3,5 Tonnen zulässige Gesamtmasse fahren. Für Wagen bis 7,5 Tonnen brauchen Sie Klasse C1.'], ['Was ist günstiger, Möbeltaxi oder Beiladung?', 'In der Stadt meist das Möbeltaxi, zwischen zwei Städten meist die Beiladung. Entscheidend ist, ob Sie beim Termin flexibel sind.']],
    body: `
## Was kostet ein Möbeltransport?

Ein Möbeltransport kostet als Beiladung nach unserer groben Schätzung ab etwa 150 Euro. Möbeltaxis werben für kurze Fahrten in der Stadt mit Preisen ab 29 Euro in Berlin und ab 39 Euro in Hamburg, ohne die Leistung dafür zu nennen. Ein Umzug mit vollem Service kostet für etwa 30 m² 820 bis 1.560 Euro.

## Vier Wege im Vergleich

| | Beiladung | Möbeltaxi | Transporter mieten | Umzugsfirma |
| --- | --- | --- | --- | --- |
| Gut für | wenige Möbel, lange Strecke | wenige Möbel, kurze Strecke | alle, die selbst fahren und tragen | ganze Wohnung, fester Tag |
| Termin | Sie sind flexibel | Wunschtermin | Wunschtermin | fester Termin |
| Wer trägt? | nach Absprache | nach Absprache | Sie und Ihre Helfer | die Firma |
| Preis | Anteil an der Fahrt | nach Zeit und Strecke | Miete, Kilometer, Kraftstoff, Kaution | Festpreis nach Besichtigung oder Liste |
| Preisbeispiel | geschätzt ab etwa 150 Euro | Werbung ab 29 Euro in Berlin, ab 39 Euro in Hamburg | je nach Vermieter | 820 bis 1.560 Euro für etwa 30 m² |

Die Zahlen stammen aus der Preisformel von Bundlemove, von den Websites der beiden Möbeltaxis und von ImmoScout24. Preise mit „ab“ gelten für den kleinsten Auftrag. Rechnen Sie bei Treppen und langen Wegen mit mehr.

## Was kostet ein geteilter Transport auf Ihrer Strecke?

{{prices}}

Nicht dabei? Der [Umzugsrechner](page:calc) schätzt den Preis für jede Strecke in Deutschland.

## Möbeltaxi: schnell und in der Nähe

Ein Möbeltaxi ist ein Transporter mit Fahrer. Sie buchen es für eine Fahrt, oft auch kurzfristig. Klären Sie vorher drei Dinge: Hilft der Fahrer beim Tragen? Ab wann läuft die Uhr? Kostet die Anfahrt extra?

## Transporter mieten: günstig, wenn Sie mit anpacken

Mit dem Führerschein der Klasse B dürfen Sie bis 3,5 Tonnen fahren. Das gilt für die zulässige Gesamtmasse, also Fahrzeug und Ladung zusammen. Für Wagen bis 7,5 Tonnen brauchen Sie Klasse C1.

Die Ladung muss auch bei einer Vollbremsung stehen bleiben. So verlangt es die Straßenverkehrsordnung. Leihen Sie deshalb gleich Spanngurte und Decken mit. Bei einer langen Strecke kommen die Rückfahrt oder eine Einwegmiete dazu.

## Umzugsfirma: wenn der Tag feststeht

Eine Firma kommt mit eigenem Team und bringt alles an einem Tag ans Ziel. ImmoScout24 nennt für zwei Umzugshelfer mit Lkw etwa 60 bis 100 Euro pro Stunde. Holen Sie mindestens drei Angebote ein und lassen Sie sich den Preis schriftlich geben. Was ein kompletter Umzug kostet, lesen Sie unter [Was kostet ein Umzug?](guide:umzugskosten)

## Welche Lösung passt zu Ihnen?

- **Ein Sofa quer durch die Stadt:** Möbeltaxi oder Mietwagen.
- **Ein WG-Zimmer von Berlin nach München:** Beiladung, wenn Sie einige Tage Spielraum haben.
- **Eine Waschmaschine in den vierten Stock:** Möbeltaxi mit zwei Trägern. Vorher die [Transportsicherung einbauen](guide:waschmaschine).
- **Drei Zimmer zum Monatsende:** Umzugsfirma, früh gebucht.
` },
  en: { slug: 'furniture-transport-germany', title: 'Furniture transport in Germany: what each option costs', short: 'Furniture transport costs', desc: 'Moving a sofa or a few pieces of furniture within Germany? Shared van, furniture taxi, rental van and movers compared, with prices and what to watch for.',
    answer: 'For a short trip across town, a furniture taxi (Möbeltaxi) or a rental van is usually easiest. For longer routes, sharing a van (Beiladung) is often cheaper, because you don\'t pay for the whole trip. A moving company makes sense when everything has to arrive on a fixed day.',
    faq: [['How much does it cost to move a sofa in Germany?', 'A three-seater takes about 1.8 m³. For a shared trip, Bundlemove\'s rough estimate starts at €150. Furniture taxis advertise prices from €29 or €39 in town. The adverts don\'t say what is included. The final price depends on distance, time and helpers.'], ['Which licence do I need for a moving van in Germany?', 'A class B licence covers vehicles up to 3.5 tonnes maximum authorised mass. For vans up to 7.5 tonnes you need class C1.'], ['What is a Möbeltaxi?', 'A van with a driver that you book for one trip, usually within a city and at a time you choose.']],
    body: `
## How much does furniture transport in Germany cost?

By our rough estimate, furniture transport within Germany starts at about €150 for your share of a van on a longer route. Furniture taxis advertise short trips in town from €29 in Berlin and €39 in Hamburg, without saying what that covers. A full-service move of a flat of about 30 m² costs €820 to €1,560.

## Four options compared

| | Shared van (Beiladung) | Furniture taxi (Möbeltaxi) | Rental van | Moving company |
| --- | --- | --- | --- | --- |
| Good for | a few things, long route | a few things, short route | people who drive and carry themselves | a whole flat on a fixed day |
| Date | you are flexible | you choose | you choose | fixed date |
| Who carries? | as agreed | as agreed | you and your friends | the company |
| Price | your share of the trip | by time and distance | rent, kilometres, fuel, deposit | fixed price after a visit or a list |
| Example | our estimate: from about €150 | advertised from €29 in Berlin, €39 in Hamburg | depends on the rental company | €820 to €1,560 for about 30 m² |

The figures come from Bundlemove's price formula, the websites of the two furniture taxis and ImmoScout24. A "from" price is for the smallest job. Expect more for stairs and long walks to the van.

## What does a shared van cost on your route?

{{prices}}

Your route isn't here? The [moving calculator](page:calc) estimates the price for any route within Germany.

## Furniture taxi: quick and close by

A Möbeltaxi is a van with a driver. You book it for one trip, often at short notice. Ask three things first. Does the driver help carry? When does the clock start? Does the way to you cost extra?

## Rental van: cheap if you do the work

With a class B licence you can drive up to 3.5 tonnes. That is the maximum authorised mass, so van and load together. For anything up to 7.5 tonnes you need class C1.

German traffic law says the load must stay in place even if you brake hard. Rent straps and blankets along with the van. On a long route, add the drive back or a one-way fee.

## Moving company: when the day is fixed

A company brings its own team and gets everything there in one day. ImmoScout24 gives about €60 to €100 per hour for two helpers with a truck. Get at least three quotes and ask for the price in writing. The cost of a full move is in [What does moving cost in Germany?](guide:umzugskosten)

## Which one is right for you?

- **A sofa across town:** furniture taxi or rental van.
- **A room from Berlin to Munich:** shared van, if you have a few days to play with.
- **A washing machine up to the fourth floor:** furniture taxi with two people to carry. [Fit the transit bolts](guide:waschmaschine) first.
- **Three rooms at the end of the month:** a moving company, booked early.
` } },

{ id: 'umzugskosten', sources: src('spark', 'is24', 'u365mini', 'movehaus', 'umzugb', 'umzk', 'ftip', 'estg35a', 'post'),
  de: { slug: 'was-kostet-ein-umzug', title: 'Was kostet ein Umzug? Preise nach Wohnungsgröße', short: 'Was kostet ein Umzug?', desc: 'Was kostet ein Umzug, was ein kleiner Umzug? Preise nach Wohnungsgröße, Preise für einzelne Möbel, Faustformel, vergessene Kosten und Steuer, mit Quellen.',
    answer: 'Der Transport mit einer Firma kostet innerhalb der Stadt für etwa 60 m² rund 700 bis 1.200 Euro. Auf langen Strecken über 600 km sind es etwa 1.000 bis 2.400 Euro. Das sind Durchschnittswerte der Sparkasse. Packen, Montage und Halteverbot kommen oft dazu.',
    faq: [['Was kostet ein Mini-Umzug?', 'Für einzelne Möbel oder wenige Kartons nennen Firmen in Berlin und Bochum Preise ab 199 und ab 290 Euro. Das Portal Umzug-365 gibt für eine Wohnung mit 1 Zimmer im Schnitt 150 bis 350 Euro an, bis 50 km.'], ['Wie berechnet man Umzugskosten?', 'Eine grobe Formel nennt umziehen.de: etwa 25 Euro je Kubikmeter plus rund 80 Cent je gefahrenem Kilometer. Eine Wohnung mit 60 m² ergibt etwa 20 m³ Umzugsgut.'], ['Wie hoch ist die Umzugskostenpauschale?', 'Bei einem beruflichen Umzug sind es 964 Euro für eine Person und 643 Euro für jede weitere Person im Haushalt. Die Werte gelten seit dem 1. März 2024. Laut Finanztip gab es bis Mitte 2026 keine Erhöhung.'], ['Kann ich einen privaten Umzug absetzen?', 'Ja, teilweise. 20 Prozent der Arbeitskosten gehen direkt von der Steuer ab, höchstens 4.000 Euro im Jahr. Sie brauchen eine Rechnung und müssen überweisen.']],
    body: `
## Was kostet ein Umzug nach Wohnungsgröße?

Der reine Transport kostet mit einer Firma etwa 350 bis 3.600 Euro, je nach Wohnungsgröße und Strecke. Insgesamt kostet ein Umzug laut Sparkasse im Schnitt mehr als 5.000 Euro.

Die Sparkasse nennt diese Durchschnittswerte für den Transport mit einer Firma:

| Wohnung | Innerhalb der Stadt | Über 600 km |
| --- | --- | --- |
| ca. 35 m² | 350 bis 1.050 Euro | 750 bis 1.800 Euro |
| ca. 60 m² | 700 bis 1.200 Euro | 1.000 bis 2.400 Euro |
| ca. 85 m² | 850 bis 1.450 Euro | 1.250 bis 3.000 Euro |
| über 120 m² | 1.200 bis 2.000 Euro | 2.600 bis 3.600 Euro |

Wer auch ein- und auspacken lässt, zahlt mehr. ImmoScout24 gibt für den Umzug mit vollem Service an:

| Wohnung | Umzug mit vollem Service |
| --- | --- |
| ca. 30 m² | 820 bis 1.560 Euro |
| ca. 65 m² | 1.287 bis 2.160 Euro |
| ca. 90 m² | 1.730 bis 2.820 Euro |
| ca. 120 m² | 2.250 bis 3.580 Euro |

## Was kostet ein kleiner Umzug?

Ein kleiner Umzug in der Nähe kostet nach den Quellen in der Tabelle etwa 150 bis 1.100 Euro, ein einzelnes Möbelstück auch weniger. Gemeint sind ein paar Möbel, ein WG-Zimmer oder eine kleine Wohnung. Die Preise liegen weit auseinander:

| Quelle | Was transportiert wird | Preis |
| --- | --- | --- |
| Umzug-365, Durchschnitt bis 50 km | ein Möbelstück | 18 bis 80 Euro |
| Umzug-365, Durchschnitt bis 50 km | Wohnung mit 1 Zimmer | 150 bis 350 Euro |
| Umzug-Berlin.de, Berlin | einzelne Möbel, wenige Kartons | ab 199 Euro |
| Movehaus, Bochum | 1 bis 3 Möbelstücke | ab 290 Euro |
| Movehaus, Bochum | ein Zimmer mit wenig Inventar | ab 390 Euro |
| Movehaus, Bochum | kleine Wohnung mit 1 bis 2 Zimmern | 480 bis 1.100 Euro |

Wir haben die Seiten am 1. Januar 2027 gelesen. Preise mit „ab“ gelten für den kleinsten Auftrag, und jede Firma macht ihren eigenen Preis. Fragen Sie deshalb mehrere: [So holen Sie Umzugsangebote ein](guide:angebote).

So wird ein kleiner Umzug günstiger:

- **Mehrere Tage nennen.** Dann passt Ihre Ladung eher in eine Fahrt, die ohnehin stattfindet.
- **Wagen teilen.** Auf langen Strecken lohnt sich eine [Beiladung](guide:beiladung).
- **Selbst tragen.** Fragen Sie nach einem Preis nur für die Fahrt.

## So rechnen Sie selbst

Das Portal umziehen.de arbeitet mit einer einfachen Formel: 25 Euro je Kubikmeter und 80 Cent je Kilometer. Ein Beispiel:

| Posten | Rechnung | Betrag |
| --- | --- | --- |
| Umzugsgut aus 60 m² | 20 m³ mal 25 Euro | 500 Euro |
| Strecke Berlin nach Hamburg | 300 km mal 0,80 Euro | 240 Euro |
| Summe | | 740 Euro |

Das ist ein Grundpreis. Tragen, Treppen und Montage sind darin nicht immer enthalten. Haben Sie weniger als 15 m³, prüfen Sie auch eine [Beiladung](guide:beiladung).

## Welche Kosten werden gern vergessen?

- **Halteverbotszone:** Gebühr der Stadt plus Schilder. Die Preise stehen im Ratgeber [Halteverbotszone für den Umzug](guide:halteverbot).
- **Doppelte Miete**, wenn sich die Verträge überschneiden.
- **Kaution** für die neue Wohnung, bevor die alte zurückkommt.
- **Renovieren** und kleine Reparaturen.
- **Nachsendung der Post**, bei der Deutschen Post ab 31,90 Euro für sechs Monate.
- **Sperrmüll** und Entsorgung.

## Umzug von der Steuer absetzen

Es kommt darauf an, warum Sie umziehen.

| Grund | Was Sie ansetzen | Höhe |
| --- | --- | --- |
| Beruflich | Pauschale für sonstige Kosten | 964 Euro, plus 643 Euro je weitere Person |
| Beruflich, vorher keine eigene Wohnung | Pauschale | 193 Euro |
| Privat | 20 Prozent der Arbeitskosten | höchstens 4.000 Euro im Jahr |

Bei einem beruflichen Umzug setzen Sie die Kosten für die Firma zusätzlich zur Pauschale an. Bei einem privaten Umzug zählen Arbeitszeit und Fahrtkosten, kein Material. Zahlen Sie nie bar, denn das Finanzamt verlangt eine Rechnung und eine Überweisung. Regeln und Beispiele stehen im Ratgeber [Umzugskostenpauschale](guide:pauschale).

> **Hinweis:** Das ist eine allgemeine Information und keine Steuerberatung.

## Fünf Wege, Geld zu sparen

1. Sortieren Sie aus, bevor Sie Angebote einholen. Jeder Kubikmeter zählt.
2. Ziehen Sie in der Monatsmitte und unter der Woche um, wenn es geht.
3. Vergleichen Sie mindestens drei Angebote mit derselben Möbelliste.
4. Packen Sie Kartons selbst und bauen Sie Möbel selbst ab.
5. Teilen Sie sich bei kleinen Mengen den Transporter.
` },
  en: { slug: 'moving-costs-germany', title: 'What does moving cost in Germany? Prices by flat size', short: 'Moving costs in Germany', desc: 'Moving costs in Germany by flat size and for small moves, with price tables, a simple formula, costs people forget and what you can deduct. With sources.',
    answer: 'With a moving company, transport for a flat of about 60 m² costs roughly €700 to €1,200 within a city and €1,000 to €2,400 for more than 600 km. These are averages published by the German savings banks (Sparkasse). Packing, assembly and a no-parking zone often come on top.',
    faq: [['How much does a mini move (Mini-Umzug) cost?', 'For single pieces or a few boxes, companies in Berlin and Bochum quote prices from €199 and from €290. The website Umzug-365 gives an average of €150 to €350 for a flat with 1 room, up to 50 km.'], ['How are moving costs worked out in Germany?', 'The portal umziehen.de uses a rough formula: about €25 per cubic metre plus about 80 cents per kilometre. A flat of 60 m² holds about 20 m³.'], ['Can I deduct moving costs from German tax?', 'If you move for work, there is a flat rate of €964 for one person and €643 for each further person in the household. For a private move, 20 percent of the labour costs come off your tax, up to €4,000 a year.'], ['Do I have to pay by bank transfer?', 'For the tax reduction on a private move, yes. The tax office wants an invoice and a payment to the company\'s account.']],
    body: `
## How much does a move in Germany cost by size of flat?

Transport alone costs €350 to €3,600 with a moving company in Germany, depending on the size of the flat and the distance. All in all, a move costs more than €5,000 on average, says the Sparkasse.

The Sparkasse gives these averages for transport with a company:

| Flat | Within the city | More than 600 km |
| --- | --- | --- |
| about 35 m² | €350 to €1,050 | €750 to €1,800 |
| about 60 m² | €700 to €1,200 | €1,000 to €2,400 |
| about 85 m² | €850 to €1,450 | €1,250 to €3,000 |
| over 120 m² | €1,200 to €2,000 | €2,600 to €3,600 |

If the company also packs and unpacks, it costs more. ImmoScout24 gives these figures for full service:

| Flat | Full-service move |
| --- | --- |
| about 30 m² | €820 to €1,560 |
| about 65 m² | €1,287 to €2,160 |
| about 90 m² | €1,730 to €2,820 |
| about 120 m² | €2,250 to €3,580 |

## How much does a small move in Germany cost?

A small move nearby costs about €150 to €1,100 in Germany, according to the sources in the table, and a single piece can cost less. That means a few pieces, a room in a shared flat or a small flat. Prices differ a lot:

| Source | What is moved | Price |
| --- | --- | --- |
| Umzug-365, average up to 50 km | one piece of furniture | €18 to €80 |
| Umzug-365, average up to 50 km | flat with 1 room | €150 to €350 |
| Umzug-Berlin.de, Berlin | single pieces, a few boxes | from €199 |
| Movehaus, Bochum | 1 to 3 pieces of furniture | from €290 |
| Movehaus, Bochum | one room with few things | from €390 |
| Movehaus, Bochum | small flat with 1 to 2 rooms | €480 to €1,100 |

We read these pages on 1 January 2027. Prices with "from" are for the smallest job, and each mover sets its own price. So ask several: [how to get moving quotes](guide:angebote).

How to make a small move cheaper:

- **Give several days.** Your load is then more likely to fit into a trip that takes place anyway.
- **Share a van.** On long routes, a [shared van](guide:beiladung) pays off.
- **Carry things yourself.** Ask for a price for the drive only.

## Work it out yourself

The portal umziehen.de uses a simple formula: €25 per cubic metre and 80 cents per kilometre. An example:

| Item | Sum | Amount |
| --- | --- | --- |
| Contents of a 60 m² flat | 20 m³ times €25 | €500 |
| Berlin to Hamburg | 300 km times €0.80 | €240 |
| Total | | €740 |

This is a base price. Carrying, stairs and assembly are not always included. If you have less than 15 m³, look at a [shared van](guide:beiladung) as well.

## Costs people forget

- **No-parking zone:** a fee to the city plus the signs. See [how to get a no-parking zone](guide:halteverbot).
- **Double rent** while both contracts run.
- **Deposit** for the new flat before the old one comes back.
- **Painting** and small repairs.
- **Mail forwarding**, from €31.90 for six months at Deutsche Post.
- **Bulky waste** (Sperrmüll).

## Tax: what you can claim

It depends on why you move.

| Reason | What you claim | Amount |
| --- | --- | --- |
| For work | flat rate for other costs | €964, plus €643 for each further person |
| For work, no flat of your own before | flat rate | €193 |
| Private | 20 percent of labour costs | up to €4,000 a year |

If you move for work, you can claim the moving company on top of the flat rate. For a private move, labour and travel costs count, but not materials. Never pay in cash, because the tax office wants an invoice and a bank transfer. Rules and examples are in our guide to the [German moving allowance](guide:pauschale).

> **Please note:** This is general information and not tax advice.

## Five ways to save

1. Sort things out before you ask for quotes. Every cubic metre counts.
2. Move in the middle of the month and on a weekday if you can.
3. Compare at least three quotes based on the same list.
4. Pack the boxes and take the furniture apart yourself.
5. Share a van if you don't have much.
` } },

{ id: 'pauschale', sources: src('bmfuk', 'lsth99', 'fanrw', 'bukg6', 'bukg7', 'bukg8', 'bukg9', 'bukg10', 'estg9a', 'estg3', 'estg35a', 'bva', 'bfhaz', 'fgmv', 'haufe'),
  de: { slug: 'umzugskostenpauschale', title: 'Umzugskostenpauschale 2026: Beträge, Regeln und Beispiele', short: 'Umzugskostenpauschale', desc: 'Umzugskostenpauschale: 964 Euro für eine Person, 643 Euro für jede weitere. Wer sie bekommt, was dazukommt, was sie bringt und wo sie eingetragen wird.',
    answer: 'Die Umzugskostenpauschale beträgt 964 Euro für eine Person und 643 Euro für jede weitere Person im Haushalt. Sie gilt für berufliche Umzüge seit dem 1. März 2024, und Belege brauchen Sie dafür nicht. Umzugsfirma, Fahrten und doppelte Miete setzen Sie zusätzlich an.',
    faq: [['Wie hoch ist die Umzugskostenpauschale 2026?', '964 Euro für eine Person und 643 Euro für jede weitere Person im Haushalt. Wer vorher oder nachher keine eigene Wohnung hat, bekommt 193 Euro. Neue Beträge für 2027 haben wir bis Ende Dezember 2026 nicht gefunden.'], ['Brauche ich Belege für die Pauschale?', 'Nein, für die Pauschale selbst nicht. Den beruflichen Grund müssen Sie nachweisen können. Für Umzugsfirma, Fahrten und Miete, die Sie zusätzlich ansetzen, brauchen Sie Belege.'], ['Zählt die Pauschale auch bei einem privaten Umzug?', 'Nein. Bei einem privaten Umzug ziehen Sie 20 Prozent der Arbeitskosten direkt von der Steuer ab, höchstens 4.000 Euro im Jahr. Dafür brauchen Sie eine Rechnung und eine Überweisung.'], ['Kann mein Arbeitgeber die Pauschale zahlen?', 'Ja. Er kann Umzugskosten steuerfrei erstatten, soweit Sie sie sonst selbst absetzen könnten. Was er erstattet, setzen Sie nicht noch einmal an.']],
    body: `
## Wie hoch ist die Umzugskostenpauschale?

| Wer umzieht | Betrag |
| --- | --- |
| Sie selbst, mit eigener Wohnung vorher und nachher | 964 Euro |
| Jede weitere Person im Haushalt | 643 Euro |
| Sie selbst, ohne eigene Wohnung vorher oder nachher | 193 Euro |
| Nachhilfe für ein Kind wegen des Umzugs, mit Beleg | höchstens 1.286 Euro |

Die Beträge gelten, wenn der Tag vor dem Einladen der Möbel auf den 1. März 2024 oder später fällt. Sie stehen im Schreiben des Bundesfinanzministeriums vom 28. Dezember 2023. Das Lohnsteuer-Handbuch 2026 nennt kein neueres.

Weitere Personen sind Ehepartner, eingetragene Lebenspartner und ledige Kinder, auch Stief- und Pflegekinder. Ein unverheirateter Partner zählt nicht dazu.

| Haushalt | Rechnung | Pauschale |
| --- | --- | --- |
| Eine Person | 964 | 964 Euro |
| Ehepaar | 964 plus 643 | 1.607 Euro |
| Ehepaar mit einem Kind | 964 plus 2 mal 643 | 2.250 Euro |
| Ehepaar mit zwei Kindern | 964 plus 3 mal 643 | 2.893 Euro |

## Steigt die Pauschale 2027?

Bis Ende Dezember 2026 haben wir keine neuen Beträge für die Steuer gefunden. Eine Erhöhung ist möglich, denn die Pauschale hängt am Gehalt der Bundesbeamten: Es sind 15 Prozent des Endgehalts in der Gruppe A 13.

Das Bundesverwaltungsamt nennt den Beschäftigten des Bundes seit Mai 2026 schon 1.074,62 Euro. Das Finanzamt NRW nennt für die Steuer weiter 964 Euro. Prüfen Sie den Betrag noch einmal, bevor Sie die Erklärung abgeben.

## Wann ist ein Umzug beruflich?

Das Finanzamt erkennt den Umzug in diesen Fällen an:

- Sie treten Ihre erste Stelle an, wechseln den Arbeitgeber oder werden versetzt.
- Sie sparen durch den Umzug mindestens eine Stunde Fahrzeit am Tag, Hin- und Rückweg zusammen.
- Der Umzug liegt vor allem im Interesse des Arbeitgebers, zum Beispiel beim Einzug in eine Dienstwohnung.
- Sie beenden eine doppelte Haushaltsführung und ziehen ganz an den Arbeitsort.

Ein Umzug, um ein Arbeitszimmer für das Homeoffice zu bekommen, zählt nicht. Das hat der Bundesfinanzhof am 5. Februar 2025 entschieden (VI R 3/23). Richten Sie am Arbeitsort eine zweite Wohnung ein, können Sie die Kosten nur einzeln ansetzen, nicht als Pauschale.

## Was kommt zur Pauschale dazu?

Die Pauschale deckt nur die sonstigen Kosten ab, zum Beispiel Trinkgelder, das Streichen der alten Wohnung und das Ummelden. Diese Kosten setzen Sie mit Belegen zusätzlich an:

| Kosten | Was zählt |
| --- | --- |
| Transport | Umzugsfirma, gemieteter Transporter oder [Beiladung](guide:beiladung) |
| Fahrten | Die Fahrt am Umzugstag und zur Wohnungssuche zwei Reisen allein oder eine zu zweit |
| Doppelte Miete | Für die alte Wohnung höchstens bis zum Ende der Kündigungsfrist, für die neue bis zu drei Monate, solange Sie dort noch nicht wohnen können |
| Makler | Nur für eine Mietwohnung, in ortsüblicher Höhe |

Möbel und das Renovieren der neuen Wohnung zählen nicht. Was ein Umzug kostet, steht unter [Was kostet ein Umzug?](guide:umzugskosten)

## Was bringt die Pauschale wirklich?

Die Pauschale wird nicht ausgezahlt. Sie zählt zu den Werbungskosten. Das Finanzamt zieht jedem Arbeitnehmer ohnehin 1.230 Euro im Jahr ab. Der Umzug wirkt sich erst aus, wenn alle Werbungskosten zusammen darüber liegen.

| Posten | Betrag |
| --- | --- |
| Pauschale für eine Person | 964 Euro |
| Transport mit Beleg | 900 Euro |
| Zusammen | 1.864 Euro |
| Davon über 1.230 Euro | 634 Euro |

Um diese 634 Euro sinkt Ihr Einkommen, auf das Sie Steuern zahlen. Haben Sie auch Fahrtkosten zur Arbeit, liegen Sie vielleicht schon ohne Umzug über der Grenze.

## So tragen Sie den Umzug ein

1. Notieren Sie den Grund und heben Sie den Nachweis auf, zum Beispiel den neuen Arbeitsvertrag.
2. Sammeln Sie die Belege für Transport, Fahrten, Miete und Makler.
3. Ziehen Sie ab, was der Arbeitgeber steuerfrei erstattet hat. Beides zusammen geht nicht.
4. Tragen Sie die Summe in der Anlage N bei den weiteren Werbungskosten ein.

## Zum zweiten Mal in fünf Jahren umgezogen?

Dann kann die Pauschale um 50 Prozent steigen. Bei beiden Umzügen müssen Sie vorher und nachher eine eigene Wohnung gehabt haben. Sicher ist der Zuschlag nicht: Das Finanzgericht Mecklenburg-Vorpommern hat ihn 2020 nach einem freiwilligen Wechsel des Arbeitgebers abgelehnt (3 K 75/18).

> **Hinweis:** Das ist eine allgemeine Information und keine Steuerberatung.
` },
  en: { slug: 'moving-allowance-germany-tax', title: 'German moving allowance 2026: €964, rules and examples', short: 'German moving allowance for tax', desc: 'The German moving allowance (Umzugskostenpauschale) is €964 for one person and €643 for each further one. Who gets it, what you add and where it goes.',
    answer: 'The German moving allowance (Umzugskostenpauschale) is €964 for one person and €643 for each further person in the household. It applies to moves for work since 1 March 2024, and you need no receipts for it. You claim the moving company, travel and double rent on top.',
    faq: [['How much is the moving allowance in 2026?', '€964 for one person and €643 for each further person in the household. If you had no home of your own before or after, it is €193. By the end of December 2026 we found no new amounts for 2027.'], ['Do I need receipts?', 'Not for the allowance itself. You must be able to prove the reason, for example with your new contract. For the moving company, travel and rent that you claim on top, you need receipts.'], ['Does it apply to a private move?', 'No. For a private move, 20 percent of the labour costs come straight off your tax, up to €4,000 a year. You need an invoice and have to pay by bank transfer.'], ['Can my employer pay it?', 'Yes. Your employer can refund moving costs free of tax, as far as you could have claimed them yourself. Whatever is refunded, you don\'t claim again.']],
    body: `
## How much is the German moving allowance?

| Who moves | Amount |
| --- | --- |
| You, with a home of your own before and after | €964 |
| Each further person in the household | €643 |
| You, without a home of your own before or after | €193 |
| Extra lessons for a child because of the move, with receipts | up to €1,286 |

The amounts apply if the day before your furniture is loaded is 1 March 2024 or later. They are in a letter from the Federal Ministry of Finance dated 28 December 2023. The official wage tax handbook for 2026 lists no newer one.

Further persons are a husband, wife or registered partner and unmarried children, including stepchildren and foster children. A partner you are not married to does not count.

| Household | Sum | Allowance |
| --- | --- | --- |
| One person | 964 | €964 |
| Married couple | 964 plus 643 | €1,607 |
| Couple with one child | 964 plus 2 times 643 | €2,250 |
| Couple with two children | 964 plus 3 times 643 | €2,893 |

## Will it go up in 2027?

By the end of December 2026 we found no new amounts for tax. A rise is possible, because the allowance follows the pay of federal civil servants: it is 15 percent of the top salary in grade A 13.

The Federal Office of Administration already gives federal staff a figure of €1,074.62 since May 2026. For tax, the tax office of North Rhine-Westphalia still names €964. Check the amount again before you hand in your return.

## When does a move count as work-related?

The tax office accepts the move in these cases:

- You start your first job, change employer or are transferred.
- The move saves you at least one hour of travel a day, there and back together.
- The move is mainly in your employer's interest, for example into a staff flat.
- You give up a second home and move to the place of work for good.

Moving to get a room for your home office does not count. The Federal Fiscal Court decided this on 5 February 2025 (VI R 3/23). If you set up a second home at your place of work, you can claim single costs only, not the allowance.

## What can you claim on top?

The allowance covers only the other costs, such as tips, painting the old flat and registering the new address. You claim these with receipts as well:

| Cost | What counts |
| --- | --- |
| Transport | A moving company, a rented van or a [shared van](guide:beiladung) |
| Travel | The trip on moving day and, to look for a flat, two trips alone or one for two people |
| Double rent | For the old flat until the notice period ends at the latest, for the new one up to three months while you can't live there yet |
| Agent | Only for a rented flat, at the usual local rate |

Furniture and decorating the new flat don't count. For the cost of a move, see [What does moving cost in Germany?](guide:umzugskosten)

## What is the allowance really worth?

Nobody pays you the allowance. It counts as a work expense. The tax office takes €1,230 a year off every employee's income anyway. The move only makes a difference once all your work expenses together are higher than that.

| Item | Amount |
| --- | --- |
| Allowance for one person | €964 |
| Transport with a receipt | €900 |
| Together | €1,864 |
| Above €1,230 | €634 |

Your taxable income goes down by these €634. If you also claim your way to work, you may be above the limit without the move.

## How to enter the move in your tax return

1. Write down the reason and keep the proof, for example your new contract.
2. Collect the receipts for transport, travel, rent and agent.
3. Take off whatever your employer refunded free of tax. You can't have both.
4. Enter the total in Anlage N, under the other work expenses (weitere Werbungskosten).

## Second move in five years?

Then the allowance can go up by 50 percent. For both moves you need a home of your own before and after. The extra is not certain: in 2020 the fiscal court of Mecklenburg-Western Pomerania refused it after someone changed employer by choice (3 K 75/18).

> **Please note:** This is general information and not tax advice.
` } },

{ id: 'checkliste', check: true, sources: src('bgb573c', 'bgb568', 'bgb126', 'be', 'tkg60', 'post', 'bnetza', 'bmg17', 'bmg19', 'hgb451f', 'fzv15', 'rund', 'bgb616', 'frei'),
  de: { slug: 'umzug-checkliste', title: 'Umzug Checkliste mit Terminen, zum Abhaken und als PDF', short: 'Umzug Checkliste', desc: 'Umzug Checkliste zum Abhaken: Umzugstag eingeben, eigene Fristen für Kündigung, Halteverbot, Post und Anmeldung sehen. Kostenlos als PDF, ohne Anmeldung.',
    answer: 'Beginnen Sie drei Monate vorher mit der Kündigung und den Angeboten. Vier bis sechs Wochen vorher beantragen Sie das Halteverbot und die Nachsendung der Post. Nach dem Einzug haben Sie zwei Wochen Zeit, sich anzumelden.',
    faq: [['Wann sollte ich mit der Umzugsplanung anfangen?', 'Drei Monate vorher. So lange dauert in der Regel auch die Kündigungsfrist für Ihre Mietwohnung.'], ['Wie schnell muss ich mich ummelden?', 'Innerhalb von zwei Wochen nach dem Einzug. Sie brauchen dafür eine Bestätigung Ihres Vermieters, die Wohnungsgeberbestätigung.'], ['Was passiert mit meinem Internetvertrag?', 'Der Anbieter muss die Leistung in der neuen Wohnung weiter liefern, wenn er sie dort anbietet. Kann er das nicht, dürfen Sie mit einem Monat Frist kündigen.'], ["Gibt es die Umzug Checkliste als PDF?","Ja. Sie laden die Checkliste oben auf dieser Seite kostenlos und ohne Anmeldung als PDF herunter. Mit Ihren eigenen Terminen drucken Sie sie direkt aus dem Browser."]],
    body: `
## Was gehört auf eine Umzug Checkliste?

Eine Umzug Checkliste hat sechs Abschnitte: drei Monate vorher Kündigung und Angebote, vier bis sechs Wochen vorher Halteverbot und Nachsendeauftrag, zwei Wochen vorher Packen, am Tag davor die letzten Kontrollen, am Umzugstag die Übergabe und nach dem Einzug die Anmeldung innerhalb von zwei Wochen. Geben Sie oben Ihren Umzugstag ein, dann steht an jedem Abschnitt Ihr eigenes Datum.

## Drei Monate vorher

[ ] Umzugstag festlegen
[ ] Mietvertrag schriftlich kündigen, spätestens am dritten Werktag des Monats
[ ] Neuen Mietvertrag prüfen und Geld für die Kaution einplanen
[ ] Umfang schätzen: Möbel, Kartons, Kubikmeter
[ ] Mindestens drei Angebote einholen oder [Beiladung](guide:beiladung) prüfen
[ ] Urlaub für den Umzugstag beantragen
[ ] Aussortieren: verkaufen, verschenken, Sperrmüll anmelden

Kündigen Sie bis zum dritten Werktag im Januar, endet der Vertrag Ende März. So steht es im Bürgerlichen Gesetzbuch. Der Brief muss bis dahin beim Vermieter sein. Das Gesetz verlangt die Schriftform, also in der Regel Papier mit Ihrer Unterschrift. Eine einfache E-Mail reicht nicht.

## Vier bis sechs Wochen vorher

[ ] [Halteverbotszone](guide:halteverbot) beantragen, in Berlin dauert das etwa vier Wochen
[ ] Internetanbieter über den Umzug informieren
[ ] Nachsendeauftrag bei der Post stellen, spätestens fünf Werktage vorher
[ ] Strom und Gas für die neue Wohnung abschließen, alte Verträge kündigen oder mitnehmen
[ ] Klären, was in beiden Wohnungen renoviert oder repariert werden muss
[ ] Kartons, Decken und Klebeband besorgen
[ ] Helfer fragen und Aufgaben verteilen

Strom können Sie nicht rückwirkend anmelden. Schließen Sie den Vertrag für die neue Wohnung vor dem Einzug ab, sonst landen Sie in der Grundversorgung. Darauf weist die Bundesnetzagentur hin.

## Zwei Wochen vorher

[ ] Alles packen, was Sie nicht täglich brauchen
[ ] Kartons mit Zimmer und Inhalt beschriften
[ ] Möbel ausmessen: Passt der Schrank durch das Treppenhaus?
[ ] Termin für die Übergabe der alten Wohnung machen
[ ] Plan zeichnen: Welches Möbelstück kommt wohin?
[ ] Hausratversicherung über den Umzug informieren
[ ] Vorräte und Tiefkühlware aufbrauchen
[ ] Neue Adresse mitteilen, siehe Adressliste weiter unten

## Am Tag davor

[ ] [Kühlschrank](guide:kuehlschrank) abtauen
[ ] [Waschmaschine sichern](guide:waschmaschine) und Wasser ablassen
[ ] Wichtige Papiere, Schmuck und Ladegeräte in eine eigene Tasche
[ ] Tasche für die erste Nacht packen: Bettwäsche, Handtücher, Zahnbürste, Toilettenpapier
[ ] Werkzeug, Lampe und Müllbeutel griffbereit legen
[ ] Telefonnummern von Transporteur, Helfern und Vermieter notieren
[ ] Essen und Getränke für die Helfer einkaufen
[ ] Prüfen, ob die Halteverbotsschilder stehen

## Am Umzugstag

[ ] Böden und Treppenhaus schützen
[ ] Zählerstände in beiden Wohnungen fotografieren
[ ] Keller, Dachboden, Balkon und Briefkasten kontrollieren
[ ] Übergabeprotokoll ausfüllen und unterschreiben lassen
[ ] Alle Schlüssel übergeben und die Anzahl ins Protokoll schreiben
[ ] Möbel beim Ausladen auf Schäden prüfen
[ ] Schäden sofort notieren und fotografieren

> **Schäden melden:** Sichtbare Schäden spätestens am Tag nach der Lieferung, versteckte Schäden innerhalb von 14 Tagen.

## Nach dem Einzug

[ ] Innerhalb von zwei Wochen beim Bürgeramt anmelden
[ ] Bestätigung des Vermieters mitnehmen
[ ] Zählerstände an die Versorger melden
[ ] Namen an Klingel und Briefkasten anbringen
[ ] Rechnungen für die Steuer aufheben
[ ] Beim alten Vermieter nach der Kaution fragen

## Adressänderung beim Umzug: Wer braucht die neue Adresse?

[ ] Bürgeramt, für Anmeldung und Personalausweis
[ ] Zulassungsbehörde, wenn Sie ein Auto haben
[ ] Rundfunkbeitrag
[ ] Arbeitgeber, Schule, Hochschule oder Kita
[ ] Bank und Versicherungen
[ ] Krankenkasse und Arztpraxen
[ ] Mobilfunk, Abos, Vereine und Onlineshops
[ ] Stadt oder Gemeinde, wenn Sie Hundesteuer zahlen
[ ] Familie und Freunde

Welche Fristen gelten und welche Unterlagen Sie brauchen, steht unter [Was muss ich alles ummelden?](guide:ummelden) Ziehen Sie ins Ausland, melden Sie sich in Deutschland ab: frühestens eine Woche vor dem Auszug, spätestens zwei Wochen danach.

## Die wichtigsten Fristen auf einen Blick

| Was | Frist | Grundlage |
| --- | --- | --- |
| Wohnung kündigen | bis zum dritten Werktag, zum Ende des übernächsten Monats | § 573c BGB |
| Halteverbot in Berlin | vier bis sechs Wochen vorher | Service-Portal Berlin |
| Nachsendeauftrag | spätestens fünf Werktage vorher | Deutsche Post |
| Stromvertrag für die neue Wohnung | vor dem Einzug | Bundesnetzagentur |
| Sichtbare Schäden melden | bis zum Tag nach der Lieferung | § 451f HGB |
| Versteckte Schäden melden | 14 Tage | § 451f HGB |
| Anmelden | zwei Wochen nach dem Einzug | § 17 BMG |
| Internetvertrag, wenn der Anbieter nicht liefern kann | ein Monat Kündigungsfrist | § 60 TKG |

## Was packt man beim Umzug zuerst?

Packen Sie zuerst, was Sie am seltensten brauchen: Keller, Dachboden, Bücher, Dekoration und Kleidung für die andere Jahreszeit. Küche, Bad und Bettzeug kommen zuletzt. Schwere Dinge wie Bücher gehören in kleine Kartons, leichte Dinge in große.

## Kleiner Umzug: Was fällt weg?

Bei einem WG-Zimmer oder wenigen Möbeln wird die Liste kürzer. Für ein Sofa, ein Bett und ein paar Kartons brauchen Sie selten einen ganzen Transporter. Oft reicht eine [Beiladung](guide:beiladung), und eine Halteverbotszone ist meist nicht nötig. Kündigung, Anmeldung und Adressänderung bleiben gleich. Wie viel Platz Ihre Möbel brauchen, zeigt der [Umzugsrechner](page:calc).

## Umzug mit Kindern oder Haustieren

Suchen Sie einen neuen Platz in Kita oder Schule, sobald die neue Adresse feststeht. Organisieren Sie für den Umzugstag jemanden, der auf Kinder und Tiere aufpasst. Packen Sie Spielzeug, Futter und Medikamente in eine Tasche, die bei Ihnen bleibt. Richten Sie das Kinderzimmer als Erstes ein.

## Gibt es Sonderurlaub für den Umzug?

Einen gesetzlichen Anspruch auf Sonderurlaub für den Umzug gibt es in Deutschland nicht. Bezahlt frei bekommen Sie in der Regel nur, wenn es im Arbeitsvertrag, im Tarifvertrag oder in einer Betriebsvereinbarung steht oder im Betrieb üblich ist. Im öffentlichen Dienst ist es ein Arbeitstag, wenn Sie aus dienstlichem oder betrieblichem Grund an einen anderen Ort ziehen (§ 29 TVöD). Beim privaten Umzug fragen Sie Ihren Arbeitgeber früh oder nehmen Urlaub.
` },
  en: { slug: 'moving-checklist-germany', title: 'Moving checklist for Germany with your own dates and PDF', short: 'Moving checklist', desc: 'Moving checklist for Germany: enter your moving day and see your own deadlines for notice, no-parking zone, mail and Anmeldung. Free PDF, no sign-up.',
    answer: 'Start three months ahead with your notice and quotes. Four to six weeks ahead, apply for a no-parking zone and mail forwarding. After you move in, you have two weeks to register your address (Anmeldung).',
    faq: [['How long do I have for the Anmeldung?', 'Two weeks after you move in. You need a confirmation from your landlord, called Wohnungsgeberbestätigung.'], ['When do I have to give notice on my flat?', 'By the third working day of a month, for the end of the month after next. In practice that is about three months.'], ['What happens to my internet contract?', 'Your provider has to keep supplying you at the new address if it offers the service there. If it can\'t, you can cancel with one month\'s notice.'], ["Is there a PDF of the moving checklist?","Yes. You can download it at the top of this page, free and without signing up. To print it with your own dates, use the print button."]],
    body: `
## What belongs on a moving checklist?

A moving checklist covers six stages: giving notice and getting quotes three months before, the no-parking zone and mail forwarding four to six weeks before, packing two weeks before, the last checks on the day before, the handover on moving day, and registering your new address within two weeks. Enter your moving day above and each stage shows your own date.

## Three months before

[ ] Fix the moving day
[ ] Give written notice on your flat, no later than the third working day of the month
[ ] Check the new rental contract and set money aside for the deposit
[ ] Estimate how much you have: furniture, boxes, cubic metres
[ ] Get at least three quotes, or look at a [shared van](guide:beiladung)
[ ] Ask for the day off
[ ] Sort things out: sell, give away, book bulky waste collection

If you give notice by the third working day of January, the contract ends at the end of March. This is set out in the German Civil Code. The letter has to reach the landlord by then. The law asks for written form, which usually means paper with your signature. A plain email is not enough.

## Four to six weeks before

[ ] Apply for a [no-parking zone](guide:halteverbot), which takes about four weeks in Berlin
[ ] Tell your internet provider about the move
[ ] Order mail forwarding (Nachsendeauftrag), at least five working days ahead
[ ] Sign electricity and gas contracts for the new flat, cancel the old ones or take them along
[ ] Settle what has to be painted or repaired in both flats
[ ] Get boxes, blankets and tape
[ ] Ask friends to help and share out the jobs

You can't register for electricity in arrears. Sign the contract for the new flat before you move in, or you end up with the local default supplier (Grundversorgung). The Federal Network Agency points this out.

## Two weeks before

[ ] Pack everything you don't use every day
[ ] Write the room and contents on each box
[ ] Measure the furniture: does the wardrobe fit through the stairwell?
[ ] Arrange a date to hand over the old flat
[ ] Draw a plan: which piece of furniture goes where?
[ ] Tell your home contents insurer about the move
[ ] Use up supplies and frozen food
[ ] Pass on your new address, see the address list below

## The day before

[ ] Defrost the [fridge](guide:kuehlschrank)
[ ] [Secure the washing machine](guide:waschmaschine) and drain the water
[ ] Put papers, jewellery and chargers in a bag of their own
[ ] Pack a bag for the first night: bedding, towels, toothbrush, toilet paper
[ ] Keep tools, a lamp and bin bags within reach
[ ] Write down the phone numbers of the mover, the helpers and the landlord
[ ] Buy food and drinks for the helpers
[ ] Check that the no-parking signs are up

## On the day

[ ] Protect the floors and the stairwell
[ ] Photograph the meters in both flats
[ ] Check the cellar, attic, balcony and letterbox
[ ] Fill in the handover record (Übergabeprotokoll) and have it signed
[ ] Hand over all keys and write the number in the record
[ ] Check the furniture for damage as it is unloaded
[ ] Write down and photograph any damage at once

> **Reporting damage:** visible damage by the day after delivery, hidden damage within 14 days.

## After you move in

[ ] Register at the Bürgeramt within two weeks (Anmeldung)
[ ] Take the landlord's confirmation with you
[ ] Send the meter readings to the suppliers
[ ] Put your name on the bell and letterbox
[ ] Keep the invoices for your tax return
[ ] Ask your old landlord about the deposit

## Change of address: who needs to know?

[ ] Bürgeramt, for your registration and ID card
[ ] Vehicle registration office, if you have a car
[ ] Broadcasting fee (Rundfunkbeitrag)
[ ] Employer, school, university or nursery
[ ] Bank and insurers
[ ] Health insurer and doctors
[ ] Mobile phone, subscriptions, clubs and online shops
[ ] Town or city, if you pay dog tax
[ ] Family and friends

The deadlines and papers for each are in [Who to tell when you move](guide:ummelden). If you move abroad, deregister in Germany: one week before you move out at the earliest, two weeks after at the latest.

## The deadlines at a glance

| What | Deadline | Source |
| --- | --- | --- |
| Give notice on the flat | by the third working day, for the end of the month after next | § 573c BGB |
| No-parking zone in Berlin | four to six weeks before | Berlin service portal |
| Mail forwarding | at least five working days before | Deutsche Post |
| Electricity contract for the new flat | before you move in | Federal Network Agency |
| Report visible damage | by the day after delivery | § 451f HGB |
| Report hidden damage | 14 days | § 451f HGB |
| Register your address | two weeks after moving in | § 17 BMG |
| Internet contract, if the provider can't deliver | one month's notice | § 60 TKG |

## What should you pack first when moving?

Pack what you need least often first: cellar, attic, books, decorations and clothes for the other season. The kitchen, bathroom and bedding come last. Heavy things such as books go in small boxes, light things in large ones.

## Small move: what can you leave out?

For a student room or a few pieces of furniture, the list gets shorter. A sofa, a bed and a few boxes rarely need a whole van. A [shared van](guide:beiladung) is often enough, and you usually don't need a no-parking zone. Notice, registration and the change of address stay the same. The [moving calculator](page:calc) shows how much space your furniture takes.

## Moving with children or pets

Look for a new nursery or school place as soon as you know the new address. Find someone to look after children and animals on moving day. Pack toys, food and medicine in a bag that stays with you. Set up the children's room first.

## Do you get a day off work for moving in Germany?

There is no general legal right to a paid day off for a move in Germany. You usually get one only if your contract, a collective agreement or a works agreement says so, or if it is common practice in the company. In the public service, it is one working day if you move to another town for work (section 29 of the TVöD). For a private move, ask your employer early or take holiday.
` } },

{ id: 'halteverbot', sources: src('be', 'hh', 'k', 'le', 'st', 'ki'),
  de: { slug: 'halteverbotszone-umzug', title: 'Halteverbotszone für den Umzug beantragen: Kosten und Fristen', short: 'Halteverbotszone für den Umzug', desc: 'Halteverbotszone für den Umzug beantragen: Gebühren und Fristen für Berlin, Hamburg, Köln, Leipzig, Stuttgart und Kiel aus den Angaben der Städte.',
    answer: 'Eine Halteverbotszone beantragen Sie bei der Straßenverkehrsbehörde Ihrer Stadt. Planen Sie je nach Stadt zwei bis vier Wochen ein. Die Gebühr beginnt in Kiel bei 15 Euro und in Berlin bei 21 Euro. Schilder und Aufbau kosten extra.',
    faq: [['Wie lange vorher muss ich eine Halteverbotszone beantragen?', 'Hamburg verlangt mindestens 14 Tage, Stuttgart zwei Wochen. Köln empfiehlt drei Wochen. In Berlin dauert die Bearbeitung etwa vier Wochen.'], ['Wann müssen die Schilder stehen?', 'In Hamburg, Köln und Leipzig vier Tage vorher, in Stuttgart und Kiel mindestens drei volle Tage vorher.'], ['Darf ich ein falsch geparktes Auto abschleppen lassen?', 'Rufen Sie die Polizei oder das Ordnungsamt. Voraussetzung ist, dass die Zone genehmigt ist und die Schilder rechtzeitig standen. Einen Anspruch darauf haben Sie nicht überall: Leipzig schließt ihn ausdrücklich aus.']],
    body: `
## Wie bekommt man ein Halteverbot in Berlin?

Ein Halteverbot in Berlin beantragen Sie bei der Straßenverkehrsbehörde des Bezirks, in dem die Zone liegt. Die Genehmigung kostet ab 21 Euro und dauert etwa vier Wochen. Die Schilder mieten Sie bei einer Firma für Verkehrssicherung, oder die Umzugsfirma übernimmt das.

## Kosten und Fristen nach Stadt

Alle Angaben stammen von den Seiten der Städte. Geprüft am {{checked}}.

| Stadt | Gebühr der Stadt | Antrag | Schilder aufstellen |
| --- | --- | --- | --- |
| Berlin | ab 21 Euro | etwa 4 Wochen Bearbeitung | nicht angegeben |
| Hamburg | 30 bis 200 Euro | mindestens 14 Tage vorher | mindestens 4 Tage vorher |
| Köln | 36 Euro für den ersten Tag, 18 Euro je weiterer Tag | möglichst 3 Wochen vorher | 4 Tage vorher |
| Leipzig | ab 32 Euro | etwa 14 Arbeitstage Bearbeitung | spätestens 4 Tage vorher |
| Stuttgart | in der Regel 30 bis 100 Euro | mindestens 2 Wochen vorher | mindestens 3 volle Tage vorher |
| Kiel | 15 Euro | mindestens 1 Woche vor dem Aufstellen | mindestens 3 volle Tage vorher |

Weitere Städte stehen auf der Seite [Umzug in Ihrer Stadt](page:cities). Ihre Stadt fehlt auch dort? Suchen Sie nach dem Namen der Stadt und „Haltverbot Umzug“. Zuständig ist die Straßenverkehrsbehörde.

## So gehen Sie vor

1. **Antrag stellen.** Sie geben Adresse, Datum, Uhrzeit und Länge der Zone an. In vielen Städten geht das online.
2. **Schilder besorgen.** Die Behörde erteilt nur die Genehmigung. Schilder leihen Sie bei einer Firma für Verkehrssicherung. Viele Umzugsfirmen übernehmen das.
3. **Schilder aufstellen.** Halten Sie die Frist Ihrer Stadt ein.
4. **Kennzeichen notieren.** Schreiben Sie auf, welche Autos beim Aufstellen dort stehen. Stuttgart und Leipzig verlangen das ausdrücklich.
5. **Schilder zurückgeben**, sobald der Umzug vorbei ist.

## Was tun, wenn trotzdem jemand parkt?

Rufen Sie die Polizei oder das Ordnungsamt. Zeigen Sie die Genehmigung und Ihre Liste mit den Kennzeichen. Die Stadt Stuttgart weist darauf hin: Standen die Schilder zu kurz, trägt der Antragsteller die Kosten für das Abschleppen.

> **Selbst gemachte Schilder gelten nicht.** Ein Zettel oder zwei Stühle auf der Straße sperren keinen Parkplatz. Ohne Genehmigung muss niemand Ihre Absperrung beachten.

## Selbst beantragen oder eine Firma beauftragen?

Wenn Sie Zeit haben, stellen Sie den Antrag selbst und leihen nur die Schilder. Muss es schnell gehen, übernimmt ein Schilderdienst beides. Fragen Sie auch Ihre Umzugsfirma nach dem Preis und vergleichen Sie.

## Brauche ich das für ein paar Möbel?

Oft nicht. Für ein Sofa reicht häufig ein kurzer Halt. Nötig wird die Zone, wenn der Wagen länger steht oder in Ihrer Straße nie etwas frei ist. Klären Sie das bei einer [Beiladung](guide:beiladung) mit der Transportfirma. Sie weiß, wie groß der Wagen ist und wie lange er hält.

Alle Termine rund um den Umzug finden Sie in der [Umzug Checkliste](guide:checkliste).
` },
  en: { slug: 'no-parking-zone-moving-germany', title: 'Halteverbot: get a no-parking zone for your move in Germany', short: 'No-parking zone (Halteverbot)', desc: 'How to get a Halteverbotszone for your move: fees and deadlines for Berlin, Hamburg, Cologne, Leipzig, Stuttgart and Kiel, taken from the cities themselves.',
    answer: 'You apply for a no-parking zone (Halteverbotszone) at your city\'s road traffic office. Allow two to four weeks, depending on the city. The fee starts at €15 in Kiel and €21 in Berlin. The signs cost extra.',
    faq: [['How far ahead do I have to apply?', 'Hamburg asks for at least 14 days, Stuttgart for two weeks. Cologne recommends three weeks. In Berlin it takes about four weeks.'], ['When do the signs have to be up?', 'Four days before in Hamburg, Cologne and Leipzig. At least three full days before in Stuttgart.'], ['What does Halteverbot mean?', 'It means no stopping. For a move, the city lets you close a stretch of kerb for a few hours so the van can stop there.']],
    body: `
## How do you get a Halteverbot in Berlin?

For a Halteverbot in Berlin, you apply to the road traffic office (Straßenverkehrsbehörde) of the district where the zone will be. The permit costs from €21 and takes about four weeks. You rent the signs from a traffic safety company, or your mover does this for you.

## Fees and deadlines by city

All figures come from the cities' own websites. Checked on {{checked}}.

| City | City fee | Apply | Put up signs |
| --- | --- | --- | --- |
| Berlin | from €21 | takes about 4 weeks | not stated |
| Hamburg | €30 to €200 | at least 14 days before | at least 4 days before |
| Cologne | €36 for the first day, €18 for each further day | 3 weeks before if possible | 4 days before |
| Leipzig | from €32 | takes about 14 working days | 4 days before at the latest |
| Stuttgart | usually €30 to €100 | at least 2 weeks before | at least 3 full days before |
| Kiel | €15 | at least 1 week before the signs go up | at least 3 full days before |

More cities are on the page [moving in German cities](page:cities). Your city isn't there either? Search for its name and "Haltverbot Umzug". The office in charge is the Straßenverkehrsbehörde.

## Step by step

1. **Apply.** You give the address, date, time and length of the zone. Many cities let you do this online.
2. **Get the signs.** The office only gives permission. You rent the signs from a traffic safety company. Many movers do this for you.
3. **Put up the signs.** Keep to your city's deadline.
4. **Write down number plates.** Note which cars are parked there when the signs go up. Stuttgart and Leipzig ask for this.
5. **Return the signs** once you have moved.

## What if someone still parks there?

Call the police or the public order office (Ordnungsamt). Show the permit and your list of number plates. The city of Stuttgart points out that if the signs were not up long enough, you pay for the towing yourself.

> **Home-made signs don't count.** A note or two chairs in the road do not reserve a space. Without a permit, nobody has to respect your barrier.

## Apply yourself or pay a company?

If you have time, apply yourself and rent only the signs. If you are in a hurry, a sign service does both. Ask your moving company for a price as well and compare.

## Do I need one for a few pieces of furniture?

Often not. For a sofa, a short stop is usually enough. You need the zone if the van will stand there for longer or your street is always full. With a [shared van](guide:beiladung), ask the mover. They know how big the van is and how long it will stop.

All the other dates are in the [moving checklist](guide:checkliste).
` } },

{ id: 'klavier', world: true, howto: true, sources: src('kpankow', 'kberlin', 'kumzb', 'kmeister', 'krothe', 'khaus', 'kgallery', 'khire', 'kposte', 'kb1', 'ku1', 'kyus', 'kgb1', 'kd274', 'kpta', 'ksteinuk', 'kbonedo', 'kswiss', 'kbdk', 'kpetrof', 'kbdkluft', 'hgb451e', 'hgb451f'),
  de: { slug: 'klaviertransport-kosten', title: 'Klaviertransport: Kosten für Klavier und Flügel', short: 'Was kostet ein Klaviertransport?', desc: 'Klaviertransport Kosten: in der Stadt etwa 120 bis 350 Euro, je Etage 25 bis 100 Euro mehr. Mit Preistabelle, Gewichten, Ablauf in sieben Schritten und Haftung.',
    answer: 'Ein Klaviertransport kostet innerhalb der Stadt etwa 120 bis 350 Euro, wenn das Klavier im Erdgeschoss steht. Je Etage ohne Aufzug kommen meist 25 bis 100 Euro dazu. Quer durch Deutschland nimmt eine Klavierwerkstatt als Beiladung 420 Euro. Ein Flügel kostet mehr.',
    faq: [['Was kostet es, ein Klavier in den dritten Stock zu tragen?', 'Ohne Aufzug nennen die Anbieter 25 bis 100 Euro je Etage. Bei drei Etagen sind das 75 bis 300 Euro zusätzlich zum Transport.'], ['Wie viele Leute braucht man für ein Klavier?', 'Umzugsfirmen kommen meist mit zwei bis drei Trägern für ein Klavier und drei bis vier für einen Flügel. Ein Klavier wiegt etwa 200 bis 250 kg.'], ['Muss man ein Klavier nach dem Transport stimmen?', 'Ja, aber erst nach einigen Wochen. Vorher muss sich das Instrument an die Luft im neuen Raum gewöhnen.'], ['Kann ein Klavier als Beiladung mitfahren?', 'Ja. Es braucht etwa 1,5 m³. Sagen Sie dem Transporteur vorher, dass es ein Klavier ist, damit er genug Leute und Gurte mitbringt.']],
    body: `
## Was kostet ein Klaviertransport in der Stadt?

Für ein Klavier im Erdgeschoss nennen die Anbieter etwa 120 bis 350 Euro. Ein Flügel kostet etwa 250 bis 700 Euro, denn Beine und Pedale müssen abgebaut werden.

| Quelle | Klavier | Flügel | Je Etage ohne Aufzug |
| --- | --- | --- | --- |
| Umzugsfirma in Berlin-Pankow | ab 132 Euro | ab 282 Euro | 34 Euro |
| klaviertransport-in-berlin.de | 150 bis 350 Euro | 250 bis 550 Euro | 30 bis 80 Euro |
| umzug-berlin.de | 160 bis 280 Euro | 280 bis 700 Euro | 50 bis 100 Euro |
| meister-job.de | 120 bis 180 Euro | 280 bis 700 Euro | 25 bis 100 Euro |

Ein Beispiel mit den Preisen aus Pankow: Das Klavier steht im zweiten Stock ohne Aufzug und kommt ins Erdgeschoss. Das sind 132 Euro plus 2 mal 34 Euro, also 200 Euro.

## Was kostet der Transport über eine lange Strecke?

Hier lohnt sich die Beiladung. Die Klavierwerkstatt Rothe Piano nimmt für ein Klavier als Beiladung 420 Euro innerhalb Deutschlands. Dazu kommen 75 Euro je Etage. Ein Flügel bis 200 cm kostet 480 Euro und 95 Euro je Etage.

Wer allein fährt, zahlt nach Kilometern. Hausjournal und meister-job.de nennen 1 bis 2 Euro je Kilometer. Wie das Mitfahren funktioniert, steht im Ratgeber [Beiladung](guide:beiladung).

## Was kostet es in anderen Ländern?

| Land | Transport in der Nähe | Quelle |
| --- | --- | --- |
| Großbritannien | 150 bis 400 Pfund | The Piano Gallery |
| USA | Klavier etwa 330 Dollar, Flügel etwa 525 Dollar | HireAHelper |
| Frankreich | Klavier 300 bis 900 Euro, dazu 75 Euro je Etage | La Poste |

## Wie schwer ist ein Klavier?

| Instrument | Gewicht |
| --- | --- |
| Klavier Yamaha b1, 110 cm hoch | 200 kg |
| Klavier Yamaha U1, 121 cm hoch | 228 kg |
| Klavier Yamaha YUS5, 131 cm hoch | 253 kg |
| Flügel Yamaha GB1K, 151 cm lang | 261 kg |
| Konzertflügel Steinway D-274, 274 cm lang | 500 kg |

Der Schwerpunkt liegt beim Klavier weit hinten, weil dort der Eisenrahmen sitzt. Darum kippt es leicht nach hinten.

## Selbst transportieren oder eine Firma holen?

Holen Sie eine Firma, die Klaviere transportiert. Der britische Verband der Klavierstimmer rät dazu bei jedem Klavier, Steinway ebenso. Meist kommen zwei bis drei Träger für ein Klavier und drei bis vier für einen Flügel. Wer es trotzdem selbst macht, braucht laut bonedo am besten vier Personen, und Treppen sind dann keine gute Idee.

## So läuft der Transport ab

1. **Messen.** Notieren Sie Höhe, Breite und Tiefe des Klaviers. Messen Sie auch Türen, Flure und die engste Stelle der Treppe.
2. **Alles angeben.** Nennen Sie Hersteller, Modell, Stockwerke, Aufzug und den Weg bis zum Wagen. Danach richtet sich der Preis.
3. **Platz vor der Tür sichern.** Ein kurzer Weg spart Zeit. In der Stadt hilft eine [Halteverbotszone](guide:halteverbot).
4. **Deckel schließen.** Schließen Sie den Tastendeckel ab oder kleben Sie ihn vorsichtig zu.
5. **Einpacken.** Decken und Kantenschutz schützen das Gehäuse. Beim Flügel kommen Beine, Pedale und Deckel ab, dann wird er hochkant auf ein Brett gestellt.
6. **Auf den Roller stellen.** Die kleinen Rollen am Klavier taugen nicht für den Transport. Das Klavier wird angehoben und auf ein Rollbrett gesetzt.
7. **Im Wagen festzurren.** Das Klavier steht an der Wand des Laderaums und wird mit Gurten gesichert.

> **Gut zu wissen:** Ob ein Klavier auf dem Rücken liegen darf, sehen Fachleute verschieden. Schweizer Klavierträger halten es für sicher. Überlassen Sie das der Firma und legen Sie es nicht selbst hin.

## Wann muss das Klavier gestimmt werden?

Nach einigen Wochen. So lange braucht das Instrument, um sich an die Luft im neuen Raum zu gewöhnen. Der Bundesverband Klavier rät zu dieser Pause, der Hersteller Petrof nennt etwa sechs Wochen. Das Stimmen kostet laut meister-job.de 80 bis 120 Euro, in Berlin laut umzug-berlin.de 110 bis 180 Euro.

Gut für das Klavier sind 20 bis 22 Grad und 45 bis 60 Prozent Luftfeuchte.

## Wer zahlt bei einem Schaden?

In Deutschland haftet die Umzugsfirma mit höchstens 620 Euro je Kubikmeter Laderaum. Ein Klavier braucht etwa 1,5 m³, das wären 930 Euro. Für ein gutes Instrument reicht das nicht. Fragen Sie vor dem Auftrag nach einer Versicherung über den vollen Wert.

- Machen Sie vorher Fotos von allen Seiten.
- Sichtbare Schäden melden Sie spätestens am Tag nach der Lieferung.
- Für versteckte Schäden haben Sie 14 Tage Zeit.
` },
  en: { slug: 'piano-moving-cost', title: 'Piano moving cost: prices for uprights and grands', short: 'What does it cost to move a piano?', desc: 'Piano moving cost: about €120 to €350 within a German city, plus €25 to €100 per floor. With prices from the UK, USA and France, weights and seven steps.',
    answer: 'Moving an upright piano within a German city costs about €120 to €350 if it stands on the ground floor. Each floor without a lift usually adds €25 to €100. Across Germany, a piano workshop charges €420 in a shared van. A grand piano costs more.',
    faq: [['What does it cost to carry a piano to the third floor?', 'Without a lift, German providers name €25 to €100 per floor. For three floors that is €75 to €300 on top of the transport.'], ['How many people does it take to move a piano?', 'Movers usually send two or three people for an upright and three or four for a grand. An upright weighs about 200 to 250 kg.'], ['Does a piano need tuning after a move?', 'Yes, but only after a few weeks. First the instrument has to get used to the air in the new room.'], ['Can a piano travel in a shared van?', 'Yes. It takes about 1.5 m³. Tell the mover beforehand that it is a piano, so that they bring enough people and straps.']],
    body: `
## What does it cost to move a piano within a city?

For an upright piano on the ground floor, German providers name about €120 to €350. A grand piano costs about €250 to €700, because the legs and pedals have to come off.

| Source | Upright | Grand | Per floor without a lift |
| --- | --- | --- | --- |
| Mover in Berlin-Pankow | from €132 | from €282 | €34 |
| klaviertransport-in-berlin.de | €150 to €350 | €250 to €550 | €30 to €80 |
| umzug-berlin.de | €160 to €280 | €280 to €700 | €50 to €100 |
| meister-job.de | €120 to €180 | €280 to €700 | €25 to €100 |

An example with the prices from Pankow: the piano is on the second floor without a lift and goes to a ground floor. That is €132 plus 2 times €34, so €200.

## What does a long distance cost?

This is where a shared van pays off. The piano workshop Rothe Piano charges €420 for an upright in a shared van within Germany. Each floor adds €75. A grand piano of up to 200 cm costs €480 and €95 per floor.

If the piano travels alone, you pay by the kilometre. Hausjournal and meister-job.de name €1 to €2 per kilometre. How sharing works is in our guide to [shared vans](guide:beiladung).

## What does it cost in other countries?

| Country | Local move | Source |
| --- | --- | --- |
| United Kingdom | £150 to £400 | The Piano Gallery |
| USA | upright about $330, grand about $525 | HireAHelper |
| France | upright €300 to €900, plus €75 per floor | La Poste |

## How heavy is a piano?

| Instrument | Weight |
| --- | --- |
| Upright Yamaha b1, 110 cm high | 200 kg |
| Upright Yamaha U1, 121 cm high | 228 kg |
| Upright Yamaha YUS5, 131 cm high | 253 kg |
| Grand Yamaha GB1K, 151 cm long | 261 kg |
| Concert grand Steinway D-274, 274 cm long | 500 kg |

An upright has its weight far at the back, because that is where the iron frame sits. So it tips backwards easily.

## Do it yourself or hire a mover?

Hire a company that moves pianos. The British Pianoforte Tuners' Association recommends it for every piano, and so does Steinway. Usually two or three people come for an upright and three or four for a grand. If you still do it yourself, the magazine bonedo says four people are best, and then stairs are not a good idea.

## How a piano is moved

1. **Measure.** Write down the height, width and depth of the piano. Measure doors, hallways and the tightest spot on the stairs too.
2. **Give all the details.** Name the maker, model, floors, lift and the distance to the van. The price depends on them.
3. **Keep a space free at the door.** A short way saves time. In German cities a [no-parking zone](guide:halteverbot) helps.
4. **Close the lid.** Lock the lid over the keys or tape it shut with care.
5. **Wrap it.** Blankets and edge guards protect the case. On a grand, the legs, pedals and lid come off, then it is stood on its side on a board.
6. **Put it on a dolly.** The small castors on a piano are no use for transport. The piano is lifted and set on a dolly.
7. **Strap it down in the van.** The piano stands against the wall of the van and is held by straps.

> **Good to know:** Experts disagree on whether an upright may lie on its back. Swiss piano movers call it safe. Leave that to the company and don't lay it down yourself.

## When does the piano need tuning?

After a few weeks. The instrument needs that long to get used to the air in the new room. The German piano association advises this break, and the maker Petrof names about six weeks. Tuning costs €80 to €120 according to meister-job.de, and €110 to €180 in Berlin according to umzug-berlin.de.

A piano likes 20 to 22 °C and 45 to 60 percent humidity.

## Who pays for damage?

In Germany, a moving company is liable for up to €620 per cubic metre of space in the van. An upright takes about 1.5 m³, which makes €930. That is not enough for a good instrument. Ask for insurance over the full value before you book.

- Take photos of every side beforehand.
- Report visible damage on the day after delivery at the latest.
- For hidden damage you have 14 days.
` } },

{ id: 'waschmaschine', world: true, howto: true, sources: src('umzw', 'otto', 'beko', 'stvo22'),
  de: { slug: 'waschmaschine-transportieren', title: 'Waschmaschine transportieren: liegend oder stehend?', short: 'Waschmaschine transportieren', desc: 'Waschmaschine transportieren ohne Schaden: Restwasser ablassen, Transportsicherung einbauen, richtig tragen und im Transporter sichern. Mit Werkzeugliste.',
    answer: 'Lassen Sie das Restwasser ab, bauen Sie die Transportsicherung ein und transportieren Sie die Maschine stehend. Tragen Sie sie immer zu zweit, denn sie wiegt bis zu 100 kg. Vor dem ersten Waschen muss die Transportsicherung wieder heraus.',
    faq: [['Kann man eine Waschmaschine liegend transportieren?', 'Besser nicht. Stehend hat die Trommel weniger Spielraum und das Risiko für Schäden ist kleiner.'], ['Was tun, wenn die Transportsicherung fehlt?', 'Fragen Sie beim Hersteller nach Ersatz. Geht das nicht, transportieren Sie die Maschine auf jeden Fall aufrecht.'], ['Wie schwer ist eine Waschmaschine?', 'Bis zu 100 kg. Ältere Geräte sind oft schwerer als neue.']],
    body: `
## Liegend oder stehend?

Transportieren Sie die Waschmaschine stehend. Im Liegen hat die Trommel mehr Spielraum, und das Risiko für Schäden steigt. Passt sie nur liegend ins Auto, ist ein Möbeltaxi oder ein größerer Wagen die bessere Wahl.

## Das brauchen Sie

| Werkzeug | Wofür |
| --- | --- |
| Flache Schale, Eimer, Handtücher | Restwasser auffangen |
| Schraubenschlüssel, passend zu den Bolzen | Transportsicherung einbauen |
| Klebeband | Schläuche, Kabel und Tür befestigen |
| Sackkarre mit Gurt | Transport zum Wagen |
| Decken und Spanngurte | Schutz und Halt im Transporter |

## So transportieren Sie die Waschmaschine

1. **Strom und Wasser trennen.** Ziehen Sie den Stecker und drehen Sie den Wasserhahn zu.
2. **Restwasser ablassen.** Meist sitzt unten vorne eine Klappe. Stellen Sie eine flache Schale darunter und öffnen Sie den Verschluss langsam. Danach wieder zudrehen.
3. **Schläuche leeren.** Halten Sie einen Eimer unter Zulauf und Ablauf. Kleben Sie Schläuche und Kabel an der Rückseite fest.
4. **Transportsicherung einbauen.** Die etwa 5 cm langen Bolzen kommen in die Löcher auf der Rückseite. Sie halten die Trommel fest, damit sie nicht gegen das Gehäuse schlägt.
5. **Tür sichern und einpacken.** Kleben Sie die Tür zu und legen Sie eine Decke um das Gerät.
6. **Zu zweit tragen.** Auf ebenen Wegen hilft eine Sackkarre. Auf der Treppe sichert eine Person von unten.
7. **Aufrecht verladen und festzurren.** Stellen Sie die Maschine an die Wand des Laderaums und sichern Sie sie mit Spanngurten.

> **Nicht vergessen:** Die Bolzen müssen vor dem ersten Waschgang wieder raus. Sonst kann die Trommel kaputtgehen. Stellen Sie sich eine Erinnerung ins Handy.

## Was sagt das Gesetz zum Sichern?

Ladung darf auch bei einer Vollbremsung nicht verrutschen oder umfallen. So steht es in § 22 der Straßenverkehrsordnung. Das gilt auch für kurze Fahrten und für private Umzüge.

## Transportieren lassen: Was kostet das?

Eine Waschmaschine braucht etwa 0,5 m³. Allein lohnt sich dafür selten ein großer Wagen. Fahren noch andere Möbel mit, wird die [Beiladung](guide:beiladung) interessant. In der Stadt passt eher ein Möbeltaxi. Die Unterschiede stehen im [Kostenvergleich für Möbeltransporte](guide:moebeltransport).

Nennen Sie in der Anfrage immer das Stockwerk und ob es einen Aufzug gibt. Bei schweren Geräten entscheidet das über den Preis.

## In der neuen Wohnung

- Transportsicherung ausbauen und die Bolzen aufheben.
- Schläuche anschließen und den Wasserhahn langsam öffnen.
- Die Maschine mit den Füßen gerade ausrichten.
- Einmal ohne Wäsche waschen und prüfen, ob alles dicht ist.
` },
  en: { slug: 'moving-a-washing-machine', title: 'How to move a washing machine: seven steps', short: 'Moving a washing machine', desc: 'Move a washing machine without damage: drain it, fit the transit bolts, carry it with two people and strap it upright in the van. With a list of tools.',
    answer: 'Drain the water, fit the transit bolts and keep the machine upright. Always carry it with two people, because it can weigh up to 100 kg. Take the bolts out again before the first wash.',
    faq: [['Can I lay a washing machine on its side?', 'Better not. Upright, the drum has less room to move and damage is less likely.'], ['What if I have lost the transit bolts?', 'Ask the manufacturer for new ones. If you can\'t get any, make sure the machine stays upright the whole way.'], ['How heavy is a washing machine?', 'Up to 100 kg. Older ones are often heavier than new ones.']],
    body: `
## What you need

| Tool | What for |
| --- | --- |
| Flat dish, bucket, towels | to catch the water |
| Spanner that fits the bolts | to fit the transit bolts |
| Tape | for hoses, cable and door |
| Sack truck with a strap | to get to the van |
| Blankets and straps | to protect and hold it in the van |

## How to move the washing machine

1. **Disconnect power and water.** Pull the plug and close the tap.
2. **Drain the machine.** There is usually a flap at the bottom front. Put a flat dish under it and open the cap slowly. Then close it again.
3. **Empty the hoses.** Hold a bucket under both hoses. Tape the hoses and cable to the back.
4. **Fit the transit bolts.** The bolts are about 5 cm long and go into the holes at the back. They hold the drum so it can't hit the casing.
5. **Close and wrap it.** Tape the door shut and put a blanket around the machine.
6. **Carry it with two people.** A sack truck helps on level ground. On stairs, one person steadies it from below.
7. **Load it upright and strap it down.** Stand the machine against the wall of the van and use ratchet straps.

> **Don't forget:** the bolts have to come out before the first wash. Otherwise the drum can break. Set a reminder on your phone.

## What German law says about loads

A load must not slip or fall over, even if you brake hard. This is in section 22 of the German road traffic regulations (StVO). It applies to short trips and private moves too.

## What does it cost to have it moved?

A washing machine takes about 0.5 m³. On its own it is rarely worth a big van. If other furniture goes along, a [shared van](guide:beiladung) becomes interesting. Within a city, a furniture taxi fits better. The differences are in our [comparison of furniture transport costs](guide:moebeltransport).

Always say which floor it is on and whether there is a lift. For heavy things, this decides the price.

## In the new flat

- Take out the transit bolts and keep them.
- Connect the hoses and open the tap slowly.
- Level the machine with its feet.
- Run one wash without laundry and check for leaks.
` } },
{ id: 'kuehlschrank', world: true, howto: true, sources: src('lieb', 'aeg', 'stvo22'),
  de: { slug: "kuehlschrank-transportieren", title: "Kühlschrank transportieren: liegend oder stehend?", short: "Kühlschrank transportieren", desc: "Kühlschrank liegend transportieren: Wann es geht, welche Seite höher liegt und wie lange Sie danach warten müssen. Mit Anleitung und Tabelle.",
    answer: "Transportieren Sie den Kühlschrank am besten stehend oder nur leicht gekippt. Danach reichen 2 Stunden Ruhezeit. Geht es nur liegend, warten Sie mindestens 12 Stunden, bei älteren Geräten 24 Stunden, bevor Sie ihn einschalten.",
    faq: [["Kann man einen Kühlschrank liegend transportieren?","Ja, wenn es nicht anders geht. Laut Liebherr nimmt das Gerät dabei in den allermeisten Fällen keinen Schaden. Der obere Teil sollte höher liegen als der Kompressor."],["Was passiert, wenn man den Kühlschrank zu früh einschaltet?","Das Öl ist dann vielleicht noch nicht in den Kompressor zurückgeflossen. Warten Sie deshalb die Ruhezeit ab."],["Gilt das auch für Gefrierschränke?","Liebherr gibt die Tipps für Kühl- und Gefriergeräte. Was für Ihr Modell gilt, steht in der Bedienungsanleitung."]],
    body: `
## Wie lange muss der Kühlschrank nach dem Transport stehen?

| Transport | Wartezeit | Quelle |
| --- | --- | --- |
| Stehend | 2 Stunden | Liebherr |
| Liegend | mindestens 12 Stunden | Liebherr |
| Liegend, älteres Gerät | 24 Stunden | Liebherr |
| Liegend, Gerät von AEG | etwa 24 Stunden | AEG |

Die Hersteller nennen verschiedene Zeiten. Wenn Sie unsicher sind, warten Sie 24 Stunden.

## Warum ist stehend besser?

Der Kompressor hängt in einer Halterung, die für die Schwingungen im Betrieb gebaut ist. Im Liegen wird sie seitlich belastet und kann in seltenen Fällen beschädigt werden. Außerdem kann Öl aus dem Kompressor laufen. Es braucht Zeit, um zurückzufließen.

## So transportieren Sie den Kühlschrank

1. **Ausräumen und abtauen.** Nehmen Sie alle Lebensmittel heraus, ziehen Sie den Stecker und lassen Sie das Gerät abtauen.
2. **Reinigen und trocknen.** Wischen Sie das Wasser auf, damit im Transporter nichts ausläuft.
3. **Fächer herausnehmen.** Glasböden und Schubladen verpacken Sie getrennt.
4. **Tür sichern.** Kleben Sie die Tür mit Klebeband zu und befestigen Sie das Kabel an der Rückseite.
5. **Zu zweit tragen.** Halten Sie das Gerät möglichst aufrecht. Auf ebenen Wegen hilft eine Sackkarre mit Gurt.
6. **Im Transporter festzurren.** Stellen Sie den Kühlschrank an die Wand des Laderaums und sichern Sie ihn mit Gurten.
7. **Ruhen lassen.** Stellen Sie ihn in der neuen Wohnung auf und halten Sie die Wartezeit aus der Tabelle ein.

## Wenn es nur liegend geht

- Der Kompressor sitzt meist unten an der Rückseite. Er muss am tiefsten Punkt liegen.
- Legen Sie den oberen Teil erhöht, zum Beispiel auf eine gefaltete Decke.
- Stellen Sie das Gerät gleich nach der Ankunft auf. Die Wartezeit beginnt erst dann.

> **Vorher nachlesen:** Störungen, die entstehen, weil die Bedienungsanleitung nicht beachtet wurde, fallen bei AEG nicht unter die Garantie.

## Transportieren lassen: Was kostet das?

Ein Kühlschrank braucht etwa 0,9 m³. Für ein einzelnes Gerät in der Stadt passt oft ein Möbeltaxi. Auf langen Strecken oder zusammen mit anderen Möbeln lohnt sich der Blick auf eine [Beiladung](guide:beiladung). Sagen Sie der Firma, dass der Kühlschrank stehend fahren soll.

Kommt auch die Waschmaschine mit? Dann lesen Sie, wie Sie eine [Waschmaschine transportieren](guide:waschmaschine).
` },
  en: { slug: "moving-a-fridge", title: "How to move a fridge: upright or lying down?", short: "Moving a fridge", desc: "Can you lay a fridge down to move it? When it works, which end goes higher and how long to wait before you switch it on. With steps and a table.",
    answer: "Move the fridge upright, or tilted only slightly. After that, 2 hours of rest are enough. If it has to lie down, wait at least 12 hours before you switch it on, or 24 hours for an older one.",
    faq: [["Can you transport a fridge lying down?","Yes, if there is no other way. Liebherr says it does no harm in the vast majority of cases. The top end should lie higher than the compressor."],["What happens if I switch the fridge on too early?","The oil may not have flowed back into the compressor yet. This is why you should wait."],["Does this also apply to freezers?","Liebherr gives its tips for fridges and freezers. The manual tells you what applies to your model."]],
    body: `
## How long does a fridge have to stand after the move?

| Transport | Wait | Source |
| --- | --- | --- |
| Upright | 2 hours | Liebherr |
| Lying down | at least 12 hours | Liebherr |
| Lying down, older fridge | 24 hours | Liebherr |
| Lying down, AEG fridge | about 24 hours | AEG |

Manufacturers name different times. If you are not sure, wait 24 hours.

## Why is upright better?

The compressor hangs in a mount that is built for vibration while it runs. When the fridge lies down, the mount is loaded from the side and can be damaged in rare cases. Oil can also run out of the compressor, and it needs time to flow back.

## How to move the fridge

1. **Empty and defrost it.** Take out all food, pull the plug and let the fridge defrost.
2. **Clean and dry it.** Wipe up the water so nothing leaks in the van.
3. **Take out the shelves.** Pack glass shelves and drawers separately.
4. **Secure the door.** Tape the door shut and fix the cable to the back.
5. **Carry it with two people.** Keep it as upright as you can. A sack truck with a strap helps on level ground.
6. **Strap it down in the van.** Stand the fridge against the wall of the van and use straps.
7. **Let it rest.** Set it up in the new flat and wait as long as the table says.

## If it has to lie down

- The compressor is usually at the bottom of the back. It has to be at the lowest point.
- Raise the top end, for example on a folded blanket.
- Stand the fridge up as soon as you arrive. The waiting time only starts then.

> **Read the manual first:** AEG's guarantee does not cover faults caused by ignoring the manual.

## What does it cost to have it moved?

A fridge takes about 0.9 m³. For a single one within a city, a furniture taxi often fits. For long routes, or together with other furniture, look at a [shared van](guide:beiladung). Tell the company that the fridge has to travel upright.

Is the washing machine coming too? Read [how to move a washing machine](guide:waschmaschine).
` } },
{ id: 'ummelden', sources: src('bmg17', 'bmg19', 'bmg21', 'bmg23', 'bmg23a', 'bmg54', 'beanm', 'fzv15', 'pausw27', 'rund', 'rbstv', 'tkg60', 'bnetza', 'stromgvv', 'gasgvv', 'post', 'fabw'),
  de: { slug: "umzug-ummelden", title: "Umzug: Was muss ich alles ummelden? Liste mit Fristen", short: "Umzug: alles ummelden", desc: "Was muss ich beim Umzug alles ummelden? Tabelle mit Stelle, Frist und Unterlagen: Wohnsitz, Auto, Rundfunkbeitrag, Strom, Internet, Post und Finanzamt.",
    answer: "Zuerst melden Sie Ihren Wohnsitz um. Dafür haben Sie nach dem Einzug zwei Wochen Zeit. Haben Sie ein Auto, melden Sie die neue Adresse unverzüglich der Zulassungsbehörde. Danach folgen Rundfunkbeitrag, Verträge und Post.",
    faq: [["Kann ich mich schon vor dem Umzug ummelden?","Nein. Die Anmeldung ist erst nach dem Einzug vorgesehen. Dann haben Sie zwei Wochen Zeit."],["Was kostet es, wenn ich die Frist verpasse?","Das Gesetz erlaubt ein Bußgeld von bis zu 1.000 Euro. Holen Sie die Anmeldung so schnell wie möglich nach."],["Muss ich mich am alten Wohnort abmelden?","Nur wenn Sie keine neue Wohnung in Deutschland beziehen, zum Beispiel weil Sie ins Ausland ziehen. Das geht frühestens eine Woche vor dem Auszug und spätestens zwei Wochen danach."],["Muss ich nach dem Umzug ein neues Kennzeichen nehmen?","Nein. Sie dürfen das bisherige Kennzeichen behalten. Die neue Adresse müssen Sie trotzdem eintragen lassen."]],
    body: `
## Alles auf einen Blick

| Was | Wo | Frist |
| --- | --- | --- |
| Wohnsitz | Bürgeramt am neuen Wohnort | zwei Wochen nach dem Einzug |
| Personalausweis | Bürgeramt, am besten beim selben Termin | unverzüglich |
| Auto | Zulassungsbehörde am neuen Wohnort | unverzüglich |
| Rundfunkbeitrag | online bei rundfunkbeitrag.de | unverzüglich |
| Internet | Ihr Anbieter | ein Monat, falls Sie kündigen dürfen |
| Strom und Gas | Ihr Versorger | vier bis sechs Wochen vorher |
| Post | Nachsendeauftrag der Deutschen Post | vor dem Umzug |

Die Zeiten für Strom, Gas und Post sind unsere Empfehlung. Nutzen Sie in der neuen Wohnung Strom oder Gas ohne eigenen Vertrag, müssen Sie das dem Grundversorger sofort in Textform melden, zum Beispiel per E-Mail.

## Wohnsitz ummelden

Gehen Sie nach dem Einzug zum Bürgeramt am neuen Wohnort. Termine sind in großen Städten knapp. Buchen Sie früh. In manchen Orten geht die Anmeldung auch online.

Das brauchen Sie:

- Personalausweis oder Reisepass aller Personen, die mit umziehen
- die Bestätigung des Vermieters über Ihren Einzug, die Wohnungsgeberbestätigung
- das Meldeformular Ihrer Stadt, falls verlangt

Der Vermieter muss den Einzug bestätigen. Der Mietvertrag ersetzt diese Bestätigung nicht. Bekommen Sie sie nicht rechtzeitig, sagen Sie das der Meldebehörde sofort.

Behalten Sie die alte Wohnung als Zweitwohnung? Dann geben Sie bei der Anmeldung an, welche Ihre Hauptwohnung ist. Das ist die, in der Sie überwiegend wohnen.

## Auto ummelden

Die neue Adresse muss in die Zulassungsbescheinigung Teil I, den Fahrzeugschein. Das gilt auch beim Umzug innerhalb der Stadt. Ziehen Sie in einen anderen Zulassungsbezirk, wählen Sie: altes Kennzeichen behalten oder ein neues beantragen. Für ein neues brauchen Sie auch Teil II, den Fahrzeugbrief, und die alten Schilder.

Wer das nicht erledigt, dem kann die Behörde das Fahren mit dem Auto untersagen.

## Rundfunkbeitrag ändern

Der Beitrag gilt je Wohnung und beträgt 18,36 Euro im Monat. Auf der Startseite des Beitragsservice finden Sie den Punkt „Umzug mitteilen“. Ziehen Sie zu jemandem, der schon zahlt, ist für die Wohnung nur ein Beitrag fällig.

## Muss ich das Finanzamt informieren?

In der Regel nicht. Es erfährt die Adresse spätestens mit Ihrer nächsten Steuererklärung. Warten Sie noch auf einen Steuerbescheid, ist eine kurze Nachricht sinnvoll. Zuständig ist nach dem Umzug das Finanzamt am neuen Wohnort. Das kann auch dasselbe bleiben.

## Wem Sie sonst noch Bescheid geben

[ ] Arbeitgeber, Schule oder Hochschule
[ ] Bank und Versicherungen
[ ] Krankenkasse und Arztpraxen
[ ] Mobilfunk, Abos und Onlineshops
[ ] Familie und Freunde

Alle übrigen Aufgaben stehen in der [Umzug Checkliste](guide:checkliste). Müssen nur wenige Möbel mit, kann eine [Beiladung](guide:beiladung) reichen.
` },
  en: { slug: "change-of-address-germany", title: "Moving within Germany: who needs your new address?", short: "Changing your address", desc: "What to re-register when you move in Germany: Anmeldung, car, broadcasting fee, electricity, internet, post and tax office. Table with offices and deadlines.",
    answer: "First, register your new home (Anmeldung). You have two weeks after moving in. If you own a car, tell the vehicle registration office without delay. The broadcasting fee, contracts and post come after that.",
    faq: [["Can I register before I move in?","No. You register after you have moved in, and then you have two weeks."],["What does it cost if I miss the deadline?","The law allows a fine of up to €1,000. Register as soon as you can."],["Do I have to deregister at my old address?","Only if you don't move into another home in Germany, for example because you are moving abroad. You can do this from one week before you leave until two weeks after."],["Do I need a new number plate?","No. You may keep the old one. The new address still has to be entered in the papers."]],
    body: `
## Everything at a glance

| What | Where | Deadline |
| --- | --- | --- |
| Your home (Anmeldung) | Bürgeramt in your new town | two weeks after moving in |
| German identity card | Bürgeramt, best at the same appointment | without delay |
| Car | vehicle registration office (Zulassungsbehörde) | without delay |
| Broadcasting fee (Rundfunkbeitrag) | online at rundfunkbeitrag.de | without delay |
| Internet | your provider | one month, if you have the right to cancel |
| Electricity and gas | your supplier | four to six weeks before |
| Post | forwarding order with Deutsche Post | before the move |

The times for electricity, gas and post are our advice. If you use electricity or gas in the new home without a contract of your own, you must tell the default supplier (Grundversorger) at once in text form, for example by email.

## Registering your home

Go to the Bürgeramt in your new town after you have moved in. Appointments are scarce in big cities, so book early. Some towns also let you register online.

You need:

- identity card or passport for everyone who moves
- the landlord's confirmation that you have moved in (Wohnungsgeberbestätigung)
- your town's registration form, if it asks for one

The landlord has to confirm the move. A rental contract does not replace this. If you don't get the confirmation in time, tell the registration office at once.

Are you keeping your old flat as a second home? Then say which one is your main home when you register. It is the one you use most.

## Re-registering your car

The new address has to go into part I of the registration certificate (Fahrzeugschein), even if you move within the same town. If you move to another registration district, you can choose: keep the old number plate or apply for a new one. For a new one you also need part II (Fahrzeugbrief) and the old plates.

If you don't do this, the office can forbid you to use the car on the road.

## Changing the broadcasting fee

The fee is €18.36 a month for each home. The start page of the Beitragsservice has an item called "Umzug mitteilen" (report a move). If you move in with someone who already pays, only one fee is due for the home.

## Do I have to tell the tax office?

Usually not. It learns your address with your next tax return at the latest. If you are still waiting for a tax assessment, a short message makes sense. After the move, the tax office for your new home is responsible. It may stay the same one.

## Who else to tell

[ ] Employer, school or university
[ ] Bank and insurance companies
[ ] Health insurance and doctors
[ ] Mobile phone, subscriptions and online shops
[ ] Family and friends

All other jobs are in the [moving checklist](guide:checkliste). If only a few pieces of furniture have to go along, a [shared van](guide:beiladung) may be enough.
` } },
{ id: 'vergleich', sources: src('c24', 'c24agb', 'is24v', 'mov', 'uzde', 'uznutz', 'uorg', 'amoe', 'u365', 'upv', 'upvimp', 'uport', 'upstart', 'is24imp', 'movimp', 'uzimp', 'uorgpriv', 'u365home', 'vzumzug'),
  de: { slug: "umzugsunternehmen-vergleichen", title: "Umzugsunternehmen vergleichen: 8 Anbieter im Überblick", short: "Umzugsportale im Vergleich", desc: "CHECK24, ImmoScout24, Movinga und fünf weitere Anbieter: wer Ihre Daten bekommt, wie viele Angebote kommen und mit wem Sie den Vertrag schließen.",
    answer: "Umzugsportale unterscheiden sich vor allem in einem Punkt: Bei CHECK24 sehen Sie sofort Preise und schreiben Firmen selbst an, bei anderen melden sich bis zu fünf, sechs oder sieben Firmen bei Ihnen. Den Vertrag schließen Sie mit der Umzugsfirma, nur bei Movinga mit Movinga selbst.",
    faq: [["Welches Umzugsportal ist das beste?","Das können wir nicht sagen. Wir haben die Angaben der Anbieter verglichen, aber keinen Umzug über sie gebucht. Wichtig ist, was zu Ihnen passt: sofort Preise sehen, selbst Firmen auswählen oder sich anrufen lassen."],["Was kostet eine Anfrage bei einem Umzugsportal?","Nichts. Die sieben Vergleichsportale in der Tabelle nennen die Anfrage kostenlos. Movinga ist kein Vergleichsportal, sondern verkauft den Umzug selbst."],["Wie viele Angebote sollte ich einholen?","Die Verbraucherzentrale rät zu Angeboten von mehreren Firmen. Ziehen Sie in eine andere Stadt, fragen Sie auch Firmen am neuen Wohnort."]],
    body: `
## Wie unterscheiden sich die Umzugsportale?

Die Tabelle ist nach dem Alphabet sortiert und keine Rangliste. Wir haben die Seiten der Anbieter am {{checked}} gelesen. Die Zahlen zu den Firmen stammen von den Anbietern selbst, wir haben sie nicht nachgezählt. Die Auswahl sind acht bekannte Anbieter, die Liste ist nicht vollständig.

| Anbieter | So kommen Sie an Preise | Angebote und Firmen |
| --- | --- | --- |
| CHECK24 | Preise und Bewertungen sofort, Sie schreiben die Firmen an | über 1.000 Firmen |
| ImmoScout24 | Firmen melden sich bei Ihnen | bis zu 5 Angebote |
| Movinga | Angebot von Movinga selbst | ein Angebot |
| umzuege.de | Vergleich der Kosten mit und ohne Firma, danach fragen Sie Firmen an | über 300 Firmen |
| Umzug-365 | Firmen melden sich bei Ihnen | bis zu 6 Angebote, laut Startseite 498 Firmen |
| umzug.org | Sie wählen, welche Firmen Ihre Anfrage bekommen | über 800 Firmen, alle im Verband AMÖ |
| Umzugsportal.de | Firmen melden sich bei Ihnen | bis zu 5 Angebote, über 1.000 Firmen |
| umzugspreisvergleich.de | unter 100 km melden sich Firmen, ab 100 km bekommen Sie Festpreise | über 600 Firmen |

MyHammer fehlt, weil wir die Angaben auf der Seite nicht prüfen konnten.

## Wer bekommt Ihre Telefonnummer?

- **CHECK24:** Der Preisvergleich ist laut Anbieter anonym. Um eine Firma zu beauftragen, melden Sie sich mit Ihren Daten an.
- **ImmoScout24:** Ihre Angaben gehen an passende Umzugsfirmen. Diese Firmen können sich bei Ihnen melden.
- **Movinga:** Movinga selbst, denn dort buchen Sie den Umzug.
- **umzuege.de:** Firmen, die Sie über das Portal anfragen.
- **Umzug-365:** Bis zu 6 Firmen bekommen Name, Adresse, Telefonnummer und E-Mail.
- **umzug.org:** Laut Anbieter nur Firmen, die Sie auswählen. Wünschen Sie eine Besichtigung, geht die Anfrage an ein Partnerunternehmen vor Ort.
- **Umzugsportal.de:** Ihre Daten gehen an die Umzugsauktion GmbH & Co. KG und von dort an höchstens 7 Umzugsfirmen. Diese dürfen anrufen, E-Mails, SMS und Post schicken.
- **umzugspreisvergleich.de:** Unter 100 km melden sich die Firmen direkt. Ab 100 km bleibt Ihre Anfrage zunächst anonym. Danach melden Sie sich selbst, oder der Umzugsberater stellt den Kontakt her.

Umzugsportal.de gehört zur Umzugsportal GmbH. Deren Partner Umzugsauktion GmbH & Co. KG betreibt umzugspreisvergleich.de. Fragen Sie bei beiden an, können sich deshalb dieselben Firmen melden.

## Mit wem schließen Sie den Vertrag?

| Anbieter | Vertrag über den Umzug | Schlichtung mit dem Anbieter |
| --- | --- | --- |
| CHECK24 | mit der Umzugsfirma | versucht selbst zu vermitteln, keine Teilnahme an der Verbraucherschlichtung |
| ImmoScout24 | auf den gelesenen Seiten nicht genannt | keine Teilnahme laut Impressum |
| Movinga | mit Movinga, auch wenn eine andere Firma fährt | Teilnahme an einer Schlichtung laut Impressum, die Stelle vorher erfragen |
| umzuege.de | mit der Umzugsfirma | keine Teilnahme laut Impressum |
| umzug.org | mit der Umzugsfirma | Schlichtungsstelle Umzug der AMÖ, für Kunden kostenlos |
| umzugspreisvergleich.de | mit der Umzugsfirma | keine Teilnahme laut Impressum |

Zu Umzug-365 und Umzugsportal.de haben wir auf den gelesenen Seiten nichts zur Schlichtung gefunden. Ist Ihre Umzugsfirma Mitglied der AMÖ, können Sie die Schlichtungsstelle Umzug anrufen, egal über welches Portal Sie sie gefunden haben.

## Was haben die Portale gemeinsam?

- Die Anfrage kostet nichts und verpflichtet Sie zu nichts.
- Die Vergleichsportale fahren nicht selbst. Movinga wird Ihr Vertragspartner, setzt aber andere Firmen ein.
- Viele werben mit geprüften Firmen. Was geprüft wird, ist unterschiedlich.

## So vergleichen Sie Angebote richtig

1. **Eine Liste für alle.** Geben Sie jeder Firma dieselben Möbel, Kartons und Stockwerke an. Der [Umzugsrechner](page:calc) zeigt das Volumen.
2. **Festpreis verlangen.** Die Verbraucherzentrale empfiehlt ihn in den meisten Fällen.
3. **Alles aufschreiben lassen.** Halteverbot, Außenlift, Packmaterial, Montage und Mehrwertsteuer gehören ins Angebot.
4. **Haftung prüfen.** Gesetzlich haftet die Firma in der Regel bis 620 Euro je Kubikmeter. Mehr können Sie vereinbaren.
5. **Preise einordnen.** Durchschnittswerte stehen unter [Umzugskosten](guide:umzugskosten).

## Was macht Bundlemove anders?

Bundlemove gehört uns, deshalb steht es nicht in der Tabelle. Es ist kein Portal für ganze Umzüge, sondern eine kostenlose App für wenige Möbel, die in einem geteilten Transporter mitfahren. [[Die App findet Umzugsfirmen in Ihrer Nähe und schreibt die Anfrage. Buchungen nimmt sie nicht an: Den Vertrag schließen Sie direkt mit der Firma.||Sie schicken eine Anfrage ohne Namen und Adresse ab, und Bundlemove fragt bei Umzugsfirmen nach.]] Für wenige Möbel lesen Sie auch [Beiladung](guide:beiladung).
` },
  en: { slug: "compare-moving-companies-germany", title: "Compare moving companies in Germany: 8 websites", short: "German moving websites compared", desc: "CHECK24, ImmoScout24, Movinga and five more: who gets your data, how many quotes you receive and who your contract is with when you move in Germany.",
    answer: "German moving websites differ mainly in one way. On CHECK24 you see prices at once and write to movers yourself. On others, up to five, six or seven movers contact you. Your contract is with the moving company. Only with Movinga is it with Movinga itself.",
    faq: [["Which German moving website is the best?","We can't say. We compared what the providers state, but we have not booked a move through them. Decide what suits you: seeing prices at once, choosing movers yourself or being called."],["How much does a request cost?","Nothing. The seven comparison websites in the table call the request free. Movinga is not a comparison website. It sells the move itself."],["How many quotes should I get?","The German consumer advice centre (Verbraucherzentrale) recommends quotes from several companies. If you move to another town, ask movers there too."]],
    body: `
## How do the moving websites differ?

The table is in alphabetical order and is not a ranking. We read the providers' pages on {{checked}}. The numbers of companies are the providers' own statements. We have not counted them. These are eight well-known providers, and the list is not complete.

| Provider | How you get prices | Quotes and companies |
| --- | --- | --- |
| CHECK24 | Prices and reviews at once, you write to the movers | over 1,000 companies |
| ImmoScout24 | Movers contact you | up to 5 quotes |
| Movinga | Quote from Movinga itself | one quote |
| umzuege.de | Compares the cost with and without a mover, then you ask movers | over 300 companies |
| Umzug-365 | Movers contact you | up to 6 quotes, 498 companies according to the home page |
| umzug.org | You choose which movers get your request | over 800 companies, all in the trade body AMÖ |
| Umzugsportal.de | Movers contact you | up to 5 quotes, over 1,000 companies |
| umzugspreisvergleich.de | Under 100 km movers contact you, from 100 km you get fixed prices | over 600 companies |

MyHammer is missing because we could not check the details on its website.

## Who gets your phone number?

- **CHECK24:** The price comparison is anonymous, says the provider. To hire a mover, you register with your details.
- **ImmoScout24:** Your details go to suitable movers. They can contact you.
- **Movinga:** Movinga itself, because you book the move there.
- **umzuege.de:** The movers you ask through the website.
- **Umzug-365:** Up to 6 movers get your name, address, phone number and email.
- **umzug.org:** Only the movers you choose, says the provider. If you want a visit to your home, the request goes to a local partner company.
- **Umzugsportal.de:** Your data goes to Umzugsauktion GmbH & Co. KG and from there to 7 movers at most. They may call and send emails, text messages and post.
- **umzugspreisvergleich.de:** Under 100 km the movers contact you directly. From 100 km your request stays anonymous at first. Then you contact the movers yourself or an adviser puts you in touch.

Umzugsportal.de belongs to Umzugsportal GmbH. Its partner Umzugsauktion GmbH & Co. KG runs umzugspreisvergleich.de. If you send a request to both, the same movers may contact you.

## Who is your contract with?

| Provider | Contract for the move | Settling a dispute with the provider |
| --- | --- | --- |
| CHECK24 | with the mover | tries to mediate itself, does not take part in consumer dispute resolution |
| ImmoScout24 | not stated on the pages we read | does not take part according to its legal notice |
| Movinga | with Movinga, even if another company drives | takes part in dispute resolution according to its legal notice, ask which body first |
| umzuege.de | with the mover | does not take part according to its legal notice |
| umzug.org | with the mover | AMÖ dispute resolution body for moves, free for customers |
| umzugspreisvergleich.de | with the mover | does not take part according to its legal notice |

For Umzug-365 and Umzugsportal.de we found nothing about dispute resolution on the pages we read. If your mover is a member of AMÖ, you can use its dispute resolution body, whichever website you found the mover on.

## What do the websites have in common?

- A request is free and commits you to nothing.
- The comparison websites do not drive. Movinga is your contract partner, but uses other companies.
- Many advertise checked companies. What they check differs.

## How to compare quotes properly

1. **One list for all.** Give every mover the same furniture, boxes and floors. The [moving calculator](page:calc) shows the volume.
2. **Ask for a fixed price.** The Verbraucherzentrale recommends it in most cases.
3. **Get everything in writing.** The no-parking zone, outside lift, packing material, assembly and VAT belong in the quote.
4. **Check the liability.** By law, a mover is usually liable for up to €620 per cubic metre. You can agree on more.
5. **Put prices in context.** Averages are in [moving costs in Germany](guide:umzugskosten).

## What does Bundlemove do differently?

Bundlemove is ours, so it is not in the table. It is not a website for whole moves, but a free app for a few pieces of furniture that ride along in a shared van. [[The app finds movers near you and writes the request. It takes no bookings: you make the contract directly with the mover.||You send a request without your name or address, and Bundlemove asks moving companies.]] For a few pieces, also read about [Beiladung](guide:beiladung).
` } },
];
