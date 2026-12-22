import * as T from './assets/three.mjs';
import {face,geometryFor,inkRockLibrary,meshData,placeLibrary,pose,putMesh,paletteMesh} from './ink-props.mjs';
import {LAKE_PLOTS,LAKE_ROOM_PLOTS,ROAD,VILLAGER,WATER,terrain,walkable} from './lakeside.mjs?v=lakeDoorSpace1';
import {fitBankPlants} from './sawane-painted.mjs?v=sawanePaint1';

const inn=LAKE_PLOTS.find(p=>p.id==='inn');
const noise=(i,j)=>{const v=Math.sin(i*29.737+j*89.119)*49217.518;return v-Math.floor(v);};
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
const lane=g=>Math.min(g.road,g.access);
const laneX=z=>{
 for(let i=1;i<ROAD.length;i++){
  const [x1,z1]=ROAD[i-1],[x2,z2]=ROAD[i];
  if(z>=z2&&z<=z1)return x1+(x2-x1)*(z-z1)/(z2-z1);
 }
 return -1;
};
const interval=(a,b,c,d,x)=>ease(a,b,x)*(1-ease(c,d,x));
const outsideDoor=(x,z,gap)=>LAKE_ROOM_PLOTS.every(({door})=>Math.hypot(x-door.x,z-door.z)>gap);
const outsideWalls=(x,z,margin)=>LAKE_ROOM_PLOTS.every(p=>
 Math.abs(x-p.x)>p.w*.5+margin||Math.abs(z-p.z)>p.d*.5+margin);
const outsideVillager=(x,z)=>Math.hypot(x-VILLAGER.x,z-VILLAGER.z)>.91;
const groundHue=[0x9d8965,0xb39e74,0xb9a880,0x776e56,0x8b845d].map(c=>new T.Color(c));
const accentHue=[0xbd9b66,0xa6885d,0x78864c,0x81755b].map(c=>new T.Color(c));

export const showLakeInnDetail=(nature,setting)=>nature==='lake-exteriors'&&setting!=='off';
export function paintLakeInnGround(x,z){
 const strength=interval(inn.x-2.4,inn.x-.4,.9,2.3,x)*interval(-33,-30.8,-22.7,-20.9,z);
 if(!strength)return {strength:0,dirt:0,wet:0,wash:0};
 const g=terrain(x,z), drift=Math.sin(x*1.73+z*.73)*.105+Math.sin(x*.54-z*1.83)*.096;
 const road=1-ease(.43,1.20,g.road+drift),access=1-ease(.20,.72,g.access+drift);
 const forecourt=(1-ease(.62,1.6,Math.hypot((x-inn.door.x)*.76,(z-inn.door.z)*1.03)))*.80;
 const wet=interval(-.30,.13,.74,1.38,g.edge+drift);
 const dirt=Math.max(road,access*.98,forecourt)*(1-wet*.75);
 const wash=.50+.25*Math.sin(x*1.24+z*.74)+.16*Math.sin(z*2.56-x*.87)+.073*Math.sin(x*4.0+z*2.1);
 return {strength,dirt,wet,wash};
}
// The old wash is kept under this one, fading back exactly at the edge of the hamlet.
export function tintLakeInnGround(x,z,sample){
 const {strength,dirt,wet,wash}=paintLakeInnGround(x,z);
 if(!strength)return sample;
 const [sun,shade,turf,wetSand]=accentHue;
 const patch=turf.clone().lerp(sun.clone().lerp(shade,.56*(1-wash)),dirt).lerp(wetSand,wet*.81);
 const base=new T.Color(...sample.rgb).lerp(patch,strength*(.15+.19*dirt+.25*wet));
 base.multiplyScalar(1+(wash-.46)*strength*.115);
 return {rgb:[base.r,base.g,base.b],mix:sample.mix+(Math.max(dirt,wet*.87)-sample.mix)*strength*.68};
}

