import {WEST_FIELD_SETTLEMENT_SITES,fieldSettlementContains,fieldSettlementFenceSegments} from './field-settlement.mjs?v=fieldAudit1';
import {hamletHouse,fieldHamletHouse,fieldHamletFeature,littleGate} from './field-settlement-art.mjs?v=settlementArea1';
import {marineCoastPaint,marinePlantAllowed,marineReefSurface,marineReefRocks,marineShoreStoneSite,MARINE_STONE_SPACING} from './marine-coast.mjs?v=regionalRock1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
import {paintSeaShore} from './water-edge.mjs?v=waterPresence2';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {buildingContact,rockContact} from './contact-light.mjs';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS,ease,forestSurface} from './natural-forest.mjs?v=fieldAudit1';
import {createFissureRepair} from './earth-repair.mjs?v=fieldAudit1';
import {EARTH_WORLD_GATE,CLAY_WORLD_GATE,EARTH_NEXT_GATE} from './earth-journey.mjs?v=fieldAudit1';
import {FAR_WORLD} from './lake-voyage.mjs?v=partyPolish1';
import {addRegionalUnderstory,addRegionalForestDepth} from './sawane-regional-planting.mjs?v=fieldAudit1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=fieldAudit1';
import {createSeaWater,createRegionalWater,paintRegionalDepth,updateRegionalWater} from './sawane-water-surface.mjs?v=fieldAudit1';
import {regionalWaterQuad,connectedSeaPaint} from './sawane-regional-water.mjs?v=fieldAudit1';
import {waterFinish,addMeadowPockets} from './nature-polish.mjs?v=waterSky1';
import {roadFace,pathPaint} from './nature-craft.mjs?v=rockPaint1';
import {PASS_OUTCROPS} from './mountain-pass.mjs?v=rockpass1';
import {addHanagasumino} from './hanagasumino.mjs?v=fieldAudit1';
import {mountUnderstorySprites} from './forest-understory.mjs?v=fieldAudit1';
import {overlandSusukiPlanting,overlandSasaPlanting,mountSusukiSprites} from './susuki-habitat.mjs?v=gearEffects1';
import {buildOverlandNature} from './overland-nature.mjs?v=fieldAudit1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {makeForestCards} from './tree-cards.mjs?v=treeFacing1';
import {inkTreeLibrary} from './ink-world.mjs?v=fieldAudit1';
import {celMaterial} from './toon.mjs';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {overlandWalkable,PASS_GATE,SEA,LAKE,geography,deepLake,shore,overlandGrid,overlandFloor,overlandOrigin,VILLAGE_GATE,OVERLAND_PASS,RETURN_FARM,divideX,worldCrackDist,worldCrackCenter,worldCrackHalf,WORLD_EAST_LIMIT} from './overland.mjs?v=fieldAudit1';
const col=x=>new T.Color(x),C=n=>Math.max(0,Math.min(1,n));
const marineAt=(x,z,s)=>marinePlantAllowed(x+WEST_REGION_OFFSET.x,z+WEST_REGION_OFFSET.z,s);
const reefAt=(x,z)=>marineReefSurface(x+WEST_REGION_OFFSET.x,z+WEST_REGION_OFFSET.z);

const hash=(i,j)=>{const f=Math.sin(71.169*i+37.411*j)*43758.545;return f-Math.floor(f);};
const Q=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k);};
const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const lit=celMaterial({vertexColors:true,side:T.DoubleSide});
const mesh=(g,m=lit)=>new T.Mesh(geometryFor(g),m);
function fieldMargins(g,h){
 const pockets=[[-5.8,-13.7,1.7,1.4,'dry'],[.7,-14.2,2.3,1.3,'damp'],
 [9.7,-8.1,2.4,1.75,'damp'],[7.0,9.8,2.7,1.6,'dry'],[-9.8,5,1.5,1.1,'dry']];
 const leaf=[0x63815a,0x8e9d61,0x7c8d58,0x9a9e68].map(col);
 for(let i=0;i<pockets.length;i++){
  const [ax,az,rx,rz,kind]=pockets[i];
  for(let j=0;j<12;j++){
   const a=j*2.39996+i,f=Math.sqrt((j+.5)/12),x=ax+Math.cos(a)*rx*f,z=az+Math.sin(a)*rz*f,t=geography(x,z);
   if(!marineAt(x,z,t.s)||t.s<1.72||t.l<.45||t.pass.taper>.25||Math.min(t.road,t.east,t.side)<1.78||kind==='damp'&&t.l>3.2)continue;
   const y=h(x,z)-.016,size=(kind==='damp'?.24:.18)+.14*hash(i,j);
   for(let k=0;k<5;k++){
    const turn=a+k*2.4,w=kind==='damp'?.021:.041,l=size*(.86+.28*hash(k,j));
    const ux=Math.cos(turn),uz=Math.sin(turn),bend=kind==='damp'?.39:.68;
    const base=[x,y,z],mid=[x+ux*l*bend*.42,y+l*.53,z+uz*l*bend*.42];
    const tip=[x+ux*l*bend,y+l*.95,z+uz*l*bend],tint=leaf[(i+k)%leaf.length];
    for(const side of [-1,1]){
     const edge=[mid[0]-uz*w*side,mid[1]-.009,mid[2]+ux*w*side];
     face(g,base,edge,mid,tint.clone().multiplyScalar(side<0?.87:1.0));
     face(g,mid,edge,tip,tint.clone().multiplyScalar(side<0?.91:1.05));
    }
   }
  }
 }
}

