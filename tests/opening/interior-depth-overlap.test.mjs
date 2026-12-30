import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {makePlans} from '../../game/runtime/lake-interior-3d/plans.mjs';
import {buildInterior} from '../../game/runtime/lake-interior-3d/scene.mjs';
import {readFileSync} from 'node:fs';

const data=JSON.parse(readFileSync(new URL('../../game/runtime/home-study/plans.json',import.meta.url),'utf8'));
const plans=makePlans(data.fish,data);
const direction=new T.Vector3(-.42,.55,.91).normalize();
// Centroids of overlapping surfaces in the original meshes, sampled from
// the same above/left/front quadrant as the shared walking camera. Every
// probe resolves one visible opaque surface, not two at an identical depth.
const probes={
 'sawane-home':[[1.67968272,1.4746875,-.06],[1.26321318,2.38180506,-2.19],[-1.20091332,2.624,-2.16043253],[3.64,1.58258212,.64965083],[-2.46683958,2.39923598,-2.19],[-3.2412043659,.344,1.94592055]],
 inn:[[-4.0315,1.59266667,-2.953],[-4.01592802,2.09594024,-2.953],[-4.01291334,2.338,-2.92355134],[-5.01163392,2.11018944,-2.953]],
 tea:[[1.51800007,.2208,-2.83606783],[1.518,.0421875,-1.84422710],[-4.138,1.97195926,-3.21580584],[2.3935,1.99243956,-3.087],[.362947619,.546046748,-1.65],[-2.778, .97,-1.43]],
 gear:[[-3.954,1.97195926,-3.09080584],[-.65770253,.79233333,-3.027]],
 'cedar-home':[[-3.382,-.17225,-1.57034992],[-3.472,1.97195926,-2.16980584],[.83809143,.92733333,-2.106]],
 'plaster-home':[[-3.267,-.17225,-1.39634999],[-3.357,1.97195926,-1.92980584],[2.54924526,.45006959,-.2844]],
 home:[[-3.99,-.17225,-1.89629992],[-4.08,1.97195926,-2.52380584],[3.95541999,.854,-1.10617853]]
};
for(const [id,points] of Object.entries(probes))test(id+' does not expose competing opaque surfaces at formerly overlapping joints',()=>{
 const scene=new T.Scene();buildInterior(scene,plans[id]);scene.updateMatrixWorld(true);
 const meshes=[];scene.traverse(o=>{if(o.isMesh&&!o.material.transparent)meshes.push(o);});
 const ray=new T.Raycaster(),conflicts=[];
 for(const xyz of points){
  ray.set(new T.Vector3(...xyz).addScaledVector(direction,4),direction.clone().negate());
  const hits=ray.intersectObjects(meshes,false);
  assert.ok(hits.length,id+': surface remains '+xyz);
  const first=hits[0],near=hits.filter(h=>Math.abs(h.distance-first.distance)<.00005);
  // One point should not intersect two separate coplanar triangles unless
  // exactly on a shared mesh edge (these interior points are off edges).
  if(near.length>1)conflicts.push({xyz,hits:near.map(h=>[h.object.name,h.faceIndex])});
 }
 assert.deepEqual(conflicts,[]);
});
