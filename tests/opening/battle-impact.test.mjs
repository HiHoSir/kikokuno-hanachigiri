import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatch,start} from '../../prototypes/combat-lab/dist/state.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';
import {addBattleBreathingRoom} from '../../game/battle-window.mjs';
import {jumpBattleTiming} from '../../game/field-jump-attack.mjs';
const timing=addBattleBreathingRoom(jumpBattleTiming);
function ready(enemy,rollEvasion,rollCritical=()=>false){
 const s=dispatch(start(),{type:'encounter',setup:{hero:OPENING_HERO,enemy,vitals:{hp:42,mp:15},timing,rollEvasion,rollCritical}},0);
 return dispatch(s,{type:'tick'},timing.enter.length);
}
const tick=(s,ms)=>dispatch(s,{type:'tick'},s.phaseAt+ms);
const choose=(s,value)=>dispatch(s,{type:'action',value},s.phaseAt+30);
test('enemy evasion rolls once, causes no damage, then turns over normally',()=>{
 let calls=0;
 const a=choose(ready(ENEMIES.mouse,()=>{calls++;return true;}),'attack');
 assert.equal(a.dodged,true);assert.equal(calls,1);
 const before=tick(a,timing.attack.impact-1);
 assert.equal(before.enemy,ENEMIES.mouse.hp);assert.equal(before.acted,false);
 const hit=tick(before,timing.attack.impact);
 assert.equal(hit.enemy,ENEMIES.mouse.hp);assert.equal(hit.acted,true);assert.match(hit.log,/攻撃をかわした/);
 assert.equal(tick(hit,timing.attack.impact+100).enemy,ENEMIES.mouse.hp);assert.equal(calls,1);
 assert.equal(tick(hit,timing.attack.length).mode,'enemy');
});
test('hero evasion rolls once on enemy action and leaves HP unchanged',()=>{
 const rolls=[];
 const a=choose(ready(ENEMIES.mouse,(attacker,defender)=>{rolls.push([attacker,defender]);return attacker===ENEMIES.mouse;}),'attack');
 const foe=tick(tick(a,timing.attack.impact),timing.attack.length);
 assert.equal(foe.dodged,true);assert.equal(rolls.length,2);
 const hit=tick(foe,timing.enemy.impact);
 assert.equal(hit.hizuki,42);assert.match(hit.log,/緋月は攻撃をかわした/);
 assert.equal(tick(hit,timing.enemy.length).mode,'ready');
});
test('critical remains a guaranteed double hit and guard never rolls dodge',()=>{
 let calls=0;
 const a=choose(ready(ENEMIES.mouse,()=>{calls++;return true;},()=>true),'attack');
 const hit=tick(a,timing.attack.impact);
 assert.equal(a.dodged,false);assert.equal(calls,0);assert.ok(hit.enemy<ENEMIES.mouse.hp);assert.match(hit.log,/会心/);
 const g=choose(ready(ENEMIES.mouse,()=>{calls++;return true;}),'guard'),foe=tick(g,240);
 assert.equal(foe.mode,'guard');assert.equal(foe.dodged,false);assert.equal(calls,0);
 assert.ok(tick(foe,timing.guard.impact).hizuki<42);
});
test('speed and impact cue rules cover dodge, critical, defense and no-attack shells',async()=>{
 const {evasionChance,rollBattleEvasion,battleImpactCue,dodgeEnvelope}=await import('../../game/battle-impact.mjs');
 assert.equal(evasionChance({speed:13},{speed:13}),.08);
 assert.ok(evasionChance({speed:13},{speed:17})>.08);
 assert.equal(evasionChance({speed:1},{speed:99}),.13);
 assert.equal(evasionChance({speed:99},{speed:1}),.03);
 assert.equal(evasionChance({speed:13},ENEMIES.guardian),0);
 assert.equal(rollBattleEvasion({speed:13},{speed:13},()=>.08),false);
 assert.equal(rollBattleEvasion({speed:13},{speed:13},()=>.079),true);
 const dodge=choose(ready(ENEMIES.mouse,()=>true),'attack');
 assert.equal(battleImpactCue(dodge,timing).id,'dodge');
 const crit=choose(ready(ENEMIES.mouse,()=>false,()=>true),'attack');
 assert.equal(battleImpactCue(crit,timing).id,'critical');
 const regular=choose(ready(ENEMIES.mouse,()=>false),'attack');
 assert.equal(battleImpactCue(regular,timing).id,'hit');
 const guarded=tick(choose(ready(ENEMIES.mouse,()=>true),'guard'),240);
 assert.equal(battleImpactCue(guarded,timing).id,'guard');
 const shell=tick(choose(ready(ENEMIES.crab,()=>true),'guard'),240);
 assert.equal(battleImpactCue(shell,timing),null);
 assert.equal(dodgeEnvelope(0,755),0);assert.ok(dodgeEnvelope(755,755)>.8);assert.equal(dodgeEnvelope(1300,755),0);
});
test('existing authored 3D dodge is included and mapped to the dodge clip',async()=>{
 const {fieldBattleClips,motionForBattle}=await import('../../game/field-combat-plan.mjs');
 assert.ok(fieldBattleClips.includes('dodge'));assert.equal(motionForBattle('dodge',true),'dodge');
});
test('four approved effects preload and play only their selected sample',async()=>{
 const {createMusic}=await import('../../game/bgm.mjs');
 const previous={document:globalThis.document,AudioContext:globalThis.AudioContext,localStorage:globalThis.localStorage,fetch:globalThis.fetch};
 const names=[];
 class Audio{
  constructor(){this.currentTime=10;this.state='running';this.destination={};}
  decodeAudioData(key){return Promise.resolve({key,duration:.5});}
  resume(){return Promise.resolve();}
  createGain(){return {gain:{value:0,setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},connect(){return this;},disconnect(){}}}
  createBufferSource(){return {connect(){return this;},disconnect(){},start(){names.push(this.buffer.key)},stop(){}}}
 }
 try{
  globalThis.document=new EventTarget();document.hidden=false;
  globalThis.AudioContext=Audio;globalThis.localStorage={getItem:()=>null,setItem(){}};
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>String(url).split('/').at(-1).split('?')[0]});
  const button=new EventTarget();button.setAttribute=()=>{};button.contains=()=>false;
  const m=createMusic([button],()=>0);
  document.dispatchEvent(new Event('click'));await new Promise(r=>setImmediate(r));
  const n=names.length;
  for(const id of ['hit','dodge','critical','guard'])m.playBattleSE(id);
  assert.deepEqual(names.slice(n),['battle-hit.mp3','battle-dodge.mp3','battle-critical.mp3','battle-guard.mp3']);
  document.hidden=true;m.playBattleSE('hit');assert.equal(names.length,n+4);
 }finally{for(const [k,v] of Object.entries(previous)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});
