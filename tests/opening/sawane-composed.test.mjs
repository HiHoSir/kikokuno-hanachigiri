import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Texture,Box3,Vector3} from '../../game/assets/three.mjs';
import {buildInkWoodland,woodlandNearHouse} from '../../game/ink-world.mjs';
import {buildFarmhouse} from '../../game/architecture.mjs';
import {foundations,seatedTerrain as terrain,surfaceHeight,terrainGrid} from '../../game/foundation.mjs';
import {pathDistance,house,shrine,inside} from '../../game/world.mjs';
import {onSluiceDeck} from '../../game/sluice.mjs';
import {groveBudget,streamsideComposition,sawaneYardWeight} from '../../game/sawane-composed.mjs';
const forms=[[-13.9,16.1,7.4,true],[-14.7,11,5.9,true],[-15.4,15.2,8.3,false],[-18.3,14.5,7.6,false],
 [-13.6,19,7.9,false],[-17.8,3,6.4,false],woodlandNearHouse,[16.9,-6.6,6.3,false],[-8,-26,6,false,true]];
test('only the two trees framing the house receive authored profiles; root collision is unchanged',()=>{
 const roof=new Box3().setFromObject(buildFarmhouse(foundations.house));
 const before=buildInkWoodland(forms,false,[roof],false,null,false,new Texture());
 const after=buildInkWoodland(forms,false,[roof],false,null,false,new Texture(),new Texture());
 assert.deepEqual(after.userData.trunks,before.userData.trunks);
 assert.deepEqual(after.userData.natureCanopies,before.userData.natureCanopies);
 const display=after.getObjectByName('sawane-shaped-trees');
 assert.equal(after.userData.shapedTrees,2);
 assert.ok(display.geometry.attributes.position.count<=groveBudget.treeTriangles*3);
 assert.ok(!display.material.transparent&&display.material.depthWrite);
 assert.ok(!before.getObjectByName('sawane-shaped-trees'));
 assert.ok(!after.getObjectByName('amber-painted-trunk'));
 for(let i=0;i<display.geometry.attributes.position.count;i++){
  const pt=new Vector3().fromBufferAttribute(display.geometry.attributes.position,i);
  assert.ok(!roof.clone().expandByScalar(.31).containsPoint(pt));
 }
});
test('bank plant groups seat on walkable map terrain without spilling into crops, water, or the path',()=>{
 const y=(x,z)=>surfaceHeight(x,z,terrainGrid(false));
 const safe=(x,z)=>['bank','grass'].includes(terrain(x,z).type)&&pathDistance(x,z)>1.46&&!onSluiceDeck(x,z)&&!inside(x,z,house,.8)&&!inside(x,z,shrine,.6);
 const plants=streamsideComposition(y,safe);
 assert.ok(plants.length>50&&plants.length<=groveBudget.bankPlants);
 for(const p of plants){assert.ok(safe(p.x,p.z));assert.equal(p.y,y(p.x,p.z)-.027)}
 assert.equal(sawaneYardWeight(-25,20),0);
 assert.ok(sawaneYardWeight(8,-4)>.90);
});
test('the individual tree texture stays inside the preview download cap',async()=>{
 const {readFileSync}=await import('node:fs');
 const img=readFileSync(new URL('../../game/assets/sawane-tree-profiles.webp',import.meta.url));
 assert.equal(img.toString('ascii',8,12),'WEBP');
 assert.ok(img.length<=groveBudget.treeTextureBytes);
});
test('the replacement cedar keeps the accepted amber geometry and moves only the cedar collider',()=>{
 const originalMap=new Texture(),cedarMap=new Texture();
 const baseline=buildInkWoodland(forms,false,[],false,null,false,new Texture(),originalMap);
 const updated=buildInkWoodland(forms,false,[],false,null,false,new Texture(),originalMap,cedarMap);
 const a=baseline.getObjectByName('sawane-shaped-trees'), b=updated.getObjectByName('sawane-shaped-trees');
 assert.deepEqual(Array.from(b.geometry.attributes.position.array),Array.from(a.geometry.attributes.position.array.slice(0,330)));
 assert.deepEqual(Array.from(b.geometry.attributes.uv.array),Array.from(a.geometry.attributes.uv.array.slice(0,220)));
 assert.equal(b.material.map,originalMap);
 const cedar=updated.getObjectByName('sawane-upright-cedar');
 assert.equal(cedar.material.map,cedarMap);
 const list=baseline.userData.trunks.map(t=>t.x===16.9?{...t,x:14.40,z:-4.65}:t);
 assert.deepEqual(updated.userData.trunks,list);
 cedar.geometry.computeBoundingBox();
 assert.ok(Math.abs((cedar.geometry.boundingBox.min.x+cedar.geometry.boundingBox.max.x)*.5-14.40)<.1);
 assert.ok(cedar.geometry.boundingBox.max.y-cedar.geometry.boundingBox.min.y<5.1);
});

test('the cedar root and its lowest right bough stay outside the rising bank',async()=>{
 const {crownSurface,composedTreeProfile,uprightCedarFoot}=await import('../../game/sawane-composed.mjs');
 const p=uprightCedarFoot();
 assert.equal(terrain(p.x,p.z).type,'grass');
 assert.ok(Math.abs(p.y-surfaceHeight(p.x,p.z,terrainGrid(false)))<.04);
 // Rows 2 through 9 encompass the boughs; sample each mesh column on
 // the right instead of only checking that the center trunk is grounded.
 const q=crownSurface(p,composedTreeProfile({x:16.9,z:-6.6},true));
 for(let row=2;row<=9;row++)for(let col=5;col<=10;col++){
  const i=(row*11+col)*3,[x,y,z]=q.p.slice(i,i+3);
  assert.ok(y>surfaceHeight(x,z,terrainGrid(false))+.08,`buried at ${row}/${col}`);
 }
});
