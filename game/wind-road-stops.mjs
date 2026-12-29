import {bridgeVillageBlocks,bridgeVillageClearance,bridgeVillageGrade,bridgeVillagePathDistance,bridgeVillagePrecinct} from './wind-village-layout.mjs?v=frontageFix1';
// All points use the existing wind atlas metres. Render and collision share
// these anchors; the unified world converts them with a pure translation.
const p=(x,z)=>Object.freeze({x,z});
// A narrow northwest detour, on the existing corridor coast; not a new map.
export const WIND_NORTHWEST_TRAIL=Object.freeze([p(184.9,139.5),p(182.2,139.0),p(179.0,138.1),p(176.0,139.3),p(173.6,137.7),p(171.8,135.0),p(170.3,132.5),p(169.6,130.4),p(169.35,128.6)]);
export const WIND_NORTHWEST_TREASURE=p(169.2,127.7);
const solid=(id,x,z,w,d)=>Object.freeze({id,x,z,w,d});
const stop=(id,name,x,z,y,pad,path,approach,solids,people=[])=>Object.freeze({
 id,name,x,z,y,pad:Object.freeze(pad),path:Object.freeze(path),approach,solids:Object.freeze(solids),people:Object.freeze(people)
});
export const WIND_STOPS=Object.freeze([
 stop('sea-overlook','海風の岬',181,155,3.25,[3.0,3.2],
  [p(175,156),p(178,155.7),p(180.2,155.4)],p(180.2,155.4),[
   solid('wind-cape-chest',181.1,153.7,.78,.50),
   solid('wind-cape-boulder',179.8,152.6,1.50,1.10),
   solid('cape-rail-east',183.1,155.3,.18,2.5),
   solid('cape-rail-south',181.8,156.55,2.7,.18)
  ]),
 stop('bridge-monument','橋守の石碑',188.8,108.6,2.05,[1.2,1.2],
  [p(190.2,109.4),p(189.5,109.1)],p(189.5,109.1),[
   solid('wind-bridge-monument',188.7,108.6,1.05,.65),
   solid('wind-monument-rock',188.5,107.4,1.10,.76)
  ])
]);
export const WIND_STOP_TREES=Object.freeze([
 {x:178.4,z:153.0,kind:'pine',sx:3.35,sy:3.75,sz:3.02,angle:.7},
 {x:188.2,z:104.0,kind:'pine',sx:3.40,sy:3.9,sz:3.1,angle:.35},
 {x:183.0,z:105.5,kind:'pine',sx:3.25,sy:3.72,sz:2.9,angle:.40},
 {x:179.7,z:117.8,kind:'pine',sx:2.75,sy:3.45,sz:2.55,angle:.90},
 {x:180.3,z:123.6,kind:'maple',sx:3.12,sy:3.40,sz:2.85,angle:.55},
 {x:194.0,z:119.1,kind:'pine',sx:2.55,sy:3.1,sz:2.3,angle:.36}
].map(Object.freeze));
// The two actual junctions have distinct stones, placed on the verge, not
// on the path centre or at the already-authored bridge monument. These are
// ordinary exploration props: no new camera zones or encounter-safe circles.
export const WIND_DOSOJIN=Object.freeze([
 Object.freeze({id:'wind-dosojin-tea',variant:'standing',x:187.3,z:135.9,yaw:.19,w:.98,d:.72,r:2.4,
  approach:p(187.3,137.12),sign:Object.freeze({x:188.28,z:135.88,arrows:Object.freeze([[0,-1]])})}),
 Object.freeze({id:'wind-dosojin-island',variant:'seated',x:213.35,z:52.65,yaw:.19,w:.94,d:.69,r:2.4,
  approach:p(213.35,53.85)})
]);
export const WIND_DOSOJIN_MARKERS=Object.freeze(WIND_DOSOJIN.map(({id,x,z,r})=>Object.freeze({id,x,z,r})));
const dosojinSolids=WIND_DOSOJIN.flatMap(s=>[solid(s.id,s.x,s.z,s.w,s.d),...(s.sign?[solid(s.id+'-sign',s.sign.x,s.sign.z,.68,.68)]:[])]);
export const WIND_STOP_SOLIDS=Object.freeze([...WIND_STOPS.flatMap(s=>s.solids),...dosojinSolids,...WIND_STOP_TREES.map((q,i)=>solid('wind-stop-pine-'+i,q.x,q.z,.38,.38))]);
export const WIND_STOP_PEOPLE=Object.freeze(WIND_STOPS.flatMap(s=>s.people));
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const segment=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz)};
export function stopPathDistance(p){
 if(p.x<170||p.x>199||p.z<95||p.z>161)return Infinity;
 let d=Infinity;for(const s of WIND_STOPS)if(Math.abs(p.z-s.z)<12)for(let i=1;i<s.path.length;i++)d=Math.min(d,segment(p,s.path[i-1],s.path[i]));return d;
}
export function stopDistance(p,s){return Math.hypot((p.x-s.x)/s.pad[0],(p.z-s.z)/s.pad[1]);}
export const stopClearance=p=>WIND_STOPS.some(s=>stopDistance(p,s)<1.08)||stopPathDistance(p)<1.65||dosojinSolids.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<Math.max(s.w,s.d)*.75+.18);
export const teaPrecinctSafe=()=>false;
export const stopSafe=p=>WIND_STOPS.some(s=>stopDistance(p,s)<1.28)||stopPathDistance(p)<1.1;
export const stopBlocks=(p,r=0)=>WIND_STOP_SOLIDS.some(b=>Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r);
export function stopGrade(p,y,mainRoad,shore){
 if(p.x<170||p.x>200||p.z<95||p.z>161||shore<.7||mainRoad<1.15)return y;
 for(const s of WIND_STOPS){
  const d=stopDistance(p,s);if(d>1.4)continue;
  const weight=(1-smooth(.77,1.35,d))*smooth(1.15,3.25,mainRoad)*smooth(.7,2.05,shore);
  y+=(s.y-y)*weight;
 }
 return bridgeVillageGrade(p,y,mainRoad,shore);
}
export const WIND_STOP_MARKERS=Object.freeze([
 {id:'wind-sea-overlook',x:181.1,z:155.4,r:2.0},
 {id:'wind-bridge-monument',x:188.7,z:108.6,r:2.0}
].map(Object.freeze));


