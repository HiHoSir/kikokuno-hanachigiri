// Trial: use the foothill's existing bent, camera-facing illustrated tree surface.
// Preserve the earlier fully modeled local tree forms and sacred-tree assets.
import * as T from './assets/three.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=walkAssist1';
import {regionalClearance,regionalWoodland} from './sawane-regional-tree.mjs?v=cameraClear1';
const profiles=Object.freeze({
 'cedar-column':{aspect:0.2747,pivot:0.5069},'cedar-full':{aspect:0.5984,pivot:0.5055},
 'momiji-red':{aspect:1.0718,pivot:0.5143},'momiji-green':{aspect:1.2143,pivot:0.506},'kunugi':{aspect:0.9575,pivot:0.4965},
});
const maps=new Map();
const noise=(x,z)=>{const n=Math.sin(x*31.53+z*87.13)*43758.5453;return n-Math.floor(n);};
export function forestSpriteKind(t){
 if(profiles[t.kind])return t.kind;
 const n=noise(t.x,t.z);
 if(t.kind==='pine')return n<.30?'momiji-red':n<.60?'momiji-green':'kunugi';
 if(t.kind==='cedar'&&n>.32)return t.planted&&!t.young?(n<.83?'cedar-column':'cedar-full'):'cedar-full';
 return t.kind;
}
const texture=key=>{
 if(!maps.has(key)){
  const map=new T.TextureLoader().load(new URL('./assets/'+key+'.webp?v=forestSpriteTrial2',import.meta.url).href);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;maps.set(key,map);
 }return maps.get(key);
};
export function mountForestSpriteTrees(group,trees,height,atlas,{far=()=>false,textureFor=texture}={}){
 const legacy=[],buckets=new Map();
 for(const t of trees){
  const kind=forestSpriteKind(t),spec=profiles[kind];
  if(!spec){legacy.push({...t,kind:t.kind+(t.outer?'-far':'')});continue;}
  const low=t.outer||far(t),scale=kind.startsWith('momiji')?.78:kind==='kunugi'?1.04:1;
  const h=t.sy*scale,w=h*spec.aspect;
  const flip=noise(t.z,t.x)>.5,pivot=flip?1-spec.pivot:spec.pivot;
  const excess=Math.max(0,height(t.x-w*.35,t.z)-t.y-h*.32,height(t.x+w*.35,t.z)-t.y-h*.32);
  const profile={tile:0,standalone:true,w:w*Math.max(.72,1-excess/h*.48),h,pivot,bend:low?.10:.23,lift:Math.min(.13,excess/h*.4),reversed:flip,columns:low?3:6,rows:low?3:5};
  const surface=crownSurface(t,profile);surface.anchor=[t.x,t.y,t.z,h];
  if(!buckets.has(kind))buckets.set(kind,[]);buckets.get(kind).push(surface);
 }
 const old=regionalWoodland(legacy,atlas,group.name+'-foothill',{height});if(old)group.add(old);
 for(const [kind,surfaces] of buckets){
  const m=displayComposedTrees(surfaces,textureFor(kind),group.name+'-'+kind);if(m){regionalClearance(m,surfaces);group.add(m);}
 }
 // Force the same camera-relative right vector even when the exploration camera pans.
 group.traverse(o=>{if(o.userData.canopyCameraFacing)o.userData.canopyCameraFacing.value=1;});
}
