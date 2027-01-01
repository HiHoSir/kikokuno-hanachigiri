import {innerIsletTerrain,innerIsletWalkable,innerDetourBlocks,hermitBankDistance,hermitBankHeight} from './inner-detours.mjs?v=coastShoulder1';
import {forestAccessNear,forestPlantationProxy} from './forest-local-field-site.mjs?v=forestDungeon1';
import {WOODWORK_FIELD_SITE} from './woodwork-field-site.mjs?v=woodworkVillage1';
import {landEdgeFences,gateWingFences,fenceBlocks} from './local-settlement-boundary.mjs?v=localFences1';
import {naturalBedrockExposure,ROCK_FACE_BLOCK_THRESHOLD} from './natural-bedrock.mjs?v=cliffPass1';
import {BRIDGE_FIELD_HOUSES,EAST_PORT_FIELD_HOUSES,BRIDGE_FIELD_SITE,EAST_PORT_FIELD_SITE,fieldSettlementOccupied,fieldSettlementFence,fieldSettlementClearance,WEST_FIELD_SETTLEMENT_SITES,FIELD_SETTLEMENT_SITES,restoreFieldSettlementPosition,fieldSettlementBench} from './field-settlement.mjs?v=fieldAudit1';
import {marineTerrain,marinePlantAllowed,marineStoneBlocks} from './marine-coast.mjs?v=regionalRock1';
import {FOREST_BRIDGE,forestBridgeCoordinates,forestRegionTerrain,forestBridgeAt,forestBridgeHeight,forestLandmarkBlocks,forestScenicClearance} from './forest-region.mjs?v=fieldAudit1';
import {INNER_PORTS,forestPierAt,forestLandingWalkable} from './inner-sea-route.mjs?v=fieldAudit1';
import {futureIslandTerrain} from './world-island-outlines.mjs?v=fieldAudit1';
import {EAST_PORT,EAST_PORT_GATE,EAST_PORT_HARBOR_GATE,EAST_PORT_TREES,EAST_PORT_SHRINE,eastPortShrineGrade,eastPortShrineSurface,eastPortPathDistance,eastPortClearance,eastPortBlocks,eastPortGrade,eastPortFieldOccupied,eastPortGateFence} from './east-port-layout.mjs?v=villageLife1';
import {bridgeVillagePrecinct,bridgeVillageClearance,bridgeVillageBlocks,bridgeVillagePathDistance} from './wind-village-layout.mjs?v=villageLife1';
// The existing western field is not replaced. This is an additional regional
// terrain directly adjoining the restored western broad-field exit.
import * as A from './world-expedition-model.mjs?v=worldAtlasMain1';
import {COASTS} from './world-expedition-geography.mjs?v=worldAtlas2';
import {geography as oldGeography,overlandWalkable,overlandFloor,overlandGrid,WORLD_EAST_LIMIT,createTerrainVertexCache} from './overland.mjs?v=fieldAudit1';
import {EARTH_NEXT_RETURN,EARTH_WIND_JOIN,EARTH_WIND_START,WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
import {WIND_STOPS,WIND_NORTHWEST_TRAIL,WIND_STOP_TREES,WIND_DOSOJIN,stopClearance,stopBlocks,stopGrade,stopPathDistance} from './wind-road-stops.mjs?v=villageLife1';
export {WIND_STOPS};
const clamp=(x)=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const pt=(x,z)=>Object.freeze({x,z}),ap=A.artPoint;
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const hash=(i,j)=>{const n=Math.sin(i*71.169+j*37.411)*43758.545;return n-Math.floor(n);};
const segment=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);};
const polyDistance=(p,ps)=>{let inside=false,d=Infinity;for(let i=0,j=ps.length-1;i<ps.length;j=i++){
 const a=ps[i],b=ps[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)inside=!inside;d=Math.min(d,segment(p,a,b));}
 return inside?d:-d;};
// Rounded, irregular coastal envelope based on the approved hatched joining region.
const corridor=[[145,151],[155,149],[160,141],[166,137],[169,127],[175,119],[179,108],[181,100],[181,94],[184,87],[191,86],[197,86],[202,93],[203,101],[199,109],[195,116],[198,125],[203,133],[198,143],[193,151],[186,159],[180,166],[175,174],[168,179],[158,179],[150,179],[145,171]].map(([x,z])=>pt(x,z));
const island=COASTS.wind.map(([x,z])=>pt(x*A.UNIT,z*A.UNIT));
export {WEST_REGION_OFFSET}; // translated preserved terrain, never rescaled
const atlasBridgeLength=dist(A.BRIDGE.a,A.BRIDGE.b),bridgeU=(A.BRIDGE.b.x-A.BRIDGE.a.x)/atlasBridgeLength,bridgeV=(A.BRIDGE.b.z-A.BRIDGE.a.z)/atlasBridgeLength;
const bridgeGate=BRIDGE_FIELD_SITE.north,bridgeExtend=1.5;
// Keep the approved axis, waterline and eastern landing. Shorten only the
// old western continuation underneath the village, leaving .90m of proper
// deck approach behind the gate so its angled corners also meet the bank.
const bridgeWestAnchor=pt(bridgeGate.x+bridgeU*(bridgeExtend-.90),bridgeGate.z+bridgeV*(bridgeExtend-.90));
const bridgeWestReturn=pt(bridgeGate.x+bridgeU*1.10,bridgeGate.z+bridgeV*1.10);
export const WIND_BRIDGE=Object.freeze({...A.BRIDGE,a:bridgeWestAnchor,width:1.45,extend:bridgeExtend,decorate:true});
const {a,b}=WIND_BRIDGE;
const unit=(p,q)=>{const d=dist(p,q);return [(q.x-p.x)/d,(q.z-p.z)/d];};
// Existing windfield coordinates remain valid for previous saves. The new
// short road joins the exact old broad-field gate under a pure translation.
export const WIND_ENTRY=pt(161,165),WIND_START=pt(164,165);
export const WIND_JOIN_GATE=EARTH_WIND_JOIN;
export const WIND_JOIN_START=EARTH_WIND_START;
const OLD_EDGE=WORLD_EAST_LIMIT+WEST_REGION_OFFSET.x;
export const WIND_JOIN_ROAD=Object.freeze([WIND_JOIN_GATE,WIND_JOIN_START,pt(152,165.2),pt(156,165),WIND_ENTRY,WIND_START]);
const joinSegments=WIND_JOIN_ROAD.slice(1).map((q,i)=>[WIND_JOIN_ROAD[i],q]);
const joinDistance=p=>Math.min(...joinSegments.map(([a,b])=>segment(p,a,b)));
export const WIND_LOCAL_GATE=pt(6,-10.8),WIND_LOCAL_BACK=pt(5.65,-9.25);
export const WIND_VILLAGE=ap(638,115),WIND_SHRINE=EAST_PORT_SHRINE.approach,WIND_LOOKOUT=ap(579,135),WIND_DOCK=A.DOCKS.wind;
export const WIND_PIER=Object.freeze({a:pt(WIND_DOCK.x+.4,WIND_DOCK.z),b:pt(WIND_DOCK.x+5.5,WIND_DOCK.z),width:.86,y:1.02});
export function windPierAt(p,r=0){return p.x>=WIND_PIER.a.x+r&&p.x<=WIND_PIER.b.x-r&&Math.abs(p.z-WIND_PIER.a.z)<=WIND_PIER.width-r;}
const TERRAIN_ROADS=Object.freeze([
 WIND_JOIN_ROAD,
 [WIND_START,pt(168,164),pt(175,156),pt(184,146),pt(186,126),pt(191,111),pt(195,101),a,b,ap(620,128),WIND_VILLAGE,WIND_DOCK],
 [ap(620,128),ap(610,143),WIND_LOOKOUT],
 [WIND_VILLAGE,ap(625,101),ap(642,94),WIND_SHRINE],
 [WIND_VILLAGE,ap(634,135),ap(645,140),ap(650,128),WIND_DOCK],
 [WIND_DOCK,pt(WIND_DOCK.x+4.8,WIND_DOCK.z)],
 ].map(Object.freeze));
