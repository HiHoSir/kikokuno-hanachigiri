import {naturalBedrock} from './natural-bedrock.mjs?v=cliffPass1';
import {createForegroundClearance,createBatchedForegroundClearance} from './foreground-clearance.mjs?v=cameraClear1';
import {createSeaWater} from './sawane-water-surface.mjs?v=waterPresence2';
import {paintSeaShore} from './water-edge.mjs?v=waterPresence2';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS,ease,forestSurface} from './natural-forest.mjs?v=cameraClear1';
import * as T from './assets/three.mjs';
import {data,center,coreRoute,openCell,targets,tile} from './runtime/world-study/hanamusubi.mjs?v=canon1';
import {meshData,face,geometryFor,pose,putMesh,placeLibrary,inkRockLibrary} from './ink-props.mjs?v=rockPaint1';
import {inkTreeLibrary} from './ink-world.mjs?v=cameraClear1';
import {makeForestCards} from './tree-cards.mjs?v=treeFacing1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=cameraClear1';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=lakeInteriorFix1';
import {buildMirrorShrine,lakeCarpentry} from './architecture.mjs?v=localFences1';
import {celMaterial} from './toon.mjs';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {waterTint} from './nature-polish.mjs?v=waterSky1';
import {ISLAND_LANDMARKS,ISLAND_GATE,ISLAND_ORIGIN,ISLAND_GRID,ISLAND_DIV,ISLAND_SEA,ISLAND_BRIDGE,ISLAND_STAIRS,stairTread,islandHeight,islandPoint,islandSample,islandRoadDistance} from './hanagasumino-return.mjs?v=inspectReach1';

