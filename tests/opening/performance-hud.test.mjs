import test from 'node:test';
import assert from 'node:assert/strict';
import {createPerformanceHUD} from '../../game/performance-hud.mjs';

function makeDOM(){
 let writes=0,appends=0,removals=0,created=0;const listeners=new Map();
 const doc={visibilityState:'visible',createElement(){
  created++;
  return {style:{},hidden:false,className:'',attrs:{},children:[],appendChild(n){this.children.push(n);},setAttribute(k,v){this.attrs[k]=v;},set textContent(v){this.text=v;writes++;},get textContent(){return this.text;},remove(){removals++;}};
 },addEventListener(k,v){listeners.set(k,v);},removeEventListener(k,v){if(listeners.get(k)===v)listeners.delete(k);}};
 const container={ownerDocument:doc,appendChild(node){this.node=node;appends++;}};
 return {doc,container,listeners,stats:()=>({writes,appends,removals,created})};
}
const info={memory:{geometries:21,textures:8},render:{calls:31,triangles:1800}};

test('non-opt-in mode creates no DOM, reads no JS heap or renderer counters, and sampling does nothing',()=>{
 const {container,stats}=makeDOM();
 const renderer={get info(){throw Error('not accessed');}};
 const performance={get memory(){throw Error('not accessed');},now(){throw Error('not accessed');}};
 const hud=createPerformanceHUD({container,renderer,performance});
 hud.sample(0);hud.sample(1500);hud.setVisible(true);
 assert.equal(hud.snapshot(),null);hud.dispose();assert.deepEqual(stats(),{writes:0,appends:0,removals:0,created:0});
});

test('RAF frequency and actual draw cadence remain separate; counters and DOM update only once per sample window',()=>{
 const {container,stats}=makeDOM();const hud=createPerformanceHUD({container,renderer:{info},performance:{},enabled:true});
 assert.equal(container.node.style.pointerEvents,'none');
 assert.equal(container.node.attrs['aria-hidden'],'true');
 const initial=stats().writes;
 // Five callbacks each 200ms but three actual draws: one at baseline and two subsequent.
 hud.sample(0);for(let t=200;t<=1000;t+=200)hud.sample(t,{drawn:t===400||t===1000});
 const s=hud.snapshot();
 assert.equal(s.windowMs,1000);assert.equal(s.raf.frames,5);assert.equal(s.raf.fps,5);
 assert.equal(s.draw.frames,2);assert.equal(s.draw.fps,2);assert.equal(s.draw.avgMs,500);assert.equal(s.draw.p90Ms,600);
 assert.equal(s.raf.avgMs,200);assert.equal(s.raf.p90Ms,200);
 assert.deepEqual(s.renderer,{geometries:21,textures:8,calls:31,triangles:1800,wholeFrame:false});
 assert.equal(stats().writes,initial+1);
 assert.match(container.node.textContent,/JSヒープ.*取得不可/);
 hud.sample(1200,{drawn:false});assert.equal(stats().writes,initial+1);
 for(let t=1400;t<=2000;t+=200)hud.sample(t,{drawn:false});
 assert.equal(hud.snapshot().draw.fps,0);assert.equal(hud.snapshot().draw.avgMs,null);
 assert.equal(hud.snapshot().renderer.calls,null,'no fresh render counters');
});

test('heap usage is actual JS heap/heap limit when exposed, not a device RAM estimate',()=>{
 const {container}=makeDOM();
 const performance={memory:{usedJSHeapSize:2**25,jsHeapSizeLimit:2**29},now:()=>1000};
 const hud=createPerformanceHUD({container,renderer:{info},performance,enabled:true});
 hud.sample(0);hud.sample(undefined);
 assert.deepEqual(hud.snapshot().heap,{usedBytes:2**25,limitBytes:2**29,percent:6.25});
 assert.match(container.node.textContent,/JSヒープ 32.0\/512.0 MiB \(6.3%\)/);
 const noHeap=createPerformanceHUD({container,renderer:{info},performance:{get memory(){throw new Error('unsupported');}},enabled:true});
 noHeap.sample(0);noHeap.sample(1000);assert.equal(noHeap.snapshot().heap,null);
 assert.doesNotMatch(container.node.textContent,/%/);
});

