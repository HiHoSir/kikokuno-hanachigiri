import {mountShoreWork,mountWindPierRope,EAST_SHORE_WORK} from './shore-work-props.mjs?v=satoyamaShore1';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {lakeCarpentry} from './architecture.mjs?v=localFences1';
import {INNER_ISLET,FUUJIN_HERMITAGE,FOREST_TIDE_COVE,hermitBankDistance} from './inner-detours.mjs?v=coastShoulder1';
import {mountLocalFence} from './local-settlement-fence-scene.mjs?v=fieldAudit1';
import {frontagePlantClearance} from './frontage-geometry.mjs?v=villageLife1';
import {appendSettlementFence} from './architecture.mjs?v=localFences1';
import {contactShadeIndex,buildingContact} from './contact-light.mjs';
import {BRIDGE_VILLAGE,bridgeVillagePathDistance} from './wind-village-layout.mjs?v=villageLife1';
import {FIELD_SETTLEMENT_SITES,fieldSettlementFenceSegments,fieldSettlementClearance} from './field-settlement.mjs?v=fieldAudit1';
import {littleGate,fieldHamletFeature} from './field-settlement-art.mjs?v=settlementArea1';
import {localSettlementTerrain} from './field-settlement.mjs?v=fieldAudit1';
import {marinePlantAllowed,marineShoreStoneSite,MARINE_STONE_SPACING,marineReefRocks} from './marine-coast.mjs?v=regionalRock1';
import {forestLandmarkBlocks} from './forest-region.mjs?v=fieldAudit1';
import {mountForestLandscape} from './forest-landscape-scene.mjs?v=faunaArt1';
import {INNER_PORTS,forestPierAt,innerBoatFrame} from './inner-sea-route.mjs?v=fieldAudit1';
import {futureIslandTerrain,outlineChunkAt} from './world-island-outlines.mjs?v=fieldAudit1';
import {mountOffshoreKaisen} from './offshore-kaisen-scene.mjs?v=compactVillage2';
import {mountEastPortShrine} from './east-port-shrine-scene.mjs?v=villageLife1';
import {EAST_PORT,EAST_PORT_GATE,EAST_PORT_HARBOR_GATE,eastPortPathDistance} from './east-port-layout.mjs?v=villageLife1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {mountBridgeVillage,mountEastPort} from './wind-village-scene.mjs?v=gearEffects1';
import {mountWindAirEffects} from './wind-air-effects.mjs?v=villageLife1';
import {windOldRoadPlanting,windOldRoadStones,oldRoadTint} from './wind-old-road-landscape.mjs?v=satoyamaWind1';
import {mountSusukiSprites,windSilvergrassPartition} from './susuki-habitat.mjs?v=satoyama1';
import {windPaintedPlants} from './wind-painted-plants.mjs?v=natureAir1';
import {mountRoadsideDosojin} from './roadside-dosojin.mjs?v=villageLife1';
import {mountWindRoadStops,mountRoadChest} from './wind-road-stop-scene.mjs?v=villageLife1';
import {stopClearance,WIND_STOPS} from './wind-road-stops.mjs?v=villageLife1';
import * as T from './assets/three.mjs';
import {makeExpeditionScene,makeWorldBoat,createCoastalWind} from './world-expedition-scene.mjs?v=faunaArt1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=fieldAudit1';
import {naturalBedrock} from './natural-bedrock.mjs?v=cliffPass1';
import {regionalGroundSample} from './sawane-regional-art.mjs?v=fieldAudit1';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {WIND_MODEL,WEST_REGION_OFFSET,WIND_BRIDGE,WIND_PIER,WIND_LOOKOUT,WIND_ENTRY,WIND_DOCK,WIND_ROCK_SPACING,windRockSite,windFieldFenceFooting,windTerrain,windFloor,windGroundFloor,windWalkable,forestWalkable,windWaterObstacles,windBridgeAt as windBridgeAtForGate,windTreeSite,bridgeVillageWalkable,eastPortWalkable,eastPortFloor,eastPortGroundFloor,eastPortLocalTerrain,bridgeLocalFenceSegments,eastPortLocalFenceSegments,localWindPaintTerrain,windFieldTerrain,VILLAGE_GATES,WIND_SHRINE} from './wind-field-model.mjs?v=villageLife1';
const C=n=>new T.Color(n),quad=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k);};
const hash=(i,j)=>{const n=Math.sin(i*97.13+j*67.79)*43758.5453;return n-Math.floor(n);};
const wood=celMaterial({vertexColors:true,side:T.DoubleSide});
const leaves=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function box(g,x,y,z,w,h,d,col){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 for(const [n,m,k,l,f] of [[A,E,D,B,1.07],[a,b,B,A,.77],[b,c,D,B,.90],[c,e,E,D,.97],[e,a,A,E,.85]])quad(g,n,m,k,l,C(col).multiplyScalar(f));
}
const mesh=(g,mat=wood)=>new T.Mesh(geometryFor(g),mat);
function mountTideKnotIslet(root){
 const {x,z}=INNER_ISLET.shrine,y=windGroundFloor({x,z}),g=meshData();
 // Tiny weathered stone roadside shrine, sized to the actual island.
 box(g,x,y-.05,z,.79,.15,.68,0x797f72);
 box(g,x,y+.10,z,.56,.57,.48,0x998f7b);
 box(g,x,y+.23,z+.249,.24,.32,.028,0x433e32);
 box(g,x,y+.13,z+.34,.46,.09,.22,0x8b8675);
 for(const side of [-1,1]){
  const rz=z+side*.37;
  quad(g,[x-.43,y+.67,rz],[x+.43,y+.67,rz],[x+.39,y+.87,z],[x-.39,y+.87,z],C(0x747567));
 }
 box(g,x,y+.85,z,.83,.075,.17,0x868777);
 // Faint rope and two weathered paper streamers are recognizable from the
 // boat, without an artificial arrow directing the player to the reward.
 box(g,x,y+.61,z+.255,.53,.032,.04,0xc1a578);
 for(const dx of [-.12,.12])quad(g,[x+dx-.04,y+.61,z+.28],[x+dx+.04,y+.61,z+.28],[x+dx+.02,y+.44,z+.31],[x+dx-.05,y+.47,z+.31],C(0xc7c2ad));
 const shrine=mesh(g);shrine.name='tide-knot-islet-shrine';root.add(shrine);
 // Sparse beach grasses remain decorative and low enough to read the sand.
 const plants=meshData();for(let i=0;i<26;i++){const a=i*2.39996,r=.9+(i%7)*.16,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r,h=windGroundFloor({x:px,z:pz});
  if(windTerrain(px,pz).shore<1.2)continue;
  for(let k=0;k<4;k++){const ang=a+k*1.58,d=.07+.03*hash(i,k),height=.10+.15*hash(k,i);quad(plants,[px-.022,h,pz],[px+.022,h,pz],[px+Math.cos(ang)*d,h+height,pz+Math.sin(ang)*d],[px+Math.cos(ang)*d-.01,h+height,pz+Math.sin(ang)*d],C(0x879357).multiplyScalar(.75+hash(i,k)*.35));}}
 const grass=mesh(plants);grass.name='tide-knot-islet-grasses';root.add(grass);
 return shrine;
}

