import {studyProfile} from './study-profile.mjs?v=cape-walk1';
import {ridgeTrial,ridgeExtent,ridgeForm} from './ridge-form.mjs?v=ridge-rebuild1';
import {fieldForm} from './field-form.mjs?v=fieldparity1';
import {decorationBlocks} from './biota.mjs?v=fieldparity1';
import {continentalShape} from './continental-relief.mjs?v=continental1';
import {ringHeight,ringWalkable,ringRoad,span} from './skybasin.mjs?v=basin1';
import {inIsland,islandCoast,islandHeight,openCell,cellAt,stride,isOriginal,islandTrip,center as oldCenter,data as oldIsland} from './hanamusubi.mjs?v=canon1';
import {scarAt,scarHeight} from './claw.mjs?v=canon1';
import {buildingBlocks} from './settlements.mjs?v=fieldparity1';
import {lands,islets,marks as worldMarks,roads as worldRoads,quays,ferries} from './world-data.mjs?v=fieldparity1';
const RIDGE_TRIAL=ridgeTrial();
const study=studyProfile();
const marks=study?{...worldMarks,...study.marks}:worldMarks;
const roads=study?[...worldRoads,...study.roads]:worldRoads;
export const CAM='worldAtlas', SEA=-.085, sx=.137, sz=.162/Math.sin(57*Math.PI/180);
export const X=x=>(x-50)*sx,Z=z=>(z-28)*sz;
export const fromWorld=(x,z)=>[x/sx+50,z/sz+28];
export const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
export const sm=t=>(t=clamp(t),t*t*(3-2*t));
export const mix=(a,b,t)=>a+(b-a)*t;
export const wave=(x,z)=>Math.sin(x*.47+z*.28)*.33+Math.sin(x*.93-z*.73)*.18+Math.cos(x*.22+z*.85)*.29+Math.sin(x*2.11-z*1.38)*.08;
export function segment(x,z,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],f=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1));
 return Math.hypot(x-a[0]-f*dx,z-a[1]-f*dz);
}
export function pathDist(x,z,p){let d=1e4;for(let i=1;i<p.length;i++)d=Math.min(d,segment(x,z,p[i-1],p[i]));return d;}
function polySigned(x,z,p){
 let inside=false,d2=1e12;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const a=p[i],b=p[j],u=b[0]-a[0],v=b[1]-a[1],k=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1));
  d2=Math.min(d2,(x-a[0]-k*u)**2+(z-a[1]-k*v)**2);
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }return (inside?1:-1)*Math.sqrt(d2);
}
const bounds=Object.entries(lands).map(([id,p])=>[id,p,Math.min(...p.map(a=>a[0])),Math.max(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[1]))]);
export function coast(x,z){
 const original=islandCoast(x,z);if(original)return original;
 let d=-5,id='sea';
 if(study){
  const q=study.coast(x,z),[x0,x1,z0,z1]=study.region;
  if(study.exclusive&&x>=x0-2&&x<=x1+2&&z>=z0-2&&z<=z1+2)return {d:q,id:'study'};
  if(q>d){d=q;id='study';}
 }
 for(const [k,p,x0,x1,z0,z1] of bounds){
  if(x<x0-4||x>x1+4||z<z0-4||z>z1+4)continue;
  const s=polySigned(x,z,p)+wave(x*4.8,z*4.8)*.245;if(s>d){d=s;id=k;}
 }
 if(d<.55)for(const [i,j,rx,rz] of islets){
  if(Math.abs(x-i)>rx+3||Math.abs(z-j)>rz+3)continue;
  const s=(1-Math.hypot((x-i)/rx,(z-j)/rz))*Math.min(rx,rz)+wave(x*4,z*4)*.05;
  if(s>d){d=s;id='islet';}
 }
 return {d,id};
}
export const landRoutes=roads.map(([a,b,via])=>({a,b,mode:'walk',points:[marks[a],...via,marks[b]].map(p=>p.slice(0,2))}));
export const fixedRiver=[[30.5,11.1],[28.7,13.9],[26.3,15.55],[25.1,17.7],[27.3,19.35],[30.6,20.3],[31.55,22.15],[33.25,23.85],[34.3,25.7],[36.85,26.2],[36.7,27.1],[38.5,29.25],[39.1,31.9],[40.8,34.2]];
export const mossRiver=[[9.17,45.35],[9.9,46.5],[11.0,47.25],[12.3,47.41],[13.35,48.49],[13.75,49.57],[12.37,50.56],[10.85,51.2],[10.2,52.3],[10.45,53.2],[11.1,54.7]];
// Spring, two stepped pools, and a short outlet through the south shelves.
// Last point terminates below the tide line rather than at a painted edge.
export const brookLine=[[98.95,17.02],[98.48,17.68],[97.94,18.29],[98.08,18.83],
 [98.44,19.20],[98.43,19.66],[98.18,20.46],[97.92,20.91],[97.81,21.35],
 [98.12,22.25],[98.01,22.78],[97.72,23.06],[97.56,23.35],[97.56,24.03]];
