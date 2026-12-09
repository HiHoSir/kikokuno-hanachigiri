import {test} from 'node:test';
import assert from 'node:assert/strict';
const load=()=>import('../prototypes/current/dist/world-study/cel-light.mjs');
test('tagged scenery shares exactly three light ramps',async()=>{
 const {celBand,CEL_LIGHT}=await load();
 const lamps=Array.from({length:101},(_,i)=>celBand(i/100));
 assert.deepEqual([...new Set(lamps)],[0,1,2]);
 assert.ok(CEL_LIGHT[0]<CEL_LIGHT[1]&&CEL_LIGHT[1]<CEL_LIGHT[2]);
 assert.equal(celBand(.28),celBand(.50));
});
test('sprite tones are fixed across frames and reject opaque cutout or costume changes',async()=>{
 const {finishCelSprite}=await load();
 const rgba=new Uint8ClampedArray([215,220,228,255,119,53,35,238,12,25,45,150,77,102,119,0,119,53,35,255]);
 const alpha=[255,238,150,0,255];
 finishCelSprite(rgba);
 assert.deepEqual([...rgba.filter((_,i)=>i%4===3)],alpha);
 assert.deepEqual([...rgba.slice(12,16)],[77,102,119,0]);
 assert.deepEqual([...rgba.slice(4,7)],[...rgba.slice(16,19)]);
 assert.ok(rgba[4]>rgba[5]&&rgba[5]>rgba[6]);
 assert.ok(rgba[10]>rgba[9]&&rgba[9]>rgba[8]);
 assert.ok(rgba[0]>190&&rgba[2]>200);
 assert.notDeepEqual([...rgba.slice(4,7)],[119,53,35]);
});
