import fs from 'node:fs';
import assert from 'node:assert/strict';
import { decodeElder } from '../../../game/valley-cast.mjs';
import { decodeC2Motion, interpolatePose } from '../../../game/hizuki-3d.mjs';
import { decodeTeaMotion, sampleTeaMotion } from '../../../game/hizuki-tea-motion.mjs';
import { decodeSocialPose, sampleSocialPose } from './field/hizuki-social-motion.mjs';
const url = file => new URL(file, import.meta.url);
const bytes = file => Uint8Array.from(fs.readFileSync(url(file))).buffer;
const json = file => JSON.parse(fs.readFileSync(url(file), 'utf8'));
const n = decodeElder(bytes('field/hizuki-c2-mesh.bin')).attributes.position.count;
assert.equal(n,12454);
const dest = new Float32Array(n*3);
const motion=decodeC2Motion(bytes('field/hizuki-c2-motion.bin'),n);
for (const [mode,count] of [['stand',16],['walk',16],['run',16]]) {
 assert.equal(motion.clips[mode].count,count);
 interpolatePose(motion,mode,0,dest); const a=dest.slice();
 interpolatePose(motion,mode,1,dest); assert.deepEqual(a,dest);
}
const tea=decodeTeaMotion(bytes('field/hizuki-c2-tea.bin'),n);
assert.equal(tea.count,49);
sampleTeaMotion(tea,3,dest,new Float32Array(5));
assert.ok(dest.every(Number.isFinite));
for(const key of ['greet','converse']){
 const pose=decodeSocialPose(bytes(`field/hizuki-c2-${key}.bin`),key,n);
 assert.equal(sampleSocialPose(pose,pose.duration/2,dest),false);
 assert.ok(dest.every(Number.isFinite));
}
const bank=(file,magic,count)=>{
 const d=new DataView(bytes(file));
 assert.equal(Buffer.from(d.buffer,0,4).toString(),magic);
 assert.equal(d.getUint32(4,true),n);
 assert.equal(d.getUint16(8,true),count);
 assert.equal(d.getUint16(10,true),13);
 assert.equal(d.byteLength,12+n*count*6);
};
const jump=json('field/hizuki-jump.json');
bank('field/hizuki-jump.bin','HJP1',jump.count);
const {clips,vertexCount}=json('combat/clips.json');
assert.equal(vertexCount,n);
assert.equal(Object.keys(clips).length,13);
assert.equal(clips.katana.count,61); assert.equal(clips.katana.seconds,1.54);
for(const [name,c] of Object.entries(clips)){
 assert.equal(c.firstFrame,0);
 bank('combat/'+c.poseBank,'C2B1',c.count);
 const track=json('combat/'+c.track);
 assert.equal(track.length,c.count,name);
 if(name==='katana') assert.ok(track.every(x=>['handRotR','handRotL','gripR','gripL'].every(k=>Array.isArray(x[k]))));
}
console.log('Verified C2 mesh, field & story poses, and 13 individual combat clips.');
