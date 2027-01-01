import {loadResidentWalk,walkDeformer} from './lake-resident-walk.mjs?v=lakeDoorSpace1';
import {forestLocalWaterClear} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {contactShadeIndex,buildingContact,rockContact,makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {riparianScatter,riparianPebbles,mountRiparian} from './riparian-nature.mjs?v=riparian1';
// Three.js local forest, exact authored path / collision geometry in forest-dungeon-layout.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {forestFloorWeights,forestGroundMaps,forestFloorDetails} from './forest-floor-style.mjs?v=forestFloor1';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=fieldAudit1';
import {mountUnderstorySprites,undergrowthContacts} from './forest-understory.mjs?v=fieldAudit1';
import {bambooTreeReplacements,woodlandUndergrowth,FOREST_BAMBOO_POCKETS,FOREST_DUNGEON_BRUSH,FOREST_DUNGEON_SASA,FOREST_SANCTUM_BRUSH} from './forest-understory-layout.mjs?v=woodlandLandmarks1';
import {makeGroundedFallenTrunk,fallenTrunkConfig} from './grounded-long-prop.mjs?v=forestFallen1';
import {mountForestSpriteTrees} from './forest-sprite-trees.mjs?v=fieldAudit1';
import {mountNaturalTreeForm} from './forest-tree-form.mjs?v=fieldAudit1';
import {mountSettlementDaylight} from './local-settlement-light.mjs?v=settlementPolish1';
import {mountDaylightSky,bindDaylightWater} from './daylight-sky.mjs?v=waterSky1';
import {createRegionalWater,paintRegionalDepth,updateRegionalWater} from './sawane-water-surface.mjs?v=fieldAudit1';
import {waterFinish} from './nature-polish.mjs?v=waterSky1';
import {windPaintedPlants} from './wind-painted-plants.mjs?v=natureAir1';
import {createCoastalWind} from './coastal-wind.mjs?v=windWeather1';
import {addUnderstory} from './nature-craft.mjs?v=rockPaint1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {buildSacredYakusugi} from './sacred-yakusugi.mjs?v=compactVillage2';
import {mountSacredHokora} from './forest-landscape-scene.mjs?v=fieldAudit1';
import {FOREST_DUNGEON as D,FOREST_SANCTUM as S,FOREST_LOCAL_GATES as G,FOREST_LOCAL_POINTS as P,FOREST_CACHES,forestLocalZone,forestLocalRoad,forestLocalGround,forestLocalHeight,forestLocalTerrain,forestLocalStream,forestBridgeCoordinates,forestLocalWalkable,forestPropCoordinates} from './forest-dungeon-layout.mjs?v=fieldAudit1';
import {FOREST_WOODCUTTER_MARKER,FOREST_BOUNDARY_MARKER,FOREST_BOUNDARY_FLAG,forestWoodcutterPresent} from './forest-dungeon-story.mjs?v=forestFlowFire1';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {loadLakeResidentModel} from './lake-residents.mjs?v=walkAssist1';
import {celActor} from './character-cel.mjs?v=contactGrade1';
import {fitWardrobe} from './runtime/lake-interior-3d/wardrobes.mjs?v=villageLife1';
function mountReconciliationForester(scene,zone,height,soft){
 const n=FOREST_WOODCUTTER_MARKER;
 let actor=null,shadow=null,pending=false,shown=false,deform=null,lastT=null,route=null;
 const pos={x:n.x,z:n.z};let yaw=n.yaw;
 const sync=()=>{if(actor){actor.visible=shown;shadow.visible=shown;}};
 function setHandled(ids){
  shown=forestWoodcutterPresent(zone,ids);sync();
  if(!shown||pending||actor||typeof document==='undefined')return;
  pending=true;
  void loadLakeResidentModel(n,true).then(({geometry,texture,idleOffsets})=>{
   const y=height(n.x,n.z);actor=fitWardrobe(celActor(geometry,3,soft,null,texture),geometry,n.wardrobe);actor.name=n.id;actor.position.set(pos.x,height(pos.x,pos.z),pos.z);actor.rotation.y=yaw;
   shadow=makeContactShadow(.21,.13,soft);placeContactShadow(shadow,n.x,n.z,y,height);scene.add(actor,shadow);
   registerNpcFacing(scene,n.id,actor,()=>yaw,{position:()=>pos,enabled:()=>actor.visible&&!route});sync();
   loadResidentWalk(n.asset).then(clip=>{deform=walkDeformer(geometry,clip,idleOffsets);}).catch(()=>{});
  }).catch(error=>{pending=false;console.warn('Forest forester',error);});
 }
  function move(to,reduce=false){route={a:{...pos},b:to,age:0,seconds:Math.hypot(to.x-pos.x,to.z-pos.z)/1.4};if(reduce){Object.assign(pos,to);route=null;}}
 function update(t){
  const dt=lastT===null?0:Math.max(0,Math.min(.1,t-lastT));lastT=t;
  if(route){
   route.age+=dt;const u=t===0?1:Math.min(1,route.age/Math.max(.01,route.seconds));const a=route.a,b=route.b;
   pos.x=a.x+(b.x-a.x)*u;pos.z=a.z+(b.z-a.z)*u;yaw=Math.atan2(b.x-a.x,b.z-a.z);
   if(actor){actor.rotation.y=yaw;deform?.((route.age*1.4/.74)%1,u<1?Math.min(1,route.age*6):0);}
   if(u===1){route=null;yaw=n.yaw;}
  }
  if(actor&&(actor.position.x!==pos.x||actor.position.z!==pos.z)){actor.position.set(pos.x,height(pos.x,pos.z),pos.z);placeContactShadow(shadow,pos.x,pos.z,actor.position.y,height);}
 }
 return {setHandled,update,move,ready:()=>!shown||Boolean(actor)&&!route,atRest:()=>!route,position:()=>({...pos}),blocks:(x,z,r)=>shown&&Math.hypot(x-pos.x,z-pos.z)<.23+r};
}
function mountForestBoundary(scene,height){
 const p=FOREST_BOUNDARY_MARKER,root=new T.Group();root.name='forest-old-boundary-marker';root.position.set(p.x,height(p.x,p.z),p.z);
 const weathered=new T.MeshStandardMaterial({color:0x806348,roughness:1}),newWood=new T.MeshStandardMaterial({color:0xae8a63,roughness:1});
 const post=new T.Mesh(new T.BoxGeometry(.13,1.06,.12),weathered);post.position.y=.53;root.add(post);
 const board=new T.Mesh(new T.BoxGeometry(.58,.27,.10),weathered);board.position.set(0,.85,.02);root.add(board);
 for(let i=0;i<3;i++){const mark=new T.Mesh(new T.BoxGeometry(.034,.13,.013),new T.MeshStandardMaterial({color:0x554137,roughness:1}));mark.position.set((i-1)*.11,.85,.078);root.add(mark);}
 root.rotation.z=-.75;root.rotation.y=.25;scene.add(root);
 let target=-.75,lastT=null,ready=false;
 return {setHandled(ids){const renewed=ids.includes(FOREST_BOUNDARY_FLAG);target=renewed?0:-.75;if(!ready)root.rotation.z=target;ready=true;post.material=board.material=renewed?newWood:weathered;},raise(reduce=false){target=0;if(reduce)root.rotation.z=0;},raised:()=>Math.abs(root.rotation.z)<.015,update(t){const dt=lastT===null?0:Math.max(0,Math.min(.1,t-lastT));lastT=t;root.rotation.z=t===0?target:Math.min(target,root.rotation.z+dt*.65);},blocks(x,z,r){return Math.hypot(x-p.x,z-p.z)<.12+r;}};
}
const C=n=>new T.Color(n),rand=(i,j)=>{const n=Math.sin(i*91.7+j*35.25)*43758.3;return n-Math.floor(n);},s=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const mat=celMaterial({vertexColors:true,side:T.DoubleSide});
const quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
const mesh=(g,name)=>{const m=new T.Mesh(geometryFor(g),mat);m.name=name;return m;};
function box(g,x,y,z,w,h,d,c){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],v=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[v[0],y+h,v[2]],E=[e[0],y+h,e[2]];for(const [p,q,r,t,f] of [[A,E,D,B,1.08],[a,b,B,A,.77],[b,v,D,B,.89],[v,e,E,D,1],[e,a,A,E,.84]])quad(g,p,q,r,t,C(c).multiplyScalar(f));}
function mountGround(scene,L,soft,extraContacts=[]){
 const b=L.bounds,minX=b.minX-9,maxX=b.maxX+9,minZ=b.minZ-9,maxZ=b.maxZ+9,Nx=Math.ceil((maxX-minX)/.40),Nz=Math.ceil((maxZ-minZ)/.40),p=[],rgb=[],soil=[],cover=[],dryCover=[],greenCover=[],wetCover=[],rock=[],indices=[];
 const shade=contactShadeIndex([...extraContacts,...L.trees.map(t=>({x:t.x,z:t.z,rx:t.r+.07,rz:t.r+.07,spread:.55,strength:.24})),...L.boulders.map(rockContact),...(L.props??[]).map(p=>({...buildingContact(p),angle:p.angle??0})),...(L.jizo??[]).map(buildingContact),...(L===D?FOREST_CACHES.map(buildingContact):[{x:L.tree.x,z:L.tree.z,rx:2.8,rz:2.5,spread:1.4,strength:.26}])]);
 for(let j=0;j<=Nz;j++)for(let i=0;i<=Nx;i++){
  const x=minX+(maxX-minX)*i/Nx,z=minZ+(maxZ-minZ)*j/Nz,t=forestLocalTerrain(L.id,x,z),y=t.ground,noise=rand(i,j),weights=forestFloorWeights({...t,x,z,bank:L===D?forestLocalStream(x,z).d:99}),trail=weights.trail,dry=weights.dry*(1-trail),wet=t.water?1:0;
  const col=C(0x778d4d).lerp(C(0xa9c675),t.gap*.68).lerp(C(0x514435),dry*.98).lerp(C(0xc3a377).lerp(C(0x806a49),t.plantation*.74),trail*.93).lerp(C(0x77775a),wet*.7);if(L===D&&!wet)col.lerp(C(0x5a6245),(1-s(.87,1.8,forestLocalStream(x,z).d))*.44);
  const dx=forestLocalGround(L.id,x+.35,z)-forestLocalGround(L.id,x-.35,z),dz=forestLocalGround(L.id,x,z+.35)-forestLocalGround(L.id,x,z-.35),slope=Math.hypot(dx,dz)/.7,edge=s(.9,2.1,slope);
  col.lerp(C(0x4e5940),weights.green*.36).lerp(C(0x4e4235),weights.wet*.28).lerp(C(0x757665),edge*.63).multiplyScalar((.92+.15*noise+.065*Math.max(-1,Math.min(1,(dx-dz))))*shade(x,z));
  p.push(x,y,z);rgb.push(col.r,col.g,col.b);soil.push(trail);cover.push(weights.forest);dryCover.push(weights.dry);greenCover.push(weights.green);wetCover.push(weights.wet);rock.push(edge);
  const k=j*(Nx+1)+i;if(i<Nx&&j<Nz)indices.push(k,k+Nx+1,k+1,k+1,k+Nx+1,k+Nx+2);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('soilPaint',new T.Float32BufferAttribute(soil,1));g.setAttribute('forestCover',new T.Float32BufferAttribute(cover,1));g.setAttribute('dryForestCover',new T.Float32BufferAttribute(dryCover,1));g.setAttribute('bedrockPaint',new T.Float32BufferAttribute(rock,1));g.setAttribute('forestGreenCover',new T.Float32BufferAttribute(greenCover,1));g.setAttribute('forestWetCover',new T.Float32BufferAttribute(wetCover,1));g.setIndex(indices);g.computeVertexNormals();
 const m=new T.Mesh(g,soft?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):groundFinishMaterial({forest:true,bedrock:true,dryForest:true,localForest:forestGroundMaps()}));m.name=L.id+'-ground';scene.add(m);
}
function mountBridges(scene,L){
 for(const b of L.bridges){
  const g=meshData(),len=b.length,n=Math.ceil(len/.23),height=t=>forestLocalHeight(L.id,b.a.x+b.ux*len*t,b.a.z+b.uz*len*t);
  const y0=height(0),dy=height(1)-y0,level=x=>y0+dy*x/len;
  for(let i=0;i<n;i++){const a=len*i/n,c=len*(i+1)/n,w=b.halfWidth;const y=level(a),z=level(c),k=C(0xa17f53).multiplyScalar(.9+.16*rand(i,4));quad(g,[a,y,-w],[c,z,-w],[c,z,w],[a,y,w],k);quad(g,[a,y-.12,-w],[c,z-.12,-w],[c,z,-w],[a,y,-w],k.clone().multiplyScalar(.8));quad(g,[a,y-.12,w],[c,z-.12,w],[c,z,w],[a,y,w],k.clone().multiplyScalar(.8));}
  for(const side of [-1,1])for(let i=0;i<=5;i++){const x=.08+i*(len-.16)/5,z=side*(b.halfWidth-.05),y=level(x);box(g,x,y-.03,z,.10,.72,.10,0x765033);
   if(i<5){const nx=.08+(i+1)*(len-.16)/5;quad(g,[x,level(x)+.46,z-.055],[nx,level(nx)+.46,z-.055],[nx,level(nx)+.57,z-.055],[x,level(x)+.57,z-.055],C(0x987249));quad(g,[x,level(x)+.57,z-.055],[nx,level(nx)+.57,z-.055],[nx,level(nx)+.57,z+.055],[x,level(x)+.57,z+.055],C(0x9c7952));}}
  const m=mesh(g,'forest-local-bridge-'+b.id);m.position.set(b.a.x,0,b.a.z);m.rotation.y=-Math.atan2(b.uz,b.ux);scene.add(m);
 }
}
function mountBrook(scene,L){
 const ps=L.stream,rows=[];
 for(let i=0;i<ps.length;i++){
  const a=ps[i],next=ps[Math.min(i+1,ps.length-1)],prev=ps[Math.max(0,i-1)],nx=next.x-prev.x,nz=next.z-prev.z,m=Math.hypot(nx,nz)||1;
  rows.push({x:a.x,z:a.z,nx:nz/m,nz:-nx/m});
 }
 const pos=[],uv=[],idx=[],rgb=[],c=C(0x76b2ac);
 for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.25);
  for(let j=i?1:0;j<=n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,nx=a.nx+(b.nx-a.nx)*t,nz=a.nz+(b.nz-a.nz)*t,k=pos.length/3,y=forestLocalTerrain(L.id,x,z).waterLevel+.012;
   for(let u=0;u<5;u++){const w=(u/4*2-1)*.83;pos.push(x+nx*w,y,z+nz*w);rgb.push(c.r,c.g,c.b);uv.push(u/4,i+t);if(k>=5&&u>0)idx.push(k-5+u-1,k+u-1,k-5+u,k+u-1,k+u,k-5+u);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeBoundingSphere();g.computeVertexNormals();
 const material=createRegionalWater('brook',new T.Vector3(-22,28,14),{clearShallows:true,springClarity:true});const m=waterFinish(new T.Mesh(g,material),'brook',(x,z,y)=>Math.max(0,y-forestLocalGround(L.id,x,z)));m.name='forest-local-stream';m.renderOrder=2;paintRegionalDepth(m);scene.add(m);return material;
}
function mountSpringSource(scene,L){
 const p=L.stream[0],b=L.stream[1],t=forestLocalTerrain(L.id,p.x,p.z),dx=b.x-p.x,dz=b.z-p.z,len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
 const stones=L.springRocks.map((q,i)=>({...q,y:forestLocalGround(L.id,q.x,q.z)-.10,kind:'moss',angle:1.3*i}));
 scene.add(placeLibrary(inkRockLibrary(),stones,false,'forest-spring-source-rocks'));
 const g=new T.BufferGeometry(),y=t.waterLevel,positions=[p.x-v*.43-u*.12,y+.85,p.z+u*.43-v*.12,p.x+v*.43-u*.12,y+.85,p.z-u*.43-v*.12,p.x-v*.43+u*.28,y+.014,p.z+u*.43+v*.28,p.x+v*.43+u*.28,y+.014,p.z-u*.43+v*.28];
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:4},()=>C(0x97c9c2).toArray()).flat(),3));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();
 const mat=createRegionalWater('spring',new T.Vector3(-22,28,14)),m=new T.Mesh(g,mat);m.name='forest-rock-spring';scene.add(m);return mat;
}
export function mountForestWood(scene,L,soft,atlas,height,placements=L.trees,review=false){
 const plantation=L===D?placements.filter(p=>p.planted):[],natural=placements.filter(p=>!plantation.includes(p));
 for(const [name,trees] of [['forest-plantation',plantation],['forest-bright-gap',natural]]){
  const group=new T.Group();group.name=name;group.userData.natureCanopies=trees;scene.add(group);if(atlas&&typeof document!=='undefined')mountForestSpriteTrees(group,trees,height,atlas,{far:t=>review==='far'||review!==true&&forestLocalRoad(L.id,t.x,t.z)>4.8});else mountNaturalTreeForm(group,trees,height,{low:review==='far',lightweight:t=>review!==true&&forestLocalRoad(L.id,t.x,t.z)>4.8});
 }
}

