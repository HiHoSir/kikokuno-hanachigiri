import assert from 'node:assert/strict';
import {test} from 'node:test';
import {capeView,projectCape} from '../prototypes/current/dist/world-study/cape-view.mjs';
import {pondView,revealAt,revealWeight,totalRevealTime} from '../prototypes/current/dist/world-study/springs-reveal.mjs';
const X=x=>(x-50)*.137,Z=z=>(z-28)*(.162/Math.sin(57*Math.PI/180));
test('the waterfall cut is lower, closer and frames the falls past the leader',()=>{
 const actor={x:X(102.42),z:Z(44.34),foot:.223};
 const follow=capeView(actor,actor.foot,true,1050);
 const shot=pondView(follow,actor,{x:X(104.4),z:Z(41.25),foot:.43},1);
 assert.ok(shot.eye[1]<actor.foot+.26&&shot.eye[1]>actor.foot+.08);
 assert.ok(shot.eye[1]<follow.eye[1]-1);
 assert.equal(shot.curveAmount,0);
 const hero=projectCape(shot,actor.x,actor.foot+.19,actor.z);
 const top=projectCape(shot,X(104.2),.623,Z(39.48));
 const toe=projectCape(shot,X(104.62),.209,Z(42.20));
 assert.ok(hero[0]<top[0]-55);
 assert.ok(top[1]>14&&toe[1]<378&&toe[1]-top[1]>85,{top,toe});
 assert.deepEqual(pondView(follow,actor,actor,0),follow);
});
test('a short one-time reveal is tied to the bank, with stable entry and exit',()=>{
 assert.equal(revealAt({x:102.42,z:44.34},[102.42,44.34]),true);
 assert.equal(revealAt({x:100.88,z:46.10},[102.42,44.34]),false);
 assert.equal(revealWeight(0),0);
 assert.equal(revealWeight(1100),1);
 assert.equal(revealWeight(totalRevealTime),0);
 assert.ok(revealWeight(350)>0&&revealWeight(350)<1);
});
