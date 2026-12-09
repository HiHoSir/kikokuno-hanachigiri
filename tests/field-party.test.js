import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPartyTrail} from '../prototypes/current/dist/world-study/party-trail.mjs';
import {canTraverse, groundDistance, player, moveInput} from '../prototypes/current/dist/world-study/model.mjs';

test('three-person field trail follows both sides of a sharp turn without cutting the corner',()=>{
 const party=createPartyTrail({canTraverse:()=>true,sx:1,sz:1,gap:.25});
 const p={x:0,z:0,dir:4,dist:0}; let rows=party.reset(p);
 assert.equal(rows.length,2); assert.equal(rows[0].z,.25);assert.equal(rows[1].z,.50);
 for(let i=1;i<=20;i++)rows=party.advance([{x:i*.025,z:0,dir:2}]);
 for(let j=1;j<=6;j++)rows=party.advance([{x:.5,z:-j*.025,dir:4}]);
 assert.ok(rows[0].x>.38&&rows[0].x<.42); assert.equal(rows[0].z,0);
 assert.ok(rows[1].x>.13&&rows[1].x<.17); assert.equal(rows[1].z,0);
 const stop=party.advance([]);
 assert.equal(stop[0].moving,false);assert.equal(stop[0].dist,rows[0].dist);
});

test('world follower positions are walkable on actual field and reset without crossing blocked terrain',()=>{
 const party=createPartyTrail();const p=player('field');let rows=party.reset(p);
 assert.ok(groundDistance(rows[0].x-p.x,rows[0].z-p.z)>.15);
 assert.ok(groundDistance(rows[1].x-rows[0].x,rows[1].z-rows[0].z)>.15);
 let moved=0;
 for(let i=0;i<180;i++){
  const angle=Math.floor(i/30)*Math.PI/3;
  const go=moveInput(p,Math.sin(angle),Math.cos(angle),.033);
  moved+=Number(go);
  const next=party.advance(go?[p]:[]);
  for(let j=0;j<2;j++)assert.ok(canTraverse(rows[j].x,rows[j].z,next[j].x,next[j].z));
  rows=next;
 }
 assert.ok(moved>30);
 const reset=player('skylook');
 rows=party.reset(reset);assert.ok(rows.every(r=>groundDistance(r.x-reset.x,r.z-reset.z)<.60&&r.moving===false));
});

import {PARTY_CAST,partyFrame} from '../prototypes/current/dist/world-study/party-art.mjs';
test('party renderer selects each approved character and uses the same unmirrored orientation order',()=>{
 assert.deepEqual(PARTY_CAST.map(c=>c.id),['hizuki','shirotae','ainagi']);
 for(const {cycle} of PARTY_CAST){
  const directions=Array.from({length:8},(_,dir)=>partyFrame({dir,dist:.27,moving:true},cycle));
  assert.deepEqual(directions.map(x=>x.dir),['S','SE','E','NE','N','NW','W','SW']);
  assert.deepEqual(directions.map(x=>x.y),Array.from({length:8},(_,n)=>n*144));
  assert.ok(directions.every(x=>x.col>=1&&x.col<=8&&x.ax===48&&x.ay===126));
  assert.equal(partyFrame({dir:2,dist:.51,moving:false},cycle).x,0);
 }
});

test('an abrupt U-turn rejoins on foot without disappearing, teleporting, or crossing the leader in open ground',()=>{
 const party=createPartyTrail({canTraverse:()=>true,sx:1,sz:1,gap:.245});
 party.reset({x:0,z:0,dir:2});
 let pair;
 for(let i=1;i<=35;i++)pair=party.advance([{x:i*.0225,z:0,dir:2}],1/24);
 const turningPoint=.7875;
 let prev=pair,sideStep=false;
 for(let i=1;i<=75;i++){
  const x=turningPoint-Math.min(i,40)*.0225;
  pair=party.advance(i<=40?[{x,z:0,dir:6}]:[],1/24);
  for(const [j,p] of pair.entries()){
   assert.equal(p.opacity,1,'followers stay visible');
   assert.ok(Math.hypot(p.x-prev[j].x,p.z-prev[j].z)<.06,'all repositioning is walked');
   assert.ok(Math.hypot(p.x-x,p.z)>.10,'the passing lane clears the leader');
  }
  sideStep ||= pair.some(p=>Math.abs(p.z)>.115);
  prev=pair;
 }
 assert.ok(sideStep);
 assert.deepEqual(pair.map(p=>p.id),['shirotae','ainagi']);
 const leaderX=turningPoint-.9;
 assert.ok(pair[0].x>leaderX&&pair[1].x>pair[0].x,'same queue behind the new heading');
 assert.ok(pair.every(p=>!p.moving&&Math.abs(p.z)<1e-6),'stops in the reformed line');
});

test('passing in a one-cell corridor never puts a follower into a wall or fades them out',()=>{
 const canTraverse=(ax,az,bx,bz)=>[ax,bx].every(x=>x>=0&&x<=.49)&&Math.abs(az)<.001&&Math.abs(bz)<.001;
 const party=createPartyTrail({canTraverse,sx:1,sz:1,gap:.14});
 party.reset({x:.12,z:0,dir:2});
 for(let i=1;i<=14;i++)party.advance([{x:.12+i*.025,z:0,dir:2}],1/24);
 let pair;
 for(let i=1;i<=65;i++){
  pair=party.advance(i<=15?[{x:.47-i*.025,z:0,dir:6}]:[],1/24);
  assert.ok(pair.every(p=>canTraverse(p.x,p.z,p.x,p.z)&&p.opacity===1));
 }
 assert.ok(pair[1].x>pair[0].x&&pair[0].x>.095);
});
