(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const show = (id, yes=true) => { $(id).hidden = !yes; };
  const editor=$('editor'), theme=$('theme'), film=$('film');
  const clips=['tabagie','yeti','tanz'];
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
  let highFive=false, audio, filmWait, themeSerial=0;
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

  // Die Hintergrundmusik wird nur auf Wunsch gestartet.
  function musicLabel(){
    $('sound').setAttribute('aria-pressed',String(music));
    $('sound').querySelector('span').textContent=music?'Musik an':'Musik aus';
  }
  function soundtrack(){
    const serial=++themeSerial;
    musicLabel();
    if(!music||stage==='film'||stage==='reading'){theme.pause();return}
    theme.volume=.63;
    theme.play().catch(()=>{if(serial===themeSerial){music=false;musicLabel()}});
  }
  $('sound').onclick=()=>{music=!music;soundtrack()};
  function primeSound(){
    if(card.finale!==1)return;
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
    document.body.classList.toggle('view',viewing||next==='invalid');
    document.body.classList.toggle('movie',next==='film');
    document.body.classList.toggle('reading',next==='reading');
    show('editor',next==='edit');show('greeting',viewing);show('invalid',next==='invalid');
    show('begin',next==='ready');show('forward',next==='reading');
    show('endOptions',next==='finished');
    show('backEdit',preview);show('make',!preview&&next==='finished');
    show('cinema',next==='film');
    show('helpBtn',next!=='reading');
    show('sound',next!=='reading');
    for(const el of document.querySelectorAll('header,main'))el.inert=next==='film';
    soundtrack();
  }
  function present(values,isPreview){
    card=values;preview=isPreview;
    scenery(card.motiv);stageTo('ready');
    $('salutation').textContent=card.an?'Für '+card.an:'Ein Weihnachtsgruß für dich';
    $('words').textContent=card.text;
    $('signature').textContent=card.von?'Von '+card.von:'';
    $('words').parentElement.scrollTop=0;
    display('');goTop();
    if(!isPreview)document.title='Ein Weihnachtsgruß für dich · '+title;
  }
  function halt(){
    Stimme.stop();Portrait.sprechen(false);++filmToken;clearTimeout(filmWait);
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
  function read(){
    display('');stageTo('reading');primeSound();goTop();
    $('words').parentElement.scrollTop=0;
    film.setAttribute('aria-label',descriptions[card.finale]);
    film.src='assets/filme/'+clips[card.finale]+'.mp4';
    film.preload='auto';film.load();
    Portrait.nicken();
    $('forward').focus({preventScroll:true});
    Stimme.play(card,{
      onStart(){Portrait.sprechen(true)},
      onBeat(){Portrait.silbe()},
      onFallback(){
        Portrait.sprechen(false);display('Die Vorlesestimme ist gerade nicht verfügbar. Das Finale startet gleich.');
      },
      onEnd(){if(stage==='reading')movie()}
    });
  }
  function bufferTimer(){
    clearTimeout(filmWait);
    if(stage==='film')filmWait=setTimeout(()=>{
      if(stage==='film'&&film.readyState<3)finish(true);
    },15000);
  }
  film.addEventListener('waiting',bufferTimer);
  film.addEventListener('playing',()=>{clearTimeout(filmWait);show('playFilm',false)});
  film.addEventListener('pause',()=>{
    if(stage==='film'&&film.paused&&!film.ended&&!film.error)show('playFilm');
  });
  function movie(){
    if(stage==='film')return;
    Stimme.stop();Portrait.sprechen(false);stageTo('film');highFive=false;
    const token=++filmToken;
    $('spark').replaceChildren();show('hit',false);show('playFilm',false);
    document.querySelector('.subtitle').hidden=true;
    $('closeFilm').focus({preventScroll:true});
    film.controls=false;
    if(film.error||!film.getAttribute('src')){
      film.src='assets/filme/'+clips[card.finale]+'.mp4';film.load();
    }
    film.currentTime=0;bufferTimer();
    film.play().catch(err=>{
      if(token!==filmToken)return;
      if(film.error||err.name==='NotSupportedError')finish(true);
      else {clearTimeout(filmWait);show('playFilm')}
    });
  }
  function finish(error=false){
    if(stage!=='film')return;
    ++filmToken;clearTimeout(filmWait);film.pause();
    stageTo('finished');
    display(error?'Der Film konnte nicht geladen werden. Versuch es über „Nur das Finale“ erneut.':'');
    $('again').focus({preventScroll:true});
  }
  film.addEventListener('ended',()=>finish());
  film.addEventListener('error',()=>{if(stage==='film'&&film.getAttribute('src'))finish(true)});
  film.addEventListener('timeupdate',()=>{
    if(stage!=='film')return;
    const t=film.currentTime;
    show('hit',card.finale===1&&!highFive&&t>3.7&&t<7.75);
    const sub=document.querySelector('.subtitle');
    const line=card.finale===0&&[[.23,1.06,'Zecapi!'],[1.59,5.16,'Drei, zwei, eins …'],[5.93,9.14,'Ta! Ba! Gie!'],[9.25,11.9,'Ha ha ha!']].find(([a,b])=>t>=a&&t<b);
    sub.hidden=!line;
    if(line)sub.textContent=line[2];
  });
  $('playFilm').onclick=()=>{
    show('playFilm',false);primeSound();bufferTimer();
    film.play().catch(()=>{if(film.error)finish(true);else film.controls=true});
  };
  $('closeFilm').onclick=()=>finish();
  document.addEventListener('keydown',ev=>{
    if(stage==='film'&&ev.key==='Escape'){ev.preventDefault();finish()}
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
  $('begin').onclick=read;$('again').onclick=read;$('forward').onclick=movie;
  $('replay').onclick=()=>{primeSound();movie()};
  $('mobilePreview').onclick=$('preview').onclick=()=>{
    const draft=formValues();
    if(!draft.text)draft.text=examples[0];
    present(draft,true);read();
  };
  $('backEdit').onclick=()=>{edit();if(mobile.matches)editor.scrollIntoView();else $('preview').focus({preventScroll:true})};
  const clean=new URL(location.href);clean.search='';clean.hash='';
  for(const a of document.querySelectorAll('#make,#invalid a'))a.href=clean.href;
  window.addEventListener('hashchange',route);
  window.addEventListener('pagehide',()=>{
    if(stage==='film'||stage==='reading'){halt();stageTo('ready');display('')}
    theme.pause();
  });
  window.addEventListener('pageshow',ev=>{if(ev.persisted)soundtrack()});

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
