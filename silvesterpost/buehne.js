'use strict';
// The camera is a separate, clipped video element. Neither renderer ever receives its pixels.
function createStage(){
  const $ = id => document.getElementById(id);
  const stage = $('stage'), scene = $('scene'), mask = $('mask'), mirror = $('mirror');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const actions = {dj:'Dreh die Welt', stadion:'Zieh den Hut', air:'Starte die G6'};
  const instructions = {
    dj:'Streiche über die Weltkugel oder tippe sie an.',
    stadion:'Tippe auf den goldenen Zylinder und lass das Stadion leuchten.',
    air:'Tippe auf den Plattenkoffer und schick deinen Gruß auf die Reise.'
  };
  let motif, stream, generation=0, pending=false, render, turn, clearEffect, portraitDrag;
  const models = {};
  const sliders = [$('zoom'),$('x'),$('y')];
  function position(){
    const [zoom,x,y] = sliders.map(input => Number(input.value));
    mirror.style.setProperty('--zoom',zoom);
    mirror.style.setProperty('--x',x*(zoom-1)/2+'%');
    mirror.style.setProperty('--y',y*(zoom-1)/2+'%');
  }
  sliders.forEach(input => input.oninput = position);
  $('reset').onclick = () => {
    sliders.forEach(input => input.value=input.defaultValue);
    position();
  };
  function closeup(on){
    stage.classList.toggle('closeup',on);
    $('closeup').setAttribute('aria-pressed',String(on));
    $('closeup').textContent=on ? 'Ganze Bühne' : 'Nahansicht';
    level();
  }
  $('closeup').onclick = () => closeup(!stage.classList.contains('closeup'));
  mask.onpointerdown = e => {
    mask.setPointerCapture(e.pointerId);
    portraitDrag = {id:e.pointerId,x:e.clientX,y:e.clientY,h:+$('x').value,v:+$('y').value};
  };
  mask.onpointermove = e => {
    if (!portraitDrag || portraitDrag.id !== e.pointerId) return;
    const z = Math.max(.01,Number($('zoom').value)-1);
    $('x').value = portraitDrag.h + (e.clientX-portraitDrag.x)*200/(mask.clientWidth*z);
    $('y').value = portraitDrag.v + (e.clientY-portraitDrag.y)*200/(mask.clientHeight*z);
    position();
  };
  mask.onlostpointercapture = () => portraitDrag=null;

  function stop(reason=''){
    generation++;
    pending=false;
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream=null;
    mirror.pause();
    mirror.srcObject=null;
    portraitDrag=null;
    mask.hidden=$('adjust').hidden=true;
    closeup(false);
    $('camera').classList.remove('on');
    $('camera').textContent='Mit Kamera auftreten';
    $('hint').textContent=reason || instructions[motif];
  }
  async function start(){
    if (!navigator.mediaDevices?.getUserMedia || !window.isSecureContext){
      stop('Hier ist kein Kamerazugriff möglich. Öffne die Karte über HTTPS oder feiere ohne Kamera weiter.');
      return;
    }
    const token=++generation;
    pending=true;
    $('camera').textContent='Abbrechen';
    $('hint').textContent='Bitte gib die Kamera im Browser frei. Du kannst jederzeit ohne Kamera weitermachen.';
    try {
      const feed=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:1280},height:{ideal:720}},audio:false});
      if (token !== generation || document.hidden){
        feed.getTracks().forEach(t => t.stop());
        return;
      }
      stream=feed;
      feed.getVideoTracks()[0].onended=() => {
        if (token === generation) stop('Die Kamera ist aus. Du kannst ohne Kamera weiterspielen.');
      };
      mirror.srcObject=feed;
      mirror.muted=true;
      mask.hidden=false;
      await mirror.play();
      if (token !== generation) return;
      pending=false;
      $('camera').textContent='Kamera aus';
      $('camera').classList.add('on');
      $('adjust').hidden=false;
      if (motif==='air' || (motif==='stadion' && stage.clientWidth<620)) closeup(true);
      $('hint').textContent='Ziehe dein Gesicht unter die Krempe oder nutze die Regler. Nur du siehst das Livebild.';
    } catch (e) {
      if (token !== generation) return;
      stop((e.name==='NotAllowedError' ? 'Die Kamera wurde nicht freigegeben.' : 'Die Kamera ist gerade nicht verfügbar.')+' Du kannst ohne Kamera weiterfeiern.');
    }
  }
  $('camera').onclick = () => stream || pending ? stop() : start();
  function suspend(){
    if (pending || stream) stop('Die Kamera wurde ausgeschaltet. Du kannst sie wieder einschalten.');
  }
  document.addEventListener('visibilitychange',() => {if (document.hidden) suspend();});
  window.addEventListener('pagehide',suspend);

  function rest(){
    clearTimeout(clearEffect);
    cancelAnimationFrame(turn);
    stage.classList.remove('celebrate');
    stage.querySelector('.sparkles').replaceChildren();
    render?.(0);
    $('globe').style.removeProperty('--turn');
  }
  function cheer(direction=1){
    rest();
    closeup(false);
    void stage.offsetWidth;
    stage.classList.add('celebrate');
    if (!reduced.matches) {
      for (let i=0;i<55;i++){
        const s=document.createElement('i');
        s.style.left=Math.random()*100+'%';
        s.style.animationDelay=Math.random()*1.25+'s';
        s.style.setProperty('--drift',(Math.random()-.5)*140+'px');
        s.style.background=['#ffeabe','#ffba43','#d59aff','#f8c679'][i%4];
        stage.querySelector('.sparkles').append(s);
      }
      const started=performance.now();
      function animate(now){
        const t=Math.min(1,(now-started)/1850);
        if (motif==='dj') spin(direction*2*Math.PI*(1-(1-t)**3));
        if (t<1) turn=requestAnimationFrame(animate);
      }
      if (motif==='dj') turn=requestAnimationFrame(animate);
    }
    clearEffect=setTimeout(rest,4800);
  }
  $('effect').onclick=() => cheer();
  function spin(angle){
    if ($('globe').childElementCount) render?.(angle);
    else $('globe').style.setProperty('--turn',angle+'rad');
  }
  let firstX = null;
  $('spot').onpointerdown = e => { firstX=e.clientX; $('spot').setPointerCapture(e.pointerId); };
  $('spot').onpointermove = e => {
    if (motif==='dj' && firstX!==null && !reduced.matches) spin((e.clientX-firstX)/65);
  };
  $('spot').onpointercancel = () => { firstX=null; spin(0); };
  $('spot').onclick = e => { cheer(firstX!==null && e.clientX<firstX ? -1:1); firstX=null; };
  function level(){
    scene.style.removeProperty('--ry');
    scene.style.removeProperty('--rx');
  }
  stage.onpointermove = e => {
    if (e.pointerType!=='mouse' || reduced.matches || portraitDrag || stream) return;
    const r=stage.getBoundingClientRect();
    scene.style.setProperty('--ry', ((e.clientX-r.left)/r.width-.5)*9+'deg');
    scene.style.setProperty('--rx', (.5-(e.clientY-r.top)/r.height)*7+'deg');
  };
  stage.onpointerleave=level;
  return {
    open(id,name,live){
      motif=id;
      firstX=null;
      stage.className=id;
      closeup(false);
      $('backdrop').src='media/'+id+'.webp';
      stage.style.setProperty('--art','url("media/'+id+'.webp")');
      $('backdrop').alt={dj:'Zecapis Mischpult mit der Erde als Platte',air:'Die G6 mit dem Plattenkoffer',stadion:'Goldener Zylinder und weißes Tourshirt im Stadion'}[id];
      $('effect').textContent=actions[id];
      $('badge').textContent = id==='dj' ? 'DJ ' + (name || 'Zecapi') : name || 'Rappy New Year';
      $('spot').setAttribute('aria-label',actions[id]);
      $('applause').textContent=({dj:'Die Welt dreht sich um dich',stadion:'Dieser Applaus gehört dir',air:'Guten Flug ins neue Jahr'})[id]+(name?', '+name:'')+'!';
      $('reset').click();
      $('hint').textContent=instructions[id];
      if (live) start();
      if (id!=='air' && !(id in models)){
        try { models[id]=model(id==='dj' ? $('globe') : $('hat'),id==='dj'); }
        catch { models[id]=null; } // Film still and SVG stay visible without WebGL.
      }
      render=models[id];
      render?.(0);
    },
    close(){ stop();rest();level(); }
  };
}

