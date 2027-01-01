import test from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../../game/inner-detours.mjs';
import {windTerrain,innerSeaTerrain,innerSeaFootWalkable,toContinuousWorld,walkContinuous} from '../../game/wind-field-model.mjs';
import {innerHullClear,innerShoreAt,innerShoreBoardable} from '../../game/inner-sea-route.mjs';
import {MOON_SHELLS} from '../../game/moon-shells.mjs';
const tryWalk=(p,x,z)=>{const q=toContinuousWorld({x,z}),dx=q.x-p.x,dz=q.z-p.z;walkContinuous(p,dx,dz,Math.hypot(dx,dz),null,true,true,true);assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<.06,'walk failed at '+JSON.stringify({x,z,p,q}));};
test('the hermitage is built on the photographed western headland, not a new island',()=>{
 const h=D.FUUJIN_HERMITAGE;assert.ok(h);
 assert.equal(windTerrain(188,78).kind,'sea');
 assert.equal(windTerrain(h.hut.x,h.hut.z).region,'preserved');
 assert.equal(windTerrain(h.hut.x,h.hut.z).kind,'land');
 assert.equal(innerSeaFootWalkable(h.hut),false);
 assert.ok(innerSeaFootWalkable(h.approach));
 for(const dx of [-.38,0,.38])assert.ok(innerSeaFootWalkable({x:h.door.x+dx,z:h.door.front+.43}));
});
test('real hull can land on the existing beach, find the shell, reach the hermit door and reboard',()=>{
 const h=D.FUUJIN_HERMITAGE;assert.ok(h);
 const b={x:162,z:125,yaw:0};assert.ok(innerHullClear(b,innerSeaTerrain));
 const landed=innerShoreAt(b,innerSeaTerrain,innerSeaFootWalkable);assert.ok(landed);
 const p=toContinuousWorld(landed.land);tryWalk(p,162,131);tryWalk(p,161,133);tryWalk(p,160,136);tryWalk(p,160,139);tryWalk(p,160,141.3);tryWalk(p,h.approach.x,h.approach.z);
 const shell=MOON_SHELLS['moon-shell-hermit-cove'];assert.ok(shell);assert.equal(shell.zone,'world');assert.ok(innerSeaFootWalkable(h.shell));
 for(const [x,z] of [[160,141.3],[160,139],[160,136],[161,133],[162,131],[landed.land.x,landed.land.z]])tryWalk(p,x,z);
 assert.ok(innerShoreBoardable(landed,landed.board,innerSeaFootWalkable));
});
test('headland opens a broad dry area but remains separated from the road by actual steep terrain',()=>{
 const h=D.FUUJIN_HERMITAGE,nodes=new Map(),step=.5,key=(x,z)=>x+','+z;
 const walk=(x,z)=>{const k=key(x,z);if(!nodes.has(k))nodes.set(k,innerSeaFootWalkable({x,z}));return nodes.get(k)};
 const seen=new Set([key(160,139)]),queue=[[160,139]];
 for(let n=0;n<queue.length;n++){
  const [x,z]=queue[n];
  // If this reaches the road side of the real scarp, the boat detour is bypassable.
  assert.ok(!(z>149&&windTerrain(x,z).region==='corridor'),'foot shortcut around real bank at '+key(x,z));
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const a=x+dx,b=z+dz,k=key(a,b);
   if(a<140||a>174||b<120||b>155||seen.has(k)||!walk(a,b))continue;
   seen.add(k);queue.push([a,b]);
  }
 }
 assert.ok(seen.size>380,'the headland must be a broad explorable area, not a single narrow track');
 assert.ok(seen.has(key(162,131))&&seen.has(key(154,133)));
});
test('sail from the real east harbor around Wind Pass to the new beach and return',async()=>{
 const {INNER_PORTS,steerInner,innerPortAt}=await import('../../game/inner-sea-route.mjs');
 const p={...INNER_PORTS.wind.berth},route=[[236,50],[238,48],[240,46],[240,44],[238,42],[236,40],[234,38],[232,36],[230,34],[228,32],[226,30],[224,28],[222,26],[220,24],[218,24],[216,24],[214,24],[212,24],[210,26],[208,28],[206,30],[204,32],[202,34],[200,36],[198,38],[196,40],[194,42],[192,44],[190,46],[188,48],[186,50],[184,52],[182,54],[180,56],[178,58],[176,60],[174,62],[174,64],[174,66],[176,68],[178,70],[180,72],[182,74],[180.5,75.5],[179,77],[177.5,78.5],[176,80],[174.5,81.5],[173,83],[171.5,84.5],[170,86],[170,87.5],[168.5,89],[168.5,90.5],[168.5,92],[168.5,93.5],[168.5,95],[167,96.5],[167,98],[167,99.5],[167,101],[167,102.5],[165.5,104],[165.5,105.5],[165.5,107],[164,108.5],[162.5,110],[162.5,111.5],[162.5,113],[162.5,114.5],[162.5,116],[162.5,117.5],[162.5,119],[162.5,120.5],[162.5,122],[162,123.5],[162,125]];
 const sail=way=>{for(const [x,z] of way){const dx=x-p.x,dz=z-p.z;steerInner(p,dx,dz,Math.hypot(dx,dz),innerSeaTerrain);assert.ok(Math.hypot(x-p.x,z-p.z)<.60,'sailing stopped at '+JSON.stringify(p));}};
 sail(route);assert.ok(innerShoreAt(p,innerSeaTerrain,innerSeaFootWalkable));
 sail([...route].reverse().slice(1).concat([[235.1,52.54]]));assert.equal(innerPortAt(p,innerSeaTerrain)?.id,'wind');
});
