import {terrain} from './world.mjs?v=sawaneQuality1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const s=(u)=>(u=clamp(u,0,1),u*u*(3-2*u));
// Only the near authored scene is walkable. Beyond it the mountain sides
// still have geometry so panning cannot expose the under-map or a sky cutout.
export const FRINGE_SIZE=83, FRINGE_EDGES=Object.freeze({w:-27,e:23,n:-24,s:25});
export function fringe(x,z){
 const b=FRINGE_EDGES,X=clamp(x,b.w,b.e),Z=clamp(z,b.n,b.s);
 const d=Math.hypot(x-X,z-Z), join=terrain(X,Z).y;
 const slope=1.15*Math.sin(z*.071+x*.033)+2.2*Math.sin(.11*x+.05*z)+1.76*Math.sin(.055*z-.048*x);
 const crag=1.4*Math.sin(.145*z+.104*x)*Math.sin(.073*x-.097*z);
 const mountain=8.3+Math.abs(x)*.061+Math.abs(z)*.041;
 const retreat= (z>20?-.39*z-8:0);
 return join+(slope+crag)*s(d/13)+mountain*s((d-9)/37)+retreat*s(d/14)-3.1*s(d/18);
}
