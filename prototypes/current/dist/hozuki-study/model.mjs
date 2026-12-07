import {map} from './map-data.mjs';
export {map};
export const CAM='hozuki', TILE=.655, DECK=.035, WATER=-.15, SPEED=1.15, RADIUS=.136;
const key=(x,z)=>x+':'+z, lookup=a=>new Set(a.map(p=>key(...p)));
export const blocked=lookup(map.blocked), waters=lookup(map.water), roads=lookup(map.road), gravels=lookup(map.gravel);
const fence=lookup(map.placements.auto_fence);
export const X=x=>(x-10.5)*TILE, Z=z=>(z-9.35)*TILE;
export const at=(x,z,y)=>[X(x),y,Z(z)];
export const cell=(x,z)=>[Math.floor(x+1e-7),Math.floor(z+1e-7)];
export const center=([x,z])=>[x+.5,z+.5];
export function floor(x,z){
 if(x>=8.20&&x<=12.80&&z>=.98&&z<3.07)return .32;
 if(x>=10.14&&x<=10.86&&z>=3.07&&z<3.70)return .32*Math.max(0,1-(z-3.07)/.63);
 if(x>=6.92&&x<=8.13&&Math.abs(z-13.5)<=.37)return DECK;
 return 0;
}
export function tileWalk(x,z){
 return x>=0&&z>=0&&x<map.size[0]&&z<map.size[1]&&!blocked.has(key(x,z));
}
function valid(x,z){
 const [a,b]=cell(x,z);
 if(!tileWalk(a,b))return false;
 if(a===7&&b===13&&Math.abs(z-13.5)>.365)return false;
 // Only the opening between the real jambs is navigable.
 for(const h of map.buildings){
   if(h.type==='building_belltower')continue;
   const [u,v]=h.door;
   if(a===u&&b===v&&z<v+.35&&Math.abs(x-u-.5)>.27)return false;
 }
 return true;
}
export function canStand(x,z,r=RADIUS){
 return valid(x,z)&&[0,1,2,3,4,5,6,7].every(i=>valid(x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4)));
}
export function player(p=map.spawn){
 const [u,v]=center(p);
 return {u,v,x:X(u),z:Z(v),foot:floor(u,v),moving:false,dist:0,dir:4};
}
export function step(p,du,dv,slide=true){
 const n=Math.max(1,Math.ceil(Math.hypot(du,dv)/.072));du/=n;dv/=n;
 const [fromU,fromV]=[p.u,p.v];
 for(let i=0;i<n;i++){
  const u=p.u+du,v=p.v+dv;
  if(canStand(u,v)){p.u=u;p.v=v;continue;}
  if(slide&&canStand(u,p.v))p.u=u;
  if(slide&&canStand(p.u,v))p.v=v;
 }
 const dx=p.u-fromU,dz=p.v-fromV,d=Math.hypot(dx,dz);
 if(d<1e-7)return false;
 p.x=X(p.u);p.z=Z(p.v);p.foot=floor(p.u,p.v);p.dir=(Math.round(Math.atan2(dx,dz)*4/Math.PI)+8)%8;p.dist+=d*TILE;
 return true;
}
export const routes=[
 ['鐘撞堂',map.buildings.at(-1).approach],['旅人の宿',map.buildings[0].approach],
 ['花見茶屋',map.buildings[3].approach],['畑の木橋',[7,13]],['武具屋',map.buildings[1].approach],['南の入口',map.spawn]
];
export function route(from,to){
 const f=cell(...from),k=q=>key(...q),parent=new Map([[k(f),null]]),queue=[f];
 for(let i=0;i<queue.length;i++){
  const q=queue[i];if(k(q)===k(to)){
   const steps=[];for(let v=q;v;v=parent.get(k(v)))steps.push(center(v));return steps.reverse();
  }
  for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){
   const p=[q[0]+dx,q[1]+dz];if(!tileWalk(...p)||parent.has(k(p)))continue;
   const mid=center(q).map((v,i)=>(v+center(p)[i])/2);
   if(!canStand(...mid)||!canStand(...center(p)))continue;
   parent.set(k(p),q);queue.push(p);
  }
 }
 return [];
}
export function place(u,v){
 const [a,b]=cell(u,v);
 return map.buildings.find(h=>[h.door,h.approach].some(([x,z])=>x===a&&z===b))?.name||
 (a===7&&b===13?'鬼灯畑の木橋':map.exits.some(([x,z])=>x===a&&z===b)?'南の出口':b<5?'北の鐘撞堂と宿':b>11&&a<8?'鬼灯畑':b>11&&a>12?'武具屋の小径':'村の表通り');
}
