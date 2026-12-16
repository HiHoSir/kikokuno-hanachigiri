import * as T from './assets/three.mjs';

// Front projection of the original C2 face. Alpha stores original surface depth
// rather than opacity, so the same color cannot be stamped on intervening hair.
const LEFT=-.172, RIGHT=.172, BOTTOM=1.081, TOP=1.21;
export function eyePatchCoords(x,y){return [(x-LEFT)/(RIGHT-LEFT),(y-BOTTOM)/(TOP-BOTTOM)];}
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const q=unit((x-a)/(b-a));return q*q*(3-2*q);};
export function eyePatchWeight(u,v,restZ,depthCode){
 if(depthCode<.008)return 0;
 const edge=Math.min(u,1-u,v,1-v);
 return smooth(0,.105,edge)*(1-smooth(.016,.042,Math.abs(restZ-(.065+depthCode*.2))));
}
export function applyEyeProjection(geometry){
 const pos=geometry.getAttribute('position'), values=new Float32Array(pos.count*3);
 for(let i=0;i<pos.count;i++){
  const [u,v]=eyePatchCoords(pos.getX(i),pos.getY(i));
  values[i*3]=u;values[i*3+1]=v;values[i*3+2]=pos.getZ(i);
 }
 geometry.setAttribute('eyeProjection',new T.BufferAttribute(values,3));
}
export async function loadEyePaint(source=new URL('./assets/hizuki-eye-paint.png?v=valley23',import.meta.url)){
 const tex=await new T.TextureLoader().loadAsync(source.href);
 tex.colorSpace=T.SRGBColorSpace;
 return tex;
}
