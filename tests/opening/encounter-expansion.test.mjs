import {test} from 'node:test';
import assert from 'node:assert/strict';
import {relativeMotion} from '../../game/view.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {buildObstacleIndex} from '../../game/walk-obstacles.mjs';
import {clearEncounterFootprint,chooseHabitatEnemy,rareEncounterCondition,RARE_ENCOUNTERS} from '../../game/encounter-habitats.mjs';
test('large spawn footprint detects solids outside original collider bin',()=>{
 const index=buildObstacleIndex([{x:2.30,z:1,rx:.06,rz:.06}]);
 assert.equal(index.blocks(1.7,1,1.7,1,.65),true);
 assert.equal(index.blocks(1.7,1,1.7,1,.16),false);
});
test('spawn footprint rejects terrain wall and neighboring prop, not just centre',()=>{
 const p={x:0,z:0};const free={height:()=>0,walkable:()=>true,radius:.65};
 assert.equal(clearEncounterFootprint(p,free),true);
 assert.equal(clearEncounterFootprint(p,{...free,height:x=>x>.4?1.5:0}),false);
 assert.equal(clearEncounterFootprint(p,{...free,walkable:(x,z)=>x<.4}),false);
 assert.equal(clearEncounterFootprint(p,{...free,obstacles:buildObstacleIndex([{x:.6,z:0,rx:.2,rz:.2}])}),false);
});
test('terrain and region produce distinct weighted ordinary opponents and never a rare foe',()=>{
 const roll=p=>Array.from({length:100},(_,i)=>chooseHabitatEnemy(...p,()=>i/100));
 assert.ok(roll(['field','water']).includes('kawahime'));
 assert.ok(roll(['field','wood']).includes('kodama'));
 assert.ok(roll(['world','cliff']).includes('nurikabe'));
 assert.ok(roll(['world','grass']).includes('tanuki'));
 assert.ok(roll(['clay','clay']).includes('moguri'));
 assert.ok(roll(['clay','water']).includes('kawahime'));
 assert.ok(!roll(['field','water']).includes('mirrorSpirit'));
});
test('rare encounters require exact place AND actual travel heading, not merely looking',()=>{
 for(const rare of RARE_ENCOUNTERS){
  const {zone,at,forward,id}=rare;
  assert.equal(rareEncounterCondition(zone,at,forward)?.id,id);
  assert.equal(rareEncounterCondition(zone,at,forward.map(x=>-x)),null);
  assert.equal(rareEncounterCondition(zone,{x:at.x+1,z:at.z+1},forward),null);
  assert.equal(rareEncounterCondition(zone,at,[0,0]),null);
  assert.equal(rareEncounterCondition('lake',at,forward),null);
  if(zone==='windfield'){
   // Convert the authored world heading back into screen input using the
   // shared camera, then confirm the movement resolves to the rare direction.
   const u=relativeMotion(1,0,.43),v=relativeMotion(0,1,.43);
   const screen=[u[0]*forward[0]+u[1]*forward[1],v[0]*forward[0]+v[1]*forward[1]];
   assert.equal(rareEncounterCondition(zone,at,relativeMotion(...screen,.43))?.id,id);
  }else assert.equal(rareEncounterCondition(zone,at,relativeMotion(zone==='field'?-Math.SQRT1_2:Math.SQRT1_2,-Math.SQRT1_2,.43))?.id,id);
 }
});

