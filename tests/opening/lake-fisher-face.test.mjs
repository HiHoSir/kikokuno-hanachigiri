import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {decodeLakeResident,fitLakeHead,LAKE_RESIDENTS} from '../../game/lake-residents.mjs';

test('approved fisherman face has more depth without changing feet, UVs, or other residents',async()=>{
 const {prepareLakeResidentGeometry}=await import('../../game/lake-residents.mjs');
 assert.equal(typeof prepareLakeResidentGeometry,'function');
 const bandDepth=values=>{
  let front=-Infinity,back=Infinity;
  for(let i=0;i<values.length;i+=3)if(values[i+1]>=1.35&&values[i+1]<=1.46){
   front=Math.max(front,values[i+2]);back=Math.min(back,values[i+2]);
  }
  return front-back;
 };
 for(const {asset} of LAKE_RESIDENTS){
  const buffer=await readFile(new URL('../../game/assets/lake-'+asset+'-uv.bin',import.meta.url));
  const mesh=()=>decodeLakeResident(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length));
  const original=mesh(),expectedOld=fitLakeHead(mesh(),asset);
  const current=prepareLakeResidentGeometry(mesh(),asset,true);
  const prior=prepareLakeResidentGeometry(mesh(),asset,'prior-face');
  assert.deepEqual(prior.attributes.position.array,expectedOld.attributes.position.array);
  assert.deepEqual(current.attributes.uv.array,original.attributes.uv.array);
  assert.deepEqual(current.index.array,original.index.array);
  assert.equal(current.boundingBox.max.y,original.boundingBox.max.y);
  assert.equal(current.boundingBox.min.y,original.boundingBox.min.y);
  const p=current.attributes.position.array,old=original.attributes.position.array;
  if(asset!=='fisher-indigo'){assert.deepEqual(p,prior.attributes.position.array);continue;}
  assert.ok(bandDepth(p)>bandDepth(prior.attributes.position.array)*1.04,'the crown gains front-to-back volume');
  let lowered=0;
  for(let i=0;i<p.length;i+=3){
   if(old[i+1]<.975)assert.deepEqual(p.subarray(i,i+3),old.subarray(i,i+3));
   if(old[i+1]>=1.15&&old[i+1]<=1.23&&old[i+2]>.10&&p[i+1]<old[i+1]-.024)lowered++;
  }
  assert.ok(lowered>20,'the lower face is lengthened, rather than just scaling head width');
 }
});
