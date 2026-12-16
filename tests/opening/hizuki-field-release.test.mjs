import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {loadHizuki3D} from '../../game/hizuki-3d.mjs';
import {decodeTeaMotion} from '../../game/hizuki-tea-motion.mjs';
const source=new URL('../../authoring/hizuki-c2/2026-12-17/field/',import.meta.url);
const asset=(name)=>fs.readFileSync(new URL(name,source));
const sha=b=>createHash('sha256').update(b).digest('hex');

test('the shared 3D loader reads the approved mesh and matching field and tea animation banks',async()=>{
 const former=globalThis.fetch,calls=[];
 try{
  globalThis.fetch=async input=>{
   const u=new URL(input);calls.push(u.href);
   assert.equal(new URL('.',u).href,source.href);
   return new Response(fs.readFileSync(u));
  };
  const actor=await loadHizuki3D(true,true);
  assert.equal(actor.root.children[0].geometry.attributes.position.count,12454);
  assert.deepEqual(Object.fromEntries(Object.entries(actor.poseCount).map(([mode,c])=>[mode,c.count])),{stand:16,walk:16,run:16});
  actor.update('walk',.4,0,.12,130);
  await actor.prepareTea();
  assert.ok(actor.tea(.9,0,190).every(Number.isFinite));
  assert.deepEqual(calls.map(url=>new URL(url).pathname.split('/').at(-1)).sort(),['hizuki-c2-mesh.bin','hizuki-c2-motion.bin','hizuki-c2-tea.bin']);
  assert.equal(sha(asset('hizuki-c2-mesh.bin')),'7d54f8c97c609b3725a05028caf9b04019ed002f4101147b184f57afd945d8ee');
  const tea=asset('hizuki-c2-tea.bin');
  assert.equal(decodeTeaMotion(Uint8Array.from(tea).buffer,12454).count,49);
 }finally{globalThis.fetch=former;}
});
