import assert from 'node:assert/strict';
import {test} from 'node:test';
import {CAM,X,Z,terrain} from '../prototypes/current/dist/world-study/model.mjs';
import {cameraTarget,follow,inView} from '../prototypes/current/dist/world-study/camera.mjs';
const mod='../prototypes/current/dist/world-study/ridge-vista.mjs';
test('the summit reveals the lake at the same character scale, gradually and only nearby',async()=>{
 const {ridgeVistaAt}=await import(mod);
 const at=[39.1,13.1],entry=[39.74,16.08];
 assert.equal(ridgeVistaAt(...entry,at),undefined);
 const a=ridgeVistaAt(...at,at);
 assert.ok(a[0]>.70&&a[0]<.80&&a[1]>.55&&a[1]<.65);
 const hero={x:X(at[0]),z:Z(at[1]),foot:terrain(...at)};
 const initial=follow(null,hero,0,true);
 const focus={...hero,screenAnchor:a};
 const shifted=follow(initial.xy,focus,1/60,false,initial.viewScale);
 assert.equal(shifted.viewScale,initial.viewScale);
 assert.ok(initial.left>shifted.left&&shifted.left>cameraTarget(focus)[0]);
 const shown=follow(null,focus,0,true);
 const lake=inView(shown,30.95,12.48);
 assert.ok(lake[0]>0&&lake[0]<275,JSON.stringify({lake,CAM}));
});
test('atmosphere stays low in the western valley and off the trail',async()=>{
 const {valleyVeil}=await import(mod);
 assert.ok(valleyVeil(31.9,12.65,.14)>.04);
 assert.equal(valleyVeil(31.9,12.65,.59),0);
 assert.equal(valleyVeil(38.05,14.5,.47),0);
 assert.equal(valleyVeil(50,12,.14),0);
});
