import {bridgeVillageBlocks,bridgeVillageClearance,bridgeVillageGrade,bridgeVillagePathDistance,bridgeVillagePrecinct} from './wind-village-layout.mjs?v=windVillage1';
// All points use the existing wind atlas metres. Render and collision share
// these anchors; the unified world converts them with a pure translation.
const p=(x,z)=>Object.freeze({x,z});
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
 stop('ridge-teahouse','峠の茶屋',192,138,2.10,[5.2,4.3],
  [p(184.8,138),p(188,138),p(190.5,139.2)],p(190.5,139.2),[
   solid('wind-tea-house',193,135.85,3.6,2.6),
   solid('wind-tea-bench',195.0,139.7,1.35,.45),
   solid('wind-tea-table',194.9,138.8,.65,.65),
   solid('wind-tea-host',191.95,138.35,.55,.55),
   solid('wind-tea-rock',196.5,137.1,.90,.72),
   solid('wind-traveler',195.1,140.45,.52,.52)
  ],[
   {id:'wind-tea-host',x:191.95,z:138.35,asset:'dyer-rust',yaw:-.80},
   {id:'wind-traveler',x:195.1,z:140.45,asset:'fisher-indigo',yaw:-1.1,hat:true}
  ]),
 stop('bridge-monument','橋守の石碑',191.0,103.0,2.05,[3.2,3.3],
  [p(194.2,103),p(192.6,103.1)],p(192.6,103.1),[
   solid('wind-bridge-monument',190.8,102.1,1.05,.65),
   solid('wind-monument-rock',188.9,102.7,1.10,.76),
   solid('wind-bridge-keeper',191.1,104.22,.56,.56)
  ],[
   {id:'wind-bridge-keeper',x:191.1,z:104.22,asset:'mill-keeper',geometryAsset:'fisher-indigo',yaw:1.2}
  ])
]);
export const WIND_STOP_TREES=Object.freeze([
 {x:178.4,z:153.0,kind:'pine',sx:3.35,sy:3.75,sz:3.02,angle:.7},
 {x:196.1,z:134.4,kind:'pine',sx:3.12,sy:3.6,sz:2.9,angle:1.1},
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
  approach:p(187.3,137.12),sign:Object.freeze({x:188.28,z:135.88,arrows:Object.freeze([[1,0],[-.60,-.80]])})}),
 Object.freeze({id:'wind-dosojin-island',variant:'seated',x:215.3,z:54.15,yaw:.19,w:.94,d:.69,r:2.4,
  approach:p(215.3,55.35)})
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
 let d=bridgeVillagePathDistance(p);for(const s of WIND_STOPS)if(Math.abs(p.z-s.z)<12)for(let i=1;i<s.path.length;i++)d=Math.min(d,segment(p,s.path[i-1],s.path[i]));return d;
}
export function stopDistance(p,s){return Math.hypot((p.x-s.x)/s.pad[0],(p.z-s.z)/s.pad[1]);}
export const stopClearance=p=>bridgeVillageClearance(p)||WIND_STOPS.some(s=>stopDistance(p,s)<1.08)||stopPathDistance(p)<1.65||dosojinSolids.some(s=>Math.hypot(p.x-s.x,p.z-s.z)<Math.max(s.w,s.d)*.75+.18);
// The tea settlement is protected as a precinct, not a few circles on the
// road. Include its hillside shoulder and the actual connecting footpath.
export function teaPrecinctSafe(p){
 const tea=WIND_STOPS[1],dx=(p.x-tea.x)/9.0,dz=(p.z-tea.z)/8.0;
 if(dx*dx+dz*dz<=1)return true;
 return tea.path.slice(1).some((q,i)=>segment(p,tea.path[i],q)<3.0);
}
export const stopSafe=p=>bridgeVillagePrecinct(p)||teaPrecinctSafe(p)||WIND_STOPS.some(s=>stopDistance(p,s)<1.28)||stopPathDistance(p)<1.1;
export const stopBlocks=(p,r=0)=>bridgeVillageBlocks(p,r)||WIND_STOP_SOLIDS.some(b=>Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r);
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
 {id:'wind-tea-host',x:191.95,z:138.35,r:2.0},
 {id:'wind-traveler',x:195.1,z:140.45,r:1.7},
 {id:'wind-bridge-monument',x:190.8,z:102.1,r:2.0},
 {id:'wind-bridge-keeper',x:191.1,z:104.22,r:1.8}
].map(Object.freeze));


