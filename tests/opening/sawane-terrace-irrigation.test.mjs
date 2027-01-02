import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../../game/assets/three.mjs';
import {seatedTerrain,meshGroundHeight,terrainGrid} from '../../game/foundation.mjs';
import {bands,canWalk,pathDistance} from '../../game/world.mjs?v=walkAssist1';
import {onSluiceDeck} from '../../game/sluice.mjs?v=valley17';
import {planTerraceStonework,mountSawaneTerraces,woodStackAllowed} from '../../game/sawane-terrace-irrigation.mjs';
import {readFileSync} from 'node:fs';

for(const soft of [true,false])test('terrace stonework uses all existing fields without blocking the walkable path: '+soft,()=>{
 const h=(x,z)=>meshGroundHeight(x,z,terrainGrid(soft));
 const r=planTerraceStonework(seatedTerrain,h,soft);
 assert.equal(new Set(r.stones.map(s=>s.plot)).size,bands.length);
 assert.ok(r.stones.length>100&&r.stones.length<300);
 for(const stone of r.stones){
  assert.equal(seatedTerrain(stone.x,stone.z).type,'berm');
  assert.equal(canWalk(stone.x,stone.z,.16,true),false);
  assert.ok(pathDistance(stone.x,stone.z)>=1.29);
  assert.equal(onSluiceDeck(stone.x,stone.z),false);
  assert.ok(stone.height>0);
  for(let k=0;k<16;k++){const q=k*Math.PI/8,dx=Math.cos(q)*stone.rx,dz=Math.sin(q)*stone.rz,c=Math.cos(stone.angle),s=Math.sin(stone.angle);assert.equal(canWalk(stone.x+dx*c+dz*s,stone.z-dx*s+dz*c,.16,true),false);}
 }
 for(const g of r.greens){assert.equal(seatedTerrain(g.x,g.z).type,'berm');assert.equal(canWalk(g.x,g.z,.16,true),false);}
 assert.deepEqual(r.rills.entries.map(e=>e.plot),[1,2,3,4]);
 for(const e of r.rills.entries)for(const p of e.points){
  assert.ok(p.y<=e.head+.02);
  assert.ok(['berm','paddy'].includes(seatedTerrain(p.x,p.z).type));
  assert.equal(canWalk(p.x,p.z,.16,true),false);
 }
 assert.equal(woodStackAllowed(),true);
});

test('gate lift controls only water and small foam; dry beds stay in place',()=>{
 const scene=new Scene(),update=mountSawaneTerraces(scene,{terrain:seatedTerrain,height:(x,z)=>meshGroundHeight(x,z,.21)});
 const bed=scene.getObjectByName('sawane-irrigation-stone-lined-beds'),water=scene.getObjectByName('sawane-irrigation-gate-flow'),foam=scene.getObjectByName('sawane-irrigation-gate-foam');
 assert.ok(bed&&water&&foam);
 assert.equal(water.visible,false);assert.equal(foam.visible,false);
 update(1,1);assert.equal(water.visible,true);assert.equal(foam.visible,true);
 update(2,0);assert.equal(water.visible,false);assert.equal(foam.visible,false);
 assert.equal(bed.visible,true);
 assert.ok(scene.getObjectByName('sawane-dry-stone-terraces-and-sluice-rill').geometry.attributes.position.array.every(Number.isFinite));
 const source=readFileSync(new URL('../../game/scene.mjs',import.meta.url),'utf8');
 assert.match(source,/updateTerraceWater\?\.\(t,lift\)/);
 assert.match(source,/if\(!ink\)appendWeatheredStone\(banks/);
});