const ORIGINAL_GRADE_ROADS=Object.freeze([
 TERRAIN_ROADS[0],
 Object.freeze([WIND_START,pt(168,164),pt(175,156),pt(184,146),pt(185.65,129.5)]),
 Object.freeze([pt(195.55,93.4),a,b,pt(211.1,59),pt(213.1,57.8),pt(214.4,57.8)]),
 Object.freeze([pt(211.1,59),pt(207.7,57.8),WIND_LOOKOUT])]);
const allRoads=TERRAIN_ROADS;
export const WIND_ROADS=Object.freeze([
 WIND_JOIN_ROAD,
 Object.freeze([WIND_START,pt(168,164),pt(175,156),pt(184,146),pt(186,126),pt(191,111),pt(195,101),BRIDGE_FIELD_SITE.south]),
 Object.freeze([bridgeWestReturn,b,EAST_PORT_GATE.back,EAST_PORT_GATE.field]),
 Object.freeze([EAST_PORT_GATE.back,pt(208.5,59),pt(205.85,59.0),pt(204.1,58.8),WIND_LOOKOUT]),
 Object.freeze([EAST_PORT_HARBOR_GATE.field,EAST_PORT_HARBOR_GATE.back,pt(221.5,60.65),pt(224.65,58.2),pt(227.25,55.1),INNER_PORTS.wind.pier.a,INNER_PORTS.wind.board]),
 WIND_NORTHWEST_TRAIL
]);
const fieldRoads=WIND_ROADS;
const fieldSegments=fieldRoads.flatMap(row=>row.slice(1).map((p,i)=>[row[i],p]));
const fieldRoadDistance=p=>Math.min(...fieldSegments.map(([a,b])=>segment(p,a,b)));
const northwestSegments=WIND_NORTHWEST_TRAIL.slice(1).map((q,i)=>[WIND_NORTHWEST_TRAIL[i],q]);
const northwestDistance=p=>p.x<160||p.x>194||p.z<119||p.z>149?Infinity:Math.min(...northwestSegments.map(([a,b])=>segment(p,a,b)));
const segments=[...allRoads, ...ORIGINAL_GRADE_ROADS].flatMap(row=>row.slice(1).map((p,i)=>[row[i],p]));
function roadDistance(p){let d=Infinity;for(const [a,b] of segments)d=Math.min(d,segment(p,a,b));return d;}
const [bu,bv]=unit(a,b),length=dist(a,b);
export function bridgeCoordinates(p){const x=p.x-a.x,z=p.z-a.z;return {along:x*bu+z*bv,side:-x*bv+z*bu};}
export function windBridgeAt(p,r=0){const {along,side}=bridgeCoordinates(p);return along>=-WIND_BRIDGE.extend+r&&along<=length+WIND_BRIDGE.extend-r&&Math.abs(side)<=WIND_BRIDGE.width-r;}
// world-expedition-scene builds continuous side rails at ±1.36, with
// post caps centred at ±1.37 and .22 wide. Treat their full envelope as
// solid, even over land; only the longitudinal ends of the deck are open.
const WIND_RAIL=Object.freeze({coordinates:bridgeCoordinates,ux:bu,uz:bv,start:-WIND_BRIDGE.extend,end:length+WIND_BRIDGE.extend,inner:1.26,outer:1.48});
 // forest-landscape-scene uses posts .13 wide centred .09 in from the deck sides.
const FOREST_RAIL=Object.freeze({coordinates:forestBridgeCoordinates,ux:FOREST_BRIDGE.ux,uz:FOREST_BRIDGE.uz,start:-FOREST_BRIDGE.halfLength+.075,end:FOREST_BRIDGE.halfLength-.075,inner:FOREST_BRIDGE.halfWidth-.09-.065,outer:FOREST_BRIDGE.halfWidth-.09+.065});
function bridgeRailBlocks(p,rail,r=.16){
 const {along,side}=rail.coordinates(p),s=Math.abs(side);
 return along>=rail.start-r&&along<=rail.end+r&&s>=rail.inner-r&&s<=rail.outer+r;
}

