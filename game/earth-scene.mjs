import {fenceBlocks} from './local-settlement-boundary.mjs?v=localFences1';
import {mountLocalFence} from './local-settlement-fence-scene.mjs?v=cameraClear1';
import {settlementShopFrontage} from './frontage-geometry.mjs?v=woodworkVillage1';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {makeContactShadow,placeContactShadow,contactShadeIndex,buildingContact,rockContact,applyContactShade} from './contact-light.mjs';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {mountNaturalRidges} from './natural-ridges.mjs?v=cameraClear1';
import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS,ease,forestSurface} from './natural-forest.mjs?v=cameraClear1';
import {emergencePose,mountGuardianEmergence} from './guardian-emergence.mjs?v=guardianRise1';
import * as T from './assets/three.mjs';
import {createForegroundClearance,createObjectFade,foregroundOpacity} from './foreground-clearance.mjs?v=cameraClear1';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {inkTreeLibrary} from './ink-world.mjs?v=cameraClear1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=cameraClear1';
import {addRegionalUnderstory} from './sawane-regional-planting.mjs?v=cameraClear1';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=lakeInteriorFix1';
import {naturalBedrock} from './natural-bedrock.mjs?v=cliffPass1';
import {rockPaintMaterial} from './rock-paint.mjs?v=rockPaint1';
import {lakeCarpentry,appendWorkshopRoof} from './architecture.mjs?v=localFences1';
import {placeShopSigns} from './shop-signs.mjs?v=woodworkVillage1';
import {celMaterial} from './toon.mjs';
import {celActor} from './character-cel.mjs?v=contactGrade1';
import {loadLakeResidentModel} from './lake-residents.mjs?v=walkAssist1';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {mountFlowerBond} from './flower-bond.mjs?v=mizuchiBoss1';
import {createEarthGuardian} from './earth-guardian-3d.mjs?v=earthChapter1';
import {earthBounds,earthTerrain,earthWalkable,EARTH_HOUSES,EARTH_RESIDENTS,EARTH_DISPLAY_BELL,WORKSHOPS,KILNS,kilnCenters,CLAY_GATE,EARTH_EXIT,EARTH_ENTRY,earthLocalFenceSegments,CLAY_CACHES,GUARDIAN_AT,CLAY_SITE,CLAY_TRACE,crackDist,crackCenter,crackHalf} from './earth-journey.mjs?v=woodworkVillage1';
import {firedClayTint,firedClayMaterial,cavePaint,caveGroundMaterial,mountClayDetails,mountClayTorches,mountClaySanctuary} from './clay-scenery.mjs?v=bambooFlask1';
import {createClayBell} from './clay-bell.mjs?v=earthBond3';
import {fitWardrobe} from './runtime/lake-interior-3d/wardrobes.mjs?v=woodworkVillage1';
import {mountClayMiningEquipment} from './mining-props.mjs?v=rockPaint1';
const C=x=>new T.Color(x),clamp=x=>Math.min(1,Math.max(0,x));
const hash=(i,j)=>{const v=Math.sin(i*73.62+j*19.87)*43758.545;return v-Math.floor(v);};
const quad=(m,a,b,c,d,k)=>{face(m,a,b,c,k);face(m,a,c,d,k);};
const painted=celMaterial({vertexColors:true,side:T.DoubleSide});
const wood=celMaterial({color:0x745333}),dark=celMaterial({color:0x453326}),brick=celMaterial({color:0xb37750});
function box(g,x,y,z,w,h,d,color){
 const [l,r,b,f,H]=[x-w/2,x+w/2,z-d/2,z+d/2,y+h],c=C(color),p=[[l,y,b],[r,y,b],[r,y,f],[l,y,f],[l,H,b],[r,H,b],[r,H,f],[l,H,f]];
 for(const [a,b,e,f,k] of [[4,7,6,5,1.06],[0,1,5,4,.73],[1,2,6,5,.83],[2,3,7,6,1],[3,0,4,7,.9]])quad(g,p[a],p[b],p[e],p[f],c.clone().multiplyScalar(k));
}
const wallKey=(x,z)=>Math.floor(x/4)+":"+Math.floor(z/5);

