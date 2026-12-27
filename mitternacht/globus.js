'use strict';
(() => {
  if (document.documentElement.hidden) return;
  const sphere=$('#sphere'), earth=$('#earth'), lines=$('#lines');
  const ink=lines.getContext('2d'), select=$('#place');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let index=stops.findIndex(c=>c.name==='Berlin'), center=[15,-62], frame, drag;
  const {surface,project}=globeRenderer(earth,()=>center,paint);
  const pins=[], rows=[];
  let group;
  for (const [i,c] of stops.entries()) {
    select.add(new Option(c.name,i));
    const pin=document.createElement('button');
    pin.className='pin';
    pin.setAttribute('aria-label',c.name);
    pin.dataset.city=c.name;
    pin.onclick=()=>choose(i);
    sphere.append(pin);
    pins.push(pin);
    if(!group || c.at!==stops[i-1].at){
      group=document.createElement('div');
      group.innerHTML='<strong>'+c.date+' · '+c.time+'</strong>';
      $('#schedule').append(group);
    }
    const row=document.createElement('button');
    row.textContent=c.name;
    row.onclick=()=>{
      choose(i);
      select.focus({preventScroll:true});
      $('#atlas').scrollIntoView();
    };
    group.append(row);
    rows.push(row);
  }
  // Keep nearby European destinations individually tappable. A line anchors a displaced pin.
  function paint(moving=false) {
    surface(moving?310:760);
    const side=sphere.clientWidth;
    if(!side) return;
    if(lines.width!==side*2) lines.width=lines.height=side*2;
    ink.setTransform(2,0,0,2,0,0);
    ink.clearRect(0,0,side,side);
    const used=[];
    const visible=stops.map((c,i)=>{
      const [x,y,z]=project([c.lat,c.lon]);
      pins[i].hidden=z<=0;
      return {x:x*side/1000,y:y*side/1000,z,i};
    }).filter(p=>p.z>0).sort((a,b)=>(b.i===index)-(a.i===index)||b.z-a.z);
    const gap=side<365?29:34;
    for(const {x,y,i} of visible){
      let u=x,v=y;
      for(let j=1;j<200 && (Math.hypot(u-side/2,v-side/2)>side/2-5||used.some(([a,b])=>Math.hypot(u-a,v-b)<gap));j++){
        const r=gap*Math.sqrt(j/6);
        u=x+r*Math.cos(j*2.4);
        v=y+r*Math.sin(j*2.4);
      }
      used.push([u,v]);
      if(u!==x){
        ink.strokeStyle='#ffdc8acc';ink.beginPath();ink.moveTo(x,y);ink.lineTo(u,v);ink.stroke();
        ink.fillStyle='white';ink.beginPath();ink.arc(x,y,2,0,7);ink.fill();
      }
      pins[i].style.left=u+'px';
      pins[i].style.top=v+'px';
    }
  }
  function focusCity(city){
    cancelAnimationFrame(frame);
    const start=performance.now(), [lat,lon]=center;
    const turn=((city.lon-lon)%360+540)%360-180;
    function move(now){
      const t=reduce.matches?1:Math.min(1,Math.max(0,(now-start)/820));
      const f=t*t*(3-2*t);
      center=[lat+(city.lat-lat)*f,lon+turn*f];
      paint(t<1);
      if(t<1) frame=requestAnimationFrame(move);
    }
    move(start);
  }
  function updateClock(){
    const now=Date.now();
    const next=stops.find(c=>c.at>now);
    $('#live').textContent=remaining(stops[index].at-now);
    $('#live').classList.toggle('done',stops[index].at<=now);
    rows.forEach((row,i)=>row.classList.toggle('upcoming',stops[i].at===next?.at));
  }
  function choose(i){
    document.dispatchEvent(new Event('citychange'));
    index=(i+stops.length)%stops.length;
    const c=stops[index];
    select.value=index;
    $('#name').textContent=c.name;
    $('#country').textContent=c.country;
    $('#photo').src='../silvester-games/assets/'+c.pic+'.webp';
    $('#photo').alt='Filmszene aus Zecapis Reise · '+c.name;
    $('#when').textContent=c.name==='Berlin'?'Hier beginnt 2027 am 1. Januar um 00:00 Uhr MEZ.':
      'Wenn hier das neue Jahr beginnt, ist es in Berlin '+c.time+' Uhr am '+c.date+'. Wir feiern '+c.relative+'.';
    $('#tradition').textContent=c.heading;
    $('#account').textContent=c.account;
    $('#source').href=c.source;
    $('#source').setAttribute('aria-label','Quelle zum Brauch in '+c.name+' (neuer Tab)');
    pins.forEach((p,j)=>{
      p.setAttribute('aria-pressed',j===index);
      rows[j].setAttribute('aria-pressed',j===index);
    });
    updateClock();
    focusCity(c);
  }
  select.onchange=()=>choose(+select.value);
  $('#prev').onclick=()=>choose(index-1);
  $('#next').onclick=()=>choose(index+1);
  const limit=n=>Math.max(-85,Math.min(85,n));
  earth.onpointerdown=e=>{
    cancelAnimationFrame(frame);
    earth.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY,...center];
  };
  earth.onpointermove=e=>{
    if(!drag) return;
    const k=140/sphere.clientWidth;
    center=[limit(drag[2]+(e.clientY-drag[1])*k),drag[3]-(e.clientX-drag[0])*k];
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>paint(true));
  };
  earth.onlostpointercapture=()=>{drag=null;cancelAnimationFrame(frame);paint()};
  earth.onkeydown=e=>{
    if(!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    cancelAnimationFrame(frame);
    center[1]+=e.key==='ArrowRight'?15:e.key==='ArrowLeft'?-15:0;
    center[0]=limit(center[0]+(e.key==='ArrowUp'?15:e.key==='ArrowDown'?-15:0));
    paint();
  };
  window.addEventListener('resize',()=>paint());
  choose(index);
  setInterval(updateClock,1000);
})();
