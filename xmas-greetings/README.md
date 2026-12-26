# Zecapis Weihnachtspost · Aktuelle Produktions- und Agentenübergabe

**Stand 26.12.2026 · Variante A · Git-Stand der Anwendung `50fba8e` (23.12.2026)**

[Anwendung](index.html) · [Web-Projekt](../README.md) · [Weihnachtspost](https://mbe209.github.io/zecapi-web/xmas-greetings/). Die [alte Adresse](../greetings/index.html) leitet bestehende Karten unter Beibehaltung des Fragments weiter.

## Nutzerentscheidungen und Ziel

- Freunde/Bekannte erstellen eine persönliche Weihnachtskarte mit kurzem Gruß, An/Von, Motiv und Abschlussfilm. Empfänger öffnen Link oder scannen QR ohne eigenes Konto; mobil und am Desktop nutzbar.
- Die frühere Browser-/KI-Stimme klang dem Nutzer zu blechern und künstlich; die angenäherte Lippenbewegung überzeugte nicht. Deshalb wechselte die Anwendung zu **Variante A**: authentischer einmal vorproduzierter Grußfilm für alle, personalisierter Text als eigener lesbarer Brief. Keine pro Karte generierte Stimme, kein Lip-Sync-Versuch auf variable Texte, kein externer kostenpflichtiger Sprach-/Video-Service im Betrieb.
- Der Gastgeber muss immer der Original-Francesco sein: dunkle Locken und Vollbart/Schnurrbart, schwarzer Zylinder, schwarzer Mantel mit Pelzkragen und weiße Seidenkrawatte. Bei einer neuen Filmproduktion das ursprüngliche C01/R02-Seriengesicht als Eingabe und Kontrollreferenz nutzen. Eine perfekte Synchronität nur nach tatsächlicher Sicht-/Hörprüfung zusagen; feste Sequenz kann bei Bedarf einmal neu mit geeigneten Originalreferenzen produziert werden.

## Ablauf der aktuellen App

1. Im Editor Motiv wählen: Winterdorf, Kaminfeuer oder Nordlicht. Grußtext bis 280 Zeichen, Namen je bis 40 Zeichen. Vorschau, Textideen, eigene Karte erstellen.
2. Teilbarer Link mit Kartenwerten plus lokal erzeugtem QR-Code. Kein Konto, Backend oder Datenbank.
3. Empfänger öffnet den Link. Nach bewusstem Tippen auf die Abspiel-/Öffnen-Schaltfläche startet der **feste Film** `assets/filme/gruss.mp4`. Der individuelle Text wird nicht vorgelesen. Im Player befinden sich feste Untertitel:
   - 0,36–2,10 s: „Oh, Post für dich!“
   - 2,26–3,54 s: „Weißt du was?“
   - 3,58–6,14 s: „Heut dirigier ich die Sterne.“
   - 6,52–8,94 s: „Frohe Weihnachten!“
   Diese Zeiten entsprechen `introCaptions` in `post.js`; kein neues Filmabruf-/Erzeugungssystem erforderlich.
4. Der persönliche Brief wird eingeblendet. Lesedauer 8–32 Sekunden entsprechend Textlänge und Wortzahl; Lesepause/Fortsetzen und Überspringen möglich. Zeit stoppt, wenn Seite verborgen ist. Der Text wird als Textinhalt eingesetzt, nicht als HTML.
5. Danach läuft das ausgewählte Finale: „3, 2, 1 … Tabagie!“ (Folge 1), interaktives High Five mit dem Yeti (Folge 5) oder Tanz mit Griesgram (Folge 2). Nach dem Film bleibt der Brief unbegrenzt stehen. Wiederholung des Grußes/Finales möglich.
6. Bei Wiedergabefehler steht der Brief trotzdem zur Verfügung; bei Autoplay-Blockierung bietet der Player manuelles Starten/Fortsetzen an. Beim High Five erscheint die Schaltfläche im dafür vorgesehenen Zeitfenster. Optionaler Spieluhr-Klang wird gemäß App-Zustand gesteuert, nicht über Film/Dialog gelegt.

## Dateien und Medien

| Datei | Aufgabe |
|---|---|
| [index.html](index.html) | Deutsche Oberfläche, Editor, Brief, Player und Teiloptionen |
| [post.js](post.js) | Kartenablauf, Auswahl, Text, Lesetimer, Intro/Finale, Player-Fallbacks, QR-/Teilen-Steuerung |
| [stil.css](stil.css) | Design, Responsive- und Reduced-Motion-Regeln |
| [modell.js](modell.js) | Porträt/kleine Gesten und Lichtstimmung; keine variable Sprach-/Mundanimation mehr |
| [kartenlink.js](assets/lib/kartenlink.js) | Kartenformat, UTF-8/URL-Encoding, CRC-Prüfung und QR-Canvas |
| [qr.js](assets/lib/qr.js) | Lokale QR-Erzeugung, Lizenz in `assets/lib/LICENSE-qr.txt` |
| [gruss.mp4](assets/filme/gruss.mp4) | Einmal vorproduzierter, unveränderlicher Grußfilm für alle Karten |
| [tabagie.mp4](assets/filme/tabagie.mp4), [yeti.mp4](assets/filme/yeti.mp4), [tanz.mp4](assets/filme/tanz.mp4) | Auswahl aus vorhandenen Serienmaterialien |
| [assets/bilder/](assets/bilder/) | Porträt, drei Motive, Filmstills, Intro-Poster, grafische Elemente |
| [spieluhr.mp3](assets/spieluhr.mp3) | Vorhandene optionale musikalische Begleitung |
| [assets/fonts/](assets/fonts/) | Lokal ausgelieferte Inter-Fontdateien inkl. Lizenz |

Die ursprüngliche separate `weihnachtspost/`-Arbeitsfassung im übergeordneten Projekt sowie das Root-HTML und ZIP beschreiben noch das ältere Browserstimme-Konzept. Sie sind Archiv und dürfen den aktuellen `greetings/`-Stand nicht überschreiben. Der Commit `50fba8e` entfernte `assets/lib/stimme.js`, integrierte das feste Video, veränderte Player und Briefablauf. `post.js` enthält keine `speechSynthesis`-Aufrufe.

## Kartenlink und Datenschutz

- `#k1` + Base64url(UTF-8-JSON-Array `[motiv, finale, an, von, text]`) + vier hexadezimale CRC-16/CCITT-FALSE-Prüfzeichen. Die Prüfung erkennt Kopierfehler, ist keine Verschlüsselung oder Authentisierung. Motiv/Finale jeweils 0–2; Namen 40, Gruß 280 Zeichen. `decode` verwirft ungültige Fragmente.
- Wer den Link/QR besitzt, kann den Text lesen und weitergeben. Keine vertraulichen Angaben, keine persönlichen Empfängerlinks im öffentlichen Repo. Keine Speicherung auf einem eigenen Backend, keine externe QR-Schnittstelle. Bestehende verschickte Links benötigen weiterhin dieselbe Adresse und kompatible Dekodierung. Das Kartenformat bei Änderungen erhalten oder migrationsfähig machen.
- „Keine laufenden Kosten“ bezieht sich auf den Kartenversand ohne pro Empfänger kostenpflichtigen KI-/TTS-Aufruf; Hosting und einmalige Filmproduktion sind davon zu unterscheiden. Neue Generierung oder kostenpflichtige Nutzung nur gezielt nach Bedarf und Zustimmung.

## Test- und Pflegeplan

- Lokal statisch servieren (siehe [Web-README](../README.md)), Karte mit Umlauten/Emoji und langen, aber gültigen Texten erstellen; kopierten Link und QR in zweitem Browser/Smartphone öffnen. Auch leeren Text und beschädigtes Fragment prüfen.
- Drei Motive und drei Finali, normalen Introablauf, Lesepause, Überspringen, Wiederholen, Autoplay-Blockierung, Pufferungsfehler, fehlende Medien, Tab-Wechsel, Reduced Motion und Hoch-/Querformat prüfen. Keine alte Browserstimme reaktivieren. Fixen Gruß bei visueller Prüfung mit Originalgesicht und Sprachaufnahme vergleichen.
- Veröffentlichungs-/Git-Status separat prüfen, bevor Deploy behauptet wird. Bestehende Filmdateien und Lizenzen erhalten. Quell-Grußfilm nur gezielt ersetzen, nicht neue Clips pro Karte generieren. Die vorliegende MD dokumentiert den Code und die Nutzerentscheidungen, nicht eine neue Funktionsabnahme.
