import {riparianScatter,riparianClear,mountRiparian} from './riparian-nature.mjs?v=riparian1';
import {mountTrailMarker,walkingFootprintShade,applyWalkingFootprintShade} from './walkability-visual-cues.mjs?v=walkRead1';
import {playerObstaclePolicy} from './player-walk.mjs?v=walkAssist1';
import {cameraBuildingVolume} from './exploration-camera-clearance.mjs?v=boatCameraClear1';
import {SAWANE_PRIMARY,SAWANE_PARTITION,SAWANE_PORCH} from './sawane-house-layout.mjs?v=sawaneEngawa1';
import {registerNpcFacing} from './npc-conversation.mjs?v=npcShared1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=fieldAudit1';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {mountNaturalRidges} from './natural-ridges.mjs?v=fieldAudit1';
import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS,ease,forestSurface} from './natural-forest.mjs?v=fieldAudit1';
import {fixedPose} from './fixed-view.mjs?v=walkAssist1';
import {VALLEY_RETURN} from './northeast-field.mjs?v=fieldAudit1';
import {VALLEY_MIRROR_RETURN} from './mirror-journey.mjs?v=fieldAudit1';
import {spawn} from './world.mjs?v=walkAssist1';
import {createSawaneWater,paintRegionalDepth,mountSubmergedStones} from './sawane-water-surface.mjs?v=fieldAudit1';
import {addSawanePaddyLife} from './sawane-paddy-life.mjs?v=walkAssist1';
import {mountSawaneTerraces} from './sawane-terrace-irrigation.mjs?v=satoyama1';
import {gardenTreePosition,sawaneFarmScene} from './sawane-crops.mjs?v=walkAssist1';
import {createValleyFinish,createFringeFinish,paintPatch,groundFinishMaterial} from './sawane-ground-finish.mjs?v=fieldAudit1';
import {coherentMeadow,valleyStyleBudget} from './sawane-valley-style.mjs?v=walkAssist1';
import {embedDryStone,offPathGrovePlants} from './sawane-harmony.mjs?v=walkAssist1';
import {streamsideComposition,sawaneYardWeight,composedRootShade,groveBudget} from './sawane-composed.mjs?v=walkAssist1';
import {VALLEY_EXIT} from './valley-trail.mjs?v=valley20';
import {buildTeaProps} from './valley-tea-props.mjs?v=oldRoadHint1';
import {TEA,TRAIL_STONE} from './valley-tea.mjs?v=oldRoadHint1';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {SLUICE,onSluiceDeck,deckWest,deckEast,gateFarmer} from './sluice.mjs?v=valley17';
import * as T from './assets/three.mjs';
import {canWalk,base,pathDistance,streamX,streamWidth,house,shrine,inside,route,bands,paddyLip} from './world.mjs?v=walkAssist1';
import {waterFinish,addMeadowPockets} from './nature-polish.mjs?v=waterSky1';
import {addUnderstory,addForestDepth} from './nature-craft.mjs?v=rockPaint1';
import {foundations,seatedTerrain as terrain,meshGroundHeight,terrainGrid,surfaceHeight} from './foundation.mjs?v=walkAssist1';
import {fringe,FRINGE_SIZE,FRINGE_EDGES} from './fringe.mjs?v=walkAssist1';
import {buildInkWoodland,inkArchitecture,woodlandNearHouse} from './ink-world.mjs?v=fieldAudit1';
import {fitBankPlants} from './sawane-painted.mjs?v=rockPaint1';
import {addSawanePlant} from './sawane-plant-shapes.mjs?v=sawane1';
import {inkRockLibrary,paletteMesh,placeLibrary,appendWeatheredStone,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {rockPaintMaterial} from './rock-paint.mjs?v=rockPaint1';
import {buildInkBrook,BROOK_ROCKS,surfacePoint} from './brook-ink.mjs?v=walkAssist1';
import {buildValleyLife,SUN} from './valley-life.mjs?v=walkAssist1';
import {buildWaterwork} from './valley-work.mjs?v=sawaneEngawa1';
import {createElderRoutine,stepElderRoutine,elderRoutineEnabled} from './valley-elder-routine.mjs?v=sawaneLife1';
import {createElderLifeMotion,planElderWalk,sampleElderWalk,sampleElderInspect,sampleElderSettle,sampleElderGround,ELDER_SETTLE_SECONDS} from './valley-elder-life-motion.mjs?v=sawaneLife1';
import {mountSawaneHarvest,SAWANE_BASKET} from './sawane-harvest.mjs?v=sawaneLife1';
import {elderGaze} from './elders.mjs?v=rockPaint1';
import {cast,toonCast,placeValleyElder} from './valley-cast.mjs?v=contactGrade1';
import {buildFarmhouse,buildMirrorShrine} from './architecture.mjs?v=localFences1';
import {celMaterial,inkTexture} from './toon.mjs';
import {surface,tone} from './materials.mjs?v=naturalForest1';
let seed=818, rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pts=()=>({p:[],c:[]});
const C=s=>new T.Color(s);
function tri(b,a,c,d,color){if(typeof color==="number")color=C(color);b.p.push(...a,...c,...d);for(let i=0;i<3;i++)b.c.push(color.r,color.g,color.b);}
const quad=(b,a,c,d,e,col)=>{tri(b,a,c,d,col);tri(b,a,d,e,col);};
function mesh(b,mat){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));if(b.mix)g.setAttribute('soilPaint',new T.Float32BufferAttribute(b.mix,1));if(b.forest)g.setAttribute('forestCover',new T.Float32BufferAttribute(b.forest,1));g.computeVertexNormals();return new T.Mesh(g,mat);}
const flat=celMaterial({vertexColors:true,side:T.DoubleSide});
const basic=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const basePalette={path:0xc4a578,bank:0x857350,paddy:0x78674b,stream:0x4b7069,berm:0x7b8651,garden:0x846049,grass:0x839655,hillside:0x667e57};
function shadow(s,x,z,sx,sz,cell,soft){
 const m=makeContactShadow(sx,sz,soft);const h=(x,z)=>surfaceHeight(x,z,cell);placeContactShadow(m,x,z,h(x,z),h);s.add(m);return m;
}
const loader=new T.TextureLoader();
function texture(file){const t=loader.load('./assets/'+file);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function billboard(tex,s,x,y,z,w,h){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),inkTexture({map:tex,alphaTest:.53,side:T.DoubleSide}));
 m.position.set(x,y+h/2,z);s.add(m);return m;
}
function rock(s,x,y,z,a,b,c,col){
 const data=pts(),extent=.8506508;
 appendWeatheredStone(data,{x,y:y-b*extent,z,rx:a*extent,height:2*b*extent,rz:c*extent,angle:rnd()*Math.PI,color:C(col)});
 const m=new T.Mesh(geometryFor(data),rockPaintMaterial());m.name='sawane-weathered-rock';m.userData.inkForm=1;s.add(m);
}
function box(s,x,y,z,w,h,d,col){const m=new T.Mesh(new T.BoxGeometry(w,h,d),celMaterial({color:col}));m.position.set(x,y,z);s.add(m);return m;}
function seatedStone(s,f){
 const b=pts(), detail=pts(), moss=pts(), ao=pts(), {ring,top:raisedTop}=f;
 const grey=[0x797c69,0x858477,0x707566,0x8b8471,0x726f5e], r=new T.IcosahedronGeometry(1,0).attributes.position;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],q=ring[(i+1)%ring.length],top=f.id==='house'&&(a.x+q.x)/2<SAWANE_PARTITION?f.doma:raisedTop,dx=q.x-a.x,dz=q.z-a.z,dl=Math.hypot(dx,dz),nx=dz/dl,nz=-dx/dl;
  const c=C(grey[i%grey.length]), col=C(0x555b43);
  quad(b,[a.x,a.low,a.z],[q.x,q.low,q.z],[q.x,top,q.z],[a.x,top,a.z],col);
  for(const [inner,outer,amount] of [[-.009,.095,.35],[.095,.25,.19],[.25,.42,.08]]){
   // Eight samples around the edge of the plinth cast the contact darkening onto the real ground.
   const av=(p,k)=>[p.x+nx*k,terrain(p.x+nx*k,p.z+nz*k).y+.017,p.z+nz*k];
   quad(ao,av(a,inner),av(q,inner),av(q,outer),av(a,outer),C(0x344331).multiplyScalar(amount>.28?.90:1.03));
  }
  const rearAt=(a.low+q.low)*.5+.135;
  const levels=Math.max(1,Math.ceil((top-rearAt)/.19)),dh=(top-rearAt)/levels;
  for(let j=0;j<levels;j++){
   const u=.5+(j%2?.065:-.06),x=a.x+dx*u+nx*.035,z=a.z+dz*u+nz*.035,y=top-(j+.48)*dh;
   const length=dl*(.49+rnd()*.10),depth=.067+rnd()*.045,height=dh*(.53+rnd()*.085);
   const at=k=>[x+dx/dl*r.getX(k)*length+nx*r.getZ(k)*depth,y+r.getY(k)*height,z+dz/dl*r.getX(k)*length+nz*r.getZ(k)*depth];
   for(let k=0;k<r.count;k+=3)tri(detail,at(k),at(k+1),at(k+2),c.clone().multiplyScalar(.88+rnd()*.20));
   if(j===levels-1&&rnd()<.58){
    const yy=terrain(x+nx*.105,z+nz*.105).y+.028,mg=C(rnd()<.55?0x788342:0x637649);
    tri(moss,[x+nx*.04,yy+.05,z+nz*.04],[x+dx*.55+nx*.20,yy,z+dz*.55+nz*.20],[x-dx*.41+nx*.23,yy,z-dz*.41+nz*.23],mg);
   }
  }
 }
 s.add(mesh(b,flat),mesh(detail,surface('stonemat',1.31,.47)),mesh(moss,flat));
 const dark=mesh(ao,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));s.add(dark);
 if(f.id==='house'){const left=f.b.x-f.ex,right=f.b.x+f.ex;box(s,(left+SAWANE_PARTITION)/2,f.doma-.045,f.b.z,SAWANE_PARTITION-left,.09,f.ez*2+.04,0x736e5e);box(s,(right+SAWANE_PARTITION)/2,raisedTop-.045,f.b.z,right-SAWANE_PARTITION,.09,f.ez*2+.04,0x736e5e);}else box(s,f.b.x,raisedTop-.045,f.b.z,f.ex*2+.04,.09,f.ez*2+.04,0x736e5e);
}
function entryStone(s,f){
 const x=SAWANE_PORCH.stairX,half=SAWANE_PORCH.stairHalf;
 for(const [i,p] of f.treads.entries()){
   const lo=Math.min(terrain(x-half+.03,p.near).y,terrain(x+half-.03,p.near).y,terrain(x-half+.03,p.far).y,terrain(x+half-.03,p.far).y)-.10;
   const extent=Math.max(.22,p.y-lo);
   const t=box(s,x,p.y-extent*.5,(p.near+p.far)*.5,half*2,extent,p.near-p.far+.013,i%2?0x9b9077:0x90876f);
   const mat=surface('stonemat',.89,.43);mat.vertexColors=false;mat.color.set(i%2?0x9b9077:0x90876f);t.material.dispose();t.material=mat;
   for(const k of [-1,1])rock(s,x+k*half,p.y-.047,(p.near+p.far)*.5,.12,.059,.14,0x7f7a62);
 }
}
function building(s,_,isHouse,ink){
 const state=seed;seed=isHouse?1292:7791;
 const f=foundations[isHouse?'house':'shrine'];
 seatedStone(s,f);
 if(isHouse)entryStone(s,f);
 const g=isHouse?buildFarmhouse(f):buildMirrorShrine(f);s.add(ink?inkArchitecture(g):g);
 (s.userData.foregroundBuildings??=[]).push(g);
 // Keep other scenery's seeded variation and placement stable across architecture edits.
 seed=state;for(let n=0;n<(isHouse?280:92)*5;n++)rnd();
 return new T.Box3().setFromObject(g);
}
export function build(scene,soft=false,ink=false,elderGeometry=null,atmosphere=true,openingStory=false){
 seed=818;scene.userData.ink=ink;
 const solid=[],cell=terrainGrid(soft),home=foundations.house;
 for(const [dx,dz,rx,rz] of [[-3.54,.308,.18,.18],[2.12,.64,.24,.21],[3.19,.70,.16,.11]])
  solid.push({x:house.x+dx,z:home.front+dz,rx,rz});
 const updateTea=openingStory?buildTeaProps(scene,home.porch,surfaceHeight(TRAIL_STONE.x,TRAIL_STONE.z,cell)):null;
 if(openingStory)solid.push({x:TEA.x,z:TEA.z,rx:.25,rz:.14},{x:TRAIL_STONE.x,z:TRAIL_STONE.z,rx:.23,rz:.14});
 // A low pair of weathered stones flanks the narrow path, not a gate around the mirror.
 for(const [x,z,k] of [[VALLEY_EXIT.x-.79,VALLEY_EXIT.z-.12,1],[VALLEY_EXIT.x+.75,VALLEY_EXIT.z+.18,-1]]){
  const y=surfaceHeight(x,z,cell);
  mountTrailMarker(scene,{x,y,z,kind:'stone',primary:k===1});
  solid.push({x,z,rx:.14,rz:.14});
 }
 const solidStone=(x,z,a,b,c,angle)=>{
  if(b<.18)return;
  solid.push({x,z,rx:a*.78,rz:c*.77,angle,natural:true});
 };
 const palette=ink?{path:0xc9ad72,bank:0x8b784d,paddy:0x78674b,stream:0x547867,berm:0x68814c,garden:0x896443,grass:0x859957,hillside:0x667c50}:basePalette;
 scene.background=C(ink?0xe5dcc0:0xb1c7cd);scene.fog=new T.FogExp2(ink?0xe2e0cb:0xc7d7d0,.0129);
 mountDaylightSky(scene,soft);
 scene.add(new T.HemisphereLight(0xf3f1dd,0x536d60,1.19));const sun=new T.DirectionalLight(0xffefc7,1.56);sun.position.set(...SUN);
 if(!soft){sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-22,right:22,top:23,bottom:-23,near:2,far:62});sun.shadow.bias=-.0006;sun.shadow.normalBias=.055;}
 scene.add(sun);
 const land=pts(), surf=pts(), tufts=pts(), dirt=pts(),dx=cell;
 const finish=scene.userData.sawaneGround?createValleyFinish({
  terrain,pathDistance,shore:(x,z)=>Math.abs(x-streamX(z))-streamWidth(z),
  rootShade:(x,z)=>composedRootShade(x,z,Boolean(scene.userData.sawaneUprightCedar),scene.userData.sawaneFarm?gardenTreePosition:null)
 }):null;
 const groundMat=finish?groundFinishMaterial({forest:true}):null;
 if(finish){land.mix=[];dirt.mix=[];land.forest=[];dirt.forest=[];}
 for(let z=-24;z<25;z+=dx)for(let x=-27;x<23;x+=dx){
   const center=terrain(x+dx/2,z+dx/2), p=[x,z,x+dx,z+dx], vs=[[p[0],p[1]],[p[2],p[1]],[p[2],p[3]],[p[0],p[3]]];
   const kind=center.type;
   const col=C(palette[kind]); const n=.88+.14*rnd()+.08*Math.sin(x*1.1+z*.57)+.08*Math.sin(z*.83-x*.54);
   if(kind==='hillside'){
    const h=Math.min(1,center.rise/11),ridge=(Math.sin(x*.85-z*.21)+Math.sin(x*.24+z*.67))*.5;
    col.lerp(C(ink?0x566c52:0x59746a),.27+.27*h).multiplyScalar(.91+.17*ridge);
   }
   col.multiplyScalar(n*tone(kind==='path'||kind==='garden'?'pathmat':'grassmat',x*.42,z*.42,.76));
   const v=vs.map(([a,b])=>[a,terrain(a,b).y,b]);
   const drawGround=(a,b,d)=>{
    if(finish){paintPatch(kind==='path'?dirt:land,[a,b,d],finish);return;}
    const x0=(a[0]+b[0]+d[0])/3,z0=(a[2]+b[2]+d[2])/3;
    const lane=1-Math.max(0,Math.min(1,(pathDistance(x0,z0)-.82)/.45));
    const cp=col.clone();
    if(kind==='grass'||kind==='path'){
      const yard=kind==='path'&&Math.abs(x0-7.85)<4.5&&z0<-5.9&&z0>-13.6;
      cp.copy(C(palette.grass)).lerp(C(palette.path),yard?Math.max(lane,.85):lane);
      const calm=scene.userData.sawaneComposed?sawaneYardWeight(x0,z0):0;
      const variation=n*tone(lane>.5?'pathmat':'grassmat',x0*.68,z0*.68,.85);
      const shapes=.95+.045*Math.sin(x0*1.04+z0*.76)+.026*Math.cos(z0*1.49-x0*.41);
      cp.multiplyScalar(variation+(shapes-variation)*calm*(lane>.5?.55:.68));
    }
    if(scene.userData.sawaneComposed&&kind!=='stream')cp.multiplyScalar(composedRootShade(x0,z0,Boolean(scene.userData.sawaneUprightCedar)));
    tri(kind==='path'?dirt:land,a,b,d,cp);
   };
   drawGround(v[0],v[1],v[2]);drawGround(v[0],v[2],v[3]);
   for(const tr of [[0,1,2],[0,2,3]]){
     // Clip each water surface to the bank contour instead of making a square flooded tile.
     let poly=[];const wet=(a,b)=>{const t=terrain(a,b);return t.type==='paddy';};
     for(let edge=0;edge<3;edge++){
        const A=v[tr[edge]],B=v[tr[(edge+1)%3]],u=wet(A[0],A[2]),w=wet(B[0],B[2]);
        if(u)poly.push(A);
        if(u!==w){let lo=0,hi=1;for(let k=0;k<5;k++){const f=(lo+hi)*.5;if(wet(A[0]+(B[0]-A[0])*f,A[2]+(B[2]-A[2])*f)===u)lo=f;else hi=f;}
         const t=u?lo:hi;poly.push([A[0]+(B[0]-A[0])*t,0,A[2]+(B[2]-A[2])*t]);}
     }
     if(poly.length<3)continue;
     const y=terrain(poly[0][0],poly[0][2]).wet??center.wet;
     if(y===undefined)continue;
     poly=poly.map(p=>[p[0],y,p[2]]);
     const color=C(0x548589).multiplyScalar(.975+rnd()*.045);
     for(let i=1;i+1<poly.length;i++)tri(surf,poly[0],poly[i],poly[i+1],color);
   }
 }
 const brookSurface=ink?pts():surf;
 // Constant-width stream ribbon on the valley slope; subdivision follows its actual banks.
 for(let z=-22;z<24;z+=.26)for(let i=0;i<6;i++){
  const q0=(i/6)*2-1,q1=((i+1)/6)*2-1,waterPt=(z,q)=>{
   const x=streamX(z)+q*(streamWidth(z)-.065);
   return [x,base(x,z)-.255,z];
  };
  const hue=C(i===0||i===5?0x568b77:0x387e89).multiplyScalar(.97+.09*rnd());
  quad(brookSurface,waterPt(z,q0),waterPt(z,q1),waterPt(z+.26,q1),waterPt(z+.26,q0),hue);
 }
 const groundMesh=mesh(land,groundMat??(ink?flat:surface('grassmat',.42,.8)));groundMesh.userData.surface=true;groundMesh.receiveShadow=true;scene.add(groundMesh);
 const trail=mesh(dirt,groundMat??(ink?flat:surface('pathmat',.62,.83)));trail.userData.surface=true;trail.receiveShadow=true;scene.add(trail);
 const surround=pts(),edge=FRINGE_EDGES;
 const farFinish=finish?createFringeFinish(fringe,(x,z)=>Math.max(edge.w-x,x-edge.e,edge.n-z,z-edge.s,0)):null;
 if(farFinish){surround.mix=[];surround.forest=[];}
 // Four strips share their exact inside edge with the playable mesh.
 const axis=(a,b,s)=>{const k=Math.ceil((b-a)/s);return Array.from({length:k+1},(_,i)=>a+(b-a)*i/k);};
 const size=FRINGE_SIZE;
 for(const [boundsX,boundsZ] of [[[ -size,edge.w],[-size,size]],[[edge.e,size],[-size,size]],[[edge.w,edge.e],[-size,edge.n]],[[edge.w,edge.e],[edge.s,size]]]){
  const xs=axis(...boundsX,soft?2.8:1.55),zs=axis(...boundsZ,soft?2.8:1.55);
  for(let i=0;i+1<xs.length;i++)for(let j=0;j+1<zs.length;j++){
   const x=xs[i],z=zs[j],a=xs[i+1],b=zs[j+1],d=Math.max(edge.w-x,x-edge.e,edge.n-z,z-edge.s,0),y=fringe(x,z);
   const light=.89+.08*Math.sin(x*.17-z*.18)+.085*Math.sin(x*.078+z*.142);
   const col=C(d<11?0x70894a:d<29?0x597e57:0x648878).multiplyScalar(light-(y>11?.07:0));
   const corners=[[x,y-.028,z],[a,fringe(a,z)-.028,z],[a,fringe(a,b)-.028,b],[x,fringe(x,b)-.028,b]];
   if(farFinish){paintPatch(surround,[corners[0],corners[1],corners[2]],farFinish);paintPatch(surround,[corners[0],corners[2],corners[3]],farFinish);}
   else quad(surround,...corners,col);
  }
 }
 const mountainFrame=mesh(surround,finish?canopyFinishMaterial():celMaterial({vertexColors:true,side:T.DoubleSide}));scene.add(mountainFrame);
 const water=createSawaneWater({ink,reflection:atmosphere,clearShallows:true,lightDir:sun.position});
 const bedDepth=(x,z,y=terrain(x,z).wet??terrain(x,z).y)=>Math.max(0,y-meshGroundHeight(x,z,cell));
 const waterMesh=waterFinish(mesh(surf,water),'paddy',bedDepth);waterMesh.userData.water=true;waterMesh.name='sawane-paddy-water';waterMesh.renderOrder=-1;paintRegionalDepth(waterMesh);scene.add(waterMesh);
 const updatePaddyLife=scene.userData.sawaneGarden?addSawanePaddyLife(scene,{ground:terrain,height:(x,z)=>meshGroundHeight(x,z,cell)}):null;
 let brookMaterial=null;
 if(ink){
  brookMaterial=water.clone();brookMaterial.uniforms.brook.value=1;
  const b=waterFinish(mesh(brookSurface,brookMaterial),'brook',bedDepth);b.userData.water=true;b.userData.brook=true;b.renderOrder=-1;paintRegionalDepth(b);scene.add(b);
 }
 mountSubmergedStones(scene,{bounds:[9,18,-12,19],spacing:.55,bed:(x,z)=>meshGroundHeight(x,z,cell),water:(x,z)=>terrain(x,z).type==='stream'?base(x,z)-.255:NaN},soft,'sawane-submerged-shallows');
 const animateBrook=ink?buildInkBrook(scene,soft):null;
 const valleyLife=atmosphere?buildValleyLife(scene,soft):null;
 // Preserve the established random sequence for nearby trees, pebbles, and props.
 for(let band=0;band<6;band++)for(let x=-105;x<105;x+=1.4)rnd();
 mountNaturalRidges(scene,'valley',soft);
 // Gravel clustered along the trail, with low roughness still visible from shoulder height.
 const gravel=pts(), leaves=pts();
 for(let i=0;i<(soft?3800:7600);i++){
  const z=-9+rnd()*27,x=-11+rnd()*23,d=pathDistance(x,z),t=terrain(x,z);
  if(d>1.17||t.type!=='path')continue;
  const density=.66+.26*Math.sin(x*3.1+z*4.9);
  if(d<.72&&rnd()>.57*density)continue;
  const c=C(rnd()<.37?0xb6a38a:rnd()<.33?0xe1c69a:0x8e816d).multiplyScalar(.87+rnd()*.21);
  const r=.024+rnd()*.093,h=.010+rnd()*.027,y=t.y+.032;
  const k=rnd()*6.283,u=Math.cos(k),v=Math.sin(k),a=[x-r*u,y,z-r*v],b=[x+r*u,y,z+r*v],e=[x-r*v*.58,y+h,z+r*u*.58],f=[x+r*v*.63,y+.008,z-r*u*.63];
  tri(gravel,a,e,b,c);tri(gravel,a,b,f,c.clone().multiplyScalar(.78));
 }
 for(let i=0;i<2050;i++){
   const z=-8+rnd()*26,x=-15+rnd()*27, d=pathDistance(x,z),g=terrain(x,z);
   if(g.type!=='grass'||d<1.15||d>3.7||rnd()>.67)continue;
   const shade=C([0x496639,0x719844,0xa7ae65,0x657a42,0x9da659][i%5]),r=.037+rnd()*.13,y=g.y+.035;
   for(let k=0;k<3;k++){const a=k*2.09+i,u=Math.cos(a),v=Math.sin(a);tri(leaves,[x,y,z],[x+u*r+v*r*.38,y+r*.55,z+v*r-u*r*.38],[x+u*r-v*r*.38,y+r*.41,z+v*r+u*r*.38],shade);}
 }
 const gm=mesh(gravel,flat);scene.add(gm);if(!scene.userData.sawaneStyle)scene.add(mesh(leaves,flat));
 // Fine stream streaks follow the continuous ribbon and slide downhill, independent of bank triangles.
 const foamBits=[];
 for(let lane=0;!ink&&lane<5;lane++){
  const g=new T.BufferGeometry(),count=74,arr=new Float32Array(count*9);
  g.setAttribute('position',new T.BufferAttribute(arr,3));
  const layer=new T.Mesh(g,new T.MeshBasicMaterial({color:[0xd6e5d6,0xabd3d0,0xc4e0db,0x9ac7c6,0xd1eadf][lane],transparent:true,opacity:.25+lane*.025,depthWrite:false,side:T.DoubleSide}));
  layer.frustumCulled=false;foamBits.push({g,count,arr,lane});scene.add(layer);
 }
 function ripples(t){
  for(const {g,count,arr,lane} of foamBits){
   for(let i=0;i<count;i++){
    const u=i*1.729+lane*2.17, z=-22+((i*.63+lane*.8+t*(.74+lane*.065))%45.8);
    const x=streamX(z)+(-.86+lane*.43)*streamWidth(z)*.92+.19*Math.sin(u+t*.44),
      y=base(x,z)-.213, a=.09+.23*(.5+.5*Math.sin(u*2.44)), k=i*9;
    arr[k]=x-a*.38;arr[k+1]=y;arr[k+2]=z-a;
    arr[k+3]=x+a*.62;arr[k+4]=y;arr[k+5]=z+a;
    arr[k+6]=x+a*.19;arr[k+7]=y+.003;arr[k+8]=z+a*.40;
   }
   g.attributes.position.needsUpdate=true;
  }
 }
 // Independent grass, rice and crop blades, combined in one static mesh.
 for(let i=0;i<(soft?2800:9400);i++){
  let x=-23+44*rnd(),z=-21+43*rnd(),t=terrain(x,z);
  if(t.type==='path'||t.type==='stream'||inside(x,z,house,.45)||inside(x,z,shrine,.23))continue;
  if(t.type==='paddy'){
   x=Math.round(x*2.13)/2.13; z=Math.round(z*2.0)/2; t=terrain(x,z);
   if(t.type!=='paddy')continue;
  }
  const plant=t.type==='paddy'||t.type==='garden',y=plant?(t.wet??t.y):t.y,f=.72+rnd()*.48;
  const co=C(plant?(t.type==='paddy'?0x91ab52:0x516b3b):0x839552).multiplyScalar(f);
  for(let j=0;j<(plant?4:3);j++){
   let a=rnd()*Math.PI*2, u=Math.cos(a),v=Math.sin(a),h=(plant?.28:.14)+rnd()*(plant?.33:.34),r=plant?.028:.039;
   const local=!plant&&scene.userData.sawaneComposed?sawaneYardWeight(x,z):0;
   const keep=local===0||((Math.sin(x*93.54+z*53.17+j*1.73)+1)*.5>local*.60);
   const tipHeight=h*(1-.41*local),flowerX=x+v*.16*(1-.62*local),flowerZ=z-u*.14*(1-.62*local);
   if(keep&&(!scene.userData.sawaneStyle||plant&&!scene.userData.sawaneFarm)&&!onSluiceDeck(x,z))tri(tufts,[x+u*r,y,z+v*r],[x-u*r,y,z-v*r],[flowerX,y+tipHeight,flowerZ],co);
   if(!plant&&rnd()<.055){
    let sw=.047;const cap=C(rnd()<.6?0xf2e4bf:0xc2ae64);if(keep&&!scene.userData.sawaneStyle&&!onSluiceDeck(x,z))tri(tufts,[flowerX-sw,y+tipHeight,flowerZ],[flowerX+sw,y+tipHeight,flowerZ],[flowerX,y+tipHeight+.046,flowerZ],cap);
   }
  }
 }
 for(let i=0;i<2600;i++){
   const x=-13.8+rnd()*24,z=-8+rnd()*26,d=pathDistance(x,z),g=terrain(x,z);
   if(g.type!=='grass'||d<1.13||d>2.08)continue;
   const h=.09+rnd()*.38,c=C(rnd()<.48?0x6f8b45:0x9da75a).multiplyScalar(.78+rnd()*.35);
   if(!scene.userData.sawaneStyle)tri(tufts,[x-.031,g.y,z],[x+.036,g.y,z-.012],[x+.19,g.y+h,z+.12],c);
   if(i%13===0&&!scene.userData.sawaneStyle){
    const co=C(i%26===0?0xf2e1b8:0xbdb274),a=x+.19,b=g.y+h,c2=z+.12;
    for(let j=0;j<5;j++){const u=Math.cos(j*1.26),v=Math.sin(j*1.26);tri(tufts,[a,b,c2],[a+.043*u,b+.044*v,c2+.022],[a+.05*Math.cos(j*1.26+.43),b+.043*Math.sin(j*1.26+.43),c2-.022],co);}
   }
 }
 if(tufts.p.length)scene.add(mesh(tufts,flat));
 const farmWind=scene.userData.sawaneFarm?sawaneFarmScene(scene,{
  ground:terrain,height:(x,z)=>meshGroundHeight(x,z,cell),bunds:Boolean(scene.userData.sawaneBunds),garden:Boolean(scene.userData.sawaneGarden),harvest:openingStory,
  allow:(x,z)=>pathDistance(x,z)>.99&&!onSluiceDeck(x,z)
 }):null;
 const harvest=openingStory?mountSawaneHarvest(scene,(x,z)=>surfaceHeight(x,z,cell)):null;
 if(harvest)solid.push({x:SAWANE_BASKET.x,z:SAWANE_BASKET.z,rx:SAWANE_BASKET.r,rz:SAWANE_BASKET.r});
 const rocks=pts(), stonePlacement=[], rr=new T.IcosahedronGeometry(1,0).attributes.position;
 for(let i=0;i<(soft?390:710);i++){
   const z=-18+rnd()*40,sign=rnd()<.5?-1:1;
   let x=i<265 ? streamX(z)+sign*(streamWidth(z)-.36+rnd()*1.10) : -22+43*rnd();
   const t=terrain(x,z);if(t.type==='paddy'||t.type==='garden'||inside(x,z,house,.25)||inside(x,z,shrine,.25))continue;
   const a=i<265?.13+rnd()*.58:t.type==='path'?.03+rnd()*.10:.09+rnd()*.56, b=a*(.43+rnd()*.45), c=a*(.7+rnd()*.6);
   const col=C(rnd()<.43?0x7a815e:0x777e73).multiplyScalar(.79+rnd()*.41), phi=rnd()*6.28;
   if(x+a*.74>deckWest-.12&&x-a*.74<deckEast&&Math.abs(z-SLUICE.z)<SLUICE.depth*.5+c*.74)continue;
   solidStone(x,z,a,b,c,phi);
   const contact=meshGroundHeight(x,z,cell);
   if(ink){
    const kind=i<265?'bank':(a>.29?'moss':'bank');
    const placed={kind,x,y:contact-.026,z,angle:phi,sx:a,sy:b*1.45,sz:c,tone:.87+.19*(.5+.5*Math.sin(phi*6.7))};
    stonePlacement.push(scene.userData.sawaneHarmony?embedDryStone(placed,(x,z)=>meshGroundHeight(x,z,cell),t.type==='stream'||t.type==='bank'):placed);
    continue;
   }
   const pt=k=>{let u=rr.getX(k)*a,v=rr.getZ(k)*c; return[x+u*Math.cos(phi)+v*Math.sin(phi),contact+b*(.35+rr.getY(k)),z-u*Math.sin(phi)+v*Math.cos(phi)];}
   for(let j=0;j<rr.count;j+=3)tri(rocks,pt(j),pt(j+1),pt(j+2),col);
 }
 if(ink){
  for(const [z,q,r] of BROOK_ROCKS){
   const [x,y]=surfacePoint(z,q,-.21);
   stonePlacement.push({kind:'brook',x,y,z,angle:-.24+.62*q,sx:r*.98,sy:r*1.37,sz:r*.90,tone:.96+.07*Math.cos(z)});
  }
  scene.add(placeLibrary(inkRockLibrary(),stonePlacement,soft,'ink-stone-library'));
 }else{
  const rc=mesh(rocks,surface('stonemat',.49,.47));rc.userData.inkForm=1;scene.add(rc);
  if(atmosphere)for(const [z,q,r] of BROOK_ROCKS){
   const [x,y]=surfacePoint(z,q,-.13);
   rock(scene,x,y,z,r*.88,r*.62,r*.86,0x718075);
  }
 }
 const banks=pts();
 for(let z=-13;z<17;z+=.28)for(let x=-18;x<8;x+=.25){
   const t=terrain(x,z);if(t.type!=='berm'||z>13.8||rnd()>.46)continue;
   const low=terrain(x,z+.33); if(low.type==='berm'||low.type==='paddy')continue;
   const a=.13+rnd()*.18, y=t.y-.07,pos=[x+(rnd()-.5)*.1,y,z+.09],c=C(rnd()<.45?0x778063:0x909178).multiplyScalar(.83+rnd()*.26);
   if(!ink)appendWeatheredStone(banks,{x:pos[0],y:pos[1]-a*.76*.8506508,z:pos[2],rx:a*.8506508,height:a*.76*1.7013016,rz:a*.81*.8506508,color:c,micro:true});
 }
 // Contoured retaining stones under each downhill lip. Soil, rock and moss
 // form separate uneven courses instead of using the triangular land silhouette as a wall.
 for(const b of bands){
  const count=Math.ceil(b.w*6.9);
  for(let i=0;i<count;i++){
   const [x,z]=paddyLip(b,-.978+1.956*i/count);
   const t=terrain(x,z);if(pathDistance(x,z)<1.31||t.type==='paddy'||t.type==='stream')continue;
   const down=base(x,z+.54),top=b.y+.135;
   const rise=Math.min(.60,Math.max(.15,top-down+.15)),layers=rise>.32?3:2;
   for(let row=0;row<layers;row++){
    const xx=x+((row%2)*.16-.08)+(rnd()-.5)*.10,zz=z-row*.072+(rnd()-.5)*.12,yy=top-rise+(row+.5)*rise/layers;
    const w=.13+rnd()*.14,h=rise/layers*(.64+rnd()*.20),r=.15+rnd()*.12;
    const co=C([0x7c7e66,0x98937d,0x71775f,0x877d69,0x9da08a][(i+row*3)%5]).multiplyScalar(.85+rnd()*.25);
    let moss=0;
    // Consume the original number of seeded draws, preserving later placements.
    if(row===layers-1)for(let v=0;v<rr.count;v+=3)if(rnd()<.23)moss++;
    const tint=co.clone().lerp(C(0x79854a),moss/(rr.count/3)*.36);
    if(!ink)appendWeatheredStone(banks,{x:xx,y:yy-h*.8506508,z:zz,rx:w*.8506508,height:h*1.7013016,rz:r*.8506508,color:tint,micro:true});
   }
  }
 }
 if(!ink){const retaining=new T.Mesh(geometryFor(banks),rockPaintMaterial());retaining.name='sawane-painted-retaining-stones';retaining.userData.inkForm=1;scene.add(retaining);}
 const updateTerraceWater=ink?mountSawaneTerraces(scene,{terrain,height:(x,z)=>meshGroundHeight(x,z,cell),soft}):null;
 const clearance=[building(scene,house,true,ink),building(scene,shrine,false,ink)];
 const cameraVolumes=Object.values(foundations).map(f=>cameraBuildingVolume(f.b.x,f.b.z,f.b.w,f.b.d,f.id==='house'?f.doma:f.top,f.top+(f.id==='house'?2.31:1.28)));
 const buildingFade=createForegroundClearance(scene.userData.foregroundBuildings,{soft});
 // Keep the actual arrival lenses clear in portrait and landscape. Preserve
 // the approved camera and terrain instead of moving either to dodge trees.
 const arrivalClearance=[spawn,VALLEY_RETURN,VALLEY_MIRROR_RETURN].flatMap(at=>[.46,1.78].map(aspect=>{
  const eye=new T.Vector3(...fixedPose(at,aspect).eye),dir=new T.Vector3(at.x,eye.y,at.z).sub(eye).normalize();
  return new T.Box3().setFromPoints([eye,eye.clone().addScaledVector(dir,1.45)]).expandByScalar(.85);
 }));
 const woodlandClearance=[...clearance,...arrivalClearance];
 addMeadowPockets(scene,[[-5,11,2.9,2,42,1],[.85,1.9,2.1,1.5,34,2]],(x,z)=>{
  const t=terrain(x,z);return t.type==='grass'&&pathDistance(x,z)>1.65&&clearance.every(b=>x<b.min.x-1||x>b.max.x+1||z<b.min.z-1||z>b.max.z+1)?surfaceHeight(x,z,cell):null;
 });

 const maple=texture('maple.webp'), cedar=texture('cedar.webp');
 const canopy=[];const trees=[[-13.9,16.1,7.4,true],[-14.7,11,5.9,true],[-15.4,15.2,8.3,false],[-18.3,14.5,7.6,false],[-13.6,19,7.9,false],[-17.8,3,6.4,false],woodlandNearHouse,[16.9,-6.6,6.3,false],[18.9,-8.7,7.4,false],[20.15,-1.7,7.4,false],[20.8,12.5,8.4,false],[-19.1,4.0,6.7,true],[-16.2,-5.5,6.4,true]];
 for(let i=0;i<85;i++){
   const x=-28+rnd()*55,z=-26+rnd()*12;
   if(x>1&&x<16&&z>-17)continue;
   trees.push([x,z,2.8+rnd()*3.8,rnd()<.2]);
 }
 const forms=trees.slice();
 for(const [x,z,h,m] of (!ink?trees:[])){const w=h*(m?1.35:.78);if(clearance.some(b=>x+w*.49>b.min.x-.32&&x-w*.49<b.max.x+.32&&z>b.min.z-.55&&z<b.max.z+.55))continue;const tree=billboard(m?maple:cedar,scene,x,terrain(x,z).y,z,w,h);tree.rotation.y=-.1;canopy.push(tree);shadow(scene,x,z,w*.33,.77,cell,soft);solid.push({x,z,rx:h*.041,rz:h*.037,natural:true});}
 // Ground-layer plants use separate painted foliage with real depth, clustered
 // at damp banks, shaded trunk bases and distinct turns instead of a uniform lawn.
 // Vary the forest skyline; the left-hand view must end in another wooded slope, not in a polygon edge.
 for(let i=0;i<(soft?43:89);i++){
  const side=i%3,lane=5+rnd()*16;let x,z;
  if(side===0){x=edge.w-lane;z=-24+rnd()*54;}
  else if(side===1){x=edge.e+lane;z=-24+rnd()*51;}
  else{x=-36+rnd()*81;z=edge.n-lane;}
  const h=(side===0?3.65:2.7)+rnd()*3.2;
  if(ink){if(i%3!==0)forms.push([x,z,h,i%6===0,true]);continue;}
  const tree=billboard(i%6===0?maple:cedar,scene,x,fringe(x,z)-.08,z,h*.74,h);
  tree.rotation.y=i%5*.29-.48;canopy.push(tree);
 }
 // Tree belts climb both slopes; the silhouettes frame the stream instead of leaving a bare edge.
 const slopeTrees=[];
 const noise=(i,k)=>{const a=Math.sin(i*74.91+k*41.65)*43758.5453;return a-Math.floor(a);};
 for(let i=0;i<(soft?26:50);i++) {
  const k=i%3,n=noise(i,3),z=k===2?-16-8.1*noise(i,7):-22+44*noise(i,5);
  const x=k===0?18.4+4.15*n:k===1?-19.4-6.8*n:-22+39*n;
  if(terrain(x,z).type!=='hillside')continue;
  const h=2.45+2.65*noise(i,2);
  slopeTrees.push([x,z,h,i%7===0]);
 }
 if(!ink)for(const [x,z,h,m] of slopeTrees){
  const tree=billboard(m?maple:cedar,scene,x,terrain(x,z).y,z,h*.71,h);
  tree.rotation.y=-.32;canopy.push(tree);
 }
 const plantedObstacles=scene.userData.sawaneHarmony?buildObstacleIndex(solid):null;
 const conflicts=plantedObstacles?(x,z,r)=>plantedObstacles.blocks(x,z,x,z,r):null;
 if(ink){const forest=buildInkWoodland(forms.filter((v,i)=>i<9||i%2===0).concat(slopeTrees),soft,woodlandClearance,Boolean(scene.userData.natureCraft),scene.userData.natureCards,scene.userData.sawaneScenery,scene.userData.sawanePainted?.trees,scene.userData.sawaneComposed,scene.userData.sawaneUprightCedar,scene.userData.sawaneHarmony,conflicts,scene.userData.sawaneStyle,scene.userData.sawaneFarm);scene.add(forest);solid.push(...forest.userData.trunks.map(b=>({...b,natural:true})));}
 // Screen the cut end of the playable valley with a turn between two groves.
 // Keep the first cedar's whole crown behind the mirror-to-play camera rail.
 const exitGrove=[[-10.66,23.24,4.3,false],[-7.2,22.2,5.1,false],[-5.65,20.94,4.6,true],[-5.1,23.1,5.8,false],[-3.55,23.81,5.2,true],[-1.65,24.49,6.1,false],[-.28,24.65,4.4,false],[-2.24,19.82,4.5,false],[-.51,20.31,5.2,true],[1.15,21.36,4.3,false],[2.62,22.36,5.7,false],[2.35,24.23,4.8,true]];
 if(ink){
  const harmony=scene.userData.sawaneHarmony;
  const forest=buildInkWoodland(exitGrove,soft,woodlandClearance,Boolean(scene.userData.natureCraft),scene.userData.natureCards,false,harmony?scene.userData.sawanePainted.trees:null,scene.userData.sawaneStyle?scene.userData.sawaneComposed:null,scene.userData.sawaneStyle?scene.userData.sawaneUprightCedar:null,harmony,conflicts,scene.userData.sawaneStyle);
  scene.add(forest);if(harmony)solid.push(...forest.userData.trunks.map(b=>({...b,natural:true})));
 }
 else for(const [x,z,h,m] of exitGrove)canopy.push(billboard(m?maple:cedar,scene,x,terrain(x,z).y,z,h*(m?1.15:.70),h));
 if(ink&&scene.userData.sawaneStyle&&scene.userData.sawaneUprightCedar){
  scene.userData.regionalTreeAtlas={middle:scene.userData.sawaneStyle,cedar:scene.userData.sawaneUprightCedar};
  scene.userData.regionalHerbAtlas=scene.userData.sawanePainted?.herbs;
  const height=(x,z)=>surfaceHeight(x,z,cell),occupied=forms.concat(slopeTrees,exitGrove).map(([x,z])=>({x,z}));
  const viewClear=(x,z,h=6.1)=>!woodlandClearance.some(b=>b.intersectsBox(new T.Box3(new T.Vector3(x-1.8,height(x,z),z-1.8),new T.Vector3(x+1.8,height(x,z)+h,z+1.8))));
  mountDenseForest(scene,{bounds:[-27,25,-24,25],spacing:1.8,limit:WOODLAND_LIMITS.valley,seed:56,existing:occupied,height,eligible:(x,z)=>terrain(x,z).type==='hillside'&&pathDistance(x,z)>3.4&&!canWalk(x,z,.16,scene.userData.sawaneGarden)&&viewClear(x,z)},'sawane-dense-forest');
  mountForestUnderstory(scene,{bounds:[-24,24,-22,23],spacing:.75,limit:125,seed:57,height,eligible:(x,z)=>terrain(x,z).type==='hillside'&&pathDistance(x,z)>1.6&&pathDistance(x,z)<5.1&&viewClear(x,z,.7)},'sawane-forest-understory');
 }
 const priorSeed=seed;
 for(const [x,z,w,h,d] of [[-6.27,20.19,.72,.47,.58],[-5.29,21.65,1.05,.59,.70],[-2.47,19.63,.56,.42,.48],[-1.73,20.74,1.03,.72,.65],[-.33,21.49,.86,.82,.61]]){
  rock(scene,x,terrain(x,z).y+.13,z,w,h,d,0x71806a);
 }
 seed=priorSeed;
 const lowerCanopy=[],sawaneHerbs=pts(),paintedBanks=[];
 const types={
  fern:[texture('fern.webp'),1.25],susuki:[texture('susuki.webp'),1.01],
  sorrel:[texture('sorrel.webp'),1.72],shrub:[texture('shrub.webp'),1.40]
 };
 const patches=[
  [-9.35,13.83,'fern',.62,8,.69],[-6.20,14.46,'sorrel',.33,8,1.29],[-4.94,13.80,'fern',.54,8,.98],
  [-11.45,15.96,'fern',.83,9,1.2],[-10.82,14.31,'sorrel',.35,7,.62],[-2.41,12.77,'susuki',.89,7,.95],
  [-6.88,9.31,'shrub',.57,6,1.16],[-2.11,9.08,'sorrel',.32,6,.88],[.60,7.45,'susuki',.77,6,1.21],
  [1.42,6.05,'fern',.67,6,.76],[3.86,3.06,'sorrel',.29,6,.74],[8.85,-.91,'susuki',.68,8,1.30],
  [10.26,-5.11,'fern',.52,7,.92],[12.41,-7.81,'shrub',.52,7,1.15],[3.94,-8.29,'sorrel',.29,6,.84],
  [-14.22,10.23,'shrub',.66,9,1.33],[-14.63,-3.44,'susuki',.64,12,2.77],[17.44,5.91,'susuki',.82,9,2.1]
 ];
 for(const [x0,z0,k,h0,count,radius] of patches){
  const [tex,aspect]=types[k];
  for(let j=0;j<(soft?Math.ceil(count*.70):count);j++){
   const angle=rnd()*6.283,r=Math.sqrt(rnd())*radius,x=x0+r*Math.cos(angle),z=z0+r*Math.sin(angle);
   const t=terrain(x,z);
   if(t.type==='path'||t.type==='paddy'||t.type==='stream'||pathDistance(x,z)<1.29||inside(x,z,house,.23)||inside(x,z,shrine,.16))continue;
   const h=h0*(.63+rnd()*.51);
   if(ink){
    if(scene.userData.sawaneScenery&&x>1&&z<4&&z>-13&&t.type!=='garden'&&t.type!=='berm')addSawanePlant(sawaneHerbs,k,x,surfaceHeight(x,z,cell)-.015,z,h*.87,angle);
    if(scene.userData.sawanePainted&&x>1&&z<4&&z>-13&&t.type!=='garden'&&t.type!=='berm')
     paintedBanks.push({kind:k,x,y:surfaceHeight(x,z,cell)-.020,z,h:h*.88,seed:angle});
    continue;
   }const m=billboard(tex,scene,x,t.y-.033,z,h*aspect,h);lowerCanopy.push(m);
   if(!soft&&j%2===0){const c=billboard(tex,scene,x+.025,t.y-.04,z-.038,h*aspect*.9,h*.94);c.rotation.y=Math.PI*.5+.29;}
  }
 }
 if(scene.userData.sawaneComposed){
  const accept=(x,z)=>{
   const t=terrain(x,z);
   return ['grass','bank'].includes(t.type)&&pathDistance(x,z)>1.46&&!onSluiceDeck(x,z)&&!inside(x,z,house,.80)&&!inside(x,z,shrine,.60);
  };
  const planting=streamsideComposition((x,z)=>surfaceHeight(x,z,cell),accept);
  const height=(x,z)=>surfaceHeight(x,z,cell);
  if(scene.userData.sawaneStyle)planting.push(...coherentMeadow(height,(x,z)=>accept(x,z)||terrain(x,z).type==='hillside'&&pathDistance(x,z)>1.52));
  else if(scene.userData.sawaneHarmony)planting.push(...offPathGrovePlants(height,accept));
  const herbs=fitBankPlants(planting,scene.userData.sawanePainted.herbs,scene.userData.sawaneStyle?valleyStyleBudget.meadow:groveBudget.bankPlants+(scene.userData.sawaneHarmony?48:0));if(herbs)scene.add(herbs);
 }else if(scene.userData.sawanePainted){
  // Individual low clumps gather on irregular banks, not on the lane or in the paddies.
  for(const [x,z,kind,h] of [[.4,1.4,'fern',.48],[-.15,2.99,'shrub',.40],[.31,.85,'sorrel',.27],[1,-.22,'shrub',.34],
   [8.30,-4.55,'fern',.54],[9.34,-3.79,'shrub',.42],[8.01,-3.51,'sorrel',.26],[9.03,-4.29,'shrub',.31],
   [11.56,-5.86,'susuki',.58],[13.74,-5.86,'fern',.58],[15.48,-5.42,'shrub',.48],[15.14,-6.40,'susuki',.53]]){
   const t=terrain(x,z);
   if(t.type!=='grass'||pathDistance(x,z)<1.34||inside(x,z,house,.36)||inside(x,z,shrine,.26))continue;
   paintedBanks.unshift({kind,x,y:surfaceHeight(x,z,cell)-.025,z,h,seed:(x*.89+z)});
  }
  const herbs=fitBankPlants(paintedBanks,scene.userData.sawanePainted.herbs);if(herbs)scene.add(herbs);
 }
 if(sawaneHerbs.p.length){
  const herbs=mesh(sawaneHerbs,paletteMesh);herbs.name='sawane-folded-understory';herbs.userData.inkForm=1;scene.add(herbs);
 }
 // Broken canopy shade on the first bends. Each patch follows walking elevation;
 // the band edges are irregular so it reads as light through leaves.
 const dab=pts();
 for(const [ox,oz,xx,zz] of [[-9.2,15.7,2.7,2.13],[-7.67,12.8,1.32,1.18],[-5.21,11.02,1.34,1.02],[-1.3,8.49,.83,.81],[3.96,-4.83,1.72,1.2],[6.72,-8.1,2.31,1.03]]){
  for(let k=0;k<22;k++){
   const xx0=ox+(rnd()-.5)*xx*1.54,zz0=oz+(rnd()-.5)*zz*1.59,rr=(.08+rnd()*.35), color=C(0x314b38).multiplyScalar(.86+.17*rnd());
   const g=terrain(xx0,zz0); if(g.type==='paddy'||g.type==='stream'||g.type==='berm'||g.type==='bank')continue;
   const center=[xx0,g.y+.025,zz0];let prev=null;
   for(let j=0;j<=7;j++){const a=j/7*Math.PI*2,x=xx0+Math.cos(a)*rr*(1+.14*Math.sin(a*3+k)),z=zz0+Math.sin(a)*rr*.64;
    const y=terrain(x,z).y;
    const next=[x,y+.025,z];if(prev)tri(dab,center,prev,next,color);prev=next;
   }
  }
 }
 const mottling=mesh(dab,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.19,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 scene.add(mottling);
 if(ink){
  const blooms=pts();
  const spans=[[-9.18,14.32],[-5.8,13.23],[-3.8,10.65],[1.52,5.72],[6.2,-3.86],[10.83,-6.5]];
  for(const [X,Z] of spans)for(let i=0;i<24;i++){
   const x=X+(rnd()-.5)*1.42,z=Z+(rnd()-.5)*1.16,g=terrain(x,z);
   if(g.type!=='grass'&&g.type!=='berm')continue;
   const Y=g.y+.08+rnd()*.25,drift=(rnd()-.5)*.14;
   tri(blooms,[x-.022,g.y,z],[x+.026,g.y,z],[x+drift,Y,z+.041],0x425d3b);
   const p=[x+drift,Y,z+.041],co=i<5?0xbe653e:i%5===0?0xdcb95e:0xefde9c,r=.032+.038*rnd();
   for(let j=0;j<5;j++){
    const a=j*1.256+i*.033, b=a+.70;tri(blooms,p,[p[0]+Math.cos(a)*r,Y+r*.45,p[2]+Math.sin(a)*r],[p[0]+Math.cos(b)*r,Y+r*.53,p[2]+Math.sin(b)*r],co);
   }
  }
  if(!scene.userData.sawaneStyle)scene.add(mesh(blooms,flat));
 }
 const sluice=new T.Group();scene.add(sluice);
 const {x:sx,z:sz,boards,first,spacing,width,depth,topOffset,frameX}=SLUICE, sy=base(sx,sz);
 for(const q of [-1,1]){
  box(sluice,sx+.55,sy+.32,sz+q*.47,.17,1,.15,0x634d32);
  box(sluice,sx+.12,sy-.1,sz+q*.63,2.02,.25,.21,0x71583b);
 }
 for(let k=0;k<boards;k++)box(sluice,sx+first+k*spacing,sy+topOffset-.055,sz,width,.11,depth,0x9b7b4e);
 box(sluice,sx+frameX,sy+.73,sz,.12,.16,1.14,0x80643f);
 const leaf=box(sluice,sx+.57,sy+.13,sz,.12,.49,.83,0x57432e);
 const gateFoam=pts(); for(let i=0;i<38;i++){const x=sx+.75+rnd()*.52,z=sz-.39+rnd()*.78,y=base(x,z)-.235;tri(gateFoam,[x,y,z],[x+.12+rnd()*.12,y,z+.025],[x+.05,y+.017,z-.025],C(0xdde8d1));}
 const originalCast=ink?cast:toonCast;
 const castPositions=(openingStory?[gateFarmer,originalCast[1]]:originalCast).map(a=>[...a]);
 const people=castPositions.map(([x,z,angle,kind])=>{
  const work=openingStory&&kind==='farmer'?buildWaterwork(elderGeometry[kind],soft):null;
  const model=placeValleyElder(work?.geometry??elderGeometry[kind],kind==='farmer'?3:4,soft);
  if(work)model.root.add(work.rake);
  model.root.position.set(x,surfaceHeight(x,z,cell)+.013,z);model.root.rotation.y=angle;scene.add(model.root);
  const original=model.root.children.slice(),life=openingStory&&scene.userData.sawaneGarden?createElderLifeMotion(elderGeometry[kind],kind):null;
  const lifeModel=life?placeValleyElder(life.geometry,kind==='farmer'?3:4,soft):null;
  if(lifeModel){lifeModel.root.visible=false;model.root.add(lifeModel.root);}
  const result={...model,work,original,life,lifeModel,home:[x,z,angle],routine:life?createElderRoutine(kind,[x,z,angle]):null,active:false,settle:0,restKey:null,walk:null,walkPose:null,lifeClock:0,shadow:shadow(scene,x,z,.32,.22,cell,soft)};
  registerNpcFacing(scene,kind,model.root,()=>result.active?result.routine.yaw:angle,{enabled:()=>!result.active||result.settle>=ELDER_SETTLE_SECONDS||!result.walkPose});
  return result;
 });
 let glance=[0,0],lastWork=-Infinity,lastWorkState=null;
 const snag=new T.Group(),snagX=10.02,snagZ=-3.93;
 if(openingStory){
  snag.position.set(snagX,base(snagX,snagZ)-.24,snagZ);
  for(const [dx,dz,len,angle,w] of [[0,0,.53,.6,.032],[-.11,-.09,.38,-.92,.021],[.11,.12,.26,1.15,.017]]){
   const twig=box(snag,dx,0,dz,w,w,len,0x6d4b2e);twig.rotation.y=angle;
  }
  scene.add(snag);
 }
 function resetDaily(model,i){
  model.active=false;model.settle=0;model.restKey=null;model.walk=null;model.walkPose=null;model.lifeClock=0;
  const [x,z,yaw]=model.home;model.routine=createElderRoutine(castPositions[i][3],model.home);
  model.life.reset();model.lifeModel.root.visible=false;for(const child of model.original)child.visible=true;if(i===0)harvest?.reset();
  model.root.position.set(x,surfaceHeight(x,z,cell)+.013,z);model.root.rotation.y=yaw;
  Object.assign(castPositions[i],{0:x,1:z,2:yaw});placeContactShadow(model.shadow,x,z,surfaceHeight(x,z,cell),(u,v)=>surfaceHeight(u,v,cell));
 }
 function dailyMotion(model,i,context,dt,hero){
  if(!model.life)return false;
  if(!elderRoutineEnabled(model.routine,context)){if(model.active)resetDaily(model,i);return false;}
  if(context.reduce)return model.active;
  if(!model.active){model.active=true;for(const child of model.original)child.visible=false;model.lifeModel.root.visible=true;if(i===0)snag.visible=false;}
  // Limit CPU geometry updates and advance root and feet on the same clock.
  model.lifeClock+=dt;if(model.lifeClock<.044)return true;
  const tick=Math.min(.085,model.lifeClock);model.lifeClock=0;
  const s=model.routine,goal=s.config.route[s.goal];
  const other=castPositions[1-i],canStep=(a,b)=>{
   const reason=!canWalk(b.x,b.z,.23,true)?'terrain':obstacles.blocks(a.x,a.z,b.x,b.z,.23)?'solid':Math.hypot(b.x-other[0],b.z-other[1])<=.66?'resident':null;
   model.blockReason=reason;return !reason;
  };
  const near=hero&&Math.hypot(s.x-hero.x,s.z-hero.z)<.95;
  const blocked=context.paused||near;
  const fitGround=(pose,heading=s.yaw)=>sampleElderGround(pose,s.id,(lx,lz)=>{
   const c=Math.cos(heading),sn=Math.sin(heading),base=surfaceHeight(s.x,s.z,cell)+.013;
   return surfaceHeight(s.x+lx*c+lz*sn,s.z-lx*sn+lz*c,cell)-base;
  });
  const groundRest=()=>{
   const key=[s.x,s.z,model.root.rotation.y.toFixed(2)].join(':');
   if(key!==model.restKey){model.life.update(fitGround(sampleElderWalk(null,0),model.root.rotation.y));model.restKey=key;}
  };
  const facing=Math.abs(Math.atan2(Math.sin(model.root.rotation.y-s.yaw),Math.cos(model.root.rotation.y-s.yaw)))>.10;
  if(model.walkPose&&(blocked||facing||model.settle>0)){
   if(blocked||facing)model.settle=Math.min(ELDER_SETTLE_SECONDS,model.settle+tick);
   else model.settle=Math.max(0,model.settle-tick);
   model.life.update(fitGround(sampleElderSettle(model.walkPose,model.settle),model.root.rotation.y));
   return true;
  }
  const start={x:s.x,z:s.z,goal:s.goal};
  // A conversation owns the root angle through updateNpcFacing. Pause the
  // work clock while returning to the authored heading, then resume the task.
  stepElderRoutine(s,tick,hero,{...context,paused:context.paused||facing},canStep);
  if(s.travel>0){
   model.restKey=null;
   if(!model.walk||model.walk.goal!==start.goal){model.walk={goal:start.goal,plan:planElderWalk(Math.hypot(goal.x-start.x,goal.z-start.z),s.id),distance:0};}
   model.walk.distance+=s.travel;
   const pose=sampleElderWalk(model.walk.plan,model.walk.distance);
   model.walkPose=pose.mode==='walk'?pose:null;model.life.update(fitGround(pose));
   model.root.rotation.y=s.yaw;
  }else if(s.goal!==start.goal){
   model.walk=null;model.walkPose=null;model.restKey=null;groundRest();
  }else if(s.action==='inspect'||s.action==='harvest'){
   // Do not write the root yaw here: this used to fight the shared NPC
   // conversation facing every geometry tick and prevent it from settling.
   model.restKey=null;
   const time=s.workTime%4.35,pose=sampleElderInspect(time,s.id);
   const result=model.life.update(pose);
   if(s.id==='farmer'&&s.action==='harvest'&&harvest){
    model.root.updateMatrixWorld(true);
    const hand=model.root.localToWorld(new T.Vector3(...result.hand));
    harvest.update(hand,result.contact&&!context.paused&&!facing,time);
   }
  }else if(model.walkPose){
   model.settle=Math.min(ELDER_SETTLE_SECONDS,model.settle+tick);
   model.life.update(fitGround(sampleElderSettle(model.walkPose,model.settle),model.root.rotation.y));
  }else groundRest();
  model.root.position.set(s.x,surfaceHeight(s.x,s.z,cell)+.013,s.z);
  Object.assign(castPositions[i],{0:s.x,1:s.z,2:s.yaw});
  placeContactShadow(model.shadow,s.x,s.z,surfaceHeight(s.x,s.z,cell),(u,v)=>surfaceHeight(u,v,cell));
  return true;
 }
 function updatePeople(t,hero,gateStory,workClock,lift,context={},delta=0){
  people.forEach((model,i)=>{
   if(dailyMotion(model,i,{...context,gateStory},delta,hero))return;
   const [x,z,angle]=castPositions[i], target=elderGaze(x,z,angle,hero);
   glance[i]+=(target-glance[i])*.15;
   if(model.work){
    if(lastWork===-Infinity||lastWorkState!==gateStory||
       (Math.hypot(x-hero.x,z-hero.z)<14&&(workClock-lastWork>=.044||workClock<lastWork))){
     model.work.update(workClock,gateStory);lastWork=workClock;lastWorkState=gateStory;
    }
    const work=model.work.pose;
    // The stick and caught branches move together while he clears the ditch.
    snag.position.set(snagX+(work.pull-.4)*.23+lift*.79,base(snagX,snagZ)-.24+lift*.04,snagZ-(work.pull-.4)*.06-lift*.55);
    snag.rotation.y=work.pull*.24+lift*.68;snag.visible=lift<.98;
   }else model.update(t,scene.userData.npcFacingManaged?0:glance[i]);
  });
 }

 addForestDepth(scene,[[-20,-33,10,8,88,4.3],[-1,-34,13,8,105,5.3],[23,-22,10,11,92,4.5]],(x,z)=>{
  if(z>-24&&x<22)return null;
  const Y=fringe(x,z);
  return Y>4.1?Y-.07:null;
 },scene.children.flatMap(o=>o.userData.natureCanopies??[]),soft);
 addUnderstory(scene,[[-9.1,5.5,2.8,4.3,30,'fern'],[.8,2.1,3.3,4.5,28,'reed'],[-6.7,12.1,3.05,2.5,28,'flower'],[6,8.4,3.8,4.7,28,'fern']],(x,z,kind)=>{
  const p=terrain(x,z);
  if(!['grass','hillside'].includes(p.type)||pathDistance(x,z)<1.66||clearance.some(b=>x>b.min.x-.7&&x<b.max.x+.7&&z>b.min.z-.7&&z<b.max.z+.7))return null;
  if(kind==='reed'&&Math.abs(x-streamX(z))>streamWidth(z)+2)return null;
  return surfaceHeight(x,z,cell);
 },soft);
 const largerBankStones=stonePlacement.filter(p=>p.sy>.32);
 const wetPlants=riparianScatter({bounds:[9.0,18.7,-13.8,18.8],seed:36,limit:28,soft,spacing:.54,sample:(x,z)=>{
  const p=terrain(x,z),water=base(x,z)-.255;
  return {ground:surfaceHeight(x,z,cell),waterLow:water,waterHigh:water,clear:['stream','bank','grass'].includes(p.type)&&
   Math.abs(Math.abs(x-streamX(z))-streamWidth(z))<.85&&pathDistance(x,z)>1.5&&!onSluiceDeck(x,z)&&
   Math.hypot(x-SLUICE.x,z-SLUICE.z)>2.7&&!inside(x,z,house,1.1)&&!inside(x,z,shrine,1.1)&&
   !clearance.some(b=>x>b.min.x-.38&&x<b.max.x+.38&&z>b.min.z-.38&&z<b.max.z+.38),
   rootClear:riparianClear(x,z,solid,.025)&&riparianClear(x,z,largerBankStones,.015)};
 }});
 mountRiparian(scene,wetPlants,soft,'sawane-riparian');
 const foamMat=basic.clone();foamMat.transparent=true;foamMat.depthWrite=false;const foam=mesh(gateFoam,foamMat);foam.visible=false;scene.add(foam);
 let gateLift=0,lastUpdate=null;const obstacles=buildObstacleIndex(solid);
 const visualPolicy=playerObstaclePolicy();
 const cue=walkingFootprintShade(solid,pathDistance,(x,z)=>canWalk(x,z,.16,Boolean(scene.userData.sawaneGarden))&&!obstacles.blocks(x,z,x,z,.16,visualPolicy));
 for(const o of [groundMesh,trail])applyWalkingFootprintShade(o.geometry,cue);
 return {height:(x,z)=>surfaceHeight(x,z,cell),castPositions,architectureBounds:clearance,cameraVolumes,obstacles,elderRoutineStatus:()=>people.map(m=>({role:m.routine?.id,active:m.active,action:m.routine?.action,x:m.root.position.x,z:m.root.position.z,harvest:harvest?.state,goal:m.routine?.goal,blocked:m.blockReason??null,settle:m.settle})),update(t,opened,cam,hero,gateStory='unmet',workClock=t,heldTea=null,_lakeClock=null,_paused=false,_mizuchi=false,_boat=null,context={}){buildingFade(scene.userData.foregroundClock??t,cam,scene.userData.foregroundTargets??(hero?[hero]:[]),(x,z)=>surfaceHeight(x,z,cell));const delta=Math.max(0,Math.min(.15,t-(lastUpdate??t)));lastUpdate=t;gateLift=opened?(delta===0&&t===0?1:Math.min(1,gateLift+delta/.68)):0;const lift=gateLift*gateLift*(3-2*gateLift);scene.userData.clock=t;farmWind?.(t);updatePaddyLife?.(t,hero);updateTea?.(t,heldTea);valleyLife?.(t,cam);if(animateBrook){animateBrook(t);brookMaterial.uniforms.clock.value=t;}else ripples(t);for(const p of lowerCanopy){const d=Math.hypot(cam.position.x-p.position.x,cam.position.z-p.position.z);p.visible=d>.46;p.rotation.y=Math.atan2(cam.position.x-p.position.x,cam.position.z-p.position.z)+.064*Math.sin(t*.74+p.position.x);}for(const tree of canopy){const d=Math.hypot(tree.position.x-cam.position.x,tree.position.z-cam.position.z);tree.visible=d>1.85;} water.uniforms.clock.value=t;water.uniforms.gate.value=lift;updateTerraceWater?.(t,lift);leaf.position.y=sy+.13+.32*lift;foam.visible=lift>.25;foamMat.opacity=Math.min(1,lift*1.3);foam.position.x=.07*Math.sin(t*5);updatePeople(t,hero,gateStory,workClock,lift,context,delta);}};
}
