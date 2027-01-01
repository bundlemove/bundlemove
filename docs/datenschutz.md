# Datenschutz

[English](privacy.md)

Bundlemove ist so gebaut, dass der Dienst die Angaben, die Sie erkennbar machen, gar nicht erst bekommt.

## Was auf Ihrem Computer bleibt

Name, Telefonnummer, E-Mail-Adresse, Straßen, Hausnummern und Ihre eigenen Notizen liegen verschlüsselt im Ordner `.bundlemove` in Ihrem Benutzerordner. Name, Kontaktdaten und Straßen haben eine eigene Datei, `private.db`, die nur das Dashboard auf Ihrem Computer liest. Ihre Notizen liegen beim Transport. Nutzen Sie einen Agenten, kann er sie lesen. Tests schlagen fehl, sobald der Teil der App, der mit dem Dienst oder Ihrem Agenten spricht, darauf zugreift.

## Wie die Daten geschützt sind

- **Verschlüsselt gespeichert.** Persönliche Angaben, Transporte, Anfragen, Angebote und Kontaktdaten der Transporteure sind mit AES-256-GCM verschlüsselt. Lesbar bleiben Zufallsnummern, Status, Zeitpunkte, Beträge und die Entfernung zu einem Transporteur in Kilometern.
- **Der Schlüssel bleibt bei Ihrem Computer.** Ihn schützt der Windows-Datenschutz (DPAPI), der macOS-Schlüsselbund oder der Secret Service unter Linux. Eine Kopie des Ordners, etwa aus einer Datensicherung oder von einer gestohlenen Festplatte, lässt sich anderswo nicht lesen. Fehlt so ein Dienst, weist die App beim Start darauf hin. Der Schlüssel liegt dann neben den Daten.
- **Nicht im Cloud-Ordner.** Die Daten liegen getrennt vom Programm, weil der Desktop oft nach OneDrive oder iCloud kopiert wird.
- **Verschlüsselt gesendet.** Anfragen gehen nur über HTTPS hinaus.

Die Verschlüsselung hilft nicht gegen jemanden, der Ihren entsperrten Computer unter Ihrem Konto benutzt. Auf einem neuen Computer lassen sich die alten Daten nicht öffnen, außer Sie haben sie vorher als Datei gespeichert.

Unter **Ihre Daten** auf der Seite Heute speichern Sie alle Transporte in einer Datei, als Sicherung oder für einen anderen Computer, und laden sie dort wieder. Nennt die Datei einen anderen Dienst als Ihren, fragt die App Sie, bevor sie ihn anspricht. In der Datei stehen Namen, Adressen und die Schlüssel zu abgeschickten Anfragen, und sie ist nicht verschlüsselt. Bewahren Sie sie sicher auf und löschen Sie sie, wenn Sie sie nicht mehr brauchen.

## Was der Dienst und Transporteure erhalten

- Eine Zufallsnummer wie `BM-7K2M-Q4XT`, die nur für einen Transport gilt und zu keinem Konto gehört
- Abhol- und Lieferort, in Deutschland mit Postleitzahl. Ein Transporteur braucht sie, um den Weg zu berechnen und einen verlässlichen Preis zu nennen. In anderen Ländern bleibt die Postleitzahl bei Ihnen, weil sie in manchen eine einzelne Straße bezeichnet
- Ob der Transport über eine Zollgrenze geht, denn dann braucht der Transporteur Papiere. Das ergibt sich aus den beiden Ländern und verrät nichts Neues über Sie
- Stockwerke, Aufzüge, Art des Gebäudes, Weg zum Fahrzeug
- Termine, Möbelliste und gewünschte Hilfe. Die Namen, die Sie für eigene Sachen eintippen, gehen nicht an einen Dienst. Er bekommt nur Größe und Anzahl, und Transporteure lesen „weiteres Möbelstück“

Die App zeigt Ihnen diese Liste vor dem Abschicken und bittet um Ihre Einwilligung. Ihre eigenen Notizen stehen nicht darin und bleiben auf Ihrem Computer.

Wer den Dienst betreibt, kann sich neue Anfragen per E-Mail melden lassen. Die E-Mail nennt nur, wie viele es sind, und nichts über sie.

Um Transporteure anzufragen, schickt der Dienst ihnen die Ladungen einer Fahrt per E-Mail. Der Betreiber kann das von Hand tun oder automatisch geschehen lassen, sobald der Transporter voll genug ist. In der E-Mail steht jede Ladung mit ihrer Nummer, mit Postleitzahl und Ort, Stockwerken, Terminen und den Dingen, aber ohne Namen. Die Menschen in einem Transporter erfahren nicht, wer die anderen sind. Automatisch bekommen sie höchstens zehn Transporteure auf einmal. Sie bleibt in deren Postfächern und im Ordner „Gesendet“ des Dienstes, auch wenn Sie die Anfrage zurückziehen.

