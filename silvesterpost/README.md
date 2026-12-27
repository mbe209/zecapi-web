# Zecapis Silvesterpost

Stand 27.12.2026 · Umsetzung nach Konzept V2 für den öffentlichen Test.

[Editor](index.html) · [Intro](media/intro.mp4) · [Startseite](../index.html#silvesterpost)

## Abnahme

Auf der Startseite steht die Silvesterpost zwischen Silvester und Advent. Der [öffentliche Editor](https://mbe209.github.io/zecapi-web/silvesterpost/) und die Kartenlinks sind unabhängig vom Countdown erreichbar. Für Globus und Spiel gilt weiterhin der 31.12.2026 um 23:59:59 Uhr MEZ.

1. Im Editor eine der drei Bühnen wählen. Die Textidee folgt dem Motiv, eigene Eingaben bleiben beim Wechsel erhalten. Namen sind optional. Der Gruß hat Platz für 280 Zeichen.
2. Mit „Vorschau“ das achtsekündige Intro starten. Anschließend bleiben Brief und Einladung offen. „Direkt zum Gruß“ funktioniert auch bei Ladefehlern.
3. „Ohne Kamera feiern“ öffnet dieselbe Bühne. Globus drehen, Hut antippen oder Plattenkoffer auswählen. Alternativ die jeweilige Aktionstaste oder die Tastatur verwenden.
4. „Mit Kamera auftreten“ fordert ausschließlich Video an. Den Ausschnitt ziehen oder per Regler ändern. „Nahansicht“ vergrößert die Figur. Bei verweigerter Freigabe bleibt die Bühne bedienbar. Einige Browser erlauben die Kamera nur auf HTTPS oder localhost.
5. „Vorschau beenden“ kehrt zum Entwurf zurück. „Gruß vorbereiten“ erstellt den Link lokal. Bei Datei- und Loopback-Adressen ist er nur für einen Test im selben Gerät gedacht. Auf der öffentlichen Adresse stehen QR-Code, Link und, bei Unterstützung, der Teilen-Dialog des Geräts zur Verfügung. Beim Öffnen des Links startet ein Tipp auf „Meine Karte öffnen“ den Film.

## Daten und Technik

Der Editor nutzt die lokalen Bibliotheken der Weihnachtspost für Kartenformat und QR-Code. Die Felder für Motiv und Finale haben denselben Wert (0 DJ, 1 Honolulu, 2 Air). Der Link enthält im Fragment die Auswahl, die Namen und den Text. Der Text ist lesbar für alle, die den Link besitzen. Keine vertraulichen Inhalte verwenden. Chatverlauf und Browserchronik können den Link enthalten.

Der Empfänger sieht das gespiegelte Livebild in einem maskierten Videoelement. Weder WebGL noch der QR-Canvas erhalten Kamerabilder. Es gibt keine Fotoaufnahme, Speicherung oder Übertragung des Livebilds. Bei Abbruch, Tabwechsel, Seitenwechsel, Beenden der Bühne und „Kamera aus“ wird der Stream beendet. Die Freigabe des Browsers selbst verwaltet der Besucher. Keine externen Skripte oder Dienste. Die Kamera kann nach einem Tabwechsel nur per erneutem Klick starten.

[post.js](post.js) steuert den Ablauf. [buehne.js](buehne.js) zeichnet eine Kugel mit der lokalen [Erdtextur der Spiele](../silvester-games/assets/earth.js) und einen goldenen Zylinder mit lila Band als WebGL-Rotationskörper. Ohne WebGL bleiben Filmausschnitt und SVG-Hut sichtbar. Bei reduzierter Bewegung bleiben Gruß und Aktionstasten nutzbar. Die Kamera wird von Hand ausgerichtet. Es findet keine Gesichtsverfolgung statt.

## Quellen und Prüfung

Die Motive sind Standbilder aus Rappy-New-Year-2027-Film-V6.mp4 bei 00:48,00, 05:58,32 und 00:28,00. Der Hutgruß stammt aus 06:25,00, das Stadion mit Weltkugel aus 03:42,00. Keine Neubildgenerierung. Der weiße Frontdruck in Honolulu entspricht Zecapi Air V3.

Das Intro nutzt nacheinander 00:09,60–00:11,20, 03:29,00–03:31,40, 03:36,80–03:38,80 und 03:41,36–03:43,36 aus Film V6. Die Musik kommt aus dem Projektinstrumental Rappy-New-Year-2027-Google-V3.wav von 00:45 bis 00:53. Titel sind eingebrannt. Kein synthetischer Sprecher. Schnitt und Titel liegen im übergeordneten Projekt unter Dokumentation/Silvesterpost. Vom Projektstamm aus mit bash Dokumentation/Silvesterpost/schnitt.sh neu aufbauen. Der Befehl ersetzt die Webkopien. Filmquellen bleiben unangetastet.

Lokaler Test mit node silvesterpost/check.cjs aus dem Webprojekt. Simulierte Oberfläche, Kamera, QR-Code und Teilen. Video mit FFmpeg vollständig dekodiert, 200 Bilder bei 25 fps, 1280 × 720, H.264, AAC Stereo, Faststart. Prüfung von Kamera, Darstellung und Teilen auf realen Geräten steht noch aus.
