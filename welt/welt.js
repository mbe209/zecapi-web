'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const notice = $('#message');
let timer;
function notify(text) {
  notice.textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => { notice.textContent = ''; }, 4000);
}

// Ausstellung und Weihnachtsgeschichte teilen sich den Menüpunkt Weihnachten.
const nav = $$('nav a');
const sections = nav.map(a => $(a.hash || '#shop'));
function markSection() {
  const edge = Math.max($('header').offsetHeight + 10, innerHeight * .35);
  let index = sections.findLastIndex(section => section.getBoundingClientRect().top <= edge);
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) index = nav.length-1;
  const active = nav[Math.max(0,index)];
  if (active.hasAttribute('aria-current')) return;
  nav.forEach(a => a.removeAttribute('aria-current'));
  active.setAttribute('aria-current', 'location');
}
window.addEventListener('scroll', markSection, {passive:true});
window.addEventListener('resize', markSection);
markSection();

const sparkles = $('.sparks');
for (let i=0; i<64; i++) {
  const dot = document.createElement('i');
  const x = Math.random()*100;
  const y = Math.random()*100;
  if (x>8 && x<43 && y>15 && y<80 || x>60 && x<83 && y<75) continue;
  const size = 1+Math.random()*2.5;
  dot.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;animation-delay:-${8*Math.random()}s`;
  sparkles.append(dot);
}

const chapter = $('#chapter');
const chapters = [
  { title:chapter.firstElementChild.textContent, paragraphs: $$('#chapter p').map(p=>p.textContent),
    image:'arie', caption:'Francesco Zecapi', alt:$('#scene').alt },
  { title:'Der längste Tisch', image:'gitarre', caption:'Sein Zwillingsbruder',
    alt:'Sein Zwilling spielt am langen Tisch in Mexiko Gitarre.',
    paragraphs:[
      'In Mexiko stellte der Bruder jeden Sonntag einen Tisch vor die Tür. Erst kamen die Kinder aus der Nachbarschaft, dann die Frau vom Kiosk und schließlich ein alter Herr, der seit dem Tod seiner Frau immer allein gegessen hatte.',
      'Bald reichte der Tisch bis um die Ecke. Der Bruder spielte Gitarre. Der alte Herr sang so falsch, dass er vor Lachen vom Stuhl fiel. Es war sein erstes Lachen seit einem Jahr.',
      'Wenig später fand Francesco eine Postkarte im Briefkasten. „Francesco, wir brauchen hier dringend einen Tenor“, hatte sein Bruder daraufgekritzelt.'
    ]},
  { title:'Ein Knick im Atlantik', image:'weltkarte', caption:'Die erste Zeitfalte',
    alt:'Francesco faltet die Weltkarte in seinem Musikzimmer.',
    paragraphs:[
      'Francesco breitete eine Weltkarte aus. Falkau hier, Mexiko da. Er faltete das Papier, bis die beiden Orte aufeinanderlagen, und sang versuchsweise ein hohes C in den Knick.',
      'Es roch nach geröstetem Mais. Aus der Garderobe kam ein Gitarrenakkord. Francesco öffnete die Tür und stand mit einem Fuß in der Oper und mit dem anderen in einer Schüssel Guacamole.',
      'Sein Bruder blies die Backen auf. Diesmal lachten beide so lange, dass die Uhren auf zwei Kontinenten stehen blieben.'
    ]},
  { title:'Noch einen Stuhl', image:'wiedersehen', caption:'Wieder vereint in Mexiko',
    alt:'Francesco im Abendanzug und sein Bruder im Sombrero umarmen sich in Mexiko.',
    paragraphs:[
      'Seither faltet der Maestro Raum und Zeit, wann immer jemand fehlt. Neulich hat er einer Nachtschwester den Feierabend um eine Stunde verlängert. Gerade genug, um ihrer Tochter beim ersten Geigenkonzert zuzuhören.',
      'In Mexiko rückt sein Bruder jeden Sonntag die Tische zusammen und hält mit seiner Gitarre die Welt bei Laune. Am Kopfende steht immer ein freier Stuhl.',
      'Letzten Sonntag blieb ein Mädchen mit einem viel zu großen Koffer daneben stehen. „Ist der für Francesco?“ Der Bruder schüttelte den Kopf. „Der steht doch auf dem Tisch und singt. Der Stuhl ist für dich.“'
    ]}
];
let current = 0;
const [prev,next] = $$('article .circle');
const more = $('.more');
function readChapter(n) {
  if (!chapters[n]) return;
  current = n;
  const {title,paragraphs,image,caption,alt} = chapters[n];
  const heading = document.createElement('h2');
  heading.textContent = title;
  chapter.replaceChildren(heading,...paragraphs.map(text => {
    const p = document.createElement('p');
    p.textContent = text;
    return p;
  }));
  $('#scene').src = 'welt/'+image+'.webp';
  $('#scene').alt = alt;
  $('#counter').style.setProperty('--progress', (n+1)*100/chapters.length+'%');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('#scene').animate([{opacity:.4, transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
  }
  $('figcaption').textContent = caption;
  $('#counter').firstChild.textContent = '0'+(n+1)+' ';
  $('#counter').setAttribute('aria-label', 'Kapitel '+(n+1)+' von '+chapters.length);
  prev.disabled = !n;
  next.disabled = n === chapters.length-1;
  more.firstChild.textContent = next.disabled ? 'Zu Silvester ' : 'Weiterlesen ';
  if (matchMedia('(max-width:740px)').matches || chapter.getBoundingClientRect().top < $('header').offsetHeight)
    $('#geschichte').scrollIntoView({block:'start'});
}
prev.onclick = () => readChapter(current-1);
next.onclick = () => readChapter(current+1);
more.onclick = () => next.disabled ? location.hash = 'silvester' : readChapter(current+1);

const music = $('#music');
const sound = $('#sound');
music.volume = .35;
function syncSound() {
  sound.setAttribute('aria-pressed',String(!music.paused));
  sound.lastElementChild.textContent = music.paused ? 'Musik aus' : 'Musik an';
}
music.onplay = music.onpause = syncSound;
const startMusic = () => music.play().catch(()=>notify('Die Musik konnte nicht gestartet werden.'));
sound.onclick = () => music.paused ? startMusic() : music.pause();

const films = [
  ['Falkau Ouverture','Im verschneiten Falkau setzt der Coro di Falkau zur Adventsoper an. Dann steigt Francesco ins Luftschiff. Über Paris wird aus dem Tenor ein Rapper und in der Tabagi wartet die letzte große Prüfung.','5nEu0I3tGVo'],
  ['Der zweite Advent','Die zweite Kerze brennt. Zwischen Königskarawane und Nikolausstiefeln stellt sich Zecapi dem Griesgram. Für das Armdrücken mit Hank Hammer braucht er mehr als eine kräftige Stimme.','usYnh9khHKc'],
  ['Der dritte Advent','In Bethlehem fehlt eine Wiege. Auf der Suche nach dem richtigen Geschenk fliegt der Zeppelin-Bus über Paris und New York. In der Wichtelwerkstatt hat jemand eine ganz eigene Idee.','le3O03iU0Sk'],
  ['Der vierte Advent','Feuer, Rad und Rumkugel will Francesco höchstpersönlich erfunden haben. Als er die Raumzeit faltet, hebt Captain Lametta ab und der Zeppelin sammelt die Gäste für Bethlehem ein.','9kGERQgvGsA'],
  ['Heiligabend','Am Nordpol ist alles verpackt. Sogar der Yeti. Nur die Schachtel für das Geburtstagskind ist leer. Ein kleiner Wichtel macht sich mit seinem Bett auf den Weg durch den Schnee.']
];
const exhibit = $('#exhibit');
const posters = $$('.posters button');
let selected = 0;
function selectPoster(i) {
  selected = (i+films.length)%films.length;
  const [title,description,id] = films[selected];
  $('.zoom img').src = posters[selected].firstElementChild.src;
  $('.zoom img').alt = 'Filmplakat zu „'+title+'“';
  $('#room').textContent = 'Exponat 0'+(selected+1)+' / 05';
  $('#film-title').textContent = title;
  $('#synopsis').textContent = description;
  $('#youtube').hidden = !id;
  $('#youtube').href = id ? 'https://www.youtube.com/watch?v='+id : '';
  exhibit.scrollTop = 0;
}
posters.forEach((button,i) => button.onclick = () => {
  selectPoster(i);
  exhibit.showModal();
});
$('#tour').onclick = () => posters[0].click();
const [before,after] = $$('#exhibit .paging button');
before.onclick = () => selectPoster(selected-1);
after.onclick = () => selectPoster(selected+1);
function zoom(large) {
  exhibit.classList.toggle('large',large);
  $('.zoom').setAttribute('aria-label',large?'Plakat verkleinern':'Plakat vergrößern');
}
$('.zoom').onclick = () => zoom(!exhibit.classList.contains('large'));
exhibit.onclose = () => zoom(false);
exhibit.onkeydown = e => {
  if (e.key === 'ArrowLeft') before.click();
  if (e.key === 'ArrowRight') after.click();
  if (e.key === 'Escape' && exhibit.classList.contains('large')) {
    e.preventDefault();
    zoom(false);
  }
};

const cinema = $('#cinema');
const premiereLink = $('#premiere-link');
const teaserLink = $('#teaser-link');
teaserLink.href = premiereLink.href;
const caption = premiereLink.querySelector('span');
teaserLink.addEventListener('click', () => video.pause());
const video = $('video');
const tracks = $('#tracks');
const timeline = [
  [0,'Auftakt'],[22.16,'Zecapi Air'],[45.04,'Ich leg die Erde auf'],[98.72,'Kanal zwei'],
  [157.76,'Wer dreht die Welt?'],[195.60,'Lagos singt mit'],[224.48,'Einmal um den Block'],
  [253.64,'Alle Neune'],[277.16,'Was der DJ hört'],[289.48,'Eine Sekunde vor zwölf'],[297.68,'Die ganze Welt springt']
];
let resumeMusic = false;
function playFilm(file, title) {
  resumeMusic = !music.paused;
  music.pause();
  $('#movie').textContent = title;
  $('#problem').hidden = true;
  teaserLink.hidden = file !== 'rappy-teaser';
  if (file === 'rappy-teaser') video.poster = 'welt/rappy-cover.webp';
  else video.removeAttribute('poster');
  video.src = 'welt/'+file+'.mp4' + (file === 'rappy-teaser' ? '?v=3' : '');
  $('#problem a').href = video.src;
  if (file === 'heiligabend' && location.protocol !== 'file:') {
    const captions = document.createElement('track');
    Object.assign(captions,{kind:'subtitles',src:'welt/heiligabend.vtt',srclang:'de',label:'Deutsch · Dialoge'});
    video.append(captions);
  }
  if (file === 'bildvorschau') {
    timeline.forEach(([time,label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = () => { video.currentTime = time; video.play().catch(()=>{}); };
      tracks.append(b);
    });
  }
  cinema.showModal();
  video.play().catch(()=>{ if (video.error) $('#problem').hidden = false; });
}
video.ontimeupdate = () => {
  if (!tracks.childElementCount) return;
  const active = timeline.findLastIndex(([t])=>video.currentTime >= t);
  Array.from(tracks.children).forEach((b,i)=>{
    if (i===active) b.setAttribute('aria-current','true');
    else b.removeAttribute('aria-current');
  });
};
video.onerror = () => { if (cinema.open) $('#problem').hidden = false; };
cinema.onclose = () => {
  video.pause();
  video.removeAttribute('src');
  video.replaceChildren();
  video.load();
  tracks.replaceChildren();
  if (resumeMusic) startMusic();
};
$('#show').onclick = () => playFilm(selected===4?'heiligabend':'advent-'+(selected+1),films[selected][0]);
$$('[data-film]').forEach(b=>b.onclick = () => playFilm(b.dataset.film,b.dataset.film==='trailer'?'Advent mit Zecapi · Trailer':'Rappy New Year 2027 · Teaser'));
$('#press').onclick = () => $('#media').showModal();
$$('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('click', e => {
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) d.close();
  });
});
$('#shareBtn').onclick = async () => {
  const url = location.href.split('#')[0];
  const title = 'Die Welt von Francesco Zecapi';
  try {
    if (navigator.share) await navigator.share({title,url});
    else { await navigator.clipboard.writeText(url); notify('Link kopiert'); }
  } catch(e) { if (e.name !== 'AbortError') prompt('Link zum Weitergeben',url); }
};
if (location.protocol === 'file:') {
  $('#shareBtn').hidden = true;
} else {
  // Die öffentlichen Links verwenden die Ordneradressen.
  for (const link of $$('#silvesterspiele a')) link.href = 'silvester-games/' + link.hash;
  $('a[href="weihnachtsgeschichte/index.html"]').href = 'weihnachtsgeschichte/';
  $('a[href="xmas-game/index.html"]').href = 'xmas-game/';
  $('a[href="xmas-greetings/index.html"]').href = 'xmas-greetings/';
}

// The YouTube screening starts 59 seconds before the globe unlocks.
const screening = shopRelease;
const digits = $$('.digits b');
const challenge = $('#stamp-challenge');
const beforeScreening = challenge.textContent;
let tick;
function countDown() {
  clearTimeout(tick);
  const now = Date.now();
  const remaining = screening - now;
  const label = remaining > 0 ? 'Zur YouTube-Premiere' : 'Film auf YouTube ansehen';
  if (caption.textContent !== label || !teaserLink.textContent) {
    challenge.textContent = remaining > 0 ? beforeScreening : 'Hol dir alle 27 Stempel von Miami bis Honolulu!';
    caption.textContent = label;
    teaserLink.textContent = label + ' ↗';
  }
  if (remaining > 0) {
    $('#waiting').hidden = false;
    $('#released').hidden = true;
    const s = Math.ceil(remaining / 1000);
    const values = [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
    digits.forEach((b,i) => b.textContent = String(values[i]).padStart(2,'0'));
    tick = setTimeout(countDown, remaining % 1000 || 1000);
    return;
  }
  $('#waiting').hidden = true;
  const panel = $('#released');
  if (now < premiere) {
    panel.hidden = true;
    tick = setTimeout(countDown, premiere - now);
    return;
  }
  if (!panel.hidden) return;
  const page = location.protocol === 'file:' ? 'index.html' : '';
  panel.innerHTML = '<p>Wann feiert die Welt? Entdecke mit mir 27 Städte und ihre Neujahrsbräuche.</p>' +
    '<a class="cta" href="mitternacht/'+page+'">Zum Silvesterglobus →</a>' +
    '<a href="shop/index.html#silvester">Zur Silvesterkollektion →</a>' +
    '<button>▶ Stadionsong · Bildvorschau (6:02)</button>';
  panel.querySelector('button').onclick = () => playFilm('bildvorschau','Rappy New Year 2027 · Bildvorschau');
  panel.hidden = false;
}
document.addEventListener('visibilitychange',countDown);
window.addEventListener('pageshow',countDown);
countDown();
