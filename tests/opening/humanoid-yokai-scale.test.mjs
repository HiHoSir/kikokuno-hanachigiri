import {test} from 'node:test';
import assert from 'node:assert/strict';
import {enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
import {enemySpriteFrame} from '../../game/enemy-sizes.mjs';
import {encounterRadius} from '../../game/encounter-habitats.mjs';
const ids=['windWoman','kawahime','stonePrincess'];
test('large humanoid yokai use the requested 2m height and fit their common framing',()=>{
 for(const id of ids){
  const s=enemySpriteSpec(id);assert.ok(Math.abs(s.height-2.0)<.001,id);
  const f=enemySpriteFrame(id,{x:0,y:0,z:0});assert.ok(f?.length>=16,id);
  assert.ok(Math.max(...f.map(p=>p[1]))>=s.height,id);
  assert.ok(encounterRadius(id)>=s.height*s.aspect*.52+.10,id);
 }
});
