'use strict';
// Local behaviour tests only. Never asks a browser or physical camera for permission.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const markup=read('index.html');
const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
const sections=[...markup.matchAll(/<section [^>]*id="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const file of ['post.js','buehne.js']){
  const code=read(file);
  assert.doesNotMatch(code,/localStorage|sessionStorage|indexedDB|MediaRecorder|toDataURL|fetch\(|sendBeacon|XMLHttpRequest|\.innerHTML/);
  for(const [,id] of code.matchAll(/\$\('([^']+)'\)/g)) assert.ok(ids.includes(id),id);
}
for (const [,file] of markup.matchAll(/(?:src|href)="([^"#?]+)/g)){
  if (!file.includes('://')) assert.ok(fs.existsSync(path.resolve(__dirname,file)),file);
}
const premiere=Date.parse('2026-12-31T23:59:59+01:00');
assert.ok(markup.includes('<button id="camera">Mit Kamera auftreten</button>'));
assert.doesNotMatch(markup,/premiere\.js|data-guard|<html[^>]*hidden/);
assert.match(read('../index.html'), /<section id="silvesterpost" aria-labelledby/);
assert.doesNotMatch(read('../welt/welt.js'), /silvesterpost.*hidden/);
for(const [protocol,offset,hash,allowed] of [
  ['https:',-1,'#vorschau',false],['https:',-59000,'',false],
  ['https:',0,'',true],['file:',-1,'',false],['file:',-1,'#vorschau',true]
]){
  const root={hidden:true}, loc={protocol,hash,replace:target=>loc.target=target};
  vm.runInNewContext(read('../welt/premiere.js'),{location:loc,document:{documentElement:root,currentScript:{hasAttribute:a=>a==='data-guard'}},Date:{parse:Date.parse,now:()=>premiere+offset}});
  assert.equal(!root.hidden,allowed);
  if (!allowed) assert.equal(loc.target,'../index.html#silvester');
}
function element(){
  const classes=new Set();
  return {value:'',textContent:'',hidden:true,style:{setProperty(){},removeProperty(){}},
    classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
    setAttribute(k,v){this[k]=v;},getAttribute(k){return this[k];},getContext(type){return type==='2d'?{fillRect(){}}:null;},
    dataset:{},pause(){},play:async()=>{},click(){return this.onclick({});},focus(){},select(){},setCustomValidity(v){this.error=v;},replaceChildren(){},
    querySelector(){return element();}
  };
}
function page(href='https://example.test/zecapi-web/silvesterpost/'){
  const el=Object.fromEntries(ids.map(id=>[id,{...element(),id}]));
  const events={}, calls=[], sharing=[];
  const location=new URL(href);
  el.form.elements={motiv:{value:'0'}};
  el.form.reset=()=>{};
  el.form.reportValidity=()=>!el.wish.error;
  const footer=element();
  const listen=(k,f)=>(events[k]??=[]).push(f);
  const doc={hidden:false,getElementById:id=>el[id],querySelector:()=>footer,querySelectorAll:()=>sections.map(id=>el[id]),addEventListener:listen,createElement:()=>element()};
  const sandbox={document:doc,navigator:{share:async v=>sharing.push(v),mediaDevices:{getUserMedia:arg=>new Promise((resolve,reject)=>calls.push({arg,resolve,reject}))}},
    TextEncoder,TextDecoder,URL,btoa,atob,console,location,isSecureContext:true,matchMedia:()=>({matches:true}),
    setTimeout(){},clearTimeout(){},cancelAnimationFrame(){},scrollTo(){},addEventListener:listen};
  sandbox.window=sandbox;
  const ctx=vm.createContext(sandbox);
  for(const js of ['../xmas-greetings/assets/lib/qr.js','../xmas-greetings/assets/lib/kartenlink.js','buehne.js','post.js']) vm.runInContext(read(js),ctx,{filename:js});
  const visible=id=>assert.deepEqual(sections.filter(k=>!el[k].hidden),[id]);
  return {el,calls,sharing,visible,ctx,fire:k=>events[k].forEach(f=>f({})),submit:()=>el.form.onsubmit({preventDefault(){}})};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function camera(){
  const track={stopped:false,stop(){this.stopped=true;}};
  return {track,getTracks:()=>[track],getVideoTracks:()=>[track]};
}
async function test(){
  for (let n=0;n<3;n++){
    const sender=page();
    const s=sender.el;
    sender.visible('editor');
    s.form.elements.motiv.value=String(n);
    s.form.onchange({target:{name:'motiv'}});
    s.to.value='Mia 🎉'; s.from.value='Léo';
    s.wish.value='Ein Gruß\n<em>für dich!</em> 🥳';
    s.form.oninput();
    s.preview.click(); sender.visible('movie'); s.intro.onended(); sender.visible('letter');
    s.exit.click();sender.visible('editor');
    sender.submit(); sender.visible('sharing');
    s.qrButton.click();assert.ok(s.qr.width>0);
    await s.native.click();assert.equal(sender.sharing[0].url,s.url.value);
    assert.equal(sender.calls.length,0);
    const recipient=page(s.url.value);
    const {el:r,calls,visible,ctx,fire}=recipient;
    visible('cover');r.open.click();visible('movie');r.intro.onended();visible('letter');
    assert.equal(r.message.textContent,s.wish.value);
    assert.equal(r.address.textContent,'Für Mia 🎉');
    r.offline.click();visible('show');assert.equal(r.stage.className,['dj','stadion','air'][n]);
    r.closeup.click();r.effect.click();assert.ok(r.stage.classList.contains('celebrate'));
    r.return.click();visible('letter');assert.equal(calls.length,0);
    r.live.click();assert.equal(calls.length,1);assert.equal(calls[0].arg.audio,false);
    calls[0].reject({name:'NotAllowedError'});await flush();
    assert.match(r.hint.textContent,/nicht freigegeben/);visible('show');assert.equal(r.mask.hidden,true);
    const late=camera();
    r.camera.click();r.return.click();calls[1].resolve(late);await flush();
    assert.ok(late.track.stopped);assert.equal(r.mirror.srcObject,null);
    for(const exit of ['stop','visibilitychange','pagehide','return','ended']){
      const feed=camera();
      if(r.show.hidden) r.live.click();else r.camera.click();
      calls.at(-1).resolve(feed);await flush();
      assert.equal(r.mirror.srcObject,feed);assert.equal(r.mask.hidden,false);assert.equal(r.adjust.hidden,false);
      if(exit==='stop') r.camera.click();
      else if(exit==='ended') feed.track.onended();
      else if(exit==='return') r.return.click();
      else {ctx.document.hidden=true;fire(exit);ctx.document.hidden=false;}
      assert.ok(feed.track.stopped);assert.equal(r.mirror.srcObject,null);assert.ok(r.mask.hidden);
    }
    r.return.click();r.replay.click();r.intro.onerror();assert.equal(r.retry.hidden,false);
    r.skip.click();visible('letter');
    page(s.url.value+'x').visible('invalid');
    console.log('OK',r.stage.className,'Vorschau, Link, QR, Empfänger, Effekt, Ablehnung, späte Freigabe und 5 Kamera-Stopps');
  }
  const p=page('file:///test/index.html');
  p.submit();assert.ok(p.el.native.hidden && p.el.qrButton.hidden && !p.el.local.hidden);
  page(p.el.url.value).visible('cover');
  const q=page();q.el.wish.value=' '; q.submit();q.visible('editor');
  q.el.wish.value='界'.repeat(280);q.el.from.value=q.el.to.value='Ö'.repeat(40);q.el.form.oninput();
  q.submit();q.visible('sharing');q.el.qrButton.click();assert.ok(q.el.qr.width>0);
  page(q.el.url.value).visible('cover');
  console.log('OK Zeitgrenzen, lokale Vorschau, langer Unicode-Gruß, ungültige Karten');
}
test().catch(error=>{console.error(error);process.exitCode=1;});
