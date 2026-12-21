import assert from 'node:assert/strict';
import test from 'node:test';
import * as lake from '../../game/lakeside.mjs';

test('walk from the village to the end of the dock and back, but not into the lake',()=>{
 const {PIER,stepLake,lakeAction}=lake;
 const p={x:-1,z:PIER.z};
 assert.ok(stepLake(p,1,0,PIER.end+.55)>4);
 assert.equal(lakeAction(p)?.id,'pier-boat');
 assert.ok(stepLake(p,1,0,3)<.35);
 assert.ok(stepLake(p,0,-1,3)<PIER.width/2);
 assert.ok(stepLake(p,-1,0,p.x+1)>4);
 assert.equal(lakeAction(p),undefined);
});

test('the dock joins dry land at walking height, with the moored boat well below it',()=>{
 const {PIER,LAKE_BOAT,WATER,pierHeight,floorAt,grid,lakeEdge,walkable}=lake;
 for(const soft of [true,false]){
  const cell=grid(soft);
  assert.ok(Math.abs(floorAt(PIER.start-.025,PIER.z,cell)-pierHeight(PIER.start))<.22);
  assert.equal(floorAt(PIER.end-.4,PIER.z,cell),pierHeight(PIER.end-.4));
  assert.ok(lakeEdge(LAKE_BOAT.x,LAKE_BOAT.z)<-1);
  assert.ok(!walkable(LAKE_BOAT.x,LAKE_BOAT.z));
  assert.ok(pierHeight(PIER.end)-WATER>.9);
 }
});

test('actual village scenery lets portrait and landscape cameras see the hull from the dock',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {lakesidePose,lakesideSceneryPose}=await import('../../game/lakeside-view.mjs');
 const {applyWalkingLens,portraitCenterShift}=await import('../../game/walking-camera.mjs');
 const {PIER,PIER_LOOK,LAKE_BOAT,WATER}=lake;
 for(const soft of [true,false]){
  const scene=new T.Scene();
  Object.assign(scene.userData,{sawaneRegional:true,natureScenery:true,lakeFrontEntry:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeInnDetail:true});
  const stage=buildLakeside(scene,soft,true,false);
  scene.updateMatrixWorld(true);
  const hero={x:-1,z:PIER.z};
  lake.stepLake(hero,1,0,PIER.end+.55,stage.obstacles);
  assert.equal(lake.lakeAction(hero)?.id,'pier-boat');
  const p=PIER_LOOK,b=LAKE_BOAT,objects=scene.children.filter(o=>!['lake-moored-boat','lake-boat-rope','lake-boat-ripples'].includes(o.name));
  for(const pose of [lakesidePose,lakesideSceneryPose])for(const aspect of [.46,.57,1,2.17]){
   const shot=pose(p,stage.height,aspect,aspect<1?53+(1-aspect)*17:52);
   const cam=new T.PerspectiveCamera(shot.fov,aspect,.09,160);
   cam.position.fromArray(shot.eye);cam.lookAt(...shot.focus);cam.updateMatrixWorld();
   applyWalkingLens(cam,portraitCenterShift(cam,shot,p,stage.height(p.x,p.z)+.7,true));
   for(const d of [-.98,-.46,0,.46,.98]){
    const target=new T.Vector3(b.x+d*Math.cos(b.yaw),WATER+b.freeboard,b.z-d*Math.sin(b.yaw));
    const projected=target.clone().project(cam);
    assert.ok(Math.abs(projected.x)<.96&&Math.abs(projected.y)<.96,`${d} off screen ${aspect} ${projected.toArray()}`);
    const ray=new T.Raycaster(cam.position,target.clone().sub(cam.position).normalize(),.09,target.distanceTo(cam.position)-.025);
    assert.equal(ray.intersectObjects(objects,true).length,0,`hull blocked ${aspect}, ${d}`);
   }
  }
 }
});
