// Room followers use the same world-space trail as field followers. Only
// joined actors with a registered model are mounted; no preview actors.
import {createPartyTrail} from './party-trail.mjs?v=partyPolish1';
const MAX_FOLLOWERS=3;
export function partyCompanionIds(roster=[],registered=[]){
 return [...new Set(roster)].filter(id=>id!=='hizuki'&&registered.includes(id)).slice(0,MAX_FOLLOWERS);
}
// Seed the trail through real walkable space on room entry/resume, not
// through the closed exterior threshold. Search behind the leader first,
// and use connected room space when the entry is too narrow.
export function createInteriorPartyTrail(spacing=.82){
 const trail=createPartyTrail(spacing,MAX_FOLLOWERS);
 const step=spacing/4, directions=Array.from({length:8},(_,i)=>[Math.sin(i*Math.PI/4),Math.cos(i*Math.PI/4)]);
 function reset(hero,heading,count,clear){
  const n=Math.min(MAX_FOLLOWERS,Math.max(0,count));
  if(!n){trail.reset(hero);return;}
  const back=[-Math.sin(heading),-Math.cos(heading)];
  const ordered=[...directions].sort((a,b)=>(b[0]*back[0]+b[1]*back[1])-(a[0]*back[0]+a[1]*back[1]));
  // Grid steps use integer coordinates so diagonal straight paths are
  // reproducible and the search cannot cycle.
  const grid=ordered.map(([x,z])=>[Math.round(x),Math.round(z)]);
  const first={x:hero.x,z:hero.z,gx:0,gz:0,length:0,parent:null},queue=[first],visited=new Set(['0,0']);
  const segment=(a,b)=>{for(let i=1;i<=4;i++){const f=i/4;if(!clear({x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}))return false;}return true;};
  const seed=node=>{trail.reset(node);while(node.parent){node=node.parent;trail.push(node);}};
  const separate=()=>{const points=[hero,...Array.from({length:n},(_,i)=>trail.position(i+1))];return points.every((p,i)=>clear(p)&&points.slice(0,i).every(q=>Math.hypot(p.x-q.x,p.z-q.z)>spacing*.6));};
  let longest=first;
  for(let i=0;i<queue.length&&i<4096;i++){
   const a=queue[i];
   if(a.length>longest.length)longest=a;
   if(a.length>=n*spacing){seed(a);if(separate())return;}
   if(a.length>n*spacing+1)continue;
   for(const [dx,dz] of grid){
    const gx=a.gx+dx,gz=a.gz+dz,id=gx+','+gz;if(visited.has(id))continue;
    const b={gx,gz,x:hero.x+gx*step,z:hero.z+gz*step,length:a.length+Math.hypot(dx,dz)*step,parent:a};
    if(!segment(a,b))continue;
    visited.add(id);queue.push(b);
   }
  }
  // Very small rooms can temporarily run short of space; overlapping
  // followers are suppressed by the presentation layer until there is room.
  seed(longest);
 }
 return {reset,push:trail.push,position:trail.position};
}
