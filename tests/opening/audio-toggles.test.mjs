import test from 'node:test';
import assert from 'node:assert/strict';
import {createMusic} from '../../game/bgm.mjs';
import {ambience} from '../../game/ambience.mjs';

function fixture(t,{stored={},deferred=false}={}){
 const globals=Object.fromEntries(['document','AudioContext','fetch','localStorage'].map(k=>[k,globalThis[k]]));
 t.after(()=>{for(const [k,v] of Object.entries(globals)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}});
 const values=new Map(Object.entries(stored)),contexts=[],starts=[],stops=[];
 class Context{
  constructor(){this.state='suspended';this.currentTime=100;this.destination={};this.resumes=[];contexts.push(this);}
  resume(){return new Promise(resolve=>{this.resumes.push(()=>{this.state='running';this.onstatechange?.();resolve();});if(!deferred)this.resumes.at(-1)();});}
  suspend(){this.state='suspended';this.onstatechange?.();return Promise.resolve();}
  decodeAudioData(key){return Promise.resolve({key,duration:60});}
  createGain(){const gain={value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v;},setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;}};return {gain,connect(){return this;},disconnect(){}};}
  createBufferSource(){return {buffer:null,connect(){return this;},disconnect(){},start(){starts.push(this.buffer.key);},stop(){stops.push(this.buffer.key);}};}
 }
 globalThis.document=new EventTarget();document.hidden=false;
 globalThis.AudioContext=Context;
 globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 globalThis.fetch=async url=>({ok:true,arrayBuffer:async()=>String(url).split('/').at(-1).split('.')[0]});
 const buttons=Array.from({length:2},()=>{const b=new EventTarget();b.attributes={};b.setAttribute=(k,v)=>b.attributes[k]=v;b.contains=()=>false;return b;});
 const settle=()=>new Promise(resolve=>setImmediate(resolve));
 const click=b=>b.dispatchEvent(new Event('click'));
 return {values,contexts,starts,stops,buttons,settle,click};
}

test('BGM switches desired state even before the browser unlocks and synchronizes both buttons',async t=>{
 const f=fixture(t,{deferred:true});
 createMusic(f.buttons,()=>0);
 const states=()=>f.buttons.map(b=>[b.textContent,b.attributes['aria-pressed']]);
 assert.deepEqual(states(),[['BGM 入','true'],['BGM 入','true']]);
 f.click(f.buttons[0]);
 assert.deepEqual(states(),[['BGM 切','false'],['BGM 切','false']]);
 assert.equal(f.contexts.length,0,'turning off must not unlock the audio');
 f.click(f.buttons[1]);
 assert.deepEqual(states(),[['BGM 入','true'],['BGM 入','true']]);
 assert.equal(f.contexts[0].resumes.length,1,'resume called inside click');
 f.click(f.buttons[0]);
 f.contexts[0].resumes[0]();await f.settle();
 assert.deepEqual(states(),[['BGM 切','false'],['BGM 切','false']]);
 assert.deepEqual(f.starts,[],'late resume cannot restart disabled BGM');
 assert.equal(f.values.get('hanachigiri-bgm-enabled'),'off');
 f.click(f.buttons[1]);await f.settle();
 assert.equal(f.starts.at(-1),'menu');
 assert.deepEqual(states(),[['BGM 入','true'],['BGM 入','true']]);
});

test('stored BGM off is respected; interruption does not turn an enabled toggle into a retry button',async t=>{
 const f=fixture(t,{stored:{'hanachigiri-bgm-enabled':'off'}});
 createMusic(f.buttons,()=>0);
 document.dispatchEvent(new Event('click'));assert.equal(f.contexts.length,0);
 f.click(f.buttons[0]);await f.settle();
 assert.equal(f.starts.at(-1),'menu');
 f.contexts[0].state='interrupted';f.contexts[0].onstatechange?.();
 assert.equal(f.buttons[1].textContent,'BGM 入');
 f.click(f.buttons[1]);
 assert.equal(f.buttons[0].textContent,'BGM 切');
 assert.equal(f.values.get('hanachigiri-bgm-enabled'),'off');
});

test('ambience toggle remains responsive during a delayed resume and cannot start after being turned off',async t=>{
 const f=fixture(t,{deferred:true});
 const sound=ambience();
 assert.equal(sound.enabled,false);
 assert.equal(sound.toggle(),true);
 assert.equal(sound.enabled,true);
 assert.equal(f.contexts[0].resumes.length,1);
 assert.equal(sound.toggle(),false);
 f.contexts[0].resumes[0]();await f.settle();
 sound.update({x:0,z:10},0,false,0,'valley');await f.settle();
 assert.deepEqual(f.starts,[]);
 assert.equal(sound.toggle(),true);
 sound.update({x:0,z:10},0,false,0,'valley');await f.settle();
 assert.ok(f.starts.length>0);
 assert.equal(sound.toggle(),false);
 assert.equal(sound.enabled,false);
 assert.ok(f.stops.length>0);
});

test('ambience preference is restored from storage, resumed on a gesture, and remains on after interruption',async t=>{
 const f=fixture(t,{stored:{'hanachigiri-ambience-enabled':'on'}});
 const sound=ambience();
 assert.equal(sound.enabled,true);
 assert.equal(f.contexts.length,0);
 document.dispatchEvent(new Event('click'));await f.settle();
 sound.update({x:0,z:10},0,false,0,'valley');await f.settle();
 assert.ok(f.starts.length>0);
 const ctx=f.contexts[0],before=f.starts.length;
 ctx.state='interrupted';ctx.onstatechange?.();
 assert.equal(sound.enabled,true);
 document.dispatchEvent(new Event('click'));await f.settle();
 ctx.currentTime+=1;
 sound.update({x:0,z:10},0,false,0,'valley');await f.settle();
 assert.ok(f.starts.length>before,'ambient loops recover following interruption');
 assert.equal(sound.toggle(),false);
 assert.equal(f.values.get('hanachigiri-ambience-enabled'),'off');
});
