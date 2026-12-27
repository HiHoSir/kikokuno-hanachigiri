// One real ship, two distinct water berths and separate walkable pier anchors.
// These atlas coordinates are in the same metres as windTerrain().
import {VESSELS,canNavigateVessel} from './sea-vessel-stage.mjs?v=compactVillage2';
const pt=(x,z)=>Object.freeze({x,z}),port=(id,pier,berth,board,land)=>Object.freeze({id,pier:Object.freeze(pier),berth:Object.freeze(berth),board,land});
export const INNER_PORTS=Object.freeze({
 wind:port('wind',{a:pt(228.6527624309392,53.43922651933702),b:pt(233.7527624309392,53.43922651933702),width:.86,y:1.02},{x:235.1027624309392,z:52.53922651933702,yaw:.12},pt(233.20,53.43922651933702),pt(230.5,53.43922651933702)),
 forest:port('forest',{a:pt(261.36,55.03),b:pt(254.35,55.03),width:1.05,y:1.02},{x:253,z:54.13,yaw:.12},pt(254.90,55.03),pt(261.36,55.03))
});
export const INNER_SEA_LEVEL=-.3,INNER_BOAT_SPEED=4.2;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function pierContains(p,q,r=0){return p.x>=Math.min(q.a.x,q.b.x)+r&&p.x<=Math.max(q.a.x,q.b.x)-r&&Math.abs(p.z-q.a.z)<=q.width-r;}
export function forestPierAt(p,r=0){const q=INNER_PORTS.forest.pier;return p.x>=q.b.x+r&&p.x<=q.a.x-r&&Math.abs(p.z-q.a.z)<=q.width-r;}
export function forestLandingWalkable(p,r,terrain){
 if(forestPierAt(p,r))return true;
 if(dist(p,INNER_PORTS.forest.land)>5.5-r)return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([x,z])=>{
  const q={x:p.x+x,z:p.z+z},t=terrain(q);return forestPierAt(q)||t.outlineIsland==='forest'&&t.kind==='land'&&t.shore>.35;
 });
}
// Check sections of the actual hull rather than permitting the center of a
// ship to pass through a bank. The same capability gates apply to each point.
export function innerHullClear(p,terrain,partySize=2){
 if(!p||!Number.isFinite(p.yaw))return false;
 const {length,width}=VESSELS.inner,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 for(const [z,w] of [[-.5,.06],[-.35,.68],[-.15,.96],[.15,1],[.35,.65],[.5,.03]]){
  for(const sign of [-1,0,1]){const X=width*.5*w*sign,Z=length*z;
   const q={x:p.x+X*c+Z*s,z:p.z-X*s+Z*c};
   if(Object.values(INNER_PORTS).some(port=>pierContains(q,port.pier))||!canNavigateVessel(VESSELS.inner,q,{partySize,terrain}))return false;
  }
 }
 return canNavigateVessel(VESSELS.inner,p,{partySize,terrain});
}
export function steerInner(p,u,v,length,terrain,partySize=2){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(length)||length<=0||!innerHullClear(p,terrain,partySize))return 0;
 u/=mag;v/=mag;const n=Math.ceil(length/.15),step=length/n;let moved=0;
 for(let i=0;i<n;i++){
  let next=null;
  for(const [a,b] of [[u,v],[u,0],[0,v]]){
   if(!a&&!b)continue;
   const q={x:p.x+a*step,z:p.z+b*step,yaw:Math.atan2(a,b)};
   if(innerHullClear(q,terrain,partySize)){next=q;break;}
   // A moored boat can push off sideways during the first few centimetres
   // before its bow is clear enough to rotate.
   q.yaw=p.yaw;if(innerHullClear(q,terrain,partySize)){next=q;break;}
  }
  if(!next)break;moved+=dist(p,next);Object.assign(p,next);
 }
 return moved;
}
export function innerPortAt(p,terrain,partySize=2){
 return Object.values(INNER_PORTS).find(q=>dist(p,q.berth)<1.65&&innerHullClear(q.berth,terrain,partySize))??null;
}
export function innerBoatFrame(p,time=0){
 const bob=.025*Math.sin(time*1.8),y=INNER_SEA_LEVEL+.015+bob,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const onDeck=(x,z,h)=>({x:p.x+x*c+z*s,z:p.z-x*s+z*c,y:y+h,bearing:p.yaw});
 // HIZUKI stands at the tiller on the stern deck. WhiteTae sits on the
 // forward actual bench; the low-seat rig's feet rest on the deck itself.
 const hero=onDeck(0,-1.72,.16),passenger={...onDeck(0,VESSELS.inner.seats[1].z,.16),seated:true,moving:false};
 return {boat:{...p,y},hero,passenger,bearing:p.yaw,sailing:false,inner:true,done:false};
}

// Atlas-space arrival data for the shared map transition. Boarding at the
// forest pier and landing there stay in the continuous world; only the local
// Hashimori east port actually crosses a scene boundary.
export function innerPortTravel(zone,action,port){
 if(!port||!['wind','forest'].includes(port.id)||!['board','land'].includes(action))return null;
 const map=action==='board'||port.id==='forest'?'world':'east-port';
 const f=action==='board'?innerBoatFrame(port.berth):null;
 const position=action==='board'?{x:f.hero.x,z:f.hero.z}:port.board;
 const forward=action==='board'?[Math.sin(f.bearing),Math.cos(f.bearing)]:[port.id==='wind'?-1:1,0];
 return {map,position,forward,sceneChange:zone!==map};
}
