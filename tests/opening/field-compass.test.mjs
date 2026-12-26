import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fieldCompassDegrees,createFieldCompass,showFieldCompass} from '../../game/field-compass.mjs';
import {lookOverland,OVERLAND_YAW} from '../../game/overland.mjs';
import {localExplorationPose,roadsideExplorationFrame} from '../../game/walking-camera.mjs';
import {initialYaw} from '../../game/view.mjs';
import {toContinuousWorld} from '../../game/wind-field-model.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const xyz=([x,y,z])=>({x,y,z});

test('compass is based on map north -Z, not device heading or HIZUKI direction',()=>{
 const eye={x:12,y:30,z:-7};
 near(fieldCompassDegrees(eye,{x:12,y:-3,z:-8}),0);
 near(fieldCompassDegrees(eye,{x:13,y:-3,z:-7}),-90);
 near(Math.abs(fieldCompassDegrees(eye,{x:12,y:-3,z:-6})),180);
 near(fieldCompassDegrees(eye,{x:11,y:-3,z:-7}),90);
 assert.equal(fieldCompassDegrees(eye,{x:12,y:-3,z:-7}),null);
});
test('compass tracks actual common wide, near-roadside and local poses at every display aspect',()=>{
 const deg=180/Math.PI;
 const tea=toContinuousWorld({x:192,z:138});
 const far={x:25,z:25};
 for(const aspect of [393/852,852/393,1]){
  const wide=lookOverland(far,2,aspect);
  const local=localExplorationPose(tea,()=>2,aspect);
  near(fieldCompassDegrees(xyz(wide.eye),xyz(wide.focus)),-OVERLAND_YAW*deg);
  near(fieldCompassDegrees(xyz(local.eye),xyz(local.focus)),-initialYaw*deg);
  // The intermediate rig must not snap or use an unrelated fixed angle.
  const nearRoad={x:tea.x-7.3,z:tea.z};
  const frame=roadsideExplorationFrame(nearRoad,()=>2,aspect,'world',false,2);
  assert.ok(frame.weight>0&&frame.weight<1);
  near(fieldCompassDegrees(xyz(frame.pose.eye),xyz(frame.pose.focus)),-frame.yaw*deg);
  // Rendered camera lag is reflected by measuring the actual interpolated ray.
  const eye=wide.eye.map((x,i)=>x+(local.eye[i]-x)*.5);
  const focus=wide.focus.map((x,i)=>x+(local.focus[i]-x)*.5);
  near(fieldCompassDegrees(xyz(eye),xyz(focus)),-Math.atan2(focus[0]-eye[0],eye[2]-focus[2])*deg);
 }
});
test('field compass is limited to active broad field exploration and updates only its dial',()=>{
 for(const zone of ['world','windfield'])assert.equal(showFieldCompass(zone,true),true);
 for(const zone of ['valley','field','lake','earth','clay','earthland','island','tenyo'])assert.equal(showFieldCompass(zone,true),false);
 assert.equal(showFieldCompass('world',false),false);
 let transform=null,updates=0;
 // SVGSVGElement does not implement HTMLElement.hidden; visibility must
 // change the actual attribute.
 const attrs=new Set(['hidden']);
 const node={hasAttribute:k=>attrs.has(k),toggleAttribute(k,state){if(state)attrs.add(k);else attrs.delete(k);},querySelector:()=>({setAttribute(key,value){assert.equal(key,'transform');transform=value;updates++;}})};
 const compass=createFieldCompass(node),eye={x:0,z:1},focus={x:0,z:0};
 compass('world',true,eye,focus);assert.equal(node.hasAttribute('hidden'),false);assert.equal(transform,'rotate(0.00 32 32)');assert.equal(updates,1);
 compass('world',true,eye,focus);assert.equal(updates,1);
 compass('world',true,eye,{x:1,z:1});assert.equal(transform,'rotate(-90.00 32 32)');
 compass('world',false);assert.equal(node.hasAttribute('hidden'),true);
 compass('lake',true,eye,focus);assert.equal(node.hasAttribute('hidden'),true);
});

test('compass cardinal labels are Japanese and remain correctly positioned',()=>{
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 const compass=html.match(/<svg id="field-compass"[\s\S]*?<\/svg>/)?.[0]??'';
 assert.match(compass,/<text x="32" y="11\.8"[^>]*>北<\/text>/);
 assert.match(compass,/<text x="52" y="32">東<\/text>/);
 assert.match(compass,/<text x="32" y="52">南<\/text>/);
 assert.match(compass,/<text x="12" y="32">西<\/text>/);
 assert.doesNotMatch(compass,/>[NESW]<\/text>/);
});
