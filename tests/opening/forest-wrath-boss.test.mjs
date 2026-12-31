import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ENEMIES} from '../../game/opening-encounters.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
import {forestConfrontation,FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG,advanceForestChapter} from '../../game/forest-dungeon-story.mjs';
import {hasEnemyModel,enemyModelSource,WIND_DISPLAY} from '../../game/enemy-models.mjs';
import {dispatch,start} from '../../game/runtime/combat-lab/state.mjs';
test('the forest confrontation points at an actual distinct wood boss with proper rewards and no escape',()=>{
 const event=forestConfrontation([...FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG]),e=ENEMIES[event.enemy];
 assert.ok(e&&e.boss&&e.corrupted);assert.equal(e.element,'wood');
 assert.ok(e.hp>ENEMIES.tengu.hp);assert.ok(e.actions.some(([a])=>a.kind==='charge'));
 assert.ok(battleReward(0,'forestWrath','win').gain>battleReward(0,'tengu','win').gain);
 assert.ok(travelProceeds(0,'forestWrath','win').gain>0);
 const hero={hp:100,mp:20,atk:30,def:20,level:14};
 let s=dispatch(start(),{type:'encounter',setup:{hero,vitals:{hp:100,mp:20,items:0},enemy:e}},0);
 s=dispatch(s,{type:'tick'},10000);assert.equal(s.mode,'ready');assert.equal(dispatch(s,{type:'flee'},10001),s);
 assert.equal(forestConfrontation(advanceForestChapter([...FOREST_DISCOVERY_IDS,FOREST_TESTIMONY_FLAG],'anger-victory')),null);
});
test('the approved boss is a separate mobile-sized six-part textured GLB with idle and attack clips',()=>{
 assert.ok(hasEnemyModel('forestWrath'));assert.equal(enemyModelSource('forestWrath'),'forestWrath');
 assert.equal(WIND_DISPLAY.forestWrath.height,3.35);
 const b=readFileSync(new URL('../../game/assets/opponents/forestWrath.glb',import.meta.url));
 assert.ok(b.length<2_600_000);const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
 assert.equal(j.images.length,1);assert.ok(j.meshes.length<=8);
 assert.deepEqual(new Set(j.animations.map(a=>a.name)),new Set(['idle','attack']));
 assert.ok(j.meshes.flatMap(m=>m.primitives).reduce((sum,p)=>sum+j.accessors[p.indices].count/3,0)<60000);
});

test('prepared play at 13–15 ranks is viable while repeated offence at 13 ranks with bridge gear is genuinely risky',async()=>{
 const {forestBalanceProbe}=await import('../../tools/forest-boss-balance.mjs');
 const sample=100,raw=forestBalanceProbe(13,'bridge',false,sample),prepared=forestBalanceProbe(13,'bridge',true,sample),premium=forestBalanceProbe(13,'forest',true,sample);
 assert.ok(raw.wins<=30,JSON.stringify(raw));assert.ok(prepared.wins>=60,JSON.stringify(prepared));assert.ok(premium.wins>=80,JSON.stringify(premium));assert.ok(prepared.guards>=1&&prepared.heals>=2);
 const trained=forestBalanceProbe(15,'bridge',true,sample);assert.ok(trained.wins>=85,JSON.stringify(trained));
});
