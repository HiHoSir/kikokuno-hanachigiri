import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as E from '../../game/earth-journey.mjs';
import {buildEarthScene} from '../../game/earth-scene.mjs';
import {writeSuspend,loadSuspend} from '../../game/suspend.mjs';
test('only a briefed unresolved journey triggers the guardian in the deepest room',()=>{
 assert.equal(E.guardianArrival('clay',{x:0,z:-15.5},false,false),false);
 assert.equal(E.guardianArrival('clay',{x:0,z:-12},true,false),false);
 for(const x of [-3,0,3])assert.equal(E.guardianArrival('clay',{x,z:-15.7},true,false),true);
 assert.equal(E.guardianArrival('clay',{x:0,z:-19},true,true),false);
 assert.equal(E.guardianArrival('earth',{x:0,z:-19},true,false),false);
 assert.equal(E.earthAction('clay',E.GUARDIAN_LOOK,false),null);
});
test('no invisible guardian or collider before arrival; actual model rises from under soil',()=>{
 const scene=new T.Scene(),stage=buildEarthScene(scene,'clay',true);
 const g=scene.getObjectByName('ishisuzu-guardian');
 assert(g);
 const {x,z}=E.GUARDIAN_AT,ground=stage.height(x,z);
 assert.equal(g.visible,false);
 assert.equal(stage.obstacles.blocks(x,z+2,x,z),false);
 stage.updateGuardian(0,{x:0,z:-15},false,Infinity,false,-Infinity,0);
 assert.equal(g.visible,false);
 stage.updateGuardian(1.6,{x:0,z:-15},false,Infinity,false,-Infinity,1.6);
 assert(g.visible&&g.position.y<ground-.5);
 stage.updateGuardian(4,{x:0,z:-15},false,Infinity,false,-Infinity,4);
 assert(Math.abs(g.position.y-ground)<.01);
 assert(stage.obstacles.blocks(x,z+2,x,z));
});
test('new conversation flag persists, old bell flag can still start the chapter',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
 const base={zone:'earth',...E.EARTH_START,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,handled:['mizuchi-boss']};
 assert(writeSuspend(store,{...base,earthBriefed:true}));assert.equal(loadSuspend(store).earthBriefed,true);
 assert(!writeSuspend(store,{...base,earthBriefed:true,lakeCrossed:false}));
 assert(E.earthBriefedFromSave({earthBell:true}));assert(!E.earthBriefedFromSave({}));
});
test('resolved regions grant exactly one nonconsumable instrument each',async()=>{
 const {bondInstruments}=await import('../../game/bond-instruments.mjs');
 assert.deepEqual(bondInstruments({}),[]);
 assert.deepEqual(bondInstruments({mizuchiResolved:true}).map(p=>p.name),['水の竪琴']);
 assert.deepEqual(bondInstruments({mizuchiResolved:true,earthResolved:true}).map(p=>p.name),['水の竪琴','土鈴']);
 assert.deepEqual(bondInstruments({earthBell:true}),[]);
});
test('the emergence cinematic fits both characters in mobile portrait and landscape',async()=>{
 const {guardianStoryPose}=await import('../../game/guardian-emergence.mjs');
 const hero={x:0,z:-14.6},at=E.GUARDIAN_AT,h=(x,z)=>E.earthTerrain('clay',x,z).y;
 for(const aspect of [.46,1.60]){
  const shot=guardianStoryPose(hero,at,h,aspect),c=new T.PerspectiveCamera(shot.fov,aspect,.09,160);
  c.position.fromArray(shot.eye);c.lookAt(...shot.focus);c.updateMatrixWorld();
  for(const p of [hero,at])for(const x of p===at?[-1.85,1.85]:[-.32,.32])for(const y of p===at?[0,3.45]:[0,1.68]){
   const q=new T.Vector3(p.x+x,h(p.x,p.z)+y,p.z).project(c);assert(Math.abs(q.x)<.99&&Math.abs(q.y)<.99,JSON.stringify(q));
  }
 }
});
test('the new story and instruments have native Japanese readings',async()=>{
 const {rubySegments}=await import('../../game/furigana.mjs');
 const {BOND_INSTRUMENTS,WATER_INSTRUMENT_PAGES,EARTH_INSTRUMENT_PAGES}=await import('../../game/bond-instruments.mjs');
 for(const s of [...BOND_INSTRUMENTS.flatMap(p=>[p.name,p.description]),...E.EARTH_BEFORE_BATTLE_PAGES.map(p=>p[1]),...E.EARTH_AFTER_BATTLE_PAGES.map(p=>p[1]),...WATER_INSTRUMENT_PAGES.map(p=>p[1]),...EARTH_INSTRUMENT_PAGES.map(p=>p[1])]){
  assert(!rubySegments(s).some(([w,r])=>/\p{Script=Han}/u.test(w)&&!r),s);
 }
 assert.equal(rubySegments('水の竪琴').map(([s,r])=>r||s).join(''),'みずのたてごと');
});

test('guardian speaks with Hizuki before combat without revealing the cause',()=>{
 const pages=E.EARTH_BEFORE_BATTLE_PAGES;
 assert(Array.isArray(pages)&&pages.length>=3);
 assert(pages.some(([speaker,line])=>speaker==='緋月'&&line.includes('粘土')));
 assert(pages.some(([speaker,line])=>speaker==='土鈴の番人'&&line.includes('帰れ')));
 assert(pages.every(([,line])=>!/(土鈴|祈り|縁|花結び|感謝)/.test(line)));
 assert(E.EARTH_AFTER_BATTLE_PAGES.at(-1)[1].includes('なんで'));
});
