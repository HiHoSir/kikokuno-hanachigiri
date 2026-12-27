import * as T from './assets/three.mjs';
import {seatedTerrain} from './foundation.mjs?v=sawaneQuality1';

const tau=Math.PI*2;
const unit=(i,j)=>{const v=Math.sin(i*81.733+j*14.081)*43758.5453;return v-Math.floor(v);};
export const valleyStyleBudget=Object.freeze({meadow:244,mapBytes:100000,midColumns:6,midRows:6,farColumns:3,farRows:4});
export function loadValleyTreeAtlas(){
 return new T.TextureLoader().loadAsync(new URL('./assets/sawane-middle-trees.webp?v=sawaneStyle1',import.meta.url).href).then(map=>{
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;return map;
 });
}
export function middleTreeProfile(p){
 const far=p.kind.endsWith('-far'), cedar=p.kind.startsWith('cedar'), pine=p.kind.startsWith('pine');
 const scalar=.83+.11*unit(p.x,p.z);
 const a=seatedTerrain(p.x,p.z);
 const steep=!far&&a.type==='hillside';
 const slope=steep?Math.max(
  Math.abs(seatedTerrain(p.x+.55,p.z).y-seatedTerrain(p.x-.55,p.z).y),
  Math.abs(seatedTerrain(p.x,p.z+.55).y-seatedTerrain(p.x,p.z-.55).y))/.99:0;
 const h=p.sy*scalar,w=p.sx*(cedar?.65:pine?.87:.91)/(1+Math.max(0,slope-.25)*.52);
 const reversed=!cedar&&unit(p.z,p.x)>.55,root=cedar?.5:pine?.37:.53;
 return {h,w,tile:cedar||pine?0:1,pivot:reversed?1-root:root,standalone:cedar,
  bend:far?.16:.31,lift:Math.min(.21,slope*.14),columns:far?valleyStyleBudget.farColumns:valleyStyleBudget.midColumns,
  rows:far?valleyStyleBudget.farRows:valleyStyleBudget.midRows,
  reversed,lower:cedar?.13:pine?.33:.32,alphaGroup:cedar?'cedar':'middle'};
}
export function canopyV(v,lift=0){
 return v+lift*Math.sin(Math.PI*v)**.72*(1-.38*v);
}
export function middleBoughSamples(profile){
 const points=[];
 // A tree's transparent canvas below the crown is not a physical rectangle.
 // Branches in the visible bottom band must clear the slope, while the root
 // remains planted and keeps its separate narrow collider.
 for(const y of [profile.lower,profile.lower+.13,.67,.88]){
  const span=y>.75?.62:y<profile.lower+.01?.85:1;
  for(let i=0;i<7;i++){
   points.push([((i/6-.5)*span+.5-profile.pivot)*profile.w,canopyV(y,profile.lift)*profile.h,-.23]);
   points.push([((i/6-.5)*span+.5-profile.pivot)*profile.w,canopyV(y,profile.lift)*profile.h,.17]);
  }
 }
 return points;
}
const meadowPatches=[
 [11.7,9.9,2.9,3.2,12,'shrub'],[18.72,-9.3,1.40,2.23,11,'shrub'],[14.85,-10.0,1.12,1.09,8,'fern'],[2.57,9.6,1.76,1.98,9,'susuki'],
 [-11.3,15.6,1.9,1.36,11,'fern'],[-8.62,12.65,1.16,.96,9,'shrub'],[-6.35,13.40,1.05,1.37,8,'shrub'],[-9.1,7.98,2.28,1.5,11,'fern'],
 [-5.96,8.0,1.26,1.05,8,'susuki'],[-1.9,8.5,1.25,1.36,8,'sorrel'],[-2.83,4.1,1.39,1.94,11,'fern'],[.14,2.5,1.57,1.38,10,'shrub'],
 [4.47,2.36,1.39,1.61,10,'susuki'],[6.6,.35,1.33,.88,10,'shrub'],[5.9,-3.5,1.21,.90,8,'sorrel'],
 [8.71,-2.08,1.46,2.24,12,'fern'],[13.9,4.2,2.10,1.71,10,'susuki'],[15.25,1.45,1.81,2.09,10,'shrub'],[17.8,-1.1,2.14,2.82,14,'shrub'],
 [-3.93,16.45,1.37,1.26,10,'fern'],[-6.45,20.2,1.91,1.55,11,'shrub'],[1.7,17.2,2.30,1.64,10,'susuki'],
 [-16.4,4.75,2.28,2.85,12,'shrub'],[10.2,-13.9,1.30,1.15,8,'fern'],
];
export function coherentMeadow(height,allow){
 const result=[];
 for(let i=0;i<meadowPatches.length;i++){
  const [cx,cz,rx,rz,count,kind]=meadowPatches[i];
  for(let j=0;j<count;j++){
   const t=j*2.399963+i*.71, d=Math.sqrt((j+.36)/count),x=cx+rx*d*Math.cos(t),z=cz+rz*d*Math.sin(t);
   if(!allow(x,z))continue;
   const alt=unit(j,i+.4),h=.22+alt*.39+(j===0?.13:0);
   const species=j%6===5?'sorrel':j%4===3?'shrub':kind;
   result.push({kind:species,x,y:height(x,z)-.021,z,h,seed:tau*unit(i,j+8)});
  }
 }
 return result;
}
