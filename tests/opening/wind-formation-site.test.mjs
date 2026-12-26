import test from 'node:test';
import assert from 'node:assert/strict';
import {windEncounterSite,windEncounterSafe} from '../../game/wind-field.mjs';
import {windFloor,windWalkable} from '../../game/wind-field-model.mjs';
import {WIND_BELL_SITE} from '../../game/wind-enemies.mjs';
import {encounterRadius,clearEncounterFootprint} from '../../game/encounter-habitats.mjs';
const base={height:(x,z)=>windFloor({x,z}),random:()=>0};
test('the wind bell appears only at the authored point while moving toward the sea',()=>{
 assert.equal(windEncounterSite(WIND_BELL_SITE.at,WIND_BELL_SITE.forward,{...base,onlyRare:true})?.enemy,'bell');
 assert.equal(windEncounterSite(WIND_BELL_SITE.at,[1,0],{...base,onlyRare:true}),null);
 assert.equal(windEncounterSite(WIND_BELL_SITE.at,[0,0],{...base,onlyRare:true}),null);
 assert.equal(windEncounterSite({x:WIND_BELL_SITE.at.x+1,z:WIND_BELL_SITE.at.z},WIND_BELL_SITE.forward,{...base,onlyRare:true}),null);
 assert.equal(windEncounterSite(WIND_BELL_SITE.at,WIND_BELL_SITE.forward,{...base,onlyRare:true,handled:['rare-wind-bell']}),null);
});
test('joined wind encounter uses two separately valid footprints, while solo keeps a single enemy',()=>{
 let pair=null;
 for(let x=188;x<199&&!pair;x+=1)for(let z=139;z<151&&!pair;z+=1){
  const at={x,z},h=[.707,.707],s=windEncounterSite(at,h,{...base,joined:false}),p=windEncounterSite(at,h,{...base,joined:true});
  if(!s||!p?.enemies||p.enemies.length!==2)continue;
  assert(!s.enemies||s.enemies.length===1);
  const [a,b]=p.enemies;
  for(const q of [a,b])assert(clearEncounterFootprint(q,{height:base.height,walkable:windWalkable,radius:encounterRadius(q.enemy),safe:windEncounterSafe}));
  assert(Math.hypot(a.x-b.x,a.z-b.z)>=encounterRadius(a.enemy)+encounterRadius(b.enemy)+.1);
  pair=p;
 }
 assert(pair,'reachable ordinary field pair was never generated');
});
