// Terrain-only shadows are projected from the already rendered relief.
// The result is a small, cached ground mask, not another shadow-map pass
// or depth comparison. All grid cells share world-aligned sample positions.
import * as T from './assets/three.mjs';
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
function sample(h,n,x,z){
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
 if(i<0||j<0||i+1>=n||j+1>=n)return NaN;
 const a=h[j*n+i],b=h[j*n+i+1],c=h[(j+1)*n+i],d=h[(j+1)*n+i+1];
 if(!Number.isFinite(a)||!Number.isFinite(b)||!Number.isFinite(c)||!Number.isFinite(d))return NaN;
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}
export function projectHeightShadows(h,n,{step=1,direction,maxDistance=35,region=null}={}){
 const [x,y,z]=direction,mag=Math.hypot(x,z),ux=x/mag,uz=z/mag,slope=y/mag;
 const limits=Math.ceil(maxDistance/step),out=new Float32Array(n*n);
 const offsets=Array.from({length:Math.max(0,limits-1)},(_,i)=>{const d=i+2;return [ux*d,uz*d,d*step*slope];});
 const min=region?.min??0,max=region?.max??n;
 for(let j=min;j<max;j++)for(let i=min;i<max;i++){
  const base=h[j*n+i];if(!Number.isFinite(base)||base<-.20)continue;
  let occlusion=0;
  for(const [a,b,c] of offsets){
   const other=sample(h,n,i+a,j+b);if(!Number.isFinite(other))continue;
   const delta=other-base-c;
   if(delta>occlusion)occlusion=delta;
   if(occlusion>2.0)break;
  }
  // Ignore sub-metre geometric detail and use a soft horizon edge. Real
  // distant slopes still cast long shadows; the near surface remains lit.
  out[j*n+i]=smooth(.45,1.8,occlusion);
 }
 return out;
}
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
export function rasterTerrainHeights(meshes,{originX,originZ,size,step}){
 const h=new Float32Array(size*size).fill(NaN),distance=new Float32Array(size*size).fill(Infinity),v=new T.Vector3();
 for(const o of meshes){
  if(!visible(o))continue;
  const attr=o.geometry?.attributes.position;if(!attr)continue;
  o.updateWorldMatrix(true,false);
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(bounds.max.x<originX-step||bounds.min.x>originX+size*step||bounds.max.z<originZ-step||bounds.min.z>originZ+size*step)continue;
  const m=o.matrixWorld;
  for(let i=0;i<attr.count;i++){
   v.fromBufferAttribute(attr,i).applyMatrix4(m);
   const a=(v.x-originX)/step,b=(v.z-originZ)/step,x=Math.round(a),z=Math.round(b);
   if(x<0||z<0||x>=size||z>=size)continue;
   const d=(x-a)**2+(z-b)**2,k=z*size+x;
   if(d<distance[k]-1e-5||Math.abs(d-distance[k])<1e-5&&v.y>h[k]){
    distance[k]=d;h[k]=v.y;
   }
  }
 }
 // Coarser authored geometry may skip an individual cell; interpolate only
 // tightly surrounded gaps, never extend terrain into the sea or void.
 const copy=h.slice();
 for(let z=1;z<size-1;z++)for(let x=1;x<size-1;x++){
  const k=z*size+x;if(Number.isFinite(copy[k]))continue;
  const candidates=[copy[k-1],copy[k+1],copy[k-size],copy[k+size]].filter(Number.isFinite);
  if(candidates.length>=3)h[k]=candidates.reduce((a,b)=>a+b,0)/candidates.length;
 }
 return h;
}
export function createTerrainHorizon(profile){
 // The inner shadow region is exactly world-aligned. A 36m margin provides
 // potential upstream occluders across chunk edges without another GPU pass.
 const step=1.0,extent=profile.extent,inner=Math.ceil(extent*2/step)+1,margin=36,size=inner+2*margin;
 const bytes=new Uint8Array(inner*inner*4),texture=new T.DataTexture(bytes,inner,inner,T.RGBAFormat);
 texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;
 const uniforms={terrainShadowMask:{value:texture},terrainShadowOrigin:{value:new T.Vector2()},terrainShadowSpan:{value:inner*step},terrainShadowReady:{value:0},terrainShadowStrength:{value:.46}};
 let last='',updates=0,elapsed=0,strongPixels=0;
 function refresh(meshes,anchor,state=''){
  const key=anchor.x+':'+anchor.z+':'+state;if(last===key)return false;
  const start=performance.now(),originX=Math.floor(anchor.x-extent)-margin,originZ=Math.floor(anchor.z-extent)-margin;
  const heights=rasterTerrainHeights(meshes,{originX,originZ,size,step});
  const mask=projectHeightShadows(heights,size,{step,direction:profile.direction,region:{min:margin-1,max:margin+inner+1}});
  strongPixels=0;
  for(let z=0;z<inner;z++)for(let x=0;x<inner;x++){
   const i=(z*inner+x)*4,k=(z+margin)*size+x+margin;
   // A tiny linear interpolation blends the broad horizon, not arbitrary
   // per-frame alpha noise. Keep border fade deterministic in the shader.
   const a=.5*mask[k]+.125*(mask[k-1]+mask[k+1]+mask[k-size]+mask[k+size]);
   bytes[i]=bytes[i+1]=bytes[i+2]=Math.round(a*255);bytes[i+3]=255;if(a>.5)strongPixels++;
  }
  uniforms.terrainShadowOrigin.value.set(originX+margin-.5*step,originZ+margin-.5*step);
  uniforms.terrainShadowReady.value=1;texture.needsUpdate=true;last=key;updates++;elapsed=performance.now()-start;return true;
 }
 return {uniforms,refresh,invalidate(){last='';},release(){texture.dispose();uniforms.terrainShadowReady.value=0;last='';},stats(){return {updates,estimatedBytes:bytes.byteLength,strongPixels,lastBuildMs:Math.round(elapsed*10)/10};}};
}
export const terrainHorizonGLSL=`
uniform sampler2D terrainShadowMask;
uniform vec2 terrainShadowOrigin;
uniform float terrainShadowSpan,terrainShadowReady,terrainShadowStrength;
varying vec2 vTerrainShadowWorld;
float terrainHorizonAmount(){
 if(terrainShadowReady<.5)return 0.;
 vec2 p=(vTerrainShadowWorld-terrainShadowOrigin)/terrainShadowSpan;
 if(p.x<=0.||p.x>=1.||p.y<=0.||p.y>=1.)return 0.;
 float border=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
 return texture2D(terrainShadowMask,p).r*terrainShadowStrength*smoothstep(0.,.12,border);
}
`;
