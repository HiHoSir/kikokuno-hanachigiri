import {mountShoreWork,LAKE_SHORE_WORK} from './shore-work-props.mjs?v=satoyamaShore1';
import {riparianScatter,riparianClear,mountRiparian} from './riparian-nature.mjs?v=riparian1';
import {dryPathPaint,mountTrailMarker,walkingFootprintShade,applyWalkingFootprintShade} from './walkability-visual-cues.mjs?v=walkRead1';
import {playerObstaclePolicy} from './player-walk.mjs?v=walkAssist1';
import {cameraBuildingVolume} from './exploration-camera-clearance.mjs?v=boatCameraClear1';
import {fenceBlocks} from './local-settlement-boundary.mjs?v=localFences1';
import {mountLocalFence} from './local-settlement-fence-scene.mjs?v=fieldAudit1';
import {frontageClearance,settlementShopFrontage} from './frontage-geometry.mjs?v=villageLife1';
import {mountSettlementDaylight} from './local-settlement-light.mjs?v=settlementPolish1';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {createBatchedForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {buildingContact,rockContact} from './contact-light.mjs';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {mountNaturalRidges} from './natural-ridges.mjs?v=fieldAudit1';
import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS,ease,forestSurface} from './natural-forest.mjs?v=fieldAudit1';
import {FAR_STONE,farClear} from './lake-voyage.mjs?v=partyPolish1';
import {createRegionalWater,updateRegionalWater,paintRegionalDepth,mountSubmergedStones} from './sawane-water-surface.mjs?v=fieldAudit1';
import {mountMizuchiWaterStrike} from './mizuchi-water-strike.mjs?v=mizuchiBoss1';
import {mountFlowerBond} from './flower-bond.mjs?v=mizuchiBoss1';
import {mountMizuchiPool} from './mizuchi-encounter.mjs?v=fieldAudit1';
import {addLakeInnDetail,addLakeInnFooting,tintLakeInnGround} from './lake-inn-detail.mjs?v=fieldAudit1';
import {residentPlantingAnchors,mountLakeResidents} from './lake-residents.mjs?v=walkAssist1';
import {addLakesidePier} from './lakeside-pier.mjs?v=fieldAudit1';
import {placeShopSigns} from './shop-signs.mjs?v=gearEffects1';
import {lakeCarpentry} from './architecture.mjs?v=localFences1';
import {addRegionalUnderstory,addRegionalForestDepth} from './sawane-regional-planting.mjs?v=fieldAudit1';
import {regionalWaterQuad} from './sawane-regional-water.mjs?v=fieldAudit1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=fieldAudit1';
import {waterFinish,addMeadowPockets} from './nature-polish.mjs?v=waterSky1';
import {roadFace,pathPaint} from './nature-craft.mjs?v=rockPaint1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {makeWillowForms} from './willow-form.mjs?v=fieldAudit1';
import {makeForestCards,wetlandCards} from './tree-cards.mjs?v=treeFacing1';
import {inkTreeLibrary} from './ink-world.mjs?v=fieldAudit1';
import {celMaterial} from './toon.mjs';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {terrain,lakeEdge,walkable,floorAt,streamY,streamZ,streamWidth,WATER,lakeWaterLevel,BRIDGES,LAKE_BRIDGE_RAIL,deckHeight,grid,origin,flow,HAMLET,RIDGE,OBSERVE,STONE,VILLAGER,LOCAL_GATE,LAKE_FRONT_GATE,LAKE_FRONT_IN,LAKE_FRONT_LINE,lakeLocalFenceSegments,LAKE_PLOTS,LAKE_COTTAGES,LAKE_ROOM_PLOTS,lakeDoorViewClear,MILL_HOUSE,PIER,pierClearing,MIZUCHI_POOL,MIZUCHI_LOOK,poolInfluence} from './lakeside.mjs?v=fieldAudit1';
import {placeValleyElder} from './valley-cast.mjs?v=contactGrade1';
const col=n=>new T.Color(n),clamp=n=>Math.max(0,Math.min(1,n));
const rnd=(a,b)=>{const x=Math.sin(a*31.619+b*49.17)*42902.441;return x-Math.floor(x);};
const quad=(m,a,b,c,d,t)=>{face(m,a,b,c,t);face(m,a,c,d,t);};
const basic=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const cel=celMaterial({vertexColors:true,side:T.DoubleSide});
const mesh=(g,m=cel)=>new T.Mesh(geometryFor(g),m);
const near=(x,z,a,b,r)=>Math.hypot(x-a,z-b)<r;
function cube(g,x,y,z,w,h,d,color){
 const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,Q=(X,Y,Z)=>[X,Y,Z],H=y+h;
 for(const [v,t] of [
  [[Q(l,H,a),Q(l,H,b),Q(r,H,b),Q(r,H,a)],1.07],
  [[Q(l,y,b),Q(r,y,b),Q(r,H,b),Q(l,H,b)],1],
  [[Q(l,y,a),Q(l,H,a),Q(r,H,a),Q(r,y,a)],.75],
  [[Q(l,y,a),Q(l,y,b),Q(l,H,b),Q(l,H,a)],.94],
  [[Q(r,y,a),Q(r,H,a),Q(r,H,b),Q(r,y,b)],.81]])quad(g,...v,col(color).multiplyScalar(t));
}
function house(g,x,y,z,w,d,h,i,refined=false,polish=false){
 const e=y+h,r=e+w*.33,L=x-w/2,R=x+w/2,F=z+d/2,B=z-d/2;
 cube(g,x,y-.60,z,w+.15,.62,d+.14,0x5f6457);
 cube(g,x,y,z,w,h,d,[0xc0a37a,0xb8a282,0x9a8063][i%3]);
 for(const u of [L+.06,L+w*.33,L+w*.69,R-.06])cube(g,u,y,F+.06,.13,h+.06,.12,0x594232);
 for(const a of [.19,h-.12])cube(g,x,y+a,F+.06,w,.12,.12,0x594232);
 cube(g,L+w*.20,y+.66,F+.072,w*.21,.62,.08,0x433e32);
 for(let k=0;k<5;k++)cube(g,L+w*(.11+k*.045),y+.69,F+.115,.045,.56,.035,0x947a51);
 cube(g,L+w*.70,y,F+.075,.82,1.64,.135,0x554334);
 const tiles=refined?[0x5d6153,0x6c6653,0x77725c,0x5f6159,0x716751]:[0x696858,0x78705a,0x80725a,0x6d6957,0x756d58];
 for(const s of [-1,1]){
  face(g,[L,e,z+s*d/2],[R,e,z+s*d/2],[x,r,z+s*d/2],col(0x745638));
  const Q=(t,z0,dy=0)=>[x+s*(w*.5+.38)*t,r-(r-e+.16)*t+.24*t**4+dy,z0];
  for(let j=0;j<7;j++)for(let k=0;k<8;k++){
   const a=j/7,b=(j+1)/7,c=B-.46+(d+.92)*k/8,f=B-.46+(d+.92)*(k+1)/8;
   const v=Math.floor(rnd(j+k*8,i+s)*tiles.length),local=col(tiles[v]);
   if(polish)local.lerp(col(tiles[(j+i)%tiles.length]),.63).multiplyScalar(.96+.08*rnd(j,i));
   quad(g,Q(a,c),Q(b,c),Q(b,f),Q(a,f),local.multiplyScalar(s<0?.92:1));
   if(j>0&&k%2===0)quad(g,Q(a,c,.018),Q(a+.016,c,.021),Q(a+.016,f,.021),Q(a,f,.018),col(0xa3906e));
  }
 }
 cube(g,x,r-.014,z,.15,.10,d+.96,0x554739);
 if(refined){
  // Eaves, bargeboards, slatted vents and weathered lower boards are real
  // silhouette and shadow pieces, not a wall texture or an altered door.
  for(const s of [-1,1]){
   const edge=x+s*(w*.5+.34);
   cube(g,edge,e+.016,z,.12,.13,d+.82,0x695640);
   for(let j=0;j<8;j++){
    const zz=B-.23+(d+.46)*(j+.5)/8;
    cube(g,edge-s*.067,e-.118,zz,.215,.238,.084,0x544132);
   }
  }
  for(const front of [F+.037,B-.037])for(const s of [-1,1]){
   const top=[x,r-.049,front],tail=[x+s*(w*.5+.32),e-.006,front];
   quad(g,top,tail,[tail[0],tail[1]-.10,front],[top[0],top[1]-.10,front],col(0x674f38));
  }
  const nearDoor=L+w*.70;
  for(let j=0;j<5;j++){
   const yy=y+.16+j*.113;
   for(const [l,q] of [[L+.10,nearDoor-.48],[nearDoor+.48,R-.084]]){
    if(q-l<.12)continue;
    cube(g,(l+q)*.5,yy,F+.010,q-l,.108,.043,[0x77644a,0x816b4d,0x8a7555][(i+j)%3]);
   }
  }
  for(let j=0;j<4;j++){
   const u=x-w*.13+j*w*.076;
   cube(g,u,e+.112,F+.036,.087,.218,.061,0x544232);
  }
 }

}
export const LAKESIDE_WILLOWS=Object.freeze([
 {x:-2.36,z:-13.406,height:3.74,angle:.48,lean:Object.freeze([0,-1])},
 {x:-.54,z:-22.48,height:3.47,angle:1.52,lean:Object.freeze([.97,-.24])}
].map(Object.freeze));
export function buildLakeside(scene,soft,ink,atmosphere=true,elder){
 const polish=Boolean(scene.userData.sawaneRegional);
 const scenery=scene.userData.natureScenery||polish;
 const innDetail=Boolean(scene.userData.lakeInnDetail);
 if(innDetail)scene.userData.regionalGroundAccent=tintLakeInnGround;
 const carpentry=scene.userData.lakeCarpentry?meshData():null, cottages=carpentry?meshData():null, shopFrontages=[],buildingRanges=[];
 const cell=grid(soft),h=(x,z)=>floorAt(x,z,cell);
 const ground=meshData(),built=meshData(),lakeSurface=meshData(),water=meshData(),waterRun=meshData(),poolWater=meshData(),grass=meshData(),bodies=[],trees=[],stones=[];
 scene.background=col(ink?0xdde1c2:0xc0ded6);scene.fog=new T.FogExp2(ink?0xc4d6d5:0xc2dbd4,.0128);scene.userData.ink=ink;
 mountDaylightSky(scene,soft);
 const sun=mountSettlementDaylight(scene,scenery);
 mountNaturalRidges(scene,'lake',soft);
 const rich=scene.userData.natureCraft,pathHue=col(scenery?0xc2a773:0xc6ae7b);
 const [gridX,oz]=origin,ox=gridX-Math.ceil(12/cell)*cell,W=Math.ceil((40-ox)/cell)+1,D=Math.ceil((22-oz)/cell)+1;
 // The bed is the terrain triangle, never the bridge/dock walking surface.
 const bed=(x,z)=>{
  const a=ox+Math.floor((x-ox)/cell)*cell,b=oz+Math.floor((z-oz)/cell)*cell,u=(x-a)/cell,v=(z-b)/cell,A=terrain(a,b).y,C=terrain(a+cell,b+cell).y;
  return u>=v?A*(1-u)+terrain(a+cell,b).y*(u-v)+C*v:A*(1-v)+terrain(a,b+cell).y*(v-u)+C*u;
 };
 const groundGrid=Array.from({length:D},(_,j)=>Array.from({length:W},(_,i)=>{const x=ox+i*cell,z=oz+j*cell;const p=terrain(x,z),v=[x,p.y,z];if(rich)v.dirt=Math.max(pathPaint(p.road,.6,.88)*.93,pathPaint(p.access,.32,.49)*.87,pathPaint(p.detour,.39,.82)*.86,pathPaint(p.oldTrail,.72,1.52)*.96,x>-1.66&&x<PIER.start+.22?pathPaint(Math.abs(z-PIER.z),.19,.54)*.60:0);if(rich)v.dirt=dryPathPaint(v.dirt,Math.min(p.edge,p.stream-p.width));return v;}));
 for(let j=0;j<D-1;j++)for(let i=0;i<W-1;i++){
  const a=groundGrid[j][i],b=groundGrid[j][i+1],c=groundGrid[j+1][i+1],d=groundGrid[j+1][i];
  for(const [A,B,C] of [[a,c,b],[a,d,c]]){
   const u=(A[0]+B[0]+C[0])/3,v=(A[2]+B[2]+C[2])/3,t=terrain(u,v);
   const shade=.5+.27*Math.sin(u*.42+v*.32)+.23*Math.cos(v*.43-u*.18);
   const color=col(0x778850).lerp(col(0xa8a95e),shade);
   if(t.rise>5)color.lerp(col(0x5b7360),clamp((t.rise-4)/6));
   if(scenery){
    const rim=Math.min(t.edge,t.stream-t.width);
    const wet=Math.max(0,Math.min(1,(1.95-rim)/1.75));
    color.lerp(col(0x918967),wet*.83).lerp(col(0x69775d),Math.max(0,Math.min(1,(.53-rim)*1.20))*.56);
   }else if(t.edge<1.25||t.stream<t.width+.5)color.lerp(col(0x91866a),.68);
   if(!rich)color.lerp(col(0xc4a875),Math.max(clamp((1.38-t.road)/.76)*.9,clamp((.79-t.access)/.52)*.87)).lerp(col(0xad9a66),Math.max(clamp((.92-t.detour)/.6)*.82,clamp((1.52-t.oldTrail)/.8)*.96)).multiplyScalar(.94+.118*rnd(i,j));
   if(rich)roadFace(ground,[A,B,C],color.multiplyScalar(.95+.092*rnd(i,j)),pathHue,p=>p.dirt);else face(ground,A,B,C,color);
  }
 }
 const earth=mesh(ground);earth.userData.surface=true;scene.add(earth);
 for(let j=0;j<32;j++)for(let i=0;i<36;i++){
  const x=-4+i*.95,z=-42+j*.98,e=lakeEdge(x+.475,z+.49);
  if(e>2.55)continue;
  const c=col(0x789c88).lerp(col(0x4e8587),clamp(-e/7)).multiplyScalar(.91+rnd(i,j)*.115);
  const q=[[x,WATER,z],[x,WATER,z+.98],[x+.95,WATER,z+.98],[x+.95,WATER,z]];
  if(polish)regionalWaterQuad(lakeSurface,q,'lake',(x,z)=>Math.max(0,WATER-bed(x,z)));else quad(lakeSurface,...q,c);
 }
 for(let i=-43;i<141;i++){
  const x=-33+i*.28,u=x+.28,Q=(q,s)=>[q,streamY(q)+.012,streamZ(q)+s*streamWidth(q)];
  const bands=rich?8:6;
  for(let lane=0;lane<bands;lane++){
   const s=-1+2*lane/bands,t=-1+2*(lane+1)/bands;
   const basin=poolInfluence((x+u)*.5)>.045;
   const base=col(0x759c86).lerp(col(0x8bac91),rnd(i,4)*.46).lerp(col(0x3f7173),poolInfluence((x+u)*.5)*.72);
   const target=basin?poolWater:scene.userData.naturePolish?waterRun:water;
   const corners=[Q(x,s),Q(x,t),Q(u,t),Q(u,s)];
   if(polish)regionalWaterQuad(target,corners,basin?'pool':'brook',(a,b)=>Math.max(0,streamY(a)+.012-bed(a,b)));
   else quad(target,...corners,base);
  }
 }
 addMeadowPockets(scene,[[3,-13,3.9,3.4,76,1],[-8.5,-8,3.2,3,75,2],[7,-27,4.2,4.0,66,0],[-16,-16,3.8,3.3,70,0],[-24,-.5,3.1,3.3,60,0],[-30,2.7,3.5,1.8,55,1],[-30.8,-7.6,3.5,2.0,74,0],[-25.7,-6.3,2.6,1.7,45,1]],(x,z)=>{
  const t=terrain(x,z);
  const onLand=t.edge>1&&t.stream>t.width+.6&&Math.min(t.road,t.detour,t.access)>1.25;
  const clear=[...LAKE_PLOTS,...LAKE_COTTAGES,MILL_HOUSE].every(p=>Math.abs(x-p.x)>p.w*.55+.55||Math.abs(z-p.z)>p.d*.55+.55);
  return onLand&&clear?h(x,z):null;
 });
 const clearWater={clearShallows:true,springClarity:true};
 const lakeMesh=waterFinish(mesh(lakeSurface,createRegionalWater('lake',sun.position,clearWater)),'lake',(x,z,y=WATER)=>Math.max(0,y+(waterRestored?lakeWaterLevel(true)-WATER:0)-bed(x,z)));lakeMesh.name='lake-water-level';lakeMesh.renderOrder=-1;
 let waterRestored=false;
 paintRegionalDepth(lakeMesh);scene.add(lakeMesh);
 // Two shallow-bed clusters use the same regional pebble library as the
 // above-water bank. Low-water filtering keeps them submerged after recovery.
 mountSubmergedStones(scene,{bounds:[-4,31,-41.5,-11],spacing:.92,bed,water:(x,z)=>lakeEdge(x,z)<0?WATER:NaN},soft,'lake-submerged-shallows');
 mountSubmergedStones(scene,{bounds:[-33.7,6, -7,7],spacing:.54,bed,water:(x,z)=>Math.abs(z-streamZ(x))<streamWidth(x)*.92?streamY(x):NaN},soft,'brook-submerged-shallows');

 const streamMeshes=[];
 for(const [data,kind] of [[water,'brook'],[waterRun,'brook'],[poolWater,'pool']])if(data.p.length){
  const o=waterFinish(mesh(data,createRegionalWater(kind,sun.position,clearWater)),kind,(x,z,y=streamY(x)+.012)=>Math.max(0,y-bed(x,z)));o.renderOrder=-1;
  paintRegionalDepth(o);const attr=o.geometry.getAttribute('position');attr.setUsage(T.DynamicDrawUsage);
  streamMeshes.push([o,Float32Array.from(attr.array)]);scene.add(o);
 }
 function updateLakeLevel(restored){
  if(restored===waterRestored)return;
  waterRestored=restored;lakeMesh.position.y=lakeWaterLevel(restored)-WATER;paintRegionalDepth(lakeMesh);
  for(const [o,base] of streamMeshes){const pos=o.geometry.getAttribute('position');for(let i=0;i<pos.count;i++){
   const k=i*3,x=base[k];pos.setY(i,base[k+1]+streamY(x,restored)-streamY(x));
  }pos.needsUpdate=true;o.geometry.computeBoundingSphere();paintRegionalDepth(o);}
 }
 const houses=[...LAKE_PLOTS,...LAKE_COTTAGES,MILL_HOUSE],cameraVolumes=[];
 houses.forEach(({id,x,z,w,d,h:t},i)=>{
  const starts=[built,carpentry,cottages].filter(Boolean).map(data=>({data,start:data.p.length/3}));
  const ys=[-1,1].flatMap(u=>[-1,1].map(v=>h(x+u*w*.52,z+v*d*.52)));
  const base=id?h(x+w*.2,z+d*.5+.14)+.08:Math.max(h(x,z)+.13,...ys.map(y=>y+.03)),low=Math.min(...ys,base)-.36;
  cameraVolumes.push(cameraBuildingVolume(x,z,w,d,base,t+base));
  cube(built,x,low,z,w+.13,base-low,d+.14,0x686a56);
  const isCottage=id==='cedar-home'||id==='plaster-home';
  if(carpentry){
   const exterior=scene.userData.lakeExteriors;
   lakeCarpentry(isCottage?cottages:carpentry,{x,y:base,z,w,d,h:t,id,detailed:scene.userData.lakeJoinery,exterior});
   if(id==='tea'||id==='inn'||id==='gear')shopFrontages.push(exterior?settlementShopFrontage({x,z,w,d,h:t,id},base,id):{kind:id,x,eaves:base+t,wallFront:z+d*.5});
  }
  else house(built,x,base,z,w,d,t,i,scenery,polish);
  // A low laid-stone facing under the threshold; fill is behind it at every corner.
  const front=z+d*.5+.079;
  if(innDetail&&id==='inn')addLakeInnFooting(scene,h,base);
  else for(let row=0;row<3;row++)for(let k=0;k<Math.floor(w/.38);k++){
   const u=x-w*.5+.19+k*.39+(row%2)*.08,y=base-.53+row*.16;
   if(y<h(u,front)-.04)continue;
   cube(built,u,y,front,.34,.13,.112,[0x706d58,0x78745d,0x817b63][(k+row)%3]);
  }
  const entry=x+w*.20;
  for(let k=0;k<3;k++){
   const z0=front+.14+k*.16,ground=h(entry,z0),stepY=base-.05-.15*k;
   if(stepY>ground+.02)cube(built,entry,ground-.025,z0,.80,stepY-ground+.025,.18,0x79715c);
  }
  if(isCottage){
   // A work bench stays against the wall, away from the short approach.
   const u=x-w*.27, v=front+.17, y=h(u,v);
   cube(built,u,y+.26,v,.68,.085,.37,0x92714e);
   for(const a of [-.26,.26])cube(built,u+a,y+.105,v,.085,.25,.26,0x674e38);
   if(id==='cedar-home')for(let a=0;a<3;a++)cube(built,u-.19+a*.18,y+.35,v,.145,.09,.31,[0x7e593b,0xa77a52,0x826140][a]);
   else cube(built,u-.13,y+.35,v,.21,.10,.22,0xb7a884);
  }
  if(!carpentry&&(id==='tea'||id==='inn')){
   const hue=id==='tea'?0x7b433b:0x3f6255;
   // A short noren over the physical door; the original room lies behind it.
   cube(built,entry,base+1.65,front+.045,1.14,.065,.085,0x584332);
   for(let k=-1;k<=1;k++)cube(built,entry+k*.36,base+1.20,front+.088,.342,.43,.035,hue);
  }
  bodies.push({x,z,rx:w*.58,rz:d*.60});
  for(const sx of [-1,1])for(const sz of [-1,1]){
   const px=x+sx*w*.39,pz=z+sz*d*.36,y0=terrain(px,pz).y,bot=Math.min(base-.59,y0-.1);
   cube(built,px,bot,pz,.38,base+.01-bot,.35,0x605c50);
  }
  buildingRanges.push({id:id??'mill',ranges:starts.map(q=>({...q,count:q.data.p.length/3-q.start})).filter(q=>q.count),attachments:[]});
 });
 for(const b of BRIDGES){
  for(let j=0;j<14;j++){
   const u=b.z+(j-7)*b.length/14,v=u+b.length/14+.008,l=b.x-b.width/2,r=b.x+b.width/2;
   const a=deckHeight(b,u),c=deckHeight(b,v),t=col(j%3===0?0x82674b:0x9b8058);
   quad(built,[l,a,u],[l,c,v],[r,c,v],[r,a,u],t);
   quad(built,[l,a,u],[r,a,u],[r,a-.10,u],[l,a-.10,u],col(0x62513b));
  }
  for(const s of [-1,1]){
   const x=b.x+s*(b.width*.5-LAKE_BRIDGE_RAIL.inset);
   for(let j=0;j<7;j++){
    const u=b.z+(j-3)*.60;
    cube(built,x,deckHeight(b,u)+.53,u,.086,.098,.607,0x694d35);
   }
   for(const z of [b.z-1.92,b.z,b.z+1.92]){
    const y=Math.min(h(x+s*.085,z)-.12,b.h-.35);
    cube(built,x,y,z,.094,deckHeight(b,z)+.67-y,.113,0x77583d);
   }
  }
 }
 // The decorative fence must never span an actual household entrance.
 // All plot door corridors are shared with the physical room-contact layout.
 for(const [x,z,w] of [[-4.6,-30.63,2.1],[-7.7,-26.53,1.82]])for(let i=0;i<=Math.floor(w/.39);i++){
  const u=x+i*.39,y=h(u,z);
  if(!frontageClearance(LAKE_ROOM_PLOTS,u,z,.08))continue;
  cube(built,u,y-.06,z,.091,.73+.07*rnd(i,6),.1,0x87704e);bodies.push({x:u,z,rx:.046,rz:.05});
  if(i<Math.floor(w/.39)&&frontageClearance(LAKE_ROOM_PLOTS,u+.19,z,.11)&&frontageClearance(LAKE_ROOM_PLOTS,u+.39,z,.08)){cube(built,u+.19,y+.37,z,.4,.091,.075,0x68583d);for(let k=1;k<=3;k++)bodies.push({x:u+k*.0975,z,rx:.051,rz:.038});}
 }
 const spindle={x:.26,z:streamZ(.26)+.15,y:streamY(.26)+1.11};
 const wheel=new T.Group();wheel.name='mill-wheel';wheel.position.set(spindle.x,spindle.y,spindle.z);
 const wood=c=>new T.MeshStandardMaterial({color:c,roughness:1});
 const ringMat=wood(0x684c35),paddleMat=wood(0x92714b);
 for(const z of [-.28,.28]){
  const m=new T.Mesh(new T.TorusGeometry(1.04,.071,5,20),ringMat);m.position.z=z;wheel.add(m);
 }
 for(let i=0;i<10;i++){
  const a=i/10*Math.PI*2,m=new T.Mesh(new T.BoxGeometry(1.03,.075,.081),ringMat);
  m.position.set(.53*Math.cos(a),.53*Math.sin(a),-.275);m.rotation.z=a;wheel.add(m);
  const v=new T.Mesh(new T.BoxGeometry(.18,.15,.64),paddleMat);v.position.set(.99*Math.cos(a),.99*Math.sin(a),0);v.rotation.z=a;wheel.add(v);
 }
 cube(built,spindle.x,spindle.y-.052,spindle.z-.93,.14,.12,2.02,0x574632);
 scene.add(wheel);
 const markX=STONE.x-.43,markZ=STONE.z-.41,y=h(markX,markZ);
 cube(built,markX,y-.05,markZ,.59,.49,.34,0x757866);
 // Two low lane posts mark the same threshold without hiding the hero in portrait.
 const front=scene.userData.lakeFrontEntry,gate=front?LAKE_FRONT_LINE:LOCAL_GATE;
 const localFence=mountLocalFence(scene,'lake-local-boundary-fence',lakeLocalFenceSegments(),h,soft);
 const side=front?[-LAKE_FRONT_IN[1],LAKE_FRONT_IN[0]]:[1,0];
 for(const k of [-1,1]){
  const span=front?1.74:1.25,x=gate.x+k*span*side[0],z=gate.z+k*span*side[1];
  const y=h(x,z);
  mountTrailMarker(scene,{x,y,z,kind:'wood',primary:true});
  bodies.push({x,z,rx:.20,rz:.19});
 }
 // Two carved petals repeat the valley motif with no UI mark.
 for(const [cx,tint] of [[markX-.081,0x4e5447],[markX+.086,0x8c907a]]){
  const Q=(x,y)=>[cx+x,y,markZ+.178],k=y+.24,c=col(tint);
  quad(built,Q(-.06,k),Q(.038,k-.075),Q(.069,k+.04),Q(-.04,k+.10),c);
 }
 bodies.push({x:markX,z:markZ,rx:.32,rz:.24});
 const residentMode=scene.userData.lakeResidentMode;
 const villageCast=residentPlantingAnchors(residentMode);
 const town=residentMode?mountLakeResidents(scene,h,soft):null;
 const npc=!residentMode&&elder?.farmer?placeValleyElder(elder.farmer,3,soft):null;
 if(npc){
  // Preserve the previous cast only for the explicit comparison mode.
  const turn=npc.root.children[0],surface=turn.children[0],mat=surface.geometry.clone(),p=mat.attributes.position,c=mat.attributes.color;
  const v=new T.Uint8BufferAttribute(new Uint8Array(c.array),3,true);
  for(let i=0;i<p.count;i++)if(p.getY(i)>.36&&p.getY(i)<1.13&&v.getZ(i)>v.getX(i)*1.13){
   const r=v.getX(i),g=v.getY(i),b=v.getZ(i);v.setXYZ(i,Math.min(1,b*.94),g*.80,r*.67);
  }
  mat.setAttribute('color',v);surface.geometry=mat;
  mat.computeBoundingBox();
  const hat=new T.Mesh(new T.CylinderGeometry(.075,.305,.14,12),wood(0xb3965c));hat.position.set(0,mat.boundingBox.max.y-.035,.026);turn.add(hat);
  npc.root.position.set(VILLAGER.x,h(VILLAGER.x,VILLAGER.z),VILLAGER.z);npc.root.rotation.y=.51;scene.add(npc.root);registerNpcFacing(scene,'hamlet',npc.root,.51);
  bodies.push({x:VILLAGER.x,z:VILLAGER.z,rx:.27,rz:.24,npcId:"hamlet"});
 }
 if(npc||residentMode){
  const creelX=VILLAGER.x-.40,creelZ=VILLAGER.z+.06,y=h(creelX,creelZ);
  const creel=new T.Mesh(new T.CylinderGeometry(.139,.113,.24,9),wood(0x907047));
  creel.position.set(creelX,y+.12,creelZ);scene.add(creel);
  const rim=new T.Mesh(new T.TorusGeometry(.13,.014,5,14),wood(0xb29665));
  rim.position.set(creelX,y+.241,creelZ);rim.rotation.x=-Math.PI/2;scene.add(rim);
  cube(built,creelX,y+.234,creelZ,.18,.013,.15,0x604b34);
 }
 const clear=(x,z,r)=>!farClear(x,z,r)&&!(x<-23&&near(x,z,MIZUCHI_LOOK.x,MIZUCHI_LOOK.z,Math.max(1.8,r+1.65)))&&(!residentMode||villageCast.every(p=>!near(x,z,p.x,p.z,Math.max(.46,r+.45))))&&!pierClearing(x,z,Math.max(.24,r+.34))&&(!front||!near(x,z,gate.x,gate.z,2.4))&&!near(x,z,LOCAL_GATE.x,LOCAL_GATE.z,2.4)&&LAKE_ROOM_PLOTS.every(p=>!near(x,z,p.door.x,p.door.z,1.52))&&houses.every(p=>!near(x,z,p.x,p.z,r+1.55))&&!near(x,z,RIDGE.x,RIDGE.z,2.4)&&![STONE,OBSERVE,HAMLET].some(p=>near(x,z,p.x,p.z,1.68));
 for(let i=0;i<(soft?235:327);i++){
  // Keep the tall maple out of the entrance-to-villager sightline.
  const [x,z]=i===237?[-6.72,-23.55]:[-32+rnd(i,12)*64,-56+rnd(i,8)*71];
  const g=terrain(x,z);
  if(Math.min(g.road,g.detour,g.access)<1.85||g.edge<1.36||g.stream<g.width+.77||!clear(x,z,1.1))continue;
  if(x>-13&&x<10&&z>-23&&z<5&&rnd(i,9)<.67)continue;
  if(x>-7&&x<8&&z<-24&&z>-39&&rnd(i,3)<.91)continue;
  const far=x<-22&&Math.min(g.road,g.detour)>3.5||x>21||z<-40, height=(far?3.6:2.65)+rnd(i,3)*4;
  if(fenceBlocks(lakeLocalFenceSegments(),x,z,height*.10+.10)||!lakeDoorViewClear(x,z,height*.31)||trees.some(t=>near(x,z,t.x,t.z,1.67)))continue;
  const kind=['cedar','cedar-lean','pine','maple','cedar','amber'][i%6];
  trees.push({kind:far?(kind==='cedar-lean'?'cedar':kind)+'-far':kind,x,z,y:h(x,z)-.07,angle:rnd(i,6)*6.28,sx:height*(.85+.22*rnd(i,7)),sy:height,sz:height,tone:.88+.22*rnd(i,5)});
  if(!far)bodies.push({x,z,rx:height*.073,rz:height*.074,natural:true});
 }
 // Frame the new landing with the same regional tree cards and mossy rocks.
 for(const [x,z,height,kind] of [[29.6,-34.4,4.9,'cedar'],[32.4,-34.8,4.3,'pine'],[29.8,-26.4,3.8,'maple'],[33.2,-26.9,4.6,'cedar']]){
  if(trees.some(t=>near(x,z,t.x,t.z,1.45)))continue;
  trees.push({kind,x,z,y:h(x,z)-.07,angle:.4+x*.27,sx:height*.98,sy:height,sz:height,tone:.97});
 }
 for(const [x,z,s] of [[28.3,-32.4,.59],[29.8,-32.2,.46],[31.1,-28.6,.61],[32.3,-28.4,.42],[33,-32.2,.73]]){
  stones.push({kind:'moss',x,z,y:h(x,z)-.04,sx:s,sy:s*.59,sz:s*.78,angle:x*.41,tone:.96});
 }
 for(let i=0;i<114;i++){
  const x=-24+rnd(i,21)*44,z=-42+rnd(i,22)*52,g=terrain(x,z);
  if(g.edge<.12||g.stream<g.width*.74||Math.min(g.road,g.detour,g.access)<1.19||!clear(x,z,0))continue;
  const s=.23+rnd(i,26)**2*.82;
  if(fenceBlocks(lakeLocalFenceSegments(),x,z,s*.75+.08))continue;
  stones.push({kind:i%3?'moss':'bank',x,z,y:h(x,z)-.057,sx:s,sy:s*(.56+rnd(i,21)),sz:s*.72,angle:rnd(i,22)*6.28,tone:.87+.27*rnd(i,23)});
  if(s>.42)bodies.push({x,z,rx:s*.73,rz:s*.59,natural:true});
 }
 for(let i=0;i<(polish?(soft?540:850):(soft?860:1430));i++){
  const x=-27+rnd(i,31)*53,z=-45+rnd(i,32)*59,g=terrain(x,z);
  if(g.edge<.18||g.stream<g.width+.14||g.road<.99||g.detour<.58||!clear(x,z,-.9))continue;
  const shore=g.edge<1.7||g.stream<g.width+.53,Y=h(x,z),l=(shore?.19:.07)+rnd(i,33)*(shore?.29:.22);
  for(let j=0;j<3;j++){
   const a=j*2.09+rnd(i,j)*1.7,t=col([0x677d44,0x8e9a53,0x9ba85d][(i+j)%3]);
   const left=[x-.018,Y-.025,z],right=[x+.02,Y-.025,z+.023],tip=[x+Math.sin(a)*l*.48,Y+l,z+Math.cos(a)*l*.57];
   if(polish){
    const u=x+Math.sin(a)*l*.22,v=z+Math.cos(a)*l*.20,m=Y+l*.62;
    const midL=[u-.015,m,v],midR=[u+.017,m,v+.016];
    quad(grass,left,right,midR,midL,t.clone().multiplyScalar(.87));face(grass,midL,midR,tip,t);
   }else face(grass,left,right,tip,t);
  }
  if(shore&&i%3===0)face(grass,[x-.026,Y+l,z],[x+.028,Y+l,z],[x,Y+l+.10,z],col(0xc2a87a));
 }
 // Small broken runs of cobbles tie the banks into the sloped ground.
 // Do not add collision footprints or line the entire creek like a canal.
 if(scenery)for(let i=0;i<(soft?66:114);i++){
  const u=Math.floor(i/11),seed=i*.83;
  const bx=[-17.4,-13.2,-10.1,-6.5,-4.42,-1.8,1.24,4.74,5.88,6.65,7.1][u];
  const x=bx+(rnd(i,31)-.5)*2.6,sign=u%3===1?-1:1;
  const z=streamZ(x)+sign*(streamWidth(x)+.28+rnd(i,42)*.67),t=terrain(x,z);
  if(t.edge<.58||t.stream<t.width+.23||Math.min(t.road,t.detour,t.access)<1.45||!clear(x,z,-.8))continue;
  const s=.12+rnd(i,14)**1.5*.42;
  stones.push({kind:i%5===0?'bank':'moss',x,z,y:h(x,z)-.06,angle:seed,sx:s,sy:s*.39,sz:s*(.75+rnd(i,3)*.53),tone:.84+rnd(i,22)*.21});
 }
 // The pool has a rocky enclosure, with an intentionally clear view from
 // the south-bank trail. All specimens use the same rooted regional library.
 // Partially submerged stones sit in clusters at the waterline; no large
 // floating polygon boulders halfway up the steep face.
 for(let i=0;i<18;i++){
  const x=-33.5+i*.47,z=streamZ(x)-streamWidth(x)+.04+(.5-rnd(i,8))*.35;
  const scale=.24+rnd(i,22)**1.6*.52,sy=scale*.76;
  const ground=Math.min(h(x,z),...[-1,1].flatMap(a=>[-1,1].map(b=>h(x+a*scale*.62,z+b*scale*.57))));
  stones.push({kind:i%4===0?'moss':'bank',x,z,y:ground+sy*.045,sx:scale,sy,sz:scale*.83,angle:rnd(i,14)*6.28,tone:.83+rnd(i,16)*.17});
 }
 for(let i=0;i<6;i++){
  const x=-34.0+i*1.72,z=streamZ(x)-streamWidth(x)-2.3-rnd(i,12)*1.65;
  const H=4.4+rnd(i,17)*2.4;
  if(fenceBlocks(lakeLocalFenceSegments(),x,z,H*.10+.10)||trees.some(t=>near(x,z,t.x,t.z,1.7)))continue;
  trees.push({kind:i%3===0?'maple':'cedar',x,z,y:h(x,z)-.07,angle:rnd(i,16)*6.28,sx:H*.9,sy:H,sz:H*.9,tone:.92});
 }
 const batchMeshes=new Map();
 if(carpentry){
  const architecture=mesh(carpentry);architecture.name='lakeside-carpentry';scene.add(architecture);batchMeshes.set(carpentry,architecture);
  const homes=mesh(cottages);homes.name='lakeside-cottages';scene.add(homes);batchMeshes.set(cottages,homes);
 }
 const updateSignRuby=placeShopSigns(scene,shopFrontages);
 const structures=mesh(built);structures.name='lakeside-structures';batchMeshes.set(built,structures);
 const planting=scenery?wetlandCards(trees,(x,z)=>{const t=terrain(x,z);return t.rise<2.2&&(t.edge<2.2||t.stream<t.width+1.4);}):trees;
 const grove=(polish?regionalWoodland(trees,scene.userData.regionalTreeAtlas,'lakeside-grove',{height:h}):null)
  ??makeForestCards(planting,scene.userData.natureCards,'lakeside-grove')
  ??placeLibrary(inkTreeLibrary(soft,Boolean(rich)),trees,soft,'lakeside-grove');
 grove.userData.natureCanopies=trees;
 scene.userData.groundContacts=[...houses.map(buildingContact),...stones.filter(p=>p.sx>=.32).map(rockContact)];
 scene.add(structures,grove,placeLibrary(inkRockLibrary(),stones,soft,'shore-rocks'),mesh(grass));
 const signs=scene.getObjectByName('shop-signs');
 const houseForeground=createBatchedForegroundClearance(buildingRanges.map(q=>{
  const ranges=q.ranges.map(({data,start,count})=>({source:batchMeshes.get(data),start,count}));
  const sign=signs?.userData.foregroundRanges.find(r=>r.kind===q.id);if(sign)ranges.push({source:signs,start:sign.start,count:sign.count});
  const ruby=scene.getObjectByName('shop-sign-ruby-'+q.id);return {id:q.id,ranges,attachments:ruby?[ruby]:[]};
 }),{soft});
 if(polish){
  mountDenseForest(scene,{bounds:[-36,38,-47,17],spacing:2.0,limit:WOODLAND_LIMITS.lake,seed:39,existing:trees,height:h,eligible:(x,z)=>{
   const t=terrain(x,z);return t.rise>3.9&&t.edge>3&&t.stream>t.width+1.4&&Math.min(t.road,t.detour,t.access,t.oldTrail)>3&&!fenceBlocks(lakeLocalFenceSegments(),x,z,.60)&&clear(x,z,2.2)&&lakeDoorViewClear(x,z,1.5)&&!walkable(x,z,.16,true);
  }},'lakeside-dense-forest');
  mountForestUnderstory(scene,{bounds:[-29,30,-29,14],spacing:.82,limit:145,seed:40,height:h,eligible:(x,z)=>{
   const t=terrain(x,z),d=Math.min(t.road,t.detour,t.access,t.oldTrail);return t.rise>1.8&&t.edge>2.6&&t.stream>t.width+.7&&d>1.5&&d<4.7&&clear(x,z,.65);
  }},'lakeside-forest-understory');
 }
 if(innDetail)addLakeInnDetail(scene,h,soft);
 const updateBoat=addLakesidePier(scene,(x,z)=>terrain(x,z).y);
 const shoreWork=mountShoreWork(scene,LAKE_SHORE_WORK,h,soft);bodies.push(...shoreWork.bodies);
 // A weathered roadside stele, two incised petals on the front. Keep
 // the narrow lane clear; the point of interest is at its south edge.
 const trace=new T.Group();trace.name='far-bank-two-petals';
 const stoneMaterial=celMaterial({color:0x858879}), mossMaterial=celMaterial({color:0x657c48}), engrave=new T.MeshBasicMaterial({color:0x555b52});
 const slab=new T.Mesh(new T.DodecahedronGeometry(.49,0),stoneMaterial);slab.scale.set(.88,1.22,.48);slab.position.y=.51;trace.add(slab);
 const foot=new T.Mesh(new T.DodecahedronGeometry(.50,0),mossMaterial);foot.scale.set(1,.31,.79);foot.position.y=.07;trace.add(foot);
 for(const side of [-1,1]){
  const shape=new T.Shape();shape.moveTo(0,-.092);
  shape.bezierCurveTo(-.065,-.012,-.059,.059,-.027,.068);
  shape.quadraticCurveTo(-.009,.084,0,.052);
  shape.quadraticCurveTo(.017,.084,.037,.060);
  shape.bezierCurveTo(.061,.027,.046,-.029,0,-.092);
  const petal=new T.Mesh(new T.ShapeGeometry(shape,7),engrave);petal.rotation.z=side*.42;petal.position.set(side*.085,.58,.248);trace.add(petal);
 }
 trace.position.set(FAR_STONE.x,h(FAR_STONE.x,FAR_STONE.z),FAR_STONE.z);scene.add(trace);
 // Keep its foot out of the central walking lane.
 bodies.push({x:FAR_STONE.x,z:FAR_STONE.z,rx:.34,rz:.22});


 // Readable specimens in front of the backdrop, rooted on already impassable
 // banks. No interaction collider or walking surface is added.
 const willowArt=polish?(scene.userData.regionalWillowCards??scene.userData.natureCards):scene.userData.natureCards;
 if(scenery&&(willowArt?.willowLeaves||willowArt?.willow)){
  const willows=LAKESIDE_WILLOWS.map(({x,z,height,angle,lean},i)=>{
   const size=polish&&i===0?height*.76:height;
   return {x,z,y:h(x,z)-.012,sx:size,sy:size,sz:size,angle,lean,kind:'willow',tone:.96};
  });
  const featured=makeWillowForms(willows,willowArt);
  if(featured)scene.add(featured);
 }


 addRegionalForestDepth(scene,[[-24,-23,10.0,11.5,123,3.85],[-24,-39.4,10.1,9.2,89,4.66],[19,-45,14,8,111,4.2],[29,-13,9,9.5,63,4.1]],(x,z)=>{
  const t=terrain(x,z);
  return !fenceBlocks(lakeLocalFenceSegments(),x,z,.60)&&clear(x,z,2.2)&&t.rise>4.8&&t.edge>3&&t.stream>t.width+2&&Math.min(t.road,t.detour,t.access)>4.1?h(x,z):null;
 },trees,soft);
 addRegionalUnderstory(scene,[[-5.2,-12.9,4.6,3.4,53,'reed'],[-12.9,-11,3.8,4.0,48,'reed'],[4.7,-17,4.8,5.2,36,'reed'],[-9.2,-16.0,4,4.1,39,'fern'],[-6,-8.4,4.7,4.4,25,'flower'],[29.7,-34.0,5,3.6,22,'fern'],[31.7,-27.2,5,2.7,20,'flower']],(x,z,kind)=>{
  const p=terrain(x,z);
  if(!clear(x,z,-.3)||p.edge<.69||p.stream<p.width+.50||Math.min(p.road,p.detour,p.access)<1.28)return null;
  if(kind==='reed'&&Math.min(p.edge,p.stream-p.width)>2.35)return null;
  return h(x,z);
 },soft);
 addRegionalUnderstory(scene,[[28.5,-32.65,1.5,.63,20,'fern'],[31.8,-32.65,1.55,.65,18,'flower'],
 [29.0,-28.05,1.7,.65,18,'flower'],[32.0,-28.05,1.44,.62,16,'fern']],(x,z)=>{
  const d=Math.abs(z+30.4),t=terrain(x,z);
  return d>1.65&&d<3.7&&t.edge>.45&&Math.hypot(x-FAR_STONE.x,z-FAR_STONE.z)>.62?h(x,z):null;
 },soft);
 const shoreSample=(x,z)=>{
  const p=terrain(x,z),brook=x<6.8&&Math.abs(p.stream-p.width)<.84,shore=Math.abs(p.edge)<.84;
  const low=brook?streamY(x,false):lakeWaterLevel(false),high=brook?streamY(x,true):lakeWaterLevel(true);
  return {ground:h(x,z),waterLow:low,waterHigh:high,clear:(brook||shore)&&
   Math.min(p.road,p.detour,p.access,p.oldTrail)>1.45&&clear(x,z,.38)&&
   !fenceBlocks(lakeLocalFenceSegments(),x,z,.48)&&BRIDGES.every(b=>Math.abs(x-b.x)>b.width/2+.55||Math.abs(z-b.z)>b.length/2+.8)&&
   riparianClear(x,z,stones,.08)&&riparianClear(x,z,bodies,.13)};
 };
 const westReeds=riparianScatter({bounds:[-32.8,6.5,-15,8],sample:shoreSample,seed:12,limit:20,soft,spacing:.53});
 const lakeReeds=riparianScatter({bounds:[-5.5,31,-40,-12],sample:shoreSample,seed:37,limit:24,soft,spacing:.65});
 mountRiparian(scene,[...westReeds,...lakeReeds.filter(p=>westReeds.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=.43))],soft,'lakeside-riparian');
 const strips=meshData(),strokes=[];
 function streak(x,z,s,k,n,stream,gold,anchor=false){
  strokes.push({x,z,s,k,n,stream,gold,anchor});
  face(strips,[0,0,0],[0,0,0],[0,0,0],col(gold?0xe5c659:0xd8e8c9).multiplyScalar(.83+.17*rnd(x,z)));
 }
 for(let i=0;i<(atmosphere?195:120);i++){
  const stream=i<95,x=stream?-28+rnd(i,5)*34:-4+rnd(i,5)*32,z=stream?0:-39+rnd(i,6)*23;
  if(!stream&&lakeEdge(x,z)>-.5)continue;
  streak(x,z,(stream?.113:.19)+rnd(i,7)**1.9*(stream?.62:1.62),rnd(i,9),rnd(i,3),stream,stream&&i%13===0);
 }
 for(let i=0;i<12;i++)streak(-1.06+i*.21,0,.15+i%4*.027,i/12,(i%4+.5)/4,true,true,true);
 const glint=mesh(strips,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:polish?.36:.42}));
 const sprayFacets=meshData();
 for(let i=0;i<20;i++)face(sprayFacets,[0,0,0],[0,0,0],[0,0,0],col(i%3?0xd7e6d3:0xaecfc4));
 const splash=mesh(sprayFacets,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false}));
 splash.frustumCulled=false;const drops=splash.geometry.getAttribute('position');drops.setUsage(T.DynamicDrawUsage);scene.add(splash);
 const verts=glint.geometry.getAttribute('position');verts.setUsage(T.DynamicDrawUsage);glint.frustumCulled=false;scene.add(glint);
 const waterStrike=mountMizuchiWaterStrike(scene),pool=mountMizuchiPool(scene,h,soft),bond=mountFlowerBond(scene,streamY(MIZUCHI_POOL.x),MIZUCHI_POOL);
 const staticObstacles=buildObstacleIndex(bodies);
 const visualPolicy=playerObstaclePolicy();
 const cue=walkingFootprintShade(bodies,(x,z)=>{const t=terrain(x,z);return Math.min(t.road,t.access,t.detour,t.oldTrail);},(x,z)=>walkable(x,z,.16,false)&&walkable(x,z,.16,true)&&!staticObstacles.blocks(x,z,x,z,.16,visualPolicy));
 applyWalkingFootprintShade(earth.geometry,cue);
 const canPatrol=(a,b)=>walkable(b.x,b.z,.21)&&!staticObstacles.blocks(a.x,a.z,b.x,b.z,.21);
 const obstacles={size:staticObstacles.size,blocks(ax,az,x,z,r,policy){
  return staticObstacles.blocks(ax,az,x,z,r,policy)||Boolean(town?.blocks(ax,az,x,z,r,policy));
 }};
 let last=-1,waterVisualState=false;
 function update(t,_opened,cam,actor,_story,_poseClock,_tea,partyClock,partyPaused,restored=false,voyage=null){
  updateSignRuby();
  houseForeground(scene.userData.foregroundClock??t,cam,scene.userData.foregroundTargets??(actor?[actor]:[]),h);
  localFence.userData.updateFence(scene.userData.foregroundClock??t,cam,scene.userData.foregroundTargets??(actor?[actor]:[]),h);
  updateLakeLevel(restored);updateBoat(t,restored,actor,voyage);
  town?.update(partyClock??t,actor,canPatrol,partyClock!==undefined,partyPaused);
  if(npc&&actor){if(scene.userData.npcFacingManaged)npc.update(t,0);else if(near(actor.x,actor.z,VILLAGER.x,VILLAGER.z,4))npc.update(t,Math.atan2(actor.x-VILLAGER.x,actor.z-VILLAGER.z)-.51);}
  if(last>=0&&Math.abs(t-last)<.055&&restored===waterVisualState)return;
  last=t;waterVisualState=restored;updateRegionalWater(lakeMesh.material,t,restored);for(const [o] of streamMeshes)updateRegionalWater(o.material,t,restored);wheel.rotation.z=(restored?1:-1)*t*.52;
  for(let i=0;i<20;i++){
   const k=((t*(.79+.31*rnd(i,1))+rnd(i,12))%1),x=spindle.x+(rnd(i,17)-.53)*.73-k*.67;
   const z=spindle.z+(rnd(i,4)-.43)*.52-k*rnd(i,11)*.46,y=streamY(x,restored)+.028+Math.sin(k*Math.PI)*(.08+.37*rnd(i,11));
   const size=(.019+.028*rnd(i,4))*(1-k*.72);
   drops.setXYZ(i*3,x,y,z);drops.setXYZ(i*3+1,x+size,y+size*.55,z);drops.setXYZ(i*3+2,x,y+size*.30,z+size);
  }
  drops.needsUpdate=true;
  strokes.forEach(({stream,x,z,s,k,n,gold,anchor},i)=>{
   const period=anchor?2.04:1.6,l=((t*(anchor?.48:.40)+k*period)%period)/period;
   const d=stream?(l-.5)*period*flow(x,restored):.47*Math.sin(t*.31+k*6.28),u=x+d,fade=Math.sin(Math.PI*l);
   const a=stream?streamZ(u)+(n-.5)*streamWidth(u)*1.7:z+.19*Math.sin(t*.49+k*7);
   const y=stream?streamY(u,restored)+.037:lakeWaterLevel(restored)+.018,len=s*(gold?.78:.5+.5*fade);
   verts.setXYZ(i*3,u,y,a);verts.setXYZ(i*3+1,u+len,y,a-(stream?len*.38:.027));
   verts.setXYZ(i*3+2,u+len*.48,y+.002,a+(gold?.067:.045)*fade);
  });
  verts.needsUpdate=true;
 }
 update(0);
 return {castPositions:[],residentReady:town?.ready,residentPositions:town?.positions,obstacles,cameraVolumes,height:h,update,millCenter:wheel.position,updateWaterStrike:waterStrike,updateMizuchi:(t,hero,reveal,reduce,bondAge)=>{pool.update(t,hero,reveal,reduce);bond.update(bondAge,hero,reduce);}};
}
