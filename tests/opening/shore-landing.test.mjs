import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../game/inner-sea-route.mjs';
import * as W from '../../game/wind-field-model.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
const terrain=W.innerSeaTerrain,walk=W.innerSeaFootWalkable;
const findShore=(region=null)=>{for(let z=46;z<=64;z+=.5)for(let x=234;x<=262;x+=.5){const berth={x,z,yaw:0};if(!S.innerHullClear(berth,terrain))continue;const q=S.innerShoreAt(berth,terrain,walk,2);if(q&&(!region||terrain(q.board).region===region))return q;}return null;};
test('the real inland-sea coast offers safe non-pier landings and the same narrow crossing for boarding',()=>{
 const q=findShore();assert(q,'no real shore landing');assert.equal(q.id,'shore');assert(S.innerHullClear(q.berth,terrain));assert(walk(q.board));assert.equal(terrain(q.board).kind,'land');assert(!S.innerPortAt(q.berth,terrain));
 assert(S.innerShoreBoardable(q,q.board,walk));assert(!S.innerShoreBoardable(q,{x:q.board.x+5,z:q.board.z},walk));
 const land=S.innerPortTravel('world','land',q),board=S.innerPortTravel('world','board',q);assert.equal(land.map,'world');assert(!land.sceneChange);assert.deepEqual(land.position,q.board);assert.equal(board.map,'world');assert.deepEqual(board.position,(({x,z})=>({x,z}))(S.innerBoatFrame(q.berth).hero));
});
test('shore mooring has exact validated persistent berth and land point across saves; locked story and forged position fail',()=>{
 const q=findShore();assert(q);const start={...checkpoint('world',W.toContinuousWorld(q.board),2),innerVesselDock:'shore',innerMooring:{berth:q.berth,board:q.board},windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']};const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert(writeSuspend(storage,start));const result=loadSuspend(storage);assert.deepEqual(result.innerMooring,start.innerMooring);assert.equal(result.innerVesselDock,'shore');
 assert(!writeSuspend(storage,{...start,windFlags:7}));assert(!writeSuspend(storage,{...start,innerMooring:{...start.innerMooring,board:{x:q.board.x+10,z:q.board.z}}}));assert(!writeSuspend(storage,{...start,innerMooring:{...start.innerMooring,berth:{...q.berth,x:300}}}));
});
test('a rescue to the other island never leaves the only vessel impossibly out of reach',()=>{
 const q=findShore('forest');assert(q);const region=terrain(q.board).region;assert.deepEqual(S.innerRescueDock('shore',q,region,terrain),{dock:'shore',mooring:q});assert.deepEqual(S.innerRescueDock('shore',q,region==='forest'?'wind':'forest',terrain),{dock:region==='forest'?'wind':'forest',mooring:null});assert.deepEqual(S.innerRescueDock('forest',null,'wind',terrain),{dock:'wind',mooring:null});const islet=findShore('inner-islet');assert(islet);for(const target of ['wind','forest'])assert.deepEqual(S.innerRescueDock('shore',islet,target,terrain),{dock:target,mooring:null});
});
test('a legacy shallow berth may recover to nearby navigable water without granting outer sea',()=>{
 let old;for(let z=46;z<=64&&!old;z+=.25)for(let x=234;x<=262;x+=.25){const p={x,z,yaw:0};if(S.innerHullClear(p,terrain,2,false)&&!S.innerHullClear(p,terrain,2)){old=p;break;}}assert(old);const q=S.restoreInnerSail(old,terrain);assert(q);assert(S.innerHullClear(q,terrain));assert(Math.hypot(q.x-old.x,q.z-old.z)<=3.01);assert.equal(q.yaw,old.yaw);assert.equal(S.restoreInnerSail({x:290,z:50,yaw:0},terrain),null);
});
test('surveyed inner sea shore anchors reach the existing island paths, not isolated cliff or reef slivers',()=>{
 const ports=[];for(let z=44;z<66;z+=1)for(let x=234;x<263;x+=1)for(const yaw of [0,Math.PI/4,Math.PI/2,3*Math.PI/4]){const berth={x,z,yaw},port=S.innerShoreAt(berth,terrain,walk,2);if(port)ports.push(port);}
 assert(ports.length>=20);assert.equal(S.innerShoreAt(ports[0].berth,terrain,walk,3),null);
 const grid=.5,key=(i,j)=>i+','+j,seeds=[S.INNER_PORTS.forest.land,{x:246.25,z:47.05}],queue=seeds.map(seed=>[Math.round(seed.x/grid),Math.round(seed.z/grid)]).map(([i,j])=>walk({x:i*grid,z:j*grid})?[i,j]:[i,j+1]),seen=new Set(queue.map(([i,j])=>key(i,j)));
 for(let c=0;c<queue.length;c++){const [i,j]=queue[c];for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+di,b=j+dj,x=a*grid,z=b*grid,k=key(a,b);if(x<241||x>320||z<32||z>101||seen.has(k)||!walk({x,z}))continue;seen.add(k);queue.push([a,b]);}}
 for(const q of ports){const p=q.board,i=Math.round(p.x/grid),j=Math.round(p.z/grid);let reachable=false;for(let di=-2;di<=2;di++)for(let dj=-2;dj<=2;dj++){const x=(i+di)*grid,z=(j+dj)*grid;if(!seen.has(key(i+di,j+dj))||Math.hypot(x-p.x,z-p.z)>1.2)continue;if([0,.2,.4,.6,.8,1].every(t=>walk({x:p.x+(x-p.x)*t,z:p.z+(z-p.z)*t})))reachable=true;}assert(reachable,JSON.stringify(q));}
});
test('a normal voyage can steer from the wind pier to an unmarked shore and steer back to the same harbor',()=>{
 const p={...S.INNER_PORTS.wind.berth};for(const q of [{x:245,z:53},{x:251.5,z:53},{x:252,z:56}]){const d=Math.hypot(q.x-p.x,q.z-p.z);assert(S.steerInner(p,q.x-p.x,q.z-p.z,d,terrain)>d-.01);}
 const shore=S.innerShoreAt(p,terrain,walk);assert(shore);assert.equal(terrain(shore.board).kind,'land');assert(S.innerHullClear(shore.berth,terrain));
 for(const q of [{x:251.5,z:53},{x:245,z:53},S.INNER_PORTS.wind.berth]){const d=Math.hypot(q.x-p.x,q.z-p.z);assert(S.steerInner(p,q.x-p.x,q.z-p.z,d,terrain)>d-.20);}assert.equal(S.innerPortAt(p,terrain)?.id,'wind');
});
test('the common landing rule rejects steep coast, blocked shallow water and no dry walking clearance',()=>{
 const p={x:240,z:50,yaw:0},flat=q=>q.x<242?{kind:'sea',region:'sea',shore:q.x-242,y:-1}:{kind:'land',region:'wind',shore:q.x-242,y:.2};
 const dry=q=>q.x>=242.38;assert(S.innerShoreAt(p,flat,dry));assert.equal(S.innerShoreAt(p,q=>({...flat(q),...(q.x>=242?{y:2.4}:{})}),dry),null);assert.equal(S.innerShoreAt(p,q=>({...flat(q),...(q.x>241&&q.x<242?{reef:true}:{})}),dry),null);assert.equal(S.innerShoreAt(p,flat,()=>false),null);
});
test('mainland coasts permit natural landing only where existing land is walkable',()=>{
 for(const berth of [{x:201.5,z:88.5,yaw:0},{x:148.5,z:180.5,yaw:Math.PI/2}]){
  const q=S.innerShoreAt(berth,terrain,walk,2);assert(q,JSON.stringify(berth));assert(walk(q.board));assert(S.innerShoreBoardable(q,q.board,walk));
  const region=terrain(q.board).region;assert(['corridor','preserved'].includes(region));
  assert.deepEqual(S.innerRescueDock('shore',q,'wind',terrain),{dock:'shore',mooring:q});
 }
});
test('valid western coastal sailing positions survive save and resume without foot-position recovery',()=>{
 const innerSail={x:35,z:170,yaw:0};assert(S.innerHullClear(innerSail,terrain));
 const start={...checkpoint('world',W.toContinuousWorld(S.innerBoatFrame(innerSail).hero),2),innerSail,windFlags:31,handled:['mizuchi-boss','earth-guardian','wind-tengu']};
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 assert(writeSuspend(storage,start));const result=loadSuspend(storage);assert(result);assert.deepEqual(result.innerSail,innerSail);
 assert.equal(result.x,start.x);assert.equal(result.z,start.z);
});
test('real hull steering reaches western and southern coastal waters, forest east and fire strait from the original harbor',()=>{
 const legs=[[[243,53],[249,53],[253,49],[253,45],[249,41],[239,41],[237,39],[235,39],[229,33],[227,33],[221,27],[209,27],[205,31],[203,31],[173,61],[173,73],[175,75],[175,101],[163,113],[141,113],[139,115],[131,115],[129,117],[95,117],[93,115],[89,115],[87,113],[47,113],[33,127],[33,129],[31,131],[31,135],[29,137],[29,165],[33,169]],[[243,53],[243,59],[215,87],[215,103],[213,105],[213,109],[211,111],[211,113],[209,115],[209,145],[173,181],[171,181],[169,183],[157,183],[131,209],[115,209],[113,211]],[[243,53],[243,63],[241,65],[241,73],[255,87],[257,87],[271,101],[279,101],[283,105],[309,105],[315,111]],[[243,53],[249,53],[253,49],[253,43],[263,33],[275,33],[281,27],[287,27],[289,25],[323,25],[339,41],[339,57],[335,61]]];
 for(const route of legs){
  const p={...S.INNER_PORTS.wind.berth};
  for(const [x,z] of [...route,...route.slice(0,-1).reverse()]) {
   const distance=Math.hypot(x-p.x,z-p.z);if(distance<.01)continue;
   const moved=S.steerInner(p,x-p.x,z-p.z,distance,terrain);
   assert(moved>=distance-.05&&Math.hypot(x-p.x,z-p.z)<.05,'route blocked at '+x+','+z);
  }
  assert(Math.hypot(p.x-243,p.z-53)<.05);
 }
});
