# Die Welt von Francesco Zecapi

**Stand 26. Dezember 2026 · Website im Repository `zecapi-web`**

Die [Startseite](index.html) verbindet drei Welten. Die Seite läuft statisch und benötigt keinen Build. GitHub Pages verwendet die [Projektadresse](https://mbe209.github.io/zecapi-web/).

- [Silvester-Weltreise](silvester-games/index.html) · 27 Städte, zehn Minispiele, Tourkollektion und Stadionsong mit Aussprache V2. [Spieladresse](https://mbe209.github.io/zecapi-web/silvester-games/) · [Betrieb und Quellen](silvester-games/README.md).
- [Adventsspiel](xmas-game/index.html) unter [xmas-game/](https://mbe209.github.io/zecapi-web/xmas-game/) mit den bisherigen Spielständen derselben Domain.
- [Weihnachtspost](xmas-greetings/index.html) unter [xmas-greetings/](https://mbe209.github.io/zecapi-web/xmas-greetings/).
- [Weiterleitung](greetings/index.html) für alte Karten und QR-Codes unter `greetings/`. Die Kartendaten bleiben im URL-Fragment. Den Ordner erhalten.

## Startseite und Markenwelt

| Einstieg | Inhalt und Pflege |
|---|---|
| [Der Maestro](index.html#maestro) | Türkis, Gold und Beige. Interaktive [3D-Büste](welt/maestro.js) mit [neutralem Porträt im Dreiteiler](welt/maestro.webp). Hintergrund, Zifferblatt und Notenlinien in `welt/`. Die Musik aus `xmas-game/assets/falkau.mp3` startet nur auf Wunsch. |
| [Der leere Platz](index.html#geschichte) | Neue fiktive Ursprungsgeschichte in vier Kapiteln. Francesco entdeckt die Zeitfalte nach der Auswanderung seines Zwillings nach Mexiko. Das erste Kapitel steht im HTML, die Fortsetzung im Array `chapters` in [welt.js](welt/welt.js). Bei Textänderungen auch die Pressefassung im ZIP nachführen. |
| [Weihnachtsausstellung](index.html#weihnachten) | Rot, Tannengrün und Gold. Die fünf Filmplakate öffnen einen Rundgang mit Vergrößerung und lokalem Film. Links zu Grußkarten und Adventsspiel direkt unter der Ausstellung. Weitere YouTube-Links nur für Folgen 1–4 laut Reisealbum. |
| [Rappy New Year 2027](index.html#silvester) | Lila und Gold. Standbildvorschau zum Stadionsong V6 mit Bildstand V2 und elf anwählbaren Kapiteln. Vier Sekunden Schwarzbild zu Beginn gehören zur Vorlage. |
| [Pressepaket](welt/Zecapi-Presse.zip) | Kurzporträt, Erzählung, Signet, [Titelmotiv](welt/Francesco-Zecapi.jpg), Brüder, Filmplakat und Silvestermotiv. Keine Freigabe zur Lizenzvergabe. |

Die [Gestaltung](welt/welt.css) nutzt die lokalen Inter-Schriften der Weihnachtspost und Systemschriften. Die Videos werden nur nach Anwahl geladen. Die Teilen-Schaltfläche steht über HTTP(S) zur Verfügung. Beim Wechsel der Zieldomain das Open-Graph-Bild im HTML aktualisieren.

### Auftritt des Maestro

Die Startseite, die Fotos der vier Kapitel, die Vorschau beim Teilen und das Titelbild des Pressepakets zeigen den Maestro ganzjährig im mitternachtsblauen Dreiteiler mit schwarzem Seidenrevers, heller Seidenkrawatte und Türkisnadel. Der schwarze Wintermantel und der Adventstrailer gehören ausschließlich in die Weihnachtswelt. Für Silvester bleibt der lila Anzug mit goldenem Zylinder erhalten.

Die WebGL-Büste hat vier geschlossene Körper mit 60.896 Punkten und 121.776 Dreiecken. Hut, Krempe, Kopf und Anzug werden in JavaScript aufgebaut. Das Modell ist für eine frontale Ansicht mit kleinen Drehungen ausgelegt. Es folgt dem Mauszeiger und nickt beim Anklicken oder Antippen. Außerhalb des sichtbaren Bereichs oder während der Filmwiedergabe pausiert die Animation. Reduzierte Bewegung wird berücksichtigt. Ohne WebGL oder bei gesperrtem lokalen Texturzugriff wird das neutrale Porträt angezeigt. Die Weihnachtsfigur unter `xmas-greetings/` bleibt unabhängig.

### Medien und Schnitt

Die fünf Webkopien unter `welt/` stammen aus den jeweiligen Filmexporten (Folgen 1 bis 5 in v17, v4, v12, v4, V6). FFmpeg 7.1, H.264, 1280 × 720, Preset fast, AAC 160 kbit/s, Faststart. Die Zielbitraten für Video betragen der Reihe nach 1750, 1750, 1750, 1310 und 1730 kbit/s. Die Dialogspur aus Folge 5 liegt als WebVTT vor und wird über HTTP(S) angeboten. Die große Silvestervorschau wurde mit Streamcopy und Faststart umgepackt. Die SHA-256-Werte beider Medienströme stimmen mit der Vorlage überein. Alle sieben MP4-Dateien wurden vollständig dekodiert.

Der [Trailer](welt/trailer.mp4) dauert 30,5 Sekunden. Er kombiniert ausschließlich vorhandene Ausschnitte. Der Ton stammt aus dem Anfang von Folge 1, mit einer Ausblendung ab 29,65 s. Bildschnitt in Sekunden ab Beginn des jeweiligen Films, 24 Bilder pro Sekunde.

| Folge | Ausschnitt |
|---|---|
| 1 | 0–5,5 |
| 3 | 94–97 |
| 4 | 245–248,5 |
| 3 | 123–125,5 |
| 1 | 14,5–19,5 |
| 4 | 295–297,5 |
| 3 | 135–137,5 |
| 1 | 24,5–30,5 |

### Qualitätsprüfung und Betrieb

Lokale Prüfung am 26.12.2026 mit HTML- und CSS-Parsern, Syntaxprüfung und isolierten Tests der Kapitel, der Galerie, des Medienwechsels und der Kartenkodierung. Desktop und Mobilgeräte noch visuell prüfen, die Wiedergabe über den Zielserver einschließlich Sprungmarken testen. Die sieben Videos belegen gemeinsam rund 499 MB. Die Ordner `welt/`, `silvester-games/`, `xmas-game/`, `xmas-greetings/` und `greetings/` gemeinsam mit der Startseite ausliefern.

## Anwendung 1: Adventsspiel

Einstieg: [xmas-game/index.html](xmas-game/index.html). Statische HTML-/CSS-/JS-Anwendung, keine Serverlogik, kein Build nötig. Spielwelt um den fiktiven Maestro Francesco Zecapi; Originalfiguren, Reisealbum und wiederkehrende Filmszenen sind Teil der Identität. Die Anwendung umfasst 24 Adventsstufen und neun wiederkehrende Minispiele:

| Minispiel | Mechanik |
|---|---|
| TA! BA! GI! | Kegelbahn – Richtung, Kraft und Abwurf im richtigen Moment |
| Oper oder Rap? | Rhythmus – Noten rechtzeitig treffen, lange Noten halten |
| Zecapi Grand Prix | Rennen, ausweichen und Sterne sammeln |
| Hank gegen Maestro | Kraftprobe – Zeiger ins goldene Feld steuern |
| Stiefelblitz | Richtige leuchtende Stiefel antippen |
| Entenlauf | Springen, Sterne sammeln, Pakete meiden |
| Zeppelin-Express | Auf-/Abstieg, Hindernisse und Sterne |
| Cucina Zecapi | Garzeiten dreier Zutaten koordinieren |
| Wer ist wer? | Kartenpaare/Originalfiguren erkennen |

Im lokalen Code sind Duell, Bestleistungen, Garderobe, Kalender, Spielhilfe, Einstellungen, Tagesaufgaben und Reisealbum enthalten. Spielstand und Einstellungen liegen im Browser (`localStorage`, Schlüssel `zecapi.alle-neune.1`); Fallback bei deaktiviertem Speicher. Vor Änderung von Speicherformat oder Leveldaten Abwärtskompatibilität schützen. Die Zeit-/Tagesmechanik stammt aus der Anwendung, nicht aus diesem README.

Die vier Poster im Reisealbum öffnen jeweils den passenden YouTube-Film (Falkau Ouverture `5nEu0I3tGVo`, 2. Advent `usYnh9khHKc`, 3. Advent `le3O03iU0Sk`, 4. Advent `9kGERQgvGsA`). Ein Link für Folge 5 ist noch nicht im lokalen `films`-Array vorhanden. Nur nach bestätigter Video-ID ergänzen. Filme nicht neu abrufen oder kopieren, wenn vorhandene lokale Quellen ausreichen.

## Anwendung 2: Zecapis Weihnachtspost

Einstieg und weitere Regeln: [xmas-greetings/README.md](xmas-greetings/README.md). Statischer Versand persönlicher Grüße über Link/QR, in der aktuellen Version mit einmal produziertem Grußfilm, Zeit zum Lesen und wählbarer Schlussszene. Kein pro Empfänger synthetisierter Sprachauftrag und keine laufenden KI-API-Kosten.

## Entwicklung und Qualität

- Statische Dateien und relative Pfade bewahren. Lokal beispielsweise `python3 -m http.server 8000` im Repo-Ordner starten und `http://localhost:8000/` sowie `/xmas-game/` und `/xmas-greetings/` öffnen. Keine Live-API erforderlich.
- Spiel und Grußapplikation auf Desktop und Smartphone prüfen; bei der Grußapp insbesondere bereits erzeugte Links, Kartenvalidierung, QR, Fallbacks, Medienwiedergabe und Tastaturbedienung. Originalfiguren nicht durch beliebige Ersatzbilder austauschen.
- Kein API-Key, keine privaten Grüße, kein Empfängerprofil und keine lokalen Projektpfade mit persönlichen Angaben ins öffentliche Repository übernehmen. Kartentext ist Linkinhalt und nicht privat gegenüber Linkinhabern.
- Änderungen an Code/Medien separat versionieren und dokumentieren. Der lokale Branch war zum Zeitpunkt der Bestandsaufnahme auf `50fba8e` (fester Videogruß, Brief, Finale); davor `94d5b85` (Weihnachtspost), `07b6971` (Reisealbum-Verlinkung) und `6606221` (Adventsspiel).
