import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/earth-journey.mjs';
test('pottery settlement is reachable only after the lake crossing and cave entrance leads back out',()=>{
 assert(!E.earthTravelAt('world',E.EARTH_WORLD_GATE,true,[1,0],false));
 assert.equal(E.earthTravelAt('world',E.EARTH_WORLD_GATE,true,[1,0],true).map,'earth');
 assert.equal(E.earthTravelAt('world',E.CLAY_WORLD_GATE,true,[0,-1],true).map,'clay');
 assert.equal(E.earthTravelAt('clay',E.CLAY_ENTRY,true,[0,1],true).map,'world');
 for(const [zone,p] of [['earth',E.EARTH_START],['earth',E.CLAY_RETURN],['clay',E.CLAY_START],['clay',E.GUARDIAN_LOOK]])
  assert(E.earthWalkable(zone,p.x,p.z));
});
test('the whole fissure physically divides both sides until restoration, then the same road continues',()=>{
 for(let x=-16;x<=16;x+=.25){assert(!E.earthWalkable('earth',x,-19.25,.18,false));assert(!E.earthWalkable('earth',x,-23,.18,false));}
 assert(!E.earthTravelAt('earth',E.EARTH_EXIT,true,[0,-1],true,false));
 assert.equal(E.earthTravelAt('earth',E.EARTH_EXIT,true,[0,-1],true,true).map,'world');
 assert(E.earthWalkable('earth',E.EARTH_EXIT.x,E.EARTH_EXIT.z,.18,true));
 assert.equal(E.earthTravelAt('earth',E.EARTH_ENTRY,true,[0,1],true,true).map,'world');
 assert(E.earthWalkable('earth',3.5,-19.25,.18,true));
 assert(E.earthTerrain('earth',3.5,-19.25,true).y-E.earthTerrain('earth',3.5,-19.25,false).y>3);
 let p={...E.EARTH_CRACK_LOOK}; assert(E.walkEarth('earth',p,0,-1,9,undefined,true)>8.9);
 assert.equal(E.earthTravelAt('earthland',E.EAST_ENTRY,true,[0,1],true,true).map,'world');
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
    for(const p of [E.EARTH_ENTRY,E.EARTH_CRACK_LOOK,...E.EARTH_HOUSES.map(p=>p.door),...E.EARTH_RESIDENTS])assert(near(p),JSON.stringify(p));
    for(const bank of E.KILNS)for(const {x,z} of E.kilnCenters(bank))assert(near({x,z:z+1.5,r:.85}),'kiln access '+x+','+z);
    assert.equal(near(E.EARTH_RETURN),healed);
    assert.equal(near(E.EARTH_EXIT),healed);
   }else if(zone==='clay')for(const p of [E.CLAY_ENTRY,E.GUARDIAN_LOOK,E.CLAY_TRACE,E.CLAY_WORKSITE])assert(near(p));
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
 assert.equal(battleCall({acted:false,mode:'enemy',setup:{enemy:ENEMIES.guardian}},800).text,'土鈴の番人の地鳴り！');
 assert.equal(battleReward(0,'guardian','win').gain,62);actor.update({attack:1,time:1});actor.dispose();
});
test('the living clay mine is halted by the fading tradition of offering clay bells, not a broken bell', async()=>{
 const lines=(id,restored=false,seen=false)=>E.earthPages(id,restored,seen).map(p=>p[1]).join(' ');
 const potter=lines('potter');
 assert.match(potter,/器.*売れ/);
 assert.doesNotMatch(potter,/土鈴|精霊|里の始まり/);
 assert.doesNotMatch(potter,/割って|落として/);
 assert.match(lines('earth-guardian'),/なんで/);
 const bond=E.EARTH_BOND_PAGES.map(p=>p[1]).join(' ');
 assert.doesNotMatch(bond,/鈴が割れ/);
 assert.match(bond,/土鈴/);
 assert.match(lines('potter',true),/土鈴/);
 assert.match(lines('clay-worker',true),/採掘|掘/);
 assert.equal(E.earthAction('clay',{x:-13.7,z:12}).id,'clay-worksite');
 const {claySafe}=await import('../../game/clay-dungeon.mjs');assert(claySafe(E.CLAY_WORKSITE));
 assert.match(lines('clay-worksite'),/採掘/);
 assert.match(lines('clay-worksite',true),/再開|採掘/);
 const {rubySegments,plainText}=await import('../../game/furigana.mjs');
 for(const p of [...['potter','clay-worker','potter-child','earth-guardian','clay-site','clay-worksite'].flatMap(id=>[...E.earthPages(id,false),...E.earthPages(id,true),...E.earthPages(id,false,true)]),...E.EARTH_BOND_PAGES,...E.EARTH_AFTER_BATTLE_PAGES,...E.EARTH_TRAVELLER_PAGES]){
  const parts=rubySegments(p[1]);assert.equal(plainText(parts),p[1]);
  assert(!parts.some(([s,r])=>/[\p{Script=Han}々〆]/u.test(s)&&!r),p[1]);
 }
});
test('traveller rediscovers clay bells in a post-battle village cutaway',async()=>{
 const traveller=E.EARTH_RESIDENTS.find(p=>p.id==='earth-traveller');
 assert.equal(traveller.wardrobe,'inn-traveller');
 assert(E.earthWalkable('earth',traveller.x,traveller.z));
 const pages=E.EARTH_TRAVELLER_PAGES;
 assert(pages.some(([who,line,tag])=>who==='旅人'&&line.includes('音色')&&tag==='clay-bell'));
 assert(pages.some(([who,line])=>who==='陶工'&&line.includes('感謝')));
 assert(pages.some(([who,line])=>who==='陶工'&&line.includes('土鈴')&&line.includes('作')));
 assert(!pages.some(([who])=>who==='緋月'));
 assert(E.EARTH_AFTER_BATTLE_PAGES.some(p=>p[0]==='土鈴の番人'));
 assert(E.EARTH_BOND_PAGES[0][0]==='土鈴の番人'&&E.EARTH_BOND_PAGES[0][1].includes('なつかしい'));
 assert(E.earthPages('earth-guardian',false,false,false).some(p=>p[1].includes('なんで')));
 assert.equal(E.EARTH_BOND_PAGES[1][2],'flower-bond');
 const {roomResidents}=await import('../../game/runtime/lake-interior-3d/residents.mjs');
 assert(roomResidents('inn').some(p=>p.id==='inn-traveller'));
 assert(!roomResidents('inn',true).some(p=>p.id==='inn-traveller'));
 const {writeSuspend,loadSuspend}=await import('../../game/suspend.mjs');
 const disk=new Map(),storage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
 const save={zone:'earth',...E.EARTH_START,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,handled:['mizuchi-boss'],earthBell:true};
 assert(writeSuspend(storage,save));assert.equal(loadSuspend(storage).earthBell,true);
 assert(!writeSuspend(storage,{...save,lakeCrossed:false}));
});
test('both pottery kiln banks are grounded and have real collisions',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildEarthScene}=await import('../../game/earth-scene.mjs');
 assert(E.KILNS.length>=2);
 for(const soft of [true,false]){
  const scene=new T.Scene(),stage=buildEarthScene(scene,'earth',soft);
  const chambers=[];scene.traverse(o=>{if(o.name.startsWith('climbing-kiln-chamber-'))chambers.push(o);});
  assert(chambers.length>=6);
  for(const p of E.KILNS)for(const {x,z} of E.kilnCenters(p)){
   assert(stage.obstacles.blocks(x,z,x,z,.18));
   assert(E.earthTerrain('earth',x,z).y<3.5);
   assert(E.earthWalkable('earth',x,z+1.5),'workers can reach firebox');
  }
 }
});

