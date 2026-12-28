import {ground,xy} from '../inn-study/space.mjs';
import {walkable} from '../shop-common/walk.mjs';
const inside=(x,y,[a,b,w,h])=>x>=a&&y>=b&&x<=a+w&&y<=b+h;
export function compile(id,data){
 const {room,entry,door,porch,fixtures,guards,treads,floors,spawn,stops}=data;
 const [x,y,w,h]=room, [ea,eb]=door;
 const sides=porch?[[x+w-5,y,5,porch[1]-y],[x+w-5,porch[1]+porch[3],5,y+h-(porch[1]+porch[3])]]:[[x+w-5,y,5,h]];
 const walls=[[x,y,w,6],[x,y,6,h],...sides,[x,y+h-6,ea-x,6],[eb,y+h-6,x+w-eb,6]];
 const grounds=[room,entry,...porch?[porch]:[]];
 const blocks=[...walls,...guards,...(data.partitions??[]),...fixtures.map(([,x,y,w,h])=>[x,y,w,h])];
 const walk=walkable(grounds,blocks);
 const elevations=[...floors.map(([,x,y,w,h,z])=>[x,y,w,h,Math.floor(z)]),...treads];
 function level(x,y){return elevations.reduce((n,[a,b,w,h,z])=>inside(x,y,[a,b,w,h])?Math.max(z,n):n,0);}
 const heights=[...new Set([0,...elevations.map(v=>v[4])])].sort((a,b)=>b-a);
 function pick(u,v){
  for(const z of heights){const p=ground(u,v,z);if(level(...p)===z&&walk.clear(...p))return p;}
  return ground(u,v);
 }
 const bbox=[...grounds,...walls].flatMap(([x,y,w,h])=>[x,x+w].flatMap(a=>[y,y+h].flatMap(b=>[-13, y===room[1]?113:0].map(z=>xy(a,b,z)))));
 if(porch)bbox.push(xy(451,225,-16),xy(423,68,-16),xy(380,250,-16));
 const bounds=[Math.floor(Math.min(...bbox.map(p=>p[0]))-9),Math.floor(Math.min(...bbox.map(p=>p[1]))-9),Math.ceil(Math.max(...bbox.map(p=>p[0]))+9),Math.ceil(Math.max(...bbox.map(p=>p[1]))+9)];
 return {id,...data,...walk,walls,grounds,blocks,level,pick,bounds,points:[spawn,...stops.map(([,x,y])=>[x,y])]};
}
