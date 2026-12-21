import * as T from './assets/three.mjs';
import {inkTexture} from './toon.mjs';

// Retain original alpha and hand-painted branch detail. The bottom coordinates
// are the painted root at the alpha cut: they are the anchor, not the file edge.
export const CARD_PAINTINGS=Object.freeze({
 cedar:{file:'./assets/cedar.webp',u:.515,root:526/530},
 maple:{file:'./assets/maple.webp',u:.492,root:488/493},
 broad:{file:'../prototypes/current/dist/webgl/assets/tree.webp',u:.502,root:432/448}
});
export function treeCardSpecies(kind){
 return kind.startsWith('cedar')?'cedar':kind.startsWith('maple')?'maple':'broad';
}
export async function loadForestCards(){
 try{
  const loader=new T.TextureLoader();
  const items=await Promise.all(Object.entries(CARD_PAINTINGS).map(async ([name,art])=>{
   const map=await loader.loadAsync(new URL(art.file,import.meta.url).href);
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return [name,map];
  }));
  return Object.fromEntries(items);
 }catch{return null;}
}
export function treeCardLayout(tree){
 const {kind}=tree,far=kind.endsWith('-far'),species=treeCardSpecies(kind),art=CARD_PAINTINGS[species];
 const h=tree.sy*(species==='cedar'?1.115:kind.startsWith('pine')?1.015:1.087);
 const w=Math.min(tree.sx,tree.sz)*(species==='cedar'?.43:far?.53:.60);
 const low=tree.y-.018,count=far?2:3;
 return Array.from({length:count},(_,j)=>{
  const angle=(tree.angle??0)+j*Math.PI/count,dx=Math.cos(angle),dz=Math.sin(angle);
  const [a,b]=[-art.u*w,(1-art.u)*w],top=low+h*art.root,bottom=low-h*(1-art.root);
  const point=(k,y)=>[tree.x+dx*k,y,tree.z+dz*k];
  return {angle,positions:[...point(a,bottom),...point(b,bottom),...point(b,top),...point(a,top)]};
 });
}
const indices=[0,1,2,0,2,3], uvs=[[0,0],[1,0],[1,1],[0,1]];
const materials=new WeakMap();
function cardMaterial(map){
 if(!materials.has(map))materials.set(map,inkTexture({map,alphaTest:.47,side:T.DoubleSide,vertexColors:true,depthWrite:true,transparent:false}));
 return materials.get(map);
}
export function makeForestCards(planting,textures,name){
 if(!textures||!planting.every(p=>textures[treeCardSpecies(p.kind)]))return null;
 const group=new T.Group(),batches=new Map();
 group.name=name;group.userData.natureCanopies=planting;
 for(const t of planting){
  const species=treeCardSpecies(t.kind);
  // Species and bounded spatial cells share buffers. Cells can frustum-cull
  // independently, and the flat foliage doesn't add a draw per tree.
  const key=species+':'+Math.floor(t.x/18)+':'+Math.floor(t.z/18);
  if(!batches.has(key))batches.set(key,{species,p:[],uv:[],rgb:[]});
  const batch=batches.get(key), shade=Math.max(.75,Math.min(1.12,(t.tone??1)*1.044));
  const warm=t.kind.startsWith('amber')?1.064:1;
  for(const card of treeCardLayout(t)){
   const lit=.95+.05*Math.abs(Math.cos(card.angle+.68));
   for(const i of indices){
    batch.p.push(...card.positions.slice(i*3,i*3+3));
    batch.uv.push(...uvs[i]);
    batch.rgb.push(shade*lit*warm,shade*lit,shade*lit/(warm*1.025));
   }
  }
 }
 for(const {p,uv,rgb,species} of batches.values()){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,cardMaterial(textures[species]));
  // Keep the same depth ordering as opaque scenery, without an extra CPU
  // silhouette outline that would erase fine painted leaves.
  mesh.name='crossed-'+species;group.add(mesh);
 }
 return group;
}
