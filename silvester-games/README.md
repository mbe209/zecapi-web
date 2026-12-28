# Zecapi Air · Rappy New Year 2027

**28. Dezember 2026 · Webfassung V2**

[Spiel öffnen](index.html) · [Website](../index.html#silvester) · [Webprojekt](../README.md)

Die G6 startet in Miami. Für jede gelöste Aufgabe gibt es einen Stempel. Die Route folgt den 27 Städten aus dem Film. Der zweite Auftritt von Miami gehört zum Übergang von New York nach Mexiko-Stadt. In Honolulu schaltet der letzte Stempel das gemeinsame Finale frei. Die sechs Motive im Reisepass erscheinen nach 1, 5, 10, 15, 21 und 27 Städten.

## Betrieb und Bedienung

Die Website braucht keinen Build, Servercode oder API-Schlüssel. Lokal lässt sich die HTML-Datei in Chrome öffnen. Für einen Test der Webauslieferung aus dem Webprojekt mit einem statischen Server starten und `/silvester-games/` aufrufen. Das Spiel nutzt die lokalen Inter-Schriften der Weihnachtspost und enthält seine eigenen Medien unter [assets/](assets/). Die Zeitprüfung und die gemeinsame Globusprojektion liegen in [premiere.js](../welt/premiere.js) und [erde.js](../welt/erde.js). Die Weltreise und das [freie Spiel](index.html#spiele) sind schon vor der Premiere verfügbar. Bis zum 31.12.2026 um 23:59:59 Uhr MEZ aktiviert der Lautsprecher ausschließlich Spieleffekte. Für 27 Stempel gibt es bis dahin eine Glückwunschseite mit Reisepass und freiem Spiel. Danach lässt sich über „Zum Finale“ der Film öffnen und über den Lautsprecher der Stadionsong einschalten. Die Zeitsteuerung betrifft die Oberfläche der statischen Seite. Das [Honolulu-Finale](assets/finale-2027.mp4) beginnt bei 297,68 Sekunden der Vorlage und dauert 64 Sekunden (720p, H.264, AAC).

Die Erde lässt sich mit der Maus, per Berührung oder mit den Pfeiltasten drehen. Plus und Minus ändern den Maßstab. Das Fadenkreuz zentriert die nächste Aufgabe. Die Liste „Alle Stopps“ öffnet auch eine Vorschau der noch gesperrten Orte. Bei reduzierter Bewegung entfallen die Flüge. Die Pause unterbricht das Spiel. Schließen verwirft die laufende Runde. Über den Lautsprecher lassen sich der Stadionsong und die Effekte ein- und ausschalten.

| Spiel | Steuerung und Ziel |
| --- | --- |
| Vinyl-Mix | Wischen oder Pfeile. Platten mit gleichem Wert zu einer größeren zusammenlegen. |
| Lichterkette | Lenken, Lichtpunkte einsammeln, fremde Spuren meiden. Ein Gegner in der eigenen Spur gibt Bonuspunkte. |
| Funkenschwarm | Goldene Kugel lenken, kleinere Kugeln aufnehmen und rote meiden. |
| Stadionchor | Tippen oder Leertaste. Fans verstärken jeden Tipp. Chöre singen automatisch. Im freien Spiel läuft die Produktion bis zu einer Stunde in Abwesenheit weiter. |
| Backstage-Code | Fünf Buchstaben in sechs Versuchen. Zusätzlich ein Tagesrätsel nach lokaler Kalenderzeit mit Serie. |
| Lichtregie | Pfeiltasten zum Bewegen, Drehen und Absenken. Leertaste zum Absetzen. Volle Reihen verschwinden. |
| Koffersprung | Tippen oder Leertaste. Ein zweiter Sprung ist in der Luft möglich. |
| Postkartenflug | Filmorte aus drei Antworten wählen. |
| Skizzencrew | Skizzen erkennen oder zu zweit am selben Gerät zeichnen, übergeben und raten. |
| Showlabor | Zutaten paarweise mischen und mit den Ergebnissen neue Effekte entdecken. |

Das freie Spiel in „Spiele“ führt eigene Rekorde. Keine offenen Räume, keine Konten. Die Gegner laufen lokal. Der Schlüssel `zecapi.air.2027.v1` in localStorage enthält Stempelzahl, Rekorde, Tagesrätsel und den Stadionstand. Bei gesperrtem Speicher bleibt der Fortschritt in der Sitzung. Die lokale Dateiansicht und eine veröffentlichte Domain haben getrennte Speicher. Zeichnungen werden weder gespeichert noch verschickt.

## Technik und Quellen

- [data.js](data.js) enthält Koordinaten, Reihenfolge, Aufgaben, Dialoge und Zuordnung der Souvenirs. [app.js](app.js) regelt Spielstand, Navigation, Ton und Sitzungen. [games.js](games.js) enthält die zehn Spiele.
- [world.js](world.js) nutzt die texturierte Kugel aus [erde.js](../welt/erde.js) und berechnet Flugbahnen auf Großkreisen. Die G6 ist ein freigestelltes Filmmotiv aus Clip 012. Das Flugzeug wird automatisch geführt. Die Ausleuchtung und die Höhenwirkung sind stilisiert.
- Die Erdtextur in [earth.js](assets/earth.js) kombiniert die Nachtlichter von [NASA, Night Lights](https://science.nasa.gov/resource/night-lights-2/) mit der Wolken- und Landansicht von [NASA Earth Observatory, The Blue Marble 2002](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/). Schwarze Balken entfernt, Farben angepasst und als WebP eingebettet, damit der Globus auch lokal funktioniert.
- Nummerierte WebP-Dateien entsprechen den freigegebenen Clips im Medienindex von Zecapi-Silvester, Bildstand V2. Textbasis ist der Stadionsong V6. Die [MP3-Webkopie](assets/tour-2027.mp3) und das Finale stammen aus dem Export „Rappy New Year 2027 · Aussprache V2“. Die Motive art0 bis art5 sind Webvorschauen aus der Shirtkollektion, in der Reihenfolge Air V2, Air V3, Doppelvinyl, Miami, Stadionfinale und Air Erstentwurf. Die Quelldateien bleiben im Projektarchiv.
- [check.cjs](check.cjs) mit `node silvester-games/check.cjs` im Webprojekt ausführen. Der Test prüft Skriptkonflikte, Route, Medienpfade, Werte der Platten, Buchstabenwertung und das Zusammenführen von Spielständen.
- Lokale Prüfung in Chrome mit Desktop- und Smartphonebreite, separatem Teststand für alle 27 Stationen und ergänzenden Simulationen der Spielsteuerung. Die Browserprobe ersetzt keinen Test auf einem physischen Smartphone.
