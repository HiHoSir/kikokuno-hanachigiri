import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {enemySpriteSpec,createEncounterActor} from '../../game/opening-encounter-actor.mjs';
import {encounterRadius} from '../../game/encounter-habitats.mjs';
import {fieldCombatShot} from '../../game/field-combat-plan.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
test('ordinary foes have authored species-specific proportions against the unchanged 1.58m Hizuki',()=>{
 const h=id=>enemySpriteSpec(id).height;
 assert.ok(h('mouse')<.65&&h('frog')<.85);
 assert.ok(h('tanuki')>.9&&h('moguri')>1.0&&h('kodama')>1.1);
 for(const id of ['kawahime','mirrorSpirit','stonePrincess'])assert.ok(h(id)>=1.58,id);
 assert.ok(h('nurikabe')>h('kodama')); // enlarged human yokai deliberately exceed the wall
});
test('the real sprite width determines swept clearance and the oversized sprites receive common framing',async()=>{
 const {ENEMY_SIZES,enemySpriteFrame}=await import('../../game/enemy-sizes.mjs');
 for(const id of Object.keys(ENEMY_SIZES).filter(id=>!ENEMIES[id].boss)){
  const s=ENEMY_SIZES[id];assert.equal(enemySpriteSpec(id).height,s.height);
  assert.ok(encounterRadius(id)>=s.height*s.aspect*.52+.10,id);
  const tex=new T.Texture({width:s.sourceWidth,height:s.sourceHeight}),actor=createEncounterActor(id,tex,true),sprite=actor.root.children[1];
  assert.equal(sprite.scale.y,s.height);assert.ok(Math.abs(sprite.scale.x-s.height*s.aspect)<1e-5);
  actor.update({reveal:1,squash:.10});assert.ok(encounterRadius(id)>sprite.scale.x/2,id);actor.dispose();
 }
 assert.equal(enemySpriteFrame('mouse',{x:0,y:0,z:0}),null);
 for(const id of ['kawahime','mirrorSpirit','stonePrincess','nurikabe']){
  const hero={x:0,y:0,z:0},foe={x:0,y:0,z:-3.7},base={eye:[-2,3,4],focus:[0,1,0],fov:44},s=ENEMY_SIZES[id],framing=enemySpriteFrame(id,foe);
  assert.ok(framing.length>=8);
  for(const aspect of [.462,2.16])for(const mode of ['enter','attack','enemy']){
   const shot=fieldCombatShot({base,hero,foe,aspect,mode,progress:1,height:()=>0,leap:mode==='attack',foeFraming:framing,billboardFit:true});
   const camera=new T.PerspectiveCamera(shot.fov,aspect,.09,160);camera.position.fromArray(shot.eye);camera.lookAt(...shot.focus);camera.updateMatrixWorld();
   const right=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),up=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
   for(const dx of [-.5,.5])for(const dy of [0,1]){
    const p=new T.Vector3(foe.x,foe.y,foe.z).addScaledVector(right,s.height*s.aspect*dx).addScaledVector(up,s.height*dy).project(camera);
    assert.ok(Math.abs(p.x)<.98&&Math.abs(p.y)<.98,id+' '+aspect+' '+mode+' '+p.toArray());
   }
  }
 }
});
test('the footprint table uses the dimensions of the actual approved sprite files',async()=>{
 const {readFileSync}=await import('node:fs');
 const {ENEMY_SIZES}=await import('../../game/enemy-sizes.mjs');
 function webpDimensions(b){
  assert.equal(b.toString('ascii',8,12),'WEBP');
  for(let i=12;i+8<=b.length;){
   const kind=b.toString('ascii',i,i+4),size=b.readUInt32LE(i+4),p=i+8;
   if(kind==='VP8X')return [b.readUIntLE(p+4,3)+1,b.readUIntLE(p+7,3)+1];
   if(kind==='VP8L'){const v=b.readUInt32LE(p+1);return [(v&0x3fff)+1,((v>>>14)&0x3fff)+1];}
   if(kind==='VP8 ')return [b.readUInt16LE(p+6)&0x3fff,b.readUInt16LE(p+8)&0x3fff];
   i=p+size+(size%2);
  }
  throw Error('Unsupported WebP');
 }
 for(const [id,s] of Object.entries(ENEMY_SIZES)){
  const spec=enemySpriteSpec(id);
  const b=readFileSync(new URL('../../game/'+(spec.asset??'assets/opponents/'+spec.file),import.meta.url));
  assert.deepEqual(webpDimensions(b),[s.sourceWidth,s.sourceHeight],id);
 }
});
test('wide fitting of adult-shaped 2D yokai avoids exaggerated foreground scale on portrait',async()=>{
 const {enemySpriteFrame,ENEMY_SIZES}=await import('../../game/enemy-sizes.mjs');
 const hero={x:0,y:0,z:0},foe={x:0,y:0,z:-3.65},base={eye:[-2,3,4],focus:[0,1,0],fov:44},s=ENEMY_SIZES.kawahime;
 for(const aspect of [.462,2.16]){
  const shot=fieldCombatShot({base,hero,foe,aspect,mode:'enemy',progress:1,height:()=>0,foeFraming:enemySpriteFrame('kawahime',foe),billboardFit:true});
  const c=new T.PerspectiveCamera(shot.fov,aspect,.09,160);c.position.fromArray(shot.eye);c.lookAt(...shot.focus);c.updateMatrixWorld();
  const up=new T.Vector3().setFromMatrixColumn(c.matrixWorld,1);
  const fh=new T.Vector3(foe.x,foe.y,foe.z).addScaledVector(up,s.height).project(c).y-new T.Vector3(foe.x,foe.y,foe.z).project(c).y;
  const hh=new T.Vector3(0,1.58,0).project(c).y-new T.Vector3(0,0,0).project(c).y;
  assert.ok(fh/hh>.78,'perspective ratio '+aspect+': '+fh/hh);
 }
});
