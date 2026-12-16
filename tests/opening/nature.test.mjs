import {test} from 'node:test';
import assert from 'node:assert/strict';
import {streamX,streamWidth} from '../../game/world.mjs';
import * as brook from '../../game/brook-ink.mjs';
import * as woodland from '../../game/ink-world.mjs';
test('foam drifts downstream within the meandering banks, slower at the edges',()=>{
 const P=brook.flowZ;
 let mid=P(2,1,0), edge=P(2,1,.87);
 assert.ok(P(2,2,0)-mid>P(2,2,.87)-edge);
 for(const q of [-.88,-.3,0,.55,.89])for(let z=-20;z<22;z+=.15){
  const p=brook.surfacePoint(z,q);
  assert.ok(Math.abs(p[0]-streamX(z))<streamWidth(z));
 }
});
test('obstacle wakes diverge at the rock and taper downstream',()=>{
 const [z,q,r]=brook.BROOK_ROCKS[0];
 const a=brook.wakePoint(z,q,r,-1,.55),b=brook.wakePoint(z,q,r,1,.55);
 assert.ok(a[2]>z&&b[2]===a[2]&&a[0]<b[0]);
 assert.ok(brook.wakePoint(z,q,r,1,.9)[2]>b[2]);
 assert.ok(brook.wakePoint(z,q,r,1,.9)[3]<b[3]);
});
test('cedar, pine and maple have distinct crown masses',()=>{
 const forms=['cedar','pine','maple'].map(woodland.treeStyle);
 assert.ok(forms[0].rise>forms[1].rise&&forms[1].spread>forms[0].spread);
 assert.ok(forms[2].lobes>forms[0].lobes);
});
test('each mesh animation frame writes finite coordinates and moves the main ink strokes',async()=>{
 const {Scene}=await import('../../game/assets/three.mjs');
 const scene=new Scene(), update=brook.buildInkBrook(scene,true);
 update(0);
 const mesh=scene.children[0].children[0];
 const positions=mesh.geometry.attributes.position.array;
 const first=positions.slice();
 update(.52);
 assert.ok(positions.every(Number.isFinite));
 assert.ok(positions.some((n,i)=>Math.abs(n-first[i])>.6));
});
test('nearby copies of a tree share one mesh template while keeping independent transforms',async()=>{
 const {inkTreeLibrary}=woodland;
 const lib=inkTreeLibrary(false);
 assert.deepEqual(Object.keys(lib).filter(k=>!k.endsWith('-far')).sort(),['amber','cedar','cedar-lean','maple','pine','pine-low']);
 const specs=Array.from({length:25},(_,i)=>[-14+i*.42,15,7,false]);
 const g=woodland.buildInkWoodland(specs,false);
 const draws=g.children.filter(m=>m.isInstancedMesh);
 assert.ok(draws.some(m=>m.count>3));
 assert.equal(draws.reduce((s,m)=>s+m.count,0),specs.length*2);
 assert.ok(draws.every(m=>m.boundingSphere.radius>0));
});
test('the three rock templates have distinct thickness and moss stays above the ground line',async()=>{
 const props=await import('../../game/ink-props.mjs');
 const shapes=props.inkRockLibrary();
 assert.deepEqual(Object.keys(shapes).sort(),['bank','brook','moss']);
 assert.ok(shapes.brook.height<shapes.bank.height&&shapes.bank.height<shapes.moss.height);
 assert.ok(shapes.moss.mossFaces>0&&shapes.brook.mossFaces===0);
});
