import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bindPortraitSwipe} from '../../game/portrait-swipe.mjs';
import {NEUTRAL_STICK,movementIntent} from '../../game/stick-input.mjs';
function fixture(){
 const canvas=new EventTarget();let portrait=true,allowed=true,tapAllowed=true,taps=0,stick=NEUTRAL_STICK,captured=null;
 canvas.setPointerCapture=id=>{captured=id};
 const swipe=bindPortraitSwipe(canvas,{portrait:()=>portrait,canStart:()=>allowed,onInput:value=>{stick=value;},canTap:()=>tapAllowed,onTap:()=>taps++});
 const send=(type,x=0,y=0,id=1)=>{const event=new Event(type);Object.assign(event,{pointerId:id,clientX:x,clientY:y,button:0,isPrimary:id===1});canvas.dispatchEvent(event);return event;};
 return {swipe,send,stick:()=>stick,captured:()=>captured,portrait:v=>portrait=v,allowed:v=>allowed=v,tapAllowed:v=>tapAllowed=v,taps:()=>taps};
}
test('a drag from any starting coordinate walks then runs and stops on release',()=>{
 const t=fixture();t.send('pointerdown',20,50);assert.equal(t.captured(),1);assert.deepEqual(t.stick(),NEUTRAL_STICK);
 t.send('pointermove',38,50);let move=movementIntent(t.stick(),new Set());assert.equal(move.x,1);assert.equal(move.fast,false);
 t.send('pointermove',60,50);move=movementIntent(t.stick(),new Set());assert.equal(move.fast,true);
 const end=t.send('pointerup',60,50);assert.equal(t.swipe.consumed(end),true);assert.deepEqual(t.stick(),NEUTRAL_STICK);
 t.send('pointerdown',321,710);t.send('pointermove',321,682);assert.ok(t.stick().z<0);t.send('pointerup',321,682);assert.deepEqual(t.stick(),NEUTRAL_STICK);
});
test('room taps stay taps; cancellation or orientation change does not queue a path',()=>{
 const t=fixture();t.send('pointerdown',10,10);t.send('pointermove',13,12);assert.equal(t.swipe.consumed(t.send('pointerup',13,12)),false);
 t.send('pointerdown',100,100);t.send('pointermove',115,100);t.swipe.reset();assert.deepEqual(t.stick(),NEUTRAL_STICK);assert.equal(t.swipe.consumed(t.send('pointerup',115,100)),true);
 t.portrait(false);t.send('pointerdown',100,100);t.send('pointermove',140,100);assert.deepEqual(t.stick(),NEUTRAL_STICK);
 t.portrait(true);t.allowed(false);t.send('pointerdown',100,100);t.send('pointermove',140,100);assert.deepEqual(t.stick(),NEUTRAL_STICK);
});
test('secondary pointer cannot change the active drag; cancellation stops movement',()=>{
 const t=fixture();t.send('pointerdown',100,100);t.send('pointermove',130,100);const before=t.stick();
 t.send('pointerdown',10,10,2);t.send('pointermove',10,90,2);t.send('pointerup',10,90,2);assert.deepEqual(t.stick(),before);
 t.send('pointercancel',130,100);assert.deepEqual(t.stick(),NEUTRAL_STICK);
});
test('portrait hides the fixed movement pad and both game canvas entry points bind the shared drag control',()=>{
 const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(read('game/touch-ui.css'),/@media\s*\(orientation: portrait\)\s*\{\s*#game #pad,#view #pad\{display:none/);
 for(const p of ['game/app.mjs','prototypes/current/dist/lake-interior-3d/main.mjs'])assert.match(read(p),/bindPortraitSwipe\(/);
 assert.match(read('prototypes/current/dist/lake-interior-3d/main.mjs'),/onTap:/);
});

test('short taps activate once in portrait and landscape, including during dialogue',()=>{
 const t=fixture();t.send('pointerdown',10,10);t.send('pointerup',13,12);assert.equal(t.taps(),1);
 t.portrait(false);t.send('pointerdown',30,30);t.send('pointerup',31,31);assert.equal(t.taps(),2);
 t.portrait(true);t.allowed(false);t.send('pointerdown',12,12);t.send('pointerup',12,12);assert.equal(t.taps(),3);
});
test('drag, cancelled contact, rotation, blocked action and secondary touches never activate',()=>{
 const t=fixture();
 for(const portrait of [true,false]){
  t.portrait(portrait);t.send('pointerdown',20,20);t.send('pointermove',60,20);t.send('pointermove',20,20);t.send('pointerup',20,20);
  t.send('pointerdown',20,20);t.send('pointerup',29,20);
 }
 t.portrait(true);t.send('pointerdown',20,20);t.portrait(false);t.send('pointerup',20,20);
 t.send('pointerdown',20,20);t.swipe.reset();t.send('pointerup',20,20);
 t.send('pointerdown',20,20,2);t.send('pointerup',20,20,2);
 t.tapAllowed(false);t.send('pointerdown',20,20);t.tapAllowed(true);t.send('pointerup',20,20);
 t.send('pointerdown',20,20);t.tapAllowed(false);t.send('pointerup',20,20);
 assert.equal(t.taps(),0);
});