function box(g,x,y,z,w,h,d,k){
 const [l,r,a,b,H]=[x-w*.5,x+w*.5,z-d*.5,z+d*.5,y+h],c=col(k);
 const p=[ [l,y,a],[r,y,a],[r,y,b],[l,y,b],[l,H,a],[r,H,a],[r,H,b],[l,H,b] ];
 for(const [u,v,s,t,m] of [[4,7,6,5,1.1],[0,1,5,4,.7],[1,2,6,5,.83],[2,3,7,6,1],[3,0,4,7,.92]])Q(g,p[u],p[v],p[s],p[t],c.clone().multiplyScalar(m));
}
export function buildOverland(scene,soft,ink,atmosphere=true,plants=false,connected=false){
 let restored=false;
 const step=overlandGrid(soft),h=(x,z)=>overlandFloor(x,z,step,restored),terrain=meshData(),fissured=meshData(),mended=meshData(),waters=meshData(),pond=meshData(),objects=meshData(),islands=meshData();
 const solids=[],trees=[],rocks=[],settlementObjects=[],repairFences=[];
 // Keep small landmark geometry and its grounded footprint together.
 const groundBox=(x,y,z,w,H,d,k)=>{box(objects,x,y,z,w,H,d,k);solids.push({x,z,rx:w*.5,rz:d*.5});};
 const occupied=(x,z,r=0)=>WEST_FIELD_SETTLEMENT_SITES.some(s=>fieldSettlementContains(s,{x,z},r));
 // Geometry follows the same conceptual footprint and entrance line as
 // walking. Per-house ellipses are not the field settlement boundary.
 const placeRotated=(g,emit,x,y,z,yaw)=>{
  const start=g.p.length;emit(g);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(let i=start;i<g.p.length;i+=3){
   const X=g.p[i],Z=g.p[i+2];g.p[i]=x+c*X+s*Z;g.p[i+1]+=y;g.p[i+2]=z-s*X+c*Z;
  }
 };
 function placeSettlement(site){
  for(const [variant,house] of site.houses.entries()){
   const {x,z,w,d,h:H,wall,roof}=house,posts=[-1,1].flatMap(a=>[-1,1].map(b=>h(x+a*w*.51,z+b*d*.51)));
   const y=Math.max(h(x,z),...posts)+.02,foot=Math.max(.36,y-Math.min(...posts)+.08);
   fieldHamletHouse(objects,{x,y,z,w,d,h:H,foot,style:site.id,variant});
  }
  const f=site.feature;
  if(f){
   const extent={lake:[.57,-.30,.30],earth:[.40,-1.40,.05]}[f.style].map(v=>v*f.scale);
   const [rx,z0,z1]=extent,ys=[-rx,rx].flatMap(dx=>[z0,z1].map(dz=>h(f.x+dx,f.z+dz))),Y=Math.max(h(f.x,f.z),...ys)+.01;
   const low=Math.min(...ys);
   if(Y-low>.075)box(objects,f.x,low-.08,f.z+(z0+z1)/2,rx*2+.02,Y-low+.08,z1-z0+.02,0x90836b);
   fieldHamletFeature(objects,{...f,y:Y});
  }
  const makeFence=(mended=false)=>{
   const fence=meshData();
   for(const {a,b} of fieldSettlementFenceSegments(site)){
    const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz),n=Math.ceil(L/.32),yaw=Math.atan2(-dz,dx);
    for(let i=0;i<n;i++){
     const f=(i+.5)/n,x=a.x+dx*f,z=a.z+dz*f,y=overlandFloor(x,z,step,mended)-.035;
     const t=geography(x,z,false,mended);if(t.l<.25||t.s<.4||site.id==='earth'&&!mended&&worldCrackDist(x,z)<.6)continue;
     box(fence,x,y,z,.105,.58,.105,0x8c7352);
     placeRotated(fence,g=>box(g,0,.25,0,L/n+.025,.058,.09,0x786647),x,y,z,yaw);
    }
   }
   const wall=mesh(fence);wall.name=site.id+'-field-fence'+(mended?'-restored':'');scene.add(wall);settlementObjects.push(wall);return wall;
  };
  const wall=makeFence();
  if(site.id==='earth'){
   const healedFence=makeFence(true);healedFence.visible=false;repairFences.push([wall,healedFence]);
  }
  for(const p of [site.south,site.north,site.west,site.east].filter(Boolean)){
   const yaw=site.frame?Math.atan2(-site.frame.u,-site.frame.v):0;
   const g=meshData();
   // The diagonal pottery entry has a narrow base on the through-road
   // side, leaving the existing east route beside the gate unobstructed.
   if(site.frame){
    const gateWidth=1.99;
    for(const s of [-1,1]){
     box(g,s*gateWidth*.50,-.29,0,.13,1.34,.11,0x806747);
     box(g,s*gateWidth*.50,-.28,0,.16,.33,.17,0x898570);
    }
    box(g,0,.84,0,gateWidth+.35,.13,.13,0x806747);
    box(g,0,1.02,0,gateWidth+.49,.15,.26,0x685a4d);
   }else littleGate(g,0,0,0,p.halfWidth*2+.30,0x806747);
   const obj=mesh(g);obj.name=site.id+'-field-entrance'+(site.id==='earth'&&p.edge==='south'?'-rear':'');obj.position.set(p.x,h(p.x,p.z),p.z);obj.rotation.y=yaw;scene.add(obj);settlementObjects.push(obj);
  }
 }
 scene.background=col(0xd6e0cc);scene.fog=new T.FogExp2(0xb9cdd2,.0101);scene.userData.ink=ink;
 mountDaylightSky(scene,soft);
 scene.add(new T.HemisphereLight(0xfff7dd,0x61765c,1.18));
 const sun=new T.DirectionalLight(0xffebca,1.39);sun.position.set(-26,40,31);scene.add(sun);
 const rich=scene.userData.natureCraft,regional=scene.userData.sawaneRegional,pathHue=col(0xc3ac7d);
 const eastEdge=connected?WORLD_EAST_LIMIT:84;
 const [ox,oz]=overlandOrigin, nx=Math.ceil((eastEdge-ox)/step)+1,nz=Math.ceil((38-oz)/step)+1;
 const vertex=(x,z,isRestored)=>{const p=geography(x,z,false,isRestored),v=[x,connected&&x===eastEdge?overlandFloor(x,z,step,isRestored):p.y,z];if(rich)v.dirt=Math.max((1-p.pass.taper)*pathPaint(p.road,1.0,.97)*.93+p.pass.dust*.84,pathPaint(p.east,.55,.90)*.72,pathPaint(p.side,.46,.62)*.75)*(1-p.crack);return v;};
 const tiles=Array.from({length:nz},(_,j)=>Array.from({length:nx},(_,i)=>vertex(connected?Math.min(eastEdge,ox+i*step):ox+i*step,oz+j*step,true)));
 const emit=(target,u,v,w,i,j,isRestored)=>{
   const x=(u[0]+v[0]+w[0])/3,z=(u[2]+v[2]+w[2])/3,t=geography(x,z,false,isRestored);
   if(t.s<-2.9&&!t.reefFeature&&![u,v,w].some(p=>reefAt(p[0],p[2])))return;
   const m=.5+.28*Math.sin(x*.24+z*.26)+.22*Math.cos(z*.48-x*.22);
   const g=col(ink?0x728956:0x789259).lerp(col(0xa6a96a),m);
   g.lerp(col(0x5d7555),C(t.foothill/3.6)*.77);
   g.lerp(col(0x778071),C((t.ridge-1.2)/4.2)*.82);
   if(t.hills>3.8)g.lerp(col(0x5b7769),C((t.hills-3.5)/6.8));
   if(Math.min(t.s,t.l)<2)g.lerp(col(0xb6a985),C(.3+(2-Math.min(t.s,t.l))*.23));
   if(!rich){
    g.lerp(col(0xcaad79),(1-t.pass.taper)*C((1.98-t.road)/1.13)*.94+t.pass.dust*.91);
    g.lerp(col(0xbea375),C((1.43-t.east)/.91)*.70).lerp(col(0xc1a677),C((1.08-t.side)/.7)*.77);
   }
   g.lerp(col(0x777864),C(t.pass.lift*.35));
   if(!isRestored&&worldCrackDist(x,z)<.86){
    const d=worldCrackDist(x,z),band=.48+.52*Math.sin(t.y*5.6+z*.54+x*.44)**2;
    g.lerp(col(d<-.65?0x382d25:0x875238).lerp(col(0xb17b55),band*.5),C((.86-d)/.82));
   }
   g.multiplyScalar(.95+hash(i,j)*.095);
   if(!regional&&t.l>.15){
    const dx=(geography(x+.5,z,false,isRestored).y-geography(x-.5,z,false,isRestored).y),dz=(geography(x,z+.5,false,isRestored).y-geography(x,z-.5,false,isRestored).y);
    g.copy(marineCoastPaint({x:x+WEST_REGION_OFFSET.x,z:z+WEST_REGION_OFFSET.z,shore:t.s,y:t.y,kind:t.s>0?'land':'sea',reefFeature:t.reefFeature,road:Math.min(t.road,t.side,t.east)},dx,dz,{color:g,soil:0,cover:0,rock:0}).color);
   }
   if(rich)roadFace(target,[u,v,w],g,pathHue,p=>p.dirt);else face(target,u,v,w,g);
 };
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
  const a=tiles[j][i],b=tiles[j][i+1],c=tiles[j+1][i+1],d=tiles[j+1][i];
  for(const [u,v,w] of [[a,c,b],[a,d,c]]){
   if([u,v,w].some(p=>worldCrackDist(p[0],p[2])<1.6)){
    emit(mended,u,v,w,i,j,true);
    emit(fissured,...[u,v,w].map(p=>vertex(p[0],p[2],false)),i,j,false);
   }else emit(terrain,u,v,w,i,j,true);
  }
 }
 const earth=mesh(terrain),broken=mesh(fissured),healed=mesh(mended);
 earth.userData.surface=broken.userData.surface=healed.userData.surface=true;
 broken.userData.regionalGroundAccent=(x,z,t)=>{
  const d=worldCrackDist(x,z),p=geography(x,z,false,false);
  if(d>.85||p.s<0)return t;
  const k=C((.85-d)/.80),band=.6+.4*Math.sin(p.y*5.6+z*.54+x*.44)**2;
  const rock=col(d<-.64?0x362921:0x976449).multiplyScalar(band),color=new T.Color(...t.rgb).lerp(rock,k);
  return {rgb:[color.r,color.g,color.b],mix:Math.max(t.mix*(1-k),k*.35)};
 };
 broken.name='world-earth-fissure';healed.name='world-earth-restored';healed.visible=false;scene.add(earth,broken,healed);
 // Thin sediment bands follow the same triangulated vertical rock faces.
 const strata=meshData(),pt=(x,z)=>[x,overlandFloor(x,z,step,false)+.025,z];
 for(let z=-56;z<29;z+=.32){
  if(shore(worldCrackCenter(z),z)<1.2)continue;
  for(const sign of [-1,1])for(const [a,b,k] of [[-.53,-.26,0x673e2b],[-.26,-.05,0x9f6747],[-.05,.19,0x865135]]){
   const edge=(z,q)=>worldCrackCenter(z)+sign*(worldCrackHalf(z)+q);
   Q(strata,pt(edge(z,a),z),pt(edge(z+.32,a),z+.32),pt(edge(z+.32,b),z+.32),pt(edge(z,b),z),col(k).multiplyScalar(.92+hash(z,sign)*.14));
  }
 }
 const scar=mesh(strata,flat);scar.name='world-fissure-rock-strata';scene.add(scar);
 // Refine only the coastal tiles where the signed depth includes real
 // shoals and reef peaks. The rest of the ocean remains the same mesh.
 const coastalBedCache=new Map(),coastalBed=(x,z)=>{
  const k=x+','+z;if(coastalBedCache.has(k))return coastalBedCache.get(k);
  const h=overlandFloor(x,z,step,true);coastalBedCache.set(k,h);return h;
 };
 for(let z=-70;z<121;z+=5)for(let x=-145;x<(connected?WORLD_EAST_LIMIT:100);x+=5){
  const d=shore(x+2.5,z+2.5);if(d>5.5)continue;
  const fine=d>-5.7||[[-2.5,-2.5],[-2.5,2.5],[2.5,-2.5],[2.5,2.5],[0,0]].some(([u,v])=>reefAt(x+2.5+u,z+2.5+v));
  const stride=fine?1.25:5;
  for(let dz=0;dz<5;dz+=stride)for(let dx=0;dx<5;dx+=stride){
   const X=x+dx,Z=z+dz;
   const tint=col(0x759d97).lerp(col(0x568a93),C(-d/28)).multiplyScalar(.93+.12*hash(X,Z));
   const vertices=[[X,SEA,Z],[X,SEA,Z+stride],[X+stride,SEA,Z+stride],[X+stride,SEA,Z]];
   if(connected){for(const i of [0,1,2,0,2,3]){const v=vertices[i],c=connectedSeaPaint(v[0],v[2],SEA,coastalBed(v[0],v[2]),soft);waters.p.push(...v);waters.c.push(c.r,c.g,c.b);}}
   else if(regional)regionalWaterQuad(waters,vertices,'sea',(x,z)=>reefAt(x,z)?Math.max(0,SEA-coastalBed(x,z))*3.4:-shore(x,z));else Q(waters,...vertices,tint);
  }
 }
 for(let z=-28;z<-6;z+=.85)for(let x=-1;x<16;x+=.82){
  const d=deepLake(x+.41,z+.42);if(d>.56)continue;
  const tint=col(0x91b6a0).lerp(col(0x679e9d),C(-d/6)).multiplyScalar(.94+.083*hash(x,z));
  const vertices=[[x,LAKE,z],[x,LAKE,z+.85],[x+.82,LAKE,z+.85],[x+.82,LAKE,z]];
  if(regional)regionalWaterQuad(pond,vertices,'lake',(x,z)=>Math.max(0,LAKE-overlandFloor(x,z,step)));else Q(pond,...vertices,tint);
 }
 addMeadowPockets(scene,[[-4,-12,4,2.8,82,1],[7,-10,4.2,3.2,97,0],[3.8,11.8,4.1,3.6,85,2],[13,7,3.8,4.2,80,2]],(x,z)=>{
  const t=geography(x,z);
  return marineAt(x,z,t.s)&&t.s>1.4&&t.l>1&&Math.min(t.road,t.side,t.east)>2.05?h(x,z):null;
 });
 const localSea=waterFinish(mesh(waters,soft?flat:createSeaWater({windShore:connected,windTransition:connected?[WORLD_EAST_LIMIT,18]:[0,0],smallBoatRange:connected})),'sea',(x,z)=>-shore(x,z));localSea.name='walking-sea';if(!soft)paintSeaShore(localSea,coastalBed,SEA);
 // The inland lake has a real continuous bed. The wide sea does not:
 // keep its existing solid surface rather than blending against sky.
 const lakeDepth=(x,z,y=LAKE)=>Math.max(0,y-overlandFloor(x,z,step));
 const lakeWater=waterFinish(mesh(pond,createRegionalWater('lake',sun.position,{clearShallows:true,springClarity:true})),'lake',lakeDepth);
 lakeWater.name='walking-lake';lakeWater.renderOrder=-1;paintRegionalDepth(lakeWater);
 scene.add(localSea,lakeWater);
 // The shared broad world already has its real mountains in geography().
 // Never mount local-map scenic ridge meshes here: their independent range
 // crosses actual coastlines and the connected wind region.
 // Readable, small landmark models on the zoomed-out world, not building interiors.
 for(const site of WEST_FIELD_SETTLEMENT_SITES)placeSettlement(site);
 // A small lakeshore landing marks the new approach at the same scale
 // as the village icon, connected by the short dirt spur.
 const bankDock=meshData(),dz=-13;
 for(let i=0;i<8;i++){
  const x=12.76+i*.245;
  box(bankDock,x,1.22,dz,.227,.085,.64,[0x88704e,0xa0835f,0x927150][i%3]);
 }
 for(const x of [12.85,13.67,14.45])for(const z of [dz-.24,dz+.24]){
  box(bankDock,x,Math.min(h(x,z),.70),z,.10,1.45-Math.min(h(x,z),.70),.10,0x69533b);
 }
 for(const sign of [-1,1]){const x=FAR_WORLD.x+sign*.85,z=FAR_WORLD.z;box(bankDock,x,h(x,z)-.03,z,.13,.54,.13,0x806747);}
 const landing=mesh(bankDock);landing.name='far-bank-field-landing';scene.add(landing);
 // The mine stands in the mountain, independently of the village.
 const cave=meshData(),M=CLAY_WORLD_GATE,Y=h(M.x,M.z),front=M.z-.10;
 const ring=(a,depth,outer)=>{
  const shape=outer?1+.095*Math.sin(a*6.0+.9)+.07*Math.cos(a*3.3):1,rx=outer?2.65:1.14,ry=outer?3.18:1.77;
  return [M.x+Math.cos(a)*rx*shape,Y+Math.sin(a)*ry*shape-.12,front-depth];
 };
 for(let i=0;i<28;i++){
  const a=i*Math.PI/28,b=(i+1)*Math.PI/28,k=col(0x937355).multiplyScalar(.88+.18*hash(i,23));
  Q(cave,ring(a,0,true),ring(b,0,true),ring(b,0,false),ring(a,0,false),k);
  Q(cave,ring(a,0,true),ring(a,3.25,true),ring(b,3.25,true),ring(b,0,true),k.clone().multiplyScalar(.83));
  Q(cave,ring(a,0,false),ring(b,0,false),ring(b,2.92,false),ring(a,2.92,false),col(0x514036).multiplyScalar(.75+.14*hash(i,23)));
  // A dark, naturally recessed aperture is readable from the fixed overhead camera.
  face(cave,[M.x,Y-.065,front-.24],ring(a,.24,false),ring(b,.24,false),col(0x24211e));
 }
 for(const sign of [-1,1]){
  box(cave,M.x+sign*1.10,Y-.08,front+.05,.19,1.82,.22,0x775338);
  solids.push({x:M.x+sign*1.95,z:M.z-.65,rx:.82,rz:1.25});
  for(let j=0;j<4;j++){
   const x=M.x+sign*(2.32+j*.62),z=M.z+.15-j*.24,sz=.42+hash(j,sign)*.49;
   rocks.push({kind:'bank',x,z,y:h(x,z)-.32,sx:sz*1.19,sy:sz*.92,sz:sz*1.2,angle:j*.73,tone:.86});
  }
 }
 box(cave,M.x,Y+1.72,front+.04,2.36,.21,.30,0x755036);
 const tip=(x,z)=>[x,h(x,z)+.033,z];
 Q(cave,tip(M.x-1.06,front-.60),tip(M.x+1.06,front-.60),tip(M.x+.78,front+.56),tip(M.x-.78,front+.56),col(0x4f4133));
 const mouth=mesh(cave);mouth.name='field-clay-mine-volumetric-mouth';scene.add(mouth);
 // A small stack of transport baskets at the real mine path.
 for(let i=0;i<3;i++){const x=M.x+2.3+i*.36,z=M.z+1.1+i*.20;groundBox(x,h(x,z),z,.32,.32,.30,0x866342);}
 // The compact landmark hints at the valley behind the pass; it is not another entrance.
 const {x:homeX,z:homeZ,w:W,d:D}=RETURN_FARM.house;
 const cornerHeights=(x,z,w,d)=>[-1,1].flatMap(a=>[-1,1].map(b=>h(x+a*w*.5,z+b*d*.5)));
 const houseGround=cornerHeights(homeX,homeZ,W+.16,D+.16),homeY=Math.max(...houseGround);
 const footing=homeY-Math.min(...houseGround)+.20;
 const farmhouse=meshData();
 box(farmhouse,0,-footing,0,W+.16,footing+.015,D+.16,0x887b60);
 hamletHouse(farmhouse,0,0,0,W,D,.56,0xb89260,0x624b3b,.36,regional);
 const house=mesh(farmhouse);
 house.name='mirror-valley-farmhouse';house.position.set(homeX,homeY,homeZ);scene.add(house);
 const landmarkFade=createForegroundClearance([house],{soft});
 solids.push({x:homeX,z:homeZ,rx:1.36,rz:.98});
 // Water-dark bands with discrete bunds echo the valley's stepped paddies.
 const paddy=meshData(),paddyGlints=[];
 for(const {x,z,w,d} of RETURN_FARM.paddies){
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
  const ground=cornerHeights(x,z,w,d),y=Math.max(...ground)+.025;
  const bank=y-Math.min(...ground)+.16;
  box(objects,x,y-bank,z,w,bank,d,0x827a4f);
  Q(paddy,[a+.06,y+.016,c+.055],[a+.06,y+.016,e-.055],[b-.06,y+.016,e-.055],[b-.06,y+.016,c+.055],col(0x718d73));
  for(const side of [-1,1]){box(objects,x,y,z+side*d*.47,w,.072,.07,0xa39a56);box(objects,x+side*w*.48,y,z,.072,.072,d,0xa39a56);}
  for(let i=0;i<3;i++){
   box(objects,x+.24*(i-1),y+.021,z,.028,.085,.026,0x627b49);
   paddyGlints.push({x:x+.26*(i-1)-.10,z:z+(i-1)*.17,y:y+.026,a:x+1.9*i,w:.12+hash(i,x)*.14});
  }
  solids.push({x,z,rx:w*.49,rz:d*.48});
 }
 const fields=mesh(paddy,flat);fields.name='mirror-valley-terraced-paddies';scene.add(fields);
 for(const [x,z,size,kind] of [[4.2,17.9,2.0,'cedar'],[5.2,15.95,1.9,'pine'],[14.4,15.0,2.35,'cedar'],[15.7,17.6,2.65,'pine'],[14.25,18.35,1.85,'cedar']]){
  trees.push({kind,x,z,y:h(x,z)-.065,sx:size*.86,sy:size,sz:size*.92,angle:hash(x,z)*6.28,tone:.86});
  solids.push({x,z,rx:size*.095,rz:size*.095,natural:true});
 }
 for(const [along,across,sx,sy,sz,kind] of PASS_OUTCROPS){
  const {x,z}=OVERLAND_PASS.at(along,across);
  rocks.push({kind,x,z,y:h(x,z)-.32,angle:hash(x,z)*6.28,sx,sy,sz,tone:.90});
  solids.push({x,z,rx:sx*.64,rz:sz*.61,natural:true});
 }
 for(let i=0;i<(soft?288:448);i++){
  const x=-48+hash(i,1)*115,z=-55+hash(i,3)*77,t=geography(x,z);
  if(occupied(x,z,1.1)||!marineAt(x,z,t.s)||t.s<2.7||t.l<1.38||Math.min(t.road,t.side,t.east)<2.0||worldCrackDist(x,z)<2.0||Math.hypot(x-CLAY_WORLD_GATE.x,z-CLAY_WORLD_GATE.z)<4.3||Math.hypot(x-EARTH_WORLD_GATE.x,z-EARTH_WORLD_GATE.z)<4.4||Math.hypot(x+3.45,z+18.8)<5.4||Math.hypot(x-9.1,z-16.3)<5.4)continue;
  if(x>-6&&x<9&&z<16&&z>-16&&hash(i,8)<.63)continue;
  if(trees.some(p=>Math.hypot(x-p.x,z-p.z)<1.53))continue;
  const distant=x<-25||x>WORLD_EAST_LIMIT||z<-28,k=['cedar','pine','cedar','maple','amber'][i%5],size=2.05+hash(i,2)*2.48;
  trees.push({kind:k+(distant?'-far':''),x,z,y:h(x,z)-.055,sx:size*(.80+.19*hash(i,7)),sy:size,sz:size*.92,angle:hash(i,6)*6.28,tone:.87+.21*hash(i,12)});
  if(!distant)solids.push({x,z,rx:size*.095,rz:size*.095,natural:true});
 }
 for(let i=0;i<102;i++){
  const x=-29+hash(i,21)*95,z=-32+hash(i,22)*53,t=geography(x,z);
  if(occupied(x,z,.7)||t.s<1.74||t.l<.42||Math.min(t.road,t.side,t.east)<1.47||worldCrackDist(x,z)<1.9||Math.hypot(x-CLAY_WORLD_GATE.x,z-CLAY_WORLD_GATE.z)<3.8||Math.hypot(x-EARTH_WORLD_GATE.x,z-EARTH_WORLD_GATE.z)<3.9||Math.hypot(x+3.45,z+19)<4.7||Math.hypot(x-11.2,z-16.6)<3.3)continue;
  const size=.32+hash(i,23)**1.75*1.2;
  rocks.push({kind:i%3?'moss':'bank',x,z,y:h(x,z)-.085,angle:hash(i,21)*6.28,sx:size,sy:size*.77,sz:size*.83,tone:.87+.21*hash(i,24)});
  if(size>.54)solids.push({x,z,rx:size*.68,rz:size*.58,natural:true});
 }
 // Add individual outcrops and native woodland on the impassable divide.
 // Every prop uses the same sampled terrain as the walkable field.
 for(let i=0;i<24;i++){
  const z=-29+i*2.18+.54*hash(i,90),x=divideX(z)+(hash(i,91)-.5)*3.8,t=geography(x,z);
  if(t.l<2||t.s<3||t.ridge<2.8||Math.min(t.road,t.east,t.side)<2.3)continue;
  const size=.68+hash(i,92)*.84;
  rocks.push({kind:i%3?'moss':'bank',x,z,y:h(x,z)-size*.28,angle:hash(i,93)*6.28,sx:size*1.28,sy:size*.93,sz:size*.86,tone:.89});
  const xx=x+(i%2?-.85:.85),zz=z+.87,b=geography(xx,zz),H=2.0+hash(i,94)*1.25;
  if(b.ridge>2.8&&b.l>2.2&&b.s>3&&trees.every(p=>Math.hypot(p.x-xx,p.z-zz)>1.65))
   trees.push({kind:i%3?'cedar':'pine',x:xx,z:zz,y:h(xx,zz)-.055,sx:H*.83,sy:H,sz:H*.92,angle:hash(i,95)*6.28,tone:.85});
 }
 // Rocky shoreline slabs and exposed offshore reefs share the exact
 // west-to-atlas origin used by the continuous world sampler.
 const seaRockTerrain=p=>{const x=p.x-WEST_REGION_OFFSET.x,z=p.z-WEST_REGION_OFFSET.z,t=geography(x,z,false,true);return {x:p.x,z:p.z,kind:t.s>0&&t.l>0?'land':t.l<0?'lake':'sea',shore:t.s,y:t.y,road:Math.min(t.road,t.side,t.east),tidePool:t.tidePool};};
 const ms=MARINE_STONE_SPACING;
 for(let i=Math.floor((ox+WEST_REGION_OFFSET.x)/ms);i<=Math.ceil((eastEdge+WEST_REGION_OFFSET.x)/ms);i++)for(let j=Math.floor((oz+WEST_REGION_OFFSET.z)/ms);j<=Math.ceil((38+WEST_REGION_OFFSET.z)/ms);j++){
  const p=marineShoreStoneSite(i,j,seaRockTerrain);if(!p)continue;
  const x=p.x-WEST_REGION_OFFSET.x,z=p.z-WEST_REGION_OFFSET.z;if(x>=eastEdge)continue;
  rocks.push({...p,x,z,y:h(x,z)-.11});solids.push({x,z,rx:p.rx,rz:p.rz});
 }
 for(const p of marineReefRocks().filter(p=>p.x<150)){
  const x=p.x-WEST_REGION_OFFSET.x,z=p.z-WEST_REGION_OFFSET.z;rocks.push({...p,x,z,y:h(x,z)-.14});
 }
 const forest=(regional?regionalWoodland(trees,scene.userData.regionalTreeAtlas,'overland-forest',{height:h,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:scene.userData.regionalTreeVolume?((x,z)=>{const p=geography(x,z);return Math.min(p.road,p.side,p.east);}):undefined}):null)
  ??makeForestCards(trees,scene.userData.natureCards,'overland-forest')??placeLibrary(inkTreeLibrary(soft,Boolean(rich)),trees,soft,'overland-forest');
 forest.userData.natureCanopies=trees;
 scene.userData.groundContacts=[buildingContact(RETURN_FARM.house),...rocks.filter(p=>p.sx>=.32).map(rockContact)];
 const landmarkObjects=mesh(objects),bankRocks=placeLibrary(inkRockLibrary(),rocks,soft,'overland-banks');
 scene.add(landmarkObjects,forest,bankRocks);
 if(regional)mountDenseForest(scene,{bounds:[-54,72,-58,22],spacing:2.4,limit:WOODLAND_LIMITS.world,seed:21,existing:trees,height:h,eligible:(x,z)=>{
  const t=geography(x,z,false,true);
  return !occupied(x,z,1.1)&&marineAt(x,z,t.s)&&t.s>3.2&&t.l>2.2&&Math.max(t.hills,t.ridge,t.foothill)>3.0&&Math.min(t.road,t.side,t.east)>3.2&&worldCrackDist(x,z)>2.2&&t.mineRise<1.8&&!overlandWalkable(x,z,.16,false,true)&&[PASS_GATE,VILLAGE_GATE,EARTH_WORLD_GATE,CLAY_WORLD_GATE].every(p=>Math.hypot(x-p.x,z-p.z)>5.0);
 }},'overland-dense-forest');
 if(regional){
  const margin=meshData();fieldMargins(margin,h);
  if(margin.p.length){const m=mesh(margin,flat);m.name='overland-field-margins';scene.add(m);}
 }

 addRegionalForestDepth(scene,[[-15,-28,13,10,128,3.4],[22,-25,13,12,141,3.8],[29,9,12,11,91,3.33],[-17,10,9,10,81,3.0],[42,-21,12,9,95,3.3],[43,9,9,7,70,3.1],[62,-24,9,7,65,3.3]],(x,z)=>{
  const t=geography(x,z);
  return !occupied(x,z,1.1)&&Math.max(t.hills,t.ridge)>4.1&&t.s>4&&t.l>2.3&&worldCrackDist(x,z)>2&&Math.hypot(x-CLAY_WORLD_GATE.x,z-CLAY_WORLD_GATE.z)>4.5&&Math.min(t.road,t.side,t.east)>4.4?h(x,z):null;
 },trees,soft);
 addRegionalUnderstory(scene,[[-3,-13,5.3,3.3,24,'flower'],[10,-11,3.1,4.1,24,'reed'],[8,10,4.7,4,24,'fern'],[-12,0,5,4,20,'fern']],(x,z,kind)=>{
  const t=geography(x,z);
  if(!marineAt(x,z,t.s)||t.s<1.8||t.l<1.0||Math.min(t.road,t.side,t.east)<2.2||Math.hypot(x+3.45,z+18.8)<6||t.pass.taper>.2)return null;
  return kind==='reed'&&t.l>3.7?null:h(x,z);
 },soft);
 const ripples=meshData(), lines=[];
 for(let i=0;i<(atmosphere?175:102);i++){
  const lake=i<89;
  const x=lake?-.5+hash(i,48)*15:-43+hash(i,49)*85,z=lake?-26+hash(i,47)*18:11+hash(i,47)*36;
  if(lake?deepLake(x,z)>-.65:shore(x,z)>-2)continue;
  lines.push({x,z,lake,a:hash(i,31)*6.28,w:.15+hash(i,41)**2*.98});
  face(ripples,[0,0,0],[0,0,0],[0,0,0],col(lake?0xcce2c9:0xc0dcd2));
 }
 for(const ripple of paddyGlints){
  lines.push(ripple);
  face(ripples,[0,0,0],[0,0,0],[0,0,0],col(0xc8ddd0));
 }
 const shimmer=mesh(ripples,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:regional?.30:.44}));
 const pos=shimmer.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage);shimmer.frustumCulled=false;scene.add(shimmer);
 const showHanagasumino=addHanagasumino(scene,'world',SEA,ink,localSea);
 const nature=buildOverlandNature(scene,h,soft,plants);
 // Painted silvergrass is visible even in the connected world whose optional flower animation is off.
 const obstacles=buildObstacleIndex(solids);
 const canPlant=(x,z)=>obstacles.blocks(x,z,x,z,.25);
 const silver=overlandSusukiPlanting(h,soft,canPlant);
 mountSusukiSprites(scene,silver,'overland-silvergrass');
 mountUnderstorySprites(scene,overlandSasaPlanting(h,soft,(x,z)=>canPlant(x,z)||silver.some(p=>Math.hypot(p.x-x,p.z-z)<.75)),'overland-sasa');
 let last=-1;
 function update(t,_opened,_camera,hero){
  landmarkFade(scene.userData.foregroundClock??t,_camera,scene.userData.foregroundTargets??(hero?[hero]:[]),h);
  nature(t,hero);
  if(last>=0&&Math.abs(t-last)<.075)return;
  last=t;updateRegionalWater(lakeWater.material,t);lines.forEach(({x,z,y:surfaceY,lake,a,w},i)=>{
   const shallow=surfaceY!==undefined,q=x+(shallow?.055:.31)*Math.sin(t*.43+a),p=z+(shallow?.036:.13)*Math.sin(t*.49+a);
   const y=surfaceY??((lake?LAKE:SEA)+.018),k=w*(.57+.43*Math.sin(t*.51+a)**2);
   pos.setXYZ(i*3,q,y,p);pos.setXYZ(i*3+1,q+k,y,p-.04);pos.setXYZ(i*3+2,q+k*.43,y,p+.048);
  });pos.needsUpdate=true;
 }
 update(0);
 const setResolved=value=>{restored=Boolean(value);broken.visible=!restored;scar.visible=!restored;healed.visible=restored;for(const [old,next] of repairFences){old.visible=!restored;next.visible=restored;}};
 const repair=createFissureRepair(scene,broken,healed,scar,(x,z,r)=>overlandFloor(x,z,step,r),setResolved);
 return {neighborObjects:[landmarkObjects,bankRocks,landing,mouth,house,fields,...settlementObjects],height:h,obstacles,spawnObstacles:buildObstacleIndex([...rocks.map(r=>({x:r.x,z:r.z,rx:r.sx*.70,rz:r.sz*.70,angle:r.angle})),...trees.filter(t=>!t.kind?.endsWith('-far')).map(t=>({x:t.x,z:t.z,rx:t.sy*.105,rz:t.sy*.105}))]),encounterTrees:trees,castPositions:[],update,showHanagasumino,isResolved:()=>restored,setResolved(value){repair.reset();setResolved(value);},setRepairProgress:repair.progress};
}
