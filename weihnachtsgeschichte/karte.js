'use strict';
(() => {
  const box=document.querySelector('#landkarte');
  const map=box.querySelector('#map');
  const riders=Array.from(map.querySelectorAll('#caravan use')).reverse();
  const routes=box.querySelectorAll('.routes button');
  const info=box.querySelector('.route-info');
  const ride=box.querySelector('.ride');
  const film=box.querySelector('video');
  film.addEventListener('timeupdate',()=>film.classList.toggle('ready',film.readyState>=2 && film.currentTime>0));
  film.addEventListener('error',()=>film.classList.remove('ready'));
  const trace=map.querySelector('#travelled');
  const paths=[map.querySelector('#north'),map.querySelector('#east')];
  const notes=[info.textContent,'Matthäus erzählt von Sterndeutern aus dem Osten. Wo genau sie aufbrachen, wissen wir nicht. In Jerusalem fragten sie nach dem Kind. Bethlehem liegt nur rund zehn Kilometer weiter südlich.'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let route=0, fraction=0, last, frame, played=false;
  const duration=12500;
  function draw(){
    const path=paths[route], length=path.getTotalLength(), distance=length*fraction;
    trace.style.strokeDasharray=distance+' '+(length+1);
    riders.forEach((camel,i)=>{
      const p=path.getPointAtLength(Math.max(0,distance-i*57));
      // Leave space behind each camel when the caravan turns south.
      const offset=Math.max(0,i*57-distance);
      const x=p.x+17+offset;
      const y=p.y+13+(frame?Math.sin(distance/4+i)*1.5:0);
      camel.setAttribute('transform','translate('+x+' '+y+') scale('+[.83,.68,.59][i]+')');
    });
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=null;
    film.pause();
    map.classList.remove('walking');
    ride.textContent=fraction===1?'Ritt wiederholen':fraction?'Weiterreiten':'Ritt starten';
  }
  function step(now){
    fraction=Math.min(1,fraction+Math.max(0,now-last)/duration);
    last=now;
    draw();
    if(fraction===1) stop();
    else frame=requestAnimationFrame(step);
  }
  function start(){
    played=true;
    if(fraction===1){fraction=0;film.currentTime=0}
    last=performance.now();
    ride.textContent='Pause';
    if(!reduced.matches) map.classList.add('walking');
    if(!film.ended) film.play().catch(()=>film.classList.remove('ready'));
    frame=requestAnimationFrame(step);
  }
  function choose(i,play){
    stop();
    route=i;
    info.textContent=notes[i];
    routes.forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
    trace.setAttribute('d',paths[i].getAttribute('d'));
    trace.setAttribute('stroke',i?'#632453':'#a6351d');
    film.currentTime=0;
    fraction=reduced.matches?1:0;
    draw();
    stop();
    if(play && !reduced.matches) start();
  }
  ride.hidden=false;
  ride.onclick=()=>frame?stop():start();
  routes.forEach((button,i)=>button.onclick=()=>choose(i,true));
  document.querySelector('.to-map').onclick=e=>{
    e.preventDefault();
    box.scrollIntoView({behavior:'instant'});
    choose(1,true);
    routes[1].focus({preventScroll:true});
  };
  choose(0,false);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting) stop();
      else if(entry.intersectionRatio>=.6 && !played && !reduced.matches) start();
    },{threshold:[0,.6]}).observe(map);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()});
  reduced.addEventListener('change',()=>choose(route,false));
})();
