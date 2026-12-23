import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Texture} from '../../game/assets/three.mjs';
import {farmPaddyRows,leafyBedPositions,ricePrototype,riceBlade,gardenTreePosition,sawaneFarmScene,farmBudget} from '../../game/sawane-crops.mjs';
import {seatedTerrain as t,meshGroundHeight,terrainGrid} from '../../game/foundation.mjs';
import {buildInkWoodland,woodlandNearHouse} from '../../game/ink-world.mjs';

const height=(x,z)=>meshGroundHeight(x,z,terrainGrid(false));
test('paddy rows cover each terrace, keep roots in its water and use a bounded number of curved blades',()=>{
 const p=farmPaddyRows(t),geo=ricePrototype();
 assert.ok(p.length>150&&p.length<=farmBudget.riceClumps);
 assert.equal(new Set(p.map(x=>x.plot)).size,5);
 for(const a of p){const g=t(a.x,a.z);assert.equal(g.type,'paddy');assert.ok(a.y<g.wet&&g.wet-a.y<.05);}
 assert.ok(geo.p.length/9*p.length<=farmBudget.riceTriangles);
 const tip=riceBlade(1,.2,.44,.59),mid=riceBlade(.95,.2,.44,.59);
 assert.ok(tip[0]>mid[0]&&tip[1]<mid[1]);
});
test('garden crop rows sit in dry dirt; the yellow tree keeps its form outside their boundary',()=>{
 const beds=leafyBedPositions(t,height);
 assert.ok(beds.length>=6&&beds.flatMap(b=>b.items).length<=farmBudget.leafyClumps);
 for(const b of beds)for(const p of b.items)assert.equal(t(p.x,p.z).type,'garden');
 assert.equal(t(gardenTreePosition.x,gardenTreePosition.z).type,'grass');
 const f=[[-13.9,16.1,7.4,true],[-14.7,11,5.9,true],[-15.4,15.2,8.3,false],[-18.3,14.5,7.6,false],[-13.6,19,7.9,false],[-17.8,3,6.4,false],woodlandNearHouse,[16.9,-6.6,6.3,false]],m=new Texture();
 const old=buildInkWoodland(f,false,[],false,null,false,m,m,m,true,null,m);
 const next=buildInkWoodland(f,false,[],false,null,false,m,m,m,true,null,m,true);
 const q=next.userData.trunks;
 assert.ok(q.some(t=>t.x===gardenTreePosition.x&&t.z===gardenTreePosition.z));
 assert.ok(!q.some(t=>t.x===woodlandNearHouse[0]&&t.z===woodlandNearHouse[1]));
 const a=old.getObjectByName('sawane-shaped-trees').geometry,b=next.getObjectByName('sawane-shaped-trees').geometry;
 assert.deepEqual(a.attributes.uv.array,b.attributes.uv.array);
});
test('rice, dry furrows and leafy crops are distinct reusable render groups',()=>{
 const scene=new Scene(),animate=sawaneFarmScene(scene,{ground:t,height});
 assert.equal(scene.children.length,4);
 const ears=scene.getObjectByName('sawane-young-rice-ears');
 assert.ok(ears.isInstancedMesh&&ears.count*ears.geometry.attributes.position.count/3<farmBudget.earTriangles);
 assert.ok(scene.getObjectByName('sawane-rice-clumps').isInstancedMesh);
 assert.ok(scene.getObjectByName('sawane-leafy-vegetables').isInstancedMesh);
 animate(8);
});
test('the bund trial frames each wet plot with a raised earth crest and deepens only the garden beds',()=>{
 const before=new Scene(),after=new Scene();
 sawaneFarmScene(before,{ground:t,height});
 sawaneFarmScene(after,{ground:t,height,bunds:true});
 assert.equal(before.getObjectByName('sawane-paddy-bunds'),undefined);
 const bunds=after.getObjectByName('sawane-paddy-bunds');
 assert.ok(bunds?.isMesh,'the comparison adds one earthen bund mesh');
 assert.equal(bunds.userData.plotRanges.length,5);
 assert.ok(bunds.geometry.attributes.position.count/3<5000);
 const positions=bunds.geometry.attributes.position;
 for(const group of bunds.userData.plotRanges){
  let highest=-Infinity,lowest=Infinity;
  for(let n=group.start;n<group.start+group.count;n++){
   const x=positions.getX(n),y=positions.getY(n),z=positions.getZ(n);
   assert.ok(!['path','stream','garden'].includes(t(x,z).type));
   const protrusion=y-height(x,z);
   highest=Math.max(highest,protrusion);lowest=Math.min(lowest,protrusion);
  }
  assert.ok(highest>.15&&lowest<.02);
 }
 function bedHeight(scene){
  const p=scene.getObjectByName('sawane-garden-ridges').geometry.attributes.position;
  return Math.max(...Array.from({length:p.count},(_,i)=>p.getY(i)-height(p.getX(i),p.getZ(i))));
 }
 assert.ok(bedHeight(after)>.17&&bedHeight(after)>bedHeight(before)*1.7);
});

test('roots of the existing rice blades reach under the clear water to the actual paddy bed',()=>{
 const geo=ricePrototype(),ys=geo.p.filter((_,i)=>i%3===1),bottom=Math.min(...ys);
 const plants=farmPaddyRows(t);
 assert(bottom<-.10);
 assert(plants.every(p=>p.y+bottom*p.scale<=height(p.x,p.z)+.02));
 assert.ok(geo.p.length/9*plants.length<=farmBudget.riceTriangles);
});
