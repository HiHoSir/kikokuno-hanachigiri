import {project} from '../corner/render.mjs?v=cape-highland1';
import {cameras} from '../webgl/camera.mjs?v=cape-highland1';

export const GLOBE_SEA=-.085;
export function curveIslandHeight(camera,x,z){
 const [cx,,cz]=camera.origin,[rx,,rz]=camera.right;
 const u=(x-cx)*rx+(z-cz)*rz,d=(x-cx)*rz-(z-cz)*rx;
 const r=Math.max(0,Math.hypot(u*.67,d)-(camera.curveFlat??1.72));
 // A flat neighborhood with a tangent continuation into a rounded cap, slightly wider across the view.
 // Rendering only: no coordinate changes to the island, paths or collision.
 return r?-.085*r*r:0;
}
export function globePoint(camera,u,d){
 const [x,,z]=camera.origin,[rx,,rz]=camera.right;
 return [x+rx*u+rz*d,z+rz*u-rx*d];
}
export function globeHorizon(camera=cameras.islandGlobe){
 let min=Infinity;
 for(let d=0;d<16;d+=.08){
  const [x,z]=globePoint(camera,0,d);
  min=Math.min(min,project(camera.key??'islandGlobe',x,GLOBE_SEA+curveIslandHeight(camera,x,z),z)[1]);
 }
 return min;
}
export function addCurvedSea(vertices,camera,flat=false){
 const N=100,M=110,step=.185;
 const v=(i,j)=>{
  const [x,z]=globePoint(camera,(i-N/2)*step,(j-18)*step);
  // Keep the existing shore layer just above this larger ocean surface.
  return [x,GLOBE_SEA-.002+(flat?0:curveIslandHeight(camera,x,z)),z,28,107,150];
 };
 let line=Array.from({length:N+1},(_,i)=>v(i,0));
 for(let j=1;j<=M;j++){
  const next=Array.from({length:N+1},(_,i)=>v(i,j));
  for(let i=0;i<N;i++)vertices.push(...line[i],...line[i+1],...next[i+1],...line[i],...next[i+1],...next[i]);
  line=next;
 }
}