export function lakeInnGroundDetail({height,soft}){
 const chips=[],bank=[],plants=[];
 // Concentrated just off the worn trough, an irregular fan below the inn and a
 // short lake-road strip. Never turn the grass beside it into a second road.
 for(let i=0;i<(soft?134:244);i++){
  const forecourt=i%7===0,side=noise(i,13)<.5?-1:1;
  let x,z;
  if(forecourt){
   x=inn.door.x+(noise(i,37)-.5)*3.6;
   z=inn.door.z+.27+noise(i,9)*2.05;
  }else if(i%5<3){
   const [ax,az]=inn.path[0],[bx,bz]=inn.path[1],t=noise(i,7);
   x=ax+(bx-ax)*t;z=az+(bz-az)*t+side*(.12+noise(i,19)*.85);
  }else{
   z=-30.8+9.13*noise(i,9);
   x=laneX(z)+side*(.09+1.13*noise(i,18));
  }
  const g=terrain(x,z);
  if(g.edge<.41||!walkable(x,z,.035)||lane(g)>1.10||!outsideWalls(x,z,.22)||!outsideDoor(x,z,.405)||!outsideVillager(x,z))continue;
  if(chips.some(p=>Math.hypot(p.x-x,p.z-z)<.101))continue;
  const q=noise(i,42),big=forecourt||i%6===0;
  chips.push({x,y:height(x,z)+.021,z,i,angle:noise(i,73)*6.283,size:.021+(big?.119:.072)*q**.70});
 }

 // The shore's irregular contour places objects, not a straight authored line.
 // Use gaps between short groups and near-ground vegetation beside (not in) the lane.
 for(let i=0;i<(soft?43:72);i++){
  const z=-31.3+i/(soft?43:72)*8.6+(noise(i,8)-.5)*.22;
  if(Math.sin(z*2.5)+.52*Math.sin(z*5.8)<-.43)continue;
  const target=.15+.77*noise(i,4)**1.3;
  let x=-1.40;
  while(x<2.4&&terrain(x+.04,z).edge>=target)x+=.04;
  const g=terrain(x,z),y=height(x,z),s=.08+.19*noise(i,16)**1.73;
  if(g.edge<.115||g.edge>1.02||lane(g)<.62||!outsideVillager(x,z)||y<WATER-.018)continue;
  if(bank.length<(soft?18:29)&&i%3!==1)bank.push({kind:i%7===0?'moss':'brook',x,y:y-.026,z,sx:s,sy:s*.63,sz:s*1.28,angle:noise(i,65)*6.28,tone:.96+.19*noise(i,25)});
  if(plants.length<(soft?12:21)&&i%3!==2&&plants.every(p=>Math.hypot(x-p.x,z-p.z)>.29))
   plants.push({x,y:y-.018,z,kind:i%5===0?'sorrel':'susuki',h:.24+.37*noise(i,60),seed:i+.3});
 }
 const beds=[
  [-7.60,-24.89,1.05,.46],[-5.13,-26.14,.87,.27],[-4.53,-24.37,1.12,.62],
  [-4.47,-22.10,1.08,.54],[-2.63,-22.80,1.12,.50],
  [-3.32,-26.38,.84,.82],[-2.21,-28.00,.58,.72],[-2.59,-23.41,.98,.46]
 ];
 for(const [i,[cx,cz,rx,rz]] of beds.entries()){
  for(let j=0;j<(soft?6:10);j++){
   const angle=i*.83+j*2.39996,r=Math.sqrt((j+.6)/(soft?6:10)),x=cx+rx*r*Math.cos(angle),z=cz+rz*r*Math.sin(angle);
   const g=terrain(x,z);
   if(g.edge<.41||lane(g)<.63||!outsideWalls(x,z,.12)||!outsideDoor(x,z,.93)||!outsideVillager(x,z)||plants.some(v=>Math.hypot(v.x-x,v.z-z)<.245))continue;
   if(plants.length>=(soft?24:45))break;
   plants.push({x,y:height(x,z)-.014,z,kind:j%4===0?'sorrel':j%3===0?'susuki':'fern',h:.18+.29*noise(i,j+83),seed:i*13+j});
  }
 }
 return {chips,bank,plants};
}
const chipMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
export function addLakeInnDetail(scene,height,soft){
 const {chips,bank,plants}=lakeInnGroundDetail({height,soft});
 const gravel=meshData();
 for(const {x,z,i,angle,size} of chips){
  const c=groundHue[i%groundHue.length],n=i%4===2?5:4;
  const V=(u,v,lift)=>{
   const a=x+u*Math.cos(angle)-v*Math.sin(angle),b=z+u*Math.sin(angle)+v*Math.cos(angle);
   return [a,height(a,b)+lift,b];
  };
  const ring=Array.from({length:n},(_,j)=>{
   const v=j/n*6.283,k=size*(.76+.35*noise(i,j+22));
   return V(k*Math.cos(v),k*Math.sin(v)*.66,.016);
  });
  const center=V(-size*.10,0,.025+size*.19);
  for(let j=0;j<n;j++)face(gravel,center,ring[j],ring[(j+1)%n],c.clone().multiplyScalar(j===1?.80:j===2?.91:1.04));
 }
 const gravelMesh=new T.Mesh(geometryFor(gravel),chipMaterial);
 gravelMesh.name='lake-inn-path-wear';
 scene.add(gravelMesh,placeLibrary(inkRockLibrary(),bank,soft,'lake-inn-bank-stones'));

 const atlas=scene.userData.regionalHerbAtlas;
 const draw=atlas&&fitBankPlants(plants,atlas,soft?24:45);
 if(draw){draw.name='lake-inn-bankside-plants';scene.add(draw);}
 else if(plants.length){
  const rush=meshData(),colors=[0x687f43,0x819458,0x9e9d61].map(c=>new T.Color(c));
  for(const {x,y,z,h,seed} of plants)for(let i=0;i<6;i++){
   const a=i*2.4+seed,r=h*(.30+.46*noise(i,seed)),k=h*.058;
   face(rush,[x-k,y,z],[x+k,y,z+.012],[x+r*Math.cos(a),y+h*(.65+.35*noise(seed,i)),z+r*Math.sin(a)],colors[i%3]);
  }
  const m=new T.Mesh(geometryFor(rush),chipMaterial);m.name='lake-inn-bankside-plants';scene.add(m);
 }
}
export function addLakeInnFooting(scene,h,base){
 const foundation=meshData(),proto=inkRockLibrary(),front=inn.z+inn.d*.5+.115;
 for(let i=0;i<15;i++){
  const along=i/14,x=inn.x-inn.w*.5+inn.w*along,z=front+noise(i,2)*.073;
  const g=h(x,z);
  if(Math.abs(x-inn.door.x)<.52)continue;
  putMesh(foundation,proto.bank.parts.stone,pose({x,y:g-.074,z,sx:.144+noise(i,9)*.098,sy:.22+noise(i,3)*.13,sz:.16+noise(i,7)*.07,angle:noise(i,4)*.62-.28}),1.02+.20*noise(i,6));
  if(g+.28<base-.055&&i%2===0)
   putMesh(foundation,proto.bank.parts.stone,pose({x:x+.046,y:g+.13,z:z-.031,sx:.18,sy:.20,sz:.145,angle:.22}),1.10);
 }
 // Uneven flagstones at the threshold taper back down to the earthen approach.
 for(let i=0;i<8;i++){
  const x=inn.door.x+((i%3)-1)*.248+(noise(i,5)-.5)*.06;
  const z=front+.46+Math.floor(i/3)*.211+noise(i,6)*.06;
  putMesh(foundation,proto.brook.parts.stone,pose({x,y:h(x,z)-.008,z,sx:.153,sy:.116,sz:.125,angle:noise(i,7)*1.20}),1.22+.16*noise(i,9));
 }
 const m=new T.Mesh(geometryFor(foundation),paletteMesh);
 m.name='lake-inn-stone-footing';scene.add(m);
}