const C=x=>new T.Color(x),clamp=x=>Math.max(0,Math.min(1,x));
const sm=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
const rnd=(i,k)=>{const f=Math.sin(i*74.81+k*117.73)*43758.545;return f-Math.floor(f);};
const quad=(m,a,b,c,d,n)=>{face(m,a,b,c,n);face(m,a,c,d,n);};
const mesh=(g,name,mat)=>{const o=new T.Mesh(geometryFor(g),mat);o.name=name;return o;};
const cel=celMaterial({vertexColors:true,side:T.DoubleSide}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const cp=([i,j])=>islandPoint(...center([i,j]));
function box(m,x,y,z,w,h,d,color){
 const L=x-w/2,R=x+w/2,F=z+d/2,B=z-d/2,H=y+h,c=C(color);
 const p=[[L,y,B],[R,y,B],[R,y,F],[L,y,F],[L,H,B],[R,H,B],[R,H,F],[L,H,F]];
 for(const [a,b,d,e,mul] of [[4,7,6,5,1.1],[0,1,5,4,.78],[1,2,6,5,.88],[2,3,7,6,1],[3,0,4,7,.92]])quad(m,p[a],p[b],p[d],p[e],c.clone().multiplyScalar(mul));
}
function torii(m,x,z,y,scale=1,vermillion=true){
 const r=vermillion?0xa05239:0x856747,k=scale;
 for(const s of [-1,1]){
  box(m,x+s*.50*k,y,z,.16*k,1.42*k,.17*k,r);
  box(m,x+s*.50*k,y-.015,z,.25*k,.26*k,.25*k,0x7b7b72);
 }
 box(m,x,y+1.1*k,z,1.43*k,.15*k,.14*k,r);
 box(m,x,y+1.40*k,z,1.68*k,.13*k,.23*k,r);
 box(m,x,y+1.53*k,z,1.76*k,.11*k,.31*k,0x424b45);
 // A short gently lifted cap at the two ends of the roof beam.
 for(const s of [-1,1])box(m,x+s*.78*k,y+1.615*k,z,.22*k,.047*k,.32*k,0x4b5045);
}
function foundation(m,x,z,w,d,y){
 const min=Math.min(...[-1,1].flatMap(a=>[-1,1].map(b=>islandHeight(x+a*w/2,z+b*d/2))))-.06;
 box(m,x,min,z,w+.06,Math.max(.14,y-min),d+.08,0x827a68);
}
function groundAtFoot(x,z,w,d){
 return Math.max(islandHeight(x,z),...[-1,1].flatMap(a=>[-1,1].map(b=>islandHeight(x+a*w/2,z+b*d/2))))+.02;
}
function house(m,x,z,s,id){
 const g=meshData();lakeCarpentry(g,{x:0,y:0,z:0,w:2.65,d:2.0,h:1.63,id,detailed:false,exterior:true});
 const w=2.65*s,d=2*s,y=groundAtFoot(x,z,w,d);
 foundation(m,x,z,w,d,y);
 putMesh(m,g,pose({x,y,z,sx:s,sy:s,sz:s}));
 return {x,z,rx:w*.52,rz:d*.53};
}
function shrine(scene,x,z,y,s=1,mirror=false,rotation=0){
 const g=buildMirrorShrine({b:{x:0,z:0,w:1.75,d:1.28},top:0,front:.64});
 g.scale.setScalar(s);g.position.set(x,y,z);g.rotation.y=rotation;
 // The names intentionally distinguish the portal landmark from decorative shrine.
 g.name=mirror?'hanagasumino-water-mirror':'hanagasumino-fox-shrine';scene.add(g);
 if(mirror){
  const light=new T.Mesh(new T.CircleGeometry(.178,28),new T.MeshBasicMaterial({color:0xb8e8dc,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide}));
  light.position.set(0,.713,.494);light.name='hanagasumino-mirror-glimmer';g.add(light);return light;
 }
 return null;
}
function cave(m,x,z,y,s,angle=0){
 const g=meshData(),b=meshData();
 // Entrance is an actual recessed dark arch, framed by irregular stone.
 // The walkable action tile remains out in front.
 for(let j=0;j<8;j++){
  const a=j*Math.PI/8,c=(j+1)*Math.PI/8;
  const p=(t,r,zz)=>[Math.cos(t)*r,.06+Math.sin(t)*r*.92,zz];
  const co=C(j%2?0x7d8272:0x6b7365);
  quad(g,p(a,.54,.04),p(c,.54,.04),p(c,.32,.08),p(a,.32,.08),co);
  quad(g,p(a,.54,.04),p(a,.61,-.31),p(c,.61,-.31),p(c,.54,.04),co.clone().multiplyScalar(.8));
  face(b,[0,.02,.072],p(a,.325,.077),p(c,.325,.077),C(0x353b38));
 }
 box(g,0,-.03,-.13,1.15,.11,.74,0x757c6d);
 putMesh(m,g,pose({x,y,z,angle,sx:s,sy:s,sz:s}));putMesh(m,b,pose({x,y,z,angle,sx:s,sy:s,sz:s}));
}
const shades={grass:C(0x84964f),warm:C(0x98a55e),forest:C(0x657b55),rock:C(0x778277),sand:C(0xbcaf86),wet:C(0xa49470),road:C(0xc6ab79)};
function tint(x,z,t,shade){
 const f=.5+.25*Math.sin(x*.43+z*.51)+.25*Math.cos(x*.78-z*.22);
 const path=(1-sm(.08,.62,t.path+(f-.5)*.13))*(.73+.18*f);
 const beach=Math.max(t.sand*.87,1-sm(.31,.91,t.land));
 const col=shades.grass.clone().lerp(shades.warm,f*.72)
  .lerp(shades.forest,t.forest*.76).lerp(shades.rock,Math.max(t.rock*.78,sm(1.5,3,t.level)*.59))
  .lerp(shades.sand,beach*.82).lerp(shades.wet,beach*.20)
  .lerp(shades.road,path).multiplyScalar(shade*(.96+.085*f));
 return {col,soil:Math.max(path,beach*.60)};
}
function buildLand(scene){
 const [ox,oz]=ISLAND_ORIGIN,[sx,sz]=ISLAND_GRID,n=80*ISLAND_DIV,g=meshData(),soil=[],forest=[],rock=[],V=[];
 // Samples align exactly with islandHeight(). Land ends below sea instead
 // of leaving a square cliff edge at the atlas boundary.
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const x=ox+i*sx,z=oz+j*sz,t=islandSample(x,z),y=t.y;
  V.push({p:[x,y,z],t});
 }
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const a=V[j*(n+1)+i],dx=V[j*(n+1)+Math.min(i+1,n)].p[1]-V[j*(n+1)+Math.max(i-1,0)].p[1],
   dz=V[Math.min(j+1,n)*(n+1)+i].p[1]-V[Math.max(j-1,0)*(n+1)+i].p[1];
  Object.assign(a,tint(a.p[0],a.p[2],a.t,1+.13*Math.tanh(dx*.65-dz*.85)));
   const t=a.t,vegetation=forestSurface({density:t.forest,road:1-sm(.12,.85,t.path),protectedLand:t.y<ISLAND_SEA+.15?1:Math.max(t.sand,t.rock*.85,1-t.land),moisture:.55});
   const finish=naturalBedrock({x:a.p[0],z:a.p[2],y:t.y,dx:dx/(2*sx),dz:dz/(2*sz),road:t.path,shore:Math.max(0,t.land-.12)*4,forest:vegetation.forest,soil:a.soil,protectedLand:t.y<ISLAND_SEA+.15?1:Math.max(t.sand,1-t.land),moisture:.55,color:a.col});
   a.col=finish.color;a.soil=finish.soil;a.forest=finish.forest;a.rock=finish.rock;
 }
 function tri(a,b,c){
  for(const d of [a,b,c]){g.p.push(...d.p);g.c.push(d.col.r,d.col.g,d.col.b);soil.push(d.soil);forest.push(d.forest);rock.push(d.rock);}
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=j*(n+1)+i,a=V[k],b=V[k+1],c=V[k+n+2],d=V[k+n+1];
  if(Math.max(a.p[1],b.p[1],c.p[1],d.p[1])<ISLAND_SEA-.01)continue;
  tri(a,c,b);tri(a,d,c);
 }
 const o=mesh(g,'hanagasumino-return-land',groundFinishMaterial({forest:true,bedrock:true}));
 o.geometry.setAttribute('forestCover',new T.Float32BufferAttribute(forest,1));
 o.geometry.setAttribute('bedrockPaint',new T.Float32BufferAttribute(rock,1));
 o.geometry.setAttribute('soilPaint',new T.Float32BufferAttribute(soil,1));o.userData.surface=true;scene.add(o);
}
function buildWater(scene,atmosphere,soft){
 const g=meshData();
 // Same palette as the other region's sea. Geometry spans the whole camera
 // horizon; the canonical island is the only exposed land in this stage.
 for(let z=-125;z<125;z+=4.5)for(let x=-155;x<155;x+=4.5){
  const t=islandSample(x+2.25,z+2.25),depth=t.land>.16?Math.max(0,(1-t.land)*7):t.shore>.1?6:28;
  quad(g,[x,ISLAND_SEA,z],[x,ISLAND_SEA,z+4.5],[x+4.5,ISLAND_SEA,z+4.5],[x+4.5,ISLAND_SEA,z],waterTint('sea',depth,x,z));
 }
 const sea=mesh(g,'hanagasumino-return-water',soft?flat:createSeaWater());if(!soft)paintSeaShore(sea,islandHeight,ISLAND_SEA);scene.add(sea);
 const a=[],q=meshData();
 // Only shore glints and a few open-water lines, batched into one dynamic mesh.
 for(let i=0;i<(atmosphere?1000:350);i++){
  const x=-48+rnd(i,18)*96,z=-34+rnd(i,19)*68,t=islandSample(x,z);
  if(t.land>.36||t.land<.012&&t.shore<.12&&rnd(i,37)<.88)continue;
  const w=.18+rnd(i,8)*.74;
  a.push({x,z,w,phase:rnd(i,81)*6.28});
  face(q,[x,ISLAND_SEA+.01,z],[x+w,ISLAND_SEA+.01,z],[x+w*.44,ISLAND_SEA+.01,z+.043],C(0xc7e1c9));
 }
 const rip=mesh(q,'hanagasumino-water-glints',new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.45,side:T.DoubleSide,depthWrite:false}));
 rip.frustumCulled=false;scene.add(rip);
 const pos=rip.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage);
 return t=>{for(let i=0;i<a.length;i++){const p=a[i],w=p.w*(.68+.32*Math.sin(t*.8+p.phase)**2),x=p.x+Math.sin(t*.32+p.phase)*.1,z=p.z+Math.sin(t*.27+p.phase)*.07;pos.setXYZ(i*3,x,ISLAND_SEA+.014,z);pos.setXYZ(i*3+1,x+w,ISLAND_SEA+.014,z-.015);pos.setXYZ(i*3+2,x+w*.45,ISLAND_SEA+.014,z+.042);}pos.needsUpdate=true;};
}
function routeClearance(){
 const cells=new Set();
 for(const key of ['home','homePort','shiomachi','kozuene','originalForest','falls','cave','tunnelEast','hotspring','fox']){
  const path=coreRoute(key==='hotspring'||key==='fox'?targets.tunnelWest.cell:targets.shrine.cell,targets[key].cell)??[];
  for(const [i,j] of path)cells.add(i+':'+j);
 }
 return cells;
}
function landmarks(scene,m,solids){
 const reserved=[],foregroundRanges=[];
 const place=(id,draw)=>{const start=m.p.length/3,result=draw();foregroundRanges.push({id:id+'-'+foregroundRanges.length,start,count:m.p.length/3-start});return result;};
 const avoid=(x,z,r)=>reserved.push({x,z,r});
 const village=(p,styles)=>{
  // Use the three canonical settlement centers; a cluster is a field-scale
  // landmark (not a fake local map entrance), north/south adjusted according
  // to the original touch strip.
  const s=p.center,base={x:s.x+.54,z:s.z+.35};
  const offsets=[[-.58,.34,.34],[.52,.34,.32],[.0,.99,.31]];
  for(let i=0;i<offsets.length;i++){
   const [x0,z0,k]=offsets[i],x=base.x+x0,z=base.z+z0;
   if(islandSample(x,z).land<.57)continue;
   solids.push(place('house',()=>house(m,x,z,k,styles[i%styles.length])));
  }
  avoid(base.x,base.z,1.48);
 };
 village(ISLAND_LANDMARKS.home,['inn','tea','fisher']);
 village(ISLAND_LANDMARKS.shiomachi,['fisher','home','inn']);
 village(ISLAND_LANDMARKS.kozuene,['plaster-home','tea','inn']);
 const main=ISLAND_LANDMARKS.shrine.center,mx=main.x-.25,mz=main.z;
 const wy=groundAtFoot(mx,mz,1.0,1.42),light=shrine(scene,mx,mz,wy,.78,true,Math.PI/2);
 foundation(m,mx,mz,1.1,1.5,wy);solids.push({x:mx,z:mz,rx:.43,rz:.62});
 // At the head of the canonical strip a small torii marks the actual mirror.
 const tx=mx+.89,tz=mz;
 const gate=meshData();torii(gate,0,0,0,.68,true);place('torii',()=>putMesh(m,gate,pose({x:tx,y:islandHeight(tx,tz),z:tz,angle:Math.PI/2})));
 avoid(mx,mz,1.65);
 const fox=ISLAND_LANDMARKS.fox.center,fx=fox.x+.39,fz0=fox.z;
 const fy=groundAtFoot(fx,fz0,1.35,1.0);
 shrine(scene,fx,fz0,fy,.76,false,Math.PI);foundation(m,fx,fz0,1.4,1.,fy);
 place('torii',()=>torii(m,fx,fz0-.90,islandHeight(fx,fz0-.90),.68,true));solids.push({x:fx,z:fz0,rx:.60,rz:.41});avoid(fx,fz0,1.55);
 const cove=ISLAND_LANDMARKS.homePort.center;
 solids.push(place('house',()=>house(m,cove.x-.65,cove.z,.33,'home')));avoid(cove.x-.65,cove.z,1.1);
 const spring=ISLAND_LANDMARKS.hotspring.center;
 solids.push(place('house',()=>house(m,spring.x+.6,spring.z+.6,.36,'inn')));avoid(spring.x+.6,spring.z+.6,1.1);
 const forest=ISLAND_LANDMARKS.originalForest.center;
 place('torii',()=>torii(m,forest.x,forest.z+.39,islandHeight(forest.x,forest.z+.39),.72,true));avoid(forest.x,forest.z,.75);
 for(const [name,cell] of data.restStops){
  const p=cp(cell),x=p.x,z=p.z-.78;
  if(islandSample(x,z).land>.58){solids.push(place('house',()=>house(m,x,z,.30,'tea')));avoid(x,z,.88);}
 }
 for(const id of ['cave','tunnelEast','tunnelWest']){
  const p=ISLAND_LANDMARKS[id].at;
  // Face each entrance toward its original approach, leaving the interaction
  // position clear even if the neighboring tile is a steep mountain.
  const z=p.z-(id==='tunnelWest'?0:.64),x=p.x+(id==='tunnelWest'?.78:0),angle=id==='tunnelWest'?-Math.PI/2:0;
  place('cave-mouth',()=>cave(m,x,z,islandHeight(x,z),.95,angle));avoid(x,z,.9);
  solids.push({x,z,rx:.42,rz:.24,angle});
 }
 // Canonical North/South bridge: three cells, physical solid deck, no river walk.
 const b=ISLAND_BRIDGE,y=b.y;
 box(m,b.x,y-.10,b.z,b.rx*2,.10,b.rz*2,0x927452);
 for(let i=0;i<17;i++)box(m,b.x,y-.027,b.z-b.rz+(i+.5)*b.rz*2/17,b.rx*1.99,.026,b.rz*2/17-.01,i%3===0?0xa08056:0x94754f);
 for(const s of [-1,1])for(let n=0;n<4;n++){
  const z=b.z-b.rz+.08+n*(b.rz*2-.16)/3,x=b.x+s*(b.rx-.055);
  box(m,x,y,z,.088,.38,.088,0x7d5e42);
  if(n<3)box(m,x,y+.25,z+(b.rz*2-.16)/6,.067,.073,(b.rz*2-.16)/3,0x856748);
 }
 avoid(b.x,b.z,1.7);
 return {reserved,light,foregroundRanges};
}

