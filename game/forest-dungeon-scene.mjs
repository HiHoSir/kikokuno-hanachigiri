import {contactShadeIndex,buildingContact,rockContact} from './contact-light.mjs';
import {riparianScatter,riparianPebbles,mountRiparian} from './riparian-nature.mjs?v=riparian1';
// Three.js local forest, exact authored path / collision geometry in forest-dungeon-layout.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=forestDungeon1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=cameraClear1';
import {inkTreeLibrary} from './ink-world.mjs?v=cameraClear1';
import {mountSettlementDaylight} from './local-settlement-light.mjs?v=settlementPolish1';
import {mountDaylightSky,bindDaylightWater} from './daylight-sky.mjs?v=waterSky1';
import {createRegionalWater,paintRegionalDepth,updateRegionalWater} from './sawane-water-surface.mjs?v=waterPresence2';
import {waterFinish} from './nature-polish.mjs?v=waterSky1';
import {windPaintedPlants} from './wind-painted-plants.mjs?v=natureAir1';
import {createCoastalWind} from './coastal-wind.mjs?v=windWeather1';
import {addUnderstory} from './nature-craft.mjs?v=rockPaint1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=cameraClear1';
import {buildSacredYakusugi} from './sacred-yakusugi.mjs?v=compactVillage2';
import {mountSacredHokora} from './forest-landscape-scene.mjs?v=forestDungeon1';
import {FOREST_DUNGEON as D,FOREST_SANCTUM as S,FOREST_LOCAL_GATES as G,FOREST_LOCAL_POINTS as P,FOREST_CACHES,forestLocalZone,forestLocalRoad,forestLocalGround,forestLocalHeight,forestLocalTerrain,forestLocalStream,forestBridgeCoordinates,forestLocalWalkable} from './forest-dungeon-layout.mjs?v=forestDungeon1';
const C=n=>new T.Color(n),rand=(i,j)=>{const n=Math.sin(i*91.7+j*35.25)*43758.3;return n-Math.floor(n);},s=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const mat=celMaterial({vertexColors:true,side:T.DoubleSide});
const quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
const mesh=(g,name)=>{const m=new T.Mesh(geometryFor(g),mat);m.name=name;return m;};
function box(g,x,y,z,w,h,d,c){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],v=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[v[0],y+h,v[2]],E=[e[0],y+h,e[2]];for(const [p,q,r,t,f] of [[A,E,D,B,1.08],[a,b,B,A,.77],[b,v,D,B,.89],[v,e,E,D,1],[e,a,A,E,.84]])quad(g,p,q,r,t,C(c).multiplyScalar(f));}
function mountGround(scene,L,soft){
 const b=L.bounds,minX=b.minX-9,maxX=b.maxX+9,minZ=b.minZ-9,maxZ=b.maxZ+9,Nx=Math.ceil((maxX-minX)/.40),Nz=Math.ceil((maxZ-minZ)/.40),p=[],rgb=[],soil=[],cover=[],dryCover=[],rock=[],indices=[];
 const shade=contactShadeIndex([...L.trees.map(t=>({x:t.x,z:t.z,rx:t.r+.07,rz:t.r+.07,spread:.55,strength:.24})),...L.boulders.map(rockContact),...(L.props??[]).map(buildingContact),...(L===D?FOREST_CACHES.map(buildingContact):[{x:L.tree.x,z:L.tree.z,rx:2.8,rz:2.5,spread:1.4,strength:.26}])]);
 for(let j=0;j<=Nz;j++)for(let i=0;i<=Nx;i++){
  const x=minX+(maxX-minX)*i/Nx,z=minZ+(maxZ-minZ)*j/Nz,t=forestLocalTerrain(L.id,x,z),y=t.ground,noise=rand(i,j),trail=1-s(.90,1.52,t.road+.15*(noise-.5)),dry=t.plantation*(1-trail),wet=t.water?1:0;
  const col=C(0x778d4d).lerp(C(0xa9c675),t.gap*.68).lerp(C(0x514435),dry*.98).lerp(C(0xc3a377).lerp(C(0x806a49),t.plantation*.74),trail*.93).lerp(C(0x77775a),wet*.7);if(L===D&&!wet)col.lerp(C(0x5a6245),(1-s(.87,1.8,forestLocalStream(x,z).d))*.44);
  const dx=forestLocalGround(L.id,x+.35,z)-forestLocalGround(L.id,x-.35,z),dz=forestLocalGround(L.id,x,z+.35)-forestLocalGround(L.id,x,z-.35),slope=Math.hypot(dx,dz)/.7,edge=s(.9,2.1,slope);
  col.lerp(C(0x757665),edge*.63).multiplyScalar((.92+.15*noise+.065*Math.max(-1,Math.min(1,(dx-dz))))*shade(x,z));
  p.push(x,y,z);rgb.push(col.r,col.g,col.b);soil.push(Math.max(trail,dry*.90));cover.push((1-trail)*(.62+.09*(1-dry)));dryCover.push(dry);rock.push(edge);
  const k=j*(Nx+1)+i;if(i<Nx&&j<Nz)indices.push(k,k+Nx+1,k+1,k+1,k+Nx+1,k+Nx+2);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('soilPaint',new T.Float32BufferAttribute(soil,1));g.setAttribute('forestCover',new T.Float32BufferAttribute(cover,1));g.setAttribute('dryForestCover',new T.Float32BufferAttribute(dryCover,1));g.setAttribute('bedrockPaint',new T.Float32BufferAttribute(rock,1));g.setIndex(indices);g.computeVertexNormals();
 const m=new T.Mesh(g,soft?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):groundFinishMaterial({forest:true,bedrock:true,dryForest:true}));m.name=L.id+'-ground';scene.add(m);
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
 // Straight textured cedar trunks and real foliage spray cards. The canopy
 // begins high enough to leave a genuinely thin, dim forest floor.
 if(plantation.length){
  const group=new T.Group();group.name='forest-plantation';scene.add(group);
  const loader=typeof document!=='undefined'?new T.TextureLoader():null;
  const bark=loader?.load(new URL('./assets/sacred-cedar-bark.webp?v=compactVillage2',import.meta.url).href),sprig=loader?.load(new URL('./assets/sacred-cedar-sprig.webp?v=compactVillage2',import.meta.url).href);
  if(bark){bark.colorSpace=T.SRGBColorSpace;bark.wrapS=bark.wrapT=T.RepeatWrapping;}if(sprig)sprig.colorSpace=T.SRGBColorSpace;
  const trunkMat=celMaterial({color:0x84715c,map:bark??null}),leafMat=new T.MeshBasicMaterial({map:sprig??null,color:0x9aa682,alphaTest:.30,side:T.DoubleSide});
  const trunkGeo=new T.LatheGeometry([new T.Vector2(1.32,-.50),new T.Vector2(1.04,-.48),new T.Vector2(.90,-.43),new T.Vector2(.79,-.23),new T.Vector2(.60,.1),new T.Vector2(.33,.5)],14),leafGeo=new T.PlaneGeometry(1,1),cells=new Map(),matrix=new T.Matrix4(),rot=new T.Quaternion(),pos=new T.Vector3(),scale=new T.Vector3();
  for(const t of plantation){const i=Math.floor(t.x/9),j=Math.floor(t.z/9),k=i+','+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t);}
  for(const [key,list] of cells){const trunk=new T.InstancedMesh(trunkGeo,trunkMat,list.length),leaf=new T.InstancedMesh(leafGeo,leafMat,list.length*18);let n=0;
   for(const [i,t] of list.entries()){
    const h=t.sy,r=t.r*1.1;
    pos.set(t.x,t.y+h/2-.03,t.z);rot.setFromAxisAngle(new T.Vector3(0,1,0),t.angle);scale.set(r,h,r);matrix.compose(pos,rot,scale);trunk.setMatrixAt(i,matrix);
    for(let tier=0;tier<3;tier++)for(let k=0;k<6;k++){const a=k*Math.PI/3+t.angle+tier*.39,rad=(.91-tier*.26)*t.sx*(.33+.16*rand(i,k)),wide=(1.12-tier*.20)*t.sx*(.78+.42*rand(k,i+7)),up=h*(.51+.13*rand(i,11)+tier*.16)+.16*rand(i,k);
     pos.set(t.x+Math.cos(a)*rad,t.y+up,t.z+Math.sin(a)*rad);rot.setFromEuler(new T.Euler(-.55+.12*Math.sin(k),a+Math.PI/2,.05*Math.sin(i+k),'YXZ'));scale.set(wide,wide*.43,1);matrix.compose(pos,rot,scale);leaf.setMatrixAt(n,matrix);leaf.setColorAt(n,C(0xffffff).lerp(C(0xadb291),.14+.38*rand(i,k+tier*9)));n++;}
   }
   trunk.computeBoundingSphere();leaf.computeBoundingSphere();trunk.name='cedar-trunks-'+key;leaf.name='cedar-sprays-'+key;group.add(trunk,leaf);
  }
 }
 const real=new T.Group();real.name='forest-bright-gap';const cells=new Map();for(const t of natural){const key=Math.floor(t.x/12)+','+Math.floor(t.z/12);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(t);}
 for(const [key,list] of cells){const w=regionalWoodland(list,atlas,'forest-natural-'+key,{height,volumeDistance:(x,z)=>review===true?0:review==='far'?Infinity:forestLocalRoad(L.id,x,z),volumeBudget:review==='far'?0:2,boughAtlas:scene.userData.regionalBoughAtlas})??placeLibrary(inkTreeLibrary(true,false,true),list.map(t=>({...t,kind:t.outer?t.kind+'-far':t.kind})),false,'forest-natural-'+key);real.add(w);}scene.add(real);
}
function oldWork(scene,L,height){
 const root=new T.Group();root.name='forest-old-work-site';const g=meshData();
 for(const p of L.props){const y=height(p.x,p.z);
 if(p.id==='old-workshop'){
  box(g,p.x,y-.04,p.z,p.w,.22,p.d,0x79786c);for(const dx of [-.8,.8])for(const dz of [-.58,.58])box(g,p.x+dx,y,p.z+dz,.13,1.46,.13,0x77583e);
  box(g,p.x,y+.22,p.z-.58,p.w,.94,.11,0x876647);for(const side of [-1,1])quad(g,[p.x-1.11,y+1.44,p.z+side*.91],[p.x+1.11,y+1.44,p.z+side*.91],[p.x+1.11,y+1.89,p.z],[p.x-1.11,y+1.89,p.z],C(0x6f7656));
 }else if(p.id==='fallen'){
  // Naturally fallen timber, tapered with painted bark and irregular moss
  // on its upper surface; its axis lies on the physical bank.
  const tex=typeof document!=='undefined'?new T.TextureLoader().load(new URL('./assets/sacred-cedar-bark.webp?v=compactVillage2',import.meta.url).href):null;if(tex)tex.colorSpace=T.SRGBColorSpace;
  const bark=celMaterial({color:0xe5d8c0,map:tex??null,vertexColors:true}),end=celMaterial({color:0xab936e,vertexColors:true});
  const A=new T.Vector3(p.x,height(p.x,p.z-p.d/2)+.11,p.z-p.d/2),B=new T.Vector3(p.x,height(p.x,p.z+p.d/2)+.20,p.z+p.d/2),axis=B.clone().sub(A),geo=new T.CylinderGeometry(.28,.17,axis.length(),18,5);
  const col=[],pos=geo.attributes.position;for(let i=0;i<pos.count;i++){const top=pos.getX(i),along=pos.getY(i),moss=top>.025&&Math.sin(along*4.8+pos.getZ(i)*15)>.0;const c=C(moss?0xa4b780:0xe5dbca);col.push(c.r,c.g,c.b);}geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const log=new T.Mesh(geo,[bark,end,end]);log.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());log.position.copy(A.clone().add(B).multiplyScalar(.5));root.add(log);
  for(let i=0;i<3;i++){const z=p.z-p.d*.40+.62*i,x=p.x+(i%2?.11:-.12),r=.049+i*.012,twig=new T.Mesh(new T.CylinderGeometry(.018,r,.40,7),celMaterial({color:0x776146,map:tex??null}));twig.rotation.z=(i%2?-.80:.85);twig.position.set(x,height(p.x,z)+.26,z);root.add(twig);}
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
 mountGround(scene,L,soft);mountForestWood(scene,L,soft,atlas,ground);if(L.boulders.length)scene.add(placeLibrary(inkRockLibrary(),L.boulders,false,'forest-local-slope-rocks'));
 const wind=createCoastalWind(soft),roots=[],plants=[],rocks=[],setHandled=L===D?mountCaches(scene,height):()=>{};
 if(L===D){mountBridges(scene,L);const work=oldWork(scene,L,height);roots.push(work.getObjectByName('forest-old-work-shelter'));}
 else{const tree=buildSacredYakusugi(L.sacred,p=>ground(p.x,p.z));scene.add(tree);roots.push(tree);const lantern={x:L.shrine.x+1.42,z:L.shrine.z+.69,width:.49,depth:.47};roots.push(mountSacredHokora(scene,L.sacred,lantern,p=>ground(p.x,p.z)));}
 for(let i=Math.floor(L.bounds.minX/.9);i<=L.bounds.maxX/.9;i++)for(let j=Math.floor(L.bounds.minZ/.9);j<=L.bounds.maxZ/.9;j++){
  const x=(i+.18+.64*rand(i,j))*.9,z=(j+.18+.64*rand(j,i))*.9,t=forestLocalTerrain(zone,x,z);
  if(t.road<1.35||t.water||!forestLocalWalkable(zone,x,z,.15)||rand(i+13,j)<(.57+.37*t.plantation-.40*t.gap))continue;
  const n=rand(i+53,j),h=.21+.46*n; if(n>.90)rocks.push({x,z,y:ground(x,z)-.035,kind:'moss',sx:h*.55,sy:h*.3,sz:h*.47,angle:n*6.28});
  else plants.push({x,z,y:ground(x,z)-.013,kind:['fern','sorrel','shrub'][Math.floor(rand(i,j+12)*3)],h,seed:n*6.28});
 }
 if(rocks.length)scene.add(placeLibrary(inkRockLibrary(),rocks,false,'forest-local-pebbles'));
 // Split plant patches into bounded batches. The existing herb atlas and wind
 // shader are shared with the lakeside villages.
 for(let i=0;i<plants.length;i+=150){const m=windPaintedPlants(plants.slice(i,i+150),scene.userData.regionalHerbAtlas,wind,'forest-herbs-'+i,150);if(m)scene.add(m);}
 if(!scene.userData.regionalHerbAtlas){const pockets=(L===D?[[P.gap.x,P.gap.z,2.4,2.8,40,'fern'],[P.falls.x-1,P.falls.z,1.6,1.9,24,'fern']]:[[-6,0,1.6,3,24,'fern'],[6,4,2,2,24,'fern']]);addUnderstory(scene,pockets,(x,z)=>forestLocalWalkable(zone,x,z,.22)&&forestLocalRoad(zone,x,z)>1.23?height(x,z):NaN,soft);}
 if(L===D){const b=L.bounds,sample=(x,z)=>{const t=forestLocalTerrain(L.id,x,z),r=forestLocalStream(x,z).d;return {clear:r>.88&&r<2.10&&!t.bridge&&t.road>1.55,rootClear:!t.bridge&&t.road>1.4,ground:t.ground,waterLow:t.waterLevel,waterHigh:t.waterLevel};};const rows=riparianScatter({bounds:[b.minX,b.maxX,b.minZ,b.maxZ],sample,seed:64,limit:95,soft,spacing:.81});mountRiparian(scene,rows,soft,'forest-local-reeds',riparianPebbles(rows,sample,48));}
 const material=L===D?mountBrook(scene,L):null,source=L===D?mountSpringSource(scene,L):null;bindDaylightWater(scene);
 const clear=createForegroundClearance(roots,{soft}),obstacles={blocks(_ox,_oz,x,z,r=.16){return !forestLocalWalkable(zone,x,z,r);}};
 return {height,obstacles,spawnObstacles:obstacles,castPositions:[],residentPositions:new Map(),isResolved:()=>true,forestLocal:true,setHandled,
 update(t,_opened,cam,hero){if(material)updateRegionalWater(material,t,true);if(source)updateRegionalWater(source,t,true);if(hero&&cam){clear(t,cam,scene.userData.foregroundTargets??[hero],height);wind.update(t,hero);}}};
}
