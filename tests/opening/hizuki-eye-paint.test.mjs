import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eyePatchCoords,eyePatchWeight,applyEyeProjection} from '../../game/hizuki-eye-paint.mjs';
import {BufferGeometry,Float32BufferAttribute} from '../../game/assets/three.mjs';

test('the projected source colors stay on the eyes and do not paint hair or the back of the head',()=>{
 const [u,v]=eyePatchCoords(.075,1.15);assert.ok(u>.5&&u<1&&v>.4&&v<.7);
 const depth=(.166-.065)/.2;
 assert.equal(eyePatchWeight(u,v,.169,depth),1);
 assert.equal(eyePatchWeight(u,v,.225,depth),0);
 assert.equal(eyePatchWeight(u,v,-.166,depth),0);
 assert.equal(eyePatchWeight(u,v,.166,0),0);
 assert.equal(eyePatchWeight(-.001,v,.166,depth),0);
 const data=readFileSync(new URL('../../game/assets/hizuki-eye-paint.png',import.meta.url));
 assert.equal(data.readUInt32BE(16),256);assert.equal(data.readUInt32BE(20),112);
 assert.ok(data.length<80000);
});

test('eye coordinates are copied from the unanimated mesh, so they follow any pose without drifting',()=>{
 const g=new BufferGeometry().setAttribute('position',new Float32BufferAttribute([.075,1.15,.169],3));
 applyEyeProjection(g);
 const fixed=[...g.getAttribute('eyeProjection').array];
 g.getAttribute('position').setXYZ(0,.02,.53,.59);
 assert.deepEqual([...g.getAttribute('eyeProjection').array],fixed);
 assert.equal(g.getAttribute('position').count,1);
 assert.equal(g.getAttribute('eyeProjection').count,1);
});
