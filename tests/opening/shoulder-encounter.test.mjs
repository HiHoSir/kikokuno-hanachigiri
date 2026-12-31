import {FOREST_MODEL_VARIANTS,FOREST_FAUNA_DISPLAY} from '../../game/forest-enemies.mjs';
import {WIND_ENEMY_DEFS} from '../../game/wind-enemies.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {fieldCombatShot,fieldCombatWeight,commandLensWeight,fieldFoeOpacity} from '../../game/field-combat-plan.mjs';
import {enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';

const h={x:0,y:0,z:0},f={x:1.4,y:0,z:0}, base={eye:[-1,2,4],focus:[2,1,-3],fov:46};
test('same-location shoulder view starts behind the lead, looks toward enemy and never changes camera side when selecting an action',()=>{
 for(const aspect of [.46,1.78]){
  const shot=(mode,command=0)=>fieldCombatShot({base,hero:h,foe:f,aspect,mode,progress:1,height:()=>0,command});
  const wide=shot('attack'),ready=shot('ready',1);
  assert.ok(wide.eye[0]<h.x);
  assert.ok(wide.focus[0]>h.x&&wide.focus[0]<=f.x);
  assert.ok(wide.eye[2]>0);
  assert.deepEqual(wide.eye,ready.eye); // zoom without crossing the fight line
  assert.ok(ready.fov<wide.fov);
 }
});
test('old bamboo ease preserves the exploration pose at the exact start/end',()=>{
 assert.equal(fieldCombatWeight('enter',0),0);
 assert.equal(fieldCombatWeight('enter',1),1);
 assert.equal(fieldCombatWeight('leave',1),0);
 assert.ok(commandLensWeight('ready',0,.05)>0);
 assert.ok(commandLensWeight('attack',.8,.05)<.8);
});
test('every directional fallback is a distinct front/three-quarter 2D sprite with a ground anchor',()=>{
 const ordinary=Object.keys(ENEMIES).filter(id=>!ENEMIES[id].boss&&!ENEMIES[id].unique&&!FOREST_FAUNA_DISPLAY[id]&&(!(id in WIND_ENEMY_DEFS)||id==='windWoman'));
 for(const id of ordinary){
  const spec=enemySpriteSpec(id);
  assert.match(spec.file,/\.webp$/);
  assert.ok(spec.height>0&&spec.anchor[1]>.9);
 }
 const sources=ordinary.filter(id=>!FOREST_MODEL_VARIANTS[id]);assert.equal(new Set(sources.map(id=>enemySpriteSpec(id).file)).size,sources.length);
 for(const id of ordinary.filter(id=>FOREST_MODEL_VARIANTS[id]))assert.notDeepEqual(FOREST_MODEL_VARIANTS[id].tint,[1,1,1]);
});
test('a defeated foe does not reappear while returning to exploration',()=>{
 assert.equal(fieldFoeOpacity({mode:'leave',exitResult:'win'},0,0),0);
 assert.equal(fieldFoeOpacity({mode:'leave',exitResult:'flee'},.25,0),.75);
 assert.equal(fieldFoeOpacity({mode:'win'},1,600),0);
});
