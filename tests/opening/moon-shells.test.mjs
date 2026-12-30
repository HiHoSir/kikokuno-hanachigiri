import test from 'node:test';
import assert from 'node:assert/strict';
import {LOOT,fieldLootTarget,claimLoot} from '../../game/exploration-loot.mjs';
import {SAVED_ENCOUNTER_IDS} from '../../game/opening-encounters.mjs';
import {loadSuspend,writeSuspend,loadRecord,writeRecord} from '../../game/suspend.mjs';
import {checkpoint} from '../../tools/party-qa-fixtures.mjs';

test('three collectible shells are save-safe, discoverable by investigation, and not normal treasure or menu markers',()=>{
 const entries=Object.entries(LOOT).filter(([,l])=>l.kind==='collectible');
 assert.ok(entries.length>=3);
 for(const [id,l] of entries){
  assert.ok(SAVED_ENCOUNTER_IDS.includes(id));
  assert.ok(!l.visible);
  const p={x:l.x,z:l.z},prerequisite=l.afterDiscovery?['moon-shell-west-cape']:[];
  assert.equal(fieldLootTarget(l.zone,p,[1,0],prerequisite)?.id,id);
  const vitals={},gear={},r=claimLoot(id,prerequisite,vitals,gear,10);
  assert.equal(r.status,'opened');
  assert.match(r.notice,/月白の貝殻/);
  assert.equal(r.vitals,vitals);assert.equal(r.equipment,gear);assert.equal(r.money,10);
  assert.equal(fieldLootTarget(l.zone,p,[1,0],r.handled)?.id===id,false);
  assert.equal(claimLoot(id,r.handled,vitals,gear,10).status,'taken');
 }
 const ids=entries.map(([id])=>id);
 const state=checkpoint('world',{x:7.25,z:15.25},2);state.handled.push(...ids);
 const bytes={},storage={getItem:k=>bytes[k]??null,setItem:(k,v)=>bytes[k]=v};
 assert.ok(writeSuspend(storage,state));assert.ok(writeRecord(storage,state));
 for(const saved of [loadSuspend(storage),loadRecord(storage)])for(const id of ids)assert.ok(saved.handled.includes(id));
 assert.equal(LOOT['wind-northwest-shell'].kind,'gear');assert.ok(!LOOT['wind-northwest-shell'].visible);
});

import * as T from '../../game/assets/three.mjs';
import {moonShellCount,moonShellReunionAvailable,MOON_SHELLS} from '../../game/moon-shells.mjs';
import {mountMoonShellGlints,shellGlintState} from '../../game/moon-shell-glint.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {geography,SEA} from '../../game/overland.mjs';
import {walkContinuous,toContinuousWorld,toWindAtlas,windTerrain} from '../../game/wind-field-model.mjs';
import {marineSector} from '../../game/marine-coast.mjs';
test('cumulative shell count is unique, reunion requires Shirotae and the first shell',()=>{
 const id=Object.keys(MOON_SHELLS)[0];
 assert.equal(moonShellCount([id,id,'wind-northwest-shell']),1);
 assert.equal(moonShellReunionAvailable([id],false),false);
 assert.equal(moonShellReunionAvailable([],true),false);
 assert.equal(moonShellReunionAvailable([id],true),true);
});
test('subtle glint pulses near the player, never far or collected, respects reduced motion and depth',()=>{
 assert.ok(shellGlintState(1,1)>shellGlintState(0,1));
 assert.ok(shellGlintState(1,1)<.8);assert.ok(shellGlintState(1,6)<shellGlintState(1,1));
 assert.equal(shellGlintState(1,7),0);assert.equal(shellGlintState(1,1,true),0);
 assert.equal(shellGlintState(1,1,false,true),shellGlintState(2,1,false,true));
 const scene=new T.Scene(),p=MOON_SHELLS['moon-shell-west-cape'],g=mountMoonShellGlints(scene,'world',()=>1);
 assert.equal(g.root.children.length,Object.values(MOON_SHELLS).filter(p=>p.zone==='world').length);g.update(1,p,[]);
 const sprite=g.root.children[0];assert.ok(sprite.visible);assert.ok(sprite.material.depthTest);assert.equal(sprite.material.depthWrite,false);
 assert.ok(sprite.scale.x<.5);assert.ok(sprite.position.y>1);
 g.setHandled(['moon-shell-west-cape']);assert.equal(sprite.visible,false);
 g.update(1,p,['moon-shell-west-cape']);assert.equal(sprite.visible,false);
 assert.equal(mountMoonShellGlints(scene,'lake',()=>0),null);
});
test('each shell lies on dry accessible sand; actual movement and obstacles allow the outward and return routes in both renderers',()=>{
 const walk=(p,q,step,obs)=>{const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<1e-8)return;assert.ok(step(p,dx/d,dz/d,d,obs)>=d-.005,JSON.stringify({p,q}));assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.006);};
 const coast=MOON_SHELLS['moon-shell-west-cape'],bank=MOON_SHELLS['moon-shell-west-bank'],north=MOON_SHELLS['moon-shell-northwest'];
 assert.ok(geography(coast.x,coast.z).s<2.5);assert.ok(geography(coast.x,coast.z).y>SEA+.28);assert.equal(marineSector(coast.x+85,coast.z+175).type,'sand');
 assert.ok(geography(bank.x,bank.z,false,true).s<1.8);assert.ok(geography(bank.x,bank.z,false,true).y>SEA+.28);
 const n=toWindAtlas(north),t=windTerrain(n.x,n.z);assert.equal(t.kind,'land');assert.equal(marineSector(n.x,n.z).type,'sand');assert.ok(t.y>SEA+.28);
 for(const soft of [true,false]){
  const sc=new T.Scene(),world=buildConnectedWind(sc,soft,null,buildOverland(sc,soft,true,true,false,true));world.setResolved(true);
  const worldStep=(...args)=>walkContinuous(...args,true,true,true),earlyStep=(...args)=>walkContinuous(...args,false,false,false);
  for(const [points,step,obs] of [
   [[{x:-12.5,z:3},{x:-11,z:3},coast],earlyStep,world.obstacles],
   [[{x:61.5,z:-10},{x:63,z:-10},bank],worldStep,world.obstacles],
   [[toContinuousWorld({x:184.9,z:139.5}),{x:99.5,z:-35.5},{x:84.5,z:-35.5},north],worldStep,world.obstacles],
  ]){
   const p={...points[0]};for(const q of points.slice(1))walk(p,q,step,obs);
   for(const q of points.slice(0,-1).reverse())walk(p,q,step,obs);
  }
 }
});