const gauss=(x,z,h)=>h[2]*Math.exp(-(((x-h[0])/h[3])**2+((z-h[1])/h[4])**2));
const hills=[[154,156,6,10,12],[177,151,7,8,12],[174,126,10,8,16],[194,122,5.2,6,12],[190,98,5,6,7]];
const ridge=(x,z)=>hills.reduce((s,h)=>s+gauss(x,z,h),0);
const oldBounds=p=>p.x>=27&&p.x<=175&&p.z>=109&&p.z<=214;
const oldSample=p=>{if(!oldBounds(p))return null;return oldGeography(p.x-WEST_REGION_OFFSET.x,p.z-WEST_REGION_OFFSET.z,false,true);};
function rawWindTerrain(x,z){
 const p={x,z},near=p.x>=140&&p.x<=245&&p.z>=28&&p.z<=185;
 const mainRoad=near&&!(p.x>214.9&&p.x<242&&p.z>33&&p.z<71)?roadDistance(p):Infinity,oldRoad=Math.min(mainRoad,near?stopPathDistance(p):Infinity,near?bridgeVillagePathDistance(p):Infinity,near?eastPortPathDistance(p,true):Infinity),trail=near?northwestDistance(p):Infinity,road=Math.min(oldRoad,trail),bridge=windBridgeAt(p),o=oldSample(p),join=near?joinDistance(p):Infinity;
 const joining=join<4.0&&x>=WIND_JOIN_GATE.x-1&&x<=WIND_START.x;
 const c=near?polyDistance(p,corridor):-40,i=near?polyDistance(p,island):-40;
 const detail=.38*Math.sin(.69*x+.53*z)+.18*Math.cos(1.12*z-.36*x);
 const signed=Math.max(c,i)+detail;
 const old=o?.s??-40;
 // On the neighbouring established island, sample the actual preserved data.
 // This terrain is reached through its existing map entrance, not a duplicate.
 const outline=futureIslandTerrain(x,z),future=outline?.outlineIsland==='forest'?forestRegionTerrain(x,z,outline):outline;
 if(future&&future.shore>signed&&future.shore>old&&future.shore>(innerIsletTerrain(x,z)?.shore??-Infinity))return future;
 const islet=innerIsletTerrain(x,z);if(islet&&islet.shore>Math.max(signed,old,future?.shore??-Infinity))return islet;
 const shore=Math.max(signed,old);
 const region=i>c?'wind':'corridor';
 if(old>0&&((joining&&x<=OLD_EDGE)||(!joining&&old>signed))){
  const oldRoad=Math.min(o.road,o.east,o.side,joining?join:Infinity),lake=o.l<0;
  return {x,z,shore:old,region:'preserved',kind:lake?'lake':'land',y:o.y+hermitBankHeight(x,z,old),road:oldRoad,forest:lake?0:.50*smooth(.25,3.5,oldRoad),ridge:0,crack:0,ravine:0,bridge};
 }
 if(shore<=0)return {x,z,shore,region:'sea',kind:'sea',y:Math.max(-5,shore*.38-.025),road,forest:0,ridge:0,crack:0,ravine:0,bridge};
 let hill=region==='wind'?Math.max(0,A.terrain(x,z,2).y-.9):ridge(x,z);
 const path=1-smooth(.9,3.4,road),oldPath=1-smooth(.9,3.4,oldRoad),wave=.28*Math.sin(x*.29+z*.17)+.20*Math.cos(z*.38-x*.21),low=.78+.18*Math.sin(x*.12-z*.09);
 // The secluded NW trail follows a broad, shallow saddle rather than a
 // narrow trench between tall ground walls. Preserve the original profile
 // outside the detour and the existing land/sea contour at the beach.
 const saddle=(1-smooth(1.7,8.8,trail))*Number(region==='corridor');
 const hillProfile=hill*(1-oldPath*.90);
 const shapedHill=hillProfile*(1-saddle)+Math.min(.78,hillProfile)*saddle;
 let y=(.45+low+wave+shapedHill)*smooth(0,3.2,shore)+shore*.10*(1-smooth(0,3.2,shore));
 // Near the entry and bridge, terrain grades to the walkable built deck.
 const bank=Math.min(dist(p,a),dist(p,b));
 const grade=(1-smooth(1.15,6.5,bank))*smooth(.35,1.5,shore);
 y=y*(1-grade)+WIND_BRIDGE.y*grade;
 if(old>0&&signed>0){
  const blend=smooth(0,5,signed-old);
  y=o.y*(1-blend)+y*blend;
 }
 // New street only, beyond the old playable east edge. Meet the literal
 // old surface height at the edge, then grade down to the existing wind
 // entrance without changing the rest of the peninsula.
 if(joining&&x>OLD_EDGE&&x<WIND_ENTRY.x+1.2){
  const start=oldGeography(WORLD_EAST_LIMIT,z-WEST_REGION_OFFSET.z,false,true).y;
  const f=smooth(OLD_EDGE,WIND_ENTRY.x,x),end=.93+.06*Math.sin((z-WIND_ENTRY.z)*.3);
  const gradeY=start*(1-f)+end*f,weight=(1-smooth(1.35,3.9,join))*(1-smooth(WIND_ENTRY.x,WIND_ENTRY.x+1.2,x));
  y=y*(1-weight)+gradeY*weight;
 }
 // The joins have real hill shoulders; no invisible movement rails.
 y=stopGrade(p,y,mainRoad,shore);
 if(region==='wind')y=eastPortShrineGrade(p,eastPortGrade(p,y,shore,true),shore);
 const forest=clamp((.33+.46*smooth(1.3,5,hill)+.13*Math.sin(.18*x-.15*z))*(1-path)*smooth(.75,4,shore));
 return {x,z,shore,region,kind:'land',y,road,forest,crack:0,ridge:0,ravine:0,bridge};
}
export function windTerrain(x,z){
 const t=rawWindTerrain(x,z);
 // The preserved west already applies the shared marine relief in geography.
 if(t.region==='preserved'||t.region==='inner-islet')return t;
 const coast=marineTerrain(t.kind==='land'?{...t,y:t.y+hermitBankHeight(x,z,t.shore)}:t);
 let y=coast.kind==='land'&&coast.shore>.8&&!windBridgeAt({x,z},-.25)?fieldSettlementBench(FIELD_SETTLEMENT_SITES,{x,z},coast.y):coast.y;
 // Real pier support: reserve the width plus one full terrain-grid apron.
 // This only cuts high ground; the existing sea and signed coastline stay put.
 const pier=INNER_PORTS.wind.pier,clearance=Math.hypot(Math.max(0,pier.a.x-x,x-pier.b.x),Math.max(0,Math.abs(z-pier.a.z)-pier.width));
 if(clearance<3.8){
  const cap=pier.y-.105+.21*Math.max(0,clearance-1.1)**2;
  y-=Math.max(0,y-cap)*(1-smooth(3.0,3.8,clearance));
 }
 return y===coast.y?coast:{...coast,y};
}
export const WIND_GRID_CHUNK=25,WIND_GRID_SEGMENTS=25;
function terrainFloor(p,height){
 const x=Math.floor(p.x),z=Math.floor(p.z),u=p.x-x,v=p.z-z;
 const h00=height(x,z),h10=height(x+1,z),h01=height(x,z+1),h11=height(x+1,z+1);
 return u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v);
}
// Wind field terrain has no mutable story-height input. Both camera and
// movement see the identical rendered triangular lattice, including coasts.
const windVertexHeight=createTerrainVertexCache((x,z)=>windTerrain(x,z).y);
export function windGroundFloor(p){return terrainFloor(p,windVertexHeight);}

// Full-size village coordinates are independent of the compact field symbol.
// Anchor the map's shoreline to both field gates. Beyond the eastern gate,
// follow the direction of the real harbor road, not the old harbor coastline.
const EWG=EAST_PORT_GATE,EHG=EAST_PORT_HARBOR_GATE;
const eastScaleX=(EHG.field.x-EWG.field.x)/(EHG.exit.x-EWG.exit.x),eastScaleZ=.5;
const eastShear=(EHG.field.z-EWG.field.z-eastScaleZ*(EHG.exit.z-EWG.exit.z))/(EHG.exit.x-EWG.exit.x);
export function eastPortFieldPoint(p){
 const ahead=Math.max(0,p.x-EHG.exit.x),bend=ahead*smooth(0,4,ahead);
 return {x:EWG.field.x+(p.x-EWG.exit.x)*eastScaleX,z:EWG.field.z+(p.z-EWG.exit.z)*eastScaleZ+(p.x-EWG.exit.x)*eastShear-2*eastShear*bend};
}
const eastLocalCache=new Map();
export function eastPortLocalTerrain(x,z){
 const key=x+','+z,integer=Number.isInteger(x)&&Number.isInteger(z);
 if(integer&&eastLocalCache.has(key))return eastLocalCache.get(key);
 const p={x,z},q=eastPortFieldPoint(p),source=windTerrain(q.x,q.z),old=windTerrain(x,z),shore=source.shore/eastScaleZ;
 let result;
 if(source.kind!=='land'||shore<=0)result={...source,x,z,shore,bridge:false,road:Infinity,y:Math.min(-.025,source.y/eastScaleZ),forest:0};
 else{
  // Preserve the already approved graded courtyards and house foundations
  // on old dry ground; new land uses the actual field relief at local scale.
  const preserve=smooth(.30,1.65,old.shore)*smooth(.15,1.2,shore);
  const base=eastPortShrineGrade(p,eastPortGrade(p,source.y,shore),shore);
  const y=(base+(old.y-base)*preserve)*smooth(0,.55,shore);
  const road=Math.min(eastPortPathDistance(p),x>=EHG.exit.x?segment(p,EHG.exit,{x:EHG.exit.x+24,z:EHG.exit.z}):Infinity),forest=clamp(Math.max(old.forest,source.forest)*smooth(.75,3.5,shore)*smooth(.9,2.8,road));
  result={...source,x,z,region:'wind',bridge:false,shore,y,road,forest};
 }
 if(integer){if(eastLocalCache.size>16000)eastLocalCache.clear();eastLocalCache.set(key,result);}
 return result;
}
export function eastPortGroundFloor(p){return terrainFloor(p,(x,z)=>eastPortLocalTerrain(x,z).y);}

