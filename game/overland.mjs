import {FAR_WORLD,FAR_WORLD_START} from './lake-voyage.mjs';
import {mountainPass} from './mountain-pass.mjs?v=rockpass1';
import {enterLake,returnFromLake,LOCAL_GATE,LOCAL_START,LAKE_FRONT_GATE,LAKE_FRONT_IN,LAKE_FRONT_START} from './lakeside.mjs?v=lakeVoyage1';
// Regional excerpt of world-study: (95.45,18.05) is 海風の高台,
// (93.6,11.62) is the forest lake. Approximately five game meters per study unit.
export const OVERLAND_START={x:7.25,z:15.25},PASS_GATE={x:8.46,z:17.15};
export const OVERLAND_PASS=mountainPass(PASS_GATE,OVERLAND_START);
export const VILLAGE_GATE={x:-2.2,z:-16.15};
const villageApproach=[.34-VILLAGE_GATE.x,-10.47-VILLAGE_GATE.z],villageLength=Math.hypot(...villageApproach);
export const VILLAGE_OUT=villageApproach.map(v=>v/villageLength);
export const VILLAGE_RETURN={x:VILLAGE_GATE.x+1.95*VILLAGE_OUT[0],z:VILLAGE_GATE.z+1.95*VILLAGE_OUT[1]};
export {LOCAL_START,LOCAL_GATE};
export const OVERLAND_YAW=-.39,SEA=-.3,LAKE=.82;
export const OVERLAND_ROAD=[[8.93,18.14],[7.25,15.25],[6.5,5.5],[3.25,.11],[2.4,-4.5],[.34,-10.47],[-2.2,-16.15],[-3.5,-19.0]];
export const PROMONTORY=[[4.9,2.75],[-2.18,2.6],[-7.9,4.15],[-12.4,3.08]];
export const FAR_ROAD=[[14.5,-13],[FAR_WORLD.x,FAR_WORLD.z],[FAR_WORLD_START.x,FAR_WORLD_START.z],[17.1,-7.02]];
// The eastern valley has no land route from the original side of the lake.
const PREVIOUS_EAST_ROAD=[[1.56,-7.1],[9.1,-4.27],[16.0,-6.6],[21,-8.4],[28.2,-8.06]];
export const EAST_ROAD=[[17.1,-7.02],[21,-8.4],[28.2,-8.06]];
// The crest joins the lake at both shores, then continues to the northern
// mountains and southern coastline. It is actual elevated terrain.
const LAKE_DIVIDE=[[-68,2.5],[-35,4.6],[-26,5.9],[-17,7.9],[-11,9.6],[-6,11.65],[0,13.25],[6,16.0],[12,18.8],[18,21.6],[28,24.5],[45,31]];
export function divideX(z){
 for(let i=1;i<LAKE_DIVIDE.length;i++){
  const [a,x]=LAKE_DIVIDE[i-1],[b,y]=LAKE_DIVIDE[i];
  if(z<=b)return x+(y-x)*Math.max(0,(z-a)/(b-a))+.28*Math.sin(z*.37+.6)+.10*Math.sin(z*.94);
 }
 return LAKE_DIVIDE.at(-1)[1];
}
export const isFarRegion=(x,z)=>x>divideX(z);
export const RETURN_FARM={
 house:{x:11.04,z:18.18,w:1.32,d:.99,y:2.61},
 paddies:[
  {x:10.98,z:15.29,w:1.63,d:.77,y:2.75},
  {x:12.05,z:16.43,w:1.54,d:.77,y:3.19},
  {x:13.13,z:17.59,w:1.45,d:.73,y:3.66}
 ]
};
const farmBenches=[RETURN_FARM.house,...RETURN_FARM.paddies];
const coast=[[-52,-35],[-48,-49],[-36,-57],[-27,-59],[-18,-54],[1,-58],[21,-49],[42,-44],[66,-53],[80,-43],[83,-30],[77,-14],[63,1],[52,16],[40,27],[33,24],[29,31],[18,27],[12.4,25.2],[8.4,21.2],[7.2,20.5],[4.7,20.1],[2.4,18.4],[-1.7,15.4],[-3,13],[-10.9,11.6],[-18,13],[-24,8.8],[-26,4],[-34,0],[-46,-14]];
const clamp=x=>Math.max(0,Math.min(1,x));
const bell=(x,z,a,b,w,d)=>Math.exp(-((x-a)**2/w**2+(z-b)**2/d**2));
const ease=(a,b,d)=>{const s=clamp((d-a)/(b-a));return s*s*(3-2*s);};
function ds(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],u=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));
 return Math.hypot(x-a[0]-dx*u,z-a[1]-dz*u);
}
function lane(x,z,path){let d=1e3;for(let i=1;i<path.length;i++)d=Math.min(d,ds(x,z,path[i-1],path[i]));return d;}
export function shore(x,z){
 let inside=false,d=1e3;
 for(let i=0;i<coast.length;i++){
  const a=coast[i],b=coast[(i+1)%coast.length];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  d=Math.min(d,ds(x,z,a,b));
 }
 return (inside?1:-1)*d+ .42*Math.sin(x*.42+z*.39)+.30*Math.cos(z*.69);
}
export function deepLake(x,z){
 const a=(x-7.2)/7.1,b=(z+17.2)/9.4,k=Math.atan2(b,a);
 return (Math.hypot(a,b)-1-.09*Math.sin(k*3+1.1)-.05*Math.cos(k*6))*7.1;
}
export function geography(x,z,legacy=false){
 const s=shore(x,z),l=deepLake(x,z),road=lane(x,z,OVERLAND_ROAD),side=lane(x,z,PROMONTORY),east=Math.min(lane(x,z,legacy?PREVIOUS_EAST_ROAD:EAST_ROAD),lane(x,z,FAR_ROAD));
 const hills=8.8*bell(x,z,-15,-31,11,16)+10.4*bell(x,z,25,-29,13,18)+11.5*bell(x,z,44,-44,19,22)+6.6*bell(x,z,-30,-17,14,16)+6.8*bell(x,z,35,13,14,13);
 const knoll=1.86*bell(x,z,6,12,10,8)+1.35*bell(x,z,-9,4,13,9);
 const low=1.21+.15*Math.sin(x*.38+z*.22)+.16*Math.cos(z*.41-x*.23)+knoll;
 // A local saddle continues the old road into the foothills. Keep the road
 // profile and the coast, lifting only the shoulders that frame its mouth.
 const foothill=(4.9*bell(x,z,4.8,17.4,2.25,3.65)+3.85*bell(x,z,14.65,16.4,2.65,4.35)
  +1.45*bell(x,z,16.1,19.2,3.20,2.55))*ease(1.0,3.45,road);
 const ridgeDistance=x-divideX(z),ridgeWidth=2.10+.22*Math.sin(z*.29+1);
 const ridge=legacy?0:(5.9+.65*Math.sin(z*.51)+.38*Math.cos(z*.86))*Math.exp(-((ridgeDistance/ridgeWidth)**2));
 const ridgeShoulder=legacy?0:(.75+.55*Math.sin(z*.20+.7)**2)*Math.exp(-((ridgeDistance/4.0)**2));
 const y0=low+foothill+ridge+ridgeShoulder+hills*(.16+.84*ease(.8,6,Math.min(road,side,east))),coastBlend=ease(-1.25,4.5,s),lakeBlend=ease(-.85,2.6,l);
 const y1=y0*lakeBlend+(LAKE-.25+.16*l)*(1-lakeBlend);
 const pass=OVERLAND_PASS.sample(x,z);
 let y=y1*coastBlend+(SEA-.22+.11*s)*(1-coastBlend)+pass.lift*ease(.1,2.15,s);
 // Local, graduated benches are part of the terrain, not floating paddy bins.
 let strongest=0,level=y;
 for(const b of farmBenches){
  const gap=Math.max(Math.abs(x-b.x)-b.w/2,Math.abs(z-b.z)-b.d/2);
  if(gap>.82)continue;
  const f=1-ease(.20,.82,gap);
  if(f>strongest){strongest=f;level=b.y;}
 }
 y+=(level-y)*strongest;
 return {s,l,road,side,east,hills,foothill,ridge,pass,y};
}
export const overlandGrid=soft=>soft?.89:.66, overlandOrigin=[-61,-68];
export function overlandFloor(x,z,d){
 const [ox,oz]=overlandOrigin,a=ox+Math.floor((x-ox)/d)*d,b=oz+Math.floor((z-oz)/d)*d;
 const u=(x-a)/d,v=(z-b)/d,A=geography(a,b).y,C=geography(a+d,b+d).y;
 return u>=v?A*(1-u)+geography(a+d,b).y*(u-v)+C*v:A*(1-v)+geography(a,b+d).y*(v-u)+C*u;
}
export function overlandWalkable(x,z,r=.16,legacy=false){
 if(x<-25+r||x>31-r||z<-29+r||z>21-r)return false;
 for(const [a,b] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
  const t=geography(x+a,z+b,legacy);
  if(t.s<1.8||t.l<.6||t.ridge>2.35||t.hills>3.8&&Math.min(t.road,t.side,t.east)>2.4)return false;
 }
 return true;
}
// Both journey record and suspend data written before the mountain divide
// may point to old paths. Preserve progress and return to safe reachable land.
export function restoreOverlandPosition(x,z,crossed){
 const far=isFarRegion(x,z);
 if(overlandWalkable(x,z)&&(!far||crossed))return {x,z};
 if(!overlandWalkable(x,z,.16,true))return null;
 if(far&&!crossed)return {...VILLAGE_RETURN};
 for(let d=.12;d<=5;d+=.12)for(let i=0;i<24;i++){
  const a=i*Math.PI/12,xx=x+d*Math.cos(a),zz=z+d*Math.sin(a);
  if(isFarRegion(xx,zz)===far&&overlandWalkable(xx,zz))return {x:xx,z:zz};
 }
 return far?{...FAR_WORLD_START}:{...VILLAGE_RETURN};
}
export function walkOverland(p,dx,dz,len,obstacles){
 const n=Math.max(1,Math.ceil(len/.095)),u=dx*len/n,v=dz*len/n,ok=(x,z)=>overlandWalkable(x,z)&&!obstacles?.blocks(p.x,p.z,x,z);
 let d=0;
 for(let i=0;i<n;i++){let x=p.x+u,z=p.z+v;if(!ok(x,z)){
   if(u&&ok(x,p.z))z=p.z;else if(v&&ok(p.x,z))x=p.x;else break;
  }d+=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;
 }
 return d;
}
const travel={
 field:[{id:'ridge-enter',label:'広域フィールドへ',at:enterLake,trigger:.50,map:'world',position:OVERLAND_START,forward:[-.36,-.933]}],
 world:[{id:'overland-return',label:'山裾へ戻る',caption:'山裾・鏡の祠への道',at:PASS_GATE,trigger:.63,map:'field',position:returnFromLake,forward:[-.54,.84]},
 {id:'village-enter',label:'湖畔の村に入る',at:VILLAGE_GATE,trigger:.90,through:VILLAGE_OUT.map(v=>-v),map:'lake',position:LOCAL_START,forward:[0,-1]}],
 lake:[{id:'village-exit',label:'フィールドへ戻る',at:LOCAL_GATE,trigger:1.04,through:[0,1],map:'world',position:VILLAGE_RETURN,forward:VILLAGE_OUT}],
};
const frontTravel={
 world:[travel.world[0],{...travel.world[1],position:LAKE_FRONT_START,forward:LAKE_FRONT_IN}],
 lake:[{...travel.lake[0],at:LAKE_FRONT_GATE,trigger:.85,through:LAKE_FRONT_IN.map(v=>-v)}]
};
export const travelOptions=(zone,front=false)=>(front?frontTravel[zone]:null)??travel[zone]??[];
export const travelAt=(zone,p,cross=false,heading,front=false)=>travelOptions(zone,front).find(({at,trigger,through})=>
 Math.hypot(at.x-p.x,at.z-p.z)<(cross?trigger:trigger+.62)
 &&(!cross||!through||!heading||heading[0]*through[0]+heading[1]*through[1]>.26));

export function lookOverland(p,y,aspect){
 const a=Math.max(.52,Math.min(2.5,aspect)),d=a<.82?16.2:15.0,H=a<.82?16:14.3;
 const u=Math.sin(OVERLAND_YAW),v=-Math.cos(OVERLAND_YAW);
 return {eye:[p.x-u*d,y+H,p.z-v*d],focus:[p.x+u*5.4,y-.55,p.z+v*5.4]};
}