test('approved four Sound assets remain byte-identical and the miss line has accurate ruby',async()=>{
 const {readFileSync}=await import('node:fs');
 const {createHash}=await import('node:crypto');
 const {rubySegments}=await import('../../game/furigana.mjs');
 const expected={
  'battle-hit.mp3':'eb3ca7219abd90bc94dbeb7cb77653d98e31ae94d4e829fc9f664033b450757d',
  'battle-dodge.mp3':'075eb600a38f1f232632109bb20a8b748c1326b1c2f634fb3e94a9a9da4997ba',
  'battle-critical.mp3':'c4965aca397b71c78e56e7c9f245b88c4e3343ba12a16d0a9855b168f83381df',
  'battle-guard.mp3':'f41506b8c02639efcdd04326d64c91684e763ea7f48c2c0bda083806dc29fb4e'
 };
 for(const [name,sha] of Object.entries(expected)){
  const data=readFileSync(new URL('../../game/assets/se/'+name,import.meta.url));
  assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);
 }
 assert.ok(rubySegments('緋月は攻撃をかわした。').some(([word,reading])=>word==='攻撃'&&reading==='こうげき'));
});
test('campaign clock bounds a stalled render so contact and result cannot disappear together',async()=>{
 const {createBattleClock}=await import('../../prototypes/combat-lab/dist/battle-clock.mjs');
 const {battleImpactCue}=await import('../../game/battle-impact.mjs');
 const clock=createBattleClock(()=>1,180);
 clock(0,'attack');
 assert.equal(clock(1800,'attack'),180);
 assert.equal(clock(3600,'attack'),360);
 const a=choose(ready(ENEMIES.mouse,()=>true),'attack');
 const acted=tick(a,timing.attack.impact);
 assert.equal(battleImpactCue(acted,timing),null,'no delayed cue after a rendered impact');
});
