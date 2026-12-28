# Datenschutz

[English](privacy.md)

Bundlemove ist so gebaut, dass der Dienst die Angaben, die Sie erkennbar machen, gar nicht erst bekommt.

## Was auf Ihrem Computer bleibt

Name, Telefonnummer, E-Mail-Adresse, Straßen, vollständige Postleitzahlen und Orte liegen in einer einzigen Datei, `data/private.db`. Nur das Dashboard auf Ihrem Computer liest sie. Tests schlagen fehl, sobald der Teil der App, der mit dem Dienst, Ihrem Agenten oder einer KI spricht, darauf zugreift.

## Was der Dienst und Transporteure erhalten

- Eine Zufallsnummer wie `BM-7K2M-Q4XT`, die nur für einen Transport gilt und zu keinem Konto gehört
- Die ersten zwei oder drei Ziffern der Postleitzahlen und den Namen der Region
- Stockwerke, Aufzüge, Art des Gebäudes, Weg zum Fahrzeug
- Termine, Möbelliste, gewünschte Hilfe und Ihren Hinweis

Die App zeigt Ihnen diese Liste vor dem Abschicken und bittet um Ihre Einwilligung. Erkannte Namen, Straßen, E-Mail-Adressen, Telefonnummern und Links werden aus dem Hinweis entfernt. Alles erkennt die App nicht. Lesen Sie den Hinweis deshalb noch einmal durch.

Außerdem vermerkt der Dienst, wann Ihre App die Nachricht abgeholt hat, dass kein Transporter gefunden wurde.

Der Dienst speichert keine IP-Adressen. Gegen Massenanfragen zählt er eine Minute lang im Arbeitsspeicher mit, wie oft eine Adresse anfragt.

## Wann ein Transporteur erfährt, wer Sie sind

Sobald alle im Bündel zugesagt haben, erhalten Sie die Kontaktdaten des Transporteurs. Die App schreibt eine E-Mail mit Ihrer Adresse, und Sie schicken sie aus Ihrem eigenen Postfach an den Transporteur.

## Löschen

Wenn Sie einen Transport löschen, verschwindet er von Ihrem Computer, und die Anfrage wird beim Dienst samt Entwürfen dazu zurückgezogen. Von selbst werden Anfragen 30 Tage nach ihrem letzten möglichen Termin gelöscht. Einen bestätigten Transport können Sie beim Dienst nicht mehr zurückziehen, Ihre eigene Kopie aber jederzeit löschen.

## Wann Daten an andere gehen können

- **KI.** Mit *Mit Claude ausfüllen* oder *ChatGPT* geht Ihr Text an diesen Anbieter, nachdem erkannte Namen, Straßen, E-Mail-Adressen und Nummern entfernt wurden. Wenn Sie Bundlemove in Claude Code, Claude Desktop oder Codex nutzen, sieht der Anbieter, was Sie dort schreiben.
- **Sprechen.** Die App nutzt die Spracherkennung auf Ihrem Computer, wenn der Browser sie anbietet. Sonst weist sie darauf hin, dass die Aufnahme an den Browserhersteller ginge, und fragt vorher.
- **Transporteure suchen.** Das Suchgebiet geht an den Overpass-Dienst von OpenStreetMap.

## Wenn Sie einen Dienst betreiben

Eine Zufallsnummer erschwert die Zuordnung zu einer Person. Die DSGVO gilt trotzdem: Strecke, Termin und Möbelliste können auf jemanden hinweisen, und auch Kontaktdaten von Transporteuren können personenbezogen sein. Sie brauchen eine Rechtsgrundlage, eine Datenschutzerklärung, ein Impressum und Verträge mit Ihrem Hoster. Lassen Sie das anwaltlich prüfen. Diese Seite beschreibt die Software und ist keine Rechtsberatung.
