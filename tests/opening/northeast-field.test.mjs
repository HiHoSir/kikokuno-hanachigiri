import {test} from 'node:test';
import assert from 'node:assert/strict';
import {FIELD_ROAD,LOOKOUT,FIELD_SPAWN,FIELD_RETURN,VALLEY_RETURN,stepField,fieldTerrain,fieldGround,fieldWalkable,mapConnection,trailCrossing} from '../../game/northeast-field.mjs';

test('both ends of the same old road connect without an immediate reversal',()=>{
 for(const [place,entrance,next] of [['valley',VALLEY_RETURN,'field'],['field',FIELD_RETURN,'valley']]){
  const to=mapConnection(place);
  assert.equal(to.map,next);
  assert.ok(!trailCrossing(next,to.position));
  assert.ok(!trailCrossing(place,{x:entrance.x+3,z:entrance.z}));
 }
 assert.ok(trailCrossing('field',{x:FIELD_RETURN.x-.12,z:FIELD_RETURN.z}));
 assert.ok(trailCrossing('valley',{x:-4.56,z:18.63}));
 assert.ok(!trailCrossing('valley',{x:-9.3,z:15.2}));
 assert.ok(fieldWalkable(FIELD_SPAWN.x,FIELD_SPAWN.z));
});

test('the walkable route reaches the hill and reconnects to the coastal overlook',()=>{
 for(const [x,z] of [...FIELD_ROAD.slice(1),...LOOKOUT]){
  assert.ok(fieldWalkable(x,z),JSON.stringify({x,z,terrain:fieldTerrain(x,z)}));
  assert.ok(Number.isFinite(fieldGround(x,z)));
 }
 for(const [x,z] of [[-8,19],[11,22],[10,-18]])assert.ok(!fieldWalkable(x,z));
 const hero={...FIELD_SPAWN};
 assert.ok(stepField(hero,1,0,2)>1.4);
 assert.ok(hero.x>FIELD_SPAWN.x+1.3);
});

test('actual field geometry and solid props leave the pass, lookout and far road connected in each renderer',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const {FIELD_OVERLOOK,fieldInteraction}=await import('../../game/northeast-field.mjs');
 for(const soft of [true,false])for(const ink of [true,false]){
  const scene=new T.Scene();
  const stage=buildNorthEastField(scene,soft,ink);
  const seen=new Set(),q=[{...FIELD_SPAWN}],stride=.40;
  let exit=false,coast=false,far=false;
  for(let i=0;i<q.length;i++){
   const p=q[i],a=fieldInteraction(p)?.id;
   if(trailCrossing('field',p))exit=true;
   if(a==='overlook')coast=true;
   if(Math.hypot(p.x-18.8,p.z+10.1)<.75)far=true;
   if(exit&&coast&&far)break;
   for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const k=Math.round((p.x-FIELD_SPAWN.x)/stride+x)+','+Math.round((p.z-FIELD_SPAWN.z)/stride+z);
    if(seen.has(k))continue;seen.add(k);
    const next={...p};if(stepField(next,x,z,stride,stage.obstacles)>stride-.008)q.push(next);
   }
  }
  assert.ok(exit&&coast&&far,JSON.stringify({soft,ink,exit,coast,far}));
  const y=stage.height(FIELD_OVERLOOK.x,FIELD_OVERLOOK.z);
  const ray=new T.Raycaster(new T.Vector3(FIELD_OVERLOOK.x,30,FIELD_OVERLOOK.z),new T.Vector3(0,-1,0));
  const [hit]=ray.intersectObjects(scene.children.filter(n=>n.userData.surface),false);
  assert.ok(hit&&Math.abs(hit.point.y-y)<.00001);
 }
});
