<div align="center">

<img src="web/logo.svg" width="96" alt="">

# Bundlemove: Beiladung und Möbeltransport teilen

**Nur ein paar Möbel? Teilen Sie sich den Transporter und die Kosten, in jedem Land.**

Tragen Sie ein, was wohin soll. Bundlemove findet Umzugsfirmen in Ihrer Nähe und schreibt die Anfrage.<br>Name und Adresse bleiben auf Ihrem Computer.

[![Tests](https://github.com/bundlemove/bundlemove/actions/workflows/test.yml/badge.svg)](https://github.com/bundlemove/bundlemove/actions/workflows/test.yml) [![Lizenz: PolyForm Noncommercial](https://img.shields.io/badge/Lizenz-PolyForm_Noncommercial-401966)](LICENSE) ![Node.js 22.13 oder neuer](https://img.shields.io/badge/Node.js-22.13%2B-401966)

[![Bundlemove MCP server](https://mcprush.com/badge/bundlemove-mcp/card.svg)](https://mcprush.com/to/bundlemove-mcp?ref=badge)

[English](README.md) · [العربية](docs/README.ar.md) · [Español](docs/README.es.md) · [Français](docs/README.fr.md)

[Demo starten](#ausprobieren) · [Mit einem Agenten nutzen](#in-claude-cursor-oder-codex-nutzen) · [Grenzen](#was-noch-nicht-geht) · [Fragen](#häufige-fragen) · [Datenschutz](docs/datenschutz.md) · [Hilfe](docs/hilfe.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/today-de-dark.png">
  <img src="docs/images/today-de-light.png" alt="Die Startseite: die eigenen Transporte mit Platzbedarf, Preisschätzung und Knöpfen zum Bearbeiten und Löschen">
</picture>

**In einer Zeile ausprobieren.** Sie brauchen [Node.js](https://nodejs.org) 22.13 oder neuer und Git:

```bash
npx github:bundlemove/bundlemove demo
```

Die Demo öffnet sich im Browser. Ihre Eingaben bleiben auf Ihrem Computer, und Sie müssen sich nicht registrieren.

Bundlemove ist eine kostenlose App für kleine Umzüge, in jedem Land, in dem ein Transporter fahren kann. Sie ist für **Beiladungen** gemacht, also für geteilte Möbeltransporte: Ihre Möbel fahren in einem Transporter mit, der ohnehin in Ihre Richtung unterwegs ist.

Auch Umzüge über Grenzen sind möglich. Preise zeigt die App in der Währung vor Ort. Sie läuft auf Ihrem eigenen Computer, auf Deutsch, Englisch, Arabisch, Spanisch und Französisch. Sie funktioniert ohne KI, aber auch in Claude, Cursor oder Codex.

> [!IMPORTANT]
> **Bundlemove fragt Transporteure in Ihrem Namen an.** Wenn Sie damit einen Transporteur suchen, geben Sie dafür einmal die [Erlaubnis](TERMS.md#erlaubnis-transporteure-anzufragen), mit einem Klick oder einem Ja: Es darf Transporteure auswählen, ihnen Ihre Anfrage schicken und nach einem besseren Preis fragen. Über jedes Angebot entscheiden Sie. Niemand verspricht Ihnen ein Ergebnis, und Sie nehmen es so an, wie es ausfällt.

> [!NOTE]
> Für einen echten Umzug können Sie Bundlemove schon heute nutzen: Die App findet Umzugsfirmen in Ihrer Nähe und schreibt Ihre Anfrage, Sie schicken sie aus Ihrem eigenen Postfach ab. Ihre Ladung mit der von anderen zusammenbringen geht noch nicht, außer jemand [betreibt dafür einen Dienst](docs/hub.md) (Anleitung auf Englisch).

## So funktioniert es

### 1. Füllen Sie das Formular aus

Abholung, Lieferung, Tage, Möbel und Kartons und gewünschte Hilfe. Unter **Heute** sehen Sie dann, wie viel Platz das braucht, was es ungefähr kostet und was noch fehlt. Sie können eine Anfrage später bearbeiten oder löschen, auch nach dem Abschicken, solange noch kein Angebot vorliegt.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/check-de-dark.png">
  <img src="docs/images/check-de-light.png" alt="Das Formular mit Abholung, Lieferung, Termin und Möbeln">
</picture>

### 2. Sehen Sie genau, was Ihren Computer verlässt

Name, Telefonnummer und Adressen bleiben bei Ihnen und sind verschlüsselt gespeichert. Transporteure sehen eine Zufallsnummer, die ungefähre Gegend, Stockwerke, Termine und die Möbelliste.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/privacy-de-dark.png">
  <img src="docs/images/privacy-de-light.png" alt="Zwei Spalten: was auf diesem Computer bleibt und was an Bundlemove und Transporteure geht">
</picture>

### 3. Fragen Sie Transporteure in Ihrer Nähe

Die App sucht in OpenStreetMap nach Umzugsfirmen bei beiden Orten. Haken Sie bis zu zehn an, dann öffnet sich Ihr Mailprogramm mit der fertigen Anfrage in der Sprache des Landes. Tragen Sie die Preise ein, die Sie bekommen, vergleichen Sie sie mit der Schätzung und wählen Sie einen Transporteur. Erst dann schicken Sie Ihre Adresse.

Wie viele Firmen Sie finden, hängt vom Ort ab. Im Dezember 2026 standen in OpenStreetMap 36 im Umkreis von 35 km um Berlin, 16 um München, 9 um Hamburg und keine um Tunis. Eigene Kontakte können Sie immer eintragen. Ein Agent wie Claude sucht auch bei Google oder Bing, nach mindestens zehn verschiedenen Firmen.

### 4. Mit einem Dienst: Zahlen Sie nur Ihren Anteil

Passende Ladungen kommen in ein Bündel. Transporteure nennen einen Preis für die ganze Fahrt, und jede Ladung bekommt ihren Anteil. Sie nehmen an oder lehnen ab. Erst wenn alle zugesagt haben, erfahren Sie, wie Sie den Transporteur erreichen, und schicken ihm Ihre Adresse aus dem eigenen Postfach.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/offer-de-dark.png">
  <img src="docs/images/offer-de-light.png" alt="Ein Angebot: Preis für den eigenen Anteil, Transporteur, Tag und Knöpfe zum Annehmen oder Ablehnen">
</picture>

### Wenn sich kein Transporter findet

Gibt es 14 Tage vor dem Termin noch kein Angebot, sagt Ihnen die App Bescheid, solange noch Zeit zum Planen ist. Sie können den Termin ändern, weiter suchen oder einen eigenen Transporter buchen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/notice-de-dark.png">
  <img src="docs/images/notice-de-light.png" alt="Hinweis, dass noch kein Transporter gefunden wurde, mit drei Möglichkeiten">
</picture>

Bundlemove kann Ihnen nicht schreiben, weil es nicht weiß, wer Sie sind. Die App muss offen sein, um Sie zu informieren. Deshalb bietet sie auch eine Erinnerung für Ihren Kalender an.

## Ausprobieren

Sie brauchen [Node.js](https://nodejs.org) ab Version 22.13. Die Befehle sind unter Windows, macOS und Linux gleich.

```bash
git clone --depth 1 https://github.com/bundlemove/bundlemove.git
cd bundlemove
npm run demo
```

Die Demo öffnet sich im Browser, und nichts, was Sie dort eintragen, verlässt Ihren Computer. Für Ihren eigenen Transport starten Sie `npm start`. Mit Strg+C beenden Sie die App.

Kein Git? Wählen Sie auf der GitHub-Seite **Code** und dann **Download ZIP**, entpacken Sie die Datei und starten Sie `npm run demo` in diesem Ordner. Weitere Pakete sind nicht nötig. Wenn etwas nicht startet, hilft die Seite [Hilfe](docs/hilfe.md).

## In Claude, Cursor oder Codex nutzen

| Agent | Einrichtung |
| --- | --- |
| Claude Code | Ordner öffnen und den Server `bundlemove` auf Nachfrage erlauben |
| Cursor | Ordner öffnen und den Server `bundlemove` einschalten, falls Cursor danach fragt |
| Claude Desktop | [bundlemove.mcpb](https://github.com/bundlemove/bundlemove/releases/latest/download/bundlemove.mcpb) laden und öffnen. Oder `npm run connect` zeigt die Zeilen für die Konfigurationsdatei |
| Codex mit ChatGPT-Tarif | `npm run connect` zeigt die Zeilen für `~/.codex/config.toml` |

Sagen Sie dann zum Beispiel: „Ich möchte Mitte Januar ein Sofa und sechs Kartons von Berlin nach München bringen.“ `npm run connect` ändert selbst nichts. Der Befehl zeigt auch, wie Sie Bundlemove in jedem Ordner nutzen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/agent-de-dark.png">
  <img src="docs/images/agent-de-light.png" alt="Illustration eines Chats, in dem Claude mit Bundlemove einen Transport anlegt und zwei Fragen stellt">
</picture>

*Illustration. Die Zahlen stammen aus der App, die Formulierung wählt Claude.*

### Lassen Sie Ihren Agenten die Umzugsfirmen anfragen

Sie können die Anfrage selbst aus dem Dashboard verschicken oder das Ihrem Agenten überlassen. Für den zweiten Weg verbinden Sie zuerst Ihr Postfach mit Ihrem Agenten, zum Beispiel Gmail oder Microsoft 365 unter Konnektoren in Claude. Vorher kann Ihr Agent nichts verschicken und weist Sie darauf hin. Sagen Sie dann: „Frag Umzugsfirmen in meiner Nähe nach einem Angebot.“ So geht es weiter:

1. Bundlemove schreibt die Anfrage in der Sprache der Umzugsfirmen. Ihr Agent zeigt sie Ihnen.
2. Sie sagen Ja: zu dieser Nachricht und bis zu 5 Transporteuren in Ihrer Nähe, oder einmal für alle Ihre Transporte. Das Zweite ist die [Erlaubnis](TERMS.md#erlaubnis-transporteure-anzufragen), und Sie können sie zurücknehmen. Vorher bekommt Ihr Agent von Bundlemove keine Adresse einer Firma.
3. Er schlägt die Firmen in öffentlichen Registern und auf Bewertungsseiten nach: Gibt es die Firma, schreibt sie, dass sie die Ladung versichert, wie wird sie bewertet? Firmen mit einer Warnung bekommen nichts.
4. Er wählt die Firmen aus und schreibt ihnen aus Ihrem eigenen Postfach, ohne noch einmal zu fragen. Hat eine Firma nur ein Kontaktformular, füllt es ein Agent mit Browser aus. Ihre Kontaktdaten tippen Sie selbst ein oder geben sie ihm dafür.
5. Fragen Sie später: „Haben die Umzugsfirmen geantwortet?“ Der Agent sieht in Ihrem Postfach nach, notiert die Preise, vergleicht sie mit den Bewertungen und kann jede Firma einmal nach einem besseren Preis fragen. Im Dashboard sehen Sie, wie viele Firmen angefragt sind, und jedes Angebot mit seiner Firma.

Wenn Sie den Transport ändern, gilt ein Ja zu einer einzelnen Nachricht nicht mehr, und Ihr Agent fragt neu. Unter **Ihre Daten** können Sie jederzeit nachsehen, wer Ihre Anfrage bekommen hat. Die E-Mails liegen außerdem im Ordner „Gesendet“ Ihres Postfachs.

Die Firma wählen Sie selbst, im Dashboard. Ohne verbundenes Postfach schicken Sie die Anfragen auch von dort ab. Bundlemove selbst verschickt nichts und sieht Ihr Postfach nie.

Ihr Agent kann auch einen Transport anlegen, ergänzen und den Preis schätzen. Ein Angebot annehmen kann er nicht. Was Sie im Chat sagen, geht an den Anbieter Ihres Agenten, zum Beispiel Anthropic oder OpenAI. Lassen Sie Name und Adresse dort weg, Bundlemove braucht sie nicht.

## Was es kostet

Die App ist kostenlos. Für den Transport gelten diese Richtwerte für Ihren Anteil.

### In Deutschland

<!-- prices -->
| Strecke | 3 m³ | 5 m³ | 10 m³ |
| --- | --- | --- | --- |
| Innerhalb von Berlin | 150 bis 170 € | 150 bis 175 € | 225 bis 285 € |
| Berlin nach Hamburg | 170 bis 215 € | 225 bis 285 € | 360 bis 455 € |
| Berlin nach München | 195 bis 250 € | 270 bis 340 € | 450 bis 570 € |
| Köln nach Berlin | 195 bis 245 € | 265 bis 335 € | 440 bis 560 € |
| Berlin nach Leipzig | 150 bis 175 € | 185 bis 235 € | 300 bis 385 € |
| Hamburg nach Frankfurt | 185 bis 235 € | 250 bis 315 € | 410 bis 520 € |
| Stuttgart nach München | 150 bis 195 € | 200 bis 255 € | 325 bis 410 € |
<!-- /prices -->

### In anderen Ländern

Hier rechnet die App grob, mit Preisniveau und Wechselkurs der Weltbank für das jeweilige Land. Das sind keine geprüften Marktpreise. Auf der Website steht eine [Tabelle mit 215 Ländern und Gebieten](https://bundlemove.com/de/laender/). Ihre eigene Strecke berechnet der [Umzugsrechner](https://bundlemove.com/de/umzugsrechner/).

<!-- world -->
| Strecke | Strecke | 3 m³ | 5 m³ |
| --- | --- | --- | --- |
| London nach Manchester | 192 Meilen | 145 £ bis 230 £ | 180 £ bis 305 £ |
| New York City nach Boston | 224 Meilen | 210 $ bis 350 $ | 280 $ bis 465 $ |
| Paris nach Lyon | 464 km | 150 € bis 250 € | 200 € bis 335 € |
| Madrid nach Barcelona | 595 km | 135 € bis 225 € | 185 € bis 305 € |
| Mexiko-Stadt nach Guadalajara | 545 km | 2.400 MX$ bis 4.000 MX$ | 3.200 MX$ bis 5.400 MX$ |
| Kairo nach Alexandria | 212 km | 1.600 EGP bis 2.250 EGP | 1.800 EGP bis 3.000 EGP |
| Riad nach Dschidda | 1.001 km | 490 SAR bis 820 SAR | 690 SAR bis 1.160 SAR |
| Casablanca nach Marrakesch | 260 km | 840 MAD bis 1.260 MAD | 1.000 MAD bis 1.660 MAD |
| Tunis nach Sfax | 280 km | 195 TND bis 300 TND | 240 TND bis 395 TND |
| Sydney nach Melbourne | 842 km | 370 AU$ bis 610 AU$ | 520 AU$ bis 860 AU$ |
<!-- /world -->

Geschätzt nach Volumen und Strecke, kein Angebot.

## Wann es passt

| Ihre Situation | Oft die bessere Wahl |
| --- | --- |
| Einige Möbel oder eine kleine Wohnung, längere Strecke, etwas Spielraum beim Termin | Beiladung, dafür ist Bundlemove gedacht |
| Kurzer Weg, Führerschein und Hilfe beim Tragen | Mietwagen |
| Innerhalb einer Stadt, fester Termin | Möbeltaxi |
| Mehr als etwa 15 m³ oder ein Tag, der sich nicht verschieben lässt | Eigener Transporter eines Umzugsunternehmens |

## So prüfen Sie das Datenschutzversprechen

- **Was gesendet wird, steht in einer kurzen Funktion.** `toBrief` in [src/move.mjs](src/move.mjs) legt fest, was Ihren Computer verlässt. Die App zeigt Ihnen dieselbe Liste vor dem Abschicken.
- **Tests wachen darüber.** [tests/privacy.test.mjs](tests/privacy.test.mjs) schlägt fehl, sobald der Teil, der mit dem Dienst oder Ihrem Agenten spricht, persönliche Angaben liest.
- **Keine fremden Pakete.** Die App nutzt nur, was Node.js mitbringt.
- **Kein Tracking.** Die App kontaktiert nur den Dienst, den Sie wählen, und OpenStreetMap, wenn Sie nach Transporteuren suchen. Ihr Agent sucht im Web nur mit dem Namen des Ortes.
- **Ihr Agent fragt Sie vorher.** Bundlemove gibt ihm kein Werkzeug zum Abschicken oder Annehmen. An Umzugsfirmen schreibt er nur über das Postfach oder den Browser, die Sie mit ihm verbunden haben. Deren Adressen bekommt er erst, wenn er Ihr Ja notiert hat, für eine Nachricht oder für alle Ihre Transporte, und höchstens 5 Firmen auf einmal.

Von außen geprüft wurde das Projekt noch nicht. Auch die Grenzen stehen unter [Datenschutz](docs/datenschutz.md).

## Was noch nicht geht

- **Anfragen an einen öffentlichen Dienst schicken.** Es gibt noch keinen. Das ist die wichtigste Lücke.
- **Ohne Agenten an Transporteure schreiben.** Allein bereitet die App die Nachricht vor, Sie schicken sie ab und tragen die Preise ein, die Sie bekommen. Ein Agent mit Zugang zu Ihrem Postfach, etwa Claude Code, übernimmt das nach Ihrem Ja.
- **Jeden Transporteur kennen.** Sie findet die, die in OpenStreetMap stehen, und ein Agent die, die Google oder Bing zeigen. Ein Agent kann auch nachsehen, ob es sie gibt und ob sie versichert sind, aber nur auf öffentlichen Seiten. Das ist keine Garantie. Sagt eine echte Firma, dass sie versichert ist, glaubt Bundlemove ihr das, und die Firma ist dafür verantwortlich. Den Nachweis können Sie sich zeigen lassen.
- **Freien Text in jeder Sprache verstehen.** Das Formular gibt es in fünf Sprachen. Freie Beschreibungen versteht die App auf Deutsch und Englisch. Andere Sprachen übersetzt ein Agent für sie.
- **Geprüfte Preise außerhalb Deutschlands nennen.** Dort sind die Werte berechnet, und für 30 Länder gibt es keine.
- **Straßen oder Postleitzahlen außerhalb Deutschlands nachschlagen.** Dort kennt sie die Orte mit Namen.
- **Auf dem Handy oder auf den Websites von ChatGPT und claude.ai laufen.** Nötig ist ein Computer mit Node.js.
- **Sie informieren, wenn die App geschlossen ist.** Sie kann Ihnen keine E-Mail schreiben.
- **Genaue Entfernungen kennen.** Sie werden aus den Orten geschätzt, in Deutschland aus den Postleitzahlgebieten.

Ideen und Korrekturen sind als [Issue](https://github.com/bundlemove/bundlemove/issues) willkommen. Änderungen stehen im [Changelog](CHANGELOG.md) (auf Englisch).

Die App meldet nichts, deshalb wissen wir nicht, wer sie nutzt. Wenn Sie Bundlemove verwenden, [sagen Sie es uns](https://github.com/bundlemove/bundlemove/issues/new?template=use.yml). Zwei Zeilen genügen.

## Häufige Fragen

<!-- faq -->
### Was ist Bundlemove?

Bundlemove ist eine kostenlose App für kleine Umzüge, in jedem Land, in dem ein Transporter fahren kann. Sie tragen ein, was wohin soll. Die App schätzt den Preis, findet Umzugsfirmen in Ihrer Nähe und schreibt die Anfrage, die Sie ihnen schicken. Bundlemove ist keine Umzugsfirma. Den Vertrag schließen Sie direkt mit der Firma, die Sie auswählen.

### Kann ich Bundlemove heute schon nutzen?

Ja. Mit der App auf Ihrem Computer können Sie heute Umzugsfirmen in Ihrer Nähe anfragen. Für private Zwecke ist sie kostenlos. Bundlemove nimmt keine Buchungen an: Tag und Preis vereinbaren Sie mit der Firma. Ihre Ladung mit der von anderen zusammenbringen geht noch nicht.

### In welchen Ländern funktioniert Bundlemove?

In jedem Land, solange ein Transporter von einem Ort zum anderen fahren kann. Fähren zählen mit: London nach Paris geht, Berlin nach New York nicht. Die App kennt rund 65.000 Orte und zeigt Strecken und Preise in den Einheiten und der Währung vor Ort. Für 30 Länder gibt es keine verlässlichen Zahlen, dort zeigt sie keinen Preis.

### Was ist eine Beiladung?

Bei einer Beiladung nimmt ein Transporter, der ohnehin in Ihre Richtung fährt, Ihre Möbel mit. Alle zahlen nur ihren Anteil an der Fahrt. Das eignet sich für Einzelstücke, WG-Zimmer und kleine Wohnungen. Dafür sollten Sie beim Termin etwas flexibel sein.

### Was ist ein Kleinumzug?

Bei einem Kleinumzug ziehen nur wenige Möbel und Kartons um, kein ganzer Haushalt. Beispiele sind ein einzelnes Sofa, ein WG-Zimmer, eine kleine Wohnung oder gebraucht gekaufte Möbel. Ein Sofa, ein Bett und sechs Kartons brauchen etwa 3,9 m³. Dafür ist ein eigener Transporter selten nötig.

### Was kostet eine Beiladung?

In Deutschland kosten 3 bis 5 m³ Möbel innerhalb einer Stadt etwa 150 bis 175 € und zwischen Berlin und München etwa 195 bis 340 €. Für andere Länder nennen App und Rechner einen groben Wert in der Währung vor Ort. Entscheidend sind Land, Volumen und Strecke. Das sind Schätzungen, keine Angebote. Den endgültigen Preis nennt der Transporteur.

### Wie transportiere ich ein paar Möbel am günstigsten?

Das hängt von der Strecke ab. Für kurze Wege ist ein selbst gefahrener Mietwagen oft am günstigsten, wenn Sie einen Führerschein und Hilfe beim Tragen haben. Auf längeren Strecken ist eine Beiladung oft günstiger, weil Sie nur den Platz bezahlen, den Sie brauchen. Vergleichen Sie immer zwei oder drei Angebote.

### Beiladung oder Möbeltaxi: Was passt besser?

Ein Möbeltaxi fährt nur für Sie, meist innerhalb einer Stadt und zum Wunschtermin. Bei einer Beiladung teilen Sie sich den Transporter mit anderen. Das lohnt sich vor allem auf längeren Strecken und wenn Sie beim Termin flexibel sind. Bundlemove ist für den zweiten Fall gedacht.

### Sieht Bundlemove meinen Namen und meine Adresse?

Nein. Name, Telefonnummer, E-Mail und Adressen liegen verschlüsselt und nur auf Ihrem Computer. Bundlemove und die Transporteure erhalten eine Zufallsnummer, den Ort, in Deutschland mit Postleitzahl, dazu Stockwerke, Termine und die Möbelliste. Die Postleitzahl braucht ein Transporteur für einen verlässlichen Preis. Ihre eigenen Notizen bleiben bei Ihnen. Ihre Adresse schicken Sie dem Transporteur selbst, nachdem Sie ein Angebot angenommen haben.

### Welche Sprachen spricht die App?

Deutsch, Englisch, Arabisch, Spanisch und Französisch. Nachrichten an Transporteure stehen in der Sprache des Landes, wenn sie zu diesen fünf gehört, sonst auf Englisch. Rechnen Sie damit, dass am Umzugstag nur die Landessprache gesprochen wird.

### Was passiert, wenn kein Transporter gefunden wird?

Gibt es 14 Tage vor dem Termin noch kein Angebot, informiert Sie Ihre App. Sie können dann den Termin ändern, weiter suchen oder einen eigenen Transporter buchen. Schicken Sie die Anfrage weniger als 14 Tage vorher ab, erfahren Sie es am nächsten Tag. Dafür muss die App offen sein. Deshalb bietet sie auch eine Kalendererinnerung an.

### Brauche ich ein Abo von Claude oder ChatGPT?

Nein. Die App funktioniert ohne KI. Mit einem Claude- oder ChatGPT-Tarif können Sie Ihren Transport auch in Claude Code, Claude Desktop oder Codex beschreiben, und Bundlemove füllt daraus das Formular aus. Ein API-Schlüssel ist nicht nötig.

### Darf ein Unternehmen Bundlemove nutzen?

Nicht geschäftlich. Bundlemove ist für private und andere nicht kommerzielle Zwecke kostenlos, unter der Lizenz PolyForm Noncommercial 1.0.0. Den Quellcode kann jeder lesen. Umzugsunternehmen, die mit der Software arbeiten möchten, fragen bitte vorher unter info@bundlemove.com. Eine Anfrage von Bundlemove zu beantworten kostet Transporteure nichts.

### Geht das auch auf der Website von ChatGPT oder claude.ai?

Noch nicht. Diese Websites erreichen keine App auf Ihrem eigenen Computer. Nutzen Sie Claude Code, Claude Desktop oder Codex oder einfach das Dashboard.

### Wer haftet, wenn etwas kaputtgeht?

Das Transportunternehmen, mit dem Sie den Vertrag schließen. Bundlemove vermittelt nur. Wie viel die Firma zahlt, hängt vom Land ab: in Deutschland höchstens 620 € je Kubikmeter (§ 451e HGB), in den USA nur 60 Cent je Pfund, wenn Sie auf vollen Schutz verzichten. Fragen Sie bei wertvollen Stücken nach zusätzlichem Schutz und melden Sie sichtbare Schäden sofort.

### Wie viel kann ich mitgeben?

Bundlemove ist für Ladungen bis etwa 15 m³ gedacht, also ungefähr den Inhalt einer kleinen Wohnung. Darüber ist ein eigener Transporter oft die bessere Wahl. Die App weist Sie darauf hin.
<!-- /faq -->

## Mitmachen

Die App hat keine Abhängigkeiten und keinen Build-Schritt. Einstieg: [Architektur](docs/architecture.md) und [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch). Alle Befehle stehen in der [englischen README](README.md#for-developers). Sicherheitslücken melden Sie bitte vertraulich, siehe [SECURITY.md](SECURITY.md).

## Gut zu wissen

Bundlemove vermittelt und ist kein Transportunternehmen. Den Vertrag schließen Sie mit dem Transporteur. Der Aufbau hält persönliche Angaben vom Dienst fern, ersetzt aber keine Rechtsberatung für alle, die einen Dienst betreiben.

Die Orte stammen von [GeoNames](https://www.geonames.org), die Preisniveaus von der [Weltbank](https://data.worldbank.org), beide unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) und für die App gekürzt. Die Umrisse der Länder kommen von [Natural Earth](https://www.naturalearthdata.com), die Transporteure von [OpenStreetMap](https://www.openstreetmap.org/copyright), © dessen Mitwirkende. Die Website findet die Stadt der Besucher mit [IP Geolocation by DB-IP](https://db-ip.com), CC BY 4.0.

Der Quellcode ist einsehbar, und die nicht kommerzielle Nutzung ist kostenlos: [PolyForm Noncommercial 1.0.0](LICENSE). Für den eigenen Umzug, zum Lernen oder in einem gemeinnützigen Verein dürfen Sie Bundlemove nutzen, ändern und weitergeben. Kommerzielle Nutzung ist nicht erlaubt, zum Beispiel durch ein Umzugsunternehmen oder in einem bezahlten Dienst. Fragen dazu an info@bundlemove.com. Fassungen bis 0.1.6 bleiben unter der AGPL-3.0, und Daten anderer behalten ihre eigene Lizenz, siehe [NOTICE](NOTICE). Der Dienst unter api.bundlemove.com läuft mit einer erweiterten Fassung, die nicht öffentlich ist. Was er bekommt und damit macht, steht unter [Datenschutz](docs/datenschutz.md).
