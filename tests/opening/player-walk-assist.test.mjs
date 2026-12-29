import test from 'node:test';
import assert from 'node:assert/strict';
import {PLAYER_FOOT_RADIUS,MAX_CORNER_NUDGE,createNpcPassage,walkWithAssist,playerObstaclePolicy} from '../../game/player-walk.mjs';
import {buildObstacleIndex} from '../../game/walk-obstacles.mjs';
import {step,canWalk,streamX} from '../../game/world.mjs';
import {inkCast,castRadius} from '../../game/valley-placements.mjs';
const near=(a,b)=>Math.abs(a-b)<1e-6;
test('foot circle matches measured neutral model width; structural clearance and scripted footprint remain unchanged',()=>{
 assert.ok(PLAYER_FOOT_RADIUS*2/.582178>=.4&&PLAYER_FOOT_RADIUS*2/.582178<=.5);
 const natural=buildObstacleIndex([{x:0,z:0,rx:.25,rz:.25,natural:true}]),structure=buildObstacleIndex([{x:0,z:0,rx:.25,rz:.25}]);
 const policy=playerObstaclePolicy();
 assert.equal(natural.blocks(.6,0,.37,0,.16),true);
 assert.equal(natural.blocks(.6,0,.37,0,.16,policy),false);
 assert.equal(structure.blocks(.6,0,.37,0,.16,policy),true);
 assert.equal(natural.blocks(.6,0,.1,0,.16,policy),true);
});
test('only sustained contact with the same NPC grants temporary passage, reset on release or zone change',()=>{
 const c=createNpcPassage();
 for(let i=0;i<13;i++){c.begin('valley',.05);assert.equal(c.note('host'),false);c.finish();}
 c.begin('valley',.05);assert.equal(c.note('host'),true);assert.equal(c.note('farmer'),false);c.finish();
 c.reset();c.begin('valley',.05);assert.equal(c.note('host'),false);c.finish();
 c.begin('lake',.05);assert.equal(c.note('host'),false);c.finish();
});
test('corner assist only slides within a validated movement budget; a solid wall never drifts sideways',()=>{
 assert.ok(MAX_CORNER_NUDGE<=PLAYER_FOOT_RADIUS/2);
 const move=(p,u,v,len)=>{const a={...p};const x=p.x+u*len,z=p.z+v*len;if(x>=0&&Math.abs(z)<.035)return 0;p.x=x;p.z=z;return Math.hypot(x-a.x,z-a.z);};
 const p={x:-.001,z:0},d=walkWithAssist(p,1,0,.12,move),testDist=Math.hypot(p.x+.001,p.z);
 assert.ok(d<=.12+1e-8&&testDist<=d+1e-8&&p.x>0&&Math.abs(p.z)<=MAX_CORNER_NUDGE+1e-8,JSON.stringify(p));
 const wall=(p,u,v,len)=>{if(p.x+u*len>=0)return 0;p.x+=u*len;p.z+=v*len;return len;};
 const q={x:-.001,z:0};for(let i=0;i<40;i++)walkWithAssist(q,1,0,.12,wall);
 assert.deepEqual(q,{x:-.001,z:0});
});
test('valley contact can pass an ordinary resident only after held movement, terrain remains solid',()=>{
 const [x,z,,role]=inkCast[1],p={x,z:z+.75},c=createNpcPassage();
 for(let i=0;i<40;i++){c.begin('valley',.05);const policy=playerObstaclePolicy(c);step(p,0,-1,.05,'ink',null,inkCast,false,policy);if(i<12)assert.ok(p.z-z>=castRadius(role)-.04);c.finish();}
 assert.ok(p.z<z,JSON.stringify(p));
 const q={x:streamX(4)-3,z:4};for(let i=0;i<100;i++)step(q,1,0,.05,'ink',null,[],true,playerObstaclePolicy());
 assert.ok(canWalk(q.x,q.z,.16,true));
 assert.ok(q.x<streamX(q.z)-1);
});

test('exact input-path foot positions stay outside the stream over varying frame sizes, while hundredth rounding can cross the margin',()=>{
 const rounded={x:12.93,z:3.98};
 assert.equal(canWalk(rounded.x,rounded.z,.16,false),false);
 assert.equal(canWalk(rounded.x-.0049,rounded.z,.16,false),true);
 assert.equal(canWalk(rounded.x,rounded.z,.16-Math.SQRT2*.0051,false),true);
 for(const startZ of [3.94,3.96,3.98,4,4.02,4.04,4.06])for(const frame of [.013,.02,.033,.047,.076,.133]){
  const p={x:streamX(startZ)-3.2,z:startZ};assert.ok(canWalk(p.x,p.z,.16,false));
  const move=(q,u,v,l)=>step(q,u,v,l,'ink',null,[],false,playerObstaclePolicy());
  for(let i=0;i<140;i++){
   walkWithAssist(p,1,0,frame,move);
   assert.ok(canWalk(p.x,p.z,.16,false),JSON.stringify({p,startZ,frame}));
  }
  assert.ok(p.x<streamX(p.z)-1);
 }
});
