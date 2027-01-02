import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildWoodworkVillage} from '../../game/woodwork-village-scene.mjs';
import {buildForestLocal} from '../../game/forest-dungeon-scene.mjs';
import {WOODWORK_VILLAGE as V} from '../../game/woodwork-village-layout.mjs';
import {FOREST_DUNGEON as D} from '../../game/forest-dungeon-layout.mjs';
test('managed trees remain open at the hamlet rim and denser farther away, without altering village walkability',()=>{
 const scene=new T.Scene();buildWoodworkVillage(scene,true);
 const woodland=scene.getObjectByName('woodwork-surrounding-forest');
 const stats=woodland.userData.satoyamaCounts;
 assert.ok(stats&&stats.edgeCount>0&&stats.farCount>0,'woodland needs explicit managed rim / dense forest placement counts');
 assert.ok(stats.edgeDensity<stats.farDensity*.70);
});
test('existing village and logging site timber storage stays inside the registered collision footprint',()=>{
 for(const [kind,build,p] of [['woodwork',s=>buildWoodworkVillage(s,true),V.logs],['forest',s=>buildForestLocal(s,D.id,true),D.props.find(q=>q.id==='timber')]]){
  const scene=new T.Scene();build(scene);const pile=scene.getObjectByName('satoyama-timber-'+kind);
  assert.ok(pile,'authored timber stack missing');
  const box=new T.Box3().setFromObject(pile);
  assert.ok(box.min.x>=p.x-p.w/2-.001&&box.max.x<=p.x+p.w/2+.001);
  assert.ok(box.min.z>=p.z-p.d/2-.001&&box.max.z<=p.z+p.d/2+.001);
  assert.ok(box.max.y-box.min.y>.50&&box.max.y-box.min.y<.95);
 }
});
