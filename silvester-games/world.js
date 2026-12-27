"use strict";
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const world=(()=>{
 const globe=$('#globe'),earth=$('#earth'),route=$('#route'),g=route.getContext('2d'),marker=$('#marker'),jet=$('#jet');
 const rad=Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),sin=Math.sin,cos=Math.cos;
 let center=[12,-65],current=cities[0],zoom=1,drag,frame,flying=false;
 function sky(){
  let c=$('#sky'),s=c.getContext('2d'),w=c.width=innerWidth*1.5,h=c.height=Math.max(innerHeight,780)*1.5;
  let seed=127;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<2200;i++){
   let x=rand()*w,y=rand()*h,r=rand()**7*1.6+.32;
   s.fillStyle='rgba(236,212,255,'+(.15+rand()*.7)+')';s.beginPath();s.arc(x,y,r,0,7);s.fill();
   if(i%70===0){s.fillRect(x-7,y-.45,14,.9);s.fillRect(x-.45,y-7,.9,14)}
  }
  for(const [a,b,size,color] of [[.96,.29,.12,'255,184,86'],[.46,.32,.11,'184,82,255'],[.905,.51,.07,'235,103,251'],[.025,.55,.067,'235,139,92'],[.68,.22,.115,'196,116,249']]){
   const x=w*a,y=h*b,R=Math.min(w,h)*size;
   let glow=s.createRadialGradient(x,y,0,x,y,R);glow.addColorStop(0,'rgba('+color+',.4)');glow.addColorStop(1,'transparent');s.fillStyle=glow;s.fillRect(x-R,y-R,2*R,2*R)
   for(let j=0;j<175;j++){
    const angle=rand()*6.28,len=(.25+rand()*.82)*R;
    let dx=cos(angle)*len,dy=sin(angle)*len;
    s.strokeStyle='rgba('+color+','+(.1+rand()*.55)+')';s.lineWidth=rand()*1.8;
    s.beginPath();for(let t=rand()*.53;t<1;t+=.05){
     const u=x+dx*t,v=y+dy*t+R*.22*t*t;
     if(rand()<.17)s.moveTo(u,v);else s.lineTo(u,v);
     if(rand()<.13){s.fillStyle='rgba(255,235,204,'+rand()+')';s.fillRect(u,v,1.9,1.9)}
    }s.stroke()
   }
  }
 }
 sky();addEventListener('resize',sky);
 const {surface,project}=globeRenderer(earth,()=>center,paint);
 function dot(x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()
 }
 route.width=route.height=1400;
 function paint(fast=false,airborne=null){
  surface(fast?320:820);
  g.setTransform(1,0,0,1,200,200);g.clearRect(-200,-200,1400,1400);
  let [x,y,z]=project([current.lat,current.lon]);
  marker.hidden=z<0||flying;marker.style.left=x/10+'%';marker.style.top=y/10+'%';
  marker.innerHTML='<span>'+current.name+'</span>';
  g.lineWidth=3;g.strokeStyle='#ffcb5c';g.shadowColor='#ffad33';g.shadowBlur=10;
  g.setLineDash([11,10]);g.beginPath();
  let prev;
  for(let c of cities){
   let p=project([c.lat,c.lon]);
   if(p[2]>0&&prev&&prev[2]>0&&c.id>1&&Math.hypot(p[0]-prev[0],p[1]-prev[1])<620){
    g.moveTo(...prev.slice(0,2));g.quadraticCurveTo((prev[0]+p[0])/2,(prev[1]+p[1])/2-42,p[0],p[1])
   }
   prev=p;
  }
  g.globalAlpha=.7;g.stroke();g.globalAlpha=1;
  for(let c of cities){
   let [u,v,q]=project([c.lat,c.lon]);if(q<0)continue;
   dot(u,v,10,'#ffb43355');dot(u,v,5,'#ffdb68');dot(u,v,2.4,'white');
  }
  let px=700,py=185;
  if(airborne){
   [px,py]=project(airborne);py-=65;
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+px)/2,Math.min(y,py)-95,px,py);g.stroke()
  }else if(z>0){
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-200,y-80,280,275,px,py);g.lineWidth=4;g.stroke()
  }
  g.shadowBlur=0;jet.style.left=px/10+'%';jet.style.top=py/10+'%';
 }
 function locate(city=current){
  current=city;center=[city.lat-13,city.lon+16];zoom=1;globe.style.setProperty('--mag',1);paint()
 }
 earth.onpointerdown=e=>{
  if(flying)return;
  earth.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,...center]
 };
 earth.onpointermove=e=>{
  if(!drag||flying)return;
  let k=125/earth.getBoundingClientRect().width;
  center=[clamp(drag[2]+(e.clientY-drag[1])*k,-85,85),drag[3]-(e.clientX-drag[0])*k];
  if(!frame)frame=requestAnimationFrame(()=>{frame=null;paint(true)})
 };
 earth.onpointerup=e=>{
  if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>5||flying)return;
  const r=earth.getBoundingClientRect();
  let closest,range=18;
  for(let c of cities){
   const [x,y,z]=project([c.lat,c.lon]),d=Math.hypot(r.left+x*r.width/1000-e.clientX,r.top+y*r.height/1000-e.clientY);
   if(z>0&&d<range){closest=c;range=d}
  }
  if(closest)visit(closest)
 };
 earth.onlostpointercapture=()=>{drag=null;cancelAnimationFrame(frame);frame=null;paint()};
 earth.onkeydown=e=>{
  if(!e.key.startsWith('Arrow')||flying)return;
  e.preventDefault();center[1]+=(e.key==='ArrowLeft'?-10:e.key==='ArrowRight'?10:0);
  center[0]=clamp(center[0]+(e.key==='ArrowUp'?10:e.key==='ArrowDown'?-10:0),-85,85);paint()
 };
 $('#locate').onclick=()=>locate();
 for(let [id,d] of [['plus',.16],['minus',-.16]])$('#'+id).onclick=()=>globe.style.setProperty('--mag',zoom=clamp(zoom+d,.7,1.55));
 // Interpolate on the unit sphere, including across the date line.
 function arc(from,to,t){
  let vec=({lat,lon})=>[cos(lat*rad)*cos(lon*rad),cos(lat*rad)*sin(lon*rad),sin(lat*rad)];
  let a=vec(from),b=vec(to),angle=Math.acos(clamp(a.reduce((s,n,i)=>s+n*b[i],0),-1,1));
  let [x,y,z]=a.map((v,i)=>v*sin((1-t)*angle)+b[i]*sin(t*angle));
  return [Math.atan2(z,Math.hypot(x,y))/rad,Math.atan2(y,x)/rad]
 }
 function fly(from,to,done){
  if(flying)return;
  if(reduced||from===to){locate(to);done();return}
  locate(from);flying=true;document.body.classList.add('flying');
  const box=$('#flight');box.hidden=false;$('#flight h2').textContent=to.name;
  $('#flight p').textContent='Abflug in '+from.name+' · Stopp '+pad(to.id+1)+' / 27';
  const west=((to.lon-from.lon+540)%360)-180<0;
  let started=performance.now(),anim;
  function land(){
   cancelAnimationFrame(anim);flying=false;box.hidden=true;document.body.classList.remove('flying');
   jet.style.transform='';locate(to);done()
  }
  $('#flight button').onclick=land;
  function move(now){
   let t=clamp((now-started)/(to.id===1?4000:2300),0,1);
   if(t>=1){land();return}
   let p=arc(from,to,t*t*(3-2*t));
   center=[p[0]-13,p[1]+(west?-1:1)*27*(1-2*t)];
   jet.style.transform='translate(-50%,-34%) scaleX('+(west?-1:1)+') rotate('+(-12+22*t)+'deg) scale('+(1+.36*sin(Math.PI*t))+')';
   paint(true,p);anim=requestAnimationFrame(move)
  }
  anim=requestAnimationFrame(move)
 }
 return {locate,fly}
})();
