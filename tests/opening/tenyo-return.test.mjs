import test from 'node:test';
import assert from 'node:assert/strict';
import {SHRINE_GATES,SHRINE_START,SHRINE_EXIT,SHRINE_ENTRY,SHRINE_YAW,shrineHeight,shrineWalkable,shrinePose,shrineAction,shrineCrossing,islandShrineCrossing,stepShrine} from '../../game/tenyo-sanctum.mjs';
import {mirrorJourney} from '../../game/mirror-journey.mjs';
import {writeSuspend,loadSuspend,canRecordAt} from '../../game/suspend.mjs';
import {ISLAND_START,ISLAND_GATE,islandWalkable} from '../../game/hanagasumino-return.mjs';
import {relativeMotion} from '../../game/view.mjs';
test('water gate arrival, shallow causeway, both torii and field exit are continuous in reverse view',()=>{
 assert.ok(SHRINE_START.z<0 && SHRINE_EXIT.z>0);
 const p={...SHRINE_START};
 let total=0;for(let i=0;i<250;i++)total+=stepShrine(p,0,1,.08);
 assert.ok(p.z>SHRINE_EXIT.z-.25);
 assert.ok(total>17);
 for(const g of SHRINE_GATES)assert(!shrineWalkable(g.post,g.z));
 assert(!shrineWalkable(4,0));assert(shrineWalkable(0,0));
 assert(shrineHeight(0,0)<-.055);
 for(const z of [-6.32,-3,0,3,5.5,7.0])assert(shrineHeight(0,z)<-.055&&shrineWalkable(0,z),String(z));
 assert(shrineHeight(0,9)>.15);
 for(const a of [.462,.75,2.16]){
  const pose=shrinePose(SHRINE_START,shrineHeight(0,SHRINE_START.z),a,44);
  assert(pose.eye[2]<SHRINE_START.z&&pose.focus[2]>SHRINE_START.z);
 }
 assert(relativeMotion(0,-1,SHRINE_YAW)[1]>.99);
});
test('outer approach is locked for now at every walkable side; water gate still returns to valley',()=>{
 for(const x of [-1.86,-1.1,0,1.1,1.86]){
  const a={x,z:SHRINE_EXIT.z-.25},b={x,z:SHRINE_EXIT.z+.10};
  assert(shrineWalkable(b.x,b.z));
  const event=shrineCrossing(a,b);
  assert.equal(event?.id,'tenyo-turn-back');
  assert.equal(event.map,undefined);
  assert.equal(event.dialogue[0][0],'緋月');
  assert.match(event.dialogue[0][1],/まだやることが残ってる.*帰るわけにはいかない/);
  assert(shrineWalkable(event.target.x,event.target.z));
  assert(event.target.z<SHRINE_EXIT.z-1);
  assert.equal(shrineCrossing(b,a),null);
  const p={...b};
  for(let i=0;i<100;i++){
   const dx=event.target.x-p.x,dz=event.target.z-p.z,d=Math.hypot(dx,dz);
   if(d<.01)break;
   stepShrine(p,dx/d,dz/d,Math.min(.06,d));
  }
  assert(Math.hypot(p.x-event.target.x,p.z-event.target.z)<.04);
 }
 assert.equal(shrineCrossing({x:0,z:SHRINE_EXIT.z-2},{x:0,z:SHRINE_EXIT.z-1}),null);
 assert.equal(shrineAction(SHRINE_START)?.id,'tenyo-mirror');
 assert.equal(shrineAction({x:0,z:3}),null);
 assert(shrineWalkable(SHRINE_ENTRY.x,SHRINE_ENTRY.z));
 assert(islandWalkable(ISLAND_START.x,ISLAND_START.z));
 assert.equal(islandShrineCrossing(ISLAND_START,ISLAND_GATE)?.map,'tenyo');
 assert.equal(islandShrineCrossing(ISLAND_START,ISLAND_START),null);
 assert.equal(mirrorJourney('valley',false),null);
 assert.equal(mirrorJourney('valley',true).map,'tenyo');
 assert.equal(mirrorJourney('tenyo',true).map,'valley');
});
test('shrine suspend round trip requires restored water mirror; normal records remain field or inn only',()=>{
 const data=new Map(),disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={zone:'tenyo',x:SHRINE_START.x,z:SHRINE_START.z,face:[0,1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false};
 assert(!writeSuspend(disk,base));assert(!canRecordAt('tenyo'));
 const state={...base,mizuchiSeen:true,mizuchiResolved:true,handled:['mizuchi-boss']};
 assert(writeSuspend(disk,state));assert.deepEqual(loadSuspend(disk),state);
});

test('real scene uses shared water and finite grounded geometry; no central route obstacles', async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildTenyoSanctum}=await import('../../game/tenyo-sanctum-scene.mjs');
 const s=new T.Scene(),stage=buildTenyoSanctum(s,true,true);
 const water=s.getObjectByName('tenyo-pool-sawane-water');
 const falls=s.getObjectByName('tenyo-falls-shared-sawane-spring');
 assert.equal(water.material.userData.waterFamily,'sawane');
 assert.equal(falls.material.userData.waterFamily,'sawane');
 s.traverse(o=>{const a=o.geometry?.getAttribute('position');if(a)assert(a.array.every(Number.isFinite),o.name);});
 const p={...SHRINE_START};for(let i=0;i<240;i++)stepShrine(p,0,1,.08,stage.obstacles);
 assert(p.z>=SHRINE_EXIT.z);
 stage.update(2);assert.equal(water.material.uniforms.clock.value,2);
});
test('sacred geography encloses the same walk corridor and decoration has real geometry',async()=>{
 const {shrineTerrain,SHRINE_SACRED_TREES,SHRINE_SIDE_SPRINGS}=await import('../../game/tenyo-sanctum.mjs');
 const T=await import('../../game/assets/three.mjs');
 const {buildTenyoSanctum}=await import('../../game/tenyo-sanctum-scene.mjs');
 assert.ok(shrineTerrain(9,0).y>3.8&&shrineTerrain(12,0).y>6);
 assert.ok(shrineWalkable(0,0));
 assert.ok(shrineWalkable(1.8,-1.52));assert.ok(shrineHeight(1.8,-1.52)<0);assert.ok(!shrineWalkable(2.3,-1.52));
 assert.ok(SHRINE_SACRED_TREES.every(t=>Math.abs(t.x)>2.8));
 assert.ok(SHRINE_SIDE_SPRINGS.every(t=>Math.abs(t.x)>3));
 const s=new T.Scene(),stage=buildTenyoSanctum(s,true,true);
 for(const name of ['tenyo-shimenawa-water','tenyo-shimenawa-outer','tenyo-sacred-iwakura','tenyo-side-cascades','tenyo-sacred-cedars'])assert(s.getObjectByName(name),name);
 stage.update(3.1);
 s.traverse(o=>{const a=o.geometry?.getAttribute('position');if(a)assert(a.array.every(Number.isFinite),o.name);});
 const p={...SHRINE_START};for(let i=0;i<240;i++)stepShrine(p,0,1,.08,stage.obstacles);
 assert(p.z>=SHRINE_EXIT.z);
});

