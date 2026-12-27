import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalk} from '../../game/world.mjs';
import {gateFarmer} from '../../game/sluice.mjs';
import {createElderRoutine,stepElderRoutine,ELDER_ROUTINES} from '../../game/valley-elder-routine.mjs';

test('the authored farmer/host routes stay on walkable dry shoulders and front of real crops',()=>{
 for(const [id,config] of Object.entries(ELDER_ROUTINES)){
  for(let i=1;i<config.route.length;i++){
   const a=config.route[i-1],b=config.route[i];
   for(let j=0;j<=80;j++){
    const u=j/80,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
    assert.ok(canWalk(x,z,.23,true),JSON.stringify({id,i,x,z}));
   }
  }
 }
});
test('the opening NPCs remain in place before the story is complete, then walk and perform purposeful work without teleporting',()=>{
 const s=createElderRoutine('farmer',gateFarmer),initial=[s.x,s.z];
 const hero={x:100,z:100};const gate={gateStory:'helped',thanked:true,teaState:'invited'};
 const active={...gate,teaState:'heard'};
 for(let i=0;i<100;i++)stepElderRoutine(s,.05,hero,gate,()=>true);
 assert.deepEqual([s.x,s.z],initial);
 let modes=new Set(),last={x:s.x,z:s.z},changed=0;
 for(let i=0;i<4200;i++){
  stepElderRoutine(s,.05,hero,active,()=>true);
  const d=Math.hypot(s.x-last.x,s.z-last.z);
  assert.ok(d<=.05*.65+.00001,'no teleport');
  if(d>0)changed++;last={x:s.x,z:s.z};modes.add(s.action);
 }
 assert.ok(changed>100);
 for(const mode of ['walk','inspect','harvest','rest'])assert.ok(modes.has(mode),mode);
 const point=[s.x,s.z];stepElderRoutine(s,.05,hero,{...active,paused:true},()=>true);
 assert.deepEqual([s.x,s.z],point);
});
test('the host remains near the veranda until the clue is read; near-player and obstacles stop movement',()=>{
 const s=createElderRoutine('host',[6.85,-7.4,-.18,'host']);
 const story={gateStory:'helped',thanked:true,teaState:'heard'};
 for(let i=0;i<20;i++)stepElderRoutine(s,.05,{x:99,z:99},story,()=>true);
 const point=[s.x,s.z];assert.equal(s.action,'rest');
 for(let i=0;i<300;i++)stepElderRoutine(s,.05,{x:s.x+.2,z:s.z},{...story,teaState:'examined'},()=>true);
 assert.deepEqual([s.x,s.z],point);
 for(let i=0;i<300;i++)stepElderRoutine(s,.05,{x:99,z:99},{...story,teaState:'examined'},()=>false);
 assert.deepEqual([s.x,s.z],point);
});

test('actual rendered Sawane scene obstacles clear the whole elderly patrol loop in both rendering modes',async()=>{
 const T=await import('../../game/assets/three.mjs'),{build}=await import('../../game/scene.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs'),{valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const load=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const elders=Object.fromEntries(['farmer','host'].map(id=>[id,decodeElder(valleyAssetFor(id))]));
  for(const soft of [true,false]){
   const scene=new T.Scene();scene.userData.sawaneGarden=true;scene.userData.sawaneFarm=true;scene.userData.sawaneBunds=true;
   const stage=build(scene,soft,true,elders,true,true);
   const {surfaceHeight,terrainGrid}=await import('../../game/foundation.mjs');
   assert.equal(typeof stage.height,'function','every region, including Sawane, exposes the same surface-height contract');
   for(const [x,z] of [[5.44,-7.94],[8.05,-7.65],[8.05,-6.85],[1.8,-8.5]])assert.equal(stage.height(x,z),surfaceHeight(x,z,terrainGrid(soft)));
   for(const config of Object.values(ELDER_ROUTINES))for(let i=0;i<config.route.length;i++){
    const a=config.route[i],b=config.route[(i+1)%config.route.length];
    for(let j=0;j<=80;j++){
     const u=j/80,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u;
     assert.ok(canWalk(x,z,.23,true)&&!stage.obstacles.blocks(x,z,x,z,.23),JSON.stringify({soft,i,x,z}));
    }
   }
  }
 }finally{T.TextureLoader.prototype.load=load;}
});

