import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
test('clay workings contain grounded, recognizable mining equipment in both graphics modes',()=>{
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildEarthScene(scene,'clay',soft);
  const equipment=scene.getObjectByName('clay-mining-equipment');
  assert(equipment,'mining equipment is missing from the cave');
  scene.updateMatrixWorld(true);
  assert(scene.getObjectByName('clay-mining-contact-shadows'));
  for(const type of ['pickaxe','shovel','clay-basket']){
   const props=equipment.children.filter(o=>o.name.startsWith(type+'-'));
   assert(props.length>=2,type+' should be visible in the old workings and active mine');
   for(const p of props){
    assert(Math.abs(p.position.y-stage.height(p.position.x,p.position.z))<.07,'ground anchor '+p.name);
    assert(stage.obstacles.blocks(p.position.x,p.position.z,p.position.x,p.position.z,.16),'physical footprint '+p.name);
    const box=new T.Box3().setFromObject(p);
    assert(box.max.y-box.min.y>.25&&box.max.y-box.min.y<1.6,'human-scale prop '+p.name);
    assert(box.min.y>p.position.y-.10&&box.min.y<p.position.y+.08,'placed at ground '+p.name);
    const vertices=p.geometry.attributes.position,v=new T.Vector3();let upperGap=Infinity,worstSink=0;
    for(let i=0;i<vertices.count;i++){
     v.fromBufferAttribute(vertices,i).applyMatrix4(p.matrixWorld);
     const gap=v.y-stage.height(v.x,v.z);worstSink=Math.max(worstSink,-gap);
     if(v.y-p.position.y>.65)upperGap=Math.min(upperGap,gap);
    }
    assert(worstSink<.08,'no burial '+p.name);
    if(type!=='clay-basket')assert(upperGap<.18,'tool rests against wall '+p.name);
   }
  }
 }
});
