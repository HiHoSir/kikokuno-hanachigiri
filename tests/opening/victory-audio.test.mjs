import test from 'node:test';
import assert from 'node:assert/strict';
import {createMusic,sceneMusic} from '../../game/bgm.mjs';
import {dispatch,start} from '../../prototypes/combat-lab/dist/state.mjs';

test('victory cuts the battle music and queues map music at the exact end without replay on close',async()=>{
 const original={document:globalThis.document,AudioContext:globalThis.AudioContext,fetch:globalThis.fetch,localStorage:globalThis.localStorage};
 const starts=[],stops=[];
 const durations={menu:80.65,field:80,battle:77.69,boss:66.66,cave:72,victory:4.5,promotion:2.7,'horagai-encounter':2.25,'critical-hit':.5};
 let ctx;
 class Audio {
  constructor(){ctx=this;this.currentTime=100;this.state='running';this.destination={};}
  decodeAudioData(key){return Promise.resolve({key,duration:durations[key]??1});}
  resume(){return Promise.resolve();}
  createGain(){return {gain:{value:0,cancelScheduledValues(){},setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;}},connect(){return this;},disconnect(){}};}
  createBufferSource(){return {buffer:null,loop:false,connect(){return this;},disconnect(){},start(at,offset=0){starts.push({source:this,key:this.buffer.key,at,offset,loop:this.loop,duration:this.buffer.duration});},stop(at){stops.push({source:this,key:this.buffer.key,at});}};}
 }
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 try{
  globalThis.document=new EventTarget();document.hidden=false;
  globalThis.AudioContext=Audio;
  globalThis.localStorage={getItem:()=>null,setItem(){}};
  globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>String(url).split('/').at(-1).split('.')[0]});
  const button=new EventTarget();button.setAttribute=()=>{};button.contains=()=>false;
  const music=createMusic([button],()=>0);
  music.select('field');document.dispatchEvent(new Event('click'));await settle();
  assert.equal(starts.at(-1).key,'field');
  ctx.currentTime=101;music.select('battle');await settle();
  const battle=starts.at(-1);assert.equal(battle.key,'battle');
  ctx.currentTime=103;music.select('victory','field');await settle();
  const jingle=starts.findLast(s=>s.key==='victory'),returning=starts.at(-1);
  assert.ok(jingle&&!jingle.loop);
  const cut=stops.findLast(s=>s.source===battle.source);
  assert.ok(cut.at<=jingle.at&&cut.at<=103.012,'battle must cease before cue');
  assert.equal(returning.key,'field','prequeue the map track');
  assert.ok(Math.abs(returning.at-(jingle.at+jingle.duration))<1e-6);
  assert.equal(returning.loop,true);
  const count=starts.length;
  music.select('victory','field');await settle();assert.equal(starts.length,count);
  // Closing the result screen early must not clip the cue or restart the map.
  ctx.currentTime=104;const leave=dispatch({...start(),mode:'win',phaseAt:0},{type:'leave'},2000);
  music.select(sceneMusic('off',leave.mode,'field',false,false,leave.exitResult),'field');await settle();
  assert.ok(!starts.slice(count).some(s=>s.key==='battle'),'no battle restart between result and map camera');
  music.select('field');await settle();
  assert.equal(starts.length,count);
  assert.ok(!stops.some(s=>s.source===jingle.source));
  ctx.currentTime=returning.at;jingle.source.onended();await settle();
  music.select('field');assert.equal(starts.length,count);
  // Winning while the screen remains open also returns to the map only once.
  ctx.currentTime+=5;music.select('boss');await settle();
  music.select('promotion','field');await settle();
  const rank=starts.findLast(s=>s.key==='promotion'),rankReturn=starts.at(-1);
  assert.equal(rankReturn.key,'field');assert.equal(rankReturn.at,rank.at+rank.duration);
  ctx.currentTime=rankReturn.at;rank.source.onended();await settle();
  const before=starts.length;music.select('promotion','field');
  const lateLeave=dispatch({...start(),mode:'win',boss:true},{type:'leave'},9000);
  music.select(sceneMusic('off',lateLeave.mode,'field',true,true,lateLeave.exitResult),'field');await settle();
  music.select('field');await settle();
  assert.equal(starts.length,before);
  // Muting cancels the scheduled source as well as the current cue.
  ctx.currentTime+=5;music.select('battle');await settle();music.select('victory','field');await settle();
  const mutedCue=starts.findLast(s=>s.key==='victory'),mutedReturn=starts.at(-1);
  button.dispatchEvent(new Event('click'));await settle();
  assert.ok(stops.some(s=>s.source===mutedCue.source));
  assert.ok(stops.some(s=>s.source===mutedReturn.source));
  const mutedCount=starts.length;mutedCue.source.onended();await settle();
  assert.equal(starts.length,mutedCount);
  music.select('field');button.dispatchEvent(new Event('click'));await settle();
  assert.equal(starts.at(-1).key,'field');
  // A different destination cancels any future map source instead of reviving the old map.
  ctx.currentTime+=5;music.select('boss');await settle();music.select('promotion','cave');await settle();
  const lateReturn=starts.at(-1);assert.equal(lateReturn.key,'cave');
  music.select('menu');await settle();
  assert.ok(stops.some(s=>s.source===lateReturn.source));
  assert.equal(starts.at(-1).key,'menu');
 } finally {for(const [k,v] of Object.entries(original)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});

test('the real leave phase retains the victory or promotion cue instead of selecting battle BGM',()=>{
 for(const [boss,promoted,zone] of [[false,false,'field'],[false,true,'field'],[true,false,'lake'],[true,true,'clay']]){
  const won={...start(),mode:'win',boss,phaseAt:0,enemy:0};
  const leaving=dispatch(won,{type:'leave'},2000);
  assert.equal(leaving.mode,'leave');
  assert.equal(leaving.exitResult,'win');
  const track=sceneMusic('off',leaving.mode,zone,boss,promoted,leaving.exitResult);
  assert.equal(track,promoted?'promotion':'victory','camera return must not route back to battle music');
 }
});
test('escape and defeat do not keep battle music on the way out',()=>{
 for(const [mode,result,boss] of [['ready','flee',false],['lose','lose',true]]){
  const state={...start(),mode,boss};
  const leaving=dispatch(state,{type:result==='flee'?'flee':'leave'},2000);
  assert.equal(leaving.mode,'leave');
  assert.equal(leaving.exitResult,result);
  assert.equal(sceneMusic('off',leaving.mode,'clay',boss,false,leaving.exitResult),'cave');
 }
});
