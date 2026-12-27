/* Francesco im Abendanzug. Die Maße der vier Volumenkörper beziehen sich
   auf die frontale Projektion der 1254 px großen Textur. */
(() => {
  'use strict';
  const size = 1254;
  const bell = (x,y,w,h) => Math.exp(-((x/w)**2+(y/h)**2));

  function face(x,y) {
    const u=x-626, a=Math.abs(u), v=y+.054*u;
    return 51*bell(u,v-448,31,74) + 52*bell(u,v-479,40,26)
      + 15*bell(a-33,v-482,21,17) - 25*bell(a-69,v-404,52,29)
      + 14*bell(a-73,v-365,62,20) + 22*bell(a-109,v-462,48,57)
      + 12*bell(u,v-538,94,38) + 23*bell(a-50,v-520,52,24)
      + 20*bell(u,v-629,88,68) + 26*bell(a-201,v-462,50,100);
  }

  function suit(x,y) {
    const u=x-633, a=Math.abs(u);
    // Gewölbte Revers, Seidenknoten, Türkisnadel, Knöpfe und Einstecktuch.
    const lapel=246-.14*(y-809);
    return 29*bell(a-lapel,y-925,73,230) + 28*bell(u,y-838,86,125)
      + 16*bell(u-5,y-819,18,19) + 19*bell(u-337,y-970,66,50)
      + 11*(bell(u,y-1083,16,16)+bell(u,y-1150,16,16)+bell(u,y-1220,16,16))
      + 21*bell(a-482,y-997,78,198);
  }

  // Geschlossene, elliptische Querschnitte mit individueller Kontur.
  function model() {
    const points=[], triangles=[];
    function solid(rows,count,step,offset,slant=0,curve=0) {
      const first=points.length/6;
      function ring(y,left,right,back,front) {
        const base=points.length/6;
        for(let i=0;i<count;i++) {
          const t=i*Math.PI*2/count, c=Math.cos(t);
          const x=(left+right+(right-left)*Math.sin(t))/2;
          const h=y+slant*(x-615)+curve*(1-c*c);
          const z=(front+back+(front-back)*c)/2+(offset && c>0 ? c*offset(x,h) : 0);
          // An der Hutkante nur Seide abtasten, auch wenn der Kopf sich neigt.
          const u = curve ? 615+(x-615)*.982 : x;
          const v = curve ? Math.max(h,273+slant*(x-615)) : h;
          points.push(x,h,z,u/size,v/size,c);
          if(base!==first) {
            const a=base+i, b=base+(i+1)%count;
            triangles.push(a-count,b-count,a,b-count,b,a);
          }
        }
      }
      for(let j=1;j<rows.length;j++) {
        const a=rows[j-1], b=rows[j], n=Math.ceil((b[0]-a[0])/step);
        for(let i=0;i<n;i++)ring(...a.map((v,k)=>v+(b[k]-v)*i/n));
      }
      ring(...rows.at(-1));
      const last=points.length/6-count;
      for(let i=1;i<count-1;i++) triangles.push(first,first+i+1,first+i,last,last+i,last+i+1);
    }
    // Höhe, linker und rechter Rand, Tiefe hinten und vorn.
    solid([
      [550,481,773,-147,80],[612,463,791,-165,108],[665,429,822,-173,138],
      [698,400,868,-182,151],[755,278,1002,-208,184],[792,172,1115,-225,189],
      [817,122,1138,-232,199],[884,98,1157,-239,201],[980,66,1184,-250,211],
      [1040,54,1196,-252,216],[1120,25,1219,-256,221],[1260,-14,1268,-260,222]
    ],144,6,suit);
    solid([
      [261,457,775,-167,173],[311,386,849,-209,217],[368,348,887,-220,232],
      [420,342,885,-222,237],[476,370,877,-213,240],[519,382,860,-196,240],
      [556,400,845,-178,241],[582,423,812,-140,243],[602,437,798,-124,244],
      [628,477,779,-72,246],[662,503,750,9,245],[697,555,703,108,235],
      [714,600,681,146,224],[732,643,656,177,200]
    ],192,3,face);
    solid([
      [-9,554,687,-76,78],[3,476,750,-136,145],[22,427,795,-175,189],
      [51,392,819,-195,216],[85,391,820,-198,230],[160,408,810,-192,221],
      [233,419,805,-187,215],[239,417,808,-191,220],[313,413,811,-185,224]
    ],128,6,null,-.035);
    solid([
      [251,433,798,-148,200],[255,394,843,-181,235],[261,375,861,-201,266],
      [274,357,874,-223,287],[294,348,882,-240,295],[314,349,881,-234,289],
      [339,359,871,-207,258],[353,370,855,-173,216]
    ],144,4,null,-.053,10);

    // Drei plastische Achtelnoten. Die zweite Attributgruppe kodiert hier
    // den Mittelpunkt und eine negative Kennung statt der Porträtprojektion.
    function note(cx,cy,scale,id) {
      function sweep(steps,section) {
        const sides=24;
        for(let j=0;j<=steps;j++) {
          const base=points.length/6;
          for(let i=0;i<sides;i++) {
            const angle=i*2*Math.PI/sides;
            const [x,y,z]=section(j/steps,Math.sin(angle),Math.cos(angle));
            points.push(cx+x*scale,cy+y*scale,z*scale,cx,cy,-id);
            if(j) {
              const a=base+i,b=base+(i+1)%sides;
              triangles.push(a-sides,b-sides,a,b-sides,b,a);
            }
          }
        }
      }
      sweep(16,(v,s,c)=>{
        const r=Math.sin(v*Math.PI), x=26*r*s;
        return [x,38-16*Math.cos(v*Math.PI)-x*.33,13*r*c];
      });
      sweep(4,(v,s,c)=>{
        const r=(v===0 || v===1) ? .01 : 4;
        return [22+r*s,[-59,-58,-9,30,31][v*4],r*c];
      });
      sweep(20,(v,s,c)=>{
        const width=10*Math.sin(Math.PI*v)**.73;
        const x=22+29*Math.sin(Math.PI*v*.86)**1.85;
        return [x+width*s,-59+66*v,.53*width*c-10*Math.sin(v*Math.PI)];
      });
    }
    note(196,405,1.05,1);
    note(1044,488,.83,2);
    note(289,679,.56,3);

    const normals=new Float32Array(points.length/2);
    for(let i=0;i<triangles.length;i+=3) {
      const a=triangles[i]*6,b=triangles[i+1]*6,c=triangles[i+2]*6;
      const ux=points[b]-points[a],uy=points[b+1]-points[a+1],uz=points[b+2]-points[a+2];
      const vx=points[c]-points[a],vy=points[c+1]-points[a+1],vz=points[c+2]-points[a+2];
      for(let j=i;j<i+3;j++) {
        const k=triangles[j]*3;
        normals[k]+=uy*vz-uz*vy;
        normals[k+1]+=uz*vx-ux*vz;
        normals[k+2]+=ux*vy-uy*vx;
      }
    }
    if(points.length/6>65535) throw Error('Zu viele Punkte für 16-Bit-Indizes');
    return [new Float32Array(points),new Uint16Array(triangles),normals];
  }

  const vertex=`
    attribute vec3 position, projection, normal;
    uniform vec3 pose;
    uniform float lift, time;
    varying highp vec3 uv;
    varying mediump vec3 lighting;
    mat2 turn(float a) { return mat2(cos(a),-sin(a),sin(a),cos(a)); }
    void main() {
      uv=projection;
      if(projection.x > 2.) {
        float key=-projection.z;
        float phase=time*.79+key*2.3;
        float signX=key==2.?-1.:1.;
        mat2 spin=turn(.6*sin(phase)+pose.x*2.);
        mat2 lean=turn(signX*.39+sin(phase*.71)*.14);
        vec3 q=vec3(position.xy-projection.xy,position.z);
        vec3 m=normalize(normal+vec3(0.,0.,.00001));
        q.xz=spin*q.xz; m.xz=spin*m.xz;
        q.xy=lean*q.xy; m.xy=lean*m.xy;
        q.xy+=projection.xy+vec2(cos(phase)*17.+pose.x*97.,sin(phase)*29.+pose.y*105.);
        float shine=pow(max(0.,dot(m,normalize(vec3(-.4,-.7,.65)))),9.);
        float band=smoothstep(.35,.8,cos(10.*m.y-2.1*m.x));
        lighting=mix(vec3(.39,.17,.036),vec3(.99,.74,.28),.53-.39*m.y+.21*band)
                +vec3(.76,.71,.52)*shine+vec3(.33,.31,.16)*pow(1.-abs(m.z),3.);
        gl_Position=vec4((q.x-627.)/627.,(627.-q.y)/627.,-(q.z+430.)/1024.,1.);
        return;
      }
      vec3 p=position-vec3(626.,581.,55.);
      float restDepth=p.z;
      float head=1.-smoothstep(588.,816.,position.y);
      float body=1.-smoothstep(950.,1254.,position.y);
      mat2 yaw=turn(pose.x*(.22*body+.78*head));
      mat2 pitch=turn(pose.y*head);
      mat2 roll=turn(pose.z*head);
      p.xz=yaw*p.xz; p.yz=pitch*p.yz; p.xy=roll*p.xy;
      p.y+=(lift+9.)*body;
      vec3 n=normalize(normal+vec3(0.,0.,.00001));
      n.xz=yaw*n.xz; n.yz=pitch*n.yz; n.xy=roll*n.xy;
      float gold=pow(max(0.,dot(n,normalize(vec3(-.6,-.26,1.)))),25.);
      float teal=pow(max(0.,dot(n,normalize(vec3(.86,-.18,.59)))),18.);
      float cloth=1.-smoothstep(305.,370.,position.y)+smoothstep(685.,815.,position.y);
      lighting=(vec3(1.,.73,.41)*gold+vec3(.29,.83,.88)*teal)*(.008+.059*cloth);
      // Streiflicht an den Silhouetten und wandernder Glanz auf der Seide.
      float rim=pow(1.-clamp(n.z,0.,1.),2.);
      vec3 side=mix(vec3(1.,.57,.14),vec3(.04,.77,.94),smoothstep(-.4,.4,n.x));
      lighting+=side*rim*(.065+.13*cloth);
      float silk=pow(max(0.,dot(n,normalize(vec3(.43+pose.x,-.32,1.)))),40.);
      lighting+=vec3(.095,.092,.084)*silk*cloth;
      // Relativ zur frontalen Aufnahme bleibt die Ruhelage pixelgenau.
      p.xy*=(3100.-restDepth)/(3100.-p.z);
      p+=vec3(626.,581.,55.);
      gl_Position=vec4((p.x-627.)/627.,(627.-p.y)/627.,-p.z/1024.,1.);
    }`;
  const fragment=`
    precision highp float;
    uniform sampler2D portrait;
    varying highp vec3 uv;
    varying mediump vec3 lighting;
    void main() {
      if(uv.x>2.) { gl_FragColor=vec4(lighting,1.); return; }
      vec4 c=texture2D(portrait,uv.xy);
      if(uv.z<-.16 || c.a<.05 || uv.y<0.) discard;
      vec3 color=mix(vec3(.054,.047,.046),c.rgb,smoothstep(-.22,.04,uv.z));
      gl_FragColor=vec4((color+lighting)*c.a,c.a);
    }`;

  function renderer(gl,photo) {
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const [points,faces,normals]=model();
    function buffer(type,data) {
      gl.bindBuffer(type,gl.createBuffer());
      gl.bufferData(type,data,gl.STATIC_DRAW);
    }
    function attribute(name,stride,offset) {
      const index=gl.getAttribLocation(program,name);
      gl.vertexAttribPointer(index,3,gl.FLOAT,false,stride,offset);
      gl.enableVertexAttribArray(index);
    }
    buffer(gl.ARRAY_BUFFER,points);
    attribute('position',24,0);
    attribute('projection',24,12);
    buffer(gl.ARRAY_BUFFER,normals);
    attribute('normal',0,0);
    buffer(gl.ELEMENT_ARRAY_BUFFER,faces);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.frontFace(gl.CW);
    const pose=gl.getUniformLocation(program,'pose'), lift=gl.getUniformLocation(program,'lift');
    const time=gl.getUniformLocation(program,'time');
    return (yaw,pitch,roll,dy,seconds=0)=>{
      gl.uniform1f(time,seconds);
      gl.uniform3f(pose,yaw,pitch,roll);
      gl.uniform1f(lift,dy);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,faces.length,gl.UNSIGNED_SHORT,0);
    };
  }

  const host=document.querySelector('.person');
  const canvas=host.querySelector('canvas'), photo=host.querySelector('img');
  const hero=host.closest('.hero');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
  const dial=hero.querySelector('.dial'), stave=hero.querySelector('.stave');
  const toggle=document.querySelector('#motion');
  let paused=false,elapsed=0;
  const still=()=>paused || motion.matches;
  function setMotion() {
    toggle.hidden=motion.matches;
    toggle.title=paused?'Bewegung fortsetzen':'Bewegung pausieren';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.querySelector('use').setAttribute('href',paused?'#play':'#pause');
    hero.classList.toggle('still',still());
    host.disabled=still() || !render;
    last=-1000;
    schedule();
  }
  toggle.onclick=()=>{paused=!paused;setMotion()};
  motion.addEventListener('change',setMotion);
  let render,frame=0,last=-1000,visible=false,resize=true;
  let x=0,y=0,xx=0,yy=0,bow=-Infinity;
  function schedule() {
    if(!frame && visible && !document.hidden && !document.querySelector('dialog[open]'))
      frame=requestAnimationFrame(draw);
  }
  function draw(ms) {
    frame=0;
    if(!visible || document.hidden || document.querySelector('dialog[open]')) return;
    if(!still() && ms-last<32 && !(resize && render)) return schedule();
    if(resize && render) {
      const dim=Math.min(size,Math.ceil(host.clientWidth*Math.min(devicePixelRatio,2)));
      if(!dim)return;
      canvas.width=canvas.height=dim;
      gl.viewport(0,0,dim,dim);
      resize=false;
    }
    const delta=Math.min(ms-last,70);
    const blend=1-Math.exp(-delta/145);
    last=ms;
    if(!still()) elapsed+=delta;
    xx+=(x-xx)*blend;
    yy+=(y-yy)*blend;
    const t=elapsed/1000,d=(elapsed-bow)/1000;
    const nod=d>=0 && d<1.38 ? Math.sin(d*Math.PI/1.38)**2 : 0;
    const dx=still()?0:xx, dy=still()?0:yy;
    const angle=still()?0:Math.sin(t*.23)*4;
    dial.style.transform='translate3d('+(-dx*13)+'px,'+(-dy*9)+'px,-16px) rotateY('+(-13-dx*8)+'deg) rotateX('+(7+dy*6)+'deg) rotateZ('+(9+angle)+'deg)';
    stave.style.transform='translate3d('+(dx*12)+'px,'+(dy*6+angle)+'px,0)';
    if(render) {
      if(still()) render(0,0,0,0);
      else render(.175*xx+.038*Math.sin(t*.76),.05*yy+.09*nod+.012*Math.sin(t*1.35),
                  .012*Math.sin(t*.81)-.042*nod, -3.1*Math.sin(t*1.84)+nod*10,t);
      host.classList.add('live');
      host.disabled=still();
    }
    if(!still())schedule();
  }
  function init() {
    try {
      render=renderer(gl,photo);
      resize=true;
      schedule();
    } catch (error) { console.warn('Statisches Porträt',error); }
  }
  hero.addEventListener('pointermove',ev=>{
    if(still() || (ev.pointerType==='touch' && !host.contains(ev.target)))return;
    const r=host.getBoundingClientRect();
    const clamp=n=>Math.min(1,Math.max(-1,n));
    x=clamp(2*(ev.clientX-r.left)/r.width-1);
    y=clamp(2*(ev.clientY-r.top)/r.height-.7);
  });
  hero.addEventListener('pointerleave',()=>{x=y=0});
  host.addEventListener('pointerup',ev=>{if(ev.pointerType==='touch')x=y=0});
  host.addEventListener('click',()=>{bow=elapsed;schedule()});
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    render=null;
    host.disabled=true;
    host.classList.remove('live');
  });
  canvas.addEventListener('webglcontextrestored',init);
  new ResizeObserver(()=>{resize=true;schedule()}).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(host);
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('close',schedule,true);
  setMotion();
  if(!gl)return;
  const load=()=>photo.decode().then(init).catch(()=>{});
  if(location.protocol==='file:') {
    // Die identische WebP-Textur als Daten-URL bleibt lokal für WebGL lesbar.
    const texture=document.createElement('script');
    texture.src='welt/maestro-lokal.js';
    texture.onload=load;
    document.head.append(texture);
  } else load();
})();