export function windFloor(p){
 if(windBridgeAt(p))return WIND_BRIDGE.y;
 if(windPierAt(p))return WIND_PIER.y;
 if(forestPierAt(p))return INNER_PORTS.forest.pier.y;
 if(forestBridgeAt(p))return forestBridgeHeight(p);
 return eastPortShrineSurface(p,windGroundFloor(p));
}
export const WIND_LANDMARKS=Object.freeze([
 {id:'wind-village',kind:'village',name:'橋守の村・東側',...EAST_PORT_GATE.field},
 {id:'wind-shrine',kind:'shrine',name:'風の社',...WIND_SHRINE},
 {id:'wind-cape',kind:'lookout',name:'風見の岬',...WIND_LOOKOUT},
 {id:'wind-dock',kind:'port',name:'船着場',...WIND_DOCK}
].map(Object.freeze));
export const WIND_STRUCTURES=Object.freeze([...BRIDGE_FIELD_HOUSES,...EAST_PORT_FIELD_HOUSES,...WOODWORK_FIELD_SITE.houses].filter(q=>windTerrain(q.x,q.z).shore>1.2));
export const WIND_TREE_SPACING=3.4;
export function windTreeSite(i,j,local=false){
 const fixed=[...WIND_STOP_TREES,...(local?EAST_PORT_TREES:[])].find(q=>Math.floor(q.x/WIND_TREE_SPACING)===i&&Math.floor(q.z/WIND_TREE_SPACING)===j);
 if(fixed)return {...fixed,y:local==='east-port'?eastPortFloor(fixed):windFloor(fixed)};
 const x=(i+.18+.64*hash(i,j))*WIND_TREE_SPACING,z=(j+.18+.64*hash(j,i+37))*WIND_TREE_SPACING;
 if(x<25||x>370||z<10||z>230)return null;
 const t=local==='east-port'?eastPortLocalTerrain(x,z):local?windTerrain(x,z):windFieldTerrain(x,z);
 if((local?(bridgeVillageClearance({x,z})||eastPortClearance({x,z})):fieldSettlementClearance({x,z},1.1))||stopClearance({x,z})||t.region==='preserved'||t.kind!=='land'||t.shore<1.55||t.road<(t.region==='forest'?2.05:2.55)||t.forest<.25||hash(i+17,j)>t.forest*(t.region==='forest'?1.15:.94))return null;
 if(!marinePlantAllowed(x,z,t.shore)||t.region==='forest'&&forestScenicClearance({x,z}))return null;
 if(WIND_LANDMARKS.some(q=>dist(q,{x,z})<3.5)||WIND_STRUCTURES.some(q=>dist(q,{x,z})<Math.max(q.w,q.d)*.65+1.1)||dist({x,z},WIND_ENTRY)<3.0||windBridgeAt({x,z},-1.0))return null;
 const k=hash(i+13,j+9),h=t.region==='forest'?4.85+2.35*k:2.85+1.65*k,coast=t.shore<6.2;
 if(local&&((x>170&&x<206&&z>104&&z<134&&fenceBlocks(bridgeLocalFenceSegments(),x,z,.40))||(x>211&&x<236&&z>32&&z<73&&fenceBlocks(eastPortLocalFenceSegments(),x,z,.40))))return null;
 return {x,z,y:local==='east-port'?eastPortFloor({x,z}):windFloor({x,z}),kind:t.region==='forest'?(forestPlantationProxy(x,z)?'cedar':k<.80?'maple':k<.94?'cedar':'pine'):(coast||k<.42?'pine':k<.78?'cedar':'maple'),sx:h*(t.region==='forest'?1.14:.86),sy:h,sz:h*.81,angle:k*6.28};
}
export const WIND_ROCK_SPACING=5.2;
export function windRockSite(i,j,local=false){
 const x=(i+.2+.6*hash(i,85+j))*WIND_ROCK_SPACING,z=(j+.2+.6*hash(j,83+i))*WIND_ROCK_SPACING,t=local==='east-port'?eastPortLocalTerrain(x,z):local?windTerrain(x,z):windFieldTerrain(x,z);
 if((local?(bridgeVillageClearance({x,z})||eastPortClearance({x,z})):fieldSettlementClearance({x,z},1.0))||stopClearance({x,z})||!['corridor','wind','forest'].includes(t.region)||t.kind!=='land'||t.road<3.35||t.shore<.90||hash(i+77,j)>.55)return null;
 if(t.region==='forest'&&(forestLandmarkBlocks({x,z},.68)||forestAccessNear(x,z)))return null;
 if(WIND_LANDMARKS.some(q=>dist(q,{x,z})<3.2)||WIND_STRUCTURES.some(q=>dist(q,{x,z})<2.5)||dist(WIND_ENTRY,{x,z})<4||windBridgeAt({x,z},-.8))return null;
 const k=hash(i+51,j),r=.32+.71*k;
 if(local&&((x>170&&x<206&&z>104&&z<134&&fenceBlocks(bridgeLocalFenceSegments(),x,z,r*.83+.08))||(x>211&&x<236&&z>32&&z<73&&fenceBlocks(eastPortLocalFenceSegments(),x,z,r*.83+.08))))return null;
 return {x,z,y:(local==='east-port'?eastPortFloor({x,z}):windFloor({x,z}))-.06,r,kind:t.shore<3.3?'bank':'moss',sx:r,sy:r*(.65+.22*k),sz:r*.80,angle:k*6.28,tone:.87+.13*k};
}
function propsBlock(p,r,field=true,localZone=null){
 if(stopBlocks(p,r)||marineStoneBlocks(p,r,q=>localZone==='east-port'?eastPortLocalTerrain(q.x,q.z):windTerrain(q.x,q.z)))return true;
 const ri=Math.floor(p.x/WIND_ROCK_SPACING),rj=Math.floor(p.z/WIND_ROCK_SPACING);
 for(let a=ri-1;a<=ri+1;a++)for(let b=rj-1;b<=rj+1;b++){
  const x=(a+.2+.6*hash(a,85+b))*WIND_ROCK_SPACING,z=(b+.2+.6*hash(b,83+a))*WIND_ROCK_SPACING;
  if(dist(p,{x,z})<1.15+r){const rock=windRockSite(a,b,localZone??!field);if(rock&&dist(p,rock)<rock.r+r)return true;}
 }

 if(field&&WIND_STRUCTURES.some(q=>Math.abs(p.x-q.x)<q.w*.56+r&&Math.abs(p.z-q.z)<q.d*.56+r))return true;
 const i=Math.floor(p.x/WIND_TREE_SPACING),j=Math.floor(p.z/WIND_TREE_SPACING);
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const x=(a+.18+.64*hash(a,b))*WIND_TREE_SPACING,z=(b+.18+.64*hash(b,a+37))*WIND_TREE_SPACING;
  if(dist(p,{x,z})<.34+r){const tree=windTreeSite(a,b,localZone??!field);if(tree&&dist(p,tree)<.34+r)return true;}
 }
 return false;
}
// Physical occupancy only: do not use the player's land-only walkability
// when a water-dwelling enemy is placed on the sea surface.
export const windWaterObstacles=Object.freeze({blocks(ox,oz,x,z,r=.16){
 const n=Math.max(1,Math.ceil(Math.hypot(x-ox,z-oz)/.35));
 for(let i=0;i<=n;i++){
  const p={x:ox+(x-ox)*i/n,z:oz+(z-oz)*i/n};
  if(propsBlock(p,r)||bridgeRailBlocks(p,WIND_RAIL,r)||bridgeRailBlocks(p,FOREST_RAIL,r)||
    eastPortFieldOccupied(p,r)||bridgeVillageFieldOccupied(p,r)||fieldSettlementFence(EAST_PORT_FIELD_SITE,p,r)||fieldSettlementFence(BRIDGE_FIELD_SITE,p,r)||fieldSettlementOccupied(WOODWORK_FIELD_SITE,p,r)||fieldSettlementFence(WOODWORK_FIELD_SITE,p,r)||forestLandmarkBlocks(p,r))return true;
 }
 return false;
}});
// Match the same 1m triangle vertices used by the world terrain material.
// Flat rocky shores remain walkable; only exposed mountain/cliff faces
// produced by the slope-based bedrock layer are blocked.
const rockVertexCache=new Map();
function rockVertex(x,z){
 const key=x+','+z;if(rockVertexCache.has(key))return rockVertexCache.get(key);
 const t=windFieldTerrain(x,z);
 let weight=0;
 if(t.kind==='land'&&(['wind','corridor','forest'].includes(t.region)||hermitBankDistance(x,z)<2.5)){
  const dx=(windFieldTerrain(x+1,z).y-windFieldTerrain(x-1,z).y)/2,dz=(windFieldTerrain(x,z+1).y-windFieldTerrain(x,z-1).y)/2;
  weight=naturalBedrockExposure({x:x-WEST_REGION_OFFSET.x,z:z-WEST_REGION_OFFSET.z,y:t.y,dx,dz,road:t.road,shore:t.shore});
 }
 if(rockVertexCache.size>=4096)rockVertexCache.delete(rockVertexCache.keys().next().value);
 rockVertexCache.set(key,weight);return weight;
}
export function windRockFaceWeight(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b;
 const A=rockVertex(a,b),B=rockVertex(a+1,b),C=rockVertex(a,b+1),D=rockVertex(a+1,b+1);
 return u+v<=1?A*(1-u-v)+B*u+C*v:D*(u+v-1)+B*(1-v)+C*(1-u);
}
function hermitScarpFace(x,z){
 if(hermitBankDistance(x,z)>2.75||x<=150||x>=167.0||northwestDistance({x,z})<1.35)return false;
 const slope=Math.hypot((windGroundFloor({x:x+.61,z})-windGroundFloor({x:x-.61,z}))/1.22,(windGroundFloor({x,z:z+.61})-windGroundFloor({x,z:z-.61}))/1.22);
 return slope>.82;
}
const windRockFace=(x,z)=>hermitScarpFace(x,z)||windRockFaceWeight(x,z)>=ROCK_FACE_BLOCK_THRESHOLD;
// Shared field-village fence rule: natural water and steep exposed coast
// provide the boundary; do not place upright wood down rock slopes.
export function windFieldFenceFooting(x,z){
 const t=windTerrain(x,z);if(t.kind!=='land'||t.shore<.45||windBridgeAt({x,z})||windRockFace(x,z))return false;
 const dx=(windTerrain(x+.25,z).y-windTerrain(x-.25,z).y)/.5,dz=(windTerrain(x,z+.25).y-windTerrain(x,z-.25).y)/.5;
 return Math.hypot(dx,dz)<=.48;
}

