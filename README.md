# Die Welt von Francesco Zecapi

**Stand 28. Dezember 2026 · Website im Repository `zecapi-web`**

## Freigegebene Neugestaltung · 27. Dezember 2026

Die Neugestaltung von [Startseite](index.html) und [Shop](shop/index.html) wurde zur Veröffentlichung freigegeben. Die Hilfsseite `Abnahme.html` bleibt lokal und ist von Git ausgeschlossen.

- [Bühne und Navigation](welt/buehne.css) verbinden Startseite und Shop. Eigene Bildflächen führen durch Maestro, die vier Kapitel der Brüder, Silvester, Advent und Winterkollektion. Die Erzähltexte sind unverändert. Die Kapitel führen jetzt in Seitenreihenfolge weiter zu Silvester.
- Das Intro verwendet das neutrale Anzugporträt. Die Uhr liegt hinter dem Modell, die Notenlinien folgen der Bewegung im Vordergrund. Die Schaltfläche am rechten Rand hält das Intro an. Die Bewegungseinstellung des Betriebssystems hat Vorrang.
- Die Bühnenbilder stammen aus dem bestehenden Webbestand. Neben den Kapitelbildern sind das [Silvester](welt/rappy.webp), [Advent](xmas-greetings/assets/bilder/weihnachtspost.webp) und [Winterkollektion](shop/winter.webp). Die drei Pluszeichen im Shop öffnen Z02, P01 und M02. Es gelten weiterhin die Bedingungen für Vorbestellungen.
- Geprüft wurden lokale Verweise, HTML-Struktur, CSS-Syntax, JS-Syntax, Modellgeometrie und Textur. Navigation, Kapitelwechsel, Rundgang, Freischaltgrenzen, Produktmarkierungen, Suche und Warenkorb wurden mit simulierten DOM-Elementen geprüft. Die Programme für Globus und Spiele haben ihre vorhandenen Tests bestanden. Die lokalen Tests umfassen keine geräteübergreifende Prüfung von WebGL, Video und Ton. Keine Testbestellung.

## Zeta Kappa Pi · College-Kollektion

