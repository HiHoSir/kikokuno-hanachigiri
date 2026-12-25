import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {battleViewport} from '../../game/dialogue-ui.mjs';
import {fieldBattleCut} from '../../game/field-combat-plan.mjs';
import {enemySpriteFrame} from '../../game/enemy-sizes.mjs';

const read=p=>readFileSync(new URL('../../game/'+p,import.meta.url));
const gitBlob=file=>createHash('sha1').update('blob '+file.length+'\0').update(file).digest('hex');

// Baseline is the last revision BEFORE the first readable-UI change,
// 504ef9b0e28ee05bc7ff7eed9385615b8666cd3c. UI never owns camera geometry.
test('battle camera uses the original full-screen viewport, independent of HUD',()=>{
 for(const [w,h] of [[852,393],[667,375],[393,852],[320,568]]){
  assert.deepEqual(battleViewport(w,h).scene,{x:0,y:0,width:w,height:h});
 }
});
test('original battle shot and enemy framing contract is restored',()=>{
 assert.equal(fieldBattleCut('ready'),'hero');
 assert.equal(enemySpriteFrame('mouse',{x:0,y:0,z:0}),null);
 assert.equal(gitBlob(read('field-combat-plan.mjs')),'0b1e3613ae98dee83340034ef2890c5a5c41430b');
 assert.equal(gitBlob(read('enemy-sizes.mjs')),'c1edcee434421995d8a22e0e513e48d8bee6c96b');
 const app=read('app.mjs').toString();
 assert.match(app,/enemySpriteFrame\(event\.enemy,\{x:fx,y,z:fz\}\)/);
 assert.doesNotMatch(read('style.css').toString(),/\[data-battle-layout[^\]]*\][^{\n]*#view/);
});
