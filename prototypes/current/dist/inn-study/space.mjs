// Common orthographic projection: rotate all ground axes together, then tilt the view.
// z remains screen-vertical, independent of ground tile angle.
import {rooms,lobby,halls} from './layout.mjs?v=innCourtyard1';
export const yaw=Math.PI*14/180, pitch=Math.PI*47/180;
const co=Math.cos(yaw),si=Math.sin(yaw), sy=Math.sin(pitch), zScale=Math.cos(pitch);
export const A=co,B=si*sy,C=-si,D=co*sy,det=A*D-B*C;
export const xy=(x,y,z=0)=>[A*x+C*y,B*x+D*y-z*zScale];
export const ground=(x,y,z=0)=>[(D*x-C*(y+z*zScale))/det,(-B*x+A*(y+z*zScale))/det];
export const depth=(x,y)=>si*x+co*y;
export const slab=14;
const regions=[lobby,...halls,...rooms.map(r=>[r.x,r.y,r.w,r.h])];
export const raised=regions;
export const stairs=[[126,354,58,21],[641,475,61,22]];
export const treads=stairs.flatMap(([x,y,w,h])=>Array.from({length:5},(_,i)=>({
 x,y:y+i*h/5,w,h:h/5,z:slab*(5-i)/6
})));
const contains=(x,y,[a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h;
export function heightAt(x,y){
 const tread=treads.find(t=>contains(x,y,[t.x,t.y,t.w,t.h]));
 if(tread)return tread.z;
 return regions.some(r=>contains(x,y,r))?slab:0;
}
export function pick(x,y){
 // Test actual elevated surfaces instead of assuming flat ground under the pointer.
 const p=ground(x,y,slab);
 const onStair=treads.map(t=>({t,p:ground(x,y,t.z)})).filter(({t,p})=>contains(...p,[t.x,t.y,t.w,t.h]));
 if(onStair.length)return onStair[0].p;
 if(heightAt(...p)>=slab-.01)return p;
 return ground(x,y);
}
export const innerWallHeight=122;
export const doorwayHeight=102;
export const wallHeight={shoji:innerWallHeight,plaster:innerWallHeight,side:innerWallHeight,cutside:32,front:innerWallHeight,fusuma:doorwayHeight,low:24,rail:29};
// The model stays full height in the world. The camera can show an opaque cut
// section without drawing translucent walls on top of the room furniture.
export function facadeCutaway(room,p,overview){
 return overview||p.x>room.x+5&&p.x<room.x+room.w-5&&p.y>=room.y&&p.y<room.y+room.h+3;
}
export function wallBase(kind){return kind==='low'||kind==='cutside'?0:slab;}
export function projectedBounds(){
 const points=[[87,180,slab+innerWallHeight+5],[753,180,slab+innerWallHeight+5],[90,670,0],[753,670,0],[88,350,0],[88,557,0]].map(q=>xy(...q));
 return [Math.min(...points.map(p=>p[0]))-11,Math.min(...points.map(p=>p[1]))-6,Math.max(...points.map(p=>p[0]))+10,Math.max(...points.map(p=>p[1]))+8];
}
