import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.location={search:'?field=springs&grove=bamboo'};

test('authored bamboo encounter has dry connected footing and only triggers inside the clearing',async()=>{
 const {CLEARING,FOE,encounterNear}=await import('../prototypes/current/dist/world-study/springs-encounter.mjs');
 const {canTraverse}=await import('../prototypes/current/dist/world-study/model.mjs?v=bamboo1');
 assert.ok(canTraverse(100.88,46.10,...CLEARING));
 assert.ok(canTraverse(...CLEARING,...FOE));
 assert.equal(encounterNear({x:100.88,z:46.10}),false);
 assert.equal(encounterNear({x:CLEARING[0],z:CLEARING[1]}),true);
});
test('one test battle can resolve and return to exploration without moving the party',async()=>{
 const {bambooBattle}=await import('../prototypes/current/dist/world-study/springs-encounter.mjs');
 const party={x:101.27,z:45.13,dir:3,dist:.22};
 const state=bambooBattle(1000);
 assert.equal(state.frame(1000).zoom,0);
 assert.equal(state.frame(1900).zoom,1);
 assert.equal(state.act(1500),false);
 assert.equal(state.act(2100),true);
 assert.equal(state.frame(3000).foe,0);
 assert.equal(state.leave(3300),true);
 assert.equal(state.leave(3310),false);
 assert.equal(state.frame(4010).done,true);
 assert.deepEqual(party,{x:101.27,z:45.13,dir:3,dist:.22});
});

test('the shoulder shot projects both actors on the same terrain without scaling them',async()=>{
 const {CLEARING,FOE,bambooView,bambooFacing}=await import('../prototypes/current/dist/world-study/springs-encounter.mjs');
 const {capeView,projectCape,NEAR}=await import('../prototypes/current/dist/world-study/cape-view.mjs?v=waterfall-look1');
 const {X,Z,support}=await import('../prototypes/current/dist/world-study/model.mjs?v=bamboo1');
 const point=([x,z])=>({x:X(x),z:Z(z),foot:support(x,z)});
 const hero=point(CLEARING),foe=point(FOE),follow=capeView(hero,hero.foot,true,1050);
 const view=bambooView(follow,hero,foe,1);
 assert.equal(bambooView(follow,hero,foe,0),follow);
 assert.equal(view.curveAmount,0);
 assert.ok([4,5].includes(bambooFacing(view,hero,foe)));
 const poses=[hero,foe].map(a=>[projectCape(view,a.x,a.foot,a.z),projectCape(view,a.x,a.foot+.29,a.z)]);
 for(const [[x,foot,depth],[,top]] of poses){
  assert.ok(x>60&&x<600&&foot<422&&top>28&&depth>NEAR);
 }
 assert.ok(Math.abs(poses[0][0][0]-poses[1][0][0])>60,'silhouettes have horizontal separation');
 assert.ok(poses[0][0][1]-poses[0][1][1]>145,'leader is prominent in the frame');
});
