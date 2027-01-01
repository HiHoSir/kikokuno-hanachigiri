import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {MOON_SHELLS,MOON_SHELL_GOAL,shellDiscoverable,moonShellCount} from '../../game/moon-shells.mjs';
import {fieldLootTarget,claimLoot} from '../../game/exploration-loot.mjs';
import {mountMoonShellGlints} from '../../game/moon-shell-glint.mjs';
import {buildNorthEastField} from '../../game/northeast-field-scene.mjs';
import {fieldTerrain,stepField,SHORE_LEVEL} from '../../game/northeast-field.mjs';
import {buildHanagasumino} from '../../game/hanagasumino-return-scene.mjs';
import {islandSample,stepIsland,ISLAND_SEA} from '../../game/hanagasumino-return.mjs';
import {buildOverland} from '../../game/overland-scene.mjs';
import {buildConnectedWind} from '../../game/wind-field-scene.mjs';
import {geography,SEA} from '../../game/overland.mjs';
import {walkContinuous,toWindAtlas,windTerrain} from '../../game/wind-field-model.mjs';
import {marineSector} from '../../game/marine-coast.mjs';
const base=Object.keys(MOON_SHELLS).filter(id=>!MOON_SHELLS[id].afterDiscovery),retro=Object.entries(MOON_SHELLS).filter(([,p])=>p.afterDiscovery);
const routes=JSON.parse(fs.readFileSync(new URL('../fixtures/moon-shell-return-routes.json',import.meta.url),'utf8'));
test('recognizing the first shell reveals only the new returning-coast collectibles, each once',()=>{
 assert.equal(MOON_SHELL_GOAL,88);assert.equal(base.length,3);assert.equal(retro.length,13);
 for(const [id,p] of retro){
  assert.equal(shellDiscoverable(id,[]),false);assert.notEqual(fieldLootTarget(p.zone,p,[1,0],[])?.id,id);
  assert.equal(claimLoot(id,[],{},{},0).status,'invalid');
  assert.equal(shellDiscoverable(id,[base[0]]),true);
  assert.equal(fieldLootTarget(p.zone,p,[1,0],[base[0]])?.id,id);
  const r=claimLoot(id,[base[0]],{},{},0);assert.equal(r.status,'opened');assert.equal(moonShellCount(r.handled),2);
  assert.equal(claimLoot(id,r.handled,{},{},0).status,'taken');
  const glints=mountMoonShellGlints(new T.Scene(),p.zone,()=>0),sprite=glints.root.getObjectByName(id);
  glints.update(1,p,[]);assert.equal(sprite.visible,false);
  glints.update(1,p,[base[0]]);assert.equal(sprite.visible,true);
  glints.update(1,p,r.handled);assert.equal(sprite.visible,false);
 }
});
test('all ten new shells lie on real dry coastal ground and have unobstructed round trips in both renderers',()=>{
 const walk=(p,q,step,obs)=>{const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d<1e-8)return;const n=step(p,dx/d,dz/d,d,obs);assert.ok(n>=d-.006,JSON.stringify({p,q,n,d}));assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.007);};
 const errors=[];for(const soft of [true,false]){
  const field=buildNorthEastField(new T.Scene(),soft,true),island=buildHanagasumino(new T.Scene(),soft,true);
  const sc=new T.Scene(),world=buildConnectedWind(sc,soft,null,buildOverland(sc,soft,true,true,false,true));world.setResolved(true);
  for(const [id,p] of retro){
   if(['moon-shell-inner-islet','moon-shell-forest-tide-cove','moon-shell-hermit-cove'].includes(id))continue; // Independent boat route in inner-detours / fuujin-hermit-coast tests.
   const route=routes[id];assert.ok(route, id);assert.equal(route.at(-1).x,p.x);assert.equal(route.at(-1).z,p.z);
   let obs,step;
   if(p.zone==='field'){const t=fieldTerrain(p.x,p.z);assert.equal(t.type,'shore');assert.ok(t.y>SHORE_LEVEL+.25);obs=field.obstacles;step=stepField;}
   else if(p.zone==='island'){const t=islandSample(p.x,p.z);assert.ok(t.sand>.48&&t.land>.8&&t.y>ISLAND_SEA+.2);obs=island.obstacles;step=stepIsland;}
   else{const a=toWindAtlas(p),t=p.x<65?geography(p.x,p.z,false,true):windTerrain(a.x,a.z);assert.equal(marineSector(a.x,a.z).type,'sand');assert.ok(t.y>SEA+.28);obs=world.obstacles;step=(...args)=>walkContinuous(...args,true,true,true);}
   const start={...route[0]};try{for(const q of route.slice(1))walk(start,q,step,obs);for(const q of route.slice(0,-1).reverse())walk(start,q,step,obs);}catch(e){errors.push(id+' soft='+soft+': '+e.message);}
  }
 }
 assert.deepEqual(errors,[]);
});
