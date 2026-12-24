import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS} from './natural-forest.mjs?v=naturalForest1';
import {addRegionalUnderstory} from './sawane-regional-planting.mjs?v=treeUnity1';
import {waterFinish,addMeadowPockets} from './nature-polish.mjs?v=nature1';
import {roadFace,pathPaint,addForestDepth,forestSeeds} from './nature-craft.mjs?v=nature2';
import {PASS_OUTCROPS} from './mountain-pass.mjs?v=rockpass1';
import {addHanagasumino} from './hanagasumino.mjs?v=contactLine1';
import {addFieldBrook} from './foothill-brook-render.mjs?v=paddyClarity1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=treeUnity1';
import {regionalWaterQuad} from './sawane-regional-water.mjs?v=sawaneRegions1';
import {fitBankPlants} from './sawane-painted.mjs?v=sawanePaint1';
import {embedDryStone} from './sawane-harmony.mjs?v=sawaneHarmony1';
import * as T from './assets/three.mjs';
import {geometryFor,face,inkRockLibrary,placeLibrary} from './ink-props.mjs';
import {makeForestCards} from './tree-cards.mjs?v=treeFacing1';
import {inkTreeLibrary} from './ink-world.mjs?v=treeUnity1';
import {celMaterial} from './toon.mjs';
import {buildObstacleIndex} from './walk-obstacles.mjs';
import {fieldTerrain,fieldGround,fieldGrid,fieldShore,fieldBrook,FOOTHILL_PASS,FIELD_OVERLOOK,FIELD_RETURN,SHORE_LEVEL} from './northeast-field.mjs?v=contactLine1';