export function windWalkable(x,z,r=.16){
 const p={x,z};
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<WIND_JOIN_GATE.x-.75||x>249||z<28||z>181)return false;
 if(eastPortFieldOccupied(p,r)||fieldSettlementFence(EAST_PORT_FIELD_SITE,p,r))return false;
 if(bridgeVillageFieldOccupied(p,r)||fieldSettlementFence(BRIDGE_FIELD_SITE,p,r))return false;
 if(bridgeRailBlocks(p,WIND_RAIL,r))return false;
 if(windBridgeAt(p,r)||windPierAt(p,r))return true;
 if(propsBlock(p,r))return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{
  const X=x+dx,Z=z+dz,t=windTerrain(X,Z);if(windBridgeAt({x:X,z:Z})||windPierAt({x:X,z:Z}))return true;
  if(t.region==='preserved')return joinDistance({x:X,z:Z})<2.55&&overlandWalkable(X-WEST_REGION_OFFSET.x,Z-WEST_REGION_OFFSET.z,0,false,true);
  if(!['wind','corridor'].includes(t.region)||t.kind!=='land'||t.tidePool||t.shore<.32)return false;
  return !windRockFace(X,Z)&&(t.y<8.2||t.road<2.2);
 });
}
export function walkWind(p,u,v,len,obstacles){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(len)||len<=0)return 0;u/=mag;v/=mag;
 const n=Math.max(1,Math.ceil(len/.10)),dx=u*len/n,dz=v*len/n;let d=0;
 const ok=(x,z)=>windWalkable(x,z)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}d+=dist(p,{x,z});Object.assign(p,{x,z});}
 return d;
}

