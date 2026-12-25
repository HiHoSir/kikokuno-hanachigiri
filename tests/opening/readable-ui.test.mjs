import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {readFileSync} from 'node:fs';
import {createDialogue,advanceDialogue,dialogueHint,chooseDialoguePlacement,chooseMeasuredPlacement,battleViewport} from '../../game/dialogue-ui.mjs';
import {fieldBattleCut,fieldCombatShot} from '../../game/field-combat-plan.mjs';
import {enemySpriteFrame} from '../../game/enemy-sizes.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('one A press per page, final A closes; closing never repeats a callback',()=>{
 const d=createDialogue([['NPC','一'],['NPC','二']]);
 assert.equal(dialogueHint(d),'次へ');assert.equal(advanceDialogue(d).i,1);
 assert.equal(dialogueHint(d),'閉じる');assert.equal(advanceDialogue(d),null);
 assert.equal(advanceDialogue(null),null);
});
test('dialogue uses the empty edge without hiding the person and favors a stable placement',()=>{
 const view={width:852,height:393},panel={width:570,height:104};
 assert.equal(chooseDialoguePlacement(view,panel,[{left:300,right:430,top:175,bottom:360}]),'top');
 assert.equal(chooseDialoguePlacement(view,panel,[{left:300,right:430,top:8,bottom:160}]),'bottom');
 assert.equal(chooseDialoguePlacement(view,panel,[],'top'),'top');
});
test('battle HUD has its own space in either orientation and cannot cover the canvas',()=>{
 for(const [width,height] of [[852,393],[667,375],[393,852],[320,568]]){
  const {side,scene,hud}=battleViewport(width,height);
  assert.ok(scene.width>0&&scene.height>0&&hud.width>0&&hud.height>0);
  assert.equal(side,width>height?'left':'bottom');
  if(side==='left')assert.equal(scene.x,hud.width);else assert.equal(scene.height,hud.y);
  assert.equal(scene.width*scene.height+hud.width*hud.height,width*height);
 }
});
test('ready shows both combatants; small enemy can opt into the common fitted view',()=>{
 assert.equal(fieldBattleCut('ready'),'wide');
 assert.ok(enemySpriteFrame('mouse',{x:0,y:0,z:0},true)?.length>0);
 for(const [w,h] of [[852,393],[393,852],[667,375]]){
  const {scene}=battleViewport(w,h),aspect=scene.width/scene.height,hero={x:0,y:0,z:0},foe={x:0,y:0,z:-3};
  const points=enemySpriteFrame('mouse',foe,true);
  const shot=fieldCombatShot({base:{eye:[-2,3,4],focus:[0,1,0],fov:52},hero,foe,aspect,mode:'ready',progress:1,height:()=>0,foeFraming:points});
  const cam=new T.PerspectiveCamera(shot.fov,aspect,.09,160);cam.position.fromArray(shot.eye);cam.lookAt(...shot.focus);cam.updateMatrixWorld();
  for(const p of [...points,[0,0,0],[0,1.68,0]]){const v=new T.Vector3(...p).project(cam);assert.ok(Math.abs(v.x)<1&&Math.abs(v.y)<1);}
 }
});
test('rooms and field call shared dialogue functions and no timed room speech remains',()=>{
 const room=read('prototypes/current/dist/lake-interior-3d/main.mjs'),field=read('game/app.mjs');
 for(const source of [room,field]){assert.match(source,/createDialogue\(/);assert.match(source,/advanceDialogue\(/);assert.match(source,/placeDialogue\(/);}
 assert.doesNotMatch(room,/speechUntil/);
});

test('short hosted-room landscape chooses a free side if both vertical edges overlap',()=>{
 const size={width:852,height:341},panel={width:570,height:139};
 const actors=[{left:350,right:495,top:85,bottom:244}];
 assert.equal(chooseDialoguePlacement(size,panel,actors,'bottom'),'left');
 assert.equal(chooseDialoguePlacement(size,panel,actors,'left'),'left');
 const options={top:{left:300,right:500,top:0,bottom:100},bottom:{left:300,right:500,top:244,bottom:341},left:{left:10,right:290,top:10,bottom:240}};
 assert.equal(chooseMeasuredPlacement(options,[{left:350,right:400,top:90,bottom:245}],'bottom'),'left');
 // Less than the old hysteresis threshold is still not permitted if a zero-overlap edge exists.
 assert.equal(chooseMeasuredPlacement({top:{left:0,right:100,top:0,bottom:100},bottom:{left:0,right:100,top:100,bottom:200}},[{left:99,right:120,top:0,bottom:10}],'top'),'bottom');
});
