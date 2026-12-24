// The fixed-camera review uses the actual approved Blender forms, reduced and
// posed at export. ELD1 is a tiny little-endian mesh with no runtime dependencies.
import * as T from './assets/three.mjs';
import {celActor} from './character-cel.mjs?v=contactGrade1';

export const reviewSpawn=Object.freeze({x:7.1,z:-5.55});
export {inkCast as cast,toonCast} from './valley-placements.mjs';

export function decodeElder(buffer){
 const view=new DataView(buffer);
 if(buffer.byteLength<12||view.getUint32(0,false)!==0x454c4431)throw new Error('Missing ELD1 mesh header');
 const n=view.getUint32(4,true),k=view.getUint32(8,true),at=12+18*n;
 if(!n||n>65535||!k||k%3!==0||at+2*k!==buffer.byteLength)throw new Error('Invalid ELD1 mesh length');
 const positions=new Float32Array(buffer,12,3*n), normals=new Int8Array(buffer,12+12*n,3*n), colors=new Uint8Array(buffer,12+15*n,3*n), indices=new Uint16Array(buffer,at,k);
 for(const a of indices)if(a>=n)throw new Error('Invalid ELD1 index');
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 geometry.setAttribute('normal',new T.BufferAttribute(normals,3,true));
 geometry.setAttribute('color',new T.BufferAttribute(colors,3,true));
 geometry.setIndex(new T.BufferAttribute(indices,1));
 geometry.computeBoundingSphere();
 return geometry;
}

export function elderAsset(key,version='astra'){
 return version==='before'?key:version==='previous'?key+'-proportions':key+'-astra';
}
export async function loadValleyCast(version='astra'){
 return Object.fromEntries(await Promise.all([['farmer','m'],['host','f']].map(async ([role,key])=>{
  const asset=elderAsset(key,version);
  const response=await fetch(new URL('./assets/valley-elder-'+asset+'.bin',import.meta.url));
  if(!response.ok)throw new Error('Could not load valley cast: '+role);
  return [role,decodeElder(await response.arrayBuffer())];
 })));
}

export function placeValleyElder(geometry,formId=3,soft=false){
 const root=new T.Group(),actor=celActor(geometry,formId,soft);
 root.add(actor);
 return {root,update(_t,glance){actor.rotation.y=glance*.6;}};
}