export const VILLAGE_GATES=Object.freeze({
 southField:BRIDGE_FIELD_SITE.south,southInside:pt(185.65,127.8),southExit:pt(185.65,130),
 northField:BRIDGE_FIELD_SITE.north,northInside:pt(190.8,109.2),northExit:pt(190.8,108),
 southReturn:pt(195,97.0),northReturn:bridgeWestReturn
});
const villageGateFence=(p,g,r)=>Math.abs(p.z-g.z)<.12+r&&Math.abs(p.x-g.x)>1.85-r&&Math.abs(p.x-g.x)<19+r;
export const bridgeVillageFieldOccupied=(p,r=0)=>fieldSettlementOccupied(BRIDGE_FIELD_SITE,p,r);
// Field proxy mutes internal village paths only; actual height, coast and walking terrain are unchanged.
export function windFieldTerrain(x,z){
 const t=windTerrain(x,z),p={x,z};
 if(t.region==='forest'&&fieldSettlementClearance(p))return {...t,forest:0};
 if(!['wind','corridor'].includes(t.region))return t;
 const formerVillage=x>173&&x<207&&z>85&&z<131,formerPort=x>213&&x<242&&z>33&&z<72;
 if(!formerVillage&&!formerPort)return t;
 if(fieldSettlementClearance(p)){
  // Paint the actual connecting street and entrances, not a large bare yard.
  if(fieldSettlementOccupied(EAST_PORT_FIELD_SITE,p)||EAST_PORT_FIELD_SITE.lane.some(q=>dist(q,p)<1.3)){
   const lane=EAST_PORT_FIELD_SITE.lane,road=Math.min(...lane.slice(1).map((q,i)=>segment(p,lane[i],q)),Math.max(0,dist(p,EAST_PORT_FIELD_SITE.plaza)-.88),...EAST_PORT_FIELD_SITE.houses.map(h=>Math.max(0,Math.abs(h.x-p.x)-h.w*.52,Math.abs(h.z-p.z)-h.d*.52)));
   return {...t,road,forest:0};
  }
  return {...t,road:0,forest:0};
 }
 const road=Math.min(fieldRoadDistance(p),stopPathDistance(p));
 return {...t,road,forest:Math.max(t.forest,.34*smooth(1.6,3.6,road)*smooth(1,4,t.shore))};
}
export function localWindPaintTerrain(x,z,east=false){
 const t=east?eastPortLocalTerrain(x,z):windTerrain(x,z);
 if(!['wind','corridor'].includes(t.region)||t.kind!=='land')return t;
 const path=east?eastPortPathDistance:bridgeVillagePathDistance;
 const continuation=east&&x>=EHG.exit.x?segment({x,z},EHG.exit,{x:EHG.exit.x+24,z:EHG.exit.z}):Infinity;
 const d=Math.min(path({x,z}),continuation),road=Math.min(12,Math.max(0,d*1.43+.10*Math.sin(x*2.3+z*1.9)));
 const vegetation=clamp((road-1.4)/2.4)*clamp((t.shore-1.4)/3);
 return {...t,road,forest:Math.max(t.forest,vegetation*.42)};
}
const localRockCache=new Map();
function localRockVertex(x,z){
 const key=x+','+z;if(localRockCache.has(key))return localRockCache.get(key);
 const t=localWindPaintTerrain(x,z);
 let p=0;
 if(t.kind==='land'){
  const dx=(windTerrain(x+1,z).y-windTerrain(x-1,z).y)/2,dz=(windTerrain(x,z+1).y-windTerrain(x,z-1).y)/2;
  p=naturalBedrockExposure({x:x-WEST_REGION_OFFSET.x,z:z-WEST_REGION_OFFSET.z,y:t.y,dx,dz,road:t.road,shore:t.shore});
 }
 if(localRockCache.size>=4096)localRockCache.delete(localRockCache.keys().next().value);localRockCache.set(key,p);return p;
}
export function bridgeVillageRockFaceWeight(x,z){
 const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,A=localRockVertex(a,b),B=localRockVertex(a+1,b),C=localRockVertex(a,b+1),D=localRockVertex(a+1,b+1);
 return u+v<=1?A*(1-u-v)+B*u+C*v:D*(u+v-1)+B*(1-v)+C*(1-u);
}
function bridgeVillageTerrainWalkable(x,z,r=.16,positions){
 const p={x,z};if(!Number.isFinite(x)||!Number.isFinite(z)||x<177+r||x>198-r||z<106.8+r||z>131+r||villageGateFence(p,VILLAGE_GATES.southExit,r)||villageGateFence(p,VILLAGE_GATES.northExit,r)||bridgeVillageBlocks(p,r,positions)||propsBlock(p,r,false))return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{const t=windTerrain(x+dx,z+dz);return t.kind==='land'&&!t.tidePool&&t.shore>.32&&(t.y<8.2||t.road<2.2)&&bridgeVillageRockFaceWeight(x+dx,z+dz)<ROCK_FACE_BLOCK_THRESHOLD});
}
let bridgeSideCache;
export function bridgeLocalFenceSegments(){
 if(!bridgeSideCache){
  const segments=[];
  for(const gate of [VILLAGE_GATES.southExit,VILLAGE_GATES.northExit])for(const sign of [-1,1]){
   const start=1.85+.24,point=d=>({x:gate.x+sign*d,z:gate.z}),valid=q=>{const t=windTerrain(q.x,q.z);return t.kind==='land'&&t.shore>=.45&&t.y<=8.2&&bridgeVillageRockFaceWeight(q.x,q.z)<ROCK_FACE_BLOCK_THRESHOLD;};
   for(let d=start;d<19;d+=.65){
    const a=point(d),b=point(d+.65),m=point(d+.325);
    if([a,b,m].every(valid))segments.push({a,b});
   }
  }
  bridgeSideCache=Object.freeze(segments);
 }
 return bridgeSideCache;
}
export function bridgeVillageWalkable(x,z,r=.16,positions){
 return bridgeVillageTerrainWalkable(x,z,r,positions)&&!fenceBlocks(bridgeLocalFenceSegments(),x,z,r);
}
// The west entrance already forms the eastern village's real landward
// boundary. Keep its natural shore entirely open to the existing dry land.
let eastGateCache;
export function eastPortLocalFenceSegments(){
 if(!eastGateCache){
  const g=EAST_PORT_GATE,valid=q=>{const t=eastPortLocalTerrain(q.x,q.z);return t.kind==='land'&&t.shore>=.45&&t.y<=8.2;};
  const west=gateWingFences(g.exit,[1,0],g.halfWidth,[g.exit.z-34,71.2-g.exit.z],valid);
  const east=gateWingFences(EHG.exit,[1,0],EHG.halfWidth,[EHG.exit.z-34,71.2-EHG.exit.z],valid);
  const bound={w:g.exit.x,e:EHG.exit.x,n:34,s:71.2};
  const sides=landEdgeFences(bound,['north','south'],(a,b)=>valid(a)&&valid(b),(x,z)=>eastPortGroundFloor({x,z}));
  eastGateCache=Object.freeze([...west,...east,...sides]);
 }
 return eastGateCache;
}
export function eastPortWalkable(x,z,r=.16,positions){
 const p={x,z};if(!Number.isFinite(x)||!Number.isFinite(z)||x<212.7+r||x>236-r||z<34+r||z>71.2-r||eastPortGateFence(p,r)||eastPortBlocks(p,r,positions)||fenceBlocks(eastPortLocalFenceSegments(),x,z,r))return false;
 if(propsBlock(p,r,false,'east-port'))return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{const q={x:x+dx,z:z+dz},t=eastPortLocalTerrain(q.x,q.z);return t.region==='wind'&&t.kind==='land'&&!t.tidePool&&t.shore>.32&&t.y<8.2;});
}
export function eastPortFloor(p){return eastPortShrineSurface(p,eastPortGroundFloor(p));}
export function walkEastPort(p,u,v,len,obstacles,positions){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(len)||len<=0)return 0;
 const n=Math.max(1,Math.ceil(len/.095)),dx=u/mag*len/n,dz=v/mag*len/n;let moved=0;
 const ok=(x,z)=>eastPortWalkable(x,z,.16,positions)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}moved+=dist(p,{x,z});Object.assign(p,{x,z});}return moved;
}
export function eastPortRoutes(zone,{lakeCrossed=false,earthResolved=false}={}){
 if(!lakeCrossed||!earthResolved)return [];
 const g=EAST_PORT_GATE,h=EAST_PORT_HARBOR_GATE,field=zone==='world'||zone==='windfield',mapPoint=p=>zone==='world'?toContinuousWorld(p):p;
 const caption=field?'橋守の村・東側':'空鏡島';
 const bridgeTip={x:b.x+bu*WIND_BRIDGE.extend,z:b.z+bv*WIND_BRIDGE.extend};
 const bridgeReturn={x:bridgeTip.x-bu*.30,z:bridgeTip.z-bv*.30};
 if(field)return [{id:'east-port-enter-bridge',at:mapPoint(bridgeTip),through:[bu,bv],halfWidth:1.13,map:'east-port',position:g.inside,forward:[1,0],caption,label:caption},
 {id:'east-port-enter',at:mapPoint(g.field),through:g.fieldThrough,halfWidth:g.field.halfWidth,map:'east-port',position:g.inside,forward:[1,0],caption,label:caption},
  {id:'east-port-enter-harbor',at:mapPoint(h.field),through:[-1,0],halfWidth:h.field.halfWidth,map:'east-port',position:h.inside,forward:[-1,0],caption,label:caption}];
 return zone==='east-port'?[{id:'east-port-exit',at:g.exit,through:[-1,0],halfWidth:g.halfWidth,map:'world',position:toContinuousWorld(bridgeReturn),forward:[-bu,-bv],caption,label:caption},
  {id:'east-port-exit-harbor',at:h.exit,through:[1,0],halfWidth:h.halfWidth,map:'world',position:toContinuousWorld(h.back),forward:[1,0],caption:'空鏡島・船着場への道',label:'船着場への道'}]:[];
}
// Legacy saves can have valid-looking footings on an isolated cliff rim
// after the geological collision update. Recover to the closest point in
// the actual connected village network, not merely the nearest dry point.
let bridgeReachable;
const RESUME_STEP=.25,RESUME_ORIGIN={x:177,z:106.8};
const resumePoint=(i,j)=>({x:RESUME_ORIGIN.x+i*RESUME_STEP,z:RESUME_ORIGIN.z+j*RESUME_STEP});
const resumeCell=p=>[Math.round((p.x-RESUME_ORIGIN.x)/RESUME_STEP),Math.round((p.z-RESUME_ORIGIN.z)/RESUME_STEP)];
function bridgeSegmentClear(a,b){
 const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.08));
 for(let i=0;i<=n;i++)if(a.z+(b.z-a.z)*i/n<VILLAGE_GATES.northExit.z+.20||!bridgeVillageWalkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;
 return true;
}
function bridgeReachableNetwork(){
 if(bridgeReachable)return bridgeReachable;
 // Four-direction flood uses a cached half-grid for each actual foot
 // sample, including the centre between adjacent nodes. Do not repeatedly
 // resample the same expensive rock/prop collision during restoration.
 const checked=new Map(),cells=new Map(),queue=[resumeCell(VILLAGE_GATES.southInside)],scheduled=new Set([queue[0].join(',')]);
 const clear=(i,j)=>{
  const key=i+','+j;if(checked.has(key))return checked.get(key);
  const p=resumePoint(i/2,j/2),ok=p.z>=VILLAGE_GATES.northExit.z+.20&&bridgeVillageWalkable(p.x,p.z);checked.set(key,ok);return ok;
 };
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i],key=a+','+b;
  if(!clear(a*2,b*2))continue;cells.set(key,resumePoint(a,b));
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const k=(a+u)+','+(b+v);if(scheduled.has(k))continue;
   if(clear((a+u)*2,(b+v)*2)&&clear(a*2+u,b*2+v)){scheduled.add(k);queue.push([a+u,b+v]);}
  }
 }
 bridgeReachable=cells;return cells;
}
export function bridgeVillageResumePosition(p){
 // Normal saves on the authored connected village lanes need no flood.
 if(p.z>=VILLAGE_GATES.northExit.z+.20&&bridgeVillageWalkable(p.x,p.z)&&bridgeVillagePathDistance(p)<1.15)return p;
 const network=bridgeReachableNetwork(),[a,b]=resumeCell(p);
 if(bridgeVillageWalkable(p.x,p.z))for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const q=network.get((a+i)+','+(b+j));
  if(q&&bridgeSegmentClear(p,q))return p;
 }
 let best=null,d=Infinity;
 for(const q of network.values()){const k=dist(p,q);if(k<d){best=q;d=k;}}
 return best??VILLAGE_GATES.southInside;
}
export function walkBridgeVillage(p,u,v,len,obstacles,permit=false,positions){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(len)||len<=0)return 0;u/=mag;v/=mag;
 const n=Math.max(1,Math.ceil(len/.095)),dx=u*len/n,dz=v*len/n;let moved=0;
 const ok=(x,z)=>bridgeVillageWalkable(x,z,.16,positions)&&!(z<VILLAGE_GATES.northExit.z+.20&&!permit&&p.z>=VILLAGE_GATES.northExit.z+.20)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}moved+=dist(p,{x,z});Object.assign(p,{x,z});}return moved;
}
export function bridgeVillageRoutes(zone,{lakeCrossed=false,earthResolved=false,windStoryFlags=0,windFlags=0}={}){
 if(!lakeCrossed||!earthResolved)return [];
 const G=VILLAGE_GATES,world=zone==='world',convert=world?toContinuousWorld:p=>p;
 const route=(id,at,through,halfWidth,map,position,forward,caption)=>({id,at,through,halfWidth,map,position,forward,caption,label:caption});
 if(world||zone==='windfield')return [
 route('bridge-village-enter-south',convert(G.southField),[0,-1],BRIDGE_FIELD_SITE.south.halfWidth,'bridge-village',G.southInside,[0,-1],'橋守の村'),
 route('bridge-village-enter-north',convert(G.northField),[0,1],BRIDGE_FIELD_SITE.north.contactHalfWidth,'bridge-village',G.northInside,[0,1],'橋守の村')];
 if(zone!=='bridge-village')return [];
 return [
 route('bridge-village-exit-south',G.southExit,[0,1],1.85,'world',toContinuousWorld(G.southReturn),[0,1],'風鳴き橋への道'),
 ...((windStoryFlags||windFlags)&4?[route('bridge-village-exit-north',G.northExit,[0,-1],1.85,'world',toContinuousWorld(G.northReturn),[0,-1],'風鳴き橋')]:[])];
}