function mountFuujinHermitage(_scene,props,soft){
 const b=FUUJIN_HERMITAGE.hut,g=meshData(),floor=(x,z)=>windGroundFloor({x,z}),base=floor(b.x,b.z);
 let low=base,high=base;for(const x of [-1,1])for(const z of [-1,1]){const y=floor(b.x+x*b.w*.5,b.z+z*b.d*.5);low=Math.min(low,y);high=Math.max(high,y);}
 const y=Math.max(base,high-.12)+.055;box(g,b.x,low-.08,b.z,b.w+.06,y-low+.08,b.d+.06,0x918771);
 lakeCarpentry(g,{...b,y,id:'fisher',detailed:true,exterior:true});
 // A genuine two-tread stone step bridges the ~.37m natural foundation
 // rise, starting inside the existing doorway contact line.
 const {x:entry,front}=FUUJIN_HERMITAGE.door;
 const foot=floor(entry,front+.43)-.035,rise=y-foot;
 box(g,entry,foot,front+.22,.94,rise*.46,.42,0x87877b);
 box(g,entry,foot,front+.10,.94,rise*.83,.20,0x949084);
 const building=mesh(g);building.name='fuujin-hermitage-carpentry';props.add(building);
 const fade=createForegroundClearance([building],{soft});
 return {ready:()=>true,update(t,hero,cam,height){if(hero)fade(t,cam,[hero],height);}};
}

