// Reuse Sawane's painted leaf cards. A single alpha-tested batch for a
// patch retains per-plant roots for the existing shared coastal wind.
import * as T from './assets/three.mjs';
import {fitBankPlants} from './sawane-painted.mjs?v=rockPaint1';
export function windPaintedPlants(plants,map,wind,name,limit=150){
 if(!map||!plants.length)return null;
 const pos=[],uv=[],rgb=[],anchors=[];let material=null;
 for(const p of plants.slice(0,limit)){
  const o=fitBankPlants([p],map,1);if(!o)continue;
  const g=o.geometry,a=g.attributes.position.count;
  pos.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);rgb.push(...g.attributes.color.array);
  for(let i=0;i<a;i++)anchors.push(p.x,p.y,p.z,p.h);
  g.dispose();if(material)o.material.dispose();else material=o.material;
 }
 if(!pos.length)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeBoundingSphere();
 const o=new T.Mesh(g,material);o.name=name;o.userData.paintedPlants=true;wind?.grass(o,anchors);return o;
}