export function windTravelOptions(zone,crossed,resolved){
 if(!crossed||!resolved)return [];
 return zone==='earthland'?[{id:'windfield-enter',at:WIND_LOCAL_GATE,through:[0,-1],halfWidth:1.25,map:'world',position:toContinuousWorld(WIND_START),forward:[1,0],label:'風鳴き橋への道',caption:'風鳴き橋への道'}]:
 [];
}
export const WIND_MODEL=Object.freeze({
 WORLD_WIDTH:A.WORLD_WIDTH,WORLD_HEIGHT:A.WORLD_HEIGHT,UNIT:A.UNIT,GRID_CHUNK:WIND_GRID_CHUNK,GRID_SEGMENTS:WIND_GRID_SEGMENTS,
 terrain:windTerrain,floor:windFloor,delta:A.delta,artPoint:A.artPoint,BRIDGE:WIND_BRIDGE,
 LAKES:[],RIVERS:[],STORM:A.STORM,STRUCTURES:WIND_STRUCTURES,TREE_SPACING:WIND_TREE_SPACING,
 treeSite:windTreeSite,LANDMARKS:WIND_LANDMARKS,DOCKS:A.DOCKS,point:A.point,regionDecor:'wind'
});

// The connected world retains its original (western) metres and origin.
// Atlas points are an authoring coordinate system only; no player teleport.
export const toWindAtlas=p=>({...p,x:p.x+WEST_REGION_OFFSET.x,z:p.z+WEST_REGION_OFFSET.z});
export const toContinuousWorld=p=>({...p,x:p.x-WEST_REGION_OFFSET.x,z:p.z-WEST_REGION_OFFSET.z});
export const inWindRegion=p=>p.x>=WORLD_EAST_LIMIT;
export function forestWalkable(p,r=.16){
 if(bridgeRailBlocks(p,FOREST_RAIL,r)||fieldSettlementOccupied(WOODWORK_FIELD_SITE,p,r)||fieldSettlementFence(WOODWORK_FIELD_SITE,p,r)||innerDetourBlocks(p,r))return false;
 if(forestBridgeAt(p,r))return true;
 if(propsBlock(p,r)||forestLandmarkBlocks(p,r))return false;
 const center=windTerrain(p.x,p.z);if(center.region!=='forest'||center.kind!=='land'||center.tidePool||center.shore<.5)return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{
  const q={x:p.x+dx,z:p.z+dz},t=windTerrain(q.x,q.z);return forestBridgeAt(q)||t.region==='forest'&&t.kind==='land'&&!t.tidePool&&t.shore>.42&&!windRockFace(q.x,q.z)&&(t.y<7.8||t.road<1.8);
 });
}
// After the small boat opens coastal exploration, the preserved mainland
// uses its real rendered landscape, not the old foot-only story rectangle.
// The same physical checks apply around its entire shoreline, including the
// previously opened hermitage headland. There are no named landing areas.
// Both terrain grids must agree that western ground is dry.
function preservedCoastalWalkable(p,r=.16){
 if(!oldBounds(p)||innerDetourBlocks(p,r))return false;
 const q=toContinuousWorld(p);
 if(WEST_FIELD_SETTLEMENT_SITES.some(s=>fieldSettlementOccupied(s,q,r)||fieldSettlementFence(s,q,r)))return false;
 const coastTerrain=a=>{
  const b=toContinuousWorld(a),t=oldGeography(b.x,b.z,false,true);
  if(a.x>OLD_EDGE){
   const actual=windTerrain(a.x,a.z);
   return {...actual,tidePool:t.tidePool||actual.tidePool};
  }
  return {x:a.x,z:a.z,kind:t.s>0&&t.l>0?'land':t.l<0?'lake':'sea',region:'preserved',shore:t.s,y:t.y,road:Math.min(t.road,t.east,t.side),tidePool:t.tidePool,reefFeature:t.reefFeature};
 };
 if(marineStoneBlocks(p,r,coastTerrain))return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{
  const x=p.x+dx,z=p.z+dz,t=coastTerrain({x,z});
  if(t.region!=='preserved'||t.kind!=='land'||t.shore<=.20||t.tidePool||t.reefFeature||t.y<=-.14)return false;
  // Use the same terrain and slope criterion as existing coastal feet;
  // the rendered grids can differ slightly at the shore's triangle edge.
  return [overlandGrid(false),overlandGrid(true)].every(grid=>{
   const h=(x,z)=>x<=OLD_EDGE?overlandFloor(x-WEST_REGION_OFFSET.x,z-WEST_REGION_OFFSET.z,grid,true):windGroundFloor({x,z});
   const slope=Math.hypot((h(x+.61,z)-h(x-.61,z))/1.22,(h(x,z+.61)-h(x,z-.61))/1.22);
   return h(x,z)>-.14&&slope<=.70;
  });
 });
}
export function continuousWalkable(x,z,r=.16,crossed=false,resolved=false,forestUnlocked=false){
 if(overlandWalkable(x,z,r,false,resolved))return true;
 if(crossed&&resolved&&forestUnlocked&&preservedCoastalWalkable(toWindAtlas({x,z}),r))return true;
 if(x<WORLD_EAST_LIMIT-.25||!crossed||!resolved)return false;
 const p=toWindAtlas({x,z});
 if(bridgeRailBlocks(p,WIND_RAIL,r)||bridgeRailBlocks(p,FOREST_RAIL,r)||fieldSettlementOccupied(WOODWORK_FIELD_SITE,p,r)||fieldSettlementFence(WOODWORK_FIELD_SITE,p,r)||innerDetourBlocks(p,r))return false;
 return windWalkable(p.x,p.z,r)||(forestUnlocked&&(forestLandingWalkable(p,r,q=>windTerrain(q.x,q.z))||forestWalkable(p,r)||innerIsletWalkable(p,r,windTerrain)));
}
// Same rendered triangular sea floor and shared dry-foot collision used by
// natural landings, steering and persisted mooring validation.
export function innerSeaTerrain(p){
 const t=windTerrain(p.x,p.z);
 // West of the join the shared scene renders the original terrain grid,
 // not windGroundFloor; check both real render densities along the coast.
 if(p.x<=OLD_EDGE&&!t.outlineIsland){
  const q=toContinuousWorld(p),g=oldGeography(q.x,q.z,false,true);
  const kind=g.s<=0?'sea':g.l<0?'lake':'land';
  const actual=marineTerrain({...t,shore:g.s,kind,y:g.y,region:kind==='land'?'preserved':kind,road:Math.min(g.road,g.east,g.side),tidePool:g.tidePool});
  return kind==='sea'?{...actual,surface:Math.max(overlandFloor(q.x,q.z,overlandGrid(false),true),overlandFloor(q.x,q.z,overlandGrid(true),true))}:actual;
 }
 return t.kind==='sea'&&t.shore>-4?{...t,surface:windGroundFloor(p)}:t;
}
export function innerSeaFootWalkable(p){
 const q=toContinuousWorld(p);return continuousWalkable(q.x,q.z,.16,true,true,true);
}
export function walkContinuous(p,u,v,len,obstacles,crossed=false,resolved=false,forestUnlocked=false){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(len)||len<=0)return 0;u/=mag;v/=mag;
 const n=Math.max(1,Math.ceil(len/.095)),dx=u*len/n,dz=v*len/n;let d=0;
 const ok=(x,z)=>continuousWalkable(x,z,.16,crossed,resolved,forestUnlocked)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}
  d+=Math.hypot(x-p.x,z-p.z);Object.assign(p,{x,z});}
 return d;
}