test('shadow bytes are estimates from explicit known dimensions/formats only, with unknown allocations distinguished',()=>{
 const {container}=makeDOM(),hud=createPerformanceHUD({container,renderer:{info},performance:{},enabled:true});
 hud.sample(0);
 hud.sample(1000,{actorShadowActive:true,shadowTargets:[{kind:'static',width:1024,height:1024,bytesPerPixel:4},{kind:'actor',width:256,height:256}]});
 assert.deepEqual(hud.snapshot().shadow,{actorShadowActive:true,count:2,estimatedBytes:4194304,unknownCount:1});
 assert.match(container.node.textContent,/人物影 ON/);assert.match(container.node.textContent,/影RT推定 4.0 MiB \+不明1/);
 hud.sample(2000,{actorShadowActive:false,shadowTargets:[]});
 assert.deepEqual(hud.snapshot().shadow,{actorShadowActive:false,count:0,estimatedBytes:0,unknownCount:0});
 assert.match(container.node.textContent,/人物影 OFF/);
 const withoutTargets=createPerformanceHUD({container,renderer:{info},performance:{},enabled:true});
 withoutTargets.sample(0);withoutTargets.sample(1000);
 assert.equal(withoutTargets.snapshot().shadow.estimatedBytes,null);
});

test('hiding pauses HUD and sampling; showing again resets stale intervals, disposal cleans listeners and node',()=>{
 const {container,doc,listeners,stats}=makeDOM(),hud=createPerformanceHUD({container,renderer:{info},performance:{},enabled:true});
 hud.sample(0);hud.sample(16);hud.setVisible(false);assert.equal(container.node.hidden,true);
 hud.sample(30000);assert.equal(hud.snapshot(),null);
 hud.setVisible(true);hud.sample(30016);hud.sample(31016);assert.equal(hud.snapshot().windowMs,1000);
 doc.visibilityState='hidden';listeners.get('visibilitychange')();assert.equal(container.node.hidden,true);
 doc.visibilityState='visible';listeners.get('visibilitychange')();assert.equal(container.node.hidden,false);
 hud.sample(60000);hud.sample(61000);assert.equal(hud.snapshot().raf.avgMs,1000);
 hud.dispose();hud.dispose();assert.equal(stats().removals,1);assert.equal(listeners.size,0);
});

test('when renderer counters aggregate a whole drawn frame they survive a later skipped RAF reset',()=>{
 const {container}=makeDOM();
 const counters={autoReset:false,memory:{geometries:13,textures:7},render:{calls:16,triangles:640}};
 const hud=createPerformanceHUD({container,renderer:{info:counters},performance:{},enabled:true});
 hud.sample(0);
 counters.render.calls=77;counters.render.triangles=1808;
 hud.sample(300);
 counters.render.calls=counters.render.triangles=0;
 hud.sample(1000,{drawn:false});
 const s=hud.snapshot();
 assert.equal(s.renderer.calls,77);
 assert.equal(s.renderer.triangles,1808);assert.equal(s.renderer.wholeFrame,true);
 assert.match(container.node.textContent,/1描画計 DC 77/);
});

test('opt-in comparison button toggles only trial state and resets the sample window',()=>{
 const {container}=makeDOM();let enabled=true;
 const hud=createPerformanceHUD({container,renderer:{info},performance:{},enabled:true,comparison:{enabled:()=>enabled,toggle:()=>{enabled=!enabled;}}});
 const panel=container.node,readout=panel.children[0],button=panel.children[1];
 assert.equal(panel.attrs['data-no-furigana'],'');
 assert.equal(readout.attrs['aria-hidden'],'true');assert.equal(button.style.pointerEvents,'auto');
 assert.match(button.textContent,/OFF/);
 hud.sample(0);hud.sample(1000,{actorShadowActive:true});assert.equal(hud.snapshot().shadow.actorShadowActive,true);
 button.onclick({stopPropagation(){}});assert.equal(enabled,false);assert.equal(hud.snapshot(),null);assert.match(button.textContent,/ON/);
 hud.sample(2000);hud.sample(3000,{actorShadowActive:false});assert.equal(hud.snapshot().shadow.actorShadowActive,false);
});
