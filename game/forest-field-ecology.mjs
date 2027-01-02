// Habitat detail at the wide-map scale. Reuse approved forest artwork and
// existing tree roots; low vegetation and short fallen branches are scenery.
import {forestScenicClearance,forestRoadAt,forestStreamAt} from './forest-region.mjs?v=fieldAudit1';
import {forestWalkable,windFieldTerrain} from './wind-field-model.mjs?v=villageLife1';
import {undergrowthPatches} from './forest-understory-layout.mjs?v=woodlandLandmarks1';
const hash=(x,z)=>{const n=Math.sin(x*92.631+z*49.39)*43758.5453;return n-Math.floor(n);};
const BAMBOO_POCKETS=[[274.3,49.5,5.0],[280.4,59.7,4.2],[282.6,78.1,4.1],[301.5,82.1,3.6]];
export function forestBambooPartition(rows,offset={x:0,z:0}){
 const bamboo=[],other=[];
 for(const p of rows){
  const x=p.x+offset.x,z=p.z+offset.z;
  if(p.calm&&BAMBOO_POCKETS.some(([cx,cz,r])=>Math.hypot(x-cx,z-cz)<r)){
   bamboo.push({x:p.x,z:p.z,y:p.y,kind:'bamboo-'+Math.floor(hash(x,z)*3),radius:.34,h:Math.min(8.6,Math.max(5.3,p.sy*1.16))});
  }else other.push(p);
 }
 return {bamboo,other};
}
const SASA_PATCHES=[
 [274.5,49.7,2.5,2.8,8,'sasa',[.82,1.28]],[275.1,60.1,2.4,2.3,8,'sasa',[.75,1.16]],
 [279.8,64.2,2.8,2.1,8,'sasa',[.8,1.22]],[281,77.8,2.9,2.4,9,'sasa',[.8,1.30]],
 [285.3,84.5,2.7,2.4,7,'sasa',[.8,1.20]],[301.9,79.1,2.4,2.1,8,'sasa',[.8,1.24]],
 [291,43.8,2.5,2.2,6,'sasa',[.7,1.15]]
];
function naturalSite(x,z,r=.16){
 const p={x,z},t=windFieldTerrain(x,z);
 return t.region==='forest'&&t.kind==='land'&&t.shore>1.6&&forestRoadAt(x,z).d>1.65&&
  t.forest>.32&&forestStreamAt(x,z).d>1.35&&!forestScenicClearance(p)&&forestWalkable(p,r);
}
export function forestFieldUnderstory(ground,soft){
 return undergrowthPatches(SASA_PATCHES.map(p=>soft?[...p.slice(0,4),Math.ceil(p[4]*.65),...p.slice(5)]:p),(x,z)=>naturalSite(x,z)?ground({x,z}):null);
}
const LOG_PLACES=[[274.8,50.2,2.2,1.22],[275.6,60.0,2.0,-.62],[282.8,66.7,2.4,1.03],[281.5,73.5,1.8,.65],[275.5,74.5,2.0,.65],[280.0,77.1,2.35,1.38],[285.7,86.4,1.95,.82],[300.3,78.3,2.3,1.48]];
export function forestFieldFallenWood(ground){
 const out=[];
 for(const [x,z,d,angle] of LOG_PLACES){
  const half=d*.48,dx=Math.sin(angle)*half,dz=Math.cos(angle)*half;
  const safe=[{x,z},{x:x-dx,z:z-dz},{x:x+dx,z:z+dz}];
  if(safe.some(p=>!naturalSite(p.x,p.z,.1)||forestRoadAt(p.x,p.z).d<=2.2)||
   Math.abs(ground(safe[1])-ground(safe[2]))>.65)continue;
  // Short limbs in the undergrowth remain low enough to step across; no
  // new collision volume or fabricated wall along the traversable forest.
  out.push({x,z,d,w:.34,angle});
 }
 return out;
}
