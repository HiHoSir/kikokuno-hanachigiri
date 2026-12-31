import {WOODWORK_FIELD_SITE} from '../../game/woodwork-field-site.mjs';
import {fieldSettlementOccupied,fieldSettlementFence} from '../../game/field-settlement.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {FOREST_ROUTES,FOREST_STREAM,FOREST_BRIDGE,forestStreamAt} from '../../game/forest-region.mjs';
import {windTerrain,windFloor,continuousWalkable,toContinuousWorld,windTreeSite,windRockSite,WIND_TREE_SPACING,WIND_ROCK_SPACING} from '../../game/wind-field-model.mjs';
import {innerIsletTerrain} from '../../game/inner-detours.mjs';
import {futureIslandTerrain} from '../../game/world-island-outlines.mjs';
test('the approved island keeps its coast and real main and returning branch paths walk in both directions',()=>{
 for(const path of FOREST_ROUTES)for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],len=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(len/.20);let prev=null;
  for(let j=0;j<=n;j++){const t=j/n,p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},q=toContinuousWorld(p),h=windFloor(p);
   const village=fieldSettlementOccupied(WOODWORK_FIELD_SITE,p,.16)||fieldSettlementFence(WOODWORK_FIELD_SITE,p,.16);
   assert.equal(continuousWalkable(q.x,q.z,.16,true,true,true),!village,JSON.stringify(p));assert.ok(!continuousWalkable(q.x,q.z,.16,true,true,false));
   if(prev!==null&&!village)assert.ok(Math.abs(h-prev)<.22,'road has natural grades');prev=village?null:h;
  }
 }
 for(let x=245;x<338;x+=2)for(let z=30;z<103;z+=2){const old=futureIslandTerrain(x,z);if(old?.outlineIsland!=='forest')continue;const t=windTerrain(x,z),detour=innerIsletTerrain(x,z);
  // The new islet may replace only the original open water. The established
  // forest land, coastal sign and exact coordinates are protected as before.
  if(t.region==='inner-islet'){assert.equal(old.kind,'sea');assert.ok(detour);assert.equal(t.shore,detour.shore);assert.equal(t.kind,detour.kind);continue;}
  assert.equal(t.shore,old.shore);assert.equal(t.kind==='sea',old.kind==='sea');}
});
test('a real lush forest grows from actual slope terrain but the road and river stay open',()=>{
 let trees=0,rocks=0;for(let x=245;x<338;x+=WIND_TREE_SPACING)for(let z=30;z<103;z+=WIND_TREE_SPACING){const t=windTreeSite(Math.floor(x/WIND_TREE_SPACING),Math.floor(z/WIND_TREE_SPACING));if(t&&windTerrain(t.x,t.z).region==='forest'){trees++;assert.ok(windTerrain(t.x,t.z).road>1.6);assert.ok(windTerrain(t.x,t.z).kind==='land');}}
 for(let x=245;x<338;x+=WIND_ROCK_SPACING)for(let z=30;z<103;z+=WIND_ROCK_SPACING){const r=windRockSite(Math.floor(x/WIND_ROCK_SPACING),Math.floor(z/WIND_ROCK_SPACING));if(r&&windTerrain(r.x,r.z).region==='forest')rocks++;}
 assert.ok(trees>100);assert.ok(rocks>12);
 const before=FOREST_STREAM.points[2],after=FOREST_STREAM.points[3];assert.ok(before.y-after.y>1.5);
 for(const p of FOREST_STREAM.points.slice(0,-1)){const t=windTerrain(p.x,p.z);assert.ok(t.y<forestStreamAt(p.x,p.z).level,'actual water bed');}
 const p=FOREST_BRIDGE.at;assert.ok(windFloor(p)>forestStreamAt(p.x,p.z).level);
});
import * as T from '../../game/assets/three.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {overlandFloor,overlandGrid} from '../../game/overland.mjs';
test('real common-world geometry has a walked bridge, transparent stream, falling water and the sacred tree',()=>{
 const scene=new T.Scene(),west={height:(x,z)=>overlandFloor(x,z,overlandGrid(true),true),obstacles:{blocks:()=>false},spawnObstacles:{blocks:()=>false},update(){}};
 const stage=buildConnectedWind(scene,true,null,west);
 const p=toContinuousWorld(FOREST_BRIDGE.at),cam=new T.PerspectiveCamera(44,1,.09,160);cam.position.set(p.x,15,p.z+9);cam.lookAt(p.x,0,p.z);
 stage.update(0,false,cam,p);scene.updateMatrixWorld(true);
 const deck=scene.getObjectByName('forest-stream-footbridge');assert.ok(deck);
 const hit=new T.Raycaster(new T.Vector3(p.x,50,p.z),new T.Vector3(0,-1,0)).intersectObject(deck,false)[0];assert.ok(hit);assert.ok(Math.abs(hit.point.y-stage.height(p.x,p.z))<.025);
 const brook=scene.getObjectByName('forest-lower-stream'),fall=scene.getObjectByName('forest-waterfall');
 assert.equal(brook.material.userData.waterKind,'brook');assert.equal(brook.material.userData.clearShallows,true);assert.ok(brook.geometry.attributes.waterDepth.array.some(n=>n>.1));
 assert.equal(fall.material.userData.waterKind,'spring');assert.ok(fall.geometry.attributes.uv);
 assert.ok(scene.getObjectByName('forest-sacred-tree-roots'));assert.ok(scene.getObjectByName('forest-sacred-hokora'));
 stage.releaseWindChunks();
});

test('forest water-side rock and shrine lantern footprints block walking, not their neighbouring clear bank',()=>{
 for(const p of [{x:282.25,z:39.816},{x:282.25,z:40.892},{x:287.22612995342115,z:44.191614801780005},{x:291.23571189614586,z:48.3974631785962},{x:296.43107419956897,z:50.26641364807309},{x:297.40892580043106,z:47.96558635192691},{x:298.27,z:80.59}]){
  const q=toContinuousWorld(p);assert.equal(continuousWalkable(q.x,q.z,.16,true,true,true),false,JSON.stringify(p));
 }
 const q=toContinuousWorld({x:298.27,z:81.35});assert.ok(continuousWalkable(q.x,q.z,.16,true,true,true));
});
