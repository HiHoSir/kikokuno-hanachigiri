// Common elder body and source-authored material slots. Color variations
// never recolor skin, white beard/hair, or face texture.
import * as T from './assets/three.mjs';
import {GLTFLoader} from './assets/gltf/GLTFLoader.mjs';
import {celMaterial} from './toon.mjs';
export const HERMIT_MODEL=Object.freeze({file:'hermit-shared-v10c-idle.glb',height:1.58,version:'hermitV10cIdle1',sha256:'4fb52f45f6da024ab1e3808629101698b4b0c080bdf31230e792672fdbfce546',approvedBaseSha256:'1223c0f8650aa5b2804e0079f1850989627a2a852bb8eec46eed1aaba795793d',baseGeometryDigest:'3c77d3409530719b5c49a4715d5418d69d9cd938f708d99205b7ae3ad5345d8d'});
export const HERMIT_PALETTES=Object.freeze({
 wind:Object.freeze({}),
 forest:Object.freeze({OuterRobe:0x64713e, OuterLapel:0x77824b, CuffTrim:0xb6a886, InnerRobe:0xbaab88, Obi:0x9c8d72, ObiFold:0xc2b28e, InnerHem:0x928363, SleeveInside:0x62634a}),
 fire:Object.freeze({OuterRobe:0x9b583f, OuterLapel:0xaa6548, CuffTrim:0xbc975f, InnerRobe:0xc9a367, Obi:0xa8895e, ObiFold:0xcdb185, InnerHem:0xa17d4c, SleeveInside:0x775642}),
 spirit:Object.freeze({OuterRobe:0x705376, OuterLapel:0x806383, CuffTrim:0xa29ba8, InnerRobe:0x97929e, Obi:0x777184, ObiFold:0xa29ba9, InnerHem:0x6d6576, SleeveInside:0x5f5469})
});
// Low-amplitude body-only morphs retain the approved zero-weight geometry. Blink is texture-only,
// not a facial deformation; use irregular intervals to avoid a mechanical metronome.
const blinkPeriods=Object.freeze([4.7,5.4,3.9,6.1]),blinkCycle=blinkPeriods.reduce((a,b)=>a+b,0);
export function hermitIdlePose(seconds,reduce=false){
 if(reduce)return {breath:0,beard:0,blink:0};
 const t=Math.max(0,Number.isFinite(seconds)?seconds:0),breath=.5-.5*Math.cos(t*2*Math.PI/4.6),beard=.55*Math.sin(t*2*Math.PI/5.8);
 let slot=(t+2.25)%blinkCycle,blink=0;
 for(const duration of blinkPeriods){
  if(slot>=duration){slot-=duration;continue;}
  const phase=slot-(duration-.19);
  if(phase>=0)blink=phase<.045?1:phase<.120?2:1;
  break;
 }
 return {breath,beard,blink};
}
export function updateHermitIdle(actor,dt,reduce=false){
 const idle=actor?.userData?.hermitIdle;if(!idle)return null;
 idle.time+=Math.max(0,Math.min(.08,Number.isFinite(dt)?dt:0));
 const pose=hermitIdlePose(idle.time,reduce);
 for(const mesh of idle.meshes){
  mesh.morphTargetInfluences[mesh.morphTargetDictionary?.quietBreath??0]=pose.breath;
  mesh.morphTargetInfluences[mesh.morphTargetDictionary?.beardDrift??1]=pose.beard;
 }
 const map=idle.maps[pose.blink]??idle.maps[0];
 if(idle.face&&map&&idle.face.map!==map)idle.face.map=map;
 // Only debug snapshots consume this object; normal runtime motion never touches transforms or collisions.
 return {time:idle.time,...pose,blinkReady:idle.maps.length===3,morphMeshes:idle.meshes.length,mapFrame:idle.maps.indexOf(idle.face?.map)};
}
export function prepareHermitModel(gltf,palette='wind',blinkMaps=[]){
 const model=gltf.scene,tints=HERMIT_PALETTES[palette]??HERMIT_PALETTES.wind,mat=new Map(),meshes=[];
 let face=null;
 model.traverse(o=>{
  if(!o.isMesh)return;
  if(o.morphTargetInfluences?.length>=2)meshes.push(o);
  const convert=old=>{
   if(!mat.has(old)){
    const tint=tints[old.name],color=tint===undefined?old.color.clone():new T.Color(tint);
    const m=celMaterial({map:old.map,color,side:old.side,alphaTest:old.alphaTest,transparent:false,depthWrite:true,vertexColors:!!o.geometry.attributes.color});
    m.name=old.name;mat.set(old,m);if(old.name==='Face painted age features')face=m;
   }
   return mat.get(old);
  };
  o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);
 });
 model.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(model,true),height=bounds.max.y-bounds.min.y;
 if(!Number.isFinite(height)||height<1||height>2.5)throw Error('Hermit source bounds invalid');
 const scale=HERMIT_MODEL.height/height,root=new T.Group();
 model.scale.multiplyScalar(scale);model.position.y-=bounds.min.y*scale;
 root.add(model);root.name='shared-hermit-'+palette;
 const maps=face?.map?[face.map]:[];
 if(maps.length&&blinkMaps.length===2&&blinkMaps.every(Boolean)){
  for(const texture of blinkMaps){
   const original=maps[0];texture.flipY=original.flipY;texture.colorSpace=original.colorSpace;texture.wrapS=original.wrapS;texture.wrapT=original.wrapT;
   texture.magFilter=original.magFilter;texture.minFilter=original.minFilter;texture.generateMipmaps=original.generateMipmaps;texture.needsUpdate=true;maps.push(texture);
  }
 }
 root.userData.hermitIdle={time:0,meshes,face,maps};
 return root;
}
let blinkTextures;
function loadBlinkTextures(){
 return blinkTextures??=Promise.all(['half','closed'].map(frame=>new T.TextureLoader().loadAsync(new URL('./assets/hermit-blink-'+frame+'-v1.png?v='+HERMIT_MODEL.version,import.meta.url).href))).catch(()=>[]);
}
export async function loadHermitModel(palette='wind'){
 const [gltf,maps]=await Promise.all([new GLTFLoader().loadAsync(new URL('./assets/'+HERMIT_MODEL.file+'?v='+HERMIT_MODEL.version,import.meta.url).href),loadBlinkTextures()]);
 return prepareHermitModel(gltf,palette,maps);
}
