import * as T from './assets/three.mjs';
import {meshData,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {appendSettlementFence} from './architecture.mjs?v=localFences1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=foregroundUnity1';
import {celMaterial} from './toon.mjs';
const material=celMaterial({vertexColors:true,side:T.DoubleSide});
export function mountLocalFence(scene,name,segments,height,soft=false){
 const chains=[];
 for(const {a,b} of segments){
  const chain=chains.at(-1);
  if(chain&&chain.length<9&&Math.hypot(chain.at(-1).x-a.x,chain.at(-1).z-a.z)<.001)chain.push(b);
  else chains.push([a,b]);
 }
 const root=new T.Group();root.name=name;root.userData.localFenceSegments=segments;
 for(const points of chains){
  const data=meshData();appendSettlementFence(data,points,height,{heightScale:.78});
  if(data.p.length)root.add(new T.Mesh(geometryFor(data),material));
 }
 scene.add(root);
 // Fade only the short scenery section that actually hides an actor.
 const update=createForegroundClearance(root.children,{soft});
 root.userData.updateFence=(t,cam,targets,h)=>update(t,cam,targets,h??height);
 return root;
}
