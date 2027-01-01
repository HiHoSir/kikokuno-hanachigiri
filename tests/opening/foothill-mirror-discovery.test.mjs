import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {showFieldCompass} from '../../game/field-compass.mjs';
import {RARE_ENCOUNTERS,rareEncounterCondition,encounterRareChoice} from '../../game/encounter-habitats.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {foothillEncounterSite} from '../../game/random-foothill.mjs';
import {fieldWalkable} from '../../game/northeast-field.mjs';

test('mountain foothill exploration shows the existing Japanese compass, but not battles/rooms',()=>{
 assert.equal(showFieldCompass('field',true),true);
 assert.equal(showFieldCompass('field',false),false);
 assert.equal(showFieldCompass('lake',true),false);
});
test('rare location is the enemy spawn area, never an exact hero position or compass heading',()=>{
 for(const r of RARE_ENCOUNTERS){
  assert.ok(r.spawnAt&&r.spawnRadius>=1.8);
  assert.equal(rareEncounterCondition(r.zone,r.spawnAt)?.id,r.id);
  assert.equal(rareEncounterCondition(r.zone,{x:r.spawnAt.x+r.spawnRadius+.05,z:r.spawnAt.z}),null);
  assert.equal(rareEncounterCondition('lake',r.spawnAt),null);
 }
});
test('the distinctive moss stone leaves ordinary upstream routes and first encounter safe in both render modes',()=>{
 const r=RARE_ENCOUNTERS.find(e=>e.enemy==='mirrorSpirit');
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildNorthEastField(scene,soft,true,true);
  const approaches=[[{x:-6,z:6.2},[0,-1]],[{x:-5.6,z:6.5},[0,-1]],[{x:-6.05,z:5.1},[0,-1]],[{x:-6,z:-1},[0,1]],[{x:-2,z:3},[-1,0]]];
  for(const [p,heading] of approaches){
   assert.ok(fieldWalkable(p.x,p.z,.16)&&!stage.obstacles.blocks(p.x,p.z,p.x,p.z,.16),JSON.stringify({soft,p}));
   const e=foothillEncounterSite(p,heading,{...stage,rank:4,onlyRare:true,random:()=>0});
   assert.equal(e?.enemy,r.enemy,JSON.stringify({soft,p,e}));
   assert.ok(Math.hypot(e.x-r.spawnAt.x,e.z-r.spawnAt.z)<=r.spawnRadius);
  }
 }
});

test('a repeatable rare drop rolls once per encounter attempt across adjacent spawn candidates',()=>{
 const r=RARE_ENCOUNTERS[0],rolls=new Map();let n=0;
 const options={handled:[r.id],rolls,random:()=>{n++;return .8;}};
 for(let i=0;i<8;i++)assert.equal(encounterRareChoice(r.zone,{x:r.spawnAt.x+i*.03,z:r.spawnAt.z},options),null);
 assert.equal(n,1);
 assert.equal(encounterRareChoice(r.zone,r.spawnAt,{...options,rolls:new Map(),random:()=>.01})?.repeatable,true);
});
