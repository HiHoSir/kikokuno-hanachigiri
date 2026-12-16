import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {decodeElder} from '../../game/valley-cast.mjs';
import {decodeC2Motion,interpolatePose} from '../../game/hizuki-3d.mjs';
const file=k=>{const v=readFileSync(new URL('../../game/assets/hizuki-c2-'+k+'.bin',import.meta.url));return v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength);};
test('mesh and three C2 clips are compact and share the same genuine 3D topology',()=>{
 const a=file('mesh'),b=file('motion'),g=decodeElder(a),m=decodeC2Motion(b,g.attributes.position.count);
 g.computeBoundingBox();
 assert.ok(a.byteLength+b.byteLength<4_200_000);
 assert.ok(g.index.count/3>=2000&&g.index.count/3<16000);
 assert.ok(g.boundingBox.max.z-g.boundingBox.min.z>.25);
 assert.ok(g.boundingBox.min.y>-.17&&g.boundingBox.max.y>1.40&&g.boundingBox.max.y<2.0);
 const walk=new Float32Array(m.width),run=new Float32Array(m.width),idle=new Float32Array(m.width);
 interpolatePose(m,'stand',0,idle);interpolatePose(m,'walk',.22,walk);interpolatePose(m,'run',.22,run);
 assert.ok(walk.some((v,i)=>Math.abs(v-idle[i])>.15));
 assert.ok(run.some((v,i)=>Math.abs(v-walk[i])>.15));
});
test('motion interpolates and wraps correctly with blending',()=>{
 const a=file('mesh'),b=file('motion'),g=decodeElder(a),m=decodeC2Motion(b,g.attributes.position.count);
 const zero=new Float32Array(m.width),loop=new Float32Array(m.width),blended=new Float32Array(m.width);
 interpolatePose(m,'walk',0,zero);interpolatePose(m,'walk',1,loop);
 assert.deepEqual(zero,loop);
 interpolatePose(m,'run',.19,blended,zero,0);
 assert.deepEqual(blended,zero);
 assert.throws(()=>decodeC2Motion(b,42),/Invalid/);
});