// A previous save can land inside a newly added stop prop. Restore to the
// closest walkable ground around that same site without moving the player
// to another island or bypassing a story gate.
export function restoreWindRoadPosition(p,legacy=false){
 const q=legacy?p:toWindAtlas(p);
 // Old layout-2 border saves stay on the field outside the new whole-site
 // boundary rather than unexpectedly enter a village.
 const settlement=restoreFieldSettlementPosition(FIELD_SETTLEMENT_SITES,q,t=>windWalkable(t.x,t.z,.16)||(!legacy&&forestWalkable(t,.16)));
 if(settlement)return legacy?settlement:toContinuousWorld(settlement);

 // Older saves could stand in the railing. Recover on the interior at
 // the same longitudinal position (and never cross a village story gate).
 for(const rail of [WIND_RAIL,FOREST_RAIL]){
  if(!bridgeRailBlocks(q,rail,.16))continue;
  const {side}=rail.coordinates(q),offset=side-Math.sign(side)*(rail.inner-.16-.025);
  const safe={x:q.x+offset*rail.uz,z:q.z-offset*rail.ux};
  if(rail===WIND_RAIL?windWalkable(safe.x,safe.z,.16):!legacy&&forestWalkable(safe,.16))return legacy?safe:toContinuousWorld(safe);
 }
 // Existing saves standing on newly impassable bedrock recover on the
 // nearest valid ground in the same region, never across a settlement gate.
 if([[0,0],[.16,0],[-.16,0],[0,.16],[0,-.16]].some(([dx,dz])=>windRockFace(q.x+dx,q.z+dz))){
  const region=windTerrain(q.x,q.z).region,valid=t=>windTerrain(t.x,t.z).region===region&&(region==='inner-islet'?!legacy&&innerIsletWalkable(t,.16,windTerrain):region==='forest'?!legacy&&forestWalkable(t):windWalkable(t.x,t.z));
  for(let d=.15;d<=8;d+=.15)for(let i=0;i<32;i++){
   const a=i*Math.PI/16,t={x:q.x+d*Math.cos(a),z:q.z+d*Math.sin(a)};
   if(valid(t))return legacy?t:toContinuousWorld(t);
  }
 }
 if(!bridgeVillagePrecinct(q)&&!bridgeVillageClearance(q)&&!WIND_STOPS.some(s=>Math.hypot(q.x-s.x,q.z-s.z)<7)&&!WIND_DOSOJIN.some(s=>Math.hypot(q.x-s.x,q.z-s.z)<2))return null;
 for(let d=.10;d<=4.0;d+=.10)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,t={x:q.x+d*Math.cos(a),z:q.z+d*Math.sin(a)};
  if(windWalkable(t.x,t.z,.16))return legacy?t:toContinuousWorld(t);
 }
 return null;
}

