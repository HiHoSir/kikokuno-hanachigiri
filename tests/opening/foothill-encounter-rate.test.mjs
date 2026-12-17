import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {fieldBrook,fieldWalkable,stepField} from '../../game/northeast-field.mjs';
import {ENCOUNTERS,findEncounter} from '../../game/opening-encounters.mjs';
import {loadSuspend,SUSPEND_KEY,writeSuspend} from '../../game/suspend.mjs';

const extra='foothill-pass-mouse';
const prior=['old-road-frog','foothill-crab','foothill-mouse'];

test('one extra mountain-pass encounter preserves the first three encounters and timing gates',()=>{
 assert.deepEqual(ENCOUNTERS.map(e=>e.id),[...prior,extra]);
 const e=ENCOUNTERS.at(-1),p={x:e.x-3.3,z:e.z+1.35};
 const toward=[(e.x-p.x)/Math.hypot(3.3,1.35),(e.z-p.z)/Math.hypot(3.3,1.35)];
 assert.equal(e.enemy,'mouse');
 assert.ok(fieldWalkable(e.x,e.z)&&!fieldBrook(e.x,e.z).wet);
 assert.equal(findEncounter('field',p,.05,...toward,prior)?.id,extra);
 assert.equal(findEncounter('field',p,0,...toward,prior),null);
 assert.equal(findEncounter('field',p,.05,...toward.map(n=>-n),prior),null);
 assert.equal(findEncounter('field',p,.05,...toward,[...prior,extra]),null);
 assert.equal(findEncounter('world',p,.05,...toward,prior),null);
 for(const ink of [false,true]){
  const stage=buildNorthEastField(new T.Scene(),false,ink,true);
  assert.equal(stage.obstacles.blocks(e.x,e.z,e.x,e.z,.23),false);
  assert.ok(stepField({...p},...toward,2.3,stage.obstacles)>2.29);
 }
});

test('old saves keep their three defeated enemies; the new one also stays defeated after resume',()=>{
 let data=JSON.stringify({version:1,zone:'field',x:12.6,z:-4.45,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,handled:prior,combatVitals:{hp:23,mp:10,items:1}});
 const storage={getItem:k=>k===SUSPEND_KEY?data:null,setItem:(k,v)=>{assert.equal(k,SUSPEND_KEY);data=v;}};
 const resume=loadSuspend(storage);
 assert.deepEqual(resume.handled,prior);
 assert.deepEqual(resume.combatVitals,{hp:23,mp:10,items:1});
 assert.equal(writeSuspend(storage,{...resume,handled:[...prior,extra]}),true);
 assert.deepEqual(loadSuspend(storage).handled,[...prior,extra]);
});