test('earth boss uses the new clay bell guardian name and exact reading throughout the story',async()=>{
 const {ENEMIES}=await import('../../game/opening-encounters.mjs');
 const {rubySegments,plainText}=await import('../../game/furigana.mjs');
 const name='土鈴の番人';
 assert.equal(ENEMIES.guardian.name,name);
 const reading=rubySegments(name);assert.equal(plainText(reading),name);
 assert.equal(reading.map(([s,r])=>r||s).join(''),'どりんのばんにん');
 const pages=[...E.earthPages('earth-guardian',false,false,false),...E.earthPages('earth-guardian',false,true,true),...E.earthPages('earth-guardian',true),...E.EARTH_BOND_PAGES,...E.earthPages('clay-worker',false)];
 assert(pages.some(p=>p[0]===name));assert(!pages.some(p=>p.join('').includes('石鈴')));
});

test('villagers rediscover gratitude without knowing the supernatural cause of the anomaly',()=>{
 for(const {id} of E.EARTH_RESIDENTS)for(const resolved of [false,true]){
  const pages=E.earthPages(id,resolved);
  assert(pages.length>0,id);
  for(const [speaker,line] of pages)assert.doesNotMatch(line,/縁|花結び|花契り/,speaker+': '+line);
 }
 const potter=E.earthPages('potter',false).map(([,line])=>line).join(' ');
 assert.doesNotMatch(potter,/土鈴|精霊/);
 assert.match(potter,/粘土が.*固く/);
 assert.match(potter,/なぜ.*分から/);
 assert.match(E.EARTH_TRAVELLER_PAGES.filter(([speaker])=>speaker==='陶工').map(([,line])=>line).join(' '),/感謝/);
 for(const [speaker,line] of E.EARTH_TRAVELLER_PAGES)assert.doesNotMatch(line,/縁|花結び|花契り/,speaker+': '+line);
 assert(E.EARTH_AFTER_BATTLE_PAGES.some(([speaker,line])=>speaker==='土鈴の番人'&&line.includes('なんで')));
 assert(E.EARTH_BOND_PAGES.some(([speaker,line])=>speaker==='緋月'&&line.includes('大地と人の縁')));
 assert(E.EARTH_AFTER_BATTLE_PAGES.every(([speaker,line])=>!/(土鈴|縁|精霊|感謝|悲しみが大地)/.test(line)));
 for(const {id} of E.EARTH_RESIDENTS)assert.doesNotMatch(E.earthPages(id,false).map(p=>p[1]).join(' '),/土鈴|精霊|奉納/,id);
});

