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
    uniform float lift;
    varying highp vec3 uv;
    varying mediump vec3 lighting;
    mat2 turn(float a) { return mat2(cos(a),-sin(a),sin(a),cos(a)); }
    void main() {
      uv=projection;
      vec3 p=position-vec3(626.,581.,55.);
      float head=1.-smoothstep(588.,816.,position.y);
      float body=1.-smoothstep(950.,1254.,position.y);
      mat2 yaw=turn(pose.x*(.12*body+.88*head));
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
      lighting+=vec3(.018,.014,.006)*(1.-n.z);
      p+=vec3(626.,581.,55.);
      gl_Position=vec4((p.x-627.)/627.,(627.-p.y)/627.,-p.z/1024.,1.);
    }`;
  const fragment=`
    precision highp float;
    uniform sampler2D portrait;
    varying highp vec3 uv;
    varying mediump vec3 lighting;
    void main() {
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
    return (yaw,pitch,roll,dy)=>{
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
  if(!gl) return;
  let render,frame=0,last=-1000,visible=false,resize=true;
  let x=0,y=0,xx=0,yy=0,bow=-Infinity;
  function schedule() {
    if(render && !frame && visible && !document.hidden && !document.querySelector('dialog[open]'))
      frame=requestAnimationFrame(draw);
  }
  function draw(ms) {
    frame=0;
    if(!visible || !render || gl.isContextLost() || document.querySelector('dialog[open]')) return;
    if(!motion.matches && ms-last<32 && !resize) return schedule();
    if(resize) {
      const dim=Math.min(size,Math.ceil(host.clientWidth*Math.min(devicePixelRatio,2)));
      if(!dim)return;
      canvas.width=canvas.height=dim;
      gl.viewport(0,0,dim,dim);
      resize=false;
    }
    const blend=1-Math.exp(-Math.min(ms-last,90)/145);
    last=ms;
    xx+=(x-xx)*blend;
    yy+=(y-yy)*blend;
    const t=ms/1000,d=(ms-bow)/1000;
    const nod=d>=0 && d<1.38 ? Math.sin(d*Math.PI/1.38)**2 : 0;
    if(motion.matches)render(0,0,0,0);
    else render(.135*xx+.031*Math.sin(t*.92),.041*yy+.078*nod+.01*Math.sin(t*1.48),
                .012*Math.sin(t*.81)-.039*nod, -3.1*Math.sin(t*1.84)+nod*8);
    host.classList.add('live');
    host.disabled=motion.matches;
    if(!motion.matches)schedule();
  }
  function init() {
    try {
      render=renderer(gl,photo);
      resize=true;
      schedule();
    } catch (error) { console.warn('Statisches Porträt',error); }
  }
  hero.addEventListener('pointermove',ev=>{
    if(ev.pointerType==='touch'|| motion.matches)return;
    const r=host.getBoundingClientRect();
    const clamp=n=>Math.min(1,Math.max(-1,n));
    x=clamp(2*(ev.clientX-r.left)/r.width-1);
    y=clamp(2*(ev.clientY-r.top)/r.height-.7);
  });
  hero.addEventListener('pointerleave',()=>{x=y=0});
  host.addEventListener('click',()=>{bow=performance.now();schedule()});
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
  motion.addEventListener('change',schedule);
  photo.decode().then(init).catch(()=>{});
})();
