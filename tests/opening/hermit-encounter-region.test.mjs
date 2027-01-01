import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {toContinuousWorld,innerSeaTerrain,innerSeaFootWalkable} from '../../game/wind-field-model.mjs';
import {isOverlandEncounterSafe,overlandEncounterSite} from '../../game/overland-encounters.mjs';
import {areaCaptionName} from '../../game/arrival-caption.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {seaBattleSite} from '../../game/sea-battle-layout.mjs';

const beach=toContinuousWorld({x:162,z:131});
const field=toContinuousWorld({x:160,z:136});
test('the newly reachable preserved coast is encounter-enabled after boat access',()=>{
 assert.ok(innerSeaFootWalkable({x:162,z:131}));
 assert.ok(innerSeaFootWalkable({x:160,z:136}));
 assert.equal(isOverlandEncounterSafe(beach,true,true),false);
 assert.equal(isOverlandEncounterSafe(field,true,true),false);
 assert.equal(isOverlandEncounterSafe(beach,true,false),true);
 assert.equal(isOverlandEncounterSafe(toContinuousWorld({x:157.7,z:139.6}),true,true),true);
});
test('the headland region name matches the sailor’s north beach directions',()=>{
 assert.equal(areaCaptionName('world',beach),'風鳴き峠・北の浜');
 assert.equal(areaCaptionName('world',field),'風鳴き峠・北の浜');
 assert.equal(areaCaptionName('world',toContinuousWorld({x:158.28,z:141.26})),'風鳴き峠・北の浜');
 assert.equal(rubySegments('風鳴き峠・北の浜').map(([word,r])=>r||word).join(''),'かぜなきとうげ・きたのはま');
});
test('sea encounters remain available on the real approach, but not while landing',()=>{
 const boat={x:162,z:120,yaw:0};
 assert.ok(seaBattleSite(boat,innerSeaTerrain,{random:()=>.2}));
 assert.equal(seaBattleSite(boat,innerSeaTerrain,{landing:true,random:()=>.2}),null);
});

test('real connected scene permits regular land and aquatic encounters on the north headland',async()=>{
 const {worldUsesWindEncounters}=await import('../../game/overland-encounters.mjs');
 assert.equal(worldUsesWindEncounters(field,true),false);
 assert.equal(worldUsesWindEncounters(toContinuousWorld({x:192,z:138}),true),true);
 for(const soft of [false,true]){
  const scene=new T.Scene(),west=buildOverland(scene,soft,true,false,true);west.setResolved(true);
  const stage=buildConnectedWind(scene,soft,null,west);
  const options={...stage,coastal:true,random:()=>.1};
  const land=overlandEncounterSite(field,[-1,0],options);
  assert.ok(land,'westward regular encounter should not be discarded by the obsolete rectangular boundary');
  assert.ok(innerSeaFootWalkable({x:land.x+85,z:land.z+175}));
  assert.equal(land.enemy,'tanuki');
  assert.equal(land.waterY,undefined);
  const water=overlandEncounterSite(beach,[0,-1],options);
  assert.equal(water?.enemy,'crab');
  assert.ok(Number.isFinite(water.waterY));
  assert.equal(innerSeaTerrain({x:water.x+85,z:water.z+175}).kind,'sea');
 }
});
test('other newly reachable western beaches use the same coastal admission, not a hermit-only override',()=>{
 const p=toContinuousWorld({x:83,z:124});
 assert.ok(innerSeaFootWalkable({x:83,z:124}));
 assert.equal(isOverlandEncounterSafe(p,true,false),true);
 assert.equal(isOverlandEncounterSafe(p,true,true),false);
 assert.equal(areaCaptionName('world',p),'北東の大陸・フィールド');
});
