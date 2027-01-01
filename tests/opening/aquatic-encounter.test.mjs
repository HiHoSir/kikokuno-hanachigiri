import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {fieldBrook,fieldWalkable} from '../../game/northeast-field.mjs';
import {foothillEncounterSite} from '../../game/random-foothill.mjs';
import {RARE_ENCOUNTERS,encounterRareChoice,chooseHabitatEnemy} from '../../game/encounter-habitats.mjs';

test('first mirror encounter is discoverable on ordinary approaches, including unreachable water in front',()=>{
 const stage=buildNorthEastField(new T.Scene(),true,true,true);
 let land=0,water=0;
 for(let z=-.5;z<=7;z+=.5)for(const side of [-1,1]){
  const b=fieldBrook(0,z),hero={x:b.center+side*3.4,z};
  if(!fieldWalkable(hero.x,z,.16)||stage.obstacles.blocks(hero.x,z,hero.x,z,.16))continue;
  const e=foothillEncounterSite(hero,[-side,0],{...stage,rank:4,onlyRare:true,random:()=>0});
  if(!e)continue;
  assert.equal(e.enemy,'mirrorSpirit');
  if(Number.isFinite(e.waterY)){
   assert.ok(fieldBrook(e.x,e.z).wet);
   assert.ok(!fieldWalkable(e.x,e.z,.16));
   assert.ok(Math.abs(e.waterY-fieldBrook(e.x,e.z).y)<.001);
   water++;
  }else land++;
 }
 assert.ok(water>=4,JSON.stringify({land,water}));
});
test('repeat rares have a meaningful 15% chance on eligible encounters, not a per-frame roll',()=>{
 for(const r of RARE_ENCOUNTERS){
  assert.ok(r.spawnRadius>=4);
  assert.equal(encounterRareChoice(r.zone,r.spawnAt,{handled:[r.id],random:()=>.149})?.enemy,r.enemy);
  assert.equal(encounterRareChoice(r.zone,r.spawnAt,{handled:[r.id],random:()=>.15}),null);
  assert.equal(encounterRareChoice(r.zone,r.spawnAt,{handled:[r.id],onlyRare:true,random:()=>0}),null);
 }
});

test('ordinary kawahime appears on the actual brook while dry-land enemies never spawn on water',()=>{
 const stage=buildNorthEastField(new T.Scene(),true,true,true);
 const e=foothillEncounterSite({x:-4.13,z:3},[-1,0],{...stage,rank:4,handled:['rare-mirror-spirit'],random:()=>.99});
 assert.equal(e?.enemy,'kawahime');
 assert.ok(Number.isFinite(e.waterY)&&!fieldWalkable(e.x,e.z));
 assert.equal(Array.from({length:100},(_,i)=>chooseHabitatEnemy('field','water',()=>i/100)).filter(e=>e==='kawahime').length,40);
});
import {buildWindField} from '../../game/wind-field-scene.mjs';
import {windWalkable} from '../../game/wind-field-model.mjs';
import {windEncounterSite} from '../../game/wind-field.mjs';
test('wind sea spawns use coastal species and bypass land-only walking constraints but not real props',()=>{
 const stage=buildWindField(new T.Scene(),true,null);
 const hero={x:209,z:47},heading=[0,-1],opts={...stage,handled:['rare-wind-bell'],random:()=>.99};
 assert.ok(windWalkable(hero.x,hero.z));
 const e=windEncounterSite(hero,heading,opts);
 assert.equal(e?.enemy,'kite');
 assert.equal(e.waterY,stage.seaY);
 assert.ok(!windWalkable(e.x,e.z));
 const blocked=windEncounterSite(hero,heading,{...opts,waterObstacles:{blocks:()=>true}});
 assert.ok(!Number.isFinite(blocked?.waterY));
});
