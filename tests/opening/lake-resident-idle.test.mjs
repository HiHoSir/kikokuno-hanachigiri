import test from 'node:test';
import assert from 'node:assert/strict';
import {inflateSync} from 'node:zlib';
import {readFileSync} from 'node:fs';
import * as motion from '../../game/lake-resident-walk.mjs';
import {LAKE_RESIDENTS,decodeLakeResident,prepareLakeResidentGeometry} from '../../game/lake-residents.mjs';
const bytes=name=>readFileSync(new URL('../../game/assets/lake-'+name,import.meta.url));
const soles=(p,side)=>{let zMin=Infinity,zMax=-Infinity,yMin=Infinity;for(let i=0;i<p.length;i+=3)if(p[i]*side>.025&&p[i+1]<.065){zMin=Math.min(zMin,p[i+2]);zMax=Math.max(zMax,p[i+2]);yMin=Math.min(yMin,p[i+1]);}return {center:(zMin+zMax)/2,yMin};};
test('all four common villagers have both feet planted in neutral standing, with the approved UVs and head shape unchanged',()=>{
 for(const {asset} of LAKE_RESIDENTS){
  const raw=bytes(asset+'-uv.bin');
  const g=prepareLakeResidentGeometry(decodeLakeResident(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)),asset,true);
  const p=g.attributes.position.array,before=p.slice(),uv=g.attributes.uv.array.slice();
  assert.ok(Math.abs(soles(before,1).center-soles(before,-1).center)>.15,asset+' original static pose is a stride');
  const offsets=motion.decodeResidentIdle(inflateSync(bytes(asset+'-idle.bin.z')));
  const crown=g.boundingBox.max.y;
  let headLift;
  for(let i=0;i<before.length;i+=3)if(before[i+1]>crown*.8){
   headLift??=offsets[i+1];
   assert.ok(Math.abs(offsets[i])<.001&&Math.abs(offsets[i+2])<.001&&Math.abs(offsets[i+1]-headLift)<.001,asset+' head translates but does not deform');
  }
  motion.applyResidentIdle(g,offsets);
  const a=soles(p,1),b=soles(p,-1);
  assert.ok(Math.abs(a.center-b.center)<.035,asset+' feet must stand side by side: '+JSON.stringify([a,b]));
  assert.ok(Math.abs(a.yMin-b.yMin)<.015&&Math.abs(Math.min(a.yMin,b.yMin))<.015,asset+' both soles grounded');
  assert.deepEqual(g.attributes.uv.array,uv);
  const idle=p.slice(),clip=motion.decodeResidentWalk(inflateSync(bytes(asset+'-walk.bin.z')));
  const walk=motion.walkDeformer(g,clip,offsets);
  for(const phase of [0,.25,.5,.75]){
   walk(phase,1);
   const from=Math.round(phase*clip.frames)*p.length;
   for(let i=0;i<p.length;i++)assert.ok(Math.abs(p[i]-(before[i]+clip.offsets[from+i]))<.00001,asset+' retains walking pose');
   walk(phase,0);
   assert.deepEqual(p,idle,asset+' always returns to neutral from any phase');
  }
 }
});
