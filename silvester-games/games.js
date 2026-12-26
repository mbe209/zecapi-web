"use strict";
const pick=a=>a[Math.floor(Math.random()*a.length)];
function shuffle(a){
 const b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b
}
function keys(board,items,press){
 const row=document.createElement('div');row.className='keys';
 for(let [char,label] of items){
  let b=document.createElement('button');b.textContent=label;b.onclick=()=>press(char);row.append(b)
 }
 board.append(row)
}
const arrows=[['ArrowLeft','←'],['ArrowUp','↑'],['ArrowDown','↓'],['ArrowRight','→']];
function slide(a,dir){
 let out=a.slice();
 for(let i=0;i<4;i++){
  const ids=[0,1,2,3].map(j=>dir===0||dir===3?4*i+j:4*j+i);
  if(dir>1)ids.reverse();
  const line=ids.map(k=>a[k]).filter(Boolean);
  for(let j=0;j<line.length-1;j++){
   if(line[j]===line[j+1]){line[j]*=2;line.splice(j+1,1)}
  }
  ids.forEach((k,j)=>out[k]=line[j]||0)
 }
 return out
}
function vinyl({board,key,score,c,finish,free}){
 board.innerHTML='<div class="vinyl"></div>';const box=board.firstChild;
 let a=Array(16).fill(0);
 function add(){
  const empties=a.map((v,i)=>v?-1:i).filter(i=>i>=0);
  if(empties.length)a[pick(empties)]=Math.random()<.85?2:4
 }
 function paint(){
  box.innerHTML=a.map(n=>'<div>'+(n?'<b style="--h:'+([0,256,216,320,350,38,151,182,285,30,207,328][Math.log2(n)]||40)+'">'+n+'</b>':'')+'</div>').join('');
  let v=Math.max(...a);score(v,free?'Platte '+v:v+' / '+c.goal);
  if(!free&&v>=c.goal)finish(true);
  else if(arrows.every((_,i)=>slide(a,i).join()===a.join()))finish(free&&v>=c.goal,'Kein Platz mehr auf dem Mischpult.')
 }
 function move(k){
  let dir=arrows.findIndex(([id])=>k===id);
  if(dir<0)return false;
  let next=slide(a,dir);if(next.join()===a.join())return;
  a=next;add();tone(320+Math.max(...a));paint()
 }
 let start;
 box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY]};
 box.onpointerup=e=>{
  if(!start)return;
  let x=e.clientX-start[0],y=e.clientY-start[1];start=null;
  if(Math.max(Math.abs(x),Math.abs(y))>15)move(arrows[Math.abs(x)>Math.abs(y)?x<0?0:3:y<0?1:2][0])
 };
 key(move);keys(board,arrows,move);add();add();add();paint()
}
function stage(board,w=460,h=400){
 const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;cv.style.aspectRatio=w+'/'+h;
 board.append(cv);let g=cv.getContext('2d');g.scale(2,2);
 return {cv,g,point(e){const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*w/r.width,(e.clientY-r.top)*h/r.height]}}
}
function ball(g,x,y,r,color,glow=0){
 g.shadowBlur=glow;g.shadowColor=color;g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.shadowBlur=0
}
function arena({board,c,key,score,loop,finish,free,hint}){
 const snake=c.game===1,{cv,g,point}=stage(board),w=460,h=400;
 const wrap=(v,m)=>(v+m)%m,delta=(a,b,m)=>wrap(a-b+m/2,m)-m/2;
 const dist=(a,b)=>Math.hypot(delta(a.x,b.x,w),delta(a.y,b.y,h));
 const random=()=>({x:Math.random()*w,y:Math.random()*h});
 const hero={x:230,y:200,r:11,angle:0,body:[],color:'#ffd75c'};
 let food=Array.from({length:snake?28:48},random),bots=[],value=0,running=false,aim,dir=0;
 function bot(i){
  let b=random();while(dist(b,hero)<145)b=random();
  return {...b,r:snake?9:[8,14,18,Math.max(21,hero.r+4)][i%4],angle:Math.random()*6,body:[],color:['#ee79ff','#6ae4ff','#ff697c','#68edad'][i%4],next:0}
 }
 bots=Array.from({length:snake?3:4},(_,i)=>bot(i));
 function pointer(e){aim=point(e);running=true}
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pointer(e)};
 cv.onpointermove=e=>{if(running&&(e.pointerType==='mouse'||e.buttons))pointer(e)};
 function steer(k){
  let i=arrows.findIndex(([a])=>a===k);if(i===-1)return false;
  dir=[Math.PI,-Math.PI/2,Math.PI/2,0][i];aim=null;running=true
 }
 keys(board,arrows,steer);key(steer);
 const stars=Array.from({length:70},random);
 function gain(n){
  value+=n;tone(400+value*14);score(value,free?value+' Punkte':null);
  if(!snake)hero.r=Math.min(36,11+Math.sqrt(value)*1.6);
  if(value>=c.goal&&!free){finish(true);return true}
 }
 function advance(p,dt,speed){
  if(snake&&(!p.body.length||dist(p,p.body[0])>4)){
   p.body.unshift({x:p.x,y:p.y});p.body.length=Math.min(p.body.length,p===hero?Math.min(190,9+value*2):22)
  }
  p.x=wrap(p.x+dt*speed*Math.cos(p.angle),w);p.y=wrap(p.y+dt*speed*Math.sin(p.angle),h)
 }
 loop((dt,t)=>{
  if(running){
   if(aim)dir=Math.atan2(aim[1]-hero.y,aim[0]-hero.x);
   const diff=dir-hero.angle;
   hero.angle+=Math.max(-8*dt,Math.min(8*dt,Math.atan2(Math.sin(diff),Math.cos(diff))));
   advance(hero,dt,snake?Math.min(182,105+value*2):120);
   for(let i=0;i<bots.length;i++){
    let b=bots[i];if(t>b.next){b.angle+=Math.random()*2.2-1.1;b.next=t+.45+Math.random()}
    advance(b,dt,50+i*10);
    if(snake&&hero.body.slice(3).some(q=>dist(q,b)<14)){
     if(food.length<60)food.push(...b.body.filter((_,k)=>k%4===0));bots[i]=bot(i);if(gain(2))return;continue
    }
    if(!snake&&i===3)b.r=Math.max(b.r,hero.r+4);
    const hit=snake?(dist(hero,b)<16||b.body.some(q=>dist(hero,q)<14)):dist(hero,b)<Math.max(hero.r,b.r);
    if(hit){
     if(!snake&&hero.r>=b.r){bots[i]=bot(i);if(gain(3))return}
     else return finish(free&&value>=c.goal,snake?'Eine andere Kette hat deinen Weg gekreuzt.':'Die rote Kugel war größer als du.')
    }
   }
   for(let i=food.length-1;i>=0;i--)if(dist(hero,food[i])<hero.r+5){
    if(food.length>48)food.splice(i,1);else food[i]=random();
    if(gain(1))return
   }
  }
  g.clearRect(0,0,w,h);for(let p of stars)ball(g,p.x,p.y,1,'#a892ee77');
  for(let p of food)ball(g,p.x,p.y,3.8,'#ffec9c',10);
  for(let p of [...bots,hero]){
   let color=snake||p===hero?p.color:p.r>hero.r?'#ff4774':'#54eacf';
   p.body.forEach((q,i)=>ball(g,q.x,q.y,8-i/p.body.length*5,color));
   ball(g,p.x,p.y,p.r,color,16);ball(g,p.x-2,p.y-3,3,'#ffffffaa');
   if(p===hero){g.fillStyle='#281137';g.font='bold 14px sans-serif';g.textAlign='center';g.fillText('Z',p.x,p.y+5)}
  }
  if(!running){
   g.fillStyle='#100929eb';g.fillRect(0,256,w,56);g.font='bold 18px sans-serif';g.fillStyle='white';g.fillText('Tippen oder Pfeiltaste zum Start',230,290)
  }
 })
}
function stadium({c,board,key,score,loop,finish,free,signal,hint}){
 let total=0,money=0,fans=0,choir=0,combo=0,last=-1,clock=0;
 if(free&&state.chorus){
  ({total,money,fans,choir}=state.chorus);
  const bonus=Math.min(3600,Math.max(0,(Date.now()-state.chorus.time)/1000))*choir*6;
  total+=bonus;money+=bonus
 }
 let savedAt=-1;
 function storeChorus(force=false){
  if(!free)return;
  state.chorus={total,money,fans,choir,time:Date.now()};
  if(force||clock-savedAt>=1){savedAt=clock;save()}
 }
 board.innerHTML='<div id="crowd"><button aria-label="Stadionruf" class="record">ZE-CA-PI!</button></div><b id="bank"></b><div class="answers"><button id="fan"></button><button id="choir"></button></div>';
 const disc=$('.record'),fan=$('#fan'),chorus=$('#choir');
 function cost(n){return Math.ceil(12*1.65**n)}
 function price(){return Math.ceil(38*1.6**choir)}
 function paint(){
  storeChorus();score(total,free?Math.floor(total)+' Rufe':Math.floor(total)+' / '+c.goal);
  $('#bank').textContent=Math.floor(money)+' Rufe verfügbar · '+choir*6+' pro Sekunde';
  fan.textContent='Fan +1 / Tipp · '+cost(fans);fan.disabled=money<cost(fans);
  chorus.textContent='Chor +6 / s · '+price();chorus.disabled=money<price();
  if(!free&&total>=c.goal)finish(true)
 }
 function gain(n){total+=n;money+=n;paint()}
 function tap(){
  combo=clock-last<.45?Math.min(8,combo+1):0;last=clock;
  tone(220+combo*38);let n=1+fans+Math.floor(combo/4);
  disc.textContent='+'+n+' Rufe';gain(n)
 }
 fan.onclick=()=>{money-=cost(fans++);paint()};chorus.onclick=()=>{money-=price();choir++;paint()};
 disc.onclick=tap;key((k,e)=>{if(k!==' ')return false;if(!e.repeat)tap()});
 paint();let tick=0;
 loop((dt,t)=>{clock=t;tick+=dt;if(tick>.15){let n=tick*6*choir;tick=0;if(n)gain(n);if(t-last>.6)disc.textContent='ZE-CA-PI!'}});
 if(free){
  hint('Tippe auf die Platte. Fans verstärken jeden Tipp, Chöre singen automatisch bis zu einer Stunde in deiner Abwesenheit. Dein Stadion bleibt erhalten.');
  signal.addEventListener('abort',()=>storeChorus(true));
  window.addEventListener('pagehide',()=>storeChorus(true),{signal});
  board.insertAdjacentHTML('beforeend',action('Rekord sichern','cash','minor'));$('#cash').onclick=()=>finish(true)}
}
const words=[
 ['TRAUM','Was man sich im Schlaf ausmalt.'],['KLANG','Was dein Ohr von einem Instrument hört.'],['FEUER','Das erste Wort in der großen Show am Himmel.'],['TAKTE','Sie teilen die Musik in kleine Abschnitte.'],
 ['FLUSS','Er fließt durch viele Städte.'],['STERN','Leuchtet nachts am Himmel.'],['PIANO','Erklingt mit schwarzen und weißen Tasten.'],['KUGEL','Sie fällt am Times Square.'],['WELLE','In Rio springt Zecapi über sieben davon.'],['RADIO','Hier hörst du den Song mit einem Dreh am Senderknopf.'],['ORBIT','Die Bahn eines Satelliten.'],['DISCO','Hier tanzt du unter einer Spiegelkugel.'],['NACHT','Die Zeit zwischen Abend und Morgen.'],['TENOR','Die hohe männliche Gesangsstimme.'],['LAMPE','Hängt oft an der Decke und macht Licht.'],['KARTE','Zecapi faltet sie auf dem Weg nach Auckland.'],
 ['PARTY','Eine Feier mit Musik.'],['PILOT','Er steuert die G6.'],['LICHT','Es geht an, wenn du den Schalter drückst.'],['WOLKE','Manchmal fliegt die G6 mitten hindurch.'],['NOTEN','Man liest sie vom Blatt und spielt sie am Klavier.'],['OPERN','Mehrere Bühnenwerke mit Gesang und Orchester.']
];
function grades(word,guess){
 let pool=word.split(''),out=Array(5).fill(1);
 for(let i=0;i<5;i++)if(word[i]===guess[i]){out[i]=3;pool[i]=''}
 for(let i=0;i<5;i++)if(out[i]!==3&&pool.includes(guess[i])){out[i]=2;pool[pool.indexOf(guess[i])]=''}
 return out
}
function codeGame({board,c,key,finish,score,day,free}){
 const [word,clue]=day!==null?words[day%words.length]:free?pick(words):words[({4:1,13:15,24:17})[c.id]];
 let past=day!==null?state.daily[day]?.tries||[]:[],guess='';
 board.innerHTML='<b class="clue">'+clue+'</b><div class="letters"></div><div class="keyboard"></div>';
 const kb=$('.keyboard');
 function paint(){
  let marks={},s='';
  for(let i=0;i<6;i++){
   let row=past[i]||(i===past.length?guess:''),colors=past[i]?grades(word,row):[];
   for(let j=0;j<5;j++){
    s+='<b class="m'+(colors[j]||0)+'">'+(row[j]||'')+'</b>';
    if(colors[j])marks[row[j]]=Math.max(colors[j],marks[row[j]]||0)
   }
  }
  $('.letters').innerHTML=s;kb.querySelectorAll('button').forEach(b=>b.className='m'+(marks[b.textContent]||0));
  score(0,'Versuch '+Math.min(6,past.length+1)+' / 6')
 }
 function enter(k){
  if(/^[a-zA-Z]$/.test(k))guess=(guess+k.toUpperCase()).slice(0,5);
  else if(k==='Backspace')guess=guess.slice(0,-1);
  else if(k==='Enter'){
   if(guess.length!==5){$('.clue').textContent='Fünf Buchstaben · '+clue;return}
   past.push(guess);
   if(day!==null){state.daily[day]={tries:past};save()}
   let won=guess===word;guess='';paint();
   if(won||past.length===6){score(won?(7-past.length)*100:0);finish(won,'Das Lösungswort war '+word+'.');return}
  }else return false;
  paint()
 }
 for(let row of ['QWERTZUIOP','ASDFGHJKL','↵YXCVBNM⌫'])keys(kb,[...row].map(s=>[s==='↵'?'Enter':s==='⌫'?'Backspace':s,s]),enter);
 key(enter);paint()
}
function lights({board,c,score,finish,key,loop,free}){
 const {g}=stage(board,264,396),colors=['','#ffd86a','#b095ff','#66dbe6','#fd80ae','#8de9af'];
 const shapes=[[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0]]];
 let rows=Array.from({length:12},()=>Array(8).fill(0)),x,y,shape,id,cleared=0,clock=0,bag=[];
 function spawn(){
  if(!bag.length)bag=shuffle([0,0,1,1,2,2,3,4]);
  id=bag.pop();shape=shapes[id];x=3;y=0;clock=0;
  if(!fits(x,y))finish(free&&cleared>=c.goal,'Das Lichtpult ist voll.')
 }
 function fits(x,y,s=shape){return s.every(([a,b])=>rows[y+b]?.[x+a]===0)}
 function lock(){
  shape.forEach(([a,b])=>rows[y+b][x+a]=id+1);
  rows=rows.filter(r=>r.includes(0));
  if(rows.length<12)tone(720,.25);
  cleared+=12-rows.length;
  while(rows.length<12)rows.unshift(Array(8).fill(0));
  score(cleared,free?cleared+' Reihen':null);
  if(!free&&cleared>=c.goal)return finish(true);
  spawn()
 }
 function command(k){
  if(k==='ArrowUp'){
   let max=Math.max(...shape.map(p=>p[1])),r=shape.map(([a,b])=>[max-b,a]);
   for(let dx of [0,-1,1,-2,2])if(fits(x+dx,y,r)){x+=dx;shape=r;break}
  }else if(k==='ArrowDown'){if(fits(x,y+1))y++;else lock()}
  else if(k===' '){while(fits(x,y+1))y++;lock()}
  else if(k==='ArrowLeft'||k==='ArrowRight'){let d=k==='ArrowLeft'?-1:1;if(fits(x+d,y))x+=d}
  else return false
 }
 function cell(x,y,n){
  g.fillStyle=colors[n]||'#ffffff09';g.beginPath();g.roundRect(x*33+1,y*33+1,31,31,6);g.fill();
  if(n){g.fillStyle='#fffa';g.fillRect(x*33+6,y*33+5,21,3)}
 }
 key(command);keys(board,[arrows[0],['ArrowUp','↻'],arrows[3],arrows[2],[' ','⤓']],command);spawn();
 loop(dt=>{
  clock+=dt;if(clock>Math.max(.25,.82-cleared*.045)){clock=0;command('ArrowDown')}
  g.clearRect(0,0,264,396);rows.forEach((row,j)=>row.forEach((v,i)=>cell(i,j,v)));
  let end=y;while(fits(x,end+1))end++;
  g.globalAlpha=.27;shape.forEach(([a,b])=>cell(x+a,end+b,id+1));g.globalAlpha=1;
  shape.forEach(([a,b])=>cell(x+a,y+b,id+1))
 })
}
function sprint({board,c,key,score,loop,finish,free}){
 let {g,cv}=stage(board,500,310),y=0,v=0,jumps=0,x=510,n=0,run=false,cleared=false;
 cv.style.background='linear-gradient(#13093133,#120720bd),url(assets/'+c.pic+'.webp) center / cover';
 let hat=new Image();hat.src='assets/hat.svg';
 function jump(){run=true;if(jumps<2){jumps++;v=490;tone(400+jumps*90)}}
 cv.onpointerdown=jump;key((k,e)=>{if(![' ','ArrowUp'].includes(k))return false;if(!e.repeat)jump()});
 keys(board,[[' ','Springen']],jump);
 loop(dt=>{
  if(run){
   v-=1310*dt;y+=v*dt;if(y<=0){y=v=jumps=0}
   x-=Math.min(435,235+n*13)*dt;
   if(x<112&&x>51&&y<42)return finish(free&&n>=c.goal,'Der Koffer war schneller. Mit einem zweiten Sprung bleibst du länger oben.');
   if(x<=51&&!cleared){cleared=true;n++;score(n,free?n+' Koffer':null);if(n>=c.goal&&!free)return finish(true)}
   if(x<-45){x=510+Math.random()*110;cleared=false}
  }
  g.clearRect(0,0,500,310);g.fillStyle='#19112edd';g.fillRect(0,260,500,50);
  g.fillStyle='#ffdd83';g.fillRect(0,258,500,3);
  if(hat.naturalWidth)g.drawImage(hat,64,211-y,60,52);
  g.fillStyle='#ff9751';g.fillRect(x,220,38,38);g.lineWidth=4;g.strokeStyle='#ffed94';g.strokeRect(x+12,212,14,9);g.strokeRect(x+8,221,22,34);
  g.fillStyle='white';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText(run?'ZECAPI AIR   ✦   G6':'Tippe zum Abheben',250,292)
 })
}
function guessing({board,c,finish,score,duo,loop,free}){
 const sketch=c.game===8,library=[
 ['Zylinder','M35 145 Q160 187 285 145 Q166 210 35 145 M95 156 L79 46 Q160 22 241 46 L225 156 M93 128 Q160 145 229 128 M79 46 Q160 70 241 46'],
 ['Stern','M160 19 L185 79 L251 79 L200 119 L218 181 L160 146 L102 181 L120 119 L69 79 L135 79 Z'],
 ['Platte','M160 22 A78 78 0 1 1 159 22 M160 66 A34 34 0 1 1 159 66 M160 95 A5 5 0 1 1 159 95 M96 100 Q96 60 136 43 M224 100 Q224 140 184 157'],
 ['Koffer','M55 65 H260 V168 H55 Z M125 65 V40 H190 V65 M91 65 V168 M224 65 V168 M142 101 L163 91 L174 115 L153 125 Z'],
 ['Note','M142 152 Q130 112 90 142 Q66 176 115 173 Q143 170 142 152 V48 L229 25 V125 Q215 91 180 119 Q158 154 203 147 Q228 145 229 125 M142 70 L229 47'],
 ['Uhr','M160 20 A80 80 0 1 1 159 20 M160 38 V100 L200 123 M95 100 H102 M160 165 V158 M225 100 H218'],
 ['Brille','M107 74 A42 42 0 1 1 106 74 M211 74 A42 42 0 1 1 210 74 M149 110 Q160 99 169 110 M66 109 L43 55 M252 109 L275 55'],
 ['Mikrofon','M180 31 Q234 3 247 53 Q255 91 210 104 L141 178 L116 153 L165 87 Q150 52 180 31 M165 87 L210 104 M128 166 Q80 144 77 179'],
 ['Orange','M160 54 C65 20 57 170 157 177 C252 185 260 27 160 54 L155 22 M157 43 Q200 3 218 32 Q192 56 157 43 M106 105 L109 107 M116 91 L117 92']
 ];
 const deck=sketch?library:cities.filter(p=>[0,1,2,3,5,8,9,11,13,15,16,19,20,23,25,26].includes(p.id)).map(p=>[p.name,p.pic]);
 let n=0,errors=0,queue=shuffle(deck),slow=null;
 function round(){
  if(!queue.length)queue=shuffle(deck);
  const item=queue.pop();let answered=false;slow=null;
  board.innerHTML='<b id="question">'+(sketch?'Was zeichnet die Crew?':'Wo ist Zecapi?')+'</b>';
  const list=shuffle([item,...shuffle(deck.filter(v=>v!==item)).slice(0,2)]);
  function guess(v){
   if(answered)return;answered=true;slow=null;
   const good=v===item;good?n++:errors++;tone(good?700:154,.18);
   score(n,n+' richtig · '+errors+' / 3 Fehler');
   if(errors===3||n===(free?deck.length:c.goal))return finish(errors<3,'Die letzte Lösung war „'+item[0]+'“.');
   $('#question').textContent=(good?'Richtig! ':'Gesucht war ')+item[0];
   $('.answers').innerHTML=action('Weiter','more','gold');$('#more').onclick=round
  }
  function answers(){
   const row=document.createElement('div');row.className='answers';
   for(let v of list){
    let b=document.createElement('button');b.textContent=v[0];b.onclick=()=>guess(v);row.append(b)
   }
   board.append(row)
  }
  if(!sketch){board.insertAdjacentHTML('beforeend','<img class="quiz" alt="Filmbild zum Erraten" src="assets/'+item[1]+'.webp">');answers();return}
  if(!duo){
   board.insertAdjacentHTML('beforeend','<svg class="sketch" viewBox="0 0 320 200"><path d="'+item[1]+'"/></svg>');
   let path=$('.sketch path'),len=path.getTotalLength(),time=0;path.style.strokeDasharray=len;path.style.strokeDashoffset=len;
   slow=dt=>{time+=dt;path.style.strokeDashoffset=Math.max(0,len*(1-time/4))};answers()
  }else{
   $('#question').textContent='Nur die zeichnende Person schaut hin.';
   board.insertAdjacentHTML('beforeend',action('Geheimwort zeigen','secret','minor'));
   $('#secret').onclick=()=>{
    $('#secret').remove();$('#question').textContent='Zeichne „'+item[0]+'“';
    let {cv,g,point}=stage(board,320,200),drawing=false;
    g.lineWidth=4;g.lineCap='round';g.strokeStyle='#ffda76';
    cv.onpointerdown=e=>{drawing=true;cv.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...point(e))};
    cv.onpointermove=e=>{if(drawing){g.lineTo(...point(e));g.stroke()}};
    cv.onlostpointercapture=()=>drawing=false;
    board.insertAdjacentHTML('beforeend',action('Löschen','erase','minor')+action('Zum Raten übergeben','hand'));
    $('#erase').onclick=()=>g.clearRect(0,0,320,200);
    $('#hand').onclick=()=>{
     $('#erase').remove();$('#hand').remove();cv.style.pointerEvents='none';
     $('#question').textContent='Was wurde gezeichnet?';answers()
    }
   }
  }
 }
 round();if(sketch&&!duo)loop(dt=>slow?.(dt))
}
function lab({board,c,score,finish,free}){
 const recipes=[
  ['Feuer','Luft','Funken'],['Wasser','Luft','Welle'],['Licht','Wasser','Regenbogen'],['Funken','Licht','Feuerwerk'],['Welle','Luft','Klang'],['Klang','Licht','Disco'],['Disco','Feuerwerk','Weltshow']
 ];
 const found=['Feuer','Luft','Wasser','Licht'],symbols=['♨','≋','◉','☀','✦','≈','◒','✺','♫','◎','♛'];
 let a=null,hints=0;
 board.innerHTML='<div id="mix">Wähle zwei Zutaten</div><div class="lab"></div>'+action('Tipp holen','ask','minor');
 function paint(){
  const lab=$('.lab');lab.innerHTML='';
  for(let name of found){
   let b=document.createElement('button');b.className=name===a?'chosen':'';
   b.innerHTML='<strong>'+symbols[['Feuer','Luft','Wasser','Licht',...recipes.map(r=>r[2])].indexOf(name)]+'</strong>'+name;
   b.onclick=()=>{
    if(a===null){a=name;$('#mix').textContent=a+' + …'}
    else{
     let r=recipes.find(([x,y])=>x===a&&y===name||y===a&&x===name);
     if(!r)$('#mix').textContent=a+' + '+name+' · kein Effekt';
     else{
      $('#mix').textContent=a+' + '+name+' = '+r[2];
      if(!found.includes(r[2])){found.push(r[2]);tone(820)}
      const n=found.length-4;score(n,n+' / '+(free?7:c.goal)+' Effekte');
      if(n>=(free?7:c.goal))return finish(true,'Zuletzt entdeckt · '+r[2]+' · '+hints+' Tipps')
     }
     a=null
    }
    paint()
   };
   lab.append(b)
  }
 }
 $('#ask').onclick=()=>{
  const [x,y]=recipes.find(([x,y,z])=>found.includes(x)&&found.includes(y)&&!found.includes(z));a=null;hints++;
  $('#mix').textContent='Probier mal '+x+' + '+y;paint()
 };paint()
}
const engines=[vinyl,arena,arena,stadium,codeGame,lights,sprint,guessing,guessing,lab];