import * as T from '../../game/assets/three.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {foothillEncounterSite} from '../../game/random-foothill.mjs';
import {clayEncounterSite,claySafe} from '../../game/clay-dungeon.mjs';
import {overlandEncounterSite,isOverlandEncounterSafe} from '../../game/overland-encounters.mjs';
import {encounterRadius} from '../../game/encounter-habitats.mjs';
import {fieldWalkable,FIELD_ROAD} from '../../game/northeast-field.mjs';
import {earthWalkable} from '../../game/earth-journey.mjs';
import {CLAY_ROUTES} from '../../game/clay-layout.mjs';
import {overlandWalkable,OVERLAND_ROAD,EAST_ROAD,CLAY_ROAD,NEXT_ROAD} from '../../game/overland.mjs';
import {buildWindField} from '../../game/wind-field-scene.mjs';
import {windWalkable} from '../../game/wind-field-model.mjs';
import {windEncounterSite,windEncounterSafe} from '../../game/wind-field.mjs';
test('all actual rare footings support safe encounters in mobile and desktop terrain',()=>{
 for(const soft of [true,false])for(const r of RARE_ENCOUNTERS){
  const field=r.zone==='field',wind=r.zone==='windfield',scene=new T.Scene(),stage=field?buildNorthEastField(scene,soft,true,true):wind?buildWindField(scene,soft,null):buildEarthScene(scene,'clay',soft,true);
  const seek=field?foothillEncounterSite:wind?windEncounterSite:clayEncounterSite;
  const opts={...stage,random:()=>0,handled:[],onlyRare:true};
  const e=seek(r.at,r.forward,opts);
  assert.equal(e?.enemy,r.enemy,`${r.enemy} soft=${soft}`);
  assert.equal(e.repeatable,false);
  assert.equal(seek(r.at,r.forward.map(x=>-x),opts),null);
  assert.equal(seek(r.at,[0,0],opts),null);
  assert.equal(seek({x:r.at.x+1.2,z:r.at.z},r.forward,opts),null);
  assert.equal(seek(r.at,r.forward,{...opts,handled:[r.id]}),null);
  const repeat=seek(r.at,r.forward,{...opts,onlyRare:false,handled:[r.id]});
  assert.equal(repeat?.enemy,r.enemy);assert.equal(repeat.repeatable,true);
  assert.notEqual(seek(r.at,r.forward,{...opts,onlyRare:false,handled:[r.id],random:()=>.75})?.enemy,r.enemy);
  assert.equal(seek(r.at,r.forward,{...opts,obstacles:{blocks:()=>true}}),null);
  assert.ok(clearEncounterFootprint(e,{...stage,radius:encounterRadius(e.enemy),walkable:field?fieldWalkable:wind?windWalkable:(x,z,r)=>earthWalkable('clay',x,z,r),safe:field?()=>false:wind?windEncounterSafe:claySafe,slope:.30}));
 }
});

test('sampled real paths select diverse foes, with whole-sprite collision clearance',()=>{
 const field=buildNorthEastField(new T.Scene(),true,true,true),world=buildOverland(new T.Scene(),true,true,true,true),clay=buildEarthScene(new T.Scene(),'clay',true,true);
 const sets=[
  [field,foothillEncounterSite,FIELD_ROAD,fieldWalkable,()=>false],
  [world,overlandEncounterSite,[...OVERLAND_ROAD,...EAST_ROAD,...CLAY_ROAD],(x,z,r)=>overlandWalkable(x,z,r),p=>isOverlandEncounterSafe(p)],
  [clay,clayEncounterSite,CLAY_ROUTES.flatMap(r=>r.points),(x,z,r)=>earthWalkable('clay',x,z,r),claySafe]
 ];
 const all=new Set();
 for(const [stage,seek,points,walkable,safe] of sets){
  const found=new Set();
  for(const [x,z] of points)for(const off of [-.5,.5])for(const heading of [[1,0],[-1,0],[0,1],[0,-1]])for(const roll of [0,.4,.7,.8,.98]){
   const result=seek({x:x+off,z},heading,{...stage,random:()=>roll,handled:RARE_ENCOUNTERS.map(r=>r.id),safe});
   if(!result)continue;found.add(result.enemy);all.add(result.enemy);
   assert.ok(clearEncounterFootprint(result,{...stage,walkable,safe:stage===field?()=>false:safe,radius:encounterRadius(result.enemy),slope:stage===clay?.30:.32}),result.enemy);
  }
  assert.ok(found.size>=3,JSON.stringify([...found]));
 }
 for(const id of ['mouse','frog','crab','susuki','tanuki','kodama','kawahime','nurikabe','moguri'])assert.ok(all.has(id),id+' should be discoverable on a present route');
});

test('environmental clues use contextual furigana',()=>{
 for(const line of ['山裾の沢ではな、苔むした石のそばから上流を見ると、水面に知らぬ人影が映るそうだ。','泉の西の岩場から斜め奥を見ると、石の花が光ることがあるらしい。']){
  const parts=rubySegments(line);
  assert.ok(parts.every(([surface,ruby])=>!/[\p{Script=Han}]/u.test(surface)||ruby));
 }
 assert.deepEqual(rubySegments('光る'),[['光','ひか'],['る','']]);
 assert.deepEqual(rubySegments('映る'),[['映','うつ'],['る','']]);
});