const add=(scene,g,name,material=painted)=>{const o=new T.Mesh(geometryFor(g),material);o.name=name;scene.add(o);return o;};
function meshGround(zone,soft,restored){
 const b=earthBounds(zone),cave=zone==='clay',step=cave?(soft?.52:.32):(soft?.65:.42),margin=cave?3:10,n=Math.ceil((b.e-b.w+2*margin)/step),m=Math.ceil((b.s-b.n+(cave?6:15))/step),origin=[b.w-margin,b.n-(cave?3:8)],g=meshData(),mix=[],forest=[],bedrock=[],wallData=new Map();
 // Domestic and kiln terraces are dressed soil, never exposed bedrock.
 // These bounds come from existing structures and affect color only.
 const pads=zone==='earth'?[...EARTH_HOUSES,...WORKSHOPS,...KILNS.flatMap(bank=>kilnCenters(bank).map(p=>({...p,w:2.1,d:1.9})))]:[];
 const nodes=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
  const x=origin[0]+i*step,z=origin[1]+j*step,t=earthTerrain(zone,x,z,restored);
  const broad=.5+.24*Math.sin(x*.47+z*.38)+.14*Math.cos(z*.78-x*.55),path=1-clamp((t.path-.8)/1.12);
  let c=zone==='clay'?C(0x73533e).lerp(C(0x9d7658),broad*.65):C(0x839250).lerp(C(0x9ba65e),broad*.78);
  c.lerp(C(zone==='clay'?0x84664d:0xc49e6f),path*.86);
  c.lerp(C(zone==='clay'?0x49352d:0xb17a4e),clamp(t.wall/4.2)*.82);
  c.lerp(C(0x392923),t.crack);
  if(zone==='earth'&&!restored){
   const dd=crackDist(x,z);
   if(dd<.42&&dd>-.57)c.lerp(C(0x9c5237),clamp((.42-dd)/.57)*.84);
  }
  if(cave)c=cavePaint(x,z,t);
  c.multiplyScalar(.96+.08*Math.sin(x*2.18+z*1.91));
  return {p:[x,t.y,z],c,m:Math.max(path,cave?.82:0,t.crack),wall:t.wall,t,path,forest:0,rock:0};
 }));
 // Central differences from the very same height nodes; no geometry or
 // collision changes, and no repeated terrain queries. Every adjacent
 // triangle shares a vertex paint value even across the restored fissure.
 if(!cave)for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const q=nodes[j][i],{t,path}=q,[x,y,z]=q.p;
  const i0=Math.max(0,i-1),i1=Math.min(n,i+1),j0=Math.max(0,j-1),j1=Math.min(m,j+1);
  const dx=(nodes[j][i1].p[1]-nodes[j][i0].p[1])/((i1-i0)*step),dz=(nodes[j1][i].p[1]-nodes[j0][i].p[1])/((j1-j0)*step);
  let protectedLand=zone==='earth'&&!restored?1-ease(.35,1.3,crackDist(x,z)):0;
  for(const p of pads){
   const d=Math.max(Math.abs(x-p.x)-p.w/2,Math.abs(z-p.z)-p.d/2);
   protectedLand=Math.max(protectedLand,1-ease(.35,1.45,d));
  }
  const moisture=.42+.22*(.5+.5*Math.sin(x*.38-z*.21));
  const cover=forestSurface({density:ease(.65,3.1,t.wall),road:path,protectedLand,moisture}).forest;
  const paint=naturalBedrock({x,z,y,dx,dz,road:t.path,shore:99,soil:q.m,forest:cover,protectedLand,moisture,color:q.c});
  q.c=paint.color;q.m=Math.max(q.m,paint.soil);q.forest=paint.forest;q.rock=paint.rock;
  // The open fault exposes the local reddish clay instead of grey
  // bedrock. The original fracture shape and restoration are untouched.
  // Suppress green ground paint on the lip's steep faces; the established
  // clay strata trim remains the visible banded material.
  if(zone==='earth'&&!restored){
   const dd=crackDist(x,z),cut=(1-ease(.22,.78,dd))*ease(.34,1.20,Math.hypot(dx,dz));
   if(cut>0){
    const band=.5+.5*Math.sin(x*.54+y*3.3+.32*Math.sin(x*.7));
    const clayRock=C(0x80523b).lerp(C(0xac7953),band*.68);
    q.c.lerp(clayRock,cut*.84);q.m=Math.max(q.m,cut);q.forest*=1-cut;
   }
  }
 }
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const [a,b,c,d]=[nodes[j][i],nodes[j][i+1],nodes[j+1][i+1],nodes[j+1][i]];
  for(const q of [[a,c,b],[a,d,c]]){
   let target=g,paint=mix;
   if(zone==='clay'&&q.some(t=>t.wall>1.35)){
    const key=wallKey(q.reduce((n,t)=>n+t.p[0]/3,0),q.reduce((n,t)=>n+t.p[2]/3,0));
    if(!wallData.has(key))wallData.set(key,{geom:meshData(),mix:[]});
    const w=wallData.get(key);target=w.geom;paint=w.mix;
   }
   for(const t of q){target.p.push(...t.p);target.c.push(t.c.r,t.c.g,t.c.b);paint.push(t.m);if(!cave){forest.push(t.forest);bedrock.push(t.rock);}}
  }
 }
 const geom=geometryFor(g);geom.setAttribute('soilPaint',new T.Float32BufferAttribute(mix,1));
 if(!cave){geom.setAttribute('forestCover',new T.Float32BufferAttribute(forest,1));geom.setAttribute('bedrockPaint',new T.Float32BufferAttribute(bedrock,1));}
 const o=new T.Mesh(geom,cave?caveGroundMaterial():groundFinishMaterial({forest:true,bedrock:true}));o.name=restored?'earth-healed-terrain':'earth-broken-terrain';
 const sections=new Map();
 for(const [key,{geom:source,mix:paint}] of wallData){
  const geo=geometryFor(source);geo.setAttribute('soilPaint',new T.Float32BufferAttribute(paint,1));
  const part=new T.Mesh(geo,cave?caveGroundMaterial():groundFinishMaterial());part.name='cave-solid-rock-'+key;o.add(part);sections.set(key,{objects:[part],opacity:1});
 }
 // Accurate face interpolation gives every visible foot and prop the same grade.
 const height=(x,z)=>{const i=Math.max(0,Math.min(n-1,Math.floor((x-origin[0])/step))),j=Math.max(0,Math.min(m-1,Math.floor((z-origin[1])/step))),u=clamp((x-origin[0]-i*step)/step),v=clamp((z-origin[1]-j*step)/step);
  const [a,b,c,d]=[nodes[j][i],nodes[j][i+1],nodes[j+1][i+1],nodes[j+1][i]].map(q=>q.p[1]);return u>=v?a*(1-u)+b*(u-v)+c*v:a*(1-v)+d*(v-u)+c*u;};
 return {o,height,sections};
}
function mountPots(scene,placements,soft){
 const profiles=[
 [[.14,0],[.25,.09],[.29,.23],[.23,.41],[.16,.48],[.17,.51],[.13,.51],[.105,.45],[.17,.39],[.23,.22],[.12,.05]],
 [[.08,0],[.17,.05],[.31,.18],[.34,.26],[.30,.28],[.28,.24],[.20,.13],[.09,.045]],
 [[.09,0],[.14,.04],[.16,.30],[.13,.34],[.10,.34],[.10,.07]]];
 for(let k=0;k<profiles.length;k++){
  const group=placements.filter(p=>p.kind===k);if(!group.length)continue;
  const g=new T.LatheGeometry(profiles[k].map(([x,y])=>new T.Vector2(x,y)),soft?12:20);
  const m=celMaterial({color:0xffffff,side:T.DoubleSide});
  const o=new T.InstancedMesh(g,m,group.length),p=new T.Object3D();
  group.forEach((a,i)=>{p.position.set(a.x,a.y,a.z);p.scale.setScalar(a.s);p.rotation.y=i*.81;p.updateMatrix();o.setMatrixAt(i,p.matrix);o.setColorAt(i,C([0xa35f3d,0xbc8558,0xd9b78a,0x96784f,0x8c9e83][(a.tint%5+5)%5]));});o.name='pottery-fired-clay-'+k;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;scene.add(o);
 }
}
function kilnShell(scene,h,g,solids,bank,index){
 // A row of individual earthen firing chambers crawls up the hillside.
 // Each has a rounded roof, inset arched firebox and supported stone plinth.
 const centers=kilnCenters(bank);
 for(const [i,{x:X,z:Z}] of centers.entries()){
  const Y=h(X,Z)+.035,R=.96,depth=1.62,body=meshData(),front=Z+depth*.5,back=Z-depth*.5;
  const arch=(a,r,z)=>[X+Math.cos(a)*r,Y+Math.sin(a)*r*1.12+.12,z];
  const sections=24,bands=10;
  const triClay=(a,b,c,ca,cb,cc)=>{body.p.push(...a,...b,...c);for(const color of [ca,cb,cc])body.c.push(color.r,color.g,color.b);};
  for(let j=0;j<sections;j++){
   const a=j*Math.PI/sections,b=(j+1)*Math.PI/sections;
   for(let q=0;q<bands;q++){
    const u=q/bands,v=(q+1)/bands;
    const radius=t=>R*(.94+.12*Math.sin(Math.PI*t))*(1-.12*Math.max(0,t-.5)*2);
    const zt=t=>front-depth*t;
    const A=arch(a,radius(u),zt(u)),B=arch(b,radius(u),zt(u)),D=arch(a,radius(v),zt(v)),E=arch(b,radius(v),zt(v));
    const ca=firedClayTint(a,u,i),cb=firedClayTint(b,u,i),cd=firedClayTint(a,v,i),ce=firedClayTint(b,v,i);
    triClay(A,B,E,ca,cb,ce);triClay(A,E,D,ca,ce,cd);
   }
   const mouth=.45,outer=R*.94,k=firedClayTint((a+b)/2,0,i).multiplyScalar(.95);
   // Solid terracotta face, a dark recessed opening and a brick ring.
   quad(body,arch(a,outer,front),arch(b,outer,front),arch(b,mouth+.16,front+.025),arch(a,mouth+.16,front+.025),k);
   quad(body,arch(a,mouth+.16,front+.025),arch(b,mouth+.16,front+.025),arch(b,mouth,front+.035),arch(a,mouth,front+.035),C(0x8f5137).multiplyScalar(.94+.09*hash(j,i)));
   quad(body,arch(a,mouth,front+.035),arch(b,mouth,front+.035),arch(b,mouth,front-.32),arch(a,mouth,front-.32),C(0x4b3227));
   face(body,[X,Y+.12,front-.35],arch(a,mouth,front-.35),arch(b,mouth,front-.35),C(0x35251e));
   face(body,[X,Y+.12,back],arch(a,R*.82,back),arch(b,R*.82,back),k.clone().multiplyScalar(.9));
  }
  box(body,X-.69,Y-.07,front-.01,.48,.20,.32,0xa36446);box(body,X+.69,Y-.07,front-.01,.48,.20,.32,0xa36446);
  box(body,X,Y-.085,front-.16,.94,.10,.40,0x5f4435);
  body.uv=[];for(let j=0;j<body.p.length;j+=3){const [x,y,z]=body.p.slice(j,j+3);body.uv.push(x*.63+z*.22,y*.72+z*.31);}
  add(scene,body,'climbing-kiln-chamber-'+index+'-'+i,firedClayMaterial());
  // Foundation bottom follows the lowest corner, eliminating floating plinths.
  const base=Math.min(...[-1,1].flatMap(s=>[-1,1].map(t=>h(X+s*.98,Z+t*.84))))-.08;
  box(g,X,base,Z,2.08,Math.max(.12,Y+.01-base),1.78,0x93816a);
  solids.push({x:X,z:Z,rx:1.05,rz:.94});
 }
 const end=centers.at(-1),x=end.x,z=end.z-1.12,Y=h(x,z);
 box(g,x,Y-.13,z,.56,2.42,.60,0x8a5542);
 for(let i=0;i<8;i++)box(g,x,Y+i*.29,z,.60,.055,.64,0x714839);
 box(g,x,Y+2.28,z,.72,.12,.76,0x6a4938);
 solids.push({x,z,rx:.40,rz:.39});
 return {x,y:Y+2.45,z};
}
function shed(scene,g,p,h,pots,solids){
 const y=h(p.x,p.z),f=p.z+p.d/2,b=p.z-p.d/2,l=p.x-p.w/2,r=p.x+p.w/2,e=y+p.h;
 for(const x of [l+.11,r-.11])for(const z of [b+.12,f-.12]){box(g,x,y,z,.13,p.h,.13,0x634630);}
 box(g,p.x,y,b+.04,p.w,p.h,.14,0x9f8058);
 for(let j=0;j<7;j++)box(g,p.x,y+.12+j*.19,b+.13,p.w-.16,.08,.14,0x70563b);
 appendWorkshopRoof(g,{...p,y});
 box(g,p.x,y+.37,b+.64,p.w-.40,.10,.56,0x845c3f);box(g,p.x,y+.98,b+.64,p.w-.40,.10,.56,0x845c3f);
 for(let j=0;j<7;j++)for(let level=0;level<2;level++)pots.push({x:l+.37+j*(p.w-.74)/6,y:y+.48+level*.61,z:b+.61,s:.74+hash(j,level)*.30,kind:(j+level)%3,tint:j+level});
 // Back wall and shelves are separate long rectangular fixtures. A single
 // broad oval left both ends of the visible rear wall permeable. Use
 // short overlapping footprints to cover their real span, not the open bay.
 for(const [width,z,rz] of [[p.w,b+.04,.07],[p.w-.40,b+.64,.28]]){
  const n=Math.ceil(width/.30),w=width/n;
  for(let i=0;i<n;i++)solids.push({x:p.x-width/2+w*(i+.5),z,rx:w*.58,rz});
 }
 for(const x of [l+.11,r-.11])for(const z of [b+.12,f-.12])solids.push({x,z,rx:.10,rz:.10});
}
export function buildEarthScene(scene,zone,soft=false,ink=true){
 let restored=false;const broken=meshGround(zone,soft,false),healed=zone==='earth'?meshGround(zone,soft,true):broken;
 scene.add(broken.o);if(healed!==broken){healed.o.visible=false;scene.add(healed.o);}
 const height=(x,z)=>(restored?healed:broken).height(x,z),g=meshData(),solids=[],pots=[],trees=[],rocks=[],people=[];
 const cave=zone==='clay',village=zone==='earth',caches=[],buildings=[],buildingAttachments=new Map();
 scene.background=C(cave?0x1b252a:0xd7e0ca);scene.fog=new T.FogExp2(cave?0x29343b:0xc9d9d8,cave?.039:.015);
 if(!cave)mountDaylightSky(scene,soft);
 scene.add(new T.HemisphereLight(cave?0xb3c8d0:0xfff1d0,cave?0x4b372c:0x657551,cave?.82:1.22));
 const sun=new T.DirectionalLight(cave?0xdbe2de:0xffe6b5,cave?.34:1.42);sun.position.set(-17,28,21);scene.add(sun);
 let boundaryBroken=null,boundaryHealed=null,signUpdate=null,chimneys=[],clayBell=null,bellAt=-Infinity,guardian=null,bond=null,clayBefore=null,clayAfter=null,rumble=null,fissureTrim=null,caveDetails=null,caveTorches=null,caveSanctuary=null,guardianEffects=null,guardianLit=false,guardianShadow=null,guardianSolid=false,storyConversation=false,storyBellFocus=false;
 if(village){
  // Exposed jagged rock strata and branching cracks share the sampled broken
  // floor. They disappear together with the actual depressed ground.
  const trim=meshData(),brokenHeight=broken.height;
  const pt=(x,z)=>[x,brokenHeight(x,z)+.028,z];
  for(let i=0;i<100;i++){
   const x=-18+i*.36,xx=x+.36;
   for(const sign of [-1,1]){
    const rz=(x,k)=>crackCenter(x)+sign*(crackHalf(x)+k);
    for(const [a,b,col] of [[-.54,-.21,0x643826],[-.21,.02,0x99573c],[.02,.22,0x86503a],[.22,.34,0x654235]]){
     const k=C(col).multiplyScalar(.87+.20*hash(i,sign+5));
     quad(trim,pt(x,rz(x,a)),pt(xx,rz(xx,a)),pt(xx,rz(xx,b)),pt(x,rz(x,b)),k);
    }
    if(i%7===2){
     const z=rz(x,.31),m=z+sign*(.47+hash(i,90)*.49),e=m+sign*(.15+hash(i,91)*.52);
     const dx=(hash(i,92)-.5)*.85,k=C(0x654335);
     quad(trim,pt(x-.055,z),pt(x+.055,z),pt(x+dx+.037,m),pt(x+dx-.037,m),k);
     face(trim,pt(x+dx-.037,m),pt(x+dx+.037,m),pt(x+dx+.25,e),k);
    }
   }
  }
  // Preserve every fracture vertex and its layered clay tint. Share the
  // weathered-rock albedo projection so the exposed trim is not flat bands.
  trim.uv=[];for(let i=0;i<trim.p.length;i+=3){const [x,y,z]=trim.p.slice(i,i+3);trim.uv.push(x*.47+z*.09,y*.64+z*.16);}
  fissureTrim=add(scene,trim,'exposed-fissure-rock-and-branching-cracks',rockPaintMaterial());
  boundaryBroken=mountLocalFence(scene,'earth-local-boundary-fence-broken',earthLocalFenceSegments(false),broken.height,soft);
  boundaryHealed=mountLocalFence(scene,'earth-local-boundary-fence',earthLocalFenceSegments(true),healed.height,soft);boundaryHealed.visible=false;
  const entrance=meshData(),ex=EARTH_ENTRY.x,ez=EARTH_ENTRY.z;
  for(const side of [-1,1]){
   const x=ex+side*1.59,y=height(x,ez);
   box(entrance,x,y-.06,ez,.20,1.16,.22,0x806747);
   box(entrance,x,y-.035,ez,.28,.29,.28,0x898570);
  }
  add(scene,entrance,'earth-local-front-gate');
  // Repaired rear lane leads to a real field exit. The gate and
  // roadside wing rails describe its boundary without adding a mountain wall.
  const rear=meshData(),gx=EARTH_EXIT.x,gz=EARTH_EXIT.z,gy=height(gx,gz);
  for(const sign of [-1,1]){
   const x=gx+sign*1.63,y=height(x,gz);
   box(rear,x,y,gz,.20,2.04,.23,0x806747);
   box(rear,x,y-.035,gz,.30,.32,.32,0x898570);
   solids.push({x,z:gz,rx:.14,rz:.16});
   for(let i=0;i<8;i++){
    const px=gx+sign*(1.82+i*.40),py=height(px,gz);
    box(rear,px,py,gz,.105,.78,.11,0x8c7352);
    box(rear,px,py+.32,gz,.43,.08,.09,0x786647);
    solids.push({x:px,z:gz,rx:.23,rz:.10});
   }
  }
  box(rear,gx,gy+1.80,gz,3.55,.18,.19,0x806747);
  box(rear,gx,gy+2.02,gz,3.72,.17,.34,0x685a4d);
  add(scene,rear,'earth-rear-through-gate');
  const signUpdates=[];
  for(const p of EARTH_HOUSES){const y=height(p.x,p.z),house=meshData();lakeCarpentry(house,{...p,y,detailed:true,exterior:true});
   const structure=add(scene,house,'earth-building-'+p.id);buildings.push(structure);
   const signs=new T.Group();scene.add(signs);signUpdates.push(placeShopSigns(signs,[settlementShopFrontage(p,y,p.id)]));buildingAttachments.set(structure,signs);
   solids.push({x:p.x,z:p.z-.17,rx:p.w*.59,rz:p.d*.44});
   // Grounded threshold and steps, open approach from the lane.
   box(g,p.door.x,y-.055,p.door.front+.21,.98,.065,.37,0xa79b80);
   for(const side of [-1,1])solids.push({x:p.door.x+side*.55,z:p.door.front-.10,rx:.13,rz:.31});
  }
  signUpdate=()=>signUpdates.forEach(update=>update());
  for(const [i,p] of WORKSHOPS.entries()){const house=meshData();shed(scene,house,p,height,pots,solids);buildings.push(add(scene,house,'earth-workshop-'+i));}
  KILNS.forEach((bank,b)=>{chimneys.push(kilnShell(scene,height,g,solids,bank,b));for(let i=0;i<bank.count;i++){const o=scene.getObjectByName('climbing-kiln-chamber-'+b+'-'+i);if(o)buildings.push(o);}});
  // Drying tables, clay tubs and rows of distinct jars, away from paths.
  for(const [x,z] of [[3.1,-2.6],[6.5,-2.6],[-5.5,-13.2],[5.2,-7.9],[7.0,-5.4],[11.1,-4.65]]){
   const y=height(x,z);box(g,x,y+.33,z,1.58,.095,.58,0x88603c);
   for(const a of [-.65,.65])for(const b of [-.23,.23])box(g,x+a,y,z+b,.108,.40,.11,0x5d412e);
   for(let j=0;j<5;j++){if(x===3.1&&j===0)continue;pots.push({x:x-.63+j*.31,y:y+.435,z,s:.59+hash(j,z)*.34,kind:j%3,tint:j+Math.round(x)});}
   if(x===3.1){clayBell=createClayBell();clayBell.position.set(EARTH_DISPLAY_BELL.x,y+.435+.34,EARTH_DISPLAY_BELL.z);scene.add(clayBell);}
   solids.push({x,z,rx:.80,rz:.32});
  }
  for(let j=0;j<15;j++){
   const x=3.4+hash(j,1)*3.0,z=-.15-hash(j,3)*.90,y=height(x,z);
   pots.push({x,y,z,kind:j%3,s:.77+hash(j,5)*.64,tint:j});
   solids.push({x,z,rx:.23,rz:.23});
  }
  // The mine is on the world map, not inside the village. The former
  // portal is a clay delivery yard with tools and stacked storage jars.
  const {x,z}=CLAY_GATE,Y=height(x,z);
  for(let i=0;i<8;i++){
   const px=x-1.3+(i%4)*.75,pz=z-1.1-Math.floor(i/4)*.77;
   pots.push({x:px,z:pz,y:height(px,pz),kind:i%3,s:1.1,tint:i});
   solids.push({x:px,z:pz,rx:.28,rz:.29});
  }
  box(g,x+1.7,height(x+1.7,z),z,.95,.38,.7,0x8f6844);
  solids.push({x:x+1.7,z,rx:.49,rz:.36});
  // Occupants use the established base meshes. Pose is neutral; they look toward the player.
  if(typeof document!=='undefined')for(const p of EARTH_RESIDENTS)loadLakeResidentModel(p).then(({geometry,texture})=>{
   const model=celActor(geometry,3,p.wardrobe?false:soft,null,texture);if(p.wardrobe)fitWardrobe(model,geometry,p.wardrobe);model.position.set(p.x,height(p.x,p.z),p.z);model.rotation.y=p.yaw;model.name='earth-resident-'+p.id;const shadow=makeContactShadow(.30,.20,soft);placeContactShadow(shadow,p.x,p.z,model.position.y,height);scene.add(model,shadow);people.push({model,p,shadow});registerNpcFacing(scene,p.id,model,p.yaw,{enabled:()=>!storyConversation});
  }).catch(e=>console.warn('earth resident',e));
  for(const p of EARTH_RESIDENTS)solids.push({x:p.x,z:p.z,rx:.23,rz:.23,npcId:p.id});
 }else if(cave){
  // Shared world coordinates control the solid cave, props, lights and
  // passable routes. Natural rock slopes replace the former floating boulders.
  const addWall=(key,o)=>{if(!broken.sections.has(key))broken.sections.set(key,{objects:[],opacity:1});broken.sections.get(key).objects.push(o);};
  caveDetails=mountClayDetails(scene,{height,solids,soft,addWall});
  caveTorches=mountClayTorches(scene,{height,solids,soft});
  // A natural mineral cluster near the western spring path is a sightline
  // clue, not a floating UI marker or an interactable.
  const crystalX=7.48,crystalZ=8.58,crystalY=height(crystalX,crystalZ);
  const mineral=new T.Group();mineral.name='spring-mineral-flowers';
  const crystalMaterial=new T.MeshStandardMaterial({color:0xc8a86b,roughness:.55,emissive:0x68431c,emissiveIntensity:.24,flatShading:true});
  for(const [dx,dz,h,r,turn] of [[0,0,.24,.12,.2],[-.10,.08,.17,.09,-.34],[.09,.075,.19,.085,.47]]){
   const crystal=new T.Mesh(new T.ConeGeometry(r,h,5),crystalMaterial);crystal.rotation.z=turn;crystal.position.set(dx,h*.45,dz);mineral.add(crystal);
  }
  mineral.position.set(crystalX,crystalY,crystalZ);scene.add(mineral);solids.push({x:crystalX,z:crystalZ,rx:.18,rz:.18});
  caveSanctuary=mountClaySanctuary(scene,{height,solids,soft});
  // Optional side galleries contain actual supply chests, reusable on future cave maps.
  for(const c of CLAY_CACHES){
   const y=height(c.x,c.z),base=meshData(),lid=meshData(),width=.80,depth=.54;
   box(base,0,0,0,width,.36,depth,0x9b7046);
   for(const sign of [-1,1])box(base,sign*.32,-.005,0,.08,.37,depth+.018,0x62452f);
   box(base,0,.14,depth*.51,.105,.099,.055,0xbda56b);
   box(lid,0,0,depth*.50,width+.04,.13,depth+.035,0x866039);
   for(const sign of [-1,1])box(lid,sign*.32,.105,depth*.50,.08,.035,depth+.055,0x664c37);
   const group=new T.Group(),o=add(group,base,'clay-cache-base-'+c.id),top=add(group,lid,'clay-cache-lid-'+c.id);
   top.position.set(0,.36,-depth*.5);group.position.set(c.x,y,c.z);group.name=c.id;scene.add(group);
   caches.push({id:c.id,top});solids.push({x:c.x,z:c.z,rx:.42,rz:.31});

  }
  // Exposed clay seam and excavation tools. Before the bond the vein is
  // hard grey-brown stone; afterwards visible soft terracotta returns.
  const hard=meshData(),softClay=meshData(),S=CLAY_SITE,X=S.x-1.0,Z=S.z,Y=height(X,Z);
  for(let i=0;i<18;i++){const x=X+(hash(i,50)-.5)*.87,z=Z+(hash(i,51)-.5)*1.8,y=height(x,z),w=.27+hash(i,52)*.41,h=.20+hash(i,53)*.40;
   box(hard,x,y,z,w,h,w*.76,[0x66594e,0x817065,0x716157][i%3]);
   box(softClay,x,y-.02,z,w*.94,h*.45,w*.84,[0xa56849,0xb77e55,0x946145][i%3]);
  }
  clayBefore=add(scene,hard,'clay-seam-hardened');clayAfter=add(scene,softClay,'clay-seam-restored');clayAfter.visible=false;
  solids.push({x:X,z:Z,rx:.58,rz:1.02});
  mountClayMiningEquipment(scene,{height,solids});
  pots.push({x:X+.15,y:Y,z:Z-1.04,kind:1,s:1.2,tint:1});
  // Temporarily idle clay buckets and stacked terracotta at the edges of the chamber.
  for(let i=0;i<5;i++){const x=-14.5+.32*i,z=12.9;pots.push({x,z,y:height(x,z),s:.92,kind:0,tint:1});solids.push({x,z,rx:.24,rz:.24});}
  // Active mining chamber: baskets and timber bench left during the interruption, clear passage.
  const ox=-15.55,oz=11.25,oy=height(ox,oz);box(g,ox,oy,oz,.9,.15,.5,0x755338);box(g,ox-.3,oy-.01,oz,.11,.48,.14,0x654b36);box(g,ox+.3,oy-.01,oz,.11,.48,.14,0x654b36);box(g,ox,oy+.43,oz,.95,.13,.55,0x8b6a4b);solids.push({x:ox,z:oz,rx:.46,rz:.29});
  const x=CLAY_TRACE.x,z=CLAY_TRACE.z-.35,y=height(x,z);box(g,x,y-.04,z,.67,.86,.25,0xa78969);
  // The familiar petal mark is carved as two small raised petal shapes.
  for(const s of [-1,1]){const k=C(0xe1bda0);face(g,[x+s*.03,y+.35,z+.135],[x+s*.18,y+.61,z+.136],[x+s*.13,y+.37,z+.136],k);}
  solids.push({x,z,rx:.35,rz:.16});
  guardian=createEarthGuardian({scale:.92,soft});guardian.root.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z),GUARDIAN_AT.z);scene.add(guardian.root);guardian.root.visible=false;
  guardianShadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x32251e,transparent:true,opacity:.27,depthWrite:false}));
  guardianShadow.rotation.x=-Math.PI/2;guardianShadow.scale.set(1.48,.66,1);guardianShadow.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z)+.035,GUARDIAN_AT.z+.1);guardianShadow.visible=false;scene.add(guardianShadow);
  guardianEffects=mountGuardianEmergence(scene,GUARDIAN_AT,height);
  bond=mountFlowerBond(scene,height(GUARDIAN_AT.x,GUARDIAN_AT.z),GUARDIAN_AT);
  clayBell=createClayBell();clayBell.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z+1.36)+.34,GUARDIAN_AT.z+1.36);clayBell.visible=false;scene.add(clayBell);
  const rings=Array.from({length:2},(_,i)=>{const o=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:i?0xb9986c:0xe2bd80,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));o.rotation.x=-Math.PI/2;scene.add(o);return o;});
  rumble=(age,hero,reduce)=>{
   rings.forEach((o,i)=>{const u=(age-i*.12)/.70,vis=u>=0&&u<=1&&!!hero;o.visible=vis;if(!vis)return;
    o.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z)+.035+i*.013,GUARDIAN_AT.z);
    o.scale.setScalar(.48+u*7.3);o.material.opacity=(reduce?.24:.54)*Math.sin(Math.PI*u);
   });
  };
 }
 if(village){
  // Irregular worn stepping stones along the main lane: each vertex follows
  // the same triangle floor, so the stones cannot float over the grade.
  const paving=meshData();
  for(let i=0;i<86;i++){
   const z=13.3-i*.32+(hash(i,35)-.5)*.23,x=z<-6?1+(-6-z)*.27:Math.sin(z*.24)*.37;
   const X=x+(i%2?-1:1)*(.39+hash(i,32)*.55),t=earthTerrain(zone,X,z,true);
   if(t.path>1.3||crackDist(X,z)<1.0)continue;
   const r=.18+hash(i,33)*.24,c=C([0x9b8b70,0xa39275,0xa3967d,0xa89a7c][i%4]).multiplyScalar(.93+hash(i,34)*.12);
   const point=(j)=>{const a=j*Math.PI/3+r,xx=X+Math.cos(a)*r*(.84+hash(j,i)*.22),zz=z+Math.sin(a)*r*.75;return [xx,height(xx,zz)+.014,zz];};
   for(let j=0;j<6;j++)face(paving,[X,height(X,z)+.017,z],point(j),point((j+1)%6),c);
  }
  add(scene,paving,'worn-village-stepping-stones',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  addRegionalUnderstory(scene,[[-3.9,10.3,3.0,2.1,30,'flower'],[7.9,2.0,2.8,3.1,35,'fern'],[-9.3,-6.4,3.2,3.0,35,'fern'],[-2.6,-13.0,3.1,2.1,28,'flower'],[5.2,-13.1,2.6,1.5,22,'fern'],[-11.8,-3.0,3.5,2.3,18,'fern'],[-11.3,-11.0,2.9,2.5,18,'reed']],(x,z)=>{
   const t=earthTerrain(zone,x,z,true);
   if(t.path<1.75||crackDist(x,z)<1.7||solids.some(q=>Math.hypot(x-q.x,z-q.z)<Math.max(q.rx,q.rz)+.30))return null;
   return height(x,z);
  },soft,84);
 }
 if(g.p.length)add(scene,g,'earth-architecture-and-objects');
 mountPots(scene,pots,soft);
 if(!cave){
  const b=earthBounds(zone);
  mountNaturalRidges(scene,'earth',soft);
  for(let i=0;i<(soft?110:175);i++){
   const x=b.w-7+hash(i,14)*(b.e-b.w+14),z=b.n-6+hash(i,9)*(b.s-b.n+12),t=earthTerrain(zone,x,z,true);
   if(t.path<2.55||village&&crackDist(x,z)<1.65||solids.some(p=>Math.hypot(x-p.x,z-p.z)<Math.max(p.rx,p.rz)+1.1)||village&&EARTH_HOUSES.some(p=>Math.abs(x-p.door.x)<1.1&&z>p.door.z&&z<p.door.z+6.3)||village&&Math.hypot(x-CLAY_GATE.x,z-CLAY_GATE.z)<4.1)continue;
   if(village&&Math.abs(x)<6.3&&z> -10&&z<10)continue;
   if(village&&WORKSHOPS.some(p=>Math.hypot(x-p.x,z-p.z)<3.0))continue;
   if(trees.some(p=>Math.hypot(x-p.x,z-p.z)<1.9))continue;
   const s=1.9+2.4*hash(i,6),kind=['cedar','pine','maple','cedar','amber'][i%5];
   if(village&&fenceBlocks(earthLocalFenceSegments(true),x,z,s*.10+.10))continue;
   trees.push({kind,x,z,y:height(x,z)-.055,sx:s*.85,sy:s,sz:s*.91,angle:hash(i,10)*6.28,tone:.91});if(earthWalkable(zone,x,z,.18,true))solids.push({x,z,rx:s*.10,rz:s*.10,natural:true});
  }
  const group=(scene.userData.sawaneRegional?regionalWoodland(trees,scene.userData.regionalTreeAtlas,'earth-woodland',{height,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:scene.userData.regionalTreeVolume?((x,z)=>earthTerrain(zone,x,z,true).path):undefined}):null)??placeLibrary(inkTreeLibrary(soft,true),trees,soft,'earth-woodland');
  group.userData.natureCanopies=trees;scene.add(group);
  if(scene.userData.sawaneRegional)mountDenseForest(scene,{bounds:[b.w-7,b.e+7,b.n-6,b.s+6],spacing:1.7,limit:WOODLAND_LIMITS.earth,seed:71,existing:trees,height,eligible:(x,z)=>{
   const t=earthTerrain(zone,x,z,true);return (!village||!fenceBlocks(earthLocalFenceSegments(true),x,z,.60))&&t.wall>2.6&&t.path>3.2&&!earthWalkable(zone,x,z,.18,true)&&(!village||crackDist(x,z)>2.4)&&Math.hypot(x-CLAY_GATE.x,z-CLAY_GATE.z)>4.6&&solids.every(p=>Math.hypot(x-p.x,z-p.z)>Math.max(p.rx,p.rz)+2);
  }},'earth-dense-forest');
  for(let i=0;i<80;i++){const x=b.w+hash(i,22)*(b.e-b.w),z=b.n+hash(i,23)*(b.s-b.n),t=earthTerrain(zone,x,z,true);if(t.path<1.68||village&&crackDist(x,z)<1.8||solids.some(p=>Math.hypot(x-p.x,z-p.z)<Math.max(p.rx,p.rz)+.55))continue;
   const s=.22+hash(i,25)**2*.85;if(village&&fenceBlocks(earthLocalFenceSegments(true),x,z,s*.75+.08))continue;rocks.push({kind:i%2?'moss':'bank',x,z,y:height(x,z)-.10,sx:s,sy:s*.82,sz:s*.7,angle:hash(i,26)*6.28,tone:.90});if(s>.60)solids.push({x,z,rx:s*.64,rz:s*.5,natural:true});}
 }
 if(rocks.length){
  if(cave){
   const groundRocks=[],groups=new Map();
   for(const r of rocks){
    if(earthTerrain(zone,r.x,r.z).wall<2.0){groundRocks.push(r);continue;}
    const key=wallKey(r.x,r.z);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);
   }
   if(groundRocks.length)scene.add(placeLibrary(inkRockLibrary(),groundRocks,soft,'cave-floor-rocks'));
   for(const [key,items] of groups){
    const group=placeLibrary(inkRockLibrary(),items,soft,'cave-wall-rocks-'+key),objects=[];
    group.traverse(o=>{if(o.isMesh){const original=o.material;o.material=original.clone();o.material.onBeforeCompile=original.onBeforeCompile;o.material.customProgramCacheKey=original.customProgramCacheKey;objects.push(o);}});
    if(!broken.sections.has(key))broken.sections.set(key,{objects:[],opacity:1});
    broken.sections.get(key).objects.push(...objects);scene.add(group);
   }
  }else scene.add(placeLibrary(inkRockLibrary(),rocks,soft,'earth-clay-rocks'));
 }
 let smoke=[];
 if(chimneys.length){const geometry=new T.SphereGeometry(.17,6,5);chimneys.forEach(chimney=>{for(let i=0;i<6;i++){const m=new T.MeshBasicMaterial({color:0xaaa699,transparent:true,opacity:0,depthWrite:false});const o=new T.Mesh(geometry,m);scene.add(o);smoke.push({o,chimney,i});}});}
 const basicObstacles=buildObstacleIndex(solids),bossObstacle=buildObstacleIndex([{x:GUARDIAN_AT.x,z:GUARDIAN_AT.z,rx:1.60,rz:.80}]);
 const obstacles={size:basicObstacles.size+(cave?1:0),blocks(...args){return basicObstacles.blocks(...args)||(cave&&guardianSolid&&bossObstacle.blocks(...args));}},buildingClearance=createForegroundClearance(buildings,{soft,attachments:buildingAttachments});
 if(cave)for(const s of broken.sections.values())s.passes=s.objects.map(obj=>createObjectFade(obj,{soft,depthName:'cave-fade-depth',colorName:'cave-fade-color'}));
 let lastCut=-1;
 function updateCaveOcclusion(t,cam,targets){
  if(!cave||!cam||!targets.length||t-lastCut<.045&&t>=lastCut)return;lastCut=t;
  const obscured=new Set(),eye=cam.position;
  for(const target of targets){
   if(!target)continue;
   const ground=height(target.x,target.z);
   for(const ty of [ground+.18,ground+.75,ground+1.45])for(let i=1;i<=32;i++){
    const r=i/33,x=target.x+(eye.x-target.x)*r,z=target.z+(eye.z-target.z)*r,y=ty+(eye.y-ty)*r;
    if(height(x,z)<y-.18)continue;
    for(const dx of [-.92,0,.92])for(const dz of [-.92,0,.92])obscured.add(wallKey(x+dx,z+dz));
   }
  }
  for(const [key,s] of broken.sections){
   const next=foregroundOpacity(s.opacity,obscured.has(key));
   if(next===s.opacity)continue;s.opacity=next;for(const apply of s.passes)apply(next);
  }
 }
 if(village&&!soft){
  const contacts=[...EARTH_HOUSES.map(buildingContact),...WORKSHOPS.map(buildingContact),...KILNS.flatMap(bank=>kilnCenters(bank).map(p=>buildingContact({...p,w:1.92,d:1.62}))),...rocks.filter(p=>p.sx>=.32).map(rockContact)];
  const shade=contactShadeIndex(contacts);applyContactShade(broken.o.geometry,shade);if(healed!==broken)applyContactShade(healed.o.geometry,shade);
 }
 return {height,obstacles,spawnObstacles:buildObstacleIndex([...rocks.map(r=>({x:r.x,z:r.z,rx:r.sx*.70,rz:r.sz*.70,angle:r.angle})),...trees.filter(t=>!t.kind?.endsWith('-far')).map(t=>({x:t.x,z:t.z,rx:t.sy*.105,rz:t.sy*.105}))]),encounterTrees:trees,castPositions:[],updateCaveOcclusion,setStoryConversation(active,tag){
   storyConversation=active;storyBellFocus=active&&['clay-discovery','clay-bell-look','clay-bell'].includes(tag);
   if(active){const a=people.find(a=>a.p.id==='potter'),b=people.find(a=>a.p.id==='earth-traveller');if(a&&b){a.model.rotation.y=Math.atan2(b.p.x-a.p.x,b.p.z-a.p.z);b.model.rotation.y=Math.atan2(a.p.x-b.p.x,a.p.z-b.p.z);}}
  },ringClayBell(){bellAt=performance.now()/1000;if(clayBell)clayBell.visible=true;},setHandled(ids){for(const c of caches)c.top.rotation.x=ids.includes(c.id)?-1.25:0;},setResolved(value){restored=Boolean(value);if(boundaryBroken){boundaryBroken.visible=!restored;boundaryHealed.visible=restored;}if(guardian){guardianSolid=restored;guardian.root.visible=restored;guardian.root.position.y=height(GUARDIAN_AT.x,GUARDIAN_AT.z);}if(fissureTrim)fissureTrim.visible=!restored;if(clayBefore){clayBefore.visible=!restored;clayAfter.visible=restored;}if(healed!==broken){broken.o.visible=!restored;healed.o.visible=restored;}},
  update(t,_opened,cam,hero){
   if(typeof signUpdate==='function')signUpdate();
   caveDetails?.(t,cam);caveTorches?.(t,guardianLit?{x:GUARDIAN_AT.x,z:GUARDIAN_AT.z+2}:hero);caveSanctuary?.(t);
   if(village){const targets=scene.userData.foregroundTargets??(hero?[hero]:[]),clock=scene.userData.foregroundClock??t;buildingClearance(clock,cam,targets,height);(restored?boundaryHealed:boundaryBroken).userData.updateFence(clock,cam,targets,height);}
   for(const {model,p,shadow} of people){
    placeContactShadow(shadow,p.x,p.z,model.position.y,height);
    if(storyConversation&&(p.id==='potter'||p.id==='earth-traveller')){
     const other=storyBellFocus?EARTH_DISPLAY_BELL:EARTH_RESIDENTS.find(q=>q.id===(p.id==='potter'?'earth-traveller':'potter'));model.rotation.y=Math.atan2(other.x-p.x,other.z-p.z);
    }else if(!scene.userData.npcFacingManaged&&!storyConversation&&hero&&Math.hypot(hero.x-p.x,hero.z-p.z)<1.8)model.rotation.y=Math.atan2(hero.x-p.x,hero.z-p.z);
   }
   clayBell?.userData.ring(performance.now()/1000-bellAt);
   smoke.forEach(({o:m,chimney,i})=>{const u=(t*.26+i/6)%1;m.visible=restored;m.position.set(chimney.x+u*.7,chimney.y+u*2.5,chimney.z+u*.22);m.scale.setScalar(.75+u*2.1);m.material.opacity=restored?.22*Math.sin(Math.PI*u):0;});
  },updateGuardian(t,hero,battle,bondAge,reduced,rumbleAge=-Infinity,emergeAge=-Infinity,awakened=false){if(guardian){
   const active=emergeAge>=0,pose=emergencePose(emergeAge),visible=restored||awakened||active&&pose.rise>.015;
   guardianSolid=restored||awakened||active&&pose.rise>.45||battle;
   guardian.update({time:t,reveal:!battle&&visible?1:0});guardian.root.position.y=height(GUARDIAN_AT.x,GUARDIAN_AT.z)+(active?pose.depth:0);
   if(guardianShadow){guardianShadow.visible=visible||battle;guardianShadow.material.opacity=active?.27*pose.rise:.27;}guardianLit=(visible||battle)&&!restored;guardianEffects?.(emergeAge,reduced);bond.update(bondAge,hero,reduced);rumble?.(rumbleAge,hero,reduced);
  }}};
}
