import {regionalSlope} from './regional-bedrock.mjs?v=regionalRock1';
import {landEdgeFences,gateWingFences,fenceBlocks} from './local-settlement-boundary.mjs?v=localFences1';
import {markedReach,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';
import {crossesLine} from './contact-line.mjs?v=contactLine1';
import {PIER,LAKE_BOAT,PIER_LOOK,FAR_PIER,FAR_LOOK,FAR_STONE,FAR_EXIT,farDockHeight,farDockHalfWidth,onFarPier,farPath} from './lake-voyage.mjs?v=partyPolish1';
export {PIER,LAKE_BOAT,PIER_LOOK} from './lake-voyage.mjs?v=partyPolish1';
import {FISHER_POS,residentTarget} from './lake-residents.mjs?v=walkAssist1';

// Meters; X east, Z south. The creek detour rejoins the hamlet road.
export const ROAD=[[-17,9,3.8],[-13,5,4.2],[-10,1,4.1],[-8,-3,3.4],[-6,-9,2.35],[-6,-16,2.25],[-5,-21,1.68],[-1,-25,1.28],[-1,-34,1.32],[1,-38,1.55]];
export const LOCAL_GATE=Object.freeze({x:-6,z:-8.55});
export const LOCAL_START=Object.freeze({x:-6,z:-10.25});
// The bridge shot belongs inside the map. The field crossing uses the actual
// southwest roadhead, with a short landing in the direction of the lane.
export const LAKE_FRONT_GATE=Object.freeze({x:ROAD[0][0],z:ROAD[0][1]});
const intoLake=[ROAD[1][0]-LAKE_FRONT_GATE.x,ROAD[1][1]-LAKE_FRONT_GATE.z];
export const LAKE_FRONT_IN=Object.freeze(intoLake.map(v=>v/Math.hypot(...intoLake)));
export const LAKE_FRONT_START=Object.freeze({
 x:LAKE_FRONT_GATE.x+1.8*LAKE_FRONT_IN[0],z:LAKE_FRONT_GATE.z+1.8*LAKE_FRONT_IN[1]
});

// All rooms have south-facing doors together with reachable, level approaches.
export const LAKE_PLOTS=Object.freeze([
 {id:'tea',title:'湖畔の茶店',x:-3.82,z:-32.2,w:3.25,d:2.15,h:1.94,y:1.40,from:[-1,-30.3,1.31]},
 {id:'inn',title:'湖畔の宿',x:-9.85,z:-27.75,w:3.8,d:2.6,h:1.97,y:1.66,from:[-1.85,-24.25,1.37]},
 {id:'home',title:'漁師の家',x:0.75,z:-37.45,w:2.7,d:2.25,h:1.74,y:1.49,from:[-1,-33.85,1.34]},
 {id:'gear',title:'鉄灯の兵具屋',x:-8.7,z:-17.35,w:3.08,d:2.16,h:1.91,y:2.31,from:[-6,-16,2.25]},
].map(lakePlot));
// The cottages reuse village carpentry and the existing home-study floor plans.
export const LAKE_COTTAGES=Object.freeze([
 {id:'cedar-home',title:'里の農家',x:-2.7,z:-7.6,w:2.62,d:1.89,h:1.63,y:2.64,from:[-7.0,-4.65,3.12]},
 {id:'plaster-home',title:'機織りの家',x:-14.1,z:-22.90,w:2.95,d:2.02,h:1.70,y:1.75,from:[-13,-17.5,2.0]},
].map(lakePlot));
export const LAKE_ROOM_PLOTS=Object.freeze([...LAKE_PLOTS,...LAKE_COTTAGES]);
// Prior door anchors retained only for saved room/recovery snapshots.
export const PREVIOUS_LAKE_DOORS=Object.freeze({
 inn:Object.freeze({x:-6.85+3.8*.2,z:-27.75+2.6*.5+.075+.63}),
 gear:Object.freeze({x:-9.65+3.08*.2,z:-17.35+2.16*.5+.075+.63}),
 'cedar-home':Object.freeze({x:-9.58+2.62*.2,z:-8.40+1.89*.5+.075+.63}),
 'plaster-home':Object.freeze({x:-8.48+2.95*.2,z:-22.90+2.02*.5+.075+.63})
});

function lakePlot(p){
 const x=p.x+p.w*.2,front=p.z+p.d*.5+.075,z=front+.63;
 return Object.freeze({...p,door:Object.freeze({x,z,front}),path:[p.from,[x,z+.35,p.y-.075],[x,front,p.y-.045]]});
}

// Reserve the view of every south-facing door from the fixed walking camera.
// This is a scenery clearance limit only; never a new collision boundary.
export function lakeDoorViewClear(x,z,r=0){
 return LAKE_ROOM_PLOTS.every(({door})=>{
  const dz=Math.max(0,Math.min(8.6,z-door.z));
  return Math.hypot(x-(door.x-.26*dz), (z-door.z-dz))>1.12+r;
 });
}
export const MILL_HOUSE=Object.freeze({x:-.65,z:-18.85,w:3.55,d:2.65,h:1.75});
export const SIDE=[[-8,-3,3.4],[-12,-4.8,3.04],[-14,-8,2.65],[-14,-13,2.25],[-13,-17.5,2.0],[-9,-21,1.77],[-5,-21,1.68]];
export const LANDING={x:-16,z:7.9},RIDGE={x:-11.4,z:2.6},HAMLET={x:-.9,z:-31.5,r:1.35},STONE={x:-12.55,z:-7.2,r:.9},OBSERVE={x:-3.38,z:-18.1,r:1.18};
// Lane shoulder before the house eaves; leave the center of the lane clear.
export const VILLAGER=FISHER_POS;
export const lakeReturn={x:-17.22,z:9.22},enterLake={x:18.70,z:-9.91},returnFromLake={x:17.64,z:-8.37};
export const WATER=.29,RESTORED_WATER=1.04;
export const lakeWaterLevel=restored=>restored?RESTORED_WATER:WATER;
export const bounds={w:-34.0,e:34,n:-39,s:12};
// The flooded lake remains; a dry stripe below the timbers marks its usual level.
export const pierHeight=x=>PIER.top-.052*Math.max(0,1.24-x);
export const onPier=(x,z,r=0)=>x>=PIER.start&&x<=PIER.end-r&&Math.abs(z-PIER.z)<=PIER.width/2-r;
export const pierClearing=(x,z,gap=0)=>x>=PIER.start-.95-gap&&x<=PIER.end+gap&&Math.abs(z-PIER.z)<PIER.width/2+gap;
export const grid=soft=>soft?.65:.49;
export const origin=[-35,-61];
const clip=x=>Math.max(0,Math.min(1,x)),ease=(lo,hi,t)=>{const k=clip((t-lo)/(hi-lo));return k*k*(3-2*k);};
const bell=(x,z,a,b,w,d)=>Math.exp(-((x-a)**2/w**2+(z-b)**2/d**2));
function nearest(x,z,line){
 let d=Infinity,y=0;
 for(let i=1;i<line.length;i++){
  const [a,b,c]=line[i-1],[u,v,w]=line[i],p=u-a,q=v-b,f=clip(((x-a)*p+(z-b)*q)/(p*p+q*q));
  const k=Math.hypot(x-a-p*f,z-b-q*f);
  if(k<d){d=k;y=c+(w-c)*f;}
 }
 return {d,y};
}
export const streamZ=x=>-13.3-.43*(x+6)+.65*Math.sin((x+6)*.245);
// The upstream pool opens on the far side of the old bridge. Keep the old
// river course and village water levels unchanged; the reach has a level bed.
export const MIZUCHI_POOL=Object.freeze({x:-29.2,z:streamZ(-29.2),r:3.5});
export const MIZUCHI_LOOK=Object.freeze({x:-29.2,z:1.85,r:1.12});
export const MIZUCHI_TRAIL=Object.freeze([[-14,-8,2.65],[-16.5,-6.0,2.48],[-19.5,-3.25,2.62],[-22.4,-1.30,2.78],[-25.5,.38,2.98],[-28.2,1.85,3.12],[-29.2,1.85,3.14]].map(Object.freeze));
export const poolInfluence=x=>Math.exp(-((x-MIZUCHI_POOL.x)**2/3.55**2))*(1-ease(-25.45,-24.10,x));
export const streamY=(x,restored=false)=>Math.max(lakeWaterLevel(restored),WATER+.060*Math.max(0,7-Math.max(x,-27.4)));
export const streamWidth=x=>.79+.18*(.5+.5*Math.sin(.55*x))+2.48*poolInfluence(x);
export const flow=(x,restored=false)=>!restored&&x>-2.2&&x<2.3?-.72:1-.77*poolInfluence(x);
export function lakeEdge(x,z){
 const u=(x-13)/13.8,v=(z+27)/13,a=Math.atan2(v,u);
 return (Math.hypot(u,v)-(1+.077*Math.sin(3*a+.7)+.051*Math.cos(5*a)))*13;
}
export const BRIDGES=[{x:-6,h:2.29,width:1.88,slope:.014},{x:-14,h:2.454,width:1.57,slope:.085}].map(p=>({...p,z:streamZ(p.x),length:4.38}));
export const LAKE_BRIDGE_RAIL=Object.freeze({inset:.064,halfWidth:.047,halfSpan:2.104});
export const deckAt=(x,z,r=0)=>BRIDGES.find(b=>Math.abs(x-b.x)<b.width/2-r&&Math.abs(z-b.z)<b.length/2+.003-r);
export function terrain(x,z){
 const a=nearest(x,z,ROAD),side=nearest(x,z,SIDE),up=nearest(x,z,MIZUCHI_TRAIL),b=side.d<up.d?side:up,road=a.d<b.d?a:b;
 let access={d:Infinity,y:0},terrace=null;
 if(x>-17&&x<3&&z<-4&&z>-39)for(const plot of LAKE_ROOM_PLOTS){
  const path=nearest(x,z,plot.path);if(path.d<access.d)access=path;
  const gap=Math.max(Math.abs(x-plot.x)-plot.w*.5,Math.abs(z-plot.z)-plot.d*.5);
  if(gap<1.02&&(!terrace||gap<terrace.gap))terrace={gap,y:plot.y};
 }
 const edge=lakeEdge(x,z),stream=x<6.8?Math.abs(z-streamZ(x)):100,width=streamWidth(x);
 const rise=4.3*bell(x,z,-14,4,12,14)+5.4*bell(x,z,-30,-12,9,15)+9.4*bell(x,z,-26,-40,12,16)+7.8*bell(x,z,17,-53,26,12)+9.5*bell(x,z,34,-22,11,19)+2*bell(x,z,7,5,13,6);
 const wild=.91+rise+2.0*bell(x,z,-29,5.4,6,5)*ease(1.35,4,up.d)+.20*Math.sin(x*.39+z*.21)+.16*Math.cos(z*.56-x*.24)+.12*Math.cos(x*.24+z*.77),t=ease(.8,5.5,road.d);
 let y=road.y*(1-t)+wild*t;
 const blend=1-ease(.40,1.18,access.d);
 y+=(access.y-y)*blend;
 if(terrace)y+=(terrace.y-y)*(1-ease(.14,.90,terrace.gap));
 const lake=clip((edge+.62)/2.05);
 y=y*lake+(WATER+.31*edge-.14)*(1-lake);
 // Reserve the existing fisher-house approach as a raised dry landing, even
 // after the lake recovers. Taper into the natural bank and leave the pier
 // and water's horizontal extent otherwise unchanged.
 const home=LAKE_PLOTS.find(p=>p.id==='home');
 if(Math.abs(x-home.x)<4.6&&Math.abs(z-home.z)<4.8&&edge>.20){
  const approach=nearest(x,z,home.path).d;
  const shorePad=Math.max(Math.abs(x-home.x)-home.w*.5,Math.abs(z-home.z)-home.d*.5);
  const cover=Math.max(1-ease(.78,1.45,approach),1-ease(.04,.66,shorePad))*ease(.20,.28,edge);
  y+=Math.max(0,RESTORED_WATER+.25-y)*cover;
 }

 if(stream<width+1.18){
  const pool=poolInfluence(x),k=ease(width*(.70+.20*pool),width+1.18,stream);
  const depth=.48+.65*pool,n=stream/Math.max(.01,width);
  const bottom=(1-pool)*(-.48+.16*stream)+pool*(-depth+(depth+.06)*n*n);
  y=y*k+(streamY(x)+bottom)*(1-k);
 }
 // The east landing is a small cut in the steep bank, with a gradual
 // trail rising inland. Preserve the existing basin and western village.
 const farD=Math.abs(z-FAR_PIER.z);
 const farBlend=(1-ease(2.3,7.2,farD))*ease(25.95,27.20,x)*(1-ease(33.3,37.4,x));
 const farY=1.29+.18*Math.max(0,x-FAR_PIER.end)+.055*Math.max(0,farD-1.6)**2;
 y+=(farY-y)*farBlend;
 // The widened dock overlaps the former steep hillside. Its entire physical
 // footprint (including the flare) needs clearance from the rendered bed,
 // not just the trail center. Reserve a mesh-cell apron so even the coarse
 // terrain triangles cannot cut through the planks. Lower highs only; the
 // existing submerged bed, lake level and natural side slopes are retained.
 const dockDistance=Math.hypot(Math.max(0,FAR_PIER.start-x,x-FAR_PIER.end),Math.max(0,farD-farDockHalfWidth(x)));
 if(dockDistance<5.5){
  const clearance=farDockHeight(Math.min(x,FAR_PIER.end))-.16+.14*Math.max(0,x-FAR_PIER.end);
  // Rise progressively into the adjacent hillside rather than producing a
  // narrow near-vertical strip at the end of the cleared dock footprint.
  const shoulder=Math.max(0,dockDistance-1.08);
  const cutWeight=1-ease(4.3,5.5,dockDistance);
  y-=Math.max(0,y-(clearance+.92*shoulder**1.8))*cutWeight;
 }
 const springX=MIZUCHI_POOL.x-2.15,springBank=streamZ(springX)-streamWidth(springX);
 const springRock=bell(x,z,springX+.12,springBank-.62,.67,1.55)*.87;
 const poolRock=Math.max(springRock,z<streamZ(x)?poolInfluence(x)*ease(width+.12,width+.98,stream)*(1-ease(width+2.7,width+4.7,stream))*.92:0);
 return {y,edge,stream,width,road:x>26.9&&x<34.0?Math.min(a.d,farD):a.d,detour:b.d,oldTrail:up.d,access:access.d,rise,poolRock};
}
export const deckHeight=(b,z)=>b.h+(z-b.z)*b.slope;
export function floorAt(x,z,cell){
 const d=deckAt(x,z);if(d)return deckHeight(d,z);
 if(onPier(x,z))return pierHeight(x);
 if(onFarPier(x,z))return farDockHeight(x);
 const [ox,oz]=origin,a=ox+Math.floor((x-ox)/cell)*cell,b=oz+Math.floor((z-oz)/cell)*cell;
 const u=(x-a)/cell,v=(z-b)/cell,A=terrain(a,b).y,C=terrain(a+cell,b+cell).y;
 return u>=v?A*(1-u)+terrain(a+cell,b).y*(u-v)+C*v:A*(1-v)+terrain(a,b+cell).y*(v-u)+C*u;
}
function terrainWalkable(x,z,r=.16,restored=false){
 if(x<bounds.w+r||x>bounds.e-r||z<bounds.n+r||z>bounds.s-r)return false;
 if(x>17){return restored&&(onFarPier(x,z,r)||farPath(x,z,r));}
 // The deck exists under the handrails too, but only its actual opening is walkable.
 if(BRIDGES.some(b=>Math.abs(z-b.z)<LAKE_BRIDGE_RAIL.halfSpan+r&&[-1,1].some(side=>Math.abs(x-b.x-side*(b.width*.5-LAKE_BRIDGE_RAIL.inset))<LAKE_BRIDGE_RAIL.halfWidth+r)))return false;
 if(deckAt(x,z,r)||onPier(x,z,r))return true;
 for(const [a,b] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
  const p=terrain(x+a,z+b);
  if(p.edge<.28||(restored&&p.edge<2.7&&p.y<RESTORED_WATER+.08)||p.stream<p.width+.37||p.rise>4.35&&Math.min(p.road,p.detour,p.access)>2.7||x<-24&&nearest(x+a,z+b,MIZUCHI_TRAIL).d>2.25)return false;
  // As on the foothill, near-vertical terrain is not walking ground,
  // even if the old region mask treats its stream bank as open land.
  if(regionalSlope('lake',terrain,x+a,z+b).slope>1.0)return false;
 }
 return true;
}
// The front threshold is the real directed contact line, not the roadhead.
export const LAKE_FRONT_LINE=Object.freeze({x:LAKE_FRONT_GATE.x+LAKE_FRONT_IN[0]*.55,z:LAKE_FRONT_GATE.z+LAKE_FRONT_IN[1]*.55});
const lakeGateWings=gateWingFences(LAKE_FRONT_LINE,LAKE_FRONT_IN,1.50,[2.85,4.65],p=>terrainWalkable(p.x,p.z,.02,true));
let lakeFenceCache;
export function lakeLocalFenceSegments(){
 if(!lakeFenceCache)lakeFenceCache=Object.freeze([...landEdgeFences(bounds,['north','south'],(inside,outside)=>{
  const t=terrain(outside.x,outside.z);
  return terrainWalkable(inside.x,inside.z,.02,true)&&t.edge>.40&&t.stream>t.width+.40&&!pierClearing(outside.x,outside.z,.7);
 },(x,z)=>terrain(x,z).y),...lakeGateWings]);
 return lakeFenceCache;
}
export function walkable(x,z,r=.16,restored=false){
 return terrainWalkable(x,z,r,restored)&&!fenceBlocks(lakeLocalFenceSegments(),x,z,r);
}
export function stepLake(p,dx,dz,len,obstacles,restored=false){
 const n=Math.max(1,Math.ceil(len/.05)),u=dx*len/n,v=dz*len/n,valid=(x,z)=>walkable(x,z,.16,restored)&&!obstacles?.blocks(p.x,p.z,x,z);
 let actual=0;
 for(let i=0;i<n;i++){
  let x=p.x+u,z=p.z+v;
  if(!valid(x,z)){
   if(Math.abs(u)>.00001&&valid(x,p.z))z=p.z;
   else if(Math.abs(v)>.00001&&valid(p.x,z))x=p.x;
   else break;
  }
  actual+=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;
 }
 return actual;
}
export function lakeCrossing(zone,p){
 return zone==='field'?Math.hypot(p.x-enterLake.x,p.z-enterLake.z)<.50:zone==='lake'&&Math.hypot(p.x-lakeReturn.x,p.z-lakeReturn.z)<.51;
}
const at=(p,a,r)=>Math.hypot(p.x-a.x,p.z-a.z)<(r??a.r);
// Cross the top of the front steps, not a proximity circle around the house.
export function crossedLakeRoom(from,to){
 return LAKE_ROOM_PLOTS.find(({door})=>crossesLine(from,to,{x:door.x,z:door.front+.43},[0,-1],.38));
}
export function lakeAction(p,expanded=false,positions,restored=false,face,clear){
 const inspect=(a,look=a)=>markedReach(p,a,MARK_REACH.lake,face,a.r,look,clear);
 if(restored&&onFarPier(p.x,p.z)&&inspect(FAR_LOOK))return {id:'boat-return',label:'舟に乗る'};
 if(restored&&at(p,FAR_STONE))return {id:'far-trace',label:'石を調べる'};
 if(inspect(MIZUCHI_LOOK,{x:MIZUCHI_LOOK.x,z:MIZUCHI_LOOK.z-.82}))return {id:'mizuchi-pool',label:'淵を調べる'};
 if(inspect(OBSERVE))return {id:'upstream',label:'水の流れを調べる'};
 const person=residentTarget(p,expanded,positions);
 if(person)return {id:person.id,label:'話す'};
 if(inspect(PIER_LOOK)&&onPier(p.x,p.z))return restored?{id:'boat-cross',label:'舟に乗る'}:{id:'pier-boat',label:'舟を見下ろす'};
 if(at(p,STONE))return {id:'petal-stone',label:'石を調べる'};
}
