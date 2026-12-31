# Datenschutz

[English](privacy.md)

Bundlemove ist so gebaut, dass der Dienst die Angaben, die Sie erkennbar machen, gar nicht erst bekommt.

## Was auf Ihrem Computer bleibt

Name, Telefonnummer, E-Mail-Adresse, Straßen, vollständige Postleitzahlen und Orte liegen in einer einzigen verschlüsselten Datei, `private.db`, im Ordner `.bundlemove` in Ihrem Benutzerordner. Nur das Dashboard auf Ihrem Computer liest sie. Tests schlagen fehl, sobald der Teil der App, der mit dem Dienst oder Ihrem Agenten spricht, darauf zugreift.

## Wie die Daten geschützt sind

- **Verschlüsselt gespeichert.** Persönliche Angaben, Transporte, Anfragen, Angebote und Kontaktdaten der Transporteure sind mit AES-256-GCM verschlüsselt. Lesbar bleiben Zufallsnummern, Status, Zeitpunkte, Beträge und die Entfernung zu einem Transporteur in Kilometern.
- **Der Schlüssel bleibt bei Ihrem Computer.** Ihn schützt der Windows-Datenschutz (DPAPI), der macOS-Schlüsselbund oder der Secret Service unter Linux. Eine Kopie des Ordners, etwa aus einer Datensicherung oder von einer gestohlenen Festplatte, lässt sich anderswo nicht lesen. Fehlt so ein Dienst, weist die App beim Start darauf hin. Der Schlüssel liegt dann neben den Daten.
- **Nicht im Cloud-Ordner.** Die Daten liegen getrennt vom Programm, weil der Desktop oft nach OneDrive oder iCloud kopiert wird.
- **Verschlüsselt gesendet.** Anfragen gehen nur über HTTPS hinaus.

Die Verschlüsselung hilft nicht gegen jemanden, der Ihren entsperrten Computer unter Ihrem Konto benutzt. Auf einem neuen Computer lassen sich die alten Daten nicht öffnen, außer Sie haben sie vorher als Datei gespeichert.

Unter **Ihre Daten** auf der Seite Heute speichern Sie alle Transporte in einer Datei, als Sicherung oder für einen anderen Computer, und laden sie dort wieder. Nennt die Datei einen anderen Dienst als Ihren, fragt die App Sie, bevor sie ihn anspricht. In der Datei stehen Namen, Adressen und die Schlüssel zu abgeschickten Anfragen, und sie ist nicht verschlüsselt. Bewahren Sie sie sicher auf und löschen Sie sie, wenn Sie sie nicht mehr brauchen.

## Was der Dienst und Transporteure erhalten

- Eine Zufallsnummer wie `BM-7K2M-Q4XT`, die nur für einen Transport gilt und zu keinem Konto gehört
- In Deutschland die ersten zwei oder drei Ziffern der Postleitzahlen und den Namen der Region, in anderen Ländern den Ort. Hat er weniger als 50.000 Einwohner, steht dort die nächste größere Stadt im Umkreis von 30 km. Gibt es keine, steht dort der Ort selbst
- Ob der Transport über eine Zollgrenze geht, denn dann braucht der Transporteur Papiere. Das ergibt sich aus den beiden Ländern und verrät nichts Neues über Sie
- Stockwerke, Aufzüge, Art des Gebäudes, Weg zum Fahrzeug
- Termine, Möbelliste, gewünschte Hilfe und Ihren Hinweis

Die App zeigt Ihnen diese Liste vor dem Abschicken und bittet um Ihre Einwilligung. Erkannte Namen, Straßen, E-Mail-Adressen, Telefonnummern und Links werden aus dem Hinweis entfernt. Alles erkennt die App nicht. Lesen Sie den Hinweis deshalb noch einmal durch.

Wer den Dienst betreibt, kann sich jede neue Anfrage per E-Mail melden lassen. Die E-Mail enthält die Angaben oben ohne Ihren Hinweis und kann im Postfach bleiben, auch wenn Sie die Anfrage zurückziehen.

Um Transporteure anzufragen, schickt der Dienst ihnen die Ladungen einer Fahrt per E-Mail. Der Betreiber kann das von Hand tun oder automatisch geschehen lassen, sobald der Transporter voll genug ist. In der E-Mail stehen die ungefähren Gegenden, Stockwerke, Termine und die Dinge, aber kein Name. Ihr Hinweis steht nur darin, wenn ein Mensch sie verschickt. Bis zu zehn Transporteure können sie automatisch bekommen. Sie bleibt in deren Postfächern und im Ordner „Gesendet“ des Dienstes, auch wenn Sie die Anfrage zurückziehen.

