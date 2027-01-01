// One real ship, two distinct water berths and separate walkable pier anchors.
// These atlas coordinates are in the same metres as windTerrain().
import {VESSELS,canNavigateVessel} from './sea-vessel-stage.mjs?v=coastalBoat1';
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
export function innerHullClear(p,terrain,partySize=2,strictDepth=true){
 if(!p||!Number.isFinite(p.yaw))return false;
 const {length,width}=VESSELS.inner,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 for(const [z,w] of [[-.5,.06],[-.35,.68],[-.15,.96],[.15,1],[.35,.65],[.5,.03]]){
  for(const sign of [-1,0,1]){const X=width*.5*w*sign,Z=length*z;
   const q={x:p.x+X*c+Z*s,z:p.z-X*s+Z*c};
   const t=terrain(q);if(Object.values(INNER_PORTS).some(port=>pierContains(q,port.pier))||!canNavigateVessel(VESSELS.inner,q,{partySize,terrain:()=>t})||strictDepth&&(Number.isFinite(t?.y)&&t.y>INNER_SEA_LEVEL-.04||Number.isFinite(t?.surface)&&t.surface>INNER_SEA_LEVEL-.04))return false;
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
// Natural shore transfer. The deck remains at its actual navigable berth;
// only a short crossing over the bank reaches a certified dry foot anchor.
// All directions derive from the hull rather than a designer-placed trigger.
const shoreRegion=t=>['preserved','corridor','wind','forest','inner-islet'].includes(t?.region);
const shoreDry=t=>shoreRegion(t)&&t.kind==='land'&&!t.tidePool&&!t.bridge&&!t.blockedRock&&!t.reef&&t.shore>=.38&&t.y>INNER_SEA_LEVEL+.08;
const terrainSlope=(p,terrain)=>Math.hypot((terrain({x:p.x+.24,z:p.z}).y-terrain({x:p.x-.24,z:p.z}).y)/.48,(terrain({x:p.x,z:p.z+.24}).y-terrain({x:p.x,z:p.z-.24}).y)/.48);
export function innerShoreAt(p,terrain,walkable,partySize=2){
 if(typeof walkable!=='function'||!p||![p.x,p.z,p.yaw].every(Number.isFinite))return null;
 const near=terrain(p);if(!near||near.shore < -5||!innerHullClear(p,terrain,partySize)||innerPortAt(p,terrain,partySize))return null;
 const {width,length}=VESSELS.inner,c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const world=(x,z)=>({x:p.x+x*c+z*s,z:p.z-x*s+z*c});
 const rays=[[-1,0,0],[1,0,0],[-1,0,-1.1],[1,0,-1.1],[-1,0,1.1],[1,0,1.1],[0,-1,0],[0,1,0]],candidates=[];
 for(const [u,v,along] of rays){
  // Only use actual side or end of the hull, never a diagonal through it.
  const edgeX=u*width*.5*(along? .88:1),edgeZ=v*length*.5+along;
  let emerged=false,prevY=null;
  for(let d=.12;d<=2.22;d+=.12){
   const q=world(edgeX+u*d,edgeZ+v*d),t=terrain(q);
   if(!t||t.reef||t.blockedRock||t.bridge||t.tidePool)break;
   if(t.kind==='sea'){if(emerged)break;continue;}
   if(t.kind!=='land'||!shoreRegion(t)||t.y>INNER_SEA_LEVEL+1.02)break;
   emerged=true;
   if(prevY!==null&&Math.abs(t.y-prevY)>.12)break;
   prevY=t.y;
   if(!shoreDry(t)||!walkable(q)||terrainSlope(q,terrain)>.62)continue;
   // A landing needs room to step inland and turn around. This also
   // rejects isolated rock slivers and narrow wet ledges.
   const direction={x:u*c+v*s,z:-u*s+v*c};
   if(![.24,.48,.72,.96,1.20,1.44].every(k=>{const n={x:q.x+direction.x*k,z:q.z+direction.z*k},g=terrain(n);return shoreDry(g)&&walkable(n)&&terrainSlope(n,terrain)<.72;}))continue;
   candidates.push({distance:d,port:{id:'shore',berth:{x:p.x,z:p.z,yaw:p.yaw},board:q,land:q,forward:[direction.x,direction.z]}});break;
  }
 }
 return candidates.sort((a,b)=>a.distance-b.distance)[0]?.port??null;
}
// Board within a short dry approach. A natural mooring is closer than
// a constructed pier; neither is an invitation to teleport over water.
export const SHORE_BOARD_REACH=1.80;
export function innerPortBoardable(port,p,walkable){
 if(!['shore','wind','forest'].includes(port?.id)||!port.board||!p||typeof walkable!=='function'||dist(p,port.board)>(port.id==='shore'?SHORE_BOARD_REACH:4.0))return false;
 const n=Math.max(1,Math.ceil(dist(p,port.board)/.12));
 for(let i=0;i<=n;i++){const q={x:p.x+(port.board.x-p.x)*i/n,z:p.z+(port.board.z-p.z)*i/n};if(!walkable(q))return false;}
 return true;
}
export const innerShoreBoardable=(port,p,walkable)=>port?.id==='shore'&&innerPortBoardable(port,p,walkable);
export function validateInnerMooring(mooring,terrain,walkable,partySize=2){
 if(!mooring?.berth||!mooring.board||![mooring.board.x,mooring.board.z].every(Number.isFinite))return null;
 const q=innerShoreAt(mooring.berth,terrain,walkable,partySize);
 if(!q||dist(q.board,mooring.board)>.0001)return null;
 return q;
}
// Earlier saves occasionally floated over the shallow visible sand. Only
// a previously valid hull can be recovered, never an invalid story or sea
// boundary; keep its heading and move the minimum distance to real water.
export function restoreInnerSail(p,terrain,partySize=2){
 if(innerHullClear(p,terrain,partySize))return p;
 if(!innerHullClear(p,terrain,partySize,false))return null;
 for(let d=.10;d<=3.01;d+=.10)for(let i=0;i<24;i++){const a=i*Math.PI/12,q={x:p.x+d*Math.cos(a),z:p.z+d*Math.sin(a),yaw:p.yaw};if(innerHullClear(q,terrain,partySize))return q;}
 return null;
}
// Rescue to a different island cannot strand the party on the other side.
export function innerRescueDock(dock,mooring,destinationRegion,terrain){
 const here=dock==='shore'?terrain(mooring?.board??INNER_PORTS.wind.land).region:dock;
 const landmass=r=>['preserved','corridor','wind'].includes(r)?'wind':r;
 const target=destinationRegion==='forest'?'forest':'wind';
 return landmass(here)===target?{dock,mooring}:{dock:target,mooring:null};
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
// Both harbors are physical field piers. Boarding or landing on the same
// continuous world does not require a scene transition.
export function innerPortTravel(zone,action,port){
 if(!port||!['wind','forest','shore'].includes(port.id)||!['board','land'].includes(action))return null;
 const map='world';
 const f=action==='board'?innerBoatFrame(port.berth):null;
 const position=action==='board'?{x:f.hero.x,z:f.hero.z}:port.board;
 const forward=action==='board'?[Math.sin(f.bearing),Math.cos(f.bearing)]:port.id==='shore'?port.forward:[port.id==='wind'?-1:1,0];
 return {map,position,forward,sceneChange:zone!==map};
}
