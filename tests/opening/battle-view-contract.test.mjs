import test from 'node:test';
import assert from 'node:assert/strict';
import {battleViewport} from '../../game/dialogue-ui.mjs';

// Actual pre-thumbUI1 presentation from statNames1 / d41acf6.
// The viewport is an input to the perspective camera, not merely UI layout.
const expected=[
 [852,393,{side:'left',scene:{x:252,y:0,width:600,height:393},hud:{x:0,y:0,width:252,height:393}}],
 [667,375,{side:'left',scene:{x:240,y:0,width:427,height:375},hud:{x:0,y:0,width:240,height:375}}],
 [393,852,{side:'bottom',scene:{x:0,y:0,width:393,height:592},hud:{x:0,y:592,width:393,height:260}}],
 [320,568,{side:'bottom',scene:{x:0,y:0,width:320,height:324},hud:{x:0,y:324,width:320,height:244}}],
];
test('battle viewport retains the exact pre-UI framing in portrait and landscape',()=>{
 for(const [w,h,view] of expected)assert.deepEqual(battleViewport(w,h),view);
});