test('the walkable shallow route is truly covered with clear water and submerged stones',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildTenyoSanctum}=await import('../../game/tenyo-sanctum-scene.mjs');
 const {createRegionalWater}=await import('../../game/sawane-water-surface.mjs');
 const scene=new T.Scene(),stage=buildTenyoSanctum(scene,true,true);
 const water=scene.getObjectByName('tenyo-pool-sawane-water'),pebbles=scene.getObjectByName('tenyo-submerged-pebble-bed');
 assert(water.material.transparent);assert(!water.material.depthWrite);
 assert.equal(water.material.uniforms.clearShallows.value,1);
 assert.equal(createRegionalWater('pool').transparent,false);
 assert(pebbles);const a=pebbles.geometry.getAttribute('position');
 assert(a.count>2000);
 for(let i=0;i<a.count;i++)assert(a.getY(i)<0,'underwater stones stay under the surface');
 const rings=scene.getObjectByName('tenyo-shallow-foot-ripples');
 stage.update(1,false,null,{x:0,z:-5});stage.update(1.2,false,null,{x:0,z:-4.65});
 assert(rings.children.some(r=>r.visible),'wading emits a ripple');
 stage.update(2.2,false,null,{x:0,z:-4.65});
 assert(rings.children.every(r=>!r.visible),'ripples dissipate when standing');
});

test('the outer gate does not obscure the turn-back dialogue from the reverse camera',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildTenyoSanctum}=await import('../../game/tenyo-sanctum-scene.mjs');
 const scene=new T.Scene(),stage=buildTenyoSanctum(scene,true,true);
 const hero={x:0,z:SHRINE_EXIT.z+.28},pose=shrinePose(hero,shrineHeight(hero.x,hero.z),.462,44),cam=new T.PerspectiveCamera();
 cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);scene.updateMatrixWorld(true);
 stage.update(1,false,cam,hero);
 const gate=scene.getObjectByName('tenyo-torii-outer');assert(gate.material.transparent);assert(gate.material.opacity<.5);
 cam.position.set(0,3,13);for(let i=0;i<10;i++)stage.update(2+i*.1,false,cam,hero);
 assert.equal(gate.material.opacity,1);assert(!gate.material.transparent);
});
