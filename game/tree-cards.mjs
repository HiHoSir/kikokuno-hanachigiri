import {bindCanopyPivots,installCanopyFacing} from './canopy-facing.mjs?v=treeFacing1';
import * as T from './assets/three.mjs';
import {inkTexture} from './toon.mjs';

// Retain original alpha and hand-painted branch detail. The bottom coordinates
// are the painted root at the alpha cut: they are the anchor, not the file edge.
export const CARD_PAINTINGS=Object.freeze({
 cedar:{file:'./assets/cedar.webp',u:.515,root:526/530},
 cedarFlare:{file:'./assets/cedar-flare.svg',u:.5,root:416/420},
 maple:{file:'./assets/maple.webp',u:.492,root:488/493},
 broad:{file:'../prototypes/current/dist/webgl/assets/tree.webp',u:.502,root:432/448},
 pine:{file:'./assets/red-pine.webp',u:.3791,root:.9898},
 willow:{file:'./assets/willow.webp',u:.4601,root:.9898},
 willowLeaves:{file:'./assets/willow-fronds.webp'}
});
const originals=new Set(['cedar','maple','broad']);
export function treeCardSpecies(kind,textures=null){
 if(kind.startsWith('cedar')&&textures?.cedarFlare)return 'cedarFlare';
 if(kind.startsWith('pine')&&textures?.pine)return 'pine';
 if(kind.startsWith('willow')&&textures?.willow)return 'willow';
 return kind.startsWith('cedar')?'cedar':kind.startsWith('maple')||kind.startsWith('willow')?'maple':'broad';
}
export async function loadForestCards(extended=false){
 const loader=new T.TextureLoader();
 const entries=await Promise.all(Object.entries(CARD_PAINTINGS).filter(([name])=>extended||originals.has(name)).map(async ([name,art])=>{
  try{
   const map=await loader.loadAsync(new URL(art.file,import.meta.url).href);
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return [name,map];
  }catch{return [name,null];}
 }));
 const out=Object.fromEntries(entries);
 return [...originals].every(name=>out[name])?out:null;
}
export function wetlandCards(trees,besideWater){
 const chosen=[];
 return trees.map(t=>{
  if(!besideWater(t.x,t.z)||(!t.kind.startsWith('maple')&&!t.kind.startsWith('amber'))||
    chosen.some(p=>Math.hypot(p.x-t.x,p.z-t.z)<4.35))return t;
  chosen.push(t);
  return {...t,kind:t.kind.endsWith('-far')?'willow-far':'willow'};
 });
}
export function treeCardLayout(tree,species=treeCardSpecies(tree.kind)){
 const {kind}=tree,far=kind.endsWith('-far'),art=CARD_PAINTINGS[species];
 const h=tree.sy*(species.startsWith('cedar')?1.115:species==='willow'?1.00:kind.startsWith('pine')?1.015:1.087);
 const width=species==='cedarFlare'?.485:species==='cedar'?.43:species==='pine'?.67:species==='willow'?.84:far?.53:.60;
 const w=Math.min(tree.sx,tree.sz)*width;
 const low=tree.y-.018,count=far?2:3;
 return Array.from({length:count},(_,j)=>{
  const angle=(tree.angle??0)+j*Math.PI/count,dx=Math.cos(angle),dz=Math.sin(angle);
  const flip=species==='willow'&&j===1,anchor=flip?1-art.u:art.u;
  const spread=species==='willow'&&j===2?w*.91:w;
  const [a,b]=[-anchor*spread,(1-anchor)*spread],top=low+h*art.root,bottom=low-h*(1-art.root);
  const point=(k,y)=>[tree.x+dx*k,y,tree.z+dz*k];
  return {angle,flip,positions:[...point(a,bottom),...point(b,bottom),...point(b,top),...point(a,top)]};
 });
}
const indices=[0,1,2,0,2,3], uvs=[[0,0],[1,0],[1,1],[0,1]];
const materials=new WeakMap();
function cardMaterial(map,species){
 if(!materials.has(map)){
  const mat=inkTexture({map,alphaTest:species==='willow'?.29:.47,side:T.DoubleSide,vertexColors:true,depthWrite:true,transparent:false});
  mat.userData.canopyCameraFacing=installCanopyFacing(mat);materials.set(map,mat);
 }
 return materials.get(map);
}
export function makeForestCards(planting,textures,name){
 if(!textures||!planting.every(p=>textures[treeCardSpecies(p.kind,textures)]))return null;
 const group=new T.Group(),batches=new Map();
 group.name=name;group.userData.natureCanopies=planting;
 for(const t of planting){
  const species=treeCardSpecies(t.kind,textures);
  // Species and bounded spatial cells share buffers. Cells can frustum-cull
  // independently, and the flat foliage doesn't add a draw per tree.
  const key=species+':'+Math.floor(t.x/18)+':'+Math.floor(t.z/18);
  if(!batches.has(key))batches.set(key,{species,p:[],uv:[],rgb:[],pivots:[]});
  const batch=batches.get(key), shade=Math.max(.75,Math.min(1.12,(t.tone??1)*1.044));
  const warm=t.kind.startsWith('amber')?1.064:1;
  for(const card of treeCardLayout(t,species)){
   const lit=.95+.05*Math.abs(Math.cos(card.angle+.68));
   for(const i of indices){
    batch.p.push(...card.positions.slice(i*3,i*3+3));batch.pivots.push(t.x,t.z,t.angle??0);
    const [u,v]=uvs[i];batch.uv.push(card.flip?1-u:u,v);
    batch.rgb.push(shade*lit*warm,shade*lit,shade*lit/(warm*1.025));
   }
  }
 }
 for(const {p,uv,rgb,pivots,species} of batches.values()){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  bindCanopyPivots(geo,pivots);
  const mesh=new T.Mesh(geo,cardMaterial(textures[species],species));
  // Keep the same depth ordering as opaque scenery, without an extra CPU
  // silhouette outline that would erase fine painted leaves.
  mesh.userData.canopyCameraFacing=mesh.material.userData.canopyCameraFacing;mesh.name='crossed-'+species;group.add(mesh);
 }
 return group;
}
