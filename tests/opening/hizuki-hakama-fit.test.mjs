import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {decodeElder} from '../../game/valley-cast.mjs';
import {decodeC2Motion} from '../../game/hizuki-3d.mjs';
import {decodeTeaMotion} from '../../game/hizuki-tea-motion.mjs';
import {prepareHakamaFit} from '../../game/hizuki-hakama-fit.mjs';
const dir=new URL('../../authoring/hizuki-c2/2026-12-17/field/',import.meta.url);
const bytes=name=>Uint8Array.from(fs.readFileSync(new URL(name,dir))).buffer;

test('trim only the oversized top seam and keep face, arm, crouch, leg and cup vertices intact',()=>{
 const geo=decodeElder(bytes('hizuki-c2-mesh.bin'));
 const points=geo.attributes.position.array,old=points.slice(),index=geo.index.array.slice();
 const repair=prepareHakamaFit(geo);
 assert.equal(repair.trimmedTriangles,97);
 assert.equal(geo.attributes.position.count,12454);
 assert.equal(geo.index.count,index.length-97*3);
 assert.equal(geo.attributes.color.count,12454);
 assert.ok(repair.changedVertices.length>100);
 for(const i of repair.changedVertices)assert.ok(old[3*i+1]>.49&&old[3*i+1]<.73);
 for(const i of [0,7800,8392,9440,10295,11102,12316])
  if(!repair.changedVertices.includes(i))assert.deepEqual(points.slice(i*3,i*3+3),old.slice(i*3,i*3+3));

 const walk=decodeC2Motion(bytes('hizuki-c2-motion.bin'),12454);
 const cur=decodeTeaMotion(bytes('hizuki-c2-tea.bin'),12454);
 for(const motion of [walk,cur]){
  const orig=motion.frames.slice();
  repair.applyFrames(motion.frames,motion.width,motion.scale);
  let changed=0;
  for(let i=0;i<orig.length;i++){
   if(motion.frames[i]===orig[i])continue;
   changed++;
   const k=i%motion.width;
   assert.ok(k<12454*3&&k%3!==1&&repair.changedVertices.includes(Math.floor(k/3)));
  }
  assert.ok(changed>1000);
 }
});