Von den Antworten speichert der Dienst Preis, Tag und Versicherung, nie die E-Mail selbst.

### Der Dienst unter api.bundlemove.com

Er läuft mit einer erweiterten Fassung von Bundlemove, deren Code nicht öffentlich ist. Er bekommt genau das, was oben steht, denn das bestimmt Ihre App, und deren Code ist öffentlich. Mit diesen Angaben macht er etwas mehr:

- Er ist ein Bote: Er gibt Ihre Anfrage weiter und bringt die Angebote zurück. Eine Ladung, die allein einen Transporter füllt, kann sofort an Transporteure gehen. Für jede andere sucht er zuerst einen geteilten Transporter. Gibt es 21 Tage vor Ihrem ersten möglichen Tag keinen, fragt er Transporteure für Ihre Ladung allein an
- Zurzeit gibt ein Mensch jede Anfrage frei. Später kann der Dienst von selbst senden, und zwar nur an Transporteure, bei denen öffentliche Seiten eine echte Firma zeigten, die nach eigener Angabe die Ladung versichert. Sagen sie ab, kann er andere fragen, und jeden kann er einmal um einen besseren Preis bitten. Diese E-Mail nennt die Fahrt und einen Preis und nichts über Sie
- Hat ein Transporteur eine Frage zu Ihrer Ladung, gibt er eine kurze Zusammenfassung an Ihre App weiter, ohne Telefonnummer, E-Mail-Adresse oder Links des Transporteurs. Ist nicht klar, wessen Ladung gemeint ist, wartet die Frage auf uns
- Zahlen zu abgeschlossenen Fahrten behält er ein Jahr: Volumen, Kilometer, Zahl der Personen, Länder und Preis. Nummern von Anfragen, Orte und Namen sind nicht dabei. Damit füllen wir Transporter besser
- Er speichert, was öffentliche Seiten über einen Transporteur sagen: Bewertung, Leistungen, ob es die Firma gibt und ob sie versichert ist

Außerdem vermerkt der Dienst, wann Ihre App die Nachricht abgeholt hat, dass kein Transporter gefunden wurde.

Wenn Sie das zusätzliche Häkchen setzen, zeigt die Karte auf der Website Ihre Anfrage allen Besuchern: die zwei Regionen in Deutschland oder die zwei Städte in anderen Ländern, nie die volle Postleitzahl, ganze Kubikmeter, wie viele Tage passen und ob ein Transporter gefunden ist. Außerhalb Deutschlands erscheinen nur Städte ab 50.000 Einwohnern. Ohne Häkchen erscheint sie dort nicht. Löschen Sie den Transport, verschwindet sie wieder.

Der Dienst speichert keine IP-Adressen. Gegen Massenanfragen zählt er im Arbeitsspeicher mit, wie oft eine Adresse anfragt, höchstens eine Stunde lang.

## Wenn Sie Transporteure selbst anfragen

Ein Dienst ist nicht beteiligt. Die App schreibt die Anfrage aus derselben Liste wie oben, also ohne Namen, Straße und Ihre Notizen. Bevor sie rausgehen kann, tragen Sie die E-Mail-Adresse ein, an die die Transporteure antworten sollen. Sie liegt verschlüsselt in `private.db` auf Ihrem Computer und steht in der Anfrage. Nur die angeschriebenen Transporteure sehen sie, dazu den Namen, der in Ihrem Postfach eingestellt ist. Mehrere Transporteure in einer E-Mail sehen einander nicht. Antworten und Preise, die Sie eintragen, bleiben verschlüsselt auf Ihrem Computer und verschwinden, wenn Sie den Transport löschen.

Ihre Adresse schicken Sie erst, wenn Sie einen Transporteur gewählt haben.

## Wann ein Transporteur erfährt, wer Sie sind

Mit einem Dienst: Sobald alle im Bündel zugesagt haben, erhalten Sie die Kontaktdaten des Transporteurs. Die App schreibt eine E-Mail mit Ihrer Adresse, und Sie schicken sie aus Ihrem eigenen Postfach an den Transporteur.

## Löschen

