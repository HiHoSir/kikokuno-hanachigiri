import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dispatch,start} from '../../game/runtime/combat-lab/state.mjs';
import {jumpBattleTiming} from '../../game/field-jump-attack.mjs';
const castAt=jumpBattleTiming.heroCast.impact;
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';

const tick=(s,t)=>dispatch(s,{type:'tick'},t);
const use=(hero,hp,mp,action,t)=>tick(dispatch(tick(dispatch(start(),{type:'encounter',setup:{
 hero,enemy:ENEMIES.frog,vitals:{hp,mp,items:2},timing:jumpBattleTiming}},0),1480),{type:'action',value:action},2000),2000+t);
test('Hizuki has initial spell power 10; Tsumugi restores 13 for the same 5 技',()=>{
 assert.equal(OPENING_HERO.spellPower,10);
 const s=use(OPENING_HERO,10,15,'heroCast',castAt);
 assert.equal(s.hizuki,23);assert.equal(s.mp,10);
});
test('spell power changes healing without changing cost, item healing, or the HP cap',()=>{
 const low={...OPENING_HERO,spellPower:4},high={...OPENING_HERO,spellPower:18};
 assert.equal(use(low,10,15,'heroCast',castAt).hizuki,20);
 const s=use(high,10,15,'heroCast',castAt);
 assert.equal(s.hizuki,27);assert.equal(s.mp,10);
 assert.equal(use(high,40,15,'heroCast',castAt).hizuki,42);
 assert.equal(use({...high,hp:100},10,15,'itemH',405).hizuki,60);
 assert.equal(use({...low,hp:100},10,15,'itemH',405).hizuki,60);
 assert.equal(use(high,10,4,'heroCast',castAt).mp,4);
});
