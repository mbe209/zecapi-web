"use strict";
const $=s=>document.querySelector(s), pad=n=>String(n).padStart(2,'0');
const icons={
world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2C6 6 6 18 12 22 18 18 18 6 12 2',
games:'M9 6h6c5-2 6 4 7 11 0 4-4 3-7-1H9c-3 4-7 5-7 1C3 10 4 4 9 6M6 11h4m-2-2v4m7-1h.1m2.8-2h.1',
pass:'M5 3h13q2 0 2 2v14q0 2-2 2H5ZM16 10a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 10h7M10 17h5M3 7h3m-3 5h3m-3 5h3',
help:'M9 8a3.1 3.1 0 1 1 5 2.5q-2 1-2 3M12 17v.2',
off:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
on:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',
plane:'M21 3q2 2-4 8l2 9-2 1-5-7-5 4v3l-1 1-2-4-3-2 1-1 4 .3 4-5L3 6l1-2 9 2Q19 1 21 3Z',
path:'M6 8a3 3 0 1 0-.1 0H16q7 0 4 5t-10 2H7q-5 0-5 4t10 1h3m6 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
grid:'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M18 6 6 18',
lock:'M6 10h12v10H6ZM8 10V7a4 4 0 0 1 8 0v3M12 14v2',check:'M4 12l5 5L20 6',
focus:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5M12 12h.1',
pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
pause:'M9 5v14m6 0V5',again:'M4 10a8 8 0 1 1 1 7M4 4v6h6'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>';
const cities=[
// Stadt, Land, Breite, Länge, Bild, Spiel, Ziel, Bordgeschichte
['Miami','USA',25.76,-80.19,7,0,32,'„Ist das Ihr ganzes Gepäck?“ – „Zwei Platten und ein Hut.“ Leg die Platten zusammen und starte die G6.'],
['Auckland','Neuseeland',-36.85,174.76,18,1,8,'„Ich falt die Karte einmal. Auckland war noch nie so nah.“ Zieh eine goldene Spur über den Hafen.'],
['Sydney','Australien',-33.87,151.21,20,3,200,'„Wer dreht die Welt?“ Bring erst die erste Reihe, dann das ganze Stadion zum Singen.'],
['Tokio','Japan',35.68,139.69,25,5,2,'Der erste Gong schwingt noch. Bau aus den Lichtern am Tempel zwei volle Reihen.'],
['Seoul','Südkorea',37.56,126.98,26,4,1,'33 Glockenschläge. Zwischen den letzten beiden versteckt der Maestro ein Wort.'],
['Manila','Philippinen',14.6,120.98,27,6,6,'„Manila springt. Ich wachse. Zwei Meter zehn!“ Über die Koffer, aber bitte mit Hut.'],
['Bangkok','Thailand',13.76,100.5,29,2,18,'Klatschnass vor dem Flieger! Sammle die Tropfen, bis die Wasserfontäne wieder läuft.'],
['Mumbai','Indien',19.08,72.88,30,8,2,'Der schwarze Hut ist fort. Zeichne eine Suchanzeige oder erkenne die Skizzen der Crew.'],
['Dubai','VAE',25.2,55.27,32,9,3,'„Wer hat den Burj Khalifa an Kanal zwei angeschlossen?“ Misch die Effekte für die Skyline.'],
['Istanbul','Türkei',41.01,28.98,38,7,3,'Zwischen zwei Kontinenten gerät der Flugplan durcheinander. Sortiere die Postkarten.'],
['Athen','Griechenland',37.98,23.73,39,0,64,'In der Neujahrstorte steckt eine Glücksmünze. Verdopple den Einsatz am Mischpult.'],
['Kapstadt','Südafrika',-33.92,18.42,40,1,12,'Sie führt, Francesco folgt. Zieh im Takt eine lange Lichterkette um die Tanzfläche.'],
['Kopenhagen','Dänemark',55.68,12.57,41,6,8,'Vom Sofa ins neue Jahr! Die Crew hat schon die Koffer aufgereiht.'],
['Wien','Österreich',48.21,16.37,43,4,1,'„Führen Sie?“ – „Normalerweise schon.“ Welches Wort fehlt im Walzer?'],
['Lagos','Nigeria',6.52,3.38,44,3,460,'Linke Seite „FRAN-CES-CO!“, rechte Seite „ZE-CA-PI!“ Hol beide Ränge ins Konzert.'],
['Rom','Italien',41.9,12.5,53,8,3,'Luftpost aus Wien! Das Jackett fliegt bis nach Rom. Was hat die Crew sonst noch gesichtet?'],
['Berlin','Deutschland',52.52,13.4,54,5,3,'Ein Pfannkuchen mit Senf hat sich eingeschlichen. Räum den Tisch für die nächste Runde.'],
['Madrid','Spanien',40.42,-3.7,55,2,24,'Zwölf Trauben für Francesco, zwölf für den Piloten. Sammle sie vor dem letzten Schlag.'],
['Lissabon','Portugal',38.72,-9.14,56,9,5,'„Vor ’ner Stunde in Madrid, da war’n die Dinger noch frisch!“ Erfinde ein Rezept für die nächste Party.'],
['Edinburgh','Schottland',55.95,-3.19,57,7,4,'Der erste Gast steht vor der Tür. Aus welchen Städten bringt er die Grüße mit?'],
['Rio de Janeiro','Brasilien',-22.91,-43.17,58,6,10,'„Sieben Wellen, bei der achten läuft der Hut bis oben voll.“ Spring über das Strandgepäck.'],
['San Juan','Puerto Rico',18.47,-66.11,60,1,16,'Alle Türen auf für einen Hut voll Atlantik. Schlängle dich mit der Welle durch die Gassen.'],
['Bogotá','Kolumbien',4.71,-74.07,61,0,128,'„Mit dem Ding nach New York?“ – „Klar, mein Flieger ist da drin!“ Falte die Platten ins Handgepäck.'],
['New York','USA',40.71,-74.01,63,5,4,'Am Times Square fällt die Kugel. Schaff Platz für die letzte Ladung Konfetti!'],
['Mexiko-Stadt','Mexiko',19.43,-99.13,66,4,1,'Über Miami ist die Orange aufgestiegen. Jetzt fragt der Zwilling, was im Kalender steht.'],
['Las Vegas','USA',36.17,-115.14,68,9,7,'„Wie viele wollt ihr?“ – „ALLE NEUNE!“ Entdecke die ganze Show bis zum letzten Effekt.'],
['Honolulu','Hawaii',21.31,-157.86,82,3,900,'„Einmal mit allen gleichzeitig.“ Gib den 27 Städten das Zeichen für den gemeinsamen Sprung!']
].map(([name,country,lat,lon,pic,game,goal,story],id)=>({name,country,lat,lon,pic,game,goal,story,id}));
const games=[
['Vinyl-Mix','Schiebe alle Platten mit den Pfeiltasten oder wische. Gleiche Werte verschmelzen einmal pro Zug.','Erreiche eine Platte mit dem Wert '],
['Lichterkette','Lenke mit Finger, Maus oder Pfeiltasten. Sammle Lichtpunkte. Meide fremde Ketten und lass sie in deine Spur fahren. Die Ränder führen zur Gegenseite.','Sammle Lichtpunkte · '],
['Funkenschwarm','Steuere deine goldene Kugel mit Finger, Maus oder Pfeiltasten. Verschlucke Funken und kleinere Kugeln. Weiche den großen roten aus.','Sammle Funken · '],
['Stadionchor','Tippe auf die Platte oder drücke die Leertaste. Engagiere Fans und Chöre. Jeder Ruf zählt, auch wenn du ihn ausgibst.','Erzeuge Stadionrufe · '],
['Backstage-Code','Errate fünf Buchstaben in sechs Versuchen. Grün sitzt richtig, Gold gehört woanders hin. Der Hinweis hilft dir.','Knacke den Code'],
['Lichtregie','Bewege die Lichtmodule mit ← und →. ↑ dreht, ↓ senkt, die Leertaste setzt ab. Fülle Reihen ohne Lücke.','Räume volle Reihen · '],
['Koffersprung','Tippe oder drücke die Leertaste zum Springen. In der Luft kannst du ein zweites Mal abspringen.','Überspringe Koffer · '],
['Postkartenflug','Welche Stadt zeigt das Filmbild? Wähle aus drei Orten. Zwei Fehlversuche sind erlaubt.','Erkenne Städte · '],
['Skizzencrew','Rate, was die Crew zeichnet. Oder zeichnet und ratet zu zweit am selben Gerät. Nach drei Fehlern endet die Runde.','Erkenne Zeichnungen · '],
['Showlabor','Tippe zwei Zutaten nacheinander an. Auch neue Entdeckungen lassen sich mischen. Die Crew gibt auf Wunsch einen Tipp.','Entdecke Effekte · ']
];
const awards=[[1,1,'Zecapi Air V3'],[5,2,'Doppelvinyl'],[10,0,'Zecapi Air V2'],[15,4,'Stadionfinale'],[21,5,'Zecapi Air'],[27,3,'Miami 2027']];
