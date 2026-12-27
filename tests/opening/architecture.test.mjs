import {test} from 'node:test';import assert from 'node:assert/strict';
import {Vector3,Raycaster,Box3} from '../../game/assets/three.mjs';
import {buildFarmhouse,buildMirrorShrine} from '../../game/architecture.mjs';
import {foundations} from '../../game/foundation.mjs';
import {SAWANE_PRIMARY,SAWANE_OPENINGS,SAWANE_LEFT} from '../../game/sawane-house-layout.mjs';
const stock=[['house',buildFarmhouse],['shrine',buildMirrorShrine]];
test('the buildings are untextured meshes with full depth on both sides',()=>{
 for(const [key,maker] of stock){
  const g=maker(foundations[key]);let n=0;g.updateMatrixWorld(true);
  g.traverse(x=>{if(!x.isMesh)return;n++;assert.equal(x.material.map,null);assert.ok(x.geometry.getAttribute('position').count>6);});
  assert.ok(n>=4, key);
  const bounds=new Box3().setFromObject(g);
  assert.ok(bounds.getSize(new Vector3()).z>foundations[key].b.d+.35);
 }
});
test('farmhouse has roof layers, recessed entry, framed joinery and independent implements',()=>{
 const k=foundations.house,g=buildFarmhouse(k);
 for(const name of ['thatch-body','thatch-courses','rafters-and-joinery','shoji-and-boards','porch-and-timber','farm-implements'])assert.ok(g.getObjectByName(name),name);
 g.updateMatrixWorld(true);const ray=(x,y)=>new Raycaster(new Vector3(x,y,k.front+3),new Vector3(0,0,-1)).intersectObject(g,true)[0]?.point.z;
 const opening=ray(SAWANE_PRIMARY.x,k.doma+1), bay=ray(SAWANE_LEFT+(SAWANE_OPENINGS.primary.right+20)*.01,k.doma+1);
 assert.ok(opening<k.front-.13,`${opening} ${k.front}`);assert.ok(bay>opening+.24);
});
test('mirror stands inside an open shrine with roof eaves and shimenawa',()=>{
 const g=buildMirrorShrine(foundations.shrine);
 for(const name of ['shrine-roof','shrine-carpentry','mirror-and-stand','shimenawa-and-shide'])assert.ok(g.getObjectByName(name),name);
});
