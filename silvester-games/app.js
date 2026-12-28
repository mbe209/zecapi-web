"use strict";
document.querySelectorAll('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const dialog=$('#dialog'),panel=$('#panel'),song=$('#song'),saveKey='zecapi.air.2027.v1';
let state={count:0,best:{},daily:{}},persistent=true,session=null,travel=false;
// Another open tab may have collected stamps since the last round.
function mergeProgress(other){
 if(!other||!Number.isInteger(other.count)||other.count<0||other.count>cities.length)return;
 state.count=Math.max(state.count,other.count);
 for(const [id,n] of Object.entries(other.best||{})){
  if(/^(?:[fc]\d+|daily)$/.test(id)&&Number.isFinite(n))state.best[id]=Math.max(state.best[id]||0,n)
 }
 for(const [d,entry] of Object.entries(other.daily||{})){
  if(!/^\d+$/.test(d)||!Array.isArray(entry?.tries)||entry.tries.length>6||
     !entry.tries.every(w=>/^[A-Z]{5}$/.test(w)))continue;
  const local=state.daily[d];
  if(!local||(!local.done&&(entry.done||entry.tries.length>local.tries.length)))state.daily[d]=entry
 }
 const a=other.chorus;
 if(a&&['total','money','fans','choir','time'].every(k=>Number.isFinite(a[k])&&a[k]>=0)
    &&(!state.chorus||a.total>state.chorus.total))state.chorus=a
}
function save(){
 try{
  mergeProgress(JSON.parse(localStorage.getItem(saveKey)));
  localStorage.setItem(saveKey,JSON.stringify(state))
 }catch{persistent=false}
}
addEventListener('storage',e=>{
 if(e.key!==saveKey||!e.newValue)return;
 try{mergeProgress(JSON.parse(e.newValue))}catch{return}
 if(!travel)drawHome()
});
save();
const active=()=>cities[Math.min(state.count,26)];
// Die Spiele laufen schon vor der Premiere. Nur die Filmmedien warten.
const mediaReady=()=>Date.now()>=premiere;
let sound=false,audio;
function tone(hz=560,duration=.09){
 if(!audio||!sound)return;
 const o=audio.createOscillator(),v=audio.createGain();o.type='sine';o.frequency.value=hz;
 v.gain.setValueAtTime(.055,audio.currentTime);v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+duration);
 o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+duration)
}
function audioButton(){
 let btn=$('#sound'),label=sound?'Ton ausschalten':'Ton einschalten';
 btn.innerHTML=icon(sound?'on':'off');btn.title=label;btn.setAttribute('aria-label',label);
 btn.setAttribute('aria-pressed',String(sound))
}
audioButton();song.volume=.32;
$('#sound').onclick=async()=>{
 if(sound){sound=false;song.pause()}else{
  try{
   if(window.AudioContext){audio??=new AudioContext();audio.resume()}
   if(mediaReady()){
    if(!song.src)song.src=song.dataset.src;
    await song.play()
   }
   sound=true
  }catch{sound=false}
 }
 audioButton()
};
function dispose(){session?.abort();session=null}
function dismiss(){
 dispose();panel.querySelector("video")?.pause();dialog.close();document.body.classList.remove('inDialog')
}
function show(html,type=''){
 dispose();panel.querySelector('video')?.pause();panel.className=type;panel.innerHTML=html;document.body.classList.add('inDialog');
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;$('#close').focus({preventScroll:true})
}
$('#close').onclick=dismiss;dialog.oncancel=e=>{e.preventDefault();dismiss()};
dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==0){
 let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()
}};
const heading=(label,name)=>'<div class="kicker">'+label+'</div><h2 id="heading">'+name+'</h2>';
const action=(text,id,css='gold')=>'<button class="'+css+'" id="'+id+'">'+text+'</button>';
const picture=(c,img=c.pic)=>'<img src="assets/'+img+'.webp" alt="">';
function card(c){
 const done=c.id<state.count,now=c.id===state.count;
 return '<button data-city="'+c.id+'" class="stop '+(done?'done':now?'now':'')+'">'+picture(c)+'<span>'+pad(c.id+1)+'</span>'+(now?'<span>Startklar</span>':'<span aria-label="'+(done?'Geschafft':'Gesperrt')+'">'+icon(done?'check':'lock')+'</span>')+'<strong>'+c.name+'<small>'+games[c.game][0]+'</small></strong></button>'
}
function visit(c){
 if(travel)return;
 if(c.id<=state.count)depart(c);else brief(c)
}
function selectCity(e){
 const b=e.target.closest('[data-city]');if(!b||travel)return;
 let city=cities[Number(b.dataset.city)];
 visit(city)
}
function drawHome(){
 $('#count').textContent=state.count+' / 27 Städte';
 $('#start').innerHTML=icon('plane')+(state.count===27?'Zum Finale':state.count?'Weiter nach '+active().name:'Reise starten')+icon('right');
 $('#strip').innerHTML=cities.map(card).join('');
 world.locate(active());requestAnimationFrame(()=>{
 let s=$('#strip');if(!s?.children.length)return;
 s.scrollLeft=s.children[Math.max(0,state.count-1)].offsetLeft-s.children[0].offsetLeft;updateArrows()
 })
}
const strip=$('#strip');
function updateArrows(){
 $('#back').disabled=strip.scrollLeft<2;$('#next').disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2
}
strip.onscroll=updateArrows;strip.onclick=selectCity;addEventListener('resize',updateArrows);
for(const [id,d] of [['next',1],['back',-1]])$('#'+id).onclick=()=>strip.scrollBy({left:d*strip.clientWidth*.82,behavior:reduced?'instant':'smooth'});
function depart(c){
 if(travel)return;
 dismiss();travel=true;
 const from=c.id===state.count&&c.id?cities[c.id-1]:c;
 world.fly(from,c,()=>{travel=false;brief(c)})
}
$('#start').onclick=()=>state.count===27?finale():depart(active());
$('#marker').onclick=()=>brief(active());$('#home').onclick=()=>{if(!travel)drawHome()};
$('#all').onclick=()=>{
 if(travel)return;
 show(heading('Miami bis Honolulu','Alle 27 Stopps')+'<div id="mapList" class="grid">'+cities.map(card).join('')+'</div>','large');
 $('#mapList').onclick=selectCity
};
function arcade(){
 if(travel)return;
 show(heading('Freies Spiel','Minispiele')+'<p>Übe jede Disziplin oder knacke deinen Rekord. Stempel bekommst du auf der Weltreise.</p><div class="grid arcade">'+games.map(([name],i)=>{
  let c=cities.find(c=>c.game===i);
  return '<button data-free="'+i+'" class="stop">'+picture(c)+'<span>'+pad(i+1)+'</span><strong>'+name+'<small>Rekord · '+(state.best['f'+i]||0)+'</small></strong></button>'
 }).join('')+'</div>'+action('Tagescode · '+streak()+' Tage in Folge','daily','minor'),'large');
 $('.arcade').onclick=e=>{let b=e.target.closest('[data-free]');if(b)brief(cities.find(c=>c.game===+b.dataset.free),'free')};
 $('#daily').onclick=()=>daily()
}
$('#arcade').onclick=arcade;
function passport(){
 if(travel)return;
 show(heading('Zecapi Air · 2027','Reisepass')+'<div class="profile">'+picture(cities[0],5)+'<div><h3>Francesco Zecapi</h3><p>'+state.count+' von 27 Stempeln · '+awards.filter(([n])=>n<=state.count).length+' von 6 Motiven</p></div></div><div class="stamps">'+cities.map(c=>'<div class="'+(c.id<state.count?'earned':'')+'">'+(c.id<state.count?'✓':pad(c.id+1))+' '+c.name+'</div>').join('')+'</div><h3>Tourkollektion</h3><div class="merch">'+awards.map(([n,i,title])=>'<button data-art="'+i+'" '+(n>state.count?'disabled':'')+'><img src="assets/art'+i+'.webp" alt="">'+(n>state.count?icon('lock')+' Ab '+n+' Städten':title)+'</button>').join('')+'</div>'+(persistent?'':'<p>Speichern gesperrt. Dein Fortschritt gilt nur für diese Sitzung.</p>'),'large');
 $('.merch').onclick=e=>{
  let b=e.target.closest('button');if(!b||b.disabled)return;
  show(heading('Tourkollektion',b.textContent)+'<img class="art" src="assets/art'+b.dataset.art+'.webp" alt="'+b.textContent+'">'+action('Zum Reisepass','return','minor'));
  $('#return').onclick=passport
 }
}
$('#book').onclick=passport;
$('#help').onclick=()=>{
 if(travel)return;
 show(heading('Bordbuch','So fliegst du mit')+'<p>Starte in Miami. Erreiche das Ziel der Stadt und sammle einen Stempel. Nach 27 Stopps springt die ganze Welt in Honolulu ins neue Jahr.</p><p>Ziehe die Erde mit dem Finger oder der Maus. Mit dem Fadenkreuz findest du deine Stadt wieder. Tippe auf einen leuchtenden Ort für seine Aufgabe.</p><p>Unter „Spiele“ kannst du frei üben und täglich ein Wort knacken. Die Skizzencrew spielt auch zu zweit an einem Gerät. Alle Gegner sind computergesteuert.</p><p>Über den Lautsprecher schaltest du die Spieleffekte ein. '+(mediaReady()?'Auch der Stadionsong läuft mit.':'Der Stadionsong kommt zur Premiere dazu.')+' Die Pause im Spiel hält die Runde an. Schließen beendet sie.</p><p>'+(persistent?'Fortschritt und Rekorde bleiben in diesem Browser gespeichert.':'Speichern gesperrt. Dein Fortschritt gilt nur für diese Sitzung.')+'</p><small>Erde · NASA Blue Marble und Night Lights<br>Film, Musik und Motive · Rappy New Year 2027</small>'+action('Los geht’s','okay'));
 $('#okay').onclick=dismiss
};
const freeGoals=['Bis das Pult voll ist · höchste Platte zählt','Sammle möglichst viele Lichter','Wachse und weiche roten Kugeln aus','Baue dein eigenes Stadion aus','Knacke einen zufälligen Code','Räume so viele Reihen wie möglich','Springe so weit du kannst','Erkenne alle 16 Städte','Erkenne alle 9 Zeichnungen','Entdecke alle 7 Effekte'];
const goalText=c=>games[c.game][2]+(c.game===4?'':c.goal);
function brief(c,mode='tour'){
 const locked=mode==='tour'&&c.id>state.count,free=mode==='free',best=state.best[free?'f'+c.game:'c'+c.id];
 show('<div class="poster">'+picture(c,c.id===26?69:c.pic)+'<div>'+heading(free?'Freies Spiel':'Stopp '+pad(c.id+1)+' · '+c.country,c.name)+'</div></div><div class="copy"><h3>'+games[c.game][0]+'</h3><p>'+c.story+'</p><div class="target">'+(free?freeGoals[c.game]:goalText(c))+(best?' &nbsp; / &nbsp; Rekord '+best:'')+'</div><p>'+games[c.game][1]+'</p>'+action(locked?icon('lock')+' Zuerst '+active().name:icon('games')+' Spiel starten','play')+(c.game===8&&!locked?action('Zu zweit zeichnen','duo','minor'):'')+'</div>','ticket');
 $('#play').onclick=()=>locked?depart(active()):play(c,mode);
 if($('#duo'))$('#duo').onclick=()=>play(c,mode,true);
}
function dayNumber(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
function streak(){let i=dayNumber(),n=0;if(!state.daily[i]?.done)i--;while(state.daily[i--]?.won)n++;return n}
function daily(){
 const d=dayNumber(),r=state.daily[d];
 if(r?.done){
  show(heading('Tagescode',r.won?'Code geknackt!':'Morgen geht’s weiter')+'<p>'+words[d%words.length][0]+' · '+streak()+' Tage in Folge</p>'+action('Zu den Spielen','arc','minor'));
  $('#arc').onclick=arcade
 }else play(cities[4],'daily')
}
function play(c,mode,duo=false){
 const free=mode==='free',day=mode==='daily',today=dayNumber(),key=day?'daily':free?'f'+c.game:'c'+c.id;
 show('<div class="gamebar">'+heading(day?'Tagescode':free?'Freies Spiel':pad(c.id+1)+' · '+c.name,games[c.game][0])+action(icon('pause'),'pause','round')+'</div><div class="score"><strong id="score"></strong><small>Rekord <b>'+(state.best[key]||0)+'</b></small></div><div id="board"></div><div id="hint">'+games[c.game][1]+'</div><div id="paused" hidden><h2>Pause</h2>'+action('Weiterspielen','resume')+(day?'':action('Neu starten','retry','minor'))+action('Runde verlassen','leave','minor')+'</div>','playing');
 session=new AbortController();
 let signal=session.signal,paused=false,finished=false,value=0,spent=0;
 function pause(on){
  if(finished)return;
  paused=on;$('#paused').hidden=!on;$('#board').inert=on;
  if(on)$('#resume').focus();else $('#resume').blur()
 }
 $('#pause').setAttribute('aria-label','Pause');$('#pause').onclick=()=>pause(true);
 $('#resume').onclick=()=>pause(false);$('#leave').onclick=dismiss;
 if(!day)$('#retry').onclick=()=>play(c,mode,duo);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)},{signal});
 function finish(won,msg=''){
  if(finished||signal.aborted)return;
  finished=true;
  const record=value>(state.best[key]||0),advanced=won&&mode==='tour'&&c.id===state.count;
  if(record)state.best[key]=value;
  if(day)state.daily[today]={...state.daily[today],won,done:true};
  if(advanced)state.count++;
  save();tone(won?850:155,.45);drawHome();
  const prize=advanced&&awards.find(([n])=>n===state.count);
  const end=c.id===26&&won&&!free;
  const souvenir=({1:19,23:64,26:88})[c.id]||c.pic;
  show('<div class="poster">'+picture(c,won?souvenir:5)+'<div>'+heading(day?'Tagescode':free?'Freies Spiel':c.name,won?free||day?'Bravo!':'Stempel geholt!':'Noch eine Runde?')+'</div></div><div class="copy"><h3>'+value+' Punkte'+(record?' · Neuer Rekord':'')+'</h3><p>'+(msg||(won?'„Wer dreht die Welt?“ – „ZE-CA-PI!“':'Dein Ziel war „'+goalText(c)+'“.'))+'</p>'+(prize?'<div class="profile">'+
  '<img src="assets/art'+prize[1]+'.webp" alt=""><b>'+prize[2]+'<br>Neu im Reisepass</b></div>':'')+(day?action('Zum Spielmenü','menu'):won&&!free?action(end?'Zum Finale':icon('plane')+' Weiter nach '+cities[c.id+1].name,'go'):'')+(day?'':action('Noch eine Runde','replay',won&&!free?'minor':'gold'))+(free?action('Andere Spiele','menu','minor'):'')+'</div>','ticket');
  if($('#go'))$('#go').onclick=()=>end?finale():depart(cities[c.id+1]);
  if($('#menu'))$('#menu').onclick=arcade;
  if($('#replay'))$('#replay').onclick=()=>play(c,mode,duo)
 }
 const controller={
  c,duo,free,day:day?today:null,board:$('#board'),signal,
  score(v,label){value=Math.floor(v);$('#score').textContent=label||value+' / '+c.goal},
  finish,hint(txt){$('#hint').textContent=txt},
  key(fn){document.addEventListener('keydown',e=>{
   if(paused||finished||e.metaKey||e.ctrlKey||e.altKey)return;
   if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible')&&!e.target.closest('#board'))return;
   if(fn(e.key,e)!==false)e.preventDefault()
  },{signal})},
  loop(fn){
   let last=performance.now();
   function step(now){
    if(signal.aborted||finished)return;
    const dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
    if(!paused){spent+=dt;fn(dt,spent)}
    if(!finished&&!signal.aborted)requestAnimationFrame(step)
   }
   requestAnimationFrame(step)
  }
 };
 $('#close').blur();controller.score(0);engines[c.game](controller);
 if(free&&[0,1,2,5,6].includes(c.game)){
  $('#board').insertAdjacentHTML('beforeend',action('Rekord sichern','cash','minor'));
  $('#cash').onclick=()=>finish(true,'Dein Ergebnis steht im freien Spiel.')
 }
}
function finale(){
 if(!mediaReady()){
  show('<div class="poster">'+picture(cities[26],82)+'<div>'+heading('Honolulu · Zecapi Air','Alle 27 Stempel!')+'</div></div><div class="copy"><p>Du hast es bis nach Honolulu geschafft! Das Stadionfinale wartet zum Jahreswechsel auf dich. Komm dann zurück und wähle „Zum Finale“.</p>'+action('Reisepass ansehen','collection')+action('Weiterspielen','moreGames','minor')+'</div>','ticket');
  $('#collection').onclick=passport;
  $('#moreGames').onclick=arcade;
  return
 }
 show('<div class="poster">'+picture(cities[26],82)+'<div>'+heading('Honolulu · 1. Januar 2027','Rappy New Year!')+'</div></div><div class="copy"><h3>27 Städte. Eine Stimme.</h3><p>„Ich hab euch heute Nacht alle gehört. Wollt ihr mal hören, wie ihr zusammen klingt?“</p><p>Du hast alle sechs Motive gesammelt. Dein Reisepass bleibt für weitere Rekordrunden erhalten.</p>'+action('Stadionfinale ansehen','movie')+action('Reisepass ansehen','collection','minor')+'</div>','ticket');
 $('#collection').onclick=passport;
 $('#movie').onclick=()=>{
  sound=false;song.pause();audioButton();
  show(heading('Honolulu','Die ganze Welt springt')+'<video src="assets/finale-2027.mp4" controls playsinline autoplay poster="assets/82.webp"></video>'+action('Zurück zum Finale','fin','minor'),'large');
  $('#fin').onclick=finale
 }
}
drawHome();
if(location.hash==='#spiele')arcade();
