'use strict';
// Shared by the game and the midnight atlas. The view centre is [latitude, longitude].
function globeRenderer(earth, getCenter, paint) {
 const ctx=earth.getContext('2d');
 const rad=Math.PI/180,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),sin=Math.sin,cos=Math.cos;
 let texture;
 // Orthographic inversion. Cache each visible point's longitude offset and texture row per latitude.
 const cache=new Map();
 function surface(size){
  if(!texture)return;
  const center=getCenter();
  if(earth.width!==size)earth.width=earth.height=size;
  if(!cache.has(size)){
   const pixels=ctx.createImageData(size,size),buffer=new Float32Array(size*size*7);let cursor=0;
   for(let i=0;i<size*size;i++){
    let x=(i%size+.5)*2/size-1,y=1-(Math.floor(i/size)+.5)*2/size,z=Math.sqrt(1-x*x-y*y);
    if(isNaN(z))continue;
    const edge=(1-z)**3,light=.75+.25*y+.12*x,air=(1-z)**13;
    buffer[cursor++]=i*4;buffer[cursor++]=x;buffer[cursor++]=y;buffer[cursor++]=z;
    buffer[cursor++]=light;buffer[cursor++]=edge;buffer[cursor++]=air;pixels.data[i*4+3]=255
   }
   cache.set(size,{pixels,list:buffer.subarray(0,cursor),uv:new Int32Array(cursor/7),lat:null})
  }
  const m=cache.get(size),{pixels,list,uv}=m,out=pixels.data,lat=center[0]*rad,L=Math.round((center[1]+180)*1920/360);
  if(lat!==m.lat){
   let a=sin(lat),b=cos(lat);
   for(let i=0,j=0;i<list.length;i+=7,j++){
    const x=list[i+1],y=list[i+2],z=list[i+3];
    let row=clamp(Math.floor(480-Math.asin(clamp(y*b+z*a,-1,1))*960/Math.PI),0,959);
    uv[j]=row*8192+Math.floor(Math.atan2(x,z*b-y*a)*960/Math.PI)+1920;
   }m.lat=lat
  }
  for(let i=0,j=0;i<list.length;i+=7,j++){
   const k=list[i],t=uv[j],o=4*((t>>13)*1920+(((t&8191)+L%1920+1920)%1920)),edge=list[i+5],air=list[i+6],v=list[i+4]+.36;
   out[k]=texture[o]*v+edge*15+air*126;
   out[k+1]=texture[o+1]*v+edge*80+air*108;
   out[k+2]=texture[o+2]*v+edge*192+air*50;
  }
  ctx.putImageData(pixels,0,0)
 }
 function project([lat,lon]){
  const center=getCenter();
  let a=center[0]*rad,d=(lon-center[1])*rad,b=lat*rad;
  return [500+498*cos(b)*sin(d),500-498*(cos(a)*sin(b)-sin(a)*cos(b)*cos(d)),sin(a)*sin(b)+cos(a)*cos(b)*cos(d)]
 }
 const img=new Image();
 img.onload=()=>{
  let cv=document.createElement('canvas');cv.width=1920;cv.height=960;
  let c=cv.getContext('2d');c.drawImage(img,0,0);texture=c.getImageData(0,0,1920,960).data;paint()
 };img.src=earthURL;
 return {surface,project};
}
