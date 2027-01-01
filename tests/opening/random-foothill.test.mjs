import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {BROOK_FORD,fieldBrook,fieldWalkable,stepField} from '../../game/northeast-field.mjs';
import {createFoothillPace,foothillEncounterSite,foothillHabitat,foothillEnemyEligible} from '../../game/random-foothill.mjs';
import {findEncounter} from '../../game/opening-encounters.mjs';
import {SUSPEND_KEY,writeSuspend,loadSuspend} from '../../game/suspend.mjs';

test('walked metres, not frames or elapsed time, control recurrent encounters',()=>{
 for(const stride of [.30,.05]){
  const rolls=[0,.99],pace=createFoothillPace(()=>rolls.shift(),7,13);
  let triggers=[];
  for(let i=0;i<50;i++)assert.equal(pace.step(0),false);
  for(let d=stride;d<=21+stride/2;d+=stride)if(pace.step(stride)){triggers.push(d);pace.reset();}
  assert.equal(triggers.length,2);
  assert.ok(Math.abs(triggers[0]-7)<=stride);
  assert.ok(Math.abs((triggers[1]-triggers[0])-13)<=stride+.1);
 }
 const pace=createFoothillPace(()=>0);
 assert.equal(pace.step(3),false);
 assert.equal(pace.step(5),true);
 pace.defer();assert.equal(pace.step(.5),false);assert.equal(pace.step(1.1),true);
});

test('dry travel and opposite directions select habitat from candidate, not from the hero’s feet',()=>{
 const water={x:BROOK_FORD.x+2.02,z:3.3},dry={x:0.4,z:3.3};
 assert.equal(foothillHabitat(water),'water-edge');
 assert.equal(foothillHabitat(dry),'dry');
 for(const ink of [true,false]){
  const s=buildNorthEastField(new T.Scene(),false,ink,true),o={obstacles:s.obstacles,height:s.height,safe:()=>false,rank:4,handled:['rare-mirror-spirit'],random:()=>.20};
  const hero={x:-2.05,z:3.3};
  // In the ordinary-habitat regression the rare discovery is already cleared
  // and its repeat roll fails. The same candidate must still choose a crab.
  const a=foothillEncounterSite(hero,[-1,0],o),b=foothillEncounterSite(hero,[1,0],o);
  // The new first-discovery rule intentionally uses that candidate site,
  // even though the player is not on the old narrow trigger point.
  const rare=foothillEncounterSite(hero,[-1,0],{...o,handled:[],onlyRare:true});
  assert.equal(rare?.enemy,'mirrorSpirit');assert.equal(rare.repeatable,false);
  assert.equal(a?.enemy,'crab');
  assert.equal(b?.enemy,'mouse');
  for(const e of [a,b]){
   assert.ok(e.repeatable);
   if(Number.isFinite(e.waterY)){assert.ok(fieldBrook(e.x,e.z).wet);continue;}
   assert.ok(fieldWalkable(e.x,e.z)&&!fieldBrook(e.x,e.z).wet);
   const dist=Math.hypot(e.x-hero.x,e.z-hero.z);
   assert.ok(dist>=3.2&&dist<=3.7);
   assert.ok(stepField({...hero},(e.x-hero.x)/dist,(e.z-hero.z)/dist,2.3,s.obstacles)>2.28);
  }
  assert.equal(foothillEncounterSite(BROOK_FORD,[1,0],o),null);
  assert.equal(foothillEncounterSite(hero,[1,0],{...o,safe:()=>true}),null);
  assert.equal(foothillEncounterSite(hero,[0,0],o),null);
  assert.equal(foothillEncounterSite(hero,[1,0],{...o,obstacles:{blocks:()=>true}}),null);
 }
});

test('only the valley tutorial is fixed and all older save records remain usable',()=>{
 assert.equal(findEncounter('valley',{x:-7.6,z:17.14},.1,1,0,[])?.id,'old-road-frog');
 assert.equal(findEncounter('field',{x:-6.3,z:1.72},.1,1,0,[]),null);
 const slot={zone:'field',x:1,z:2,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,handled:['old-road-frog','foothill-crab','foothill-mouse','foothill-pass-mouse'],combatVitals:{hp:32,mp:10,items:1}};
 const storage={getItem:k=>k===SUSPEND_KEY?JSON.stringify({...slot,version:1}):null,setItem:()=>{}};
 assert.deepEqual(loadSuspend(storage),slot);
 assert.equal(writeSuspend(storage,slot),true);
});

// The first visit can bypass the optional valley encounter. Keep species stats
// fixed, but don't force a rare opponent onto an unprepared new adventurer.
test('fresh rank one cannot encounter the mirror or strong foothill enemies even at the rare spawn',()=>{
 const s=buildNorthEastField(new T.Scene(),false,true,true);
 const h={x:-4.13,z:3};
 for(const rank of [1,2,3]){
  assert.equal(foothillEncounterSite(h,[-1,0],{...s,rank,onlyRare:true,random:()=>0}),null);
 }
 for(const random of [()=>0,()=>.25,()=>.65,()=>.99]){
  for(const [p,heading] of [[h,[-1,0]],[{x:-2.05,z:3.3},[1,0]],[{x:-6,z:6.2},[0,-1]]]){
   const e=foothillEncounterSite(p,heading,{...s,rank:1,random});
   assert.equal(e?.enemy,'frog',JSON.stringify({p,heading,e}));
  }
 }
 const rare=foothillEncounterSite(h,[-1,0],{...s,rank:4,onlyRare:true,random:()=>0});
 assert.equal(rare?.enemy,'mirrorSpirit');
});

test('ordinary foes unlock gradually without changing any enemy strength',()=>{
 const ids=['frog','mouse','crab','kodama','kawahime','mirrorSpirit'];
 assert.deepEqual(ids.filter(id=>foothillEnemyEligible(id,1)),['frog']);
 assert.deepEqual(ids.filter(id=>foothillEnemyEligible(id,2)),['frog','mouse']);
 assert.deepEqual(ids.filter(id=>foothillEnemyEligible(id,3)),['frog','mouse','crab','kodama']);
 assert.deepEqual(ids.filter(id=>foothillEnemyEligible(id,4)),ids);
});
