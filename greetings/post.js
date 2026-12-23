(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const show = (id, yes=true) => { $(id).hidden = !yes; };
  const editor=$('editor'), theme=$('theme'), film=$('film');
  const clips=['tabagie','yeti','tanz'];
  // Untertitel in Sekunden, je Zeile [Beginn, Ende, Text].
  const introCaptions = [
    [.36,2.1,'Oh, Post für dich!'],[2.26,3.54,'Weißt du was?'],
    [3.58,6.14,'Heut dirigier ich die Sterne.'],[6.52,8.94,'Frohe Weihnachten!']
  ];
  const tabagieCaptions = [
    [.23,1.06,'Zecapi!'],[1.59,5.16,'Drei, zwei, eins …'],
    [5.93,9.14,'Ta! Ba! Gie!'],[9.25,11.9,'Ha ha ha!']
  ];
  const descriptions=['3, 2, 1 … Tabagie!','High Five mit dem Yeti','Tanz mit Griesgram'];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width: 900px)');
  const title='Zecapis Weihnachtspost';
  const examples=[
    'Ich wünsche dir ein Fest voller Kerzenschein, guter Gespräche und ganz viel Zeit für die Menschen, die dir am Herzen liegen.',
    'Wenn heute Abend die erste Kerze brennt, stoße ich auf dich an. Schön, dass es dich gibt!',
    'Drei Plätzchen, zwei Tassen Punsch, ein kräftiges Tabagie! Lass es dir an Weihnachten richtig gut gehen.',
    'Auch wenn uns dieses Jahr ein paar Kilometer trennen, sitze ich in Gedanken mit euch unterm Baum. Fühlt euch fest umarmt!'
  ];
  let card, preview=false, music=false, stage='edit', motif=0, filmToken=0;
  let highFive=false, audio, filmWait, themeSerial=0, musicChoice=null;
  let intro=false, pageAway=false, filmResult=null, waitingForTap=false;
  let timeLeft=0, clockStart=null, clockTimer, paused=false;
  const away=()=>pageAway||document.hidden;
  const readable=document.querySelector('#greeting .readable');
  const subtitle=document.querySelector('#cinema .subtitle');
  function label(id,text){
    const button=$(id);
    (button.querySelector('span')||button).textContent=text;
  }
  const display=msg=>{$('playerNote').textContent=msg};
  const goTop=()=>window.scrollTo(0,0);
  function scenery(index){
    motif=index;
    document.querySelectorAll('.background').forEach((el,i)=>el.classList.toggle('active',i===index));
    window.Portrait.licht(index);
  }
  function count(){
    $('text').setCustomValidity('');
    $('count').textContent=$('text').value.length+' / 280';
    show('validation',false);
  }
  function formValues(){
    return {motiv:Number(editor.elements.motiv.value),finale:Number(editor.elements.finale.value),
      an:$('an').value.trim(),von:$('von').value.trim(),text:$('text').value.trim()};
  }
  function formError(error){
    $('validation').textContent=error.message||'Bitte prüfe deine Eingaben.';
    show('validation');
  }
  function prepare(){
    const values=formValues();
    if(!values.text){
      $('text').setCustomValidity('Schreib deinen Weihnachtsgruß oder wähle eine Textidee.');
      $('text').reportValidity();return;
    }
    try{return {values,link:KartenLink.encode(values)}}catch(err){formError(err)}
  }
  $('text').addEventListener('input',count);
  editor.addEventListener('input',()=>show('validation',false));
  editor.addEventListener('change',ev=>{
    if(ev.target.name==='motiv'){
      scenery(Number(ev.target.value));
      if(mobile.matches&&ev.target.matches(':focus-visible')===false&&window.scrollY>180){
        $('preview').scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'});
      }
    }
  });
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.querySelectorAll('.x,.done').forEach(btn=>btn.onclick=()=>dialog.close());
    dialog.addEventListener('click',ev=>{
      if(ev.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(ev.clientY<r.top||ev.clientY>r.bottom||ev.clientX<r.left||ev.clientX>r.right)dialog.close();
    });
  });
  $('inspire').onclick=()=>$('ideasDialog').showModal();
  $('helpBtn').onclick=()=>$('helpDialog').showModal();
  for(const sample of examples){
    const button=document.createElement('button');
    button.type='button';button.textContent=sample;
    button.onclick=()=>{
      $('text').value=sample;count();$('ideasDialog').close();$('text').focus();
    };
    $('suggestions').append(button);
  }

  // Die Spieluhr begleitet nur den Brief, außer sie wurde bewusst eingeschaltet.
  function musicLabel(){
    $('sound').setAttribute('aria-pressed',String(music));
    label('sound',music?'Musik an':'Musik aus');
  }
  function soundtrack(){
    const serial=++themeSerial;
    musicLabel();
    if(!music||stage==='film'||away()){theme.pause();return}
    const unavailable=()=>{
      if(serial===themeSerial){music=false;musicLabel()}
    };
    try{theme.volume=.22}catch{ /* Einige Mobilgeräte regeln nur die Systemlautstärke. */ }
    try{theme.play()?.catch(unavailable)}catch{unavailable()}
  }
  $('sound').onclick=()=>{
    musicChoice=music=!music;
    if(music)primeSound();
    soundtrack();
  };
  function primeSound(){
    // Nur im Klickhandler. Beim Wechsel zum Brief darf der Browser Ton ablehnen.
    if(music&&theme.readyState===0)theme.preload='auto';
    if(card?.finale!==1)return;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!audio&&Context)audio=new Context();
      if(audio?.state==='suspended')audio.resume().catch(()=>{});
    }catch{ /* Das High Five bleibt visuell spielbar. */ }
  }
  function chime(){
    if(!audio||audio.state!=='running')return;
    const time=audio.currentTime;
    for(const [i,tone] of [784,988,1175,1568].entries()){
      const at=time+i*.062,o=audio.createOscillator(),v=audio.createGain();
      o.frequency.value=tone;
      v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.065,at+.009);
      v.gain.exponentialRampToValueAtTime(.0001,at+.63);
      o.connect(v);v.connect(audio.destination);o.start(at);o.stop(at+.65);
    }
  }
  function stageTo(next){
    stage=next;
    const viewing=next!=='edit'&&next!=='invalid';
    const movie=next==='film', ready=next==='ready', reading=next==='reading';
    const finished=next==='finished';
    document.body.classList.toggle('view',viewing||next==='invalid');
    document.body.classList.toggle('movie',movie);
    document.body.classList.toggle('intro',movie&&intro);
    document.body.classList.toggle('ready',ready);
    document.body.classList.toggle('reading',reading);
    document.body.classList.toggle('read-paused',reading&&paused);
    document.body.classList.toggle('finished',finished);
    show('editor',next==='edit');show('greeting',viewing);show('invalid',next==='invalid');
    show('envelope',ready);show('begin',ready);show('readNow',ready);
    readable.hidden=!(reading||finished||(movie&&!intro));
    show('readTools',reading);show('forward',reading);show('endOptions',finished);
    show('backEdit',preview);show('make',!preview&&finished);
    show('cinema',movie);show('helpBtn',!reading);
    for(const el of document.querySelectorAll('header,main'))el.inert=movie;
    if(!reading&&!movie)music=musicChoice??false;
    soundtrack();
  }

  function present(values,isPreview){
    card=values;preview=isPreview;
    scenery(card.motiv);stageTo('ready');
    $('salutation').textContent=card.an?'Für '+card.an:'Ein Weihnachtsgruß für dich';
    $('words').textContent='';$('signature').textContent='';
    display('');goTop();
    if(!isPreview)document.title='Ein Weihnachtsgruß für dich · '+title;
  }
  function stopClock(){
    clearTimeout(clockTimer);
    if(clockStart===null)return;
    timeLeft=Math.max(0,timeLeft-(performance.now()-clockStart));
    clockStart=null;
  }
  function countdown(){
    if(stage!=='reading')return;
    stopClock();
    if(!paused&&!away()&&timeLeft<=0){playScene(false);return}
    const time=$('readTime');
    if(time)time.textContent=paused?'Lesepause':'Finale in '+Math.ceil(timeLeft/1000)+' s';
    if(paused||away())return;
    clockStart=performance.now();
    clockTimer=setTimeout(countdown,Math.ceil(timeLeft%1000)||1000);
  }
  function toggleClock(){
    if(stage!=='reading')return;
    paused=!paused;
    document.body.classList.toggle('read-paused',paused);
    label('pauseRead',paused?'Fortsetzen':'Lesepause');
    countdown();
  }
  function reveal(){
    $('words').textContent=card.text;
    $('signature').textContent=card.von?'Von '+card.von:'';
    readable.scrollTop=0;
    goTop();
    $('salutation').focus({preventScroll:true});
    // Große Schrift und lange Namen dürfen die Lesepause nicht aus dem Bild schieben.
    if(mobile.matches)requestAnimationFrame(()=>{
      if(stage!=='reading'&&stage!=='finished')return;
      const paper=$('greeting').getBoundingClientRect();
      if(paper.bottom>innerHeight)window.scrollBy(0,Math.max(0,Math.min(paper.top-8,paper.bottom-innerHeight+8)));
    });
  }
  function read(error){
    paused=false;
    const message=[card.an,card.text,card.von].join(' ').trim();
    const seconds=Math.max(message.length/12,message.split(/\s+/u).length/2.6);
    timeLeft=1000*Math.min(32,Math.max(8,Math.ceil(4+seconds)));
    stageTo('reading');reveal();
    display(error?'Die Begrüßung konnte nicht geladen werden. Hier ist dein Brief.':'');
    label('pauseRead','Lesepause');
    Portrait.nicken();
    // Dasselbe Videoelement behält die Wiedergabefreigabe vom Öffnen.
    loadClip(clips[card.finale]);
    countdown();
  }
  function finish(error=false){
    stageTo('finished');reveal();
    display(error?'Das Finale konnte nicht geladen werden. Versuch es über „Nur das Finale“ erneut.':'');
  }
  function halt(){
    stopClock();++filmToken;clearTimeout(filmWait);filmResult=null;
    film.pause();film.removeAttribute('src');film.load();
    for(const el of document.querySelectorAll('dialog[open]'))el.close();
  }
  function edit(){
    halt();preview=false;document.title=title;
    stageTo('edit');scenery(formValues().motiv);goTop();
  }
  function route(){
    if(!location.hash){edit();return}
    halt();preview=false;
    const incoming=KartenLink.decode(location.hash);
    if(incoming)present(incoming,false);
    else {stageTo('invalid');goTop()}
  }

  // Die Begrüßung und das Finale teilen sich einen Player. Nur die Begrüßung
  // öffnet den laufenden Brief. Nach dem Finale bleibt er unbegrenzt stehen.
  function loadClip(name){
    const src='assets/filme/'+name+'.mp4';
    if(name==='gruss')film.poster='assets/bilder/weihnachtspost.webp';
    else film.removeAttribute('poster');
    if(film.getAttribute('src')!==src||film.error){
      film.preload='auto';film.src=src;film.load();
    }else if(film.currentTime!==0){
      film.currentTime=0;
    }
  }
  function endScene(error=false){
    if(stage!=='film')return;
    ++filmToken;clearTimeout(filmWait);
    film.pause();
    if(away()){filmResult=error;return}
    filmResult=null;
    if(intro)read(error);else finish(error);
  }
  function bufferTimer(){
    clearTimeout(filmWait);
    if(stage==='film'&&!away()&&!waitingForTap){
      const token=filmToken;
      filmWait=setTimeout(()=>{if(token===filmToken)endScene(true)},15000);
    }
  }
  function resumable(){
    if(stage!=='film')return;
    waitingForTap=true;clearTimeout(filmWait);
    show('hit',false);
    label('pauseFilm','Weiter');
    label('playFilm',film.currentTime>0?'Fortsetzen':intro?'Begrüßung abspielen':'Finale abspielen');
    show('playFilm',!film.controls);
  }
  function startFilm(manual=false){
    if(stage!=='film')return;
    if(away()){resumable();return}
    const token=++filmToken;
    waitingForTap=false;
    show('playFilm',false);label('pauseFilm','Pause');
    bufferTimer();
    function rejected(err){
      if(token!==filmToken||stage!=='film')return;
      if(film.error||err.name==='NotSupportedError'){endScene(true);return}
      if(manual)film.controls=true;
      resumable();
      if(!away())$(manual?'pauseFilm':'playFilm').focus({preventScroll:true});
    }
    try{film.play()?.catch(rejected)}catch(error){rejected(error)}
  }
  function playScene(first){
    if(stage==='film')return;
    stopClock();
    intro=first;filmResult=null;highFive=false;
    const name=intro?'Zecapis Weihnachtsgruß':descriptions[card.finale];
    $('cinema').setAttribute('aria-label',name);
    film.setAttribute('aria-label',name);
    $('spark').replaceChildren();show('hit',false);show('playFilm',false);
    show('filmText',intro||card.finale===0);
    subtitle.hidden=true;subtitle.textContent='';
    label('closeFilm',intro?'Zum Brief':'Zurück zum Brief');
    display('');stageTo('film');
    film.controls=false;film.muted=false;
    $('pauseFilm').focus({preventScroll:true});
    loadClip(intro?'gruss':clips[card.finale]);
    startFilm();
  }
  function openCard(){
    music=musicChoice??true;
    primeSound();playScene(true);
  }
  function toggleFilm(){
    if(stage!=='film')return;
    if(film.paused){primeSound();startFilm(true)}
    else{++filmToken;film.pause();resumable()}
  }
  film.addEventListener('waiting',bufferTimer);
  film.addEventListener('playing',()=>{
    if(stage!=='film'||film.paused)return;
    if(away()){film.pause();return}
    waitingForTap=false;show('playFilm',false);label('pauseFilm','Pause');
    bufferTimer();
  });
  film.addEventListener('pause',()=>{
    if(stage==='film'&&film.paused&&!film.ended&&!film.error)resumable();
  });
  film.addEventListener('ended',()=>{if(film.ended)endScene()});
  film.addEventListener('error',()=>{if(film.error)endScene(true)});
  film.addEventListener('timeupdate',()=>{
    if(stage!=='film'||film.paused||away())return;
    bufferTimer();
    const t=film.currentTime;
    show('hit',!intro&&card.finale===1&&!highFive&&t>3.7&&t<7.75);
    const captions=intro?introCaptions:card.finale===0?tabagieCaptions:[];
    const line=captions.find(([a,b])=>t>=a&&t<b);
    subtitle.hidden=!line;
    if(line&&subtitle.textContent!==line[2])subtitle.textContent=line[2];
  });
  $('playFilm').onclick=()=>{primeSound();$('pauseFilm').focus({preventScroll:true});startFilm(true)};
  $('pauseFilm').onclick=toggleFilm;
  $('closeFilm').onclick=()=>endScene();
  document.addEventListener('keydown',ev=>{
    if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey)return;
    if(stage==='film'&&ev.key==='Escape'){ev.preventDefault();endScene();return}
    if(ev.key!==' '||ev.repeat||ev.target.closest?.('button,a,input,textarea,video,.readable'))return;
    if(stage==='film'){ev.preventDefault();toggleFilm()}
    else if(stage==='reading'){ev.preventDefault();toggleClock()}
  });
  $('hit').onclick=ev=>{
    highFive=true;chime();show('hit',false);
    const area=$('spark'),r=area.getBoundingClientRect();
    const cx=ev.detail?ev.clientX-r.left:r.width/2,cy=ev.detail?ev.clientY-r.top:r.height/3;
    area.textContent='High Five!';
    if(!still.matches&&area.animate)for(let i=0;i<34;i++){
      const s=document.createElement('i'),a=i*2.4,d=30+Math.random()*r.width*.34;
      s.style.left=cx+'px';s.style.top=cy+'px';area.append(s);
      s.animate([{transform:'scale(.1)'},{opacity:1,offset:.3},{transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+60)+'px) rotate(140deg)',opacity:0}],{duration:930+Math.random()*450,fill:'forwards'});
    }
    $('closeFilm').focus({preventScroll:true});
  };
  $('begin').onclick=$('again').onclick=openCard;
  $('readNow').onclick=()=>finish();
  $('pauseRead').onclick=toggleClock;
  $('forward').onclick=$('replay').onclick=()=>{primeSound();playScene(false)};
  $('mobilePreview').onclick=$('preview').onclick=()=>{
    const draft=formValues();
    if(!draft.text)draft.text=examples[0];
    present(draft,true);openCard();
  };
  $('backEdit').onclick=()=>{edit();if(mobile.matches)editor.scrollIntoView();else $('preview').focus({preventScroll:true})};
  const clean=new URL(location.href);clean.search='';clean.hash='';
  for(const a of document.querySelectorAll('#make,#invalid a'))a.href=clean.href;
  window.addEventListener('hashchange',route);

  // Im Hintergrund weder Lesezeit verbrauchen noch Filme unbemerkt abspielen.
  function visibility(){
    if(away()){
      stopClock();clearTimeout(filmWait);++themeSerial;theme.pause();
      if(stage==='film'){++filmToken;film.pause();resumable()}
      return;
    }
    if(stage==='film'){
      if(filmResult!==null)endScene(filmResult);
      else if(film.paused)resumable();
      return;
    }
    soundtrack();
    if(stage==='reading')countdown();
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',()=>{pageAway=true;visibility()});
  window.addEventListener('pageshow',ev=>{if(ev.persisted){pageAway=false;visibility()}});

  // Nur der Absender bekommt den Teilen-Dialog. Jeder Inhalt bleibt Text.
  editor.onsubmit=event=>{
    event.preventDefault();
    const draft=prepare();if(!draft)return;
    const link=draft.link;
    const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
    show('local',local);
    $('url').value=link;$('openLink').href=link;
    $('report').textContent='';
    $('mailBtn').href='mailto:?subject='+encodeURIComponent('Weihnachtspost für dich')+'&body='+encodeURIComponent('Ein Weihnachtsgruß für dich!\n\n'+link);
    show('native',typeof navigator.share==='function'&&!local);
    show('mailBtn',!local);
    try{
      KartenLink.qr(link,$('code'));
      $('downloadBtn').href=$('code').toDataURL('image/png');
      show('code');show('downloadBtn');
    }catch{
      show('code',false);show('downloadBtn',false);
      $('report').textContent='Der QR-Code konnte nicht erstellt werden. Du kannst den Link kopieren.';
    }
    $('shareDialog').showModal();$('shareDialog').scrollTop=0;
  };
  $('url').onclick=ev=>ev.target.select();
  $('copyBtn').onclick=async()=>{
    const field=$('url');
    try{await navigator.clipboard.writeText(field.value)}
    catch{
      field.focus();field.select();field.setSelectionRange(0,field.value.length);
      try{if(!document.execCommand('copy'))throw Error()}
      catch{$('report').textContent='Der Link ist markiert. Wähle „Kopieren“ im Menü deines Geräts.';return}
    }
    $('report').textContent='Link kopiert!';
  };
  $('native').onclick=async()=>{
    try{await navigator.share({title,text:'Ein Weihnachtsgruß für dich!',url:$('url').value})}
    catch(err){if(err.name!=='AbortError')$('report').textContent='Kopiere den Link, um ihn zu verschicken.'}
  };
  count();route();document.body.classList.remove('loading');

  // Schneeflocken vor und hinter der Figur. Im Kaminzimmer schweben kleine Lichtpunkte.
  const canvas=$('weather'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  let flakes=[],w=0,h=0,last=0;
  function snowSize(){
    w=innerWidth;h=innerHeight;
    const dpr=Math.min(devicePixelRatio,1.65);
    canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:Math.min(186,Math.ceil(w*h/6900))},()=>({
      x:Math.random()*w,y:Math.random()*h,r:.52+Math.random()**3*2.1,phase:Math.random()*6.28
    }));
  }
  function snow(ms){
    if(still.matches){ctx.clearRect(0,0,w,h);return}
    requestAnimationFrame(snow);
    if(ms-last<32||stage==='film'||document.hidden)return;
    const dt=Math.min(.09,(ms-last)/1000);last=ms;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=motif===1?'#ffcd77':'#f3faff';
    for(const f of flakes){
      f.y+=dt*(motif===1?-8:17+f.r*12);f.x+=dt*(5+Math.cos(ms*.00084+f.phase)*11);
      if(f.y>h+3)f.y=-3;if(f.y< -3)f.y=h+2;if(f.x>w+3)f.x=-2;
      ctx.globalAlpha=(.42+.26*Math.sin(ms*.0009+f.phase))*(motif===1?.58:1);
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,6.284);ctx.fill();
    }
  }
  snowSize();window.addEventListener('resize',snowSize);
  still.addEventListener('change',()=>{if(!still.matches)requestAnimationFrame(snow)});
  requestAnimationFrame(snow);
})();