function windSurface(t,x,z,dx,dz,base){
 if(t.region==='preserved'&&hermitBankDistance(x+WEST_REGION_OFFSET.x,z+WEST_REGION_OFFSET.z)>2.5)return base;
 if(t.region==='inner-islet'&&t.kind==='land'){const green=Math.max(0,Math.min(.58,(t.shore-1.65)*.48));return {...base,color:C(0xd0b78d).lerp(C(0x82965b),green*(.72+.28*Math.sin(x*1.9+z*2.1))),soil:1,cover:0,rock:0};}
 if(t.kind!=='land'||!['corridor','wind','forest','preserved'].includes(t.region))return {...base,rock:0};
 const foliage=Math.min(.97,t.forest*1.18),moisture=Math.max(0,Math.min(1,(4.2-t.shore)/4.2))*.40;
 const finish=naturalBedrock({x,z,y:t.y,dx,dz,road:t.road,shore:t.shore,forest:foliage,soil:base.soil,moisture,protectedLand:0,color:base.color});
 return oldRoadTint(t,x+WEST_REGION_OFFSET.x,z+WEST_REGION_OFFSET.z,{color:finish.color,soil:finish.soil,cover:finish.forest,rock:finish.rock});
}
// Share the established lakeside contact wash and actual authored paths.
// Local paint and the corresponding floor sampler. East uses the projected
// field coastline; west keeps its established terrain. No extra shadow pass.
export function localVillageSurface(layout){
 const east=layout===EAST_PORT,path=east?eastPortPathDistance:bridgeVillagePathDistance;
 const floor=east?eastPortFloor:windFloor,ground=east?eastPortGroundFloor:windGroundFloor;
 const contact=contactShadeIndex(layout.plots.map(buildingContact));
 const viewClear=frontagePlantClearance(layout.plots,(x,z)=>floor({x,z}));
 const plantAllowed=(x,z)=>viewClear(x,z)&&!layout.plots.some(p=>Math.abs(x-p.x)<p.w*.5+.18&&Math.abs(z-p.z)<p.d*.5+.18);
 function terrain(x,z){return localWindPaintTerrain(x,z,layout===EAST_PORT);}
 function paint(t,x,z,dx,dz,base){
  const p=windSurface(t,x-WEST_REGION_OFFSET.x,z-WEST_REGION_OFFSET.z,dx,dz,base);
  // Do not darken the water bed. Existing color and forest textures remain.
  return {...p,color:p.color.clone().multiplyScalar(t.kind==='land'?contact(x,z):1)};
 }
 return {terrain,paint,contact,plantAllowed,floor,ground,east};
}
// Use the identical textured rock library as the existing field. Grass and
// dwarf shrubs are one small batch per real chunk, not per-object draws.
function decorateChunk(group,{x0,z0,x1,z1,soft,wind,herbAtlas=null,seaY=0,local=false,localFinish=null}){
 const terrainAt=localFinish?.terrain??(local?windTerrain:windFieldTerrain);
 const localSite=localFinish?.east?'east-port':local,floorAt=localFinish?.floor??windFloor,groundAt=localFinish?.ground??windGroundFloor;
 const plantAllowed=localFinish?.plantAllowed??(()=>true);
 const rocks=[],grass=meshData(),anchors=[],painted=[],forestPainted=[],step=soft?2.75:2.38;
 const owns=(x,z)=>x>=x0&&x<x1&&z>=z0&&z<z1;
 const satoyama=!local&&x0<195&&x1>167&&z0<159&&z1>124;
 const authoredAll=satoyama&&herbAtlas?windOldRoadPlanting({terrain:terrainAt,floor:floorAt,owns:()=>true,soft}):[];
 const authored=authoredAll.filter(p=>owns(p.x,p.z));
 if(satoyama)rocks.push(...windOldRoadStones({terrain:terrainAt,floor:floorAt,owns,soft}));
 for(let i=Math.floor(x0/WIND_ROCK_SPACING);i<=Math.ceil(x1/WIND_ROCK_SPACING);i++)for(let j=Math.floor(z0/WIND_ROCK_SPACING);j<=Math.ceil(z1/WIND_ROCK_SPACING);j++){
  const q=windRockSite(i,j,localSite);if(q&&owns(q.x,q.z))rocks.push(q);
 }
 const ms=MARINE_STONE_SPACING;
 for(let i=Math.floor(x0/ms);i<=Math.ceil(x1/ms);i++)for(let j=Math.floor(z0/ms);j<=Math.ceil(z1/ms);j++){
  const q=marineShoreStoneSite(i,j,p=>localFinish?.east?terrainAt(p.x,p.z):windTerrain(p.x,p.z));if(q&&owns(q.x,q.z)&&terrainAt(q.x,q.z).region!=='preserved')rocks.push({...q,y:groundAt(q)-.11});
 }
 for(const q of localFinish?.east?[]:marineReefRocks())if(owns(q.x,q.z)&&q.x>=150)rocks.push({...q,y:groundAt(q)-.14});
 // The established lake path has scattered small weathered pebbles.
 // Add only a few at the edge of local village roads, into the existing
 // rock batch. They are decoration (no new collision or render pass).
 if(localFinish){
  let count=0;const spacing=1.15;
  for(let i=Math.floor(x0/spacing);i<=Math.ceil(x1/spacing)&&count<18;i++)for(let j=Math.floor(z0/spacing);j<=Math.ceil(z1/spacing)&&count<18;j++){
   const x=(i+.21+.58*hash(i,j+62))*spacing,z=(j+.21+.58*hash(j,i+71))*spacing;
   if(!owns(x,z)||!plantAllowed(x,z)||hash(i+17,j)>.63)continue;
   const t=terrainAt(x,z);if(t.kind!=='land'||t.shore<1.0||t.road<.72||t.road>1.78||t.y>6.5)continue;
   const k=hash(i,j+17),r=.10+.085*k;rocks.push({kind:'bank',x,z,y:floorAt({x,z})-.025,sx:r,sy:r*.36,sz:r*(.62+.27*k),angle:k*6.28,tone:.78+.16*k});count++;
  }
 }
 if(rocks.length)group.add(placeLibrary(inkRockLibrary(),rocks,soft,'wind-coastal-rocks'));
 for(let i=Math.floor(x0/step);i<=Math.ceil(x1/step);i++)for(let j=Math.floor(z0/step);j<=Math.ceil(z1/step);j++){
  const x=(i+.25+.5*hash(i,j))*step,z=(j+.25+.5*hash(j+55,i))*step;if(!owns(x,z)||!plantAllowed(x,z)||!local&&fieldSettlementClearance({x,z},.25))continue;
  const t=terrainAt(x,z);
  if(!marinePlantAllowed(x,z,t.shore)||(t.region==='forest'&&forestLandmarkBlocks({x,z},.15))||stopClearance({x,z})||!['corridor','wind','forest'].includes(t.region)||t.kind!=='land'||t.shore<.65||t.road<1.65)continue;
  const gx=terrainAt(x+.6,z).y-terrainAt(x-.6,z).y,gz=terrainAt(x,z+.6).y-terrainAt(x,z-.6).y;
  const rock=naturalBedrock({x:x-WEST_REGION_OFFSET.x,z:z-WEST_REGION_OFFSET.z,y:t.y,dx:gx/1.2,dz:gz/1.2,road:t.road,shore:t.shore,color:C(0x6b8552)}).rock;
  if(rock>.67||hash(i+62,j)>.49+.44*t.forest||grass.p.length/3>(soft?4200:6500))continue;
  // Windswept long coastal grass at varied heights, always rooted on the ground.
  const leafy=t.forest>.48&&hash(i+45,j)>.56&&rock<.30;
  if(herbAtlas){
   // Dense clumps of the same painted plant assets used at Sawane. Space
   // the clusters rather than paving the terrain with evenly spaced cards.
   for(let k=0;k<3;k++){
    const X=x+(hash(k,i+j)-.5)*1.05,Z=z+(hash(j+k,i)-.5)*1.05,q=terrainAt(X,Z);
    if(!plantAllowed(X,Z)||!local&&fieldSettlementClearance({x:X,z:Z},.25)||!marinePlantAllowed(X,Z,q.shore)||(q.region==='forest'&&forestLandmarkBlocks({x:X,z:Z},.15))||q.kind!=='land'||q.road<1.45||q.shore<.62||stopClearance({x:X,z:Z}))continue;
    const kind=t.region==='forest'?(k===0?'shrub':k===1?'fern':'sorrel'):leafy?(k===0?'shrub':'fern'):k===2&&hash(i+8,j)>.74?'sorrel':'susuki';
    const h=(leafy?.43:.43)+.44*hash(k,j+i*2);
    (t.region==='forest'?forestPainted:painted).push({kind,x:X,y:floorAt({x:X,z:Z})-.025,z:Z,h:t.region==='forest'?h*1.15:h,seed:hash(i+k,j)*6.28});
   }
   continue;
  }
  if(leafy){
   // Small fern-like clumps at wooded slope feet: all leaves remain in the
   // same existing wind vertex batch and keep their bases on the terrain.
   const before=grass.p.length,y=floorAt({x,z})-.022,h=.29+.20*hash(i,j+9),tone=C(0x759650).lerp(C(0x4f713d),hash(i+5,j)*.8);
   for(let k=0;k<4;k++){
    const a=k*2.39996+i*.73,u=Math.cos(a),v=Math.sin(a),L=h*(.82+.45*hash(k,i)),base=[x,y,z];
    const tip=[x+u*L,y+h*.63,z+v*L];
    for(let l=1;l<=4;l++){
     const t=l/5,p=[x+u*L*t,y+h*(Math.sin(t*2.2)*.83),z+v*L*t],tipY=p[1]+.035;
     const width=h*.30*(1-t*.75),fold=[p[0]+u*L*.23,tipY,p[2]+v*L*.23];
     for(const s of [-1,1]){
      const edge=[p[0]+v*width*s,p[1]-.025,p[2]-u*width*s];
      face(grass,p,edge,fold,tone.clone().multiplyScalar(s<0?.90:1.11));
     }
    }
    face(grass,base,[tip[0]-v*.015,tip[1],tip[2]+u*.015],tip,tone);
   }
   for(let k=before;k<grass.p.length;k+=3)anchors.push(x,y,z,h);
   continue;
  }
  for(let k=0;k<4;k++){
   const before=grass.p.length;
   const X=x+(hash(k,i+j)-.5)*.66,Z=z+(hash(j+k,i)-.5)*.66,h=.24+.43*hash(k,i*4+j),y=floorAt({x:X,z:Z})-.025;
   if(!plantAllowed(X,Z)||!marinePlantAllowed(X,Z,terrainAt(X,Z).shore)||terrainAt(X,Z).road<1.35||terrainAt(X,Z).kind!=='land')continue;
   const angle=-.58+hash(k+22,j)*.85,ux=Math.cos(angle),uz=Math.sin(angle),w=.035+hash(j,k)*.02;
   const base=[X,y,Z],mid=[X+ux*h*.27,y+h*.51,Z+uz*h*.27],tip=[X+ux*h*.74,y+h*.93,Z+uz*h*.74],m=C([0x7c8952,0x899c61,0x9eaa71][k%3]);
   for(const s of [-1,1]){const edge=[mid[0]-uz*w*s,mid[1],mid[2]+ux*w*s];face(grass,base,edge,mid,m);face(grass,mid,edge,tip,m.clone().multiplyScalar(.86));}
   // Silver seed heads and golden grasses make the coastal wind readable
   // against dark trees. Their vertices use the same blade anchor.
   if(k<2&&h>.43&&hash(i+11,j)>.38){
    const upper=[tip[0]+ux*.075,tip[1]+.10,tip[2]+uz*.075],d=.035;
    const edgeA=[tip[0]-uz*d,tip[1]+.035,tip[2]+ux*d],edgeB=[tip[0]+uz*d,tip[1]+.035,tip[2]-ux*d];
    face(grass,tip,edgeA,upper,C(0xd9d0a7));face(grass,tip,upper,edgeB,C(0xb8ae81));
   }
   for(let a=before;a<grass.p.length;a+=3)anchors.push(X,y,Z,h+.10);
  }
 }
 // Retain existing ambient vegetation between the authored meadow clumps.
 // The remainder still uses the established coastal silvergrass partition.
 const complement=authoredAll.length?painted.filter(p=>!authoredAll.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<.70)):painted;
 const {silver,other}=windSilvergrassPartition(complement,terrainAt,local);
 if(authored.length)mountSusukiSprites(group,authored,'wind-old-road-silvergrass',{wind});
 if(silver.length)mountSusukiSprites(group,silver,'wind-silvergrass');
 const foliage=windPaintedPlants(other,herbAtlas,wind,'wind-coastal-grass',150);if(foliage)group.add(foliage);
 if(herbAtlas)for(let i=Math.floor(x0/1.72);i<=Math.ceil(x1/1.72);i++)for(let j=Math.floor(z0/1.72);j<=Math.ceil(z1/1.72);j++){
  const x=(i+.20+.60*hash(i,j+43))*1.72,z=(j+.20+.60*hash(j,i+17))*1.72;if(!owns(x,z)||!plantAllowed(x,z)||!local&&fieldSettlementClearance({x,z},.25))continue;
  const t=terrainAt(x,z);if(t.region!=='forest'||t.kind!=='land'||t.road<1.22||t.forest<.30||hash(i+7,j)>.84)continue;
  forestPainted.push({kind:hash(i,j)>.32?'fern':'shrub',x,z,y:floorAt({x,z})-.025,h:.52+.55*hash(j+9,i),seed:hash(i+3,j)*6.28});
 }
 const ferns=windPaintedPlants(forestPainted,herbAtlas,null,'forest-understory',soft?150:220);if(ferns)group.add(ferns);
 if(grass.p.length){const m=mesh(grass,leaves.clone());m.name='wind-coastal-grass';wind?.grass(m,anchors);group.add(m);}


}
function mountPier(scene,soft,port=INNER_PORTS.wind,seaY=0,withBoat=true,field=false){
 const p=port.pier,g=meshData(),z=p.a.z,len=Math.abs(p.b.x-p.a.x),u=Math.sign(p.b.x-p.a.x);
 const n=field?Math.ceil(len/1.25):Math.ceil(len/.32);
 const half=p.width;
 for(let j=0;j<n;j++)box(g,p.a.x+u*len*(j+.5)/n,p.y-.13,z,len/n-.012,.13,half*2,0xa17d53+(j%3)*0x030201);
 for(let j=0;j<4;j++)for(const side of [-1,1]){
  const x=p.a.x+u*j*len/3;box(g,x,seaY-.65,z+side*(half-.13),.16,p.y-seaY+.65,.16,0x6f5039);
  if(j<3&&!field)box(g,x,p.y,z+side*(half-.13),.14,.45,.14,0x805d3f);
 }
 const pier=mesh(g);pier.name=port.id==='wind'?(field?'windfield-pier-landmark':'windfield-pier'):'forest-west-pier';scene.add(pier);
 if(withBoat){
  const boat=makeWorldBoat();boat.name='windfield-moored-boat';boat.rotation.y=port.berth.yaw;
  boat.position.set(port.berth.x,seaY+.015,port.berth.z);scene.add(boat);
 }
 return pier;
}
function mountWindSigns(scene,soft){
 const poles=meshData(),flags=[],mat=new T.MeshLambertMaterial({side:T.DoubleSide,color:0xf2e4c4});
 // Bridge ends and the cape share the same wind direction. Cloth strips
 // move via six segments, and are stationary with reduced motion.
 const rows=[
  [WIND_BRIDGE.a.x-2.2,WIND_BRIDGE.a.z+1.8,0], [WIND_BRIDGE.b.x-2.2,WIND_BRIDGE.b.z-2.0,1],
  [WIND_LOOKOUT.x-.95,WIND_LOOKOUT.z+1.9,2], [WIND_ENTRY.x+1.2,WIND_ENTRY.z-2.2,3],
 ];
 for(const [x,z,k] of rows){
  const y=windFloor({x,z});box(poles,x,y-.10,z,.11,2.35,.11,0x765537);box(poles,x+.25,y+2.10,z,.58,.075,.075,0x7a634a);
  const geom=new T.PlaneGeometry(.86,.49,6,2),cloth=new T.Mesh(geom,mat.clone());cloth.material.color.setHex(k%2?0x476c85:0xe8d7a4);
  cloth.position.set(x+.50,y+1.82,z);cloth.name='wind-banner-'+k;scene.add(cloth);flags.push({cloth,k,base:geom.attributes.position.array.slice()});
 }
 const posts=mesh(poles);posts.name='wind-banner-poles';scene.add(posts);
 return time=>{for(const {cloth,k,base} of flags){const v=cloth.geometry.attributes.position;for(let i=0;i<v.count;i++){
  const j=i*3,x=base[j],y=base[j+1],w=(x+.43)/.86;v.setXYZ(i,x,y+.07*w*Math.sin(time*2.9+w*5+k),.14*w*Math.sin(time*3.3+w*7+k));}
  v.needsUpdate=true;if(!soft)cloth.geometry.computeVertexNormals();
 }};
}
// Draw actual existing landmarks and forest positions on the other side of
// the seam. The old field remains its own canonical scene. Meshes share
// its geometry/materials, not a newly invented substitute settlement.
function mountWesternNeighbor(scene,source,atlas,soft){
 const group=new T.Group();group.name='preserved-western-neighborhood';
 const {x:dx,z:dz}=WEST_REGION_OFFSET;
 for(const original of source.stage.neighborObjects??[]){
  const copy=original.clone(true);copy.position.x+=dx;copy.position.z+=dz;
  copy.traverse(o=>{o.castShadow=false;if(/foreground|fade-/i.test(o.name))o.visible=false;});
  group.add(copy);
 }
 const rows=[],seen=new Set();
 source.scene.traverse(o=>{
  for(const p of o.userData.natureCanopies??[]){
   if(p.x<8||p.x>65||p.z<-55||p.z>28)continue;
   const x=p.x+dx,z=p.z+dz,key=p.x+':'+p.z+':'+p.kind;
   if(seen.has(key)||windTerrain(x,z).region!=='preserved')continue;
   seen.add(key);rows.push({...p,x,z,y:windFloor({x,z})+p.y-source.stage.height(p.x,p.z)});
  }
 });
 const trees=regionalWoodland(rows,atlas,'preserved-western-forest',{height:(x,z)=>windFloor({x,z})});
 if(trees){trees.traverse(o=>{if(o.userData.canopyCameraFacing)o.userData.canopyCameraFacing.value=1;});group.add(trees);}
 else for(const name of ['overland-forest','overland-dense-forest']){const o=source.scene.getObjectByName(name);if(o){const copy=o.clone(true);copy.position.x+=dx;copy.position.z+=dz;group.add(copy);}}
 scene.add(group);scene.userData.staticShadowRegistry?.register(group);return group;
}
export function buildWindField(scene,soft=false,atlas=null,getWesternSource=null){
 const model={...WIND_MODEL,STRUCTURES:WIND_MODEL.STRUCTURES,terrain:(x,z)=>windFieldTerrain(x,z),bedrockPaint:(t,x,z,dx,dz,base)=>windSurface(t,x-WEST_REGION_OFFSET.x,z-WEST_REGION_OFFSET.z,dx,dz,base),groundPaint(t,x,z){
  if(t.region!=='preserved'||t.kind!=='land')return null;
  const q=regionalGroundSample('world',x-WEST_REGION_OFFSET.x,z-WEST_REGION_OFFSET.z);
  return {color:new T.Color(...q.rgb),soil:q.mix,cover:q.forest,rock:q.rock};
 }};
 const wind=createCoastalWind(soft);
 const air=mountWindAirEffects(scene,soft,{wind});
 const field=makeExpeditionScene(scene,{soft,stage:2,atlas,model,wind,decorateChunk(group,bounds){decorateChunk(group,{...bounds,wind,herbAtlas:scene.userData.regionalHerbAtlas});}});
 const wave=mountWindSigns(scene,soft),stops=mountWindRoadStops(scene,soft,{wind});
 let west=null,westGroup=null;
 const guardians=mountRoadsideDosojin(scene,soft);mountVillageFieldGate(scene,soft);
 const offshore=mountOffshoreKaisen(scene);mountPier(scene,soft,INNER_PORTS.wind,0,true,true);
 const height=(x,z)=>windFloor({x,z}),obstacles={blocks(ox,oz,x,z,r=.16,policy=null){
  if(!windWalkable(x,z,r)&&!forestWalkable({x,z},r))return true;
  if(west&&windTerrain(x,z).region==='preserved'){const d=WEST_REGION_OFFSET;return west.stage.obstacles.blocks(ox-d.x,oz-d.z,x-d.x,z-d.z,r,policy);}
  return false;
 }};
 return {height,obstacles,spawnObstacles:obstacles,waterObstacles:windWaterObstacles,seaY:0,castPositions:[],residentPositions:stops.positions,windRoadReady:()=>stops.readyCount(),roadFacingSnapshot:stops.facingSnapshot,setHandled:stops.setHandled,windTime:wind.time,windAirSnapshot:air.counts,windfield:true,isResolved:()=>true,
  update(t,_opened,cam,hero){
   const nearWest=hero.x<205&&hero.z>104;
   if(nearWest&&!westGroup&&getWesternSource){west=getWesternSource();if(west){if(!west.stage.isResolved())west.stage.setResolved(true);westGroup=mountWesternNeighbor(scene,west,atlas,soft);}}
   if(westGroup)westGroup.visible=nearWest;
   field.update(hero);field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);wave(t);stops.update(t,hero,cam,height);guardians.update(t,hero,cam,height);wind.update(t,hero);air.update(t,hero);offshore.update(t);
  },
  chunkCount:field.chunkCount,releaseWindChunks:field.releaseChunks
 };
}

