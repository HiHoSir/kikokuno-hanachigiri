import {createSeaWater} from './sawane-water-surface.mjs?v=waterPresence2';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {atlas} from './hanagasumino-relief.mjs?v=valley28';
import {enterLake} from './lakeside.mjs?v=lakeInteriorFix1';
import {OVERLAND_START} from './overland.mjs?v=woodworkVillage1';

const WORLD_SCALE=5, WORLD_ORIGIN=[94,15], CENTER=[9.17,32.76];
// The shared atlas places the original Flower Mist island west-southwest of
// the gate arrival [95.45,18.05]. Translate, but do not rotate or squeeze, the
// atlas when looking from the adjacent foothill map.
export function hanagasuminoPoint(area,point=CENTER){
 const off=area==='field'?{x:enterLake.x-OVERLAND_START.x,z:enterLake.z-OVERLAND_START.z}:{x:0,z:0};
 return {x:(point[0]-WORLD_ORIGIN[0])*WORLD_SCALE+off.x,z:(point[1]-WORLD_ORIGIN[1])*WORLD_SCALE+off.z};
}
export function hanagasuminoPose(area,hero,ground,aspect){
 const target=hanagasuminoPoint(area), dx=target.x-hero.x,dz=target.z-hero.z,len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
 const side=aspect<.77?1.15:2.32;
 return {eye:[hero.x-u*3.65+v*side,ground+(area==='field'?9.9:6.45),hero.z-v*3.65-u*side],
  focus:[target.x,-27,target.z], fov:aspect<.77?Math.min(43,19/aspect):24,far:590,face:[u,v]};
}
export function hanagasuminoShot(area){
 return (area==='world'?
  [['緋月','この石、上だけつるつるだ。誰かが腰を下ろして、海を見ていたのかな。'],['緋月','……ここからも花霞野が見える。','hanagasumino']]:
  [['緋月','海の向こうに、島影が……。'],['緋月','……花霞野が見える。ずいぶん遠くまで来たんだな。','hanagasumino']]);
}
export const hanagasuminoView=(area,talk)=>Boolean((area==='world'||area==='field')&&talk?.pages[talk.i]?.[2]==='hanagasumino');

const tone={s:0xaaa28b,r:0xaaa28b,b:0xafab8c,g:0x778567,d:0x818767,f:0x5f7764,m:0x697d71};
const {origin,step,kinds,levels}=atlas,n=kinds.length;
const highland=(i,j)=>Number(levels[j]?.[i]??0);
const dry=(i,j)=>Boolean(kinds[j]?.[i]&&kinds[j][i]!=='s');
function rasterCell(i,j){
 const x=origin[0]+i*step[0],z=origin[1]+j*step[1];
 let weight=0,H=0;
 for(const [u,v] of [[i-1,j-1],[i,j-1],[i,j],[i-1,j]]){
  if(dry(u,v)){weight++;H+=highland(u,v);}
 }
 const coast=weight*.25-.34;
 const relief=weight===4?1.5+Math.pow(H*.25/3,1.5)*11+.58*Math.sin(i*.55+j*.42):.34+Math.max(0,coast)*2.3;
 return {x:(x-CENTER[0])*WORLD_SCALE,z:(z-CENTER[1])*WORLD_SCALE,h:Math.max(.03,relief),s:coast};
}
const verts=(a,b)=>{
 const t=a.s/(a.s-b.s);
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,h:.035,s:0};
};
let geometry;
function islandGeometry(){
 if(geometry)return geometry;
 const g=meshData(),gnd=Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>rasterCell(i,j)));
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const [a,b,c,d]=[gnd[j][i],gnd[j][i+1],gnd[j+1][i+1],gnd[j+1][i]];
  for(const tri of [[a,c,b],[a,d,c]]){
   const poly=[];
   for(let v=0;v<3;v++){
    const A=tri[v],B=tri[(v+1)%3];
    if(A.s>0)poly.push(A);
    if((A.s>0)!==(B.s>0))poly.push(verts(A,B));
   }
   if(poly.length<3)continue;
   const nearSea=poly.some(p=>p.h<.05);
   const hue=new T.Color(tone[kinds[j][i]]).lerp(new T.Color(0x6f8677),.19);
   if(nearSea)hue.lerp(new T.Color(0xb4ab91),.30);
   hue.multiplyScalar(.94+.07*(.5+.5*Math.sin(i*.8+j*.67)));
   const p=poly.map(q=>[q.x,q.h,q.z]);
   for(let k=1;k+1<p.length;k++)face(g,p[0],p[k],p[k+1],hue);
  }
 }
 geometry=geometryFor(g);return geometry;
}
export function addHanagasumino(scene,area,sea,ink,localSea){
 const group=new T.Group(), {x,z}=hanagasuminoPoint(area);
 group.name='hanagasumino-vista';group.visible=false;
 const island=new T.Mesh(islandGeometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));
 island.name='hanagasumino-island';island.position.set(x,sea+.025,z);island.userData.distanceFog=.47;
 const waves=meshData(), strips=[-700,-480,-365,-275,-201,-143,-97,-64,-45,-28,-16,0,25,70,230], ys=[-660,-340,-190,-100,-41,12,45,78,110,165,260,430,725];
 const near=new T.Color(0x287eac), afar=new T.Color(0xa0c9dd);
 for(let i=0;i+1<strips.length;i++)for(let j=0;j+1<ys.length;j++){
  const a=strips[i],b=strips[i+1],c=ys[j],d=ys[j+1],y=sea-.003;
  const distance=Math.min(1,Math.hypot((a+b)*.5,(c+d)*.22)/420);
  const tint=near.clone().lerp(afar,distance**.75);
  const A=[a,y,c],B=[b,y,c],C=[b,y,d],D=[a,y,d];
  face(waves,A,D,C,tint);face(waves,A,C,B,tint);
 }
 const ocean=new T.Mesh(geometryFor(waves),createSeaWater({fog:false}));
 ocean.name='vista-open-sea';ocean.userData.distanceFog=.52;
 group.add(ocean,island);scene.add(group);
 return show=>{group.visible=show;if(localSea)localSea.visible=!show;};
}

