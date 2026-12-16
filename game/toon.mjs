import * as T from './assets/three.mjs';
// Two deliberately wide shadow bands and a small lit edge, sampled discretely.
const steps=new T.DataTexture(new Uint8Array([77,127,185,244]),4,1,T.RedFormat);
steps.minFilter=T.NearestFilter;steps.magFilter=T.NearestFilter;steps.generateMipmaps=false;steps.needsUpdate=true;
export function celMaterial(options={}){
 const m=new T.MeshToonMaterial({...options,gradientMap:steps});
 return m;
}
export function inkTexture(options={}){
 const m=new T.MeshBasicMaterial(options);
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float inkL=dot(diffuseColor.rgb,vec3(.27,.57,.16));
  float inkS=floor(inkL*9.+.33)/9.;
  diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb+(inkS-inkL)*.64);
  diffuseColor.rgb*=vec3(.99,1.018,.94);
  `);
 };
 return m;
}
export function shadeBand(nx,ny,nz){
 // Soft underlying base illumination; only the large form changes get hard band transitions.
 const direction=Math.abs(ny)>.58?(Math.abs(ny)*.72-nx*.38+nz*.43):(-nx*.38+nz*.43+ny*.48);
 return direction>.77?1.085:direction>.49?.98:direction>.05?.83:.68;
}
export function outlineOpacity(a,b,up,down,left,right){
 if(a<=0||b<=0||a<b||a<.041)return 0;
 const diff=a-b; if(diff<.031)return 0;
 const slope=Math.min(Math.abs(a-up),Math.abs(a-down),Math.abs(a-left),Math.abs(a-right));
 if(slope>.023)return 0;
 return diff>.09?.24:.14;
}
