import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/earth-journey.mjs';
test('pottery settlement is reachable only after the lake crossing and cave entrance leads back out',()=>{
 assert(!E.earthTravelAt('world',E.EARTH_WORLD_GATE,true,[1,0],false));
 assert.equal(E.earthTravelAt('world',E.EARTH_WORLD_GATE,true,[1,0],true).map,'earth');
 assert.equal(E.earthTravelAt('earth',E.CLAY_GATE,true,[0,-1],true).map,'clay');
 assert.equal(E.earthTravelAt('clay',E.CLAY_ENTRY,true,[0,1],true).map,'earth');
 for(const [zone,p] of [['earth',E.EARTH_START],['earth',E.CLAY_RETURN],['clay',E.CLAY_START],['clay',E.GUARDIAN_LOOK]])
  assert(E.earthWalkable(zone,p.x,p.z));
});
test('the whole fissure physically divides both sides until restoration, then the same road continues',()=>{
 for(let x=-16;x<=16;x+=.25){assert(!E.earthWalkable('earth',x,-19.25,.18,false));assert(!E.earthWalkable('earth',x,-23,.18,false));}
 assert(!E.earthTravelAt('earth',E.EARTH_EXIT,true,[0,-1],true,false));
 assert.equal(E.earthTravelAt('earth',E.EARTH_EXIT,true,[0,-1],true,true).map,'earthland');
 assert(E.earthWalkable('earth',3.5,-19.25,.18,true));
 assert(E.earthTerrain('earth',3.5,-19.25,true).y-E.earthTerrain('earth',3.5,-19.25,false).y>3);
 let p={...E.EARTH_CRACK_LOOK}; assert(E.walkEarth('earth',p,0,-1,9,undefined,true)>8.9);
 assert.equal(E.earthTravelAt('earthland',E.EAST_ENTRY,true,[0,1],true,true).map,'earth');
});
test('shop entrances use walking contact and reusable plots',()=>{
 for(const p of E.EARTH_HOUSES){const d=p.door;assert.equal(E.crossedEarthRoom({x:d.x,z:d.z+.1},{x:d.x,z:d.front+.2}).id,p.id);assert(E.earthWalkable('earth',d.x,d.z));}
});

test('actual village and cave collision allow all required doorways and no fissure bypass',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildEarthScene}=await import('../../game/earth-scene.mjs');
 for(const zone of ['earth','clay','earthland']){
  const stage=buildEarthScene(new T.Scene(),zone,true),step=.35,key=(x,z)=>x+','+z,start=zone==='earth'?E.EARTH_START:zone==='clay'?E.CLAY_START:E.EAST_START;
  for(const healed of zone==='earth'?[false,true]:[true]){
   stage.setResolved(healed);const cells=new Set(),seen=new Set(),q=[[Math.round(start.x/step),Math.round(start.z/step)]];
   for(let i=0;i<q.length;i++){const [ix,iz]=q[i],k=key(ix,iz),x=ix*step,z=iz*step;if(seen.has(k))continue;seen.add(k);
    if(!E.earthWalkable(zone,x,z,.18,healed)||stage.obstacles.blocks(x,z,x,z,.18))continue;cells.add(k);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])q.push([ix+dx,iz+dz]);}
   const near=p=>[...cells].some(k=>{const [x,z]=k.split(',').map(Number);return Math.hypot(x*step-p.x,z*step-p.z)<(p.r??.7);});
   if(zone==='earth'){
    for(const p of [E.EARTH_ENTRY,E.CLAY_GATE,E.EARTH_CRACK_LOOK,...E.EARTH_HOUSES.map(p=>p.door),...E.EARTH_RESIDENTS])assert(near(p),JSON.stringify(p));
    assert.equal(near(E.EARTH_EXIT),healed);
   }else if(zone==='clay')for(const p of [E.CLAY_ENTRY,E.GUARDIAN_LOOK,E.CLAY_TRACE])assert(near(p));
   else assert(near(E.EAST_ENTRY));
  }
 }
});
test('earth progress, save, record and inn checkpoint are compatible and cannot skip the boss',async()=>{
 const {writeSuspend,loadSuspend,canRecordAt,writeRecord,loadRecord}=await import('../../game/suspend.mjs');
 const {EARTH_INN,innCheckpoint}=await import('../../game/inn-checkpoint.mjs');
 const map=new Map(),store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
 const base={zone:'earth',...E.EARTH_START,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,handled:['mizuchi-boss'],heart:150,money:23};
 assert(writeSuspend(store,base));assert.deepEqual(loadSuspend(store),base);
 assert(!writeSuspend(store,{...base,lakeCrossed:false}));
 assert(!writeSuspend(store,{...base,zone:'earthland',...E.EAST_START}));
 assert(!writeSuspend(store,{...base,earthResolved:true}));
 const restored={...base,earthSeen:true,earthResolved:true,earthTrace:true,handled:['mizuchi-boss',E.EARTH_BOSS]};
 assert(writeSuspend(store,restored));assert.deepEqual(loadSuspend(store),restored);
 const next={...restored,zone:'earthland',...E.EAST_START};assert(writeRecord(store,next));assert.deepEqual(loadRecord(store),next);
 assert(!canRecordAt('clay'));assert(canRecordAt('earth','inn'));assert(!canRecordAt('earth'));
 const inn=innCheckpoint(EARTH_INN),{x,z,zone,face}=inn;
 assert(writeSuspend(store,{...restored,x,z,zone,face,lastInn:EARTH_INN,rescueLoss:4}));
 assert.equal(loadSuspend(store).lastInn,EARTH_INN);
 const room={...restored,x,z,zone,face,interior:{id:'inn',x:1,z:1,heading:0}};
 assert(writeRecord(store,room));assert.equal(loadRecord(store).zone,'earth');
});
test('the reused boss identity has a true 3D actor, common battle stats and earth-specific attack',async()=>{
 const {ENEMIES,SAVED_ENCOUNTER_IDS}=await import('../../game/opening-encounters.mjs');
 const {createEncounterActor,prepareEncounterActor}=await import('../../game/opening-encounter-actor.mjs');
 const {battleCall}=await import('../../game/battle-window.mjs');
 const {battleReward}=await import('../../game/hero-growth.mjs');
 assert(SAVED_ENCOUNTER_IDS.includes(E.EARTH_BOSS));assert(ENEMIES.guardian.boss);
 const actor=createEncounterActor('guardian',await prepareEncounterActor('guardian'),true);
 let meshes=0;actor.root.traverse(o=>{if(o.isMesh)meshes++;assert(!o.isSprite);});assert(meshes>20);
 assert(actor.framingBounds.max.y>3);assert(actor.framingBounds.min.y>=-.03);
 assert.equal(battleCall({acted:false,mode:'enemy',setup:{enemy:ENEMIES.guardian}},800).text,'石鈴の番人の地鳴り！');
 assert.equal(battleReward(0,'guardian','win').gain,62);actor.update({attack:1,time:1});actor.dispose();
});
