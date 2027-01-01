// Common elder body and source-authored material slots. Color variations
// never recolor skin, white beard/hair, or face texture.
import * as T from './assets/three.mjs';
import {GLTFLoader} from './assets/gltf/GLTFLoader.mjs';
import {celMaterial} from './toon.mjs';
export const HERMIT_MODEL=Object.freeze({file:'hermit-shared.glb',height:1.58,version:'hermitV8',sha256:'7b2a1e741feebf109abbde23ee11d663354e3e195111eca6a9041daf7b2b0cc6'});
export const HERMIT_PALETTES=Object.freeze({
 wind:Object.freeze({}),
 forest:Object.freeze({OuterRobe:0x64713e, OuterLapel:0x77824b, CuffTrim:0xb6a886, InnerRobe:0xbaab88, Obi:0x9c8d72, ObiFold:0xc2b28e, InnerHem:0x928363, SleeveInside:0x62634a}),
 fire:Object.freeze({OuterRobe:0x9b583f, OuterLapel:0xaa6548, CuffTrim:0xbc975f, InnerRobe:0xc9a367, Obi:0xa8895e, ObiFold:0xcdb185, InnerHem:0xa17d4c, SleeveInside:0x775642}),
 spirit:Object.freeze({OuterRobe:0x705376, OuterLapel:0x806383, CuffTrim:0xa29ba8, InnerRobe:0x97929e, Obi:0x777184, ObiFold:0xa29ba9, InnerHem:0x6d6576, SleeveInside:0x5f5469})
});
export function prepareHermitModel(gltf,palette='wind'){
 const model=gltf.scene,tints=HERMIT_PALETTES[palette]??HERMIT_PALETTES.wind,mat=new Map();
 model.traverse(o=>{
  if(!o.isMesh)return;
  const convert=old=>{
   if(!mat.has(old)){
    const tint=tints[old.name],color=tint===undefined?old.color.clone():new T.Color(tint);
    const m=celMaterial({map:old.map,color,side:old.side,alphaTest:old.alphaTest,transparent:false,depthWrite:true});
    m.name=old.name;mat.set(old,m);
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
 return root;
}
export async function loadHermitModel(palette='wind'){
 const gltf=await new GLTFLoader().loadAsync(new URL('./assets/'+HERMIT_MODEL.file+'?v='+HERMIT_MODEL.version,import.meta.url).href);
 return prepareHermitModel(gltf,palette);
}
