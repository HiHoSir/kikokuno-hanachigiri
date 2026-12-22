import {EARTH_WORLD_GATE} from './earth-journey.mjs?v=earthChapter1';
import {FAR_WORLD} from './lake-voyage.mjs';
import {addRegionalUnderstory,addRegionalForestDepth} from './sawane-regional-planting.mjs?v=sawaneRegions1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=fieldVolume1';
import {regionalWaterQuad} from './sawane-regional-water.mjs?v=sawaneRegions1';
import {waterFinish,addMeadowPockets} from './nature-polish.mjs?v=nature1';
import {roadFace,pathPaint} from './nature-craft.mjs?v=nature2';
import {PASS_OUTCROPS} from './mountain-pass.mjs?v=rockpass1';
import {addHanagasumino} from './hanagasumino.mjs?v=lakeDivide1';
import {buildOverlandNature} from './overland-nature.mjs?v=lakeDivide1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData,inkRockLibrary,placeLibrary} from './ink-props.mjs';
import {makeForestCards} from './tree-cards.mjs?v=treeFacing1';
import {inkTreeLibrary} from './ink-world.mjs?v=treeFacing1';
import {celMaterial} from './toon.mjs';
import {buildObstacleIndex} from './walk-obstacles.mjs';
import {SEA,LAKE,geography,deepLake,shore,overlandGrid,overlandFloor,overlandOrigin,VILLAGE_GATE,OVERLAND_PASS,RETURN_FARM,divideX} from './overland.mjs?v=lakeDivide1';
const col=x=>new T.Color(x),C=n=>Math.max(0,Math.min(1,n));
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
   if(t.s<1.72||t.l<.45||t.pass.taper>.25||Math.min(t.road,t.east,t.side)<1.78||kind==='damp'&&t.l>3.2)continue;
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
function hamletHouse(g,x,y,z,w,d,h,k,t,foot=.36,regional=false){
 box(g,x,y-foot,z,w+.09,foot+.01,d+.10,0x888272);
 box(g,x,y,z,w,h,d,k);
 box(g,x+w*.19,y,z+d*.5+.014,w*.21,h*.65,.047,0x6d4b39);
 for(const f of [-1,1])box(g,x+f*(w*.5-.026),y,z+d*.5+.031,.071,h+.03,.054,0x695241);
 const r=y+h+w*.35,F=z+d*.5+.16,B=z-d*.5-.16,e=y+h,l=x-w*.5-.2,rr=x+w*.5+.2;
 Q(g,[l,e,F],[l,e,B],[x,r,B],[x,r,F],col(t));
 Q(g,[x,r,F],[x,r,B],[rr,e,B],[rr,e,F],col(t).multiplyScalar(.82));
 face(g,[x-w*.5,e,z+d*.5],[x+w*.5,e,z+d*.5],[x,r,z+d*.5],col(k).multiplyScalar(.84));
 face(g,[x+w*.5,e,z-d*.5],[x-w*.5,e,z-d*.5],[x,r,z-d*.5],col(k).multiplyScalar(.76));
 box(g,x,r-.035,z,.090,.074,d+.39,0x65564a);
 if(regional){
  const trim=col(0x584834);
  for(const s of [-1,1]){
   const X=s<0?l:rr;
   Q(g,[X,e+.026,F],[X,e+.026,B],[X,e-.039,B],[X,e-.039,F],trim);
   Q(g,[x,r+.011,F+.014],[X,e+.017,F+.014],[X,e-.054,F+.014],[x,r-.052,F+.014],trim);
  }
  for(const shift of [-.17,.17]){
   const X=x+shift*w,Y=r+(e-r)*Math.abs(X-x)/(rr-x);
   box(g,X,Y-.007,z,.026,.015,d+.28,0x73624a);
  }
  box(g,x-w*.16,y+h*.33,z+d*.5+.027,w*.13,h*.25,.035,0x5d5442);
 }
}
function littleGate(g,x,y,z,w,k){
 for(const s of [-1,1]){box(g,x+s*w*.50,y-.29,z,.15,1.34,.12,k);box(g,x+s*w*.50,y-.28,z,.25,.33,.23,0x898570);}
 box(g,x,y+.84,z,w+.35,.13,.13,k);
 box(g,x,y+1.02,z,w+.49,.15,.26,0x685a4d);
}
export function buildOverland(scene,soft,ink,atmosphere=true,plants=atmosphere){
 const step=overlandGrid(soft),h=(x,z)=>overlandFloor(x,z,step),terrain=meshData(),waters=meshData(),pond=meshData(),objects=meshData(),islands=meshData();
 const solids=[],trees=[],rocks=[];
 scene.background=col(0xd6e0cc);scene.fog=new T.FogExp2(0xd5dfcb,.0101);scene.userData.ink=ink;
 scene.add(new T.HemisphereLight(0xfff7dd,0x61765c,1.18));
 const sun=new T.DirectionalLight(0xffebca,1.39);sun.position.set(-26,40,31);scene.add(sun);
 const rich=scene.userData.natureCraft,regional=scene.userData.sawaneRegional,pathHue=col(0xc3ac7d);
 const [ox,oz]=overlandOrigin, nx=Math.ceil((84-ox)/step)+1,nz=Math.ceil((38-oz)/step)+1;
 const tiles=Array.from({length:nz},(_,j)=>Array.from({length:nx},(_,i)=>{const x=ox+i*step,z=oz+j*step;const p=geography(x,z),v=[x,p.y,z];if(rich)v.dirt=Math.max((1-p.pass.taper)*pathPaint(p.road,1.0,.97)*.93+p.pass.dust*.84,pathPaint(p.east,.55,.90)*.72,pathPaint(p.side,.46,.62)*.75);return v;}));
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
  const a=tiles[j][i],b=tiles[j][i+1],c=tiles[j+1][i+1],d=tiles[j+1][i];
  for(const [u,v,w] of [[a,c,b],[a,d,c]]){
   const x=(u[0]+v[0]+w[0])/3,z=(u[2]+v[2]+w[2])/3,t=geography(x,z);
   if(t.s<-2.9)continue;
   const m=.5+.28*Math.sin(x*.24+z*.26)+.22*Math.cos(z*.48-x*.22);
   const g=col(ink?0x728956:0x789259).lerp(col(0xa6a96a),m);
   g.lerp(col(0x5d7555),C(t.foothill/3.6)*.77);
   // Expose stone on the crest and retain green foothills at its base.
   g.lerp(col(0x778071),C((t.ridge-1.2)/4.2)*.82);
   if(t.hills>3.8)g.lerp(col(0x5b7769),C((t.hills-3.5)/6.8));
   if(Math.min(t.s,t.l)<2)g.lerp(col(0xb6a985),C(.3+(2-Math.min(t.s,t.l))*.23));
   if(!rich){
    g.lerp(col(0xcaad79),(1-t.pass.taper)*C((1.98-t.road)/1.13)*.94+t.pass.dust*.91);
    g.lerp(col(0xbea375),C((1.43-t.east)/.91)*.70).lerp(col(0xc1a677),C((1.08-t.side)/.7)*.77);
   }
   g.lerp(col(0x777864),C(t.pass.lift*.35));
   g.multiplyScalar(.95+hash(i,j)*.095);
   if(rich)roadFace(terrain,[u,v,w],g,pathHue,p=>p.dirt);else face(terrain,u,v,w,g);
  }
 }
 const earth=mesh(terrain);earth.userData.surface=true;scene.add(earth);
 for(let z=-70;z<121;z+=5)for(let x=-145;x<100;x+=5){
  if(shore(x+2.5,z+2.5)>5.5)continue;
  const tint=col(0x759d97).lerp(col(0x568a93),C(-shore(x+2.5,z+2.5)/28)).multiplyScalar(.93+.12*hash(x,z));
  const vertices=[[x,SEA,z],[x,SEA,z+5],[x+5,SEA,z+5],[x+5,SEA,z]];
  if(regional)regionalWaterQuad(waters,vertices,'sea',(x,z)=>-shore(x,z));else Q(waters,...vertices,tint);
 }
 for(let z=-28;z<-6;z+=.85)for(let x=-1;x<16;x+=.82){
  const d=deepLake(x+.41,z+.42);if(d>.56)continue;
  const tint=col(0x91b6a0).lerp(col(0x679e9d),C(-d/6)).multiplyScalar(.94+.083*hash(x,z));
  const vertices=[[x,LAKE,z],[x,LAKE,z+.85],[x+.82,LAKE,z+.85],[x+.82,LAKE,z]];
  if(regional)regionalWaterQuad(pond,vertices,'lake',(x,z)=>-deepLake(x,z));else Q(pond,...vertices,tint);
 }
 addMeadowPockets(scene,[[-4,-12,4,2.8,82,1],[7,-10,4.2,3.2,97,0],[3.8,11.8,4.1,3.6,85,2],[13,7,3.8,4.2,80,2]],(x,z)=>{
  const t=geography(x,z);
  return t.s>1.4&&t.l>1&&Math.min(t.road,t.side,t.east)>2.05?h(x,z):null;
 });
 const localSea=waterFinish(mesh(waters,flat),'sea',(x,z)=>-shore(x,z));localSea.name='walking-sea';
 scene.add(localSea,waterFinish(mesh(pond,flat),'lake',(x,z)=>-deepLake(x,z)));
 // Continental ridges. The separate flower-mist island uses the atlas placement.
 for(const [x,z,w,d,H,k] of [[-45,-58,26,17,21,0x799084],[16,-68,29,18,25,0x84998c],[53,-59,33,20,29,0x7e9488]]){
  const p=(j,i)=>{const s=j/5,a=i/17*6.283,n=(1-s)*(1+.16*Math.sin(a*4+x));return [x+w*n*Math.cos(a)+s*w*.13,SEA+.05+H*s*(.89+.11*Math.sin(a*2+x)),z+d*n*Math.sin(a)-s*d*.13];};
  for(let j=0;j<5;j++)for(let i=0;i<17;i++)Q(islands,p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col(k).multiplyScalar(.89+.16*hash(i,x)));
 }
 scene.add(mesh(islands,flat));
 // Readable, small landmark models on the zoomed-out world, not building interiors.
 littleGate(objects,VILLAGE_GATE.x,h(VILLAGE_GATE.x,VILLAGE_GATE.z),VILLAGE_GATE.z,2.1,0x806747);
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
 // A small pottery settlement marks the eastern road's actual destination.
 for(const [dx,dz,w,d,H] of [[-1.35,-2.15,1.45,1.0,.73],[.40,-2.90,1.12,.94,.72],[1.7,.95,1.30,.96,.75]]){
  const x=EARTH_WORLD_GATE.x+dx,z=EARTH_WORLD_GATE.z+dz,y=h(x,z);
  hamletHouse(objects,x,y,z,w,d,H,0xc0a47b,0x82614a,.34,regional);solids.push({x,z,rx:w*.61,rz:d*.63});
 }
 const kx=EARTH_WORLD_GATE.x+2.1,kz=EARTH_WORLD_GATE.z-2.1,ky=h(kx,kz);
 box(objects,kx,ky,kz,.52,.94,.55,0xa66d4b);box(objects,kx,ky+.90,kz,.38,.48,.38,0x80513e);
 const roofs=[[-3.9,-19.64,1.53,1.12,1.03,0xccb58c,0x785747],[-5.49,-18.43,1.29,1.16,1.06,0xd6bd94,0x8a6954],[-.92,-20.14,1.34,1.13,.84,0xd3bb94,0x7a5c4e],[-4.6,-21.31,1.77,1.23,1.11,0xc9b092,0x855e4b]];
 for(const [x,z,w,d,H,k,t] of roofs){
  let y=h(x,z)+.02,foot=.36;
  if(regional){
   const posts=[-1,1].flatMap(a=>[-1,1].map(b=>h(x+a*w*.51,z+b*d*.51)));
   y=Math.max(y,...posts)+.02;foot=Math.max(foot,y-Math.min(...posts)+.08);
  }
  hamletHouse(objects,x,y,z,w,d,H,k,t,foot,regional);solids.push({x,z,rx:w*.65,rz:d*.70});
 }
 for(const s of [-1,1])for(let i=0;i<8;i++){
  const x=VILLAGE_GATE.x+s*(1.2+i*.27),z=-16.33-.13*i;
  box(objects,x,h(x,z)-.035,z,.105,.58,.105,0x8c7352);
  if(i<7)box(objects,x+s*.14,h(x,z)+.25,z-.07,.33,.058,.09,0x786647);
 }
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
  solids.push({x,z,rx:size*.095,rz:size*.095});
 }
 for(const [along,across,sx,sy,sz,kind] of PASS_OUTCROPS){
  const {x,z}=OVERLAND_PASS.at(along,across);
  rocks.push({kind,x,z,y:h(x,z)-.32,angle:hash(x,z)*6.28,sx,sy,sz,tone:.90});
  solids.push({x,z,rx:sx*.64,rz:sz*.61});
 }
 for(let i=0;i<(soft?288:448);i++){
  const x=-48+hash(i,1)*109,z=-55+hash(i,3)*77,t=geography(x,z);
  if(t.s<2.7||t.l<1.38||Math.min(t.road,t.side,t.east)<2.0||Math.hypot(x+3.45,z+18.8)<5.4||Math.hypot(x-9.1,z-16.3)<5.4)continue;
  if(x>-6&&x<9&&z<16&&z>-16&&hash(i,8)<.63)continue;
  if(trees.some(p=>Math.hypot(x-p.x,z-p.z)<1.53))continue;
  const distant=x<-25||x>30||z<-28,k=['cedar','pine','cedar','maple','amber'][i%5],size=2.05+hash(i,2)*2.48;
  trees.push({kind:k+(distant?'-far':''),x,z,y:h(x,z)-.055,sx:size*(.80+.19*hash(i,7)),sy:size,sz:size*.92,angle:hash(i,6)*6.28,tone:.87+.21*hash(i,12)});
  if(!distant)solids.push({x,z,rx:size*.095,rz:size*.095});
 }
 for(let i=0;i<102;i++){
  const x=-29+hash(i,21)*65,z=-32+hash(i,22)*53,t=geography(x,z);
  if(t.s<1.74||t.l<.42||Math.min(t.road,t.side,t.east)<1.47||Math.hypot(x+3.45,z+19)<4.7||Math.hypot(x-11.2,z-16.6)<3.3)continue;
  const size=.32+hash(i,23)**1.75*1.2;
  rocks.push({kind:i%3?'moss':'bank',x,z,y:h(x,z)-.085,angle:hash(i,21)*6.28,sx:size,sy:size*.77,sz:size*.83,tone:.87+.21*hash(i,24)});
  if(size>.54)solids.push({x,z,rx:size*.68,rz:size*.58});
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
 const forest=(regional?regionalWoodland(trees,scene.userData.regionalTreeAtlas,'overland-forest',{height:h,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:scene.userData.regionalTreeVolume?((x,z)=>{const p=geography(x,z);return Math.min(p.road,p.side,p.east);}):undefined}):null)
  ??makeForestCards(trees,scene.userData.natureCards,'overland-forest')??placeLibrary(inkTreeLibrary(soft,Boolean(rich)),trees,soft,'overland-forest');
 forest.userData.natureCanopies=trees;
 scene.add(mesh(objects),forest,placeLibrary(inkRockLibrary(),rocks,soft,'overland-banks'));
 if(regional){
  const margin=meshData();fieldMargins(margin,h);
  if(margin.p.length){const m=mesh(margin,flat);m.name='overland-field-margins';scene.add(m);}
 }

 addRegionalForestDepth(scene,[[-15,-28,13,10,128,3.4],[22,-25,13,12,141,3.8],[29,9,12,11,91,3.33],[-17,10,9,10,81,3.0]],(x,z)=>{
  const t=geography(x,z);
  return Math.max(t.hills,t.ridge)>4.1&&t.s>4&&t.l>2.3&&Math.min(t.road,t.side,t.east)>4.4?h(x,z):null;
 },trees,soft);
 addRegionalUnderstory(scene,[[-3,-13,5.3,3.3,24,'flower'],[10,-11,3.1,4.1,24,'reed'],[8,10,4.7,4,24,'fern'],[-12,0,5,4,20,'fern']],(x,z,kind)=>{
  const t=geography(x,z);
  if(t.s<1.8||t.l<1.0||Math.min(t.road,t.side,t.east)<2.2||Math.hypot(x+3.45,z+18.8)<6||t.pass.taper>.2)return null;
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
 let last=-1;
 function update(t,_opened,_camera,hero){
  nature(t,hero);
  if(last>=0&&Math.abs(t-last)<.075)return;
  last=t;lines.forEach(({x,z,y:surfaceY,lake,a,w},i)=>{
   const shallow=surfaceY!==undefined,q=x+(shallow?.055:.31)*Math.sin(t*.43+a),p=z+(shallow?.036:.13)*Math.sin(t*.49+a);
   const y=surfaceY??((lake?LAKE:SEA)+.018),k=w*(.57+.43*Math.sin(t*.51+a)**2);
   pos.setXYZ(i*3,q,y,p);pos.setXYZ(i*3+1,q+k,y,p-.04);pos.setXYZ(i*3+2,q+k*.43,y,p+.048);
  });pos.needsUpdate=true;
 }
 update(0);
 return {height:h,obstacles:buildObstacleIndex(solids),castPositions:[],update,showHanagasumino};
}
