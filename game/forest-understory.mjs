// Shared painted bamboo, sasa and brush. Camera-facing curved cards in world metres.
import * as T from './assets/three.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=walkAssist1';
import {regionalClearance} from './sawane-regional-tree.mjs?v=cameraClear1';
const profiles={"bamboo-0":{"a":0.4629,"p":0.4796,"base":0.329},"bamboo-1":{"a":0.7812,"p":0.5053,"base":0.29},"bamboo-2":{"a":0.8457,"p":0.3749,"base":0.203},"sasa-0":{"a":1.5311,"p":0.4829,"base":0.322},"sasa-1":{"a":1.6244,"p":0.5099,"base":0.675},"sasa-2":{"a":1.5459,"p":0.477,"base":0.347},"bush-0":{"a":2.3704,"p":0.5044,"base":0.809},"bush-1":{"a":1.4414,"p":0.5001,"base":0.756},"bush-2":{"a":1.9277,"p":0.4489,"base":0.872},"bush-3":{"a":2.3188,"p":0.6246,"base":0.519},"mushroom-0":{"a":1.4463,"p":0.417,"base":0.5},"mushroom-1":{"a":1.2019,"p":0.4895,"base":0.5},"mushroom-2":{"a":1.6,"p":0.4455,"base":0.5},"leaf-pile":{"a":1.7415,"p":0.3834,"base":0.5},"twig-pile":{"a":2.0984,"p":0.537,"base":0.5},"grass-clump":{"a":1.8963,"p":0.443,"base":0.5},"jizo-0":{"a":0.6328,"p":0.4979,"base":0.5},"jizo-1":{"a":0.6745,"p":0.499,"base":0.5},"jizo-2":{"a":1.094,"p":0.4769,"base":0.5}};
export function undergrowthContacts(plants){return plants.filter(p=>!p.kind.startsWith('bamboo')).map(p=>({x:p.x,z:p.z,rx:Math.max(.23,p.h*(p.kind.startsWith('bush')?.67:.43)),rz:Math.max(.18,p.h*.36),spread:.28,strength:.18}));}
const textures=new Map();
function texture(kind){if(!textures.has(kind)){const map=typeof document==='undefined'?new T.Texture():new T.TextureLoader().load(new URL('./assets/forest-plant-'+kind+'.webp?v=forestFloor1',import.meta.url).href);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;textures.set(kind,map);}return textures.get(kind);}
export function mountUnderstorySprites(scene,plants,name,{textureFor=texture}={}){
 const group=new T.Group(),buckets=new Map();group.name=name;
 for(const q of plants){const s=profiles[q.kind];if(!s)continue;const tall=q.kind.startsWith('bamboo'),flip=!q.kind.startsWith('jizo')&&Math.sin(q.x*9.1+q.z*4.7)>.1;
  // Fit both axes together to the established root footprint, preserving the painted silhouette.
  const h=tall?Math.min(q.h,Math.max(.40,q.radius*2.35)/(s.a*s.base)):q.h;
  const w=tall?h*s.a:(q.width??h*s.a);
  const profile={tile:0,standalone:true,w,h,pivot:flip?1-s.p:s.p,reversed:flip,bend:tall?.16:.12,lift:0,columns:tall?5:3,rows:tall?5:3};
  const surface=crownSurface(q,profile);surface.anchor=[q.x,q.y,q.z,tall?h:Math.max(h,w)];
  if(!buckets.has(q.kind))buckets.set(q.kind,[]);buckets.get(q.kind).push(surface);
 }
 for(const [kind,surfaces] of buckets){const m=displayComposedTrees(surfaces,textureFor(kind),name+'-'+kind);if(!m)continue;if(kind.startsWith('bamboo'))regionalClearance(m,surfaces);else if(kind.startsWith('bush')||kind.startsWith('sasa'))regionalClearance(m,surfaces,false,0,true);m.userData.canopyCameraFacing.value=1;group.add(m);}
 scene.add(group);return group;
}
