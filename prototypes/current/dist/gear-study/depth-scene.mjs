import {xy,depth,pitch} from '../inn-study/space.mjs';
// Fixed orthographic room, offline render with the same camera used by the map.
// Premultiplying via a small reusable canvas avoids reading image pixels each frame.
export const bounds=[-57,-86,405,289], resolution=2;
const [L,T,R,B]=bounds, W=(R-L)*resolution,H=(B-T)*resolution;
const co=Math.cos(pitch),si=Math.sin(pitch);
export const encode=(d)=>Math.max(1,Math.round((d+100)*128));
export function actorRowDepth(x,y,footY,rowY){
 return encode(depth(x,y)*co+(footY-rowY)*si/co+.85);
}
export function depthOccludes(sample,actorNear){return sample!==0&&sample>actorNear+33;}

export function decodeGrid(bytes) {
 if(bytes.length!==W*H*4)throw Error('Room depth image has the wrong size');
 const out=new Uint16Array(W*H);
 for(let i=0,j=0;i<out.length;i++,j+=4){
  const low=bytes[j],high=bytes[j+1];
  if((low^high^0xA7)!==bytes[j+2]||bytes[j+3]!==255)throw Error('Room depth image has been transformed');
  out[i]=low+(high<<8);
 }
 return out;
}
export function makeDepthScene(base,depthImage){
 if(base.naturalWidth!==W||base.naturalHeight!==H||depthImage.naturalWidth!==W||depthImage.naturalHeight!==H)throw Error('Scene projection data do not match the image');
 const probe=document.createElement('canvas');probe.width=W;probe.height=H;
 const off=probe.getContext('2d',{willReadFrequently:true});
 off.drawImage(depthImage,0,0);
 const grid=decodeGrid(off.getImageData(0,0,W,H).data);
 probe.width=1;probe.height=1;
 const canvas=document.createElement('canvas'), mask=document.createElement('canvas'), S=103,SH=154;
 canvas.width=mask.width=S;canvas.height=mask.height=SH;
 const work=canvas.getContext('2d'), mx=mask.getContext('2d'), data=mx.createImageData(S,SH);
 function actor(c,img,sx,sy,sw,sh,x,y,ax,ay,k,smooth=true,tone=false){
  const [u,v]=xy(x,y);
  const left=Math.floor((u-ax*k-L)*resolution),top=Math.floor((v-ay*k-T)*resolution);
  const width=Math.min(S,Math.ceil((u+(sw-ax)*k-L)*resolution)-left),height=Math.min(SH,Math.ceil((v+(sh-ay)*k-T)*resolution)-top);
  work.clearRect(0,0,S,SH);work.imageSmoothingEnabled=smooth;
  work.drawImage(img,sx,sy,sw,sh,(u-ax*k-L)*resolution-left,(v-ay*k-T)*resolution-top,sw*k*resolution,sh*k*resolution);
  if(tone){
   const light=work.createLinearGradient(0,0,0,height);
   light.addColorStop(0,'rgba(105,79,52,.045)');
   light.addColorStop(.40,'rgba(96,77,53,.065)');
   light.addColorStop(1,'rgba(70,52,34,.19)');
   work.globalCompositeOperation='source-atop';work.fillStyle=light;work.fillRect(0,0,width,height);work.globalCompositeOperation='source-over';
  }
  for(let j=0;j<height;j++){
   const dj=actorRowDepth(x,y,v,T+(top+j+.5)/resolution),a=(top+j)*W+left;
   for(let i=0;i<width;i++){
    const depthSample=top+j<0||top+j>=H||left+i<0||left+i>=W?0:grid[a+i];
    data.data[(j*S+i)*4+3]=depthOccludes(depthSample,dj)?0:255;
   }
  }
  mx.putImageData(data,0,0,0,0,width,height);
  work.globalCompositeOperation='destination-in';work.drawImage(mask,0,0,width,height,0,0,width,height);work.globalCompositeOperation='source-over';
  c.drawImage(canvas,0,0,width,height,L+left/resolution,T+top/resolution,width/resolution,height/resolution);
 }
 return {base,actor};
}