**Alles löschen** auf der Seite Heute entfernt alle Transporte auf einmal. Wenn Sie einen Transport löschen, verschwindet er von Ihrem Computer, und die Anfrage wird beim Dienst samt Entwürfen dazu zurückgezogen. Von selbst werden Anfragen mit Preisen, Fragen und Nachrichten dazu 7 Tage nach ihrem letzten möglichen Termin gelöscht, das Protokoll der Ereignisse nach 30 Tagen. Solange eine Anfrage da ist, führt der Dienst unter api.bundlemove.com dazu auch eine Aufzeichnung Schritt für Schritt: was ankam, was geantwortet wurde, was an Transporteure geschrieben wurde und wann. Darin steht nichts, was nicht schon in der Anfrage oder in diesen Nachrichten steht. Sie ist verschlüsselt, nur der Betreiber des Dienstes kann sie öffnen, und sie wird mit der Anfrage gelöscht. Der Dienst zählt 30 Tage lang, wie viele Aufrufe er beantwortet hat und welche Fehler es gab, ohne festzuhalten, von wem. Sobald ein Transport vereinbart ist, löscht der Dienst Möbelliste, Stockwerke und gewünschte Hilfe, die Texte an Transporteure und die anderen Preise. Einen bestätigten Transport können Sie beim Dienst nicht mehr zurückziehen, Ihre eigene Kopie aber jederzeit löschen.

**Alles stoppen** auf derselben Seite beendet alles mit einem Klick: keine Anfragen, keine Preisverhandlung, keine Suche nach Antworten, keine gemeinsame Fahrt. Anfragen bei einem Dienst werden zurückgezogen, und Ihre Erlaubnis endet. Was verschickt ist, lässt sich nicht zurückholen; die Seite zeigt, wie viele Transporteure eine Anfrage haben. Ihr Assistent kann für Sie stoppen, wieder einschalten können nur Sie.

## Wann Daten an andere gehen können

- **Ihr Agent.** Wenn Sie Bundlemove in Claude Code, Claude Desktop, Cursor oder Codex nutzen, sieht der Anbieter, was Sie dort schreiben. Das Dashboard selbst nutzt keine KI.
- **Umzugsfirmen über Ihren Agenten anfragen.** Ihr Agent zeigt Ihnen die Anfrage und fragt nach Ihrem Ja. Es gilt für diese Nachricht und höchstens 5 Firmen oder, wenn Sie das wählen, für alle Ihre Transporte, bis Sie es zurücknehmen ([die Erlaubnis](../TERMS.md#erlaubnis-transporteure-anzufragen)). Erst danach bekommt er deren Adressen, verschickt die Anfrage aus dem Postfach, das Sie verbunden haben, und liest dort die Antworten. Bundlemove speichert die Art des Postfachs, zum Beispiel Gmail, aber nicht die Adresse, und wann Sie Ja gesagt haben. Unter **Ihre Daten** sehen Sie, wer die Anfrage bekommen hat. Der Anbieter Ihres Agenten und der Verbindung sieht diese E-Mails. In der Anfrage stehen Ort, in Deutschland mit Postleitzahl, Stockwerke, Termin und Möbel, nicht Ihr Name und Ihre Straße. Die E-Mail-Adresse, die Sie im Dashboard eingetragen haben, sieht Ihr Agent nicht. Die Firmen antworten an das Postfach, aus dem die Anfrage kam. Ihr Postfach zeigt den Firmen Ihren Absendernamen und Ihre E-Mail-Adresse, wie bei jeder E-Mail. Bei einem Kontaktformular entscheiden Sie, welche Kontaktdaten hineinkommen. Bundlemove selbst hat keinen Zugriff auf Ihr Postfach.
- **Transporteure prüfen.** Ihr Agent schlägt Firmen auf öffentlichen Seiten nach, mit Firmenname und Ort. Über Sie und Ihren Transport gibt er dabei nichts ein. Bundlemove speichert verschlüsselt, was er gefunden hat: Bewertung, Leistungen, ob es die Firma gibt und ob sie versichert ist, und die Adressen der Seiten.
- **Transporteure suchen.** Die ungefähre Lage der beiden Orte geht an den Overpass-Dienst von OpenStreetMap. Wie jede Website sieht er dabei Ihre Internetadresse, sonst erfährt er nichts über den Transport. Gefragt wird nur, wenn Sie auf Suchen klicken oder Ihr Agent für Sie sucht. Ihr Agent sucht außerdem bei Google oder Bing und öffnet die Websites der Firmen. In diese Suche kommt nur der Name des Ortes, nie Ihr Name, Ihre Adresse oder das, was Sie transportieren.

## Wenn Sie einen Dienst betreiben

Eine Zufallsnummer erschwert die Zuordnung zu einer Person. Die Regeln zum Datenschutz gelten trotzdem: Strecke, Termin und Möbelliste können auf jemanden hinweisen, und auch Kontaktdaten von Transporteuren können personenbezogen sein. Sie brauchen eine Rechtsgrundlage, eine Datenschutzerklärung, ein Impressum und Verträge mit Ihrem Hoster. Lassen Sie das anwaltlich prüfen. Diese Seite beschreibt die Software und ist keine Rechtsberatung.
