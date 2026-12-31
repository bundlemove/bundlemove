# Hilfe

[English](troubleshooting.md)

## Die App startet nicht

| Was Sie sehen | Was hilft |
| --- | --- |
| `Bundlemove needs Node.js 22.13 or newer` | Installieren Sie die aktuelle Version von [nodejs.org](https://nodejs.org) und öffnen Sie ein neues Terminal |
| `npm` wird nicht erkannt oder nicht gefunden | Node.js fehlt, oder das Terminal war bei der Installation schon offen. Öffnen Sie ein neues |
| PowerShell meldet, dass Skripts deaktiviert sind | Geben Sie `npm.cmd run demo` statt `npm run demo` ein |
| `Port 5252 is in use` | Ein anderes Programm nutzt den Port. Wählen Sie einen anderen, siehe unten |
| Der Browser öffnet sich nicht | Kopieren Sie die Adresse hinter `Open:` aus dem Terminal |
| „Dieses Dashboard ist gesperrt“ | Starten Sie `npm start` noch einmal. Die Seite öffnet sich dann mit Ihrem Schlüssel |
| `its key is not available here` | Siehe [Daten lassen sich nicht öffnen](#daten-lassen-sich-nicht-öffnen) |

Ein anderer Port, hier 5260:

```bash
# macOS und Linux
PORT=5260 npm start
```

```powershell
# Windows PowerShell
$env:PORT=5260; npm start
```

Die Links Ihres Agenten verwenden immer Port 5252.

## Der Agent kennt Bundlemove nicht

1. Prüfen Sie, ob `node --version` mindestens 22.13 anzeigt.
2. Claude Code fragt einmal, ob es den Server in diesem Ordner nutzen darf. `/mcp` zeigt, ob er verbunden ist.
3. Schalten Sie `bundlemove` in Cursor in den MCP-Einstellungen ein.
4. Tragen Sie in Claude Desktop und Codex die Zeilen aus `npm run connect` ein. Beenden Sie das Programm danach ganz und starten Sie es neu.
5. Wenn Sie Node.js mit einem Versionsmanager installiert haben, findet der Agent `node` vielleicht nicht. Tragen Sie dann den vollständigen Pfad ein.
6. Wenn Sie den Ordner verschoben haben, starten Sie `npm run connect` noch einmal, denn der Pfad hat sich geändert.

Die Links Ihres Agenten funktionieren nur, solange das Dashboard läuft. Sie starten es mit `npm start`.

## Mein Agent kann den Umzugsfirmen nicht schreiben

Bundlemove hat kein eigenes Postfach. Ihr Agent braucht eine Verbindung zu Ihrem.

1. Öffnen Sie in Claude die Einstellungen, dann Konnektoren, und verbinden Sie Gmail oder Microsoft 365. Claude Code nutzt dieselben Konnektoren, wenn Sie dort mit Ihrem Claude-Konto angemeldet sind. `/mcp` zeigt sie an.
2. Für ein anderes Postfach oder in Cursor und Codex fügen Sie einen MCP-Server für E-Mail hinzu, dem Sie vertrauen.
3. Für Kontaktformulare braucht der Agent einen Browser, zum Beispiel Claude in Chrome.
4. Ohne all das schicken Sie die Anfragen aus dem Dashboard ab. Die Preise kann Ihr Agent trotzdem notieren, wenn Sie ihm sagen, was die Firmen geantwortet haben.

Bundlemove weist den Agenten an, Ihnen Firmen und Text vor dem Abschicken zu zeigen. Vielleicht fragt Ihr Agent auch selbst, bevor er das Postfach nutzt. Lassen Sie diese Frage eingeschaltet.

## Ich kann meine Anfrage nicht abschicken

Ohne Dienst fragen Sie Transporteure selbst an: Die App sucht Firmen in der Nähe und schreibt die Anfrage, Sie schicken sie aus Ihrem Postfach. Findet die Suche niemanden, tragen Sie eine Firma von Hand ein.

Einen öffentlichen Dienst, der Ladungen zusammenbringt, gibt es noch nicht. Wenn Sie die Adresse eines Dienstes kennen, geben Sie `npm run service https://hub.example.com` mit dieser Adresse ein. `npm run service` ohne Adresse trennt die Verbindung wieder.

## Wo liegen meine Daten?

Im Ordner `.bundlemove` in Ihrem Benutzerordner, nicht im Programmordner. Die Demo hat darin einen eigenen Ordner, `demo`. Wenn Sie alles löschen möchten, löschen Sie zuerst abgeschickte Anfragen in der App, damit sie beim Dienst zurückgezogen werden. Beenden Sie dann die App und löschen Sie den Ordner.

## Daten lassen sich nicht öffnen

Die Daten sind verschlüsselt. Der Schlüssel gehört zu dem Computer und dem Benutzerkonto, mit denen sie angelegt wurden. Auf einem anderen Computer bleiben sie unlesbar. Niemand kann sie für Sie wiederherstellen.

Für einen anderen Computer wählen Sie auf dem alten unter **Heute**, **Ihre Daten** den Knopf **Als Datei speichern** und auf dem neuen **Datei laden**. Die Datei ist nicht verschlüsselt. Bewahren Sie sie sicher auf.

Wenn Sie die alten Daten nicht brauchen, beenden Sie die App, benennen Sie den Ordner `.bundlemove` um und starten Sie neu. Bundlemove legt dann einen neuen an.

Unter Linux kommt der Schlüssel über `secret-tool` in den Secret Service. Fehlt das Programm, weist die App beim Start darauf hin, und der Schlüssel liegt neben den Daten.

## Aktualisieren

Beenden Sie die App, führen Sie im Ordner `git pull` aus und starten Sie sie wieder. Wenn Sie die ZIP-Datei geladen haben, laden Sie die neue. Ihre Daten bleiben, wo sie sind.

## Etwas anderes

[Eröffnen Sie ein Issue](https://github.com/bundlemove/bundlemove/issues/new/choose), auf Deutsch oder Englisch und ohne echte Namen und Adressen. Oder schreiben Sie an info@bundlemove.com.
