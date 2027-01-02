// Separate inland village, using the adopted outdoor carpentry and ground finish.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {lakeCarpentry,appendSettlementBasket} from './architecture.mjs?v=localFences1';
import {mountLocalFence} from './local-settlement-fence-scene.mjs?v=fieldAudit1';
import {fieldSettlementFenceSegments} from './field-settlement.mjs?v=fieldAudit1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {placeShopSigns} from './shop-signs.mjs?v=gearEffects1';
import {settlementShopFrontage,frontagePlantClearance} from './frontage-geometry.mjs?v=villageLife1';
import {mountSettlementDaylight} from './local-settlement-light.mjs?v=settlementPolish1';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {woodlandDapple,villageRimRetention,mountSatoyamaTimber} from './forest-satoyama-style.mjs?v=satoyamaForest1';
import {floorNoise,forestFloorWeights,forestGroundMaps} from './forest-floor-style.mjs?v=forestFloor1';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=fieldAudit1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=fieldAudit1';
import {inkTreeLibrary} from './ink-world.mjs?v=fieldAudit1';
import {contactShadeIndex,buildingContact} from './contact-light.mjs';
import {addUnderstory} from './nature-craft.mjs?v=rockPaint1';
import {addMeadowPockets} from './nature-polish.mjs?v=waterSky1';
import {windPaintedPlants} from './wind-painted-plants.mjs?v=natureAir1';
import {createCoastalWind} from './coastal-wind.mjs?v=windWeather1';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {loadLakeResidentModel} from './lake-residents.mjs?v=walkAssist1';
import {celActor} from './character-cel.mjs?v=contactGrade1';
import {fitWardrobe} from './runtime/lake-interior-3d/wardrobes.mjs?v=villageLife1';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {loadHermitModel,updateHermitIdle} from './hermit-model.mjs?v=hermitV10cIdle1';
import {WOODWORK_CAST,woodworkResidentPresent,WOODWORK_VILLAGE as V,WOODWORK_GATES as G,woodworkVillageHeight as height,woodworkVillagePathDistance as path,woodworkVillageWalkable as walkable} from './woodwork-village-layout.mjs?v=gearEffects1';
const C=n=>new T.Color(n),mat=celMaterial({vertexColors:true,side:T.DoubleSide}),rnd=(x,z)=>{let a=Math.sin(x*89.15+z*27.81)*43758.53;return a-Math.floor(a);};
const s=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
function box(g,x,y,z,w,h,d,c){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],v=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[v[0],y+h,v[2]],E=[e[0],y+h,e[2]];for(const [p,q,r,t,f] of [[A,E,D,B,1.08],[a,b,B,A,.77],[b,v,D,B,.89],[v,e,E,D,1],[e,a,A,E,.84]]){const cc=C(c).multiplyScalar(f);face(g,p,q,r,cc);face(g,p,r,t,cc);}}
const mesh=(g,name)=>{const m=new T.Mesh(geometryFor(g),mat);m.name=name;return m;};
const outer=(x,z)=>Math.max(Math.abs(x)-12,Math.abs(z)-10,0);
const groundY=(x,z)=>height(x,z)+(1-s(28,40,outer(x,z)))*s(1.5,12,outer(x,z))*(1.1+.75*Math.sin(.16*x)*Math.cos(.20*z)+.35*Math.cos(.32*z));
const localBounds=Object.freeze({bounds:V.bounds,west:{x:-12,z:0,edge:'west',halfWidth:G[0].halfWidth},north:{x:0,z:-10,edge:'north',halfWidth:G[1].halfWidth},east:{x:12,z:7.5,edge:'east',halfWidth:G[2].halfWidth}});
function ground(scene,soft){
 const p=[],colors=[],soil=[],forest=[],dry=[],green=[],wet=[],idx=[],N=160,R=40,contact=contactShadeIndex(V.plots.map(buildingContact));
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const x=-R+2*R*i/N,z=-R+2*R*j/N,d=path({x,z}),edge=outer(x,z),noise=rnd(i,j),road=(1-s(.9,1.55,d+.16*(noise-.5)))*(1-s(.8,4,edge));
  const dense=s(.6,6.8,edge),managed=(1-dense)*s(0,1.5,edge),w=forestFloorWeights({x,z,road:d,plantation:managed*.64,gap:1-dense});
  const litter=s(.12,.82,w.broad)*(1-road),woodland=s(0,.9,edge);
  const base=C(0x859753).lerp(C(0x627b43),dense*.78).lerp(C(0x746047),litter*(.22+.30*woodland)).lerp(C(0xc4a478),road*.93).multiplyScalar((.96+.12*noise)*contact(x,z)*woodlandDapple(x,z,{managed:1-dense,trail:road,gap:1-dense}));
  p.push(x,groundY(x,z),z);colors.push(base.r,base.g,base.b);soil.push(road);forest.push((.10*litter+woodland*.78)*(1-road));dry.push(w.dry);green.push(w.green);wet.push(0);const k=j*(N+1)+i;if(i<N&&j<N)idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('soilPaint',new T.Float32BufferAttribute(soil,1));g.setAttribute('forestCover',new T.Float32BufferAttribute(forest,1));g.setAttribute('dryForestCover',new T.Float32BufferAttribute(dry,1));g.setAttribute('forestGreenCover',new T.Float32BufferAttribute(green,1));g.setAttribute('forestWetCover',new T.Float32BufferAttribute(wet,1));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,soft?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):groundFinishMaterial({forest:true,dryForest:true,localForest:forestGroundMaps()}));m.name='woodwork-inland-ground';scene.add(m);
}
export function buildWoodworkVillage(scene,soft=false,atlas=null){
 scene.background=C(0xb0c7a9);scene.fog=new T.Fog(C(0xb8cbb0),29,67);scene.userData.actorEnvironment=V.id;mountSettlementDaylight(scene);mountDaylightSky(scene,soft);
 // The inland village has no body of water even in distant draw layers.
 const noSea=new T.Group();noSea.name='world-deep-sea';noSea.visible=false;scene.add(noSea);
 scene.userData.natureCraft=true;scene.userData.naturePolish=true;
 ground(scene,soft);
 const houseRoots=[],signs=[];
 for(const b of V.plots){const root=new T.Group();root.name=b.id;scene.add(root);const g=meshData();let y=height(b.x,b.z),lo=y,hi=y;for(const u of [-1,1])for(const v of [-1,1]){const a=height(b.x+u*b.w/2,b.z+v*b.d/2);lo=Math.min(lo,a);hi=Math.max(hi,a);}y=hi+.03;box(g,b.x,lo-.06,b.z,b.w+.10,y-lo+.06,b.d+.10,0x95876f);lakeCarpentry(g,{...b,y,id:b.template.startsWith('woodwork-')?'cedar-home':b.template==='home'?'fisher':b.template,detailed:true,exterior:true});
  const dy=Math.max(.03,y-height(b.door.x,b.door.front+.35));box(g,b.door.x,y-dy,b.door.front+.18,.9,dy,.30,0x9f9684);root.add(mesh(g,b.id+'-carpentry'));houseRoots.push(root);
  if(['tea','inn','gear'].includes(b.kind))signs.push(placeShopSigns(root,[settlementShopFrontage(b,y,b.kind==='tea'?'goods':b.kind)]));
 }
 const props=new T.Group();props.name='woodwork-timber-stack';scene.add(props);const L=V.logs;
 mountSatoyamaTimber(props,L,height);
 const well=new T.Group();well.name='woodwork-well';scene.add(well);let g=meshData();const W=V.well,y=height(W.x,W.z);for(let i=0;i<12;i++){const a=i*Math.PI/6,x=W.x+.39*Math.cos(a),z=W.z+.39*Math.sin(a);box(g,x,y,z,.20,.36,.20,0x919287+(i%3)*0x040402);}box(g,W.x-.52,y,W.z,.12,1.3,.12,0x7e5a3b);box(g,W.x+.52,y,W.z,.12,1.3,.12,0x7e5a3b);box(g,W.x,y+1.22,W.z,1.25,.11,.12,0x7c5b3c);well.add(mesh(g,'woodwork-well-masonry'));
 const b=V.bench;g=meshData();const by=height(b.x,b.z);box(g,b.x,by+.73,b.z,b.w,.12,b.d,0xa78050);for(const u of [-1,1])for(const v of [-1,1])box(g,b.x+u*.60,by,b.z+v*.22,.12,.74,.12,0x74543b);box(g,b.x-.35,by+.85,b.z,.40,.10,.16,0x916438);box(g,b.x+.33,by+.85,b.z,.55,.035,.10,0x6d6657);scene.add(mesh(g,'woodwork-workbench'));
 // Low workshop debris stays on the dirt next to, not in front of, the entry.
 g=meshData();for(let i=0;i<18;i++){const x=b.x-.66+1.25*rnd(i,17),z=b.z+.36+.25*rnd(i,20),y=height(x,z)+.008;const q=.02+.035*rnd(i,2);face(g,[x-q,y,z],[x+q,y+.018,z+.02],[x+.01,y+.015,z+q],C(0xb5965d));}scene.add(mesh(g,'woodwork-wood-shavings'));
 const fence=mountLocalFence(scene,'woodwork-local-boundary',fieldSettlementFenceSegments(localBounds),height,soft);
 const gates=[];for(const G0 of G){const at=G0.exit,[u,v]=G0.out;g=meshData();for(const side of [-1,1]){const x=at.x-v*side*(G0.halfWidth+.12),z=at.z+u*side*(G0.halfWidth+.12);box(g,x,height(x,z),z,.21,1.72,.21,0x76523b);}const gate=mesh(g,'woodwork-'+G0.id+'-gate');scene.add(gate);gates.push(gate);}
 const trees=[],counts={edgeCount:0,farCount:0,edgeCandidates:0,farCandidates:0};for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
  const x=(i+.3+.45*rnd(i,j))*2.7,z=(j+.3+.45*rnd(j,i+3))*2.7,d=outer(x,z);if(d<.85||path({x,z})<1.6&&d<3.5)continue;const edge=d<4.7,far=d>=8.0;if(edge)counts.edgeCandidates++;if(far)counts.farCandidates++;if(rnd(i+100,j)>villageRimRetention(d))continue;if(edge)counts.edgeCount++;if(far)counts.farCount++;const h=(edge?4.4:3.7)+1.9*rnd(i+7,j),kind=rnd(i,j+17)<(edge?.82:.58)?'cedar':'maple';trees.push({x,z,y:groundY(x,z),kind,sx:h*.86,sy:h,sz:h*.81,angle:rnd(j,i)*Math.PI*2});
 }
 // Preserve the current forest's authored tree atlas and use the established
 // solid models rather than placeholder billboards if the atlas is absent.
 const woods=regionalWoodland(trees,atlas,'woodwork-surrounding-forest',{height:groundY,volumeDistance:(x,z)=>Math.min(outer(x,z),path({x,z})),volumeBudget:18,boughAtlas:scene.userData.regionalBoughAtlas})??placeLibrary(inkTreeLibrary(soft,true,true),trees,soft,'woodwork-surrounding-forest');woods.userData.satoyamaCounts={...counts,edgeDensity:counts.edgeCount/counts.edgeCandidates,farDensity:counts.farCount/counts.farCandidates};scene.add(woods);
 const wind=createCoastalWind(soft),plants=[],rocks=[],viewClear=frontagePlantClearance(V.plots,height);
 for(let i=-17;i<=17;i++)for(let j=-14;j<=14;j++){
  const x=(i+.24+.53*rnd(i,j))*.79,z=(j+.24+.53*rnd(j,i))*.79,p={x,z};if(outer(x,z)>.8||path(p)<1.15||!walkable(x,z,.32,['forest-contract'])||!viewClear(x,z)||rnd(i+83,j)<.53)continue;
  const h=.15+.25*rnd(i,j+7);if(rnd(i,j+10)>.83)rocks.push({x,z,y:height(x,z)-.025,kind:'moss',sx:h,sy:h*.38,sz:h*.81,angle:rnd(i,j)*6.3});else plants.push({x,z,y:height(x,z)-.02,kind:['fern','sorrel','shrub'][Math.floor(rnd(i,j)*3)],h,seed:rnd(i,j)*6.3});
 }
 // Discontinuous fern and sorrel clusters along the outside edge, keeping
 // the maintained stand open and the actual gate approach free.
 const edgePlants=[];for(let i=-17;i<=17;i++)for(let j=-15;j<=15;j++){
  const x=(i+.25+.5*rnd(i,j+27))*1.06,z=(j+.21+.55*rnd(j,i+29))*1.06,d=outer(x,z);
  if(d<1.05||d>5.8||path({x,z})<2.2||floorNoise(x*.42+4,z*.42-1)<.55||rnd(i+98,j)>.47)continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<.45))continue;
  edgePlants.push({x,z,y:groundY(x,z)-.018,h:.30+.35*rnd(i,j+66),kind:rnd(i,j+5)>.21?'fern':'sorrel',seed:rnd(i+17,j)*6.3});
 }
 const rimHerbs=windPaintedPlants(edgePlants,scene.userData.regionalHerbAtlas,wind,'woodwork-rim-fern-pockets',110);if(rimHerbs)scene.add(rimHerbs);
 if(rocks.length)scene.add(placeLibrary(inkRockLibrary(),rocks,soft,'woodwork-stones'));const herbs=windPaintedPlants(plants,scene.userData.regionalHerbAtlas,wind,'woodwork-herbs',150);if(herbs)scene.add(herbs);
 let handled=[],lastResidentT=null;const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');const people=WOODWORK_CAST.map(n=>({n,actor:null,requested:false})),positions=new Map(WOODWORK_CAST.map(n=>[n.id,n]));
 const load=member=>{const {n}=member;member.requested=true;
  const model=n.model==='hermit'?loadHermitModel(n.palette):loadLakeResidentModel(n,true).then(({geometry,texture})=>fitWardrobe(celActor(geometry,3,soft,null,texture),geometry,n.wardrobe));
  void model.then(o=>{const y=height(n.x,n.z);o.name=n.id;o.position.set(n.x,y,n.z);o.rotation.y=n.yaw;const shadow=makeContactShadow(.21,.13,soft);placeContactShadow(shadow,n.x,n.z,y,height);scene.add(o,shadow);member.actor=o;member.shadow=shadow;o.visible=shadow.visible=woodworkResidentPresent(n,handled);registerNpcFacing(scene,n.id,o,n.yaw,{position:()=>n,enabled:()=>o.visible});}).catch(e=>{console.warn('Woodwork resident',n.id,e);});};
 const borderPockets=[[-10.5,-5.5,1.0,2.9,18,'fern'],[-4.8,-7.1,2.2,1.1,16,'fern'],[6.0,-7.5,4.0,1.2,23,'fern'],[11,-1.0,.85,3.0,17,'fern'],[-11,5.5,.7,2.5,16,'fern'],[-3.0,9.4,3.5,.5,18,'fern'],[5.3,9.2,3,.5,15,'fern']];
 const eligible=(x,z)=>path({x,z})>1.3&&viewClear(x,z)&&walkable(x,z,.22,['forest-contract'])?height(x,z):NaN;
 if(!herbs)addUnderstory(scene,borderPockets,eligible,soft);
 addMeadowPockets(scene,borderPockets.map(([x,z,rx,rz,n])=>[x,z,rx,rz,n,1]),eligible);
 const fade=createForegroundClearance([...houseRoots,...gates],{soft}),obstacles={blocks(_ox,_oz,x,z,r=.16){return !walkable(x,z,r,handled);}};
 return {height,obstacles,spawnObstacles:obstacles,castPositions:[],residentPositions:positions,windRoadReady:()=>people.filter(p=>p.actor).length,windVillage:true,isResolved:()=>true,setHandled(ids){handled=ids;for(const m of people)if(m.actor&&!woodworkResidentPresent(m.n,ids)){m.actor.visible=false;m.shadow.visible=false;}},
  update(t,_opened,cam,hero){if(!hero)return;const dt=lastResidentT===null?0:Math.max(0,Math.min(.08,t-lastResidentT));lastResidentT=t;if(typeof document!=='undefined')for(const member of people){const d=Math.hypot(hero.x-member.n.x,hero.z-member.n.z);if(d<23&&!member.requested&&woodworkResidentPresent(member.n,handled))load(member);if(member.actor){member.actor.visible=d<20&&woodworkResidentPresent(member.n,handled);member.shadow.visible=member.actor.visible;if(member.n.model==='hermit'&&member.actor.visible)updateHermitIdle(member.actor,dt,reducedMotion?.matches??false);}}fade(t,cam,scene.userData.foregroundTargets??[hero],height);fence.userData.updateFence(t,cam,scene.userData.foregroundTargets??[hero],height);for(const sign of signs)sign();wind.update(t,hero);}}
}