[College-Kollektion](shop/index.html#zeta) mit acht Modellen (ZK1–ZK8), Motivgalerie, Größenwahl XS bis 3XL und eigenem Filter. Die Artikel sind Teil der Kleidung und unabhängig vom Countdown. Für die Pflege im Zecapi-Projekt unter Merchandise/Katalog/Zeta-Kappa-Pi/Produktion die artikel.json aktualisieren, anschließend export.cjs mit Node und sharp sowie vorschau.cjs mit Node ausführen. Das freigegebene Motto von Francesco Zecapi steht im Shopbanner und in der Kollektionsvorschau.

## Shop · unverbindliche Vorbestellungen

Der [Shop](shop/index.html) ist über die Navigation und das Schaufenster am Ende der Startseite erreichbar. Vor der Premiere enthält er 34 Verkaufspositionen und zehn auswählbare Sticker. Zum selben Zeitpunkt wie die Startseite lädt er 25 weitere Positionen mit sechs zusätzlichen Stickern zum Ende des YouTube-Countdowns um 23:59 Uhr MEZ. Die gemischten Sets folgen dem spätesten enthaltenen Produkt. Bei der Reisekollektion erscheinen nur Schirm und Flasche vorab. Der Einzelsticker bleibt eine Position mit später 16 Varianten. Die ältere Shirt-Entwurfssammlung bleibt im Entwurfsarchiv.

Die [Gesamtvorschau](shop/index.html#vorschau) funktioniert ausschließlich als lokale Datei und nutzt einen eigenen Warenkorb. Auf HTTP(S) gibt es keine Vorschaufreigabe. Der Countdown steuert die Darstellung über die Gerätezeit. Bei der statischen Veröffentlichung sind auch die direkten Bild- und Datenpfade erreichbar. Für eine vertrauliche Premiere die zweite Datenlieferung und die zugehörigen Bilddateien bis zum Termin zurückhalten.

Der Warenkorb speichert lokal Artikelnummern, Varianten und Mengen. Die Preise stammen aus den vier Katalogtabellen und werden in Cent gerechnet. Die Liste lässt sich als Text sichern. Nach Zustimmung sendet der Online-Shop die Auswahl, die E-Mail-Adresse und den optionalen Namen an FormSubmit. Die erste Übermittlung löst die einmalige Aktivierung per E-Mail aus. Bei fehlender Bestätigung durch den Dienst bleibt die Auswahl erhalten und eine direkte E-Mail ist möglich. Der lokale Test über file: sendet keine Daten. Alle Preise sind Richtpreise. Verfügbarkeit, endgültige Kosten und Liefertermin werden individuell geklärt. Keine Zahlung, Reservierung oder Direktlieferung.

## Silvesterpost · öffentlicher Test nach Konzept V2

[Editor](silvesterpost/index.html) · [Ablauf, Quellen und Prüfung](silvesterpost/README.md) · [Intro aus Film V6](silvesterpost/media/intro.mp4)

Der Absender verschenkt eine Bühne und einen persönlichen Gruß. Erst der Empfänger kann sein Gesicht live einblenden. [Karteneditor und Grußlinks](https://mbe209.github.io/zecapi-web/silvesterpost/) sind vor der Premiere freigegeben. Die Kamera speist ausschließlich die lokale Ansicht.

## Silvesterspiele ab 28. Dezember 2026

Die [Einladung im Silvesterbereich](index.html#silvesterspiele) steht direkt nach dem Teaser und vor der Silvesterpost. Sie führt zur [Weltreise](silvester-games/index.html) oder über [Alle 10 Minispiele](silvester-games/index.html#spiele) direkt zur freien Auswahl. Die Frage nach den Stempeln bis zur Premiere wechselt zum Ende des Countdowns. Der Spielstand bleibt erhalten.

## Freischaltung am 31. Dezember 2026

Der [Countdown](index.html#silvester) zählt bis zur [YouTube-Premiere](https://youtu.be/KI7CkQOLE2M) um 23:59 Uhr MEZ. Der Link steht sofort unter dem Countdown und im Teaser. Ab 23:59 Uhr lautet die Beschriftung „Film auf YouTube ansehen“.

[premiere.js](welt/premiere.js) setzt den Zeitpunkt auf 22:59:59 UTC. Ab dann erscheinen der [Globus](mitternacht/index.html) und die bisherige [Standbildvorschau](welt/bildvorschau.mp4). Im Spiel werden Stadionsong und Filmfinale zum selben Zeitpunkt verfügbar. Der Stadtwechsel ins neue Jahr erfolgt jeweils um 00:00 Ortszeit. Die Berliner Mitternacht ist eine Sekunde nach der Freischaltung.

Nur der separate Mitternachtsglobus leitet vor dem Termin zurück. Das Pressepaket zeigt nur das Cover zum Jahreswechsel. Die vorherigen öffentlichen Pfade der drei langen Silvestermedien sind umbenannt. Die Auslieferung über GitHub Pages ist statisch. Die Browseruhr steuert die Oberfläche, der Server schützt die Quelldateien und direkten Medienadressen damit nicht. Frühere Veröffentlichungen und Caches bleiben unabhängig davon. Für eine vertrauliche Premiere müssen die geschützten Dateien bis zum Termin außerhalb der öffentlichen Auslieferung bleiben.

Die lokale [Vorschau des Globus](mitternacht/index.html#vorschau) funktioniert vor der Premiere ausschließlich als lokal geöffnete Datei. Über HTTP und HTTPS hat dieses Fragment keine Wirkung. [zeit.js](mitternacht/zeit.js) berechnet die 27 Mitternachtszeitpunkte aus IANA-Zeitzonen. [braeuche.js](mitternacht/braeuche.js) enthält die Quellen pro Ort. Bilder, Koordinaten und NASA-Textur stammen aus der Spielwelt. Die Stadtansicht ist per Maus, Touch, Tastatur, Auswahlliste und Zeitplan erreichbar. Tests im Projektstamm mit `node mitternacht/check.cjs` und `node silvester-games/check.cjs`.

### Filmquellen

[Teaser V3](welt/rappy-teaser.mp4), 47,20 Sekunden, 1.180 Bilder in 1280 × 720, H.264, 25 Bilder/s, AAC Stereo, Faststart. Die Schwarz-Weiß-Uhr geht in das runde Stadion über. Von 00:15,60 bis 00:31,60 läuft der 16-sekündige Ausschnitt aus „Rappy-New-Year-2027-Film-V6.mp4“ (03:28,00 bis 03:44,00, 400 Bilder mit Originalton). Aus dem Feuerwerk führen goldene Stadionlichter zum Augenarzt-Rap. Ab 00:40,88 blendet die Stadionleinwand über 0,88 s von links nach rechts ins [Cover](welt/rappy-cover.webp) über.

Auftakt und Rap aus Film V6 (0–15,60 s, Stadionlichter ab 370,00 s, Rap 371,00–380,64 s) und Miami-Standbild V2. Ton der äußeren Teile aus Stadionsong V12. Der mittlere Filmton hat 0,48 s Vorlauf für die Blende. Die Tonübergänge dauern 0,44 und 0,52 s. Die Schnittdateien stehen unter `Zecapi-Silvester/06_Schnitt/Webteaser-V3/`.

### Weihnachten

[Zecapi erzählt die Weihnachtsgeschichte](weihnachtsgeschichte/index.html) nach Lukas 1–2 und Matthäus 2. Die Karte verbindet die Erzählorte schematisch und trennt Zecapis Gastrolle von der biblischen Handlung. Der stumme Ausschnitt und das Standbild stammen aus Folge 2, `04_Clips/V01_koenig.mp4`. Die Motive mit Hirten, Krippe und Familie stammen aus Folge 5, `03_Startbilder/Flow_Dreh/Block03/` (S08e, S09a und S09b), der Stern aus `Abnahme_V2_1/KI_Motive/Stern.jpg`. Die Karawane ist eine SVG-Animation mit Start, Pause, Wiederholung und reduzierter Bewegung. Auf beiden Wissensseiten ist optional eine lokal verfügbare deutsche Gerätestimme wählbar. Keine nachgeahmte Filmstimme. Die Weihnachtspost bleibt unverändert.

## Übersicht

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
| [Rappy New Year 2027](index.html#silvester) | Countdown, Teaser, Silvesterspiele und Silvesterpost. Globus und Standbildvorschau folgen zum Jahreswechsel. |
| [Pressepaket](welt/Zecapi-Presse.zip) | Kurzporträt, Erzählung, Signet, [Titelmotiv](welt/Francesco-Zecapi.jpg), Brüder, Filmplakat und Teasercover. Keine Freigabe zur Lizenzvergabe. |

Die [Gestaltung](welt/welt.css) nutzt die lokalen Inter-Schriften der Weihnachtspost und Systemschriften. Die Videos werden nur nach Anwahl geladen. Die Teilen-Schaltfläche steht über HTTP(S) zur Verfügung. Beim Wechsel der Zieldomain das Open-Graph-Bild im HTML aktualisieren.

### Auftritt des Maestro

Die Startseite, die Fotos der vier Kapitel, die Vorschau beim Teilen und das Titelbild des Pressepakets zeigen den Maestro ganzjährig im mitternachtsblauen Dreiteiler mit schwarzem Seidenrevers, heller Seidenkrawatte und Türkisnadel. Der schwarze Wintermantel und der Adventstrailer gehören ausschließlich in die Weihnachtswelt. Für Silvester bleibt der lila Anzug mit goldenem Zylinder erhalten.

Die WebGL-Büste hat vier geschlossene Körper mit 60.896 Punkten und 121.776 Dreiecken. Mit den drei modellierten Achtelnoten umfasst die Szene 63.992 Punkte und 127.536 Dreiecke. Hut, Krempe, Kopf und Anzug werden in JavaScript aufgebaut. Das Modell ist für eine frontale Ansicht mit kleinen Drehungen ausgelegt. Es folgt dem Mauszeiger und nickt beim Anklicken oder Antippen. Außerhalb des sichtbaren Bereichs oder während der Filmwiedergabe pausiert die Animation. Reduzierte Bewegung wird berücksichtigt. Bei direktem Dateiaufruf lädt [maestro-lokal.js](welt/maestro-lokal.js) die identischen WebP-Bytes als Daten-URL. Nach einem Texturwechsel dort den Base64-Inhalt von maestro.webp erneuern. Ohne WebGL oder bei einem Ladefehler bleibt das neutrale Porträt sichtbar. Die Weihnachtsfigur unter `xmas-greetings/` bleibt unabhängig.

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

Lokale Prüfung am 26.12.2026 mit HTML- und CSS-Parsern, Syntaxprüfung und isolierten Tests der Kapitel, der Galerie, des Medienwechsels und der Kartenkodierung. Desktop und Mobilgeräte noch visuell prüfen, die Wiedergabe über den Zielserver einschließlich Sprungmarken testen. Die Ordner `welt/`, `weihnachtsgeschichte/`, `mitternacht/`, `silvester-games/`, `xmas-game/`, `xmas-greetings/` und `greetings/` gemeinsam mit der Startseite ausliefern.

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