export function brookAt(x,z){
 if(x<97.30||x>99.45||z<16.70||z>24.25)return 99;
 const banks=.125+.036*Math.sin(z*7.8)+.10*sm(1-Math.abs(z-19.35)/.54)+.08*sm(1-Math.abs(z-21.0)/.57);
 return pathDist(x,z,brookLine)-banks;
}
const lake=[[11.6,52.30,1.43,.89],[28.55,10.9,2.50,1.48],[93.75,10.2,2.38,1.02]];
const shape=[
 // True ridges, including the northeast waterfall cliff on the old island.
 [4.4,47.4,2.3,1.75,.72],[6.35,46.8,2.2,1.68,1.00],[7.7,48.05,2.6,1.62,.67],[6.1,49.1,2.0,1.79,.61],[9.3,46.1,2.1,1.49,.70],[10.76,46.22,2.28,1.45,.59],[4.7,51.35,2.25,1.48,.49],[8.7,51.76,2.65,1.69,.40],[15.21,50.15,2.45,2.73,.25],[19.2,47.94,2.1,1.95,.46],

 [12.5,12.3,3.15,2.2,.56],[15.8,11.7,3.3,3,.52],[18.45,9.2,3.3,3.15,.74],[22.8,8.8,2.75,2.7,1.18],[25.7,6.6,3.6,2.3,1.25],[29.65,6.6,3.6,2.2,1.38],[31.8,5.9,3.1,2.96,1.51],[34.85,7.0,3.6,2.55,1.25],[38.85,7.4,2.9,2.7,1.35],[41.9,7.9,3.45,2.55,.89],[44.9,9.7,3.3,2.8,.78],[37.4,10.55,3.1,3.4,.52],[33.4,14.25,3.3,2.3,.55],[35.2,16.7,3.5,3.5,.61],[38.9,15.5,4.9,4.4,.52],[42.8,13.4,5.7,3.15,.39],[50.9,12.9,2.4,2.6,.87],[47.9,16.1,2.8,1.65,.69],[54.2,15.3,2.8,2.5,.87],[50.3,20.7,2.8,2.2,.64],[57.7,14.4,3.4,1.84,.63],[62,12.4,3.5,2.8,.51],[66.0,11.4,3.1,2.2,.62],[73.0,12.2,2.6,2.3,.62],[70.1,18.5,2.3,3.3,.32],[74.7,19.4,2.1,1.66,.44],[22.5,26.4,3.2,1.6,.25],[33.4,29.1,2.3,1.8,.18],[41.5,32.2,3.0,1.5,.37],[47.2,30.8,3.4,1.15,.28],[14.0,16.4,3.7,2.6,.41],
 [101.8,8.35,3.6,2.2,.79],[105.8,8.1,3.0,2.1,.70],[108.4,9.6,2.6,2.9,.70],[103.0,17.55,2.8,3.1,.48],[101.8,23.2,1.6,2.6,.36],[105.2,29.54,2.2,2.1,.26],
 [88.8,5.65,3.5,2.1,.87],[92.1,4.85,3.7,2.3,1.1],[96.85,7.0,3.4,2.6,.85],[95.65,13.9,2.8,2.17,.38],[88,11.2,3.0,1.93,.40],
 [34.2,43.8,3.0,2.0,.72],[36.4,42.9,2.95,2.4,.99],[39.4,45.03,2.2,2.3,.62],[43.5,47.4,2.3,1.8,.23],[32.35,47.7,2.8,2.3,.35],
 [82.7,44.9,3.1,2.1,.64],[87.5,42.0,3.3,2.4,.97],[90.05,40.4,3,2.42,.79],[92.8,42.6,2.85,2.21,.62],[76.8,48.9,3,2,.38],
 [63.45,42.5,2.7,2.2,1.02]
];
export const pathInfo=(x,z)=>{
 let d=1e3, id='';for(const r of landRoutes){const a=pathDist(x,z,r.points);if(a<d){d=a;id=r.a+'-'+r.b;}}return {d,id};
};
export function waters(x,z){
 if(study&&study.coast(x,z)>-.35)return study.waters(x,z);
 const a=x>22&&x<42&&z>10&&z<35?pathDist(x,z,fixedRiver):99;
 const b=99;
 let l=99;for(const [u,v,w,h] of lake){
  const dx=(x-u)/w,dz=(z-v)/h,r=Math.hypot(dx,dz);
  // Asymmetric coves and a narrow promontory interrupt the elliptical
  // lake outline. Only the new continent's lake uses this contour.
  let rim=1;
  if(u>90&&r>.62&&r<1.64){
   const a=Math.atan2(dz,dx);
   rim+=.11*Math.cos(3*a-.62)+.08*Math.sin(5*a+.94)+.034*Math.sin(9*a+.91);
  }
  l=Math.min(l,(r-rim)*h);
 }
 const m=x>8&&x<15&&z>45.35&&z<55?pathDist(x,z,mossRiver):99;
 return {river:Math.min(a-.225,b-.145,m-.21),part:m<Math.min(a,b)?'moss':a<b?'main':'home',lake:l,brook:brookAt(x,z)};
}
export const bridges=[[[12.42,48.69],[14.15,48.52],.44],[[32.60,24.52],[34.32,23.91],.48],[[38.02,30.44],[39.42,30.50],.46]];
if(study?.bridge)bridges.push(study.bridge);
export const bridgeZone=(x,z)=>bridges.some(([a,b,w])=>segment(x,z,a,b)<w);
function deck(x,z){
 for(const [a,b,w] of bridges){const dx=b[0]-a[0],dz=b[1]-a[1],t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);
  if(t<0||t>1||segment(x,z,a,b)>w+.02)continue;
  return mix(terrain(...a),terrain(...b),t)+.029;
 }return -10;
}
export function terrain(x,z,c=coast(x,z)){
 if(inIsland(x,z))return islandHeight(x,z);
 const {d,id}=c;
 if(id==='study')return study.heightAt(x,z,d);
 if(d<=0)return SEA- .023+Math.max(-.4,d*.095);
 if(id==='skybasin')return ringHeight(x,z,d);
 const rock=wave(x*1.34,z*1.27);
 let r=0,k=0;
 for(const [u,v,w,h,n] of shape){
  if(Math.abs(x-u)>w*1.67||Math.abs(z-v)>h*1.67)continue;
  const xx=(x-u)/w, zz=(z-v)/h, ridge=zz+xx*.27;
  const q=Math.hypot(xx,ridge), facet=Math.sin((x-u)*2.15+(z-v)*2.8)*.07;
  const f=Math.max(0,1-q*.665+rock*.108+facet*sm(q/.45)),a=f**1.73*n;
  if(a>r){k=r;r=a;}else k=Math.max(k,a);
 }
 const {d:rd}=d>.28&&id!=='islet'?pathInfo(x,z):{d:99},route=1-sm((rd-.18)/1.05);
 const rim=sm(d/(id==='south'||id==='reef'?1.82:1.30));
 let h=.068+rim*(.14+.10*wave(x,z))+rim*((r*.92+k*.27)*(1-route*.31));
 if(id==='main'){
  const dune=sm((x-52)/4)*(1-sm((x-65)/4))*sm((z-14)/4)*(1-sm((z-27)/4));
  h+=dune*rim*(1-route*.54)*(.21+.31*(.5+.5*Math.sin(x*1.21+z*1.40+Math.sin(z*.69)*.92))**2.8);
 }
 // Keep the ground under existing tracks, crossings and buildings fixed.
 // Blend the physical side slopes outward from them without moving the route.
 if((id==='east'||id==='main')&&d>.055&&rd>.38){
  const {height}=continentalShape(x,z,id,d);
  const micro=fieldForm(x,z,id).lift;
  if((height||micro)&&!bridgeZone(x,z)&&!buildingBlocks(x,z,.28)){
   h+=height*sm((rd-.38)/.67)*sm((d-.055)/.55);
   h+=micro*sm((rd-.38)/.36)*sm((d-.13)/.38);
  }
 }
 if(id==='volcano')h-=.28*sm(1-Math.hypot((x-63.48)/.72,(z-42.45)/.63));
 const w=waters(x,z);
 if(d>.12&&w.lake<.16)h=mix(id==='east'?.22:id==='moss'?.075:.33,h,sm((w.lake+.045)/.27));
 else if(w.river<.22&&d>.10){
   const sill=w.part==='moss'?.068+Math.max(0,54.2-z)*.025:w.part==='home'?.113+Math.max(0,31.55-z)*.092:.044+Math.max(0,33.7-z)*.0104;
   h=mix(sill,h,sm((w.river+.055)/.30)*(1-(bridgeZone(x,z)?.65:0)));
 }
 if(id==='east'&&w.brook<.34&&d>.06){
  // Carved beds and two natural steps, smoothly blend only the banks.
  const y=.026+Math.max(0,23.05-z)*.030+.042*(1-sm((z-19.33)/.24))+.034*(1-sm((z-21.34)/.19));
  h=mix(Math.min(h-.021,y),h,sm((w.brook+.041)/.36));
 }
 const tidal=id==='south'?sm(1-Math.hypot((x-46.6)/3.1,(z-50.15)/2.45)):0;
 h=mix(h,.05+.077*d,tidal*.92);
 if(id==='east'&&x>99&&z>6)h=scarHeight(x,z,h,rim,scarAt(x,z));
 if(id==='east'&&x>101&&z>29.0){const k=ringRoad(x,z);if(k.d<1.13)h=mix(h,k.h,1-sm((k.d-.27)/.86));}
 if(RIDGE_TRIAL&&id==='main')h=ridgeForm(x,z,h,rd);
 return mix(SEA,h,sm(d/(.68+.82*tidal)));
}
export function support(x,z){const b=span(x,z);return b.walk?b.y:inIsland(x,z)?islandHeight(x,z):Math.max(terrain(x,z),deck(x,z));}
export function walkable(x,z){
 if(span(x,z).walk)return true;
 if(inIsland(x,z))return openCell(...cellAt(x,z));
 const c=coast(x,z);if(c.id==='skybasin')return ringWalkable(x,z,c.d);
 if(c.id==='study'){
  if(study.exclusive){
   if(!studySolid(x,z,c.d))return false;
   if(study.track(x,z).d<.46)return true;
   const vx=(terrain(x+.13,z)-terrain(x-.13,z))/(.26*sx),vz=(terrain(x,z+.13)-terrain(x,z-.13))/(.26*sz);
   return Math.hypot(vx,vz)<1.72;
  }
  if(c.d<.145||study.obstacle(x,z))return false;
  const w=study.waters(x,z),r=pathInfo(x,z).d,delta=Math.max(Math.abs(terrain(x+.20,z)-terrain(x-.20,z)),Math.abs(terrain(x,z+.20)-terrain(x,z-.20)));
  return w.lake>=.025&&(w.river>=.095||bridgeZone(x,z))&&(r<.48||delta<.187);
 }
 if(decorationBlocks(x,z)||buildingBlocks(x,z)||c.d<.29||['sea','islet','volcano'].includes(c.id))return false;
 const w=waters(x,z),r=pathInfo(x,z).d,h=terrain(x,z,c);
 if(w.lake<.05||w.brook<.012||w.river<.16&&!bridgeZone(x,z))return false;
 if(x>100&&r>.54){const scar=scarAt(x,z);if(scar.zone>.40&&scar.wall>.57)return false;}
 if(r>.49&&((h>.77&&!(RIDGE_TRIAL&&ridgeExtent(x,z)>.65))||Math.abs(terrain(x+.20,z)-terrain(x-.20,z))>.18||Math.abs(terrain(x,z+.20)-terrain(x,z-.20))>.18))return false;
 return true;
}
export const point=id=>marks[id].slice(0,2);
export function player(id='home'){const [x,z]=id==='home'?oldCenter(oldIsland.spawn):point(id);return {x,z,dist:0,dir:4,moving:false};}
export function avatar(p){return {x:X(p.x),z:Z(p.z),foot:support(p.x,p.z),dist:p.dist,dir:p.dir,moving:p.moving};}
// A swept footprint, tested on both sides of the same segment. The
// old forward-only lookahead could accept A→B while vetoing B→A.
const FOOT=.021, PROBE_STEP=.022;
function studySolid(x,z,land=study.coast(x,z)){
 if(land<.125||study.obstacle(x,z))return false;
 return study.waters(x,z).lake>=.025;
}
function solidFoot(x,z){
 const c=coast(x,z);
 if(c.id==='study'&&study.exclusive)return studySolid(x,z,c.d);
 if(c.id==='skybasin'||span(x,z).walk||c.id==='study')return walkable(x,z);
 if(c.d<.26||['sea','islet','volcano'].includes(c.id)||buildingBlocks(x,z,.06)||decorationBlocks(x,z))return false;
 const w=waters(x,z);
 return w.lake>=.035&&w.brook>=.005&&(w.river>=.135||bridgeZone(x,z));
}
export function canTraverse(ax,az,bx,bz){
 if(inIsland(ax,az)||inIsland(bx,bz))return inIsland(ax,az)&&inIsland(bx,bz)&&stride(ax,az,bx,bz);
 // Canonical evaluation order also avoids float-rounding differences in reverse.
 if(ax>bx||(ax===bx&&az>bz))return canTraverse(bx,bz,ax,az);
 const local=study?.exclusive&&coast(ax,az).id==='study'&&coast(bx,bz).id==='study';
 const dx=bx-ax,dz=bz-az,d=groundDistance(dx,dz);
 const slices=Math.max(1,Math.ceil(d/PROBE_STEP-1e-8));
 const sideX=d?-dz*sz*FOOT/(d*sx):0,sideZ=d?dx*sx*FOOT/(d*sz):0;
 let prev=null;
 for(let i=0;i<=slices;i++){
  const x=i===slices?bx:ax+dx*i/slices,z=i===slices?bz:az+dz*i/slices;
  if(!walkable(x,z))return false;
  // Narrow authored bridge decks have their own continuous footprint;
  // elsewhere a center-only check can't reject a crack between two solids.
  const deck=!local&&(span(x,z).walk||bridgeZone(x,z)),road=local?study.track(x,z).d:pathInfo(x,z).d;
  const shoulder=road<.08?.40:mix(.40,1,sm((road-.08)/.20));
  if(!deck&&(!solidFoot(x+sideX*shoulder,z+sideZ*shoulder)||!solidFoot(x-sideX*shoulder,z-sideZ*shoulder)))return false;
  const grade=road<.26||deck,h=support(x,z);
  if(prev&&(local?Math.abs(h-prev.h)>.0018+1.72*d/slices:!(prev.grade&&grade)&&Math.abs(h-prev.h)>.006+1.83*d/slices))return false;
  prev={h,grade};
 }
 return true;
}
export function step(p,dx,dz,slide=true){
 const a=p.x,b=p.z,ok=(x,z)=>canTraverse(a,b,x,z);
 if(ok(p.x+dx,p.z+dz)){p.x+=dx;p.z+=dz;}
 else if(slide&&study?.exclusive&&coast(a,b).id==='study'){
  // Search symmetric tangents in world space; don't prefer the map X axis.
  const u=dx*sx,v=dz*sz;
  for(const angle of [Math.PI/8,-Math.PI/8,Math.PI/4,-Math.PI/4,3*Math.PI/8,-3*Math.PI/8]){
   const c=Math.cos(angle),s=Math.sin(angle),x=a+c*(u*c-v*s)/sx,z=b+c*(v*c+u*s)/sz;
   if(ok(x,z)){p.x=x;p.z=z;break;}
  }
 }
 else if(slide&&dx&&ok(p.x+dx,p.z))p.x+=dx;
 else if(slide&&dz&&ok(p.x,p.z+dz))p.z+=dz;
 const m=Math.hypot(p.x-a,p.z-b);if(m<1e-7)return false;
 p.dir=(Math.round(Math.atan2((p.x-a)*sx,(p.z-b)*sz)/(Math.PI/4))+8)%8;
 p.dist+=Math.hypot((p.x-a)*sx,(p.z-b)*sz);return true;
}
// Speed is measured in ground-world units, not in screen pixels or atlas cells.
export const WALK_RATE=.54;
export const groundDistance=(dx,dz)=>Math.hypot(dx*sx,dz*sz);
export function moveInput(p,worldX,worldZ,dt){
 const m=Math.hypot(worldX,worldZ);
 if(!m||dt<=0)return false;
 const travel=dt*WALK_RATE/m;
 return step(p,worldX*travel/sx,worldZ*travel/sz);
}
export function followWaypoints(p,points,index,budget,onStep){
 const eps=1e-6;let moved=false,blocked=false;
 while(index<points.length){
  const [x,z]=points[index],dx=x-p.x,dz=z-p.z,d=groundDistance(dx,dz);
  if(d<eps){index++;continue;}
  if(budget<eps)break;
  const spend=Math.min(d,budget),f=spend/d;
  const ok=step(p,dx*f,dz*f,false);
  if(!ok){blocked=true;break;}
  moved=true;budget-=spend;onStep?.(p);
  // Keep the unspent part of the frame when a corner is reached.
  if(groundDistance(x-p.x,z-p.z)<eps)index++;
 }
 return {index,budget,moved,blocked,arrived:index>=points.length};
}
export const ferryRoutes=ferries.map(([a,b,via])=>({a,b,mode:'ship',points:[quays[a],...via,quays[b]]}));
export function trip(from,to,walkingOnly=false){
 const fromIsland=typeof from==='object'?inIsland(from.x,from.z):isOriginal(from),toIsland=isOriginal(to);
 if(fromIsland&&toIsland)return islandTrip(from,to);
 if(fromIsland){
  const a=islandTrip(from,'homePort'),b=trip0('homePort',to,walkingOnly);
  return a&&b?[...a,...b]:null;
 }
 if(toIsland){
  const a=trip0(from,'homePort',walkingOnly),b=islandTrip('homePort',to);
  return a&&b?[...a,...b]:null;
 }
 return trip0(from,to,walkingOnly);
}
function trip0(from,to,walkingOnly=false){
 if(!marks[from]||!marks[to])return null;
 const routes=walkingOnly?landRoutes:[...landRoutes,...ferryRoutes],ds={[from]:0},prev={},open=new Set([from]);
 while(open.size){const n=[...open].sort((a,b)=>ds[a]-ds[b])[0];open.delete(n);if(n===to)break;
  for(const r of routes){if(r.a!==n&&r.b!==n)continue;const next=r.a===n?r.b:r.a, points=r.a===n?r.points:[...r.points].reverse();
   const cost=ds[n]+points.reduce((d,p,i)=>d+(i?Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1]):0),0)*(r.mode==='ship'?.72:1);
   if(cost<(ds[next]??Infinity)){ds[next]=cost;prev[next]={from:n,to:next,points,mode:r.mode};open.add(next);}
  }
 }
 if(!(to in ds))return null;const out=[];for(let n=to;n!==from;n=prev[n].from)out.unshift(prev[n]);return out;
}
export function docks(p,limit=1.38){return Object.keys(quays).filter(k=>Math.hypot(p.x-marks[k][0],p.z-marks[k][1])<=(k==='homePort'?.31:limit));}
export function nearby(p,limit=1.25){
 if(inIsland(p.x,p.z))limit=Math.min(limit,.25);
 let dst=limit,id='';for(const k of Object.keys(marks)){const d=Math.hypot(p.x-marks[k][0],p.z-marks[k][1]);if(d<dst){dst=d;id=k;}}return id;
}
export function lineWalk(a,b){
 if(!inIsland(...a)&&!inIsland(...b))return canTraverse(...a.slice(0,2),...b.slice(0,2));
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.10);
 let prior=a;
 for(let i=0;i<=n;i++){
  const p=[mix(a[0],b[0],i/(n||1)),mix(a[1],b[1],i/(n||1))];
  if(!walkable(...p)||(inIsland(...prior)&&!stride(...prior,...p)))return false;
  prior=p;
 }
 return true;
}