Außerdem vermerkt der Dienst, wann Ihre App die Nachricht abgeholt hat, dass kein Transporter gefunden wurde.

Wenn Sie das zusätzliche Häkchen setzen, zeigt die Karte auf der Website Ihre Anfrage allen Besuchern: die zwei Regionen in Deutschland oder die zwei Städte in anderen Ländern, ganze Kubikmeter, wie viele Tage passen und ob ein Transporter gefunden ist. Außerhalb Deutschlands erscheinen nur Städte ab 50.000 Einwohnern. Ohne Häkchen erscheint sie dort nicht. Löschen Sie den Transport, verschwindet sie wieder.

Der Dienst speichert keine IP-Adressen. Gegen Massenanfragen zählt er im Arbeitsspeicher mit, wie oft eine Adresse anfragt, höchstens eine Stunde lang.

## Wenn Sie Transporteure selbst anfragen

Ein Dienst ist nicht beteiligt. Die App schreibt die Anfrage aus derselben Liste wie oben, also ohne Namen, Straße und vollständige Postleitzahl. Sie schicken sie aus Ihrem eigenen Postfach. Die angeschriebenen Transporteure sehen deshalb Ihre E-Mail-Adresse und den dort eingestellten Namen. Mehrere Transporteure in einer E-Mail sehen einander nicht. Antworten und Preise, die Sie eintragen, bleiben verschlüsselt auf Ihrem Computer und verschwinden, wenn Sie den Transport löschen.

Ihre Adresse schicken Sie erst, wenn Sie einen Transporteur gewählt haben.

## Wann ein Transporteur erfährt, wer Sie sind

Mit einem Dienst: Sobald alle im Bündel zugesagt haben, erhalten Sie die Kontaktdaten des Transporteurs. Die App schreibt eine E-Mail mit Ihrer Adresse, und Sie schicken sie aus Ihrem eigenen Postfach an den Transporteur.

## Löschen

**Alles löschen** auf der Seite Heute entfernt alle Transporte auf einmal. Wenn Sie einen Transport löschen, verschwindet er von Ihrem Computer, und die Anfrage wird beim Dienst samt Entwürfen dazu zurückgezogen. Von selbst werden Anfragen 30 Tage nach ihrem letzten möglichen Termin gelöscht, das Protokoll der Ereignisse nach 90 Tagen. Einen bestätigten Transport können Sie beim Dienst nicht mehr zurückziehen, Ihre eigene Kopie aber jederzeit löschen.

## Wann Daten an andere gehen können

- **Ihr Agent.** Wenn Sie Bundlemove in Claude Code, Claude Desktop, Cursor oder Codex nutzen, sieht der Anbieter, was Sie dort schreiben. Das Dashboard selbst nutzt keine KI.
- **Umzugsfirmen über Ihren Agenten anfragen.** Ihr Agent zeigt Ihnen die Anfrage und fragt einmal nach Ihrem Ja. Es gilt für diese Nachricht und höchstens 5 Firmen. Erst danach bekommt er deren Adressen, verschickt die Anfrage aus dem Postfach, das Sie verbunden haben, und liest dort die Antworten. Bundlemove speichert die Art des Postfachs, zum Beispiel Gmail, aber nicht die Adresse, und wann Sie Ja gesagt haben. Unter **Ihre Daten** sehen Sie, wer die Anfrage bekommen hat. Der Anbieter Ihres Agenten und der Verbindung sieht diese E-Mails. In der Anfrage stehen ungefähre Gegend, Stockwerke, Termin und Möbel, nicht Ihr Name und Ihre Straße. Ihr Postfach zeigt den Firmen Ihren Absendernamen und Ihre E-Mail-Adresse, wie bei jeder E-Mail. Bei einem Kontaktformular entscheiden Sie, welche Kontaktdaten hineinkommen. Bundlemove selbst hat keinen Zugriff auf Ihr Postfach.
- **Transporteure suchen.** Die ungefähre Lage der beiden Orte geht an den Overpass-Dienst von OpenStreetMap. Wie jede Website sieht er dabei Ihre Internetadresse, sonst erfährt er nichts über den Transport. Gefragt wird nur, wenn Sie auf Suchen klicken oder Ihr Agent für Sie sucht.

## Wenn Sie einen Dienst betreiben

Eine Zufallsnummer erschwert die Zuordnung zu einer Person. Die DSGVO gilt trotzdem: Strecke, Termin und Möbelliste können auf jemanden hinweisen, und auch Kontaktdaten von Transporteuren können personenbezogen sein. Sie brauchen eine Rechtsgrundlage, eine Datenschutzerklärung, ein Impressum und Verträge mit Ihrem Hoster. Lassen Sie das anwaltlich prüfen. Diese Seite beschreibt die Software und ist keine Rechtsberatung.
