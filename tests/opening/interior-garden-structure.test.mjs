import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {mountExcavatedInteriorPond,mountInteriorPine,INTERIOR_PINE_ART} from '../../game/interior-garden.mjs';
import {CARD_PAINTINGS} from '../../game/tree-cards.mjs';
import {gardens,pond,pondOutline,tree,clear} from '../../prototypes/current/dist/inn-study/layout.mjs';
const plan={scale:.017,origin:[419,411],pond,pondOutline,tree};
const point=([x,z])=>[(x-plan.origin[0])*plan.scale,(z-plan.origin[1])*plan.scale];
const near=(a,b,tol=1e-4)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const hits=(mesh,point)=>{const [x,z]=point;mesh.updateMatrixWorld(true);return new T.Raycaster(new T.Vector3(x,3,z),new T.Vector3(0,-1,0)).intersectObject(mesh,true);};
test('pond occupies its actual guarded outline: floor and support slab are cut through, water is recessed',()=>{
 const group=new T.Group();
 assert.equal(mountExcavatedInteriorPond(group,plan,['garden',...gardens[0],0]),null);
 const result=mountExcavatedInteriorPond(group,plan,['garden',...gardens[1],0]);
 const center=point(pond.slice(0,2)),outer=point(pondOutline[7]),safe=point([610,550]);
 assert.equal(clear(...pond),false);assert.equal(clear(610,550),true);
 for(const offset of [[0,0],[.30,0],[-.28,.12]]){
  const q=center.map((v,i)=>v+offset[i]);assert.equal(hits(result.floor,q).length,0);assert.equal(hits(result.support,q).length,0);
  assert.ok(hits(result.basin,q)[0].point.y<-.18);near(hits(result.water,q)[0].point.y,-.10);
 }
 near(hits(result.floor,safe)[0].point.y,0);
 assert.ok(hits(result.support,safe).length>0);
 const bankPoint=center.map((v,i)=>v+(outer[i]-v)*.95);
 const bank=hits(result.bank,bankPoint)[0];assert.ok(bank.point.y<0&&bank.point.y>-.10);
 assert.equal(hits(result.water,bankPoint).length,0);
 assert.equal(result.water.material.userData.waterFamily,'sawane');
 assert.equal(result.water.geometry.attributes.waterDepth.count,result.water.geometry.attributes.position.count);
});
test('courtyard pine uses the actual detailed pine art, planted footprint and shared curved whole-object fade',()=>{
 assert.equal(INTERIOR_PINE_ART,CARD_PAINTINGS.pine);
 const group=new T.Group(),paint=new T.Texture();
 const pine=mountInteriorPine(group,plan,paint),mesh=pine.children[0];
 assert.equal(mesh.material.map,paint);assert.equal(mesh.userData.inkForm,1);assert.ok(mesh.userData.canopyCameraFacing);
 assert.equal(typeof mesh.userData.updateOccludingCanopy,'function');assert.equal(mesh.material.alphaTest,.46);
 const [x,z]=point(tree),anchor=mesh.geometry.attributes.treeAnchor;
 near(anchor.getX(0),x);near(anchor.getY(0),0);near(anchor.getZ(0),z);
 assert.equal(clear(...tree),false);assert.equal(clear(tree[0]-31,tree[1]),true);
 mesh.geometry.computeBoundingBox();const b=mesh.geometry.boundingBox;
 assert.ok(b.max.y>2.05&&b.max.y<2.5);assert.ok(b.min.y<.01&&b.min.y>-.05);
 assert.ok(b.max.z-b.min.z>.15);assert.ok(mesh.geometry.attributes.position.count>=100);
});