test('the story locates the cause in human neglect of the village tradition, not a malicious spirit',()=>{
 const potter=E.earthPages('potter',false).map(([,line])=>line).join(' ');
 assert.match(potter,/器.*売れ/);
 assert.doesNotMatch(potter,/土鈴|精霊/);
 const reflection=E.EARTH_TRAVELLER_PAGES.filter(([speaker])=>speaker==='陶工').map(([,line])=>line).join(' ');
 assert.match(reflection,/売れる器.*里の始まり/);
 assert.match(reflection,/土鈴.*作っていなかった/);
 assert.match(reflection,/土鈴を作り.*祈りを捧げ/);
 assert.doesNotMatch(E.earthPages('clay-worker',false).map(p=>p[1]).join(' '),/裂け|祈り|土鈴/);
 assert.match(reflection,/土鈴を焼こう/);
});

test('the unnoticed bell is discovered only after the guardian cries, then the ring leads directly to flower bond',()=>{
 const after=E.EARTH_AFTER_BATTLE_PAGES;
 assert.equal(after.at(-1)[0],'土鈴の番人');
 assert.match(after.at(-1)[1],/(なんで[、…。]*){3}/);
 const cut=E.EARTH_TRAVELLER_PAGES;
 const question=cut.findIndex(([who,line,tag])=>who==='旅人'&&line.includes('これはなんだい？')&&tag==='clay-discovery');
 assert(question>=0);
 assert(cut.slice(0,question+1).every(([,line])=>!line.includes('土鈴')));
 const recognition=cut.findIndex(([who,line])=>who==='陶工'&&line.includes('土鈴'));
 assert(recognition>question);
 const ring=cut.findIndex(([, ,tag])=>tag==='clay-bell');
 assert.equal(ring,cut.length-1);
 assert(ring>recognition);
 assert.deepEqual(E.EARTH_BOND_PAGES.slice(0,2).map(([who,line,tag])=>[who,tag??null]),[['土鈴の番人',null],['緋月','flower-bond']]);
 assert.match(E.EARTH_BOND_PAGES[0][1],/なつかしい/);
});
