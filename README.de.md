<div align="center">

<img src="web/logo.svg" width="96" alt="">

# Bundlemove

**Nur ein paar Möbel? Teilen Sie sich den Transporter und die Kosten.**

Sagen Sie, was wohin soll. Bundlemove füllt das Formular aus, findet andere mit derselben Strecke und teilt den Preis fair auf.<br>Name und Adresse bleiben auf Ihrem Computer.

[English](README.md) · [Demo starten](#ausprobieren) · [Fragen](#häufige-fragen) · [Datenschutz](docs/datenschutz.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/bundles-de-dark.png">
  <img src="docs/images/bundles-de-light.png" alt="Bundlemove-Dashboard: Ladungen für einen gemeinsamen Transporter, Auslastung und Strecke auf der Deutschlandkarte">
</picture>

Bundlemove ist eine kostenlose Open-Source-App für **Beiladungen** in Deutschland: Ihre Möbel fahren in einem Transporter mit, der ohnehin in Ihre Richtung unterwegs ist. Die App läuft auf Ihrem eigenen Computer, auf Deutsch und Englisch. Sie funktioniert ohne KI, aber auch in Claude oder Codex mit dem Claude- oder ChatGPT-Tarif, den Sie schon haben.

## So funktioniert es

### 1. Erzählen Sie von Ihrem Transport

Sprechen oder tippen Sie. „Ein Sofa, ein Schreibtisch und zehn Kartons aus Berlin, dritter Stock ohne Aufzug, nach München, irgendwann zwischen dem 15. und 19. Januar“ füllt schon fast das ganze Formular.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dictate-de-dark.png">
  <img src="docs/images/dictate-de-light.png" alt="Ein Feld, um den Transport in eigenen Worten zu beschreiben, mit Knopf zum Sprechen">
</picture>

### 2. Ergänzen Sie, was fehlt

Bundlemove fragt nur nach dem, was noch offen ist: Stockwerke, Aufzüge, Termine, Schweres oder Zerbrechliches, Hilfe beim Packen oder Abbauen. Volumen und geschätzter Preis stehen immer daneben.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/check-de-dark.png">
  <img src="docs/images/check-de-light.png" alt="Das ausgefüllte Formular mit Abholung, Lieferung, Termin, Möbeln und Preisschätzung">
</picture>

### 3. Sehen Sie genau, was Ihren Computer verlässt

Name, Telefonnummer und Adressen bleiben bei Ihnen. Transporteure sehen eine Zufallsnummer, die ungefähre Gegend, Stockwerke, Termine und die Möbelliste.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/privacy-de-dark.png">
  <img src="docs/images/privacy-de-light.png" alt="Zwei Spalten: was auf diesem Computer bleibt und was an Bundlemove und Transporteure geht">
</picture>

### 4. Zahlen Sie nur Ihren Anteil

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

Sie brauchen [Node.js](https://nodejs.org) ab Version 22.13, sonst nichts.

```bash
git clone https://github.com/OWNER/bundlemove.git
cd bundlemove
npm run demo
```

Die Demo öffnet sich im Browser und zeigt erfundene Daten. Für Ihren eigenen Transport starten Sie `npm start`.

> [!NOTE]
> Einen öffentlichen Bundlemove-Dienst gibt es noch nicht. Bis dahin schickt die App Ihre Anfrage nirgendwohin. Sie können mit den eingebauten Werkzeugen selbst einen Transporter suchen oder [einen Dienst betreiben](docs/hub.md) (auf Englisch).

## In Claude oder ChatGPT nutzen

Öffnen Sie diesen Ordner in Claude Code und sagen Sie, was Sie transportieren möchten. Für Claude Desktop oder Codex mit ChatGPT-Tarif zeigt `npm run connect` die wenigen Zeilen, die Sie eintragen.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/agent-de-dark.png">
  <img src="docs/images/agent-de-light.png" alt="Illustration eines Chats, in dem Claude mit Bundlemove einen Transport anlegt und zwei Fragen stellt">
</picture>

*Illustration. Die Zahlen stammen aus der App, die Formulierung wählt Claude.*

Ihr Agent kann einen Transport anlegen, ergänzen und den Preis schätzen. Abschicken und Angebote annehmen kann er nicht. Das machen Sie im Dashboard. Was Sie im Chat sagen, geht an Anthropic oder OpenAI. Lassen Sie Name und Adresse dort weg, Bundlemove braucht sie nicht.

## Was es kostet

Die App ist kostenlos. Für den Transport gelten diese Richtwerte für Ihren Anteil:

<!-- prices -->
| Strecke | 3 m³ | 5 m³ | 10 m³ |
| --- | --- | --- | --- |
| Innerhalb von Berlin | 150–170 € | 150–175 € | 225–285 € |
| Berlin – Hamburg | 170–215 € | 225–285 € | 360–455 € |
| Berlin – München | 195–250 € | 270–340 € | 450–570 € |
| Köln – Berlin | 195–245 € | 265–335 € | 440–560 € |
| Berlin – Leipzig | 150–175 € | 185–235 € | 300–385 € |
| Hamburg – Frankfurt | 185–235 € | 250–315 € | 410–520 € |
| Stuttgart – München | 150–195 € | 200–255 € | 325–410 € |
<!-- /prices -->

Geschätzt nach Volumen und Strecke, kein Angebot.

## Selbst Transporte organisieren

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/requests-de-dark.png">
  <img src="docs/images/requests-de-light.png" alt="Alle Anfragen in einer Tabelle mit Stand, verbleibenden Tagen und Hinweis, ob die Person informiert ist">
</picture>

Für Umzugsfirmen, Studierendengruppen oder den Betrieb eines Bundlemove-Dienstes schalten Sie in den Einstellungen **Transporte organisieren** ein. Oben erscheint dann der Schalter **Kundensicht | Betreibersicht**. In der Demo ist er schon da: Schicken Sie einen Transport in der Kundensicht ab, schalten Sie um, und er steht unter **Anfragen**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/bundle-de-dark.png">
  <img src="docs/images/bundle-de-light.png" alt="Ein Bündel mit zwei Ladungen, zwei Angeboten und dem Anteil jeder Ladung am Preis">
</picture>

- **Anfragen** zeigt alles, was eingegangen ist, das Dringendste zuerst: wer vor der 14-Tage-Grenze noch ein Angebot braucht und ob die Nachricht in der App der Person angekommen ist.
- **Bündel** werden nach Strecke, Termin und Platz vorgeschlagen, samt gesparter Kilometer.
- **Transporteure** kommen aus einer kostenlosen Suche in OpenStreetMap, oder Sie tragen eigene ein.
- **E-Mails an Transporteure** schreibt die App vor. Ohne Ihre Freigabe geht nichts raus, und gesendet wird aus Ihrem eigenen Mailprogramm.
- **Angebote** stehen nebeneinander und werden auf den Cent genau aufgeteilt.

## Häufige Fragen

<!-- faq -->
### Was ist eine Beiladung?

Bei einer Beiladung nimmt ein Transporter, der ohnehin in Ihre Richtung fährt, Ihre Möbel mit. Alle zahlen nur ihren Anteil an der Fahrt. Das eignet sich für Einzelstücke, WG-Zimmer und kleine Wohnungen. Dafür sollten Sie beim Termin etwas flexibel sein.

### Was macht Bundlemove?

Bundlemove ist eine kostenlose Open-Source-App für kleine Möbeltransporte innerhalb Deutschlands. Sie erzählen, was wohin soll, die App füllt das Formular aus, findet andere Ladungen mit derselben Strecke und denselben Tagen und teilt das Angebot des Transporteurs fair auf.

### Was kostet eine Beiladung in Deutschland?

Als Richtwert kosten 3 bis 5 m³ Möbel innerhalb einer Stadt etwa 150 bis 175 € und zwischen Berlin und München etwa 195 bis 340 €. Entscheidend sind Volumen und Strecke. Das sind Schätzungen nach den Richtpreisen von Bundlemove, keine Angebote. Den endgültigen Preis nennt der Transporteur.

### Sieht Bundlemove meinen Namen und meine Adresse?

Nein. Name, Telefonnummer, E-Mail und Adressen liegen nur auf Ihrem Computer. Bundlemove erhält eine Zufallsnummer, die ersten zwei oder drei Ziffern der Postleitzahlen, Stockwerke, Termine und die Möbelliste. Ihre Adresse schicken Sie dem Transporteur selbst, nachdem Sie ein Angebot angenommen haben.

### Was passiert, wenn kein Transporter gefunden wird?

Gibt es 14 Tage vor dem Termin noch kein Angebot, informiert Sie Ihre App. Sie können dann den Termin ändern, weiter suchen oder einen eigenen Transporter buchen. Schicken Sie die Anfrage weniger als 14 Tage vorher ab, erfahren Sie es am nächsten Tag. Dafür muss die App offen sein. Deshalb bietet sie auch eine Kalendererinnerung an.

### Brauche ich ein Abo von Claude oder ChatGPT?

Nein. Die App funktioniert ohne KI, auch das Diktieren. Mit einem Claude- oder ChatGPT-Tarif können Sie Bundlemove zusätzlich in Claude Code, Claude Desktop oder Codex nutzen oder Ihre Beschreibung dort auswerten lassen. Ein API-Schlüssel ist nicht nötig.

### Geht das auch auf der Website von ChatGPT oder claude.ai?

Noch nicht. Diese Websites erreichen keine App auf Ihrem eigenen Computer. Nutzen Sie Claude Code, Claude Desktop oder Codex oder einfach das Dashboard.

### Wer haftet, wenn etwas kaputtgeht?

Das Transportunternehmen, mit dem Sie den Vertrag schließen. Bundlemove vermittelt nur. Bei Umzugsgut ist die Haftung gesetzlich auf 620 € je Kubikmeter begrenzt (§ 451e HGB). Fragen Sie bei wertvollen Stücken nach zusätzlichem Schutz und melden Sie sichtbare Schäden spätestens am Tag nach der Lieferung.

### Wie viel kann ich mitgeben?

Bundlemove ist für Ladungen bis etwa 15 m³ gedacht, also ungefähr den Inhalt einer kleinen Wohnung. Darüber ist ein eigener Transporter oft die bessere Wahl. Die App weist Sie darauf hin.

### Funktioniert das auch außerhalb Deutschlands?

Nein. Abholung und Lieferung müssen in Deutschland liegen. Preise, Postleitzahlen und rechtliche Hinweise gelten für Deutschland.
<!-- /faq -->

## Mitmachen

Keine Abhängigkeiten, kein Build. Einstieg: [Architektur](docs/architecture.md) und [CONTRIBUTING.md](CONTRIBUTING.md) (auf Englisch).

## Gut zu wissen

Bundlemove vermittelt und ist kein Transportunternehmen. Den Vertrag schließen Sie mit dem Transporteur. Der Aufbau hält persönliche Angaben vom Dienst fern, ersetzt aber keine Rechtsberatung für alle, die einen Dienst betreiben.

Kartendaten © [OpenStreetMap](https://www.openstreetmap.org/copyright)-Mitwirkende. Der Aufbau des Projekts ist von [Sellbird](https://github.com/ethanplusai/sellbird) inspiriert, der Code ist eigenständig.

[AGPL-3.0](LICENSE): nutzen, ändern, weitergeben. Wer eine geänderte Fassung als Dienst anbietet, veröffentlicht auch die Änderungen.