// Attach the wind geometry to the actual western Scene. All position-bearing
// meshes (including canopy shader anchors) use western world metres, not a
// translated second scene. The original sun, sky, fog and camera stay active.
import {toWindAtlas,toContinuousWorld,continuousWalkable} from './wind-field-model.mjs?v=villageLife1';
import {WORLD_EAST_LIMIT,SEA,overlandFloor,overlandGrid} from './overland.mjs?v=fieldAudit1';
export function buildConnectedWind(scene,soft,atlas,west){
 const ox=-WEST_REGION_OFFSET.x,oz=-WEST_REGION_OFFSET.z;
 const edge=WORLD_EAST_LIMIT;
 const loc=p=>toContinuousWorld(p),shift=p=>toWindAtlas(p);
 const point=(x,z)=>({x,z});
 const oldHeight=(x,z)=>overlandFloor(x,z,overlandGrid(soft),true);
 // Exact original profile at the join; the existing new-side road grading
 // is retained beyond its first metre.
 const sample=(x,z)=>{
  const p=shift(point(x,z)),t=windFieldTerrain(p.x,p.z);
  if(x<=edge){
   // The western terrain is already drawn by buildOverland. Render only
   // real, unfinished islands in chunks on its ocean side.
   if(t.outlineIsland)return {...t,x,z};
   if(x<edge)return {...t,x,z,kind:'sea',shore:-40,y:SEA-4,forest:0,region:'sea',bridge:false};
   return {...t,x,z,y:oldHeight(x,z)};
  }
  return {...t,x,z};
 };
 const height=(x,z)=>{
  const p=shift(point(x,z));
  if(forestPierAt(p))return INNER_PORTS.forest.pier.y;
  if(futureIslandTerrain(p.x,p.z)?.shore>=0)return windFloor(p);
  if(x<=edge)return west.height(x,z);
  if(x>=edge+1)return windFloor(p);
  // Wind grid has 1m vertices. Match the old renderer's actual edge rather
  // than resampling the western side onto the new grid.
  const f=x-edge;
  return oldHeight(edge,z)*(1-f)+windFloor(shift(point(edge+1,z)))*f;
 };
 const model={...WIND_MODEL,connectedOcean:true,oceanWindTransition:[edge,18],bedrockPaint:windSurface,marineOffset:WEST_REGION_OFFSET,originX:ox,originZ:oz,treeGridX:ox,treeGridZ:oz,waterY:SEA,
  delta:(a,b)=>a-b, includeChunk:(i,j)=>ox+i*WIND_MODEL.GRID_CHUNK>=edge||outlineChunkAt(i,j,WIND_MODEL.GRID_CHUNK),
  // The existing west sea and the shared deep-sea plane are already there.
  // Do not duplicate a coplanar water surface in new western ocean chunks.
  chunkWater:(i)=>ox+i*WIND_MODEL.GRID_CHUNK>=edge,
  terrain:sample,floor:p=>height(p.x,p.z),
  BRIDGE:{...WIND_BRIDGE,a:loc(WIND_BRIDGE.a),b:loc(WIND_BRIDGE.b)},
  STRUCTURES:WIND_MODEL.STRUCTURES.map(loc),LANDMARKS:WIND_MODEL.LANDMARKS.map(loc),
  treeSite:(i,j)=>{const p=WIND_MODEL.treeSite(i,j);return p&&loc(p);},
  groundPaint(t,x,z){
   if(t.region==='forest'&&t.kind==='land'){const d=Math.max(0,Math.min(1,(t.road-.50)/1.45)),road=1-d*d*(3-2*d),color=C(0x526e43).lerp(C(0x81965c),.45+.24*Math.sin(x*.63+z*.4));color.lerp(C(0xb8a079),road*.9);return {color,soil:road,cover:t.forest,rock:0};}
   if(t.region!=='preserved'||t.kind!=='land')return null;
   const q=regionalGroundSample('world',x,z);
   return {color:new T.Color(...q.rgb),soil:q.mix,cover:q.forest,rock:q.rock};
  }
 };
 const props=new T.Group();props.name='wind-field-props';props.position.set(ox,0,oz);
 const wind=createCoastalWind(soft);
 const air=mountWindAirEffects(scene,soft,{ox,oz,wind});
 scene.add(props);const wave=mountWindSigns(props,soft),stops=mountWindRoadStops(scene,soft,{ox,oz,wind});
 const guardians=mountRoadsideDosojin(scene,soft,{ox,oz});mountVillageFieldGate(props,soft);
 const offshore=mountOffshoreKaisen(scene,{convert:loc,seaY:SEA});
 const windPier=mountPier(props,soft,INNER_PORTS.wind,SEA,false,true),forestPier=mountPier(props,soft,INNER_PORTS.forest,SEA,false,true);
 mountWindPierRope(props,INNER_PORTS.wind.pier);
 const sailboat=makeWorldBoat(),battleBoat=makeWorldBoat({furled:true});sailboat.name='inner-sea-player-vessel';battleBoat.name='inner-sea-battle-vessel';props.add(sailboat,battleBoat);sailboat.visible=battleBoat.visible=false;
 let vesselState=null,vesselDock='wind',vesselReady=false,vesselMooring=null;forestPier.visible=false;
 function setInnerVessel(state,dock,bond,mooring,inBattle=false){vesselState=state;vesselDock=dock??'wind';vesselReady=bond;vesselMooring=mooring??null;sailboat.visible=!inBattle&&(vesselDock==='wind'||Boolean(bond));battleBoat.visible=Boolean(state&&bond&&inBattle);forestPier.visible=Boolean(bond);}
 const field=makeExpeditionScene(scene,{soft,stage:2,atlas,model,embedded:true,wind,decorateChunk(group,bounds){
  const q=new T.Group();q.position.set(ox,0,oz);group.add(q);
  decorateChunk(q,{x0:bounds.x0-ox,x1:bounds.x1-ox,z0:bounds.z0-oz,z1:bounds.z1-oz,soft,wind,herbAtlas:scene.userData.regionalHerbAtlas,seaY:SEA});
 }});
 mountTideKnotIslet(props);
 const hermitage=mountFuujinHermitage(scene,props,soft,ox,oz);
 const coveLid=mountRoadChest(props,FOREST_TIDE_COVE.chest,'forest-tide-cove-chest');
 const forestLandscape=mountForestLandscape(scene,props,{atlas,ground:windGroundFloor,convert:loc,unconvert:shift,soft});
 const old=west.obstacles,oldSpawn=west.spawnObstacles;
 function blocks(ox,oz,x,z,r=.16,policy=null){
  if(x<edge)return old.blocks(ox,oz,x,z,r,policy);
  return !continuousWalkable(x,z,r,true,true,true)||old.blocks(ox,oz,x,z,r,policy);
 }
 return {...west,height,windTime:wind.time,windAirSnapshot:air.counts,residentPositions:new Map(stops.positions),hermitReady:hermitage.ready,windRoadReady:()=>stops.readyCount(),roadFacingSnapshot:stops.facingSnapshot,setHandled(ids){west.setHandled?.(ids);stops.setHandled(ids);coveLid.rotation.x=ids?.includes('forest-tide-cove-chest')?-1.15:0;},obstacles:{blocks},spawnObstacles:{blocks(ox,oz,x,z,r=.16){
  return x<edge?oldSpawn.blocks(ox,oz,x,z,r):blocks(ox,oz,x,z,r);
 }},waterObstacles:{blocks(ox,oz,x,z,r){const a=shift(point(ox,oz)),b=shift(point(x,z));return windWaterObstacles.blocks(a.x,a.z,b.x,b.z,r);}},seaY:SEA,connectedWind:true,setInnerVessel,chunkCount:field.chunkCount,releaseWindChunks:field.releaseChunks,
 update(t,opened,cam,hero,...args){
  west.update(t,opened,cam,hero,...args);
  field.update(hero);
  field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);
  wave(t);stops.update(t,hero,cam,height);guardians.update(t,hero,cam,height);wind.update(t,hero);air.update(t,hero);offshore.update(t);forestLandscape.update(t,hero,cam,height);hermitage.update(t,hero,cam,height);
  if(sailboat.visible||battleBoat.visible){const b=innerBoatFrame(vesselState??vesselMooring?.berth??INNER_PORTS[vesselDock]?.berth??INNER_PORTS.wind.berth,t).boat;const v=battleBoat.visible?battleBoat:sailboat;v.position.set(b.x,b.y,b.z);v.rotation.y=b.yaw;}
 }
 };
}