test('the actual front eggplant detaches only at the approved hand contact, then goes into the basket',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {sawaneFarmScene}=await import('../../game/sawane-crops.mjs');
 const {mountSawaneHarvest,SAWANE_BASKET}=await import('../../game/sawane-harvest.mjs');
 const {terrain}=await import('../../game/world.mjs');
 const {surfaceHeight,terrainGrid}=await import('../../game/foundation.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs'),{valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {createElderLifeMotion,sampleElderInspect}=await import('../../game/valley-elder-life-motion.mjs');
 for(const soft of [true,false]){
  const cell=terrainGrid(soft),height=(x,z)=>surfaceHeight(x,z,cell),scene=new T.Scene();
  sawaneFarmScene(scene,{ground:terrain,height,bunds:true,garden:true,harvest:true});
  const harvest=mountSawaneHarvest(scene,height);
  assert.ok(harvest);
  assert.equal(scene.getObjectByName('sawane-harvest-plant').count,1);
  const root=new T.Group(),dest=ELDER_ROUTINES.farmer.route.find(p=>p.action==='harvest');
  root.position.set(dest.x,height(dest.x,dest.z)+.013,dest.z);root.rotation.y=dest.yaw;root.updateMatrixWorld();
  const actor=createElderLifeMotion(decodeElder(valleyAssetFor('farmer')),'farmer');
  const original=harvest.fruit.position.clone();
  const states=new Set();
  let closest=Infinity;
  for(let j=0;j<87;j++){
   const t=j*.05,result=actor.update(sampleElderInspect(t,'farmer')),hand=root.localToWorld(new T.Vector3(...result.hand));
   if(result.contact)closest=Math.min(closest,hand.distanceTo(original));
   harvest.update(hand,result.contact,t);states.add(harvest.state);
  }
  assert.ok(closest<.135,closest);
  assert.deepEqual([...states],['plant','held','dropping','basket']);
  assert.ok(Math.hypot(harvest.fruit.position.x-SAWANE_BASKET.x,harvest.fruit.position.z-SAWANE_BASKET.z)<.01);
  assert.ok(scene.getObjectByName('sawane-harvest-plant'),'leaves and stem remain');
 }
});

test('the elderly household paths do not deadlock each other during repeated cycles',()=>{
 const m=createElderRoutine('farmer',gateFarmer),f=createElderRoutine('host',[6.85,-7.4,-.18]);
 const ctx={gateStory:'helped',teaState:'examined',thanked:true},hero={x:100,z:100};
 const seen=new Set(),hostSeen=new Set();
 for(let i=0;i<6500;i++){
  stepElderRoutine(m,.05,hero,ctx,(_,q)=>Math.hypot(q.x-f.x,q.z-f.z)>.66);
  stepElderRoutine(f,.05,hero,ctx,(_,q)=>Math.hypot(q.x-m.x,q.z-m.z)>.66);
  seen.add(m.action);hostSeen.add(f.action);
 }
 assert.ok(seen.has('harvest'));
 assert.ok(hostSeen.has('walk')&&hostSeen.has('rest'));
});

test('standing nearby can watch a farmer at work; starting conversation pauses the same clock',()=>{
 const s=createElderRoutine('farmer',gateFarmer);
 s.wait=7;s.action='harvest';s.workTime=1;
 const hero={x:s.x+.5,z:s.z},context={gateStory:'helped',teaState:'examined',thanked:true};
 stepElderRoutine(s,.05,hero,context,()=>true);assert.equal(s.workTime,1.05);
 stepElderRoutine(s,.05,hero,{...context,paused:true},()=>true);assert.equal(s.workTime,1.05);
});

test('while harvesting, the shared conversation turn owns the elder yaw without alternating with the routine',async()=>{
 const T=await import('../../game/assets/three.mjs'),{build}=await import('../../game/scene.mjs');
 const {decodeElder}=await import('../../game/valley-cast.mjs'),{valleyAssetFor}=await import('./valley-audit-assets.mjs');
 const {updateNpcFacing}=await import('../../game/npc-conversation.mjs');
 const load=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const elders=Object.fromEntries(['farmer','host'].map(id=>[id,decodeElder(valleyAssetFor(id))]));
  const scene=new T.Scene();scene.userData.sawaneGarden=true;scene.userData.sawaneFarm=true;scene.userData.sawaneBunds=true;
  const stage=build(scene,true,true,elders,true,true);
  const cam=new T.PerspectiveCamera();cam.position.set(10,6,5);cam.lookAt(0,0,0);cam.updateMatrixWorld();
  const context={thanked:true,teaState:'examined',paused:false,reduce:false};
  const actor=scene.userData.npcFacing.get('farmer').actor;let t=0;
  const tick=(hero,ctx)=>{t+=.05;stage.update(t,true,cam,hero,'helped',t,null,null,ctx.paused,false,null,ctx);updateNpcFacing(scene,hero,ctx.npcPartner,.05,false);};
  const distant={x:100,z:100};
  for(let i=0;i<3600&&stage.elderRoutineStatus()[0].action!=='harvest';i++)tick(distant,context);
  assert.equal(stage.elderRoutineStatus()[0].action,'harvest');
  const from={x:actor.position.x,z:actor.position.z},hero={x:from.x+.8,z:from.z};
  const target=Math.atan2(hero.x-from.x,hero.z-from.z);
  const err=()=>Math.abs(Math.atan2(Math.sin(target-actor.rotation.y),Math.cos(target-actor.rotation.y)));
  let last=err();
  for(let i=0;i<35;i++){tick(hero,{...context,paused:true,npcPartner:'farmer'});const next=err();assert.ok(next<=last+1e-6,'must not turn back and shake during talk');last=next;}
  assert.ok(last<.015,'smoothly faces the speaker: '+last);
  assert.deepEqual({x:actor.position.x,z:actor.position.z},from);
 }finally{T.TextureLoader.prototype.load=load;}
});
