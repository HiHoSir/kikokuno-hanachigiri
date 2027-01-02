// Sawane only. Worked rice terraces follow the approved existing paddy plan;
// no terrain, collision, story, camera, field radius, or crop data is replaced.
import * as T from './assets/three.mjs';
import {bands,paddyGauge,pathDistance,canWalk,streamX,streamWidth,base} from './world.mjs?v=walkAssist1';
import {onSluiceDeck,SLUICE} from './sluice.mjs?v=valley17';
import {appendWeatheredStone,geometryFor,meshData,face} from './ink-props.mjs?v=rockPaint1';
import {rockPaintMaterial} from './rock-paint.mjs?v=rockPaint1';
import {addSawanePlant} from './sawane-plant-shapes.mjs?v=sawane1';
import {celMaterial} from './toon.mjs';
const C=x=>new T.Color(x),clamp=x=>Math.max(0,Math.min(1,x));
const rand=(a,b)=>{const x=Math.sin(a*31.371+b*91.527)*43758.5453;return x-Math.floor(x);};
const blend=(a,b,t)=>a+(b-a)*t;
const paddyOffset=(b,x)=>b.lean*(x-b.x)+.10*Math.sin((x-b.x)*.31);
// Same chamfered plans as world.paddyGauge. No new terraces, no square
// borders, and no stones crossing an established path or planted bed.
export function terraceEdge(b,side,u,scale){
 const a=side==='east'?Math.min(1,1.74-Math.abs(u)):u;
 const q=side==='east'?u:Math.min(1,1.74-Math.abs(u));
 const x=b.x+a*b.w*scale,z=b.z+paddyOffset(b,x)+q*b.h*scale;
 return {x,z};
}
const along=(b,s,u,scale)=>{const a=terraceEdge(b,s,u-.008,scale),d=terraceEdge(b,s,u+.008,scale);return Math.atan2(-(d.z-a.z),d.x-a.x);};
function safeBerm(terrain,x,z,rx=.09,rz=.09){
 if(pathDistance(x,z)<1.29||onSluiceDeck(x,z)||terrain(x,z).type!=='berm')return false;
 // All stones are inside the pre-existing unwalkable support. Footprint
 // checks use the real player policy, not art alpha or a new barrier.
 return [[0,0],[-rx,0],[rx,0],[0,-rz],[0,rz]].every(([dx,dz])=>!canWalk(x+dx,z+dz,.16,true));
}
// Lower fields receive water below the old sluice, as the existing dialogue
// says. A buried stone-lined feeder crosses the dry path; only real open
// mouths and short exposed rills on non-walkable banks are drawn.
// Higher plot is fed uphill independently, not uphill from the lower gate.
export function irrigationPlan(terrain,height){
 const intakeZ=SLUICE.z+.92,intakeX=streamX(intakeZ)-streamWidth(intakeZ)+.21;
 const head=base(intakeX,intakeZ)-.255;
 const entries=[];
 for(const [i,side,u] of [[1,'east',-.15],[2,'east',-.22],[3,'south',-.39],[4,'south',-.42]]){
  const b=bands[i],points=[];
  // The fourth/fifth spill trough is at the edge away from the path.
  const lip=(s)=>side==='south'?{x:b.x+u*b.w*s,z:b.z+paddyOffset(b,b.x+u*b.w*s)-Math.min(1,1.74-Math.abs(u))*b.h*s}:terraceEdge(b,side,u,s);
  for(let k=0;k<=8;k++){
   const f=k/8,p=lip(blend(.985,.835,f)),t=terrain(p.x,p.z);
   if(!['berm','paddy'].includes(t.type)||canWalk(p.x,p.z,.16,true)){points.length=0;break;}
   const wet=b.y-.025,y=Math.max(height(p.x,p.z)+.022,wet+.009);
   points.push({...p,y});
  }
  if(points.length<9)continue;
  // A little water can stand in the trough without concealing the actual
  // bed. Reject any route above its upstream hydraulic head.
  const upstream=i===1?head:bands[i-1].y-.025;
  if(points.some(p=>p.y>upstream+.02))continue;
  entries.push({plot:i,points,head:upstream,wet:b.y-.025});
 }
 return {intake:{x:intakeX,z:intakeZ,y:head},entries};
}
const nearRill=(plan,x,z)=>plan.entries.some(r=>r.points.some(p=>Math.hypot(p.x-x,p.z-z)<.22));
export function planTerraceStonework(terrain,height,soft=false){
 const rills=irrigationPlan(terrain,height),stones=[],greens=[];
 const colors=[0x777969,0x8f8c7d,0x6d7569,0x9b9786,0x807e6d,0x7e826c];
 for(const [i,b] of bands.entries())for(const [j,side] of ['south','east'].entries()){
  const length=side==='south'?b.w*2:b.h*2,count=Math.ceil(length/(soft?.48:.41));
  for(let k=0;k<count;k++){
   const u=-.98+1.96*(k+.5)/count,depth=side==='south'?.17:.19;
   const p=terraceEdge(b,side,u,.994),inn=terraceEdge(b,side,u,.948),out=terraceEdge(b,side,u,1.020);
   if(!safeBerm(terrain,p.x,p.z,depth,depth)||nearRill(rills,p.x,p.z))continue;
   const a=along(b,side,u,.994),waterBed=b.y-.17,crest=Math.max(height(p.x,p.z),height(terraceEdge(b,side,u,.968).x,terraceEdge(b,side,u,.968).z));
   const inwardBottom=Math.max(waterBed-.04,Math.min(height(inn.x,inn.z),height(p.x,p.z)-.11));
   // The weathered shoulder must protrude visibly above the turf, rather
   // than disappearing under the existing berm mesh at a shallow angle.
   const visibleTop=crest+.22+rand(i*200+j*100+k,35)*.055;
   const rise=Math.max(.40,Math.min(.58,visibleTop-inwardBottom+.14));
   const stoneY=visibleTop-rise;
   const id=i*200+j*100+k,rx=length/count*(.49+rand(id,12)*.16),rz=depth*(.94+rand(id,18)*.35);
   const tint=C(colors[Math.floor(rand(id,3)*colors.length)]).multiplyScalar(.94+rand(id,9)*.13);
   // Stones form a continuous uneven shoulder, sunk into wet clay, not
   // scattered round boulders or a straight modern block wall.
   stones.push({plot:i,side,x:p.x,z:p.z,y:stoneY,rx,rz,height:rise,angle:a+(rand(id,6)-.5)*.12,color:tint.clone().lerp(C(0x788849),rand(id,13)*.24),micro:true});
   // Where the actual outer terrace slopes down, add a lower offset course.
   // This is not done where the ground is higher (an artificial raised wall
   // there would create a false boundary).
   const low=height(out.x,out.z),rise2=crest-low;
   if(rise2>.07&&rand(id,29)>.24&&safeBerm(terrain,out.x,out.z,.07,.07)&&!nearRill(rills,out.x,out.z)){
    stones.push({plot:i,side,x:out.x,z:out.z,y:low-.015,rx:rx*.85,rz:rz*.76,height:Math.min(.39,rise2+.155),angle:a+(rand(id,12)-.5)*.14,color:tint.clone().multiplyScalar(.91),micro:false});
   }
   if(rand(id,19)>.66){
    const q=terraceEdge(b,side,u,.956);
    if(safeBerm(terrain,q.x,q.z,.035,.035)&&!nearRill(rills,q.x,q.z))greens.push({x:q.x,z:q.z,y:height(q.x,q.z)+.009,h:.10+rand(id,21)*.13,seed:id*.37,kind:rand(id,23)>.69?'sorrel':'susuki'});
   }
  }
 }
 // Test the true rotated footprint as well as the center. Omit a stone
 // if any part projects onto terrain the player may already enter.
 const solid=stones.filter(s=>Array.from({length:16},(_,i)=>{const q=i*Math.PI/8,dx=Math.cos(q)*s.rx,dz=Math.sin(q)*s.rz,c=Math.cos(s.angle),a=Math.sin(s.angle);return !canWalk(s.x+dx*c+dz*a,s.z-dx*a+dz*c,.16,true);}).every(Boolean));
 return {stones:solid,greens,rills};
}
const quad=(b,a,c,d,e,color)=>{face(b,a,c,d,color);face(b,a,d,e,color);};
const batch=(scene,data,mat,name,ink=true)=>{if(!data.p.length)return null;const m=new T.Mesh(geometryFor(data),mat);m.name=name;if(ink)m.userData.inkForm=1;scene.add(m);return m;};
function ribbon(p,q,w,offset=0){
 const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,u=-dz/l*w,v=dx/l*w;
 return [[p.x+u,p.y+offset,p.z+v],[p.x-u,p.y+offset,p.z-v],[q.x-u,q.y+offset,q.z-v],[q.x+u,q.y+offset,q.z+v]];
}
function buildRills(scene,r,rocks,soft){
 const bed=meshData(),water=meshData(),foam=meshData(),intake=r.intake;
 // A small dark stone intake visible just downstream of the existing wooden
 // gate. It sits inside the brook, wholly outside the player/deck footprint.
 for(const q of [-1,1]){
  appendWeatheredStone(rocks,{x:intake.x,z:intake.z+q*.16,y:intake.y-.17,rx:.18,rz:.115,height:.28,color:C(0x7d8272)});
 }
 appendWeatheredStone(rocks,{x:intake.x-.07,z:intake.z,y:intake.y+.083,rx:.15,rz:.23,height:.11,color:C(0x888e7c)});
 // Keep dry channel beds visible before opening the gate. Inlets follow the
 // already sloped berm surface; water is never drawn on a walkable path.
 for(const row of r.entries){
  const pp=row.points;
  for(let i=1;i<pp.length;i++){
   const p=pp[i-1],q=pp[i],W=.064;
   quad(bed,...ribbon(p,q,W+.045,-.006),C(i%2?0x534d37:0x655e42));
   quad(water,...ribbon(p,q,W,.004),C(i%2?0x86a9a1:0x799e98));
   if(i%2){const a={x:blend(p.x,q.x,.23),z:blend(p.z,q.z,.23),y:blend(p.y,q.y,.23)},b={x:blend(p.x,q.x,.68),z:blend(p.z,q.z,.68),y:blend(p.y,q.y,.68)};
    quad(foam,...ribbon(a,b,.012,.009),C(0xd8e8d3));
   }
   if(i%2===1){
    const dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;
    for(const side of [-1,1]){
     const u=-dz/l*(W+.075)*side,v=dx/l*(W+.075)*side;
     appendWeatheredStone(rocks,{x:p.x+u,z:p.z+v,y:p.y-.035,rx:.083,height:.11,rz:.08,color:C(i%3?0x838673:0x78815f),micro:true});
    }
   }
  }
  const p=pp[0],q=pp[1],dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;
  // A single rough cap on the short feeder depicts its connection to the
  // buried conduit without digging a new impassable ditch across dry ground.
  appendWeatheredStone(rocks,{x:p.x,z:p.z,y:p.y+.073,rx:.20,rz:.115,height:.10,angle:Math.atan2(dx,dz),color:C(0x96947f),micro:false});
 }
 const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 batch(scene,bed,flat,'sawane-irrigation-stone-lined-beds');
 const wm=flat.clone(),fm=flat.clone();wm.transparent=true;wm.depthWrite=false;fm.transparent=true;fm.depthWrite=false;
 const w=batch(scene,water,wm,'sawane-irrigation-gate-flow',false),f=batch(scene,foam,fm,'sawane-irrigation-gate-foam',false);
 if(w){w.renderOrder=1;w.visible=false;}if(f){f.renderOrder=2;f.visible=false;}
 return (t,lift)=>{const open=clamp(lift);if(w){w.visible=open>.035;wm.opacity=.88*Math.min(1,open*1.4);}if(f){f.visible=open>.12;fm.opacity=(.55+.26*Math.sin(t*4.6))*open;}};
}
// Short wood stack tucked inside the farmhouse's existing side clearance.
// It does not add a collider or stand in a usable doorway/approach path.
export const WOOD_STACK=Object.freeze({x:4.01,z:-9.28,rx:.10,rz:.28});
export function woodStackAllowed(){const {x,z,rx,rz}=WOOD_STACK;return [[0,0],[-rx,-rz],[-rx,rz],[rx,-rz],[rx,rz]].every(([dx,dz])=>!canWalk(x+dx,z+dz,.16,true));}
function woodStack(scene,height){
 if(!woodStackAllowed())return;
 const {x,z}=WOOD_STACK,y=height(x,z),root=new T.Group();root.name='sawane-small-firewood-bundle';root.position.set(x,y,z);
 const bark=celMaterial({color:0x73543a}),cut=celMaterial({color:0xaa7b4e}),ring=celMaterial({color:0x865f3b});
 for(let r=0;r<3;r++)for(let k=0;k<2;k++){
  const dx=(k-.5)*.079+(r%2?.016:0),dy=.054+r*.080,dz=(rand(r,k)-.5)*.05,rad=.043+rand(r,k)*.009,len=.47+rand(k,r+.4)*.063;
  const log=new T.Mesh(new T.CylinderGeometry(rad*.91,rad,len,8,1,false),[bark,cut,cut]);log.rotation.x=Math.PI/2;log.position.set(dx,dy,dz);root.add(log);
  const cap=new T.Mesh(new T.RingGeometry(rad*.45,rad*.53,9),ring);cap.position.set(dx,dy,dz+len*.5+.001);root.add(cap);
 }
 scene.add(root);
}
export function mountSawaneTerraces(scene,{terrain,height,soft=false}){
 const {stones,greens,rills}=planTerraceStonework(terrain,height,soft),rock=meshData(),plants=meshData();
 for(const p of stones)appendWeatheredStone(rock,p);
 for(const p of greens)addSawanePlant(plants,p.kind,p.x,p.y,p.z,p.h,p.seed);
 const update=buildRills(scene,rills,rock,soft);
 batch(scene,rock,rockPaintMaterial(),'sawane-dry-stone-terraces-and-sluice-rill');
 batch(scene,plants,celMaterial({vertexColors:true,side:T.DoubleSide}),'sawane-moss-grass-on-bunds');
 woodStack(scene,height);
 scene.userData.sawaneTerraceWork={stones:stones.length,greens:greens.length,inlets:rills.entries.map(r=>r.plot),wood:woodStackAllowed()};
 return update;
}