function villageGate(root,p,local=false,overhead=true){
 const g=meshData(),fences=[],x=p.x,z=p.z,y=windFloor(p),width=1.85;
 const size=local?1:.50;
 for(const side of [-1,1]){
  const px=x+side*(width+.17),py=windFloor({x:px,z});box(g,px,py,z,.30*size,(overhead?2.30:1.15)*size,.30*size,0x76523b);

 }
 if(overhead){box(g,x,y+2.12*size,z,4.45,.22*size,.40*size,0x76523b);box(g,x,y+2.34*size,z,4.8,.16*size,.70*size,0x594c40);}
 // simple timber gate, not a second detailed village or new asset set.
 const object=mesh(g);object.name=local?'bridge-village-local-gate':'bridge-village-field-entrance';root.add(object);return [object,...fences];
}
function mountVillageFieldGate(root){
 for(const site of FIELD_SETTLEMENT_SITES){
  const feature=site.feature;
  if(feature){
   const [rx,z0,z1]=(feature.style==='wind'?[.55,-.08,.08]:[.70,-.75,.75]).map(v=>v*feature.scale);
   const ys=[-rx,rx].flatMap(dx=>[z0,z1].map(dz=>windFloor({x:feature.x+dx,z:feature.z+dz})));
   const Y=Math.max(windFloor(feature),...ys)+.01,low=Math.min(...ys),g=meshData();
   if(Y-low>.075)box(g,feature.x,low-.08,feature.z+(z0+z1)/2,rx*2+.02,Y-low+.08,z1-z0+.02,0x90836b);
   fieldHamletFeature(g,{...feature,y:Y});
   const trade=mesh(g);trade.name=site.id+'-field-trade';root.add(trade);
  }
  const fence=meshData();
  for(const {a,b} of fieldSettlementFenceSegments(site)){
   const length=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(length/.32);
   for(let i=0;i<n;i++){
    const f=(i+.5)/n,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,t=windTerrain(x,z);
    const u=(b.x-a.x)/n*.5,v=(b.z-a.z)/n*.5;
    if(![[x-u,z-v],[x,z],[x+u,z+v]].every(([X,Z])=>windFieldFenceFooting(X,Z)))continue;
    const y=windFloor({x,z})-.035,alongX=a.z===b.z,w=length/n+.025;
    box(fence,x,y,z,.105,.58,.105,0x8c7352);
    box(fence,x,y+.25,z,alongX?w:.09,.058,alongX?.09:w,0x786647);
   }
  }
  const f=mesh(fence);f.name=site.id+'-field-fence';root.add(f);
  for(const p of [site.south,site.north,site.west,site.east].filter(Boolean)){
   const g=meshData();
   if(site.id==='bridge-village'&&p===site.north){
    // The bridge uses a close horizon camera, unlike a miniature field
    // gate. Real open-ended timber posts mark the threshold without a
    // knee-/head-high crossbar masquerading as a closed fence.
    for(const sign of [-1,1]){
     const x=sign*(p.halfWidth+.12);
     box(g,x,-.16,0,.23,.90,.23,0x806747);
     box(g,x,.73,0,.27,.09,.27,0x946849);
     box(g,x,-.17,0,.32,.18,.32,0x898570);
    }
   }else littleGate(g,0,0,0,p.halfWidth*2+.3,0x806747);
   const object=mesh(g);object.name=site.id+'-field-entrance';
   object.position.set(p.x,windFloor(p),p.z);
   if(p.edge==='west'||p.edge==='east')object.rotation.y=Math.PI/2;
   root.add(object);
  }
 }
}
export function buildBridgeVillage(scene,soft=false,atlas=null){
 const wind=createCoastalWind(soft);
 const localFinish=localVillageSurface(BRIDGE_VILLAGE);
 const model=localSettlementTerrain({...WIND_MODEL,terrain:localFinish.terrain,treeSite:(i,j)=>windTreeSite(i,j,true)},{minI:6,maxI:8,minJ:3,maxJ:5},localFinish.paint);
 const field=makeExpeditionScene(scene,{soft,stage:2,atlas,model,wind,decorateChunk(group,bounds){decorateChunk(group,{...bounds,wind,herbAtlas:scene.userData.regionalHerbAtlas,local:true,localFinish});}});
 scene.userData.actorEnvironment='bridge-village';
 scene.getObjectByName('wind-bridge').visible=false;
 const village=mountBridgeVillage(scene,soft,{wind}),monument=mountWindRoadStops(scene,soft,{wind,sites:WIND_STOPS.filter(s=>s.id==='bridge-monument')});
 const localFence=mountLocalFence(scene,'bridge-village-local-boundary-fence',bridgeLocalFenceSegments(),(x,z)=>windFloor({x,z}),soft);
 const gateFade=createForegroundClearance([...villageGate(scene,VILLAGE_GATES.southExit,true,false),...villageGate(scene,VILLAGE_GATES.northExit,true)],{soft});
 const gateGeo=meshData(),gate=VILLAGE_GATES.northExit,gateY=windFloor(gate);
 for(let i=0;i<3;i++)box(gateGeo,gate.x,gateY+.19+i*.31,gate.z,3.64,.17,.15,0x946849);
 for(let i=-2;i<=2;i++)box(gateGeo,gate.x+i*.7,gateY+.05,gate.z,.11,1.10,.13,0x805638);
 const closedGate=mesh(gateGeo);closedGate.name='bridge-village-permit-gate';scene.add(closedGate);

 const height=(x,z)=>windFloor({x,z}),obstacles={blocks(ox,oz,x,z,r=.16,policy){return !bridgeVillageWalkable(x,z,r,null)||village.blocks(ox,oz,x,z,r,policy);}};
 return {height,obstacles,spawnObstacles:obstacles,castPositions:[],residentPositions:village.positions,windRoadReady:village.readyCount,windTime:wind.time,windVillage:true,setWindPermit:permit=>{closedGate.visible=!permit;},isResolved:()=>true,chunkCount:field.chunkCount,releaseWindChunks:field.releaseChunks,
  update(t,_opened,cam,hero,_gate,_clock,_tea,_lakeClock,paused){field.update(hero);field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);village.update(t,hero,cam,height,paused);monument.update(t,hero,cam,height);gateFade(t,cam,[hero],height);localFence.userData.updateFence(t,cam,scene.userData.foregroundTargets??[hero],height);wind.update(t,hero);}
 };
}