const C=n=>new T.Color(n), points=()=>({p:[],c:[]});
const clamp=x=>Math.max(0,Math.min(1,x));
const wave=(x,z)=>Math.sin(x*.49+Math.sin(z*.50)*1.7)*.5+.5;
const hash=(i,k)=>{const a=Math.sin(i*74.169+k*41.37)*43758.5453;return a-Math.floor(a);};
const quad=(b,a,c,d,e,color)=>{face(b,a,c,d,color);face(b,a,d,e,color);};
const mesh=(b,mat)=>new T.Mesh(geometryFor(b),mat);
const solidColor=(ink,kind)=>({
 grass:ink?0x849554:0x81965b, slope:ink?0x586c51:0x5c7661, path:ink?0xc9ae77:0xba9e70,
 shore:0xab9f77,sea:0x486862
})[kind];
function horizon(scene,ink){
 const bands=points();
 // Landward peaks in overlapping silhouettes; keep the southwestern view open to sea.
 const peaks=[[-74,-56,32,20,22],[-36,-58,27,16,22],[3,-67,44,22,28],[42,-57,30,22,23],[67,-36,29,23,23],[73,-1,24,18,14],[58,22,24,18,9]];
 function ridge(cx,cz,w,d,h,tint,seed,base=SHORE_LEVEL){
  const ring=(j,i)=>{
   const a=i/14*Math.PI*2,s=j/6;
   const scallop=1+.18*Math.sin(a*4+seed)+.11*Math.sin(a*7-seed);
   const px=cx+Math.cos(a)*w*(1-s)*scallop+s*.16*w;
   const pz=cz+Math.sin(a)*d*(1-s)*scallop-s*.12*d;
   return [px,base+h*s*(.78+.22*Math.cos(a*2+seed))+.11*h*Math.sin(a*3+seed)*Math.sin(s*Math.PI),pz];
  };
  for(let j=0;j<6;j++)for(let i=0;i<14;i++){
   const c=C(tint).multiplyScalar(.83+.10*hash(j+i,seed)+.15*j/6+.09*Math.sin(i*.53));
   quad(bands,ring(j,i+1),ring(j,i),ring(j+1,i),ring(j+1,i+1),c);
  }
 }
 peaks.forEach((p,i)=>ridge(...p,[0x84978a,0x859586,0x7e9489,0x879b8c,0x8e9e91,0x829285,0x8f9e8d][i],i+4));
 const distant=mesh(bands,canopyFinishMaterial());distant.name='foothill-forested-horizon';scene.add(distant);
}
export function foothillPlanting(terrain=fieldTerrain,height=fieldGround){
 const rows=[];
 const add=(x,z,h,kind,i)=>{
  const g=terrain(x,z),b=g.brook;
  if(!['grass','slope'].includes(g.type)||g.road<1.72||g.lookout<1.49||g.shore<2.2||
     b.wet||(b.active&&(b.distance<b.width+.32||b.ford>.56&&b.distance<b.width+.81))||
     Math.hypot(x-FIELD_OVERLOOK.x,z-FIELD_OVERLOOK.z)<1.75||
     Math.hypot(x-FIELD_RETURN.x,z-FIELD_RETURN.z)<2.10||
     rows.some(p=>Math.hypot(p.x-x,p.z-z)<.42))return;
  rows.push({x,z,y:height(x,z)-.014,h,kind,seed:i*.91});
 };
 for(const edge of [-1,1])for(let i=0,start=rows.length;i<58&&rows.length-start<22;i++){
  const z=-13.25+i*.425+.18*(hash(i,edge+7)-.5),b=terrain(0,z).brook;
  if(i%8>4||!b.active)continue;
  const x=b.center+edge*(b.width+.36+.79*hash(i,edge+14));
  const kind=i%7===0?'sorrel':i%5<=1?'fern':'susuki';
  add(x,z,.29+.37*hash(i,edge+21),kind,i+edge*57);
 }
 for(const [cx,cz,rx,rz,kind] of [[-12.2,5.7,1.8,1.05,'fern'],[-3.9,6.5,1.6,1.18,'fern'],[5.1,4.95,1.9,1.1,'shrub'],[10.9,1.1,1.5,1.2,'susuki']]){
  for(let i=0;i<10&&rows.length<64;i++){
   const angle=i*2.39996+cx,d=Math.sqrt((i+.5)/10);
   add(cx+rx*d*Math.cos(angle),cz+rz*d*Math.sin(angle),.27+hash(cx,i)*.40,i%5===1?'sorrel':kind,cz*20+i);
  }
 }
 return rows.slice(0,64);
}
export function buildNorthEastField(scene,soft,ink,atmosphere=true){
 const step=fieldGrid(soft),ground=points(),sprigs=points(),water=points();
 const nature=[],rocks=[],solids=[];
 scene.userData.ink=ink;
 scene.background=C(ink?0xd9dfc1:0xb3cfca);scene.fog=new T.FogExp2(ink?0xd5debf:0xb3cdc6,.012);
 scene.add(new T.HemisphereLight(0xf4f5e4,0x53614f,1.24));
 const sun=new T.DirectionalLight(0xffffda,1.49);sun.position.set(-24,29,18);scene.add(sun);
 horizon(scene,ink);
 const regional=ink&&!soft&&Boolean(scene.userData.sawaneRegional);
 const rich=scene.userData.natureCraft,X=-34,Z=-28;
 const pathHue=C(0xc0a777);
 const point=(x,z)=>{const t=fieldTerrain(x,z),v=[x,t.y,z];if(rich)v.dirt=Math.max((1-t.pass.taper)*pathPaint(t.road,.72,.86)*.94+t.pass.dust*.88,pathPaint(t.lookout,.45,.60)*.85);return v;};
 for(let j=0;Z+j*step<23;j++)for(let i=0;X+i*step<33;i++){
  const x=X+i*step,z=Z+j*step,k=point;
  const a=k(x,z),b=k(x+step,z),c=k(x+step,z+step),d=k(x,z+step);
  for(const [u,v,w] of [[a,c,b],[a,d,c]]){
   const qx=(u[0]+v[0]+w[0])/3,qz=(u[2]+v[2]+w[2])/3,g=fieldTerrain(qx,qz);
   if(g.y<SHORE_LEVEL-.65)continue;
   const t=(1-g.pass.taper)*(1-clamp((g.road-.81)/.58))*.93+g.pass.dust*.91,l=(1-clamp((g.lookout-.46)/.42))*.91;
   const color=C(solidColor(ink,g.type==='path'?'grass':g.type))
    .lerp(C(solidColor(ink,'path')),rich?0:Math.max(t,l)).multiplyScalar(.93+.12*wave(qx,qz)+.11*(hash(i+j*.31,j)-.45));
   if(g.brook.active&&g.brook.distance<g.brook.width+1.13)color.lerp(C(0x817c61),.71*clamp((g.brook.width+1.03-g.brook.distance)/.91));
   color.lerp(C(0x727b68),clamp(g.pass.lift*.32));
   if(rich)roadFace(ground,[u,v,w],color,pathHue,p=>p.dirt);else face(ground,u,v,w,color);
  }
 }
 const earth=mesh(ground,celMaterial({vertexColors:true,side:T.DoubleSide}));earth.userData.surface=true;scene.add(earth);
 for(let j=0;j<38;j++)for(let i=0;i<35;i++){
  const dx=5,x=-100+i*dx,z=8+j*dx, q=(i,j)=>[i,SHORE_LEVEL,j];
  const coast=clamp((z-fieldShore(x)+9)/34);
  const color=C(ink?0x708f81:0x69958e).lerp(C(ink?0x739d97:0x6ca3a4),coast).multiplyScalar(.96+.08*wave(x,z));
  const vertices=[q(x,z),q(x,z+dx),q(x+dx,z+dx),q(x+dx,z)];
  if(regional)regionalWaterQuad(water,vertices,'sea',(x,z)=>z-fieldShore(x));
  else quad(water,...vertices,color);
 }
 addMeadowPockets(scene,[[-8.9,3.2,2.7,3.2,86,1],[-2,7.6,3.7,3.2,92,2],[8,1,4.5,3.1,73,0],[7.7,9,3,3.5,57,1]],(x,z)=>{
  const t=fieldTerrain(x,z);
  return t.type==='grass'&&t.road>1.8&&t.lookout>1.7&&t.brook.distance>t.brook.width+.47?fieldGround(x,z,step):null;
 });
 const localSea=waterFinish(mesh(water,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})),'sea',(x,z)=>z-fieldShore(x));localSea.name='walking-sea';scene.add(localSea);
 const stream=addFieldBrook(scene,ink,soft,atmosphere);
 const showHanagasumino=addHanagasumino(scene,'field',SHORE_LEVEL,ink,localSea);
 const gleam=points(), crests=[];
 for(let i=0;i<(atmosphere?120:54);i++){
  const x=-43+hash(i,9)*73,z=fieldShore(x)+.45+hash(i,10)*18;
  const length=.22+hash(i,11)**3*2.50,w=.018+hash(i,8)*.04;
  crests.push({x,z,length,w,phase:hash(i,1)*6.283,s:.09+hash(i,13)*.25});
  const y=SHORE_LEVEL+.016;
  face(gleam,[x,y,z],[x+length,y,z-.028],[x+length*.32,y,z+w],C(0xd4e0ce).multiplyScalar(.86+.2*hash(i,16)));
 }
 // Tiny low breakers follow the same curved shore instead of a line across the water.
 const foam=points(),breakers=[];
 for(let i=0;i<54;i++){
  const x=-27+i*1.14+hash(i,36)*.44,length=.53+hash(i,37)*.68;
  breakers.push({x,length,phase:hash(i,39)*Math.PI*2});
  const z=fieldShore(x)+.42,y=SHORE_LEVEL+.021;
  quad(foam,[x,y,z],[x+length,y,z],[x+length,y,z+.07],[x,y,z+.07],C(0xd7ddd0).multiplyScalar(.86+.10*hash(i,42)));
 }
 const wash=mesh(foam,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.64,depthWrite:false}));
 const foamPos=wash.geometry.getAttribute('position');foamPos.setUsage(T.DynamicDrawUsage);wash.frustumCulled=false;scene.add(wash);
 const surface=mesh(gleam,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.51,depthWrite:false}));
 const floats=surface.geometry.getAttribute('position');floats.setUsage(T.DynamicDrawUsage);surface.frustumCulled=false;scene.add(surface);
 const yAt=(x,z)=>fieldGround(x,z,step);
 function tree(x,z,h,kind,far=false){
  nature.push({kind:kind+(far?'-far':''),x,z,y:yAt(x,z)-.035,angle:hash(x,z)*6.29,sx:h*(.90+.15*hash(z,x)),sy:h,sz:h*.91,tone:.89+.15*hash(x,z+1)});
  if(!far)solids.push({x,z,rx:h*.045,rz:h*.043});
 }
 for(const [x,z,h,k] of [[-15.3,1.25,4.8,'cedar'],[-16.45,6.45,5.6,'pine'],[-12.2,6.8,4.65,'maple'],[-9.9,-.9,5.8,'cedar'],[-6.3,-1.8,5.15,'cedar-lean'],[-3.2,-2.2,4.4,'amber'],[6.4,7.8,4.6,'pine'],[14.2,3.25,6.35,'cedar'],[16.2,-9.4,5.8,'maple'],[21.0,-5.6,5.18,'cedar']])tree(x,z,h,k);
 for(let i=0;i<(soft?74:105);i++){
  const x=-32+hash(i,3)*64,z=-26+hash(i,7)*39,g=fieldTerrain(x,z);
  if(g.brook.wet||g.shore<2.80||g.road<2.04||g.lookout<1.77||Math.hypot(x-1.15,z-8.65)<3.4)continue;
  const far=x<-18||x>24||z<-13;
  const h=(far?3.4:2.8)+hash(i,2)*3.75;
  const kind=['cedar','pine','cedar','maple','cedar','amber'][i%6];
  if(nature.some(p=>Math.hypot(x-p.x,z-p.z)<(far?1.65:2.05)))continue;
  tree(x,z,h,kind,far);
 }
 if(regional&&scene.userData.regionalTreeAtlas){
  const back=forestSeeds([[-17,-16.5,11,8.2,78,3.3],[3,-19,12,7.4,88,3.75],[20,-14,9,10,66,3.6]],(x,z)=>{
   const p=fieldTerrain(x,z);
   return p.type==='slope'&&p.road>4.1&&p.shore>5&&!p.brook.wet?yAt(x,z):null;
  },nature,soft).slice(0,48);
  for(const p of back)nature.push({x:p.x,y:p.y,z:p.z,kind:p.pine?'cedar-far':'maple-far',
   angle:p.turn,sx:p.tall*.88,sy:p.tall,sz:p.tall*.93,tone:.80+.11*hash(p.x,p.z)});
 }
 const forest=(regional?regionalWoodland(nature,scene.userData.regionalTreeAtlas,'mainland-woodland',{height:yAt,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:scene.userData.regionalTreeVolume?((x,z)=>{const p=fieldTerrain(x,z);return Math.min(p.road,p.lookout);}):undefined,volumeBudget:10}):null)??makeForestCards(nature,scene.userData.natureCards,'mainland-woodland')??placeLibrary(inkTreeLibrary(soft,Boolean(rich)),nature,soft,'mainland-woodland');forest.userData.natureCanopies=nature;scene.add(forest);

 if(regional&&scene.userData.regionalTreeAtlas){
  mountDenseForest(scene,{bounds:[-32,33,-26,12],spacing:1.55,limit:WOODLAND_LIMITS.foothill,seed:8,
   existing:nature,height:yAt,eligible:(x,z)=>{const t=fieldTerrain(x,z);return t.type==='slope'&&t.road>=3&&t.lookout>=2.2&&t.shore>2.6&&!t.brook.wet&&Math.hypot(x-FIELD_RETURN.x,z-FIELD_RETURN.z)>5.4&&Math.hypot(x-18.7,z+9.91)>5.4;}},'foothill-dense-forest');
  mountForestUnderstory(scene,{bounds:[-17,24,-14,13],spacing:.60,limit:WOODLAND_LIMITS.understory,seed:11,height:yAt,eligible:(x,z)=>{const t=fieldTerrain(x,z);return !t.brook.wet&&t.shore>1.75&&t.road>1.12&&t.lookout>.67&&Math.min(t.road,t.lookout)<5.4&&Math.hypot(x-FIELD_RETURN.x,z-FIELD_RETURN.z)>2;}},'foothill-forest-understory');
 }
 if(!regional||!scene.userData.regionalTreeAtlas)addForestDepth(scene,[[-17,-16.5,11,8.2,102,3.3],[3,-19,12,7.4,126,3.75],[20,-14,9,10,78,3.6]],(x,z)=>{
  const p=fieldTerrain(x,z);return p.type==='slope'&&p.road>4.1&&p.shore>5.0&&!p.brook.wet?yAt(x,z):null;
 },nature,soft);
 addRegionalUnderstory(scene,[[-10.5,4.9,2.8,3.2,25,'fern'],[-6.1,1,3.2,2.7,22,'fern'],[-2.1,8.0,3.3,2.65,26,'flower'],[5,5,3.7,2.8,26,'fern'],[7.5,8.1,3.2,2.2,20,'flower'],[-8.8,-3.6,2.5,2.4,35,'reed']],(x,z,kind)=>{
  const p=fieldTerrain(x,z);
  if(p.road<1.85||p.lookout<2.05||!['grass','slope'].includes(p.type)||p.brook.wet||p.brook.distance<p.brook.width+.48)return null;
  return kind==='reed'&&p.brook.distance>p.brook.width+2.0?null:yAt(x,z);
 },soft);
 if(regional&&scene.userData.regionalHerbAtlas){
  const planted=foothillPlanting(fieldTerrain,yAt);
  const patch=fitBankPlants(planted,scene.userData.regionalHerbAtlas,64);
  if(patch){patch.name='foothill-painterly-banks';patch.userData.plantCount=planted.length;scene.add(patch);}
 }
 function rock(x,z,sx,sy,sz,kind){
  const p={kind,x,z,y:yAt(x,z)-.075,sx,sy,sz,angle:hash(x,z)*6.2,tone:.87+.25*hash(z,x)};
  rocks.push(regional?embedDryStone(p,yAt,fieldBrook(x,z).wet):p);
  if(sx>.37)solids.push({x,z,rx:sx*.68,rz:sz*.68});
 }
 // Exposed rock shoulders make the arrival cut read as the other end of a pass.
 for(const p of [[-16.0,1.7,1.2,2.05,1.0,'moss'],[-16.0,6.02,1.20,1.63,.84,'bank'],[-16.85,1.03,2.1,3.16,1.55,'bank'],[-16.93,6.85,2.0,2.68,1.63,'moss'],[1.63,9.59,.64,.75,.61,'moss'],[2.31,9.82,.93,.42,.64,'bank'],[11.85,-2.22,.83,1.1,.74,'moss']])rock(...p);
 for(const [along,across,sx,sy,sz,kind] of PASS_OUTCROPS){
  const {x,z}=FOOTHILL_PASS.at(along,across);
  rock(x,z,sx,sy*.88,sz,kind);
 }
 for(let i=0;i<62;i++){
  const x=-23+hash(i,14)*47,z=-16+hash(i,20)*28,g=fieldTerrain(x,z);
  if(g.brook.wet||g.road<1.55||g.lookout<1.11||g.shore<.02)continue;
  const s=.15+hash(i,17)**1.55*.77;
  rock(x,z,s,s*(.5+hash(i,21)),s*.8,(i%4===0||g.brook.active&&g.brook.distance<g.brook.width+2.4||g.type==='slope'&&i%3===0)?'moss':'bank');
 }
 scene.add(placeLibrary(inkRockLibrary(),rocks,soft,'mainland-rock'));
 for(let i=0;i<(soft?450:730);i++){
  const x=-23+hash(i,24)*46,z=-17+hash(i,25)*30,g=fieldTerrain(x,z);
  if(g.brook.wet||g.road<1.26||g.lookout<.8||g.shore<1.25||hash(i,26)>.37+.62*wave(x,z))continue;
  if(regional&&hash(i,47)>.52)continue;
  const y=yAt(x,z)+(regional?.006:.01),scale=(.08+.25*hash(i,44))*(regional?.68:1);
  for(let k=0;k<3;k++){
   const a=k*2.094+hash(i,k)*2.4,r=scale*(.2+.44*hash(k,i)),c=C((regional?[0x617b4c,0x7e914e,0x899950]:[0x637c4a,0x7a8f50,0x9aab61])[(i+k)%3]);
   face(sprigs,[x-.036,y,z],[x+.031,y,z],[x+Math.cos(a)*r,y+scale*(1-.13*k),z+Math.sin(a)*r],c);
  }
  if(i%8===0){
   const c=C(i%24===0?0xc4ab6b:0xe0d9a8);
   const Y=y+scale*.92;
   face(sprigs,[x-.027,Y-.018,z],[x+.034,Y+.004,z+.015],[x,Y+.052,z+.006],c);
  }
 }
 scene.add(mesh(sprigs,celMaterial({vertexColors:true,side:T.DoubleSide})));
 let last=-1;
 return {showHanagasumino,castPositions:[],obstacles:buildObstacleIndex(solids),height:yAt,update(t,_opened,_camera,player){
  stream.update(t,player);
  if(last>=0&&Math.abs(t-last)<.055)return;
  last=t;
  for(let i=0;i<crests.length;i++){
   const {x,z,length,w,s,phase}=crests[i], v=t*s+phase;
   const offset=.40*Math.sin(v),d=.06*Math.sin(v*.71),y=SHORE_LEVEL+.017;
   floats.setXYZ(i*3,x+offset,y,z+d);
   floats.setXYZ(i*3+1,x+offset+length*(.75+.25*Math.sin(v)),y,z+d-.025);
   floats.setXYZ(i*3+2,x+offset+length*.25,y,z+d+w);
  }
  for(let i=0;i<breakers.length;i++){
   const {x,length,phase}=breakers[i],a=t*.93+phase,z=.45+.19*Math.cos(a),width=.021+.075*(.5+.5*Math.sin(a))**2;
   const f=x+length, y=SHORE_LEVEL+.021, u=fieldShore(x)+z,v=fieldShore(f)+z;
   const corners=[[x,y,u],[f,y,v],[f,y,v+width],[x,y,u+width]];
   for(const [j,k] of [0,1,2,0,2,3].entries())foamPos.setXYZ(i*6+j,...corners[k]);
  }
  floats.needsUpdate=true;foamPos.needsUpdate=true;
 }};
}
