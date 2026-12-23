/*
 * Zecapis Porträt. Geschlossene Querschnitte in Bildkoordinaten der C01-Textur.
 * Mantel, Schädel, Hut und Krempe sind eigene Volumenkörper. Die Projektion
 * und die Bewegung sind für eine Frontansicht mit wenig Kamerafahrt ausgelegt.
 */
(() => {
  'use strict';
  const size = 1254, tau = 2 * Math.PI;
  const bell = (x, y, w, h) => Math.exp(-((x/w)**2 + (y/h)**2));
  function relief(x, y, front) {
    const X = x - 627, a = Math.abs(X);
    return front * (
        52 * bell(X,y-450,32,70) + 52 * bell(X,y-479,43,27) // Nasenrücken und Spitze
      + 17 * bell(a-35,y-479,18,16)
      - 23 * bell(a-69,y-405,54,30) + 14 * bell(a-73,y-367,65,21)
      + 16 * bell(a-114,y-461,48,57) + 15 * bell(X,y-539,87,36)
      + 21 * bell(a-52,y-521,53,22) + 17 * bell(X,y-630,82,59)
      + 24 * bell(a-200,y-457,55,98)
    );
  }
  // Zeilen: Höhe, linker und rechter Rand, rückwärtiger und vorderer Scheitel.
  function bust() {
    const vertices=[], indices=[];
    function solid(rows, slices, step, detail) {
      const first=vertices.length/6;
      let count=0;
      const ring=(y,l,r,back,front)=>{
        for(let i=0;i<slices;i++) {
          const t=i*tau/slices, c=Math.cos(t);
          const x=(l+r+(r-l)*Math.sin(t))/2;
          let z=(back+front+(front-back)*c)/2, yy=y;
          if(detail==='face') z+=relief(x,y,Math.max(c,0));
          if(detail==='coat') z+=Math.max(0,c)*(32*bell(x-632,y-848,103,140)
            +40*bell(Math.abs(x-634)-251,y-790,100,122)
            +20*bell(Math.abs(x-631)-470,y-1030,100,185));
          if(detail==='brim') yy+=-0.056*(x-615)+25*(1-c*c);
          if(detail==='crown') yy+=-.037*(x-610);
          vertices.push(x,yy,z,x/size,yy/size,c);
        }
        if(count) for(let j=0;j<slices;j++) {
          const a=first+(count-1)*slices+j,b=first+(count-1)*slices+(j+1)%slices;
          indices.push(a,b,a+slices,b,b+slices,a+slices);
        }
        count++;
      };
      for(let k=1;k<rows.length;k++){
        const a=rows[k-1],b=rows[k],n=Math.ceil((b[0]-a[0])/step);
        for(let i=0;i<n;i++)ring(...a.map((v,j)=>v+(b[j]-v)*i/n));
      }
      ring(...rows.at(-1));
      const last=first+(count-1)*slices;
      for(let j=1;j<slices-1;j++)indices.push(first,first+j+1,first+j,last,last+j,last+j+1);
    }
    solid([
      [548,510,737,-132,75],[580,437,798,-157,105],[625,403,847,-169,135],
      [680,343,926,-183,146],[718,297,984,-197,162],[738,283,999,-207,172],
      [804,150,1117,-231,191],[836,119,1137,-243,197],[1020,56,1201,-252,206],
      [1260,-13,1266,-254,207]
    ],112,10,'coat');
    solid([
      [241,461,784,-176,173],[311,380,859,-211,219],[368,359,875,-220,231],
      [420,356,883,-221,237],[471,375,871,-212,241],[516,391,856,-196,240],
      [553,410,838,-178,241],[594,442,800,-132,242],[625,469,786,-81,245],
      [670,516,754,46,242],[704,573,709,135,228],[724,624,679,169,201],
      [731,642,659,182,193]
    ],192,3,'face');
    solid([
      [-9,575,661,-70,67],[1,493,746,-133,143],[18,443,785,-175,188],
      [42,413,811,-194,215],[69,396,815,-199,229],[110,400,811,-196,226],
      [184,416,805,-187,211],[245,424,808,-184,217],[275,425,809,-184,223],
      [303,423,812,-188,223]
    ],128,7,'crown');
    solid([[240,452,787,-115,201],[253,367,861,-176,245],
      [273,343,888,-218,277],[298,338,895,-235,293],[320,341,889,-224,292],
      [342,361,862,-210,259],[357,377,846,-185,224]
    ],144,4,'brim');
    // Flächengewichtete Normalen für die beweglichen Reflexe auf Samt und Seide.
    const normals=new Float32Array(vertices.length/2);
    for(let i=0;i<indices.length;i+=3){
      const a=indices[i]*6,b=indices[i+1]*6,c=indices[i+2]*6;
      const ux=vertices[b]-vertices[a],uy=vertices[b+1]-vertices[a+1],uz=vertices[b+2]-vertices[a+2];
      const vx=vertices[c]-vertices[a],vy=vertices[c+1]-vertices[a+1],vz=vertices[c+2]-vertices[a+2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      for(let j=i;j<i+3;j++){
        const k=indices[j]*3;
        normals[k]+=nx;normals[k+1]+=ny;normals[k+2]+=nz;
      }
    }
    return [new Float32Array(vertices),new Uint16Array(indices),normals];
  }
  const vert=`
    attribute vec3 position;
    attribute vec3 projection;
    attribute vec3 normal;
    uniform vec3 pose;
    uniform float lift;
    uniform float jaw;
    varying highp vec3 v;
    varying mediump float shade;
    varying mediump vec3 reflection;
    void main() {
      v=projection;
      vec3 p=position;
      float w=1.0-smoothstep(568.,810.,p.y);
      vec2 m=vec2((p.x-630.)/72., (p.y-548.+(p.x-630.)*.065));
      float lips=exp(-m.x*m.x*m.x*m.x)*smoothstep(530.,544.,m.y+548.);
      float lower=exp(-pow(abs((m.y-20.)/96.),2.));
      float mouth=lips*lower*smoothstep(50.,215.,p.z);
      p.y+=jaw*mouth*(6.+10.*smoothstep(-2.,12.,m.y));
      p.z-=jaw*mouth*6.;
      p.y+=lift*(1.-smoothstep(720.,1270.,p.y));
      p-=vec3(626.,555.,56.);
      float angle=pose.x*(.10+.90*w);
      float tilt=pose.y*w;
      float roll=pose.z*w;
      p.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*p.xz;
      p.yz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p.yz;
      p.xy=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*p.xy;
      vec3 n=normalize(normal+vec3(0.,0.,.00001));
      n.xz=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*n.xz;
      n.yz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*n.yz;
      float gold=pow(max(0.,dot(n,normalize(vec3(-.55,-.26,1.)))),27.);
      float ice=pow(max(0.,dot(n,normalize(vec3(.81,-.15,.59)))),18.);
      float cloth=1.-smoothstep(305.,370.,position.y)+smoothstep(685.,815.,position.y);
      reflection=(vec3(1.,.79,.52)*gold+vec3(.39,.64,1.)*ice)*(.009+.048*cloth);
      shade=1.+angle*p.x*.0012+tilt*.23;
      p+=vec3(626.,555.,56.);
      gl_Position=vec4((p.x-627.)/654.,(627.-p.y)/654.,-p.z/1024.,1.);
    }`;
  const frag=`
    precision highp float;
    uniform sampler2D skin;
    uniform vec3 light;
    varying highp vec3 v;
    varying mediump float shade;
    varying mediump vec3 reflection;
    void main(){
      vec4 c=texture2D(skin, v.xy);
      if(v.z < -.08 || c.a < .035 || v.y < 0. || v.x < 0. || v.x > 1.) discard;
      float amount = smoothstep(-.40,.01,v.z);
      vec3 rgb=mix(vec3(.052,.047,.045),c.rgb,amount);
      float rim=1.-smoothstep(0.,.55,abs(v.z));
      rgb=rgb*shade*light+reflection+vec3(.014,.019,.027)*rim;
      gl_FragColor=vec4(rgb*c.a,c.a);
    }`;
  const canvas=document.getElementById('bust'), photo=document.getElementById('portrait');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let talking=false, beat=0, bow=-1e5, x=0, y=0, mode=0;
  window.Portrait={
    sprechen(on){talking=on}, silbe(){beat=performance.now()},
    nicken(){bow=performance.now()}, licht(index){mode=index}
  };
  const host=canvas.parentElement;
  host.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='touch')return;
    const r=host.getBoundingClientRect();
    x=Math.max(-1,Math.min(1,(ev.clientX-r.left)/r.width*2-1));
    y=Math.max(-1,Math.min(1,(ev.clientY-r.top)/r.height*2-1));
  });
  host.addEventListener('pointerleave',()=>{x=y=0});
  function init() {

    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'low-power'});
    if(!gl)return;
    const program=gl.createProgram();
    function attach(type,src){
      const s=gl.createShader(type);
      gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);
    }
    attach(gl.VERTEX_SHADER,vert);attach(gl.FRAGMENT_SHADER,frag);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const [points,faces,normals]=bust();
    function buffer(type,data){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW)}
    buffer(gl.ARRAY_BUFFER,points);buffer(gl.ELEMENT_ARRAY_BUFFER,faces);
    for(const [i,name] of ['position','projection'].entries()){
      const a=gl.getAttribLocation(program,name);
      gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12);gl.enableVertexAttribArray(a);
    }
    buffer(gl.ARRAY_BUFFER,normals);
    const normal=gl.getAttribLocation(program,'normal');
    gl.vertexAttribPointer(normal,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(normal);
    const [pose,lift,jaw,light]=['pose','lift','jaw','light'].map(k=>gl.getUniformLocation(program,k));
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);
    let xx=0, yy=0, last=-1000, mouth=0, resized=true, shown=true, lastMode=-1;
    const resize=new ResizeObserver(()=>resized=true);
    resize.observe(canvas);
    if('IntersectionObserver' in window)new IntersectionObserver(items=>{shown=items[0].isIntersecting}).observe(canvas);
    function draw(ms){
      if(gl.isContextLost())return;
      requestAnimationFrame(draw);
      if(!shown||document.hidden||ms-last<1000/30-1||document.body.classList.contains('movie'))return;
      if(media.matches&&mode===lastMode&&!resized)return;
      if(resized){
        const dim=Math.min(1410,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
        if(dim<2)return;
        canvas.width=canvas.height=dim;
        gl.viewport(0,0,dim,dim);resized=false;
      }
      const dt=Math.min(70,ms-last);last=ms;lastMode=mode;
      const mix=1-Math.exp(-dt/145);
      const t=ms/1000, d=(ms-bow)/1000, nod=d<1.6?Math.sin(d*1.9635)**2:0;
      xx+=(x-xx)*mix; yy+=(y-yy)*mix;
      const cue=(ms-beat)<240 ? 1 : .68;
      const opening=cue*(.5+.30*Math.sin(t*21)+.16*Math.sin(t*34)+.14*Math.sin(t*7.7));
      mouth+=((talking?opening:0)-mouth)*Math.min(1,dt/50);
      if(!media.matches){
        gl.uniform3f(pose,.098*xx+.022*Math.sin(t*1.17),.041*yy+.057*nod+.012*Math.sin(t*1.89),.007*Math.sin(t*.92)-.028*nod);
        gl.uniform1f(lift,-3.3*Math.sin(t*1.91)+nod*5);
        gl.uniform1f(jaw,mouth);
      }else{gl.uniform3f(pose,0,0,0);gl.uniform1f(lift,0);gl.uniform1f(jaw,0)}
      gl.uniform3fv(light,[[1,1,1],[1.055,1,.917],[.942,1.016,1.045]][mode]);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
      if(!canvas.classList.contains('live'))canvas.classList.add('live');
    }
    requestAnimationFrame(draw);
  }
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();canvas.classList.remove('live')});
  canvas.addEventListener('webglcontextrestored',init);
  host.addEventListener('pointerdown',()=>{bow=performance.now()});
  const ready=()=>photo.decode().then(init).catch(err=>console.warn('Porträt als Standbild',err));
  if(location.protocol==='file:'){
    const local=document.createElement('script');
    local.src='assets/bilder/lokal.js';local.onload=ready;document.head.append(local);
  }else ready();
})();