function eastPortGate(root,local=false,gate=EAST_PORT_GATE){
 const {exit:p,halfWidth:w}=gate,g=meshData(),size=local?1:.50;
 for(const side of [-1,1]){const z=p.z+side*(w+.16),y=eastPortFloor({x:p.x,z});box(g,p.x,y,z,.32*size,2.25*size,.28*size,0x76523b);}
 const y=eastPortFloor(p);box(g,p.x,y+2.10*size,p.z,.38*size,.25*size,w*2+.65,0x76523b);box(g,p.x,y+2.35*size,p.z,.75*size,.16*size,w*2+.9,0x594c40);
 
 const o=mesh(g);o.name=gate===EAST_PORT_HARBOR_GATE?'east-port-local-harbor-exit':local?'east-port-local-entrance':'east-port-field-entrance';root.add(o);return o;
}
export function buildEastPort(scene,soft=false,atlas=null){
 const wind=createCoastalWind(soft),localFinish=localVillageSurface(EAST_PORT),air=mountWindAirEffects(scene,soft,{wind,model:{terrain:localFinish.terrain,floor:eastPortFloor,walkable:eastPortWalkable,treeSite:(i,j)=>windTreeSite(i,j,'east-port'),routes:EAST_PORT.paths,bridgeAt:()=>false,pierAt:()=>false}});
 const model=localSettlementTerrain({...WIND_MODEL,terrain:localFinish.terrain,floor:eastPortFloor,treeSite:(i,j)=>windTreeSite(i,j,'east-port')},{minI:7,maxI:10,minJ:1,maxJ:3},localFinish.paint);
 const field=makeExpeditionScene(scene,{soft,stage:2,atlas,model,wind,decorateChunk(group,bounds){decorateChunk(group,{...bounds,wind,herbAtlas:scene.userData.regionalHerbAtlas,local:true,localFinish});}});
 scene.userData.actorEnvironment='east-port';scene.getObjectByName('wind-bridge').visible=false;
 const ocean=scene.getObjectByName('world-deep-sea');ocean.position.x=EAST_PORT.x;ocean.position.z=EAST_PORT.z;
 const village=mountEastPort(scene,soft,{wind});
 const shrine=mountEastPortShrine(scene,{ground:eastPortGroundFloor,wind,soft});
 const localFence=mountLocalFence(scene,'east-port-local-boundary-fence',eastPortLocalFenceSegments(),(x,z)=>eastPortFloor({x,z}),soft);
 const gateFade=createForegroundClearance([eastPortGate(scene,true),eastPortGate(scene,true,EAST_PORT_HARBOR_GATE),shrine.shrine,shrine.gate],{soft});
 // Ropework and sail
 // samples at the boatwright's forecourt are grounded by the same height.
 const g=meshData();for(const [x,z] of [[229.6,50.1],[229.8,50.2],[230.0,50.2]]){const y=eastPortFloor({x,z});box(g,x,y,z,.28,.35,.28,0x96734c);box(g,x,y+.31,z,.32,.07,.32,0xba9b6e);}
 const rack=mesh(g);rack.name='east-port-sailmaker-props';scene.add(rack);
 const height=(x,z)=>eastPortFloor({x,z});
 const shipWork=mountShoreWork(scene,EAST_SHORE_WORK,height,soft),workObstacles=buildObstacleIndex(shipWork.bodies);
 const obstacles={blocks(ox,oz,x,z,r=.16,policy){return !eastPortWalkable(x,z,r,null)||village.blocks(ox,oz,x,z,r,policy)||workObstacles.blocks(ox,oz,x,z,r,policy);}};
 return {height,obstacles,spawnObstacles:obstacles,castPositions:[],residentPositions:village.positions,windRoadReady:village.readyCount,windTime:wind.time,windVillage:true,windAirSnapshot:air.counts,isResolved:()=>true,chunkCount:field.chunkCount,releaseWindChunks:field.releaseChunks,
 update(t,_opened,cam,hero,_gate,_clock,_tea,_lakeClock,paused){field.update(hero);field.occlusion({...hero,y:height(hero.x,hero.z)+.72},cam,scene.userData.foregroundTargets?.[1]);village.update(t,hero,cam,height,paused);gateFade(t,cam,[hero],height);localFence.userData.updateFence(t,cam,scene.userData.foregroundTargets??[hero],height);wind.update(t,hero);air.update(t,hero);shrine.update(t);}};
}
