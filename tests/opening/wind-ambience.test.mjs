import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AMBIENCE_SOURCES,recordedAmbienceMix} from '../../game/ambience.mjs';
import {WIND_BRIDGE,WIND_START,WIND_VILLAGE,toContinuousWorld,toWindAtlas} from '../../game/wind-field-model.mjs';
const mid={x:(WIND_BRIDGE.a.x+WIND_BRIDGE.b.x)/2,z:(WIND_BRIDGE.a.z+WIND_BRIDGE.b.z)/2};
const mix=p=>recordedAmbienceMix('windfield',p,.245);
const road={x:184,z:146},village={x:186,z:118.1},cape={x:181,z:155};
test('exposed bridge and wooded ridge have distinct audible layers',()=>{
 assert.equal(AMBIENCE_SOURCES.ridgeWind,'ridge-wind');
 assert.equal(AMBIENCE_SOURCES.bridgeWind,'bridge-wind');
 assert.ok(mix(road).ridgeWind.gain>.4);
 assert.ok(mix(cape).ridgeWind.gain>.4);
 assert.ok(mix(village).ridgeWind.gain<mix(road).ridgeWind.gain);
 assert.ok(mix(mid).bridgeWind.gain>.5);
 assert.equal(mix(mid).ridgeWind.gain,0);
 assert.ok(mix(mid).surf.gain>0);
 assert.ok(mix(WIND_START).ridgeWind.gain<mix(road).ridgeWind.gain);
 assert.ok(mix(WIND_VILLAGE).ridgeWind.gain<mix(road).ridgeWind.gain);
});
test('bridge approach blends gradually, never exceeds three-layer gain budget',()=>{
 const samples=Array.from({length:81},(_,i)=>({x:WIND_BRIDGE.a.x-5+i*.1,z:WIND_BRIDGE.a.z+8-i*.16}));
 let old=null;
 for(const p of samples){
  const q=mix(p),g=Object.values(q).map(x=>x.gain);
  assert.ok(g.filter(k=>k>0).length<=3);
  assert.ok(g.reduce((a,b)=>a+b,0)<=1.300001);
  if(old)assert.ok(Math.abs(q.bridgeWind.gain-old.bridgeWind.gain)<.15);
  old=q;
 }
 assert.deepEqual(mix(toWindAtlas(toContinuousWorld(mid))),mix(mid));
});
test('wind overlays do not affect existing unrelated maps',()=>{
 for(const zone of ['valley','field','world','lake','earth','earthland','clay','tenyo','island']){
  const q=recordedAmbienceMix(zone,{x:2,z:-2},0);
  assert.equal(q.ridgeWind.gain,0);
  assert.equal(q.bridgeWind.gain,0);
 }
});
