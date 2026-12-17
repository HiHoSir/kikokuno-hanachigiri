import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BROOK_FORD,fieldBrook,fieldWalkable,stepField,fieldGround} from '../../game/northeast-field.mjs';
import {OPENING_HERO,ENCOUNTERS,findEncounter} from '../../game/opening-encounters.mjs';
import {teaBeat} from '../../game/valley-tea.mjs';

test('the foothill road crosses open water at foot depth; deeper bends remain blocked',()=>{
 const {x,z}=BROOK_FORD;
 assert.equal(fieldBrook(x,z).shallow,true);
 for(const soft of [.34,.58])assert.ok(fieldBrook(x,z).y-fieldGround(x,z,soft)>.04&&fieldBrook(x,z).y-fieldGround(x,z,soft)<.25);
 const p={x:x-1.8,z};
 assert.ok(stepField(p,1,0,3.6)>3.55);
 assert.ok(p.x>x+1.75);
 const deep=fieldBrook(0,z+3);
 assert.equal(fieldWalkable(deep.center,z+3),false);
});
test('the first opponent is solitary; foothill encounters require approach and do not respawn immediately',()=>{
 const frog=ENCOUNTERS.find(e=>e.zone==='valley');
 const mountain=ENCOUNTERS.filter(e=>e.zone==='field');
 assert.equal(frog.enemy,'frog');
 assert.equal(OPENING_HERO.hp,42);
 assert.ok(mountain.length>=2);
 for(const e of [frog,...mountain]){
  const p={x:e.x-.25,z:e.z};
  assert.equal(findEncounter(e.zone,p,0,1,0,[]),null);
  assert.equal(findEncounter(e.zone,p,.1,-1,0,[]),null);
  assert.equal(findEncounter(e.zone,p,.1,1,0,[])?.id,e.id);
  assert.equal(findEncounter(e.zone,p,.1,1,0,[e.id]),null);
 }

});
test('grandmother warns the player after tea and when asked again; no warning during first arrival',()=>{
 for(const event of [teaBeat('tea','invited'),teaBeat('host','heard'),teaBeat('host','examined')])
  assert.match(event.dialogue.map(x=>x[1]).join(),/蛙/);
 assert.doesNotMatch(teaBeat('host','ready').dialogue.map(x=>x[1]).join(),/蛙/);
});

test('the simulated brook has real display geometry and charges downstream between frames',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const scene=new T.Scene(),stage=buildNorthEastField(scene,false,true,true);
 const ribbon=scene.getObjectByName('foothill-brook'),flow=scene.getObjectByName('moving-brook-gleams');
 assert.ok(ribbon&&flow);
 const x=BROOK_FORD.x,z=BROOK_FORD.z;
 const ray=new T.Raycaster(new T.Vector3(x,20,z),new T.Vector3(0,-1,0));
 const water=ray.intersectObject(ribbon,false)[0],ground=ray.intersectObjects(scene.children.filter(n=>n.userData.surface),false)[0];
 assert.ok(water&&ground&&water.point.y>ground.point.y+.04);
 const before=flow.geometry.getAttribute('position').array.slice(0,9);
 stage.update(.6,false,null,{x,z});
 assert.notDeepEqual(flow.geometry.getAttribute('position').array.slice(0,9),before);
});
