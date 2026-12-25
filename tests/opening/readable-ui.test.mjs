import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDialogue,advanceDialogue,dialogueHint,chooseDialoguePlacement,chooseMeasuredPlacement,battleViewport} from '../../game/dialogue-ui.mjs';
import {fieldBattleCut} from '../../game/field-combat-plan.mjs';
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
test('battle HUD never reduces the original full-screen camera viewport',()=>{
 for(const [width,height] of [[852,393],[667,375],[393,852],[320,568]]){
  const {scene}=battleViewport(width,height);
  assert.deepEqual(scene,{x:0,y:0,width,height});
 }
});
test('ready keeps the original close-up and small opponents do not refit the camera',()=>{
 assert.equal(fieldBattleCut('ready'),'hero');
 assert.equal(enemySpriteFrame('mouse',{x:0,y:0,z:0}),null);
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