function oldWork(scene,L,height,soft){
 const root=new T.Group();root.name='forest-old-work-site';const g=meshData();
 for(const p of L.props){const y=height(p.x,p.z);
 if(p.id==='old-workshop'){
  box(g,p.x,y-.04,p.z,p.w,.22,p.d,0x79786c);for(const dx of [-.8,.8])for(const dz of [-.58,.58])box(g,p.x+dx,y,p.z+dz,.13,1.46,.13,0x77583e);
  box(g,p.x,y+.22,p.z-.58,p.w,.94,.11,0x876647);
  box(g,p.x+.35,y,p.z-.18,.70,.64,.46,0x745239);box(g,p.x+.35,y+.63,p.z-.18,.78,.08,.54,0x8a6545);box(g,p.x+.35,y+.715,p.z-.12,.44,.045,.30,0xc6b18d);for(let k=0;k<3;k++)box(g,p.x+.25+k*.085,y+.76,p.z-.12,.024,.006,.19,0x71513d);for(const side of [-1,1])quad(g,[p.x-1.11,y+1.44,p.z+side*.91],[p.x+1.11,y+1.44,p.z+side*.91],[p.x+1.11,y+1.89,p.z],[p.x-1.11,y+1.89,p.z],C(0x6f7656));
 }else if(p.id==='fallen'){
  if(!soft&&typeof document!=='undefined'){root.add(makeGroundedFallenTrunk(p,height));continue;}
  // Fallback only for the software renderer; retain the original mesh.
  // Naturally fallen timber, tapered with painted bark and irregular moss
  // on its upper surface; its axis lies on the physical bank.
  const tex=typeof document!=='undefined'?new T.TextureLoader().load(new URL('./assets/sacred-cedar-bark.webp?v=compactVillage2',import.meta.url).href):null;if(tex)tex.colorSpace=T.SRGBColorSpace;
  const bark=celMaterial({color:0xe5d8c0,map:tex??null,vertexColors:true}),end=celMaterial({color:0xab936e,vertexColors:true});
  const cfg=fallenTrunkConfig(p,height),A=new T.Vector3(...cfg.a).add(new T.Vector3(0,.14,0)),B=new T.Vector3(...cfg.b).add(new T.Vector3(0,.22,0)),axis=B.clone().sub(A),geo=new T.CylinderGeometry(.28,.17,axis.length(),18,5);
  const col=[],pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const top=pos.getX(i),along=pos.getY(i),moss=top>.025&&Math.sin(along*4.8+pos.getZ(i)*15)>.0;const c=C(moss?0xa4b780:0xe5dbca);col.push(c.r,c.g,c.b);}geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const log=new T.Mesh(geo,[bark,end,end]);log.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());log.position.copy(A.clone().add(B).multiplyScalar(.5));root.add(log);

 }else{
  const n=4,r=.19,len=p.d;for(let i=0;i<n;i++){const x=p.x+(i-(n-1)/2)*.32;const cylinder=new T.Mesh(new T.CylinderGeometry(r,r*.9,len,12),[celMaterial({color:0x795c3b}),celMaterial({color:0xc3a472}),celMaterial({color:0xc3a472})]);cylinder.rotation.x=Math.PI/2;cylinder.position.set(x,height(x,p.z)+.19,p.z);root.add(cylinder);}

 }
 }
 root.add(mesh(g,'forest-old-work-shelter'));scene.add(root);return root;
}
function mountCaches(scene,height){
 const caches=[];for(const c of FOREST_CACHES){const group=new T.Group(),base=meshData(),lid=meshData(),w=c.w,d=c.d;
 box(base,0,0,0,w,.36,d,0x9b7046);for(const sign of [-1,1])box(base,sign*.32,-.005,0,.08,.37,d+.018,0x62452f);box(base,0,.14,d*.51,.105,.099,.055,0xbda56b);
 box(lid,0,0,d*.50,w+.04,.13,d+.035,0x866039);for(const sign of [-1,1])box(lid,sign*.32,.105,d*.50,.08,.035,d+.055,0x664c37);
 const top=mesh(lid,c.id+'-lid');top.position.set(0,.36,-d*.5);group.add(mesh(base,c.id+'-base'),top);group.position.set(c.x,height(c.x,c.z),c.z);group.name=c.id;scene.add(group);caches.push({id:c.id,top});}
 return handled=>{for(const c of caches)c.top.rotation.x=handled.includes(c.id)?-1.1:0;};
}
export function buildForestLocal(scene,zone,soft=false,atlas=null){
 if(!forestLocalZone(zone))throw Error('Unknown forest local zone '+zone);
 const L=zone===D.id?D:S,height=(x,z)=>forestLocalHeight(zone,x,z),ground=(x,z)=>forestLocalGround(zone,x,z);
 scene.background=C(0xb4cbb0);scene.fog=new T.Fog(C(0xb7c8ab),21,65);scene.userData.actorEnvironment=zone;mountSettlementDaylight(scene);mountDaylightSky(scene,soft);
 const sea=new T.Group();sea.name='world-deep-sea';sea.visible=false;scene.add(sea);scene.userData.natureCraft=true;scene.userData.naturePolish=true;
 const painted=!soft&&atlas&&typeof document!=='undefined';
 const bamboo=painted&&L===D?bambooTreeReplacements(L.trees,FOREST_BAMBOO_POCKETS):{used:new Set(),plants:[]};
 const brush=painted?woodlandUndergrowth(L===D?FOREST_DUNGEON_BRUSH:FOREST_SANCTUM_BRUSH,L===D?FOREST_DUNGEON_SASA:[],(x,z,h,kind)=>{
   const t=forestLocalTerrain(zone,x,z),b=L.bounds;
   if(x<b.minX+.7||x>b.maxX-.7||z<b.minZ+.7||z>b.maxZ-.7||t.road<(kind==='bush'?1.83:h>1?2.05:1.55)||t.bridge||t.water||!forestLocalWalkable(zone,x,z,.12)||L===D&&forestLocalStream(x,z).d<1.45||L===D&&t.gap>.72&&kind==='bush')return null;
   if(L===D){const log=L.props.find(p=>p.id==='fallen');if(log){const q=forestPropCoordinates(log,x,z);if(Math.abs(q.cross)<log.w*.5+.56&&Math.abs(q.along)<log.d*.5+.45)return null;}}
   if(L===S&&Math.hypot(x-L.tree.x,z-L.tree.z)<5.2)return null;
   return ground(x,z);
  }):[];
 mountGround(scene,L,soft,undergrowthContacts(brush));
 mountForestWood(scene,L,soft,atlas,ground,L.trees.filter(t=>!bamboo.used.has(t)));
 if(painted){
  mountUnderstorySprites(scene,[...bamboo.plants,...brush],'forest-painted-undergrowth');
  const details=forestFloorDetails(L.trees,L.paths,(x,z,kind)=>{
   const t=forestLocalTerrain(zone,x,z),b=L.bounds;
   if(x<b.minX+.55||x>b.maxX-.55||z<b.minZ+.55||z>b.maxZ-.55||t.road<1.13||t.road>5.4||t.bridge||t.water||!forestLocalWalkable(zone,x,z,.10)||L===D&&forestLocalStream(x,z).d<1.15||L===S&&Math.hypot(x-L.tree.x,z-L.tree.z)<3.7)return null;
   if(kind==='grass-clump'&&forestFloorWeights({...t,x,z,bank:L===D?forestLocalStream(x,z).d:99}).green<.29)return null;
   return ground(x,z);
  });
  // Small clusters beside the stone guardians and aged tree roots remain decorative.
  mountUnderstorySprites(scene,[...details,...(L.jizo??[]).map(p=>({...p,y:ground(p.x,p.z)-.014,width:p.w}))],'forest-floor-details');
 }
 if(L.boulders.length)scene.add(placeLibrary(inkRockLibrary(),L.boulders,false,'forest-local-slope-rocks'));
 const wind=createCoastalWind(soft),roots=[],plants=[],rocks=[],setCaches=L===D?mountCaches(scene,height):()=>{},forester=L===S?mountReconciliationForester(scene,zone,height,soft):null,boundary=L===S?mountForestBoundary(scene,height):null;
 const setHandled=ids=>{setCaches(ids);forester?.setHandled(ids);boundary?.setHandled(ids);};
 if(L===D){mountBridges(scene,L);const work=oldWork(scene,L,height,soft);roots.push(work.getObjectByName('forest-old-work-shelter'));}
 else{const tree=buildSacredYakusugi(L.sacred,p=>ground(p.x,p.z));scene.add(tree);roots.push(tree);const lantern={x:L.shrine.x+1.42,z:L.shrine.z+.69,width:.49,depth:.47};roots.push(mountSacredHokora(scene,L.sacred,lantern,p=>ground(p.x,p.z)));}
 for(let i=Math.floor(L.bounds.minX/.9);i<=L.bounds.maxX/.9;i++)for(let j=Math.floor(L.bounds.minZ/.9);j<=L.bounds.maxZ/.9;j++){
  const x=(i+.18+.64*rand(i,j))*.9,z=(j+.18+.64*rand(j,i))*.9,t=forestLocalTerrain(zone,x,z);
  if(t.road<1.35||t.water||!forestLocalWalkable(zone,x,z,.15)||rand(i+13,j)<(.57+.37*t.plantation-.40*t.gap))continue;
  const n=rand(i+53,j),h=.21+.46*n; const patch=forestFloorWeights({...t,x,z,bank:L===D?forestLocalStream(x,z).d:99}); if(n>.90)rocks.push({x,z,y:ground(x,z)-.035,kind:'moss',sx:h*.55,sy:h*.3,sz:h*.47,angle:n*6.28});
  else if(rand(i+27,j+9)<.12+patch.green*.92)plants.push({x,z,y:ground(x,z)-.013,kind:['fern','sorrel','shrub'][Math.floor(rand(i,j+12)*3)],h,seed:n*6.28});
 }
 if(rocks.length)scene.add(placeLibrary(inkRockLibrary(),rocks,false,'forest-local-pebbles'));
 // Split plant patches into bounded batches. The existing herb atlas and wind
 // shader are shared with the lakeside villages.
 for(let i=0;i<plants.length;i+=150){const m=windPaintedPlants(plants.slice(i,i+150),scene.userData.regionalHerbAtlas,wind,'forest-herbs-'+i,150);if(m)scene.add(m);}
 if(!scene.userData.regionalHerbAtlas){const pockets=(L===D?[[P.gap.x,P.gap.z,2.4,2.8,40,'fern'],[P.falls.x-1,P.falls.z,1.6,1.9,24,'fern']]:[[-6,0,1.6,3,24,'fern'],[6,4,2,2,24,'fern']]);addUnderstory(scene,pockets,(x,z)=>forestLocalWalkable(zone,x,z,.22)&&forestLocalRoad(zone,x,z)>1.23?height(x,z):NaN,soft);}
 if(L===D){const b=L.bounds,sample=(x,z)=>{const t=forestLocalTerrain(L.id,x,z),r=forestLocalStream(x,z).d;return {clear:r>.88&&r<2.10&&!t.bridge&&t.road>1.55,rootClear:!t.bridge&&t.road>1.4,ground:t.ground,waterLow:t.waterLevel,waterHigh:t.waterLevel};};const rows=riparianScatter({bounds:[b.minX,b.maxX,b.minZ,b.maxZ],sample,seed:64,limit:95,soft,spacing:.81});mountRiparian(scene,rows,soft,'forest-local-reeds',riparianPebbles(rows,sample,48));}
 const material=L===D?mountBrook(scene,L):null,source=L===D?mountSpringSource(scene,L):null;bindDaylightWater(scene);
 const clear=createForegroundClearance(roots,{soft}),obstacles={blocks(_ox,_oz,x,z,r=.16){return !forestLocalWalkable(zone,x,z,r)||Boolean(forester?.blocks(x,z,r)||boundary?.blocks(x,z,r));}};
 return {height,obstacles,spawnObstacles:obstacles,waterObstacles:{blocks(_ox,_oz,x,z,r){return !forestLocalWaterClear(x,z,r);}},castPositions:[],residentPositions:new Map(),isResolved:()=>true,forestLocal:true,setHandled,forestForesterReady:()=>forester?.ready()??true,forestForesterAtRest:()=>forester?.atRest()??true,forestBoundaryRaised:()=>boundary?.raised()??true,forestForesterPosition:()=>forester?.position(),forestBoundaryCue(kind,reduce){if(kind==='approach')forester?.move({x:-4.7,z:2.75},reduce);if(kind==='raise')boundary?.raise(reduce);if(kind==='return')forester?.move(FOREST_WOODCUTTER_MARKER,reduce);},
 update(t,_opened,cam,hero){forester?.update(t);boundary?.update(t);if(material)updateRegionalWater(material,t,true);if(source)updateRegionalWater(source,t,true);if(hero&&cam){clear(t,cam,scene.userData.foregroundTargets??[hero],height);wind.update(t,hero);}}};
}
