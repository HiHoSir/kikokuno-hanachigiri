import {billboards,spriteRays} from './battle-silhouette.mjs';
import {X,Z,fromWorld,canTraverse,walkable,support,bridgeZone,landRoutes} from './model.mjs?v=ridge-rebuild1';
import {inIsland} from './hanamusubi.mjs?v=canon1';
import {span} from './skybasin.mjs?v=basin1';
import {actorGround} from './landform.mjs?v=ridge-rebuild1';
import {marks} from './world-data.mjs?v=fieldparity1';
import {cameraFor,SUBJECTS,zones,SKY_CAMERAS} from './encounter-plan.mjs?v=ridge-rebuild1';
import {battleSegments} from './battle-geometry.mjs';

export const checks={
 mossPass:{to:'mossBridge',button:'森の小径を歩く',armed:.09,reverse:true},
 mossBridge:{to:'mossPass',button:'苔川の橋を渡る',armed:.018},
};
export function testLeg(p,id){
 const info=checks[id];
 const route=landRoutes.find(r=>info?.reverse?r.a===info.to&&r.b===id:r.a===id&&r.b===info?.to);
 const q=marks[id];
 // The demo starts only from its start marker; manual movement is always possible.
 if(!route||Math.hypot(p.x-q[0],p.z-q[1])>.15||!canTraverse(p.x,p.z,q[0],q[1]))return null;
 return {...route,from:id,to:info.to,points:[[p.x,p.z],...(info.reverse?route.points.slice().reverse():route.points)]};
}
export function createEncounterClock(rng=Math.random){
 let left=0,retry=0;
 const rest=()=>{left=1.05+rng()*1.45;retry=0;};rest();
 return {
  reset:rest,
  arm(distance){left=distance;retry=0;},
  advance(distance,valid){
   if(!valid||!(distance>0))return false;
   left-=distance;retry-=distance;
   if(left>0||retry>1e-7)return false;
   retry=.055;
   return true;
  }
 };
}
export const onBridge=(x,z)=>bridgeZone(x,z)||span(x,z).walk;
const safePoint=(x,z)=>!inIsland(x,z)&&!onBridge(x,z)&&walkable(x,z);
const bridgeInLine=(a,b)=>[.25,.5,.75].some(t=>onBridge(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t));
const point=(x,z)=>({x:X(x),z:Z(z),foot:actorGround(x,z,support(x,z))});
const forest={sky:[[93,140,146],[187,205,174]],mist:[138,167,153]};
function profile(x,z){
 if(z>43&&x<22)return ['moss',forest,z>49?'雫森の小径':'苔川のほとり'];
 if(x>92&&x<99&&z>14&&z<19)return ['gateArrival',zones.gateArrival,'海風の高台'];
 if(z<14&&x>28&&x<37)return ['ice',zones.ice,'雪原と凍湖'];
 if(x>53&&x<65&&z>18&&z<27)return ['dunes',zones.dunes,'風紋の砂漠'];
 return ['field',zones.field,'街道'];
}
function localGeometry(mesh,replacements,hero,coast,lifeTrees){
 const result=new Map(),r=1.68,bin=.22;
 const minX=hero.x-r,maxX=hero.x+r,minZ=hero.z-r,maxZ=hero.z+r;
 function collect(v,start,end){
  for(let i=start;i<end;i+=18){
   const x=v[i],x2=v[i+6],x3=v[i+12];
   if((x<minX&&x2<minX&&x3<minX)||(x>maxX&&x2>maxX&&x3>maxX))continue;
   const z=v[i+2],z2=v[i+8],z3=v[i+14];
   if((z<minZ&&z2<minZ&&z3<minZ)||(z>maxZ&&z2>maxZ&&z3>maxZ))continue;
   const face=[x,v[i+1],z,x2-x,v[i+7]-v[i+1],z2-z,x3-x,v[i+13]-v[i+1],z3-z];
   for(let a=Math.max(Math.floor(minX/bin),Math.floor(Math.min(x,x2,x3)/bin));a<=Math.min(Math.floor(maxX/bin),Math.floor(Math.max(x,x2,x3)/bin));a++)
    for(let b=Math.max(Math.floor(minZ/bin),Math.floor(Math.min(z,z2,z3)/bin));b<=Math.min(Math.floor(maxZ/bin),Math.floor(Math.max(z,z2,z3)/bin));b++){
     const key=a*512+b,list=result.get(key);
     if(list)list.push(face);else result.set(key,[face]);
    }
  }
 }
 for(const [part] of battleSegments(mesh,replacements,{hero},{coastGeometry:coast,lifeTrees,treeRadius:2.17}))collect(part,0,part.length);
 return {result,bin};
}
function blocked({result,bin},[x,y,z],[tx,ty,tz],end=.975){
 const a=tx-x,b=ty-y,c=tz-z;
 const y0=Math.min(y,ty),y1=Math.max(y,ty);
 for(let i=Math.floor(Math.min(x,tx)/bin);i<=Math.floor(Math.max(x,tx)/bin);i++)
 for(let j=Math.floor(Math.min(z,tz)/bin);j<=Math.floor(Math.max(z,tz)/bin);j++)
 for(const [px,py,pz,ux,uy,uz,vx,vy,vz] of result.get(i*512+j)??[]){
  if((py<y0&&py+uy<y0&&py+vy<y0)||(py>y1&&py+uy>y1&&py+vy>y1))continue;
  const hx=b*vz-c*vy,hy=c*vx-a*vz,hz=a*vy-b*vx;
  const d=ux*hx+uy*hy+uz*hz;
  if(Math.abs(d)<1e-10)continue;
  const qx=x-px,qy=y-py,qz=z-pz;
  const u=(qx*hx+qy*hy+qz*hz)/d;
  if(u<0||u>1)continue;
  const kx=qy*uz-qz*uy,ky=qz*ux-qx*uz,kz=qx*uy-qy*ux;
  const v=(a*kx+b*ky+c*kz)/d;
  if(v<0||v+u>1)continue;
  const t=(vx*kx+vy*ky+vz*kz)/d;
  if(t>.002&&t<end)return true;
 }
 return false;
}
const angles=[0,24,-24,48,-48,72,-72,88,-88];
const oldCameras=[[23,.66,.18,.62,-.42],[25,.61,-.20,.60,.43],[27,.61,.23,.68,-.49],[27,.61,-.23,.68,.49]];
export function chooseEncounter(p,mesh,replacements,{plain=false,legacy=false}={}){
 if(!safePoint(p.x,p.z))return null;
 const hero=point(p.x,p.z),[id,style,name]=profile(p.x,p.z);
 const tris=localGeometry(mesh,replacements,hero,id==='gateArrival'&&!plain,!legacy);
 const theta=p.dir*Math.PI/4;
 const cameras=legacy?oldCameras:SKY_CAMERAS;
 for(const angle of angles)for(const gap of [.24,.31,.19]){
  const a=theta+angle*Math.PI/180,[x,z]=fromWorld(hero.x+gap*Math.sin(a),hero.z+gap*Math.cos(a));
  if(!safePoint(x,z)||bridgeInLine([p.x,p.z],[x,z])||!canTraverse(p.x,p.z,x,z))continue;
  // Wide solid footing for the guardian, not a center point balancing on an edge.
  if([[.048,0],[-.048,0],[0,.048],[0,-.048]].some(([u,v])=>!safePoint(...fromWorld(X(x)+u,Z(z)+v))))continue;
  const foe=point(x,z);
  if(Math.abs(foe.foot-hero.foot)>.113)continue;
  for(const [i,tune] of cameras.entries()){
   const zone={...style,name,camera:tune};
   const event={id,zone,hero,foe,random:true,angle,cameraIndex:i};
   const cam=cameraFor(event);
   const [cx,cy,cz]=cam.eye,[mx,mz]=fromWorld(cx,cz);
   if(cy-actorGround(mx,mz,support(mx,mz))<(legacy?.18:.14))continue;
   const image=billboards(cam,[[hero,SUBJECTS.hero.height],[foe,SUBJECTS.foe.height]]);
   if(image.some(q=>q.d<=0||q.fy-q.ty<(legacy?106:72)||q.ty<36||q.fy>375||q.fx-q.w/2<16||q.fx+q.w/2>644))continue;
   const [h,f]=image;
   if(h.d<=f.d||Math.abs(h.fx-f.fx)<(h.w+f.w)*.33)continue;
   if(image.some((box,j)=>{
    const rays=spriteRays(cam,box,j);
    return rays.filter(q=>blocked(tris,cam.eye,q,.992)).length>(j?1:0);
   }))continue;
   return event;
  }
 }
 return null;
}