function waterfall(scene){
 // The canonical 龙神の滝 falls tile cluster straddles the eastern lip of
 // the high western bank. Follow the measured slope, not a floating drop.
 const from=cp([64,17]),g=meshData(),foam=meshData(),streaks=[];
 const width=.49,L=1.48;
 const at=(t,u)=>{const x=from.x-.12+L*t,z=from.z+.12+t*.08+u*width;
  return [x,Math.max(ISLAND_SEA+.025,islandHeight(x,z)+.032),z];};
 for(let k=0;k<15;k++)for(let j=0;j<5;j++){
  const a=k/15,b=(k+1)/15,l=(j/5-.5),r=((j+1)/5-.5);
  quad(g,at(a,l),at(b,l),at(b,r),at(a,r),C([0x8db9b4,0xafd2c5,0xd2e6d4,0xb4d3c7,0x8fb9b5][j]));
 }
 for(let i=0;i<14;i++){
  const x=from.x+L*.78+rnd(i,13)*.6,z=from.z+(rnd(i,14)-.5)*.72;
  face(foam,[x,ISLAND_SEA+.03,z],[x+.10+rnd(i,18)*.17,ISLAND_SEA+.03,z-.02],[x+.11,ISLAND_SEA+.03,z+.035],C(0xe2ecda));
 }
 scene.add(mesh(g,'hanagasumino-canonical-waterfall',flat),mesh(foam,'hanagasumino-waterfall-foam',new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.64,side:T.DoubleSide,depthWrite:false})));
 const detail=meshData();
 for(let i=0;i<15;i++){const t=rnd(i,48),u=(rnd(i,44)-.5)*.80;streaks.push({t,u});face(detail,at(t,u),at(Math.min(1,t+.08),u),at(Math.min(1,t+.05),u+.018),C(0xf2f6de));}
 const streakMesh=mesh(detail,'hanagasumino-waterfall-streaks',new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}));
 streakMesh.frustumCulled=false;scene.add(streakMesh);
 const pos=streakMesh.geometry.attributes.position;
 return t=>{for(let i=0;i<streaks.length;i++){const {t:p,u}=streaks[i],k=(p+t*.76)%1;
  [at(k,u),at(Math.min(1,k+.09),u),at(Math.min(1,k+.05),u+.022)].forEach(([x,y,z],j)=>pos.setXYZ(i*3+j,x,y+.015,z));
 }pos.needsUpdate=true;};
}
function stairs(scene){
 const g=meshData();
 for(const s of ISLAND_STAIRS){
  const dz=(s.z1-s.z0)/s.n;
  for(let i=0;i<s.n;i++){
   const y=stairTread(s,i),z=s.z0+(i+.5)*dz;
   const lower=Math.min(y-.09,stairTread(s,Math.min(i+1,s.n-1))-.075,stairTread(s,Math.max(i-1,0))-.075);
   box(g,s.x,lower,z,s.half*2,Math.max(.08,y-lower),dz-.008,i%3===0?0xb0aa96:0x9e9d8a);
   // Continuous, irregular stone cheeks make a recognizable flight of stairs.
   for(const side of [-1,1]){
    const x=s.x+side*(s.half+.035);
    box(g,x,Math.min(lower,islandSample(x,z).y-.05),z,.12,Math.max(.09,y+.075-Math.min(lower,islandSample(x,z).y-.05)),dz-.005,0x8d8d7b);
   }
  }
 }
 scene.add(mesh(g,'hanagasumino-canonical-stone-stairs',cel));
}
function buildForest(scene,soft,reserved,solids){
 const clear=routeClearance(),trees=[],rocks=[];
 // The 705 trees are imported hints rather than an invented forest map.
 // Use deterministic smaller clusters + the shared painted foliage library;
 // preserve canonical walk corridors and keep trunk collisions off them.
 for(const [i,o] of data.objects.entries()){
  const [kind,foot]=o;if(kind!=='newTrees'&&kind!=='newMountainLarge'&&kind!=='newMountainSmall')continue;
  const [ci,cj]=foot[0],p=cp(foot[0]),site=islandSample(p.x,p.z);
  if(site.land<.66||reserved.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r))continue;
  if(kind==='newTrees'){
   if(clear.has(ci+':'+cj)||site.path<.85||rnd(i,3)<(soft?.59:.34))continue;
   let x=p.x+(rnd(i,6)-.5)*.38,z=p.z+(rnd(i,8)-.5)*.22;
   if(trees.some(q=>Math.hypot(x-q.x,z-q.z)<.90))continue;
   const sz=1.58+rnd(i,11)*1.26,typ=site.forest>.56?['cedar','pine','cedar','maple'][i%4]:['amber','maple','pine'][i%3];
   trees.push({kind:typ,x,z,y:islandHeight(x,z)-.03,sx:sz*.96,sy:sz,sz:sz*.94,angle:rnd(i,26)*6.28,tone:.87+rnd(i,17)*.23});
   if(!openCell(ci,cj)||site.path>1.18)solids.push({x,z,rx:sz*.09,rz:sz*.09,natural:true});
  }else if(site.rock>.34&&site.path>1.35&&rnd(i,46)<.73){
   const s=.72+rnd(i,31)*1.06;
   rocks.push({kind:'bank',x:p.x,z:p.z,y:islandHeight(p.x,p.z)-.26,sx:s,sy:s*.8,sz:s*.95,angle:rnd(i,5)*6.28,tone:.94});
   if(!openCell(ci,cj))solids.push({x:p.x,z:p.z,rx:s*.54,rz:s*.51,natural:true});
  }
 }
 const woodland=regionalWoodland(trees,scene.userData.regionalTreeAtlas,'hanagasumino-return-forest',{height:islandHeight,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:scene.userData.regionalTreeVolume?islandRoadDistance:undefined})
  ??makeForestCards(trees,scene.userData.natureCards,'hanagasumino-return-forest')
  ??placeLibrary(inkTreeLibrary(soft,true),trees,soft,'hanagasumino-return-forest');
 woodland.userData.natureCanopies=trees;scene.add(woodland,placeLibrary(inkRockLibrary(),rocks,soft,'hanagasumino-return-rocks'));
}
export function buildHanagasumino(scene,soft,ink,atmosphere=true){
 const solids=[],objects=meshData();
 scene.background=C(0xd6e8e0);scene.fog=new T.FogExp2(0xc5dbd4,.0109);scene.userData.ink=ink;
 mountDaylightSky(scene,soft);
 const sky=new T.HemisphereLight(0xfff7e2,0x66795c,1.18),sun=new T.DirectionalLight(0xffebc9,1.40);
 sun.position.set(-26,40,31);scene.add(sky,sun);
 buildLand(scene);
 const water=buildWater(scene,atmosphere,soft),falls=waterfall(scene);
 const {reserved,light,foregroundRanges}=landmarks(scene,objects,solids);
 const landmarkMesh=mesh(objects,'hanagasumino-return-landmarks',cel);scene.add(landmarkMesh);stairs(scene);buildForest(scene,soft,reserved,solids);
 const landmarkFade=createBatchedForegroundClearance(foregroundRanges.map(({id,start,count})=>({id,ranges:[{source:landmarkMesh,start,count}]})),{soft});
 const shrineFade=createForegroundClearance(['hanagasumino-water-mirror','hanagasumino-fox-shrine'].map(name=>scene.getObjectByName(name)).filter(Boolean),{soft});
 let last=-1;
 function update(t,_opened,_camera,_hero){
  const targets=scene.userData.foregroundTargets??(_hero?[_hero]:[]),clock=scene.userData.foregroundClock??t;
  landmarkFade(clock,_camera,targets,islandHeight);shrineFade(clock,_camera,targets,islandHeight);
  if(last>=0&&Math.abs(t-last)<.075)return;last=t;water(t);falls(t);
  if(light)light.material.opacity=.45+.13*Math.sin(t*1.22);
 }
 update(0);
 return {height:islandHeight,obstacles:buildObstacleIndex(solids),castPositions:[],update};
}