// A surface of revolution for the satin hat and a textured sphere for the turntable.
function model(container, globe){
  const canvas=document.createElement('canvas');
  canvas.width=640;canvas.height=globe ? 640 : 542;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  if (!gl) return null;
  const program=gl.createProgram();
  function shader(kind,source){
    const sh=gl.createShader(kind);
    gl.shaderSource(sh,source);
    gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program,sh);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec2 point;
    uniform float spin;
    varying mediump vec2 uv;
    varying mediump vec3 pos;
    void main(){
      uv=point;
      float a=point.x*6.2831853+spin;
      float t=point.y;
      ${globe ? `
        float b=(t-.5)*3.14159265;
        pos=vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a));
        gl_Position=vec4(pos.xy,-.5*pos.z,1.);
      ` : `
        float r=.63+.062*t+.025*cos(6.28*t);
        float h=-.62+1.47*t;
        if(t<0.) {r=.97+.31*t; h=-.65+.08*t+.10*sin(a)*sin(a);}
        if(t>1.) {r=.717*(2.-t); h=.85;}
        pos=vec3(r*sin(a),h,r*cos(a));
        gl_Position=vec4(pos.x,pos.y-.135*pos.z,-pos.z*.6-pos.y*.04,1.);
      `}
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying mediump vec2 uv;
    varying mediump vec3 pos;
    uniform sampler2D earth;
    void main(){
      ${globe ? `
        vec3 col=texture2D(earth,vec2(uv.x,1.-uv.y)).rgb;
        float diffuse=.57+.48*max(dot(pos,normalize(vec3(-.6,.7,.5))),0.);
        float rim=pow(1.-clamp(pos.z,0.,1.),2.);
        gl_FragColor=vec4(col*diffuse+vec3(.23,.58,1.)*rim+.035,1.);
      ` : `
        float x=pos.x;
        float t=uv.y;
        float glint=pow(.5+.5*cos(x*10.+3.7),5.)*.46+pow(.5+.5*cos(x*17.+1.9),9.)*.16;
        float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(.17,1.73)))*213.123)*.07;
        float lum=.55+glint+grain-.28*x+.09*sin(t*92.)*step(t,.055);
        vec3 col=mix(vec3(.33,.10,.01),vec3(1.,.64,.15),lum);
        col+=vec3(.28,.39,.55)*glint;
        if(t>.03 && t<.24) col=vec3(.35,.03,.50)*lum+vec3(.26,.06,.24)*glint;
        if(t>1.) col=vec3(.86,.47,.12)+.26*glint;
        if(t<0.) col*=.83+.24*cos(t*18.);
        gl_FragColor=vec4(col,1.);
      `}
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const rows=globe ? Array.from({length:65},(_,i)=>i/64) : [-1,-.28,-.14,-.07,0,...Array.from({length:33},(_,i)=>i/32),1.01,2];
  const vertices=[];
  for(let i=1;i<rows.length;i++){
    for(let j=0;j<128;j++){
      const a=j/128,b=(j+1)/128,c=rows[i-1],d=rows[i];
      vertices.push(a,c,b,c,b,d,a,c,b,d,a,d);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'point');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  gl.enable(gl.DEPTH_TEST);
  const spin=gl.getUniformLocation(program,'spin');
  let ready=!globe;
  function draw(angle){
    if (!ready) return;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(spin,angle+(globe ? 2.92 : 0));
    gl.drawArrays(gl.TRIANGLES,0,vertices.length/2);
  }
  if(globe){
    const image=new Image();
    image.onload=() => {
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for (const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      ready=true;
      draw(0);
      container.append(canvas);
    };
    const source=document.createElement('script');
    source.src='../silvester-games/assets/earth.js';
    source.onload=()=>{ image.src=earthURL; };
    document.head.append(source);
  } else {
    draw(0);
    container.append(canvas);
  }
  canvas.addEventListener('webglcontextlost',()=>canvas.remove());
  return draw;
}
