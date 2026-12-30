import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {mountWindAirEffects,windAirPath,windAirPointEligible,windAirPose} from '../../game/wind-air-effects.mjs';
import {COASTAL_WIND_DIR} from '../../game/coastal-wind.mjs';
import {WIND_ROADS,WIND_STOPS,WIND_BRIDGE,windTerrain,windFloor,windPierAt,toContinuousWorld,WEST_REGION_OFFSET,windTreeSite,WIND_TREE_SPACING} from '../../game/wind-field-model.mjs';

test('dust eligibility uses actual dry road not water, bridge, untrampled hillside or structures',()=>{
 for(const p of [{x:164,z:165},{x:184.8,z:137.8},{x:221.5,z:60.65}])
  assert.ok(windAirPointEligible('dust',p),JSON.stringify(p));
 for(const p of [{x:211.1,z:59},{x:198,z:66},{x:177,z:151},{...WIND_BRIDGE.a},{...WIND_STOPS[1].solids[0]},{x:183,z:132},{x:26,z:26}])
  assert.equal(windAirPointEligible('dust',p),false,JSON.stringify(p));
});
test('actual validated paths are terrain-following, downwind, and stop at invalid surfaces',()=>{
 let dust=0,leaf=0;
 for(const r of WIND_ROADS)for(const q of r){
  const path=windAirPath('dust',q,1);
  if(path){dust++;for(const pos of path.points){
    assert.ok(windAirPointEligible('dust',pos));
    assert.ok(Math.abs(pos.y-windFloor(pos))<.0001);
    assert.ok(pos.shore>1);
   }
   const a=windAirPose(path,.18),b=windAirPose(path,.62);
   assert.ok((b.x-a.x)*COASTAL_WIND_DIR[0]+(b.z-a.z)*COASTAL_WIND_DIR[1]>0);
  }
 }
 for(let i=45;i<66;i++)for(let j=22;j<52;j++){
  const t=windTreeSite(i,j);if(!t)continue;
  const p={x:t.x+COASTAL_WIND_DIR[0]*.70,z:t.z+COASTAL_WIND_DIR[1]*.70};
  const path=windAirPath('leaf',p,i+j*.1);if(!path)continue;
  leaf++;for(const q of path.points)assert.ok(windAirPointEligible('leaf',q));
 }
 assert.ok(dust>=4);assert.ok(leaf>0);
});
test('legacy and same-scene offset render the same bounded effects, follow shared clock and reduced motion',()=>{
 for(const soft of [true,false]){
  const a=new T.Scene(),b=new T.Scene(),wind={time:{value:0}};
  const fx=mountWindAirEffects(a,soft,{wind}),other=mountWindAirEffects(b,soft,{ox:-WEST_REGION_OFFSET.x,oz:-WEST_REGION_OFFSET.z,wind});
  const p={x:185.5,z:140},q=toContinuousWorld(p);
  let sawDust=0,sawLeaf=0;
  for(let i=1;i<=16;i++){
   const t=i*.63;wind.time.value=t;
   fx.update(t,p);other.update(t,q);
   assert.deepEqual(fx.counts(),other.counts());const {dust,leaves}=fx.counts();sawDust+=dust;sawLeaf+=leaves;
   assert.ok(dust<=(soft?7:14)&&leaves<=(soft?9:16));
  }
  assert.ok(sawDust>0,'dry road dust should appear');assert.ok(sawLeaf>0,'vegetation near roadside should shed occasional leaf');
  for(const group of [a,b]){
   const root=group.getObjectByName('wind-air-effects');
   assert.equal(root.children.length,2);
   root.traverse(o=>{if(!o.isMesh)return;
    assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));
    assert.ok(o.geometry.attributes.color.array.every(Number.isFinite));
    assert.equal(o.castShadow,false);
    assert.ok(o.geometry.drawRange.count<=o.geometry.attributes.position.count);
   });
  }
  wind.time.value=0;fx.update(0,p);assert.deepEqual(fx.counts(),{dust:0,leaves:0});
  wind.time.value=12;fx.update(12,{x:30,z:20});assert.deepEqual(fx.counts(),{dust:0,leaves:0});
  fx.dispose();assert.equal(a.getObjectByName('wind-air-effects'),undefined);
 }
});
