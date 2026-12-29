import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {dryPathPaint,walkingFootprintShade,mountTrailMarker} from '../../game/walkability-visual-cues.mjs';

test('existing roads retain their paint while a wet bank suppresses false dirt paths',()=>{
 assert.equal(dryPathPaint(.93,2),.93);
 assert.equal(dryPathPaint(.93,-.1),0);
 const edge=dryPathPaint(.93,.20);
 assert.ok(edge>0&&edge<.93);
 assert.equal(dryPathPaint(0,2),0);
});
test('contact cue exposes valid narrow gaps without flagging unrelated scenery',()=>{
 const bodies=[{x:0,z:0,rx:.3,rz:.3,natural:true},{x:1,z:0,rx:.3,rz:.3,natural:true},{x:5,z:0,rx:.3,rz:.3,natural:false},{x:10,z:0,rx:.4,rz:.4,natural:true}];
 const shade=walkingFootprintShade(bodies,(x,z)=>Math.abs(x)<3?0:8,(x,z)=>x>0&&x<1&&Math.abs(z)<.3);
 assert.ok(shade(0,0)<.96&&shade(0,0)>.84);
 assert.ok(shade(.5,0)>1&&shade(.5,0)<1.04);
 assert.equal(shade(.5,.5),1);
 assert.equal(shade(5,0),1);
 assert.equal(shade(10,0),1);
 assert.equal(shade(25,25),1);
});
test('the old-road stone and wood markers are physical and stay inside existing footprints',()=>{
 for(const [kind,halfWidth,halfDepth] of [['stone',.13,.14],['wood',.18,.19]]){
  const scene=new T.Scene(),m=mountTrailMarker(scene,{x:3,y:2,z:4,kind,primary:true});
  scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m);
  assert.ok(b.min.x>=3-halfWidth-.005&&b.max.x<=3+halfWidth+.005);
  assert.ok(b.min.z>=4-halfDepth-.005&&b.max.z<=4+halfDepth+.005);
  assert.ok(b.min.y<2.01&&b.max.y>2+.55&&b.max.y<2+1.1);
  assert.equal(m.userData.routeMarker,true);
 }
});

test('existing routed ground is walkable and the two real entrances retain grounded waymarks',async()=>{
 const {build}=await import('../../game/scene.mjs');
 const {buildLakeside}=await import('../../game/lakeside-scene.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs');
 const {valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {canWalk,route}=await import('../../game/world.mjs');
 const {EXIT_PATH,VALLEY_EXIT}=await import('../../game/valley-trail.mjs');
 const {walkable,ROAD,SIDE,MIZUCHI_TRAIL,LAKE_FRONT_LINE}=await import('../../game/lakeside.mjs');
 const valley=new T.Scene(),lake=new T.Scene();
 lake.userData.lakeFrontEntry=true;
 const old=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 const elders=Object.fromEntries(['farmer','host'].map(r=>[r,decodeElder(valleyAssetFor(r))]));
 let vs,ls;
 try{vs=build(valley,true,true,elders,false);ls=buildLakeside(lake,true,true,false);}finally{T.TextureLoader.prototype.load=old;}
 function routeCheck(pts,ok){
  let n=0;
  for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.2);
   for(let j=0;j<count;j++){let t=j/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;assert.ok(ok(x,z),JSON.stringify({x,z}));n++;}
  }
  return n;
 }
 let passed=0;passed+=routeCheck(route,(x,z)=>canWalk(x,z,.16,true));passed+=routeCheck(EXIT_PATH.filter(p=>p[1]<19),(x,z)=>canWalk(x,z,.16,true));
 for(const path of [ROAD,SIDE,MIZUCHI_TRAIL])passed+=routeCheck(path,(x,z)=>walkable(x,z,.16,false));
 assert.ok(passed>650);
 for(const [scene,stage,at,maxDist] of [[valley,vs,VALLEY_EXIT,1.1],[lake,ls,LAKE_FRONT_LINE,2]]){
  const markers=scene.children.filter(o=>o.userData.routeMarker);assert.equal(markers.length,2);
  for(const m of markers){
   assert.ok(Math.hypot(m.position.x-at.x,m.position.z-at.z)<maxDist);
   assert.equal(m.position.y,stage.height(m.position.x,m.position.z));
   assert.ok(stage.obstacles.blocks(m.position.x,m.position.z,m.position.x,m.position.z,.16));
  }
  assert.equal(stage.obstacles.blocks(at.x,at.z,at.x,at.z,.16),false);
 }
});

test('a carved marker reads inside the existing portrait and landscape camera near each exit',async()=>{
 const {fixedPose}=await import('../../game/fixed-view.mjs');
 const {lakesidePose}=await import('../../game/lakeside-view.mjs');
 const {surfaceHeight,terrainGrid}=await import('../../game/foundation.mjs');
 const {floorAt,grid,LAKE_FRONT_START,LAKE_FRONT_LINE,LAKE_FRONT_IN}=await import('../../game/lakeside.mjs');
 const {VALLEY_EXIT}=await import('../../game/valley-trail.mjs');
 const {portraitCenterShift,applyWalkingLens,explorationLens}=await import('../../game/walking-camera.mjs');
 const {safeExplorationPose}=await import('../../game/exploration-camera-clearance.mjs');
 const zones=[
  [{x:-5.86,z:16.4},(x,z)=>surfaceHeight(x,z,terrainGrid(false)),[{x:VALLEY_EXIT.x-.79,z:VALLEY_EXIT.z-.12,y:.55}],(p,h,a)=>fixedPose(p,a)],
  [LAKE_FRONT_START,(x,z)=>floorAt(x,z,grid(false)),[-1,1].map(k=>({x:LAKE_FRONT_LINE.x-k*1.74*LAKE_FRONT_IN[1],z:LAKE_FRONT_LINE.z+k*1.74*LAKE_FRONT_IN[0],y:.72})),(p,h,a)=>lakesidePose(p,h,a,explorationLens(a))]
 ];
 for(const [hero,height,markers,nominal] of zones)for(const aspect of [.46,2.17]){
  const a={...hero,y:height(hero.x,hero.z)+.78},fov=explorationLens(aspect),pose=safeExplorationPose(nominal(hero,height,aspect),a,height,[],fov);
  const cam=new T.PerspectiveCamera(fov,aspect,.09,160);cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);applyWalkingLens(cam,portraitCenterShift(cam,pose,hero,a.y,true));cam.updateMatrixWorld(true);
  const projected=markers.map(m=>new T.Vector3(m.x,height(m.x,m.z)+m.y,m.z).project(cam));
  assert.ok(projected.some(v=>Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&Math.abs(v.z)<1),JSON.stringify({hero,aspect,projected}));
 }
});
