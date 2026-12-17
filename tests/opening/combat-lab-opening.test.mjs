import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dispatch} from '../../prototypes/combat-lab/dist/state.mjs';
import {slashHitAt,slashLength} from '../../prototypes/combat-lab/dist/slash-timing.mjs';
import {castAt,length} from '../../prototypes/combat-lab/dist/new-motions.mjs';
import {OPENING_HERO,ENEMIES} from '../../game/opening-encounters.mjs';
import {archiveTiming} from "../../game/field-combat-plan.mjs";
const tick=(s,t)=>dispatch(s,{type:'tick'},t);
const cmd=(s,value,t)=>dispatch(s,{type:'action',value},t);
const begin=(id,hp=42,mp=15)=>dispatch(start(),{type:'encounter',atPosition:true,
 setup:{hero:OPENING_HERO,enemy:ENEMIES[id],vitals:{hp,mp}}},0);

test('the opener uses the existing reducer and authored slash hit event, with only Hizuki in party',()=>{
 let s=begin('frog');assert.equal(s.mode,'enter');assert.equal(s.white,0);assert.equal(s.enemy,10);
 s=tick(s,720);assert.equal(s.picker,'hizuki');
 s=cmd(s,'attack',800);assert.equal(s.mode,'attack');assert.equal(s.enemy,10);
 s=tick(s,800+slashHitAt-1);assert.equal(s.enemy,10);
 s=tick(s,800+slashHitAt);assert.equal(s.enemy,4);
 s=tick(s,800+slashLength);assert.equal(s.mode,'enemy');
 s=tick(s,s.phaseAt+800);assert.equal(s.hizuki,39);assert.equal(s.picker,'hizuki');
 s=cmd(s,'attack',5000);s=tick(s,5000+slashLength);assert.equal(s.mode,'win');
 assert.equal(s.hizuki,39);assert.equal(s.enemy,0);
 s=dispatch(s,{type:'leave'},8400);s=tick(s,9020);
 assert.equal(s.mode,'field');assert.deepEqual(s.fieldResult,{outcome:'win',hp:39,mp:15});
});
test('Ts​​umugi heals only on its original cast cue and keeps MP through retreat',()=>{
 let s=tick(begin('crab',28,15),720);
 s=cmd(s,'heroCast',900);assert.equal(s.hizuki,28);
 s=tick(s,900+castAt+280);assert.equal(s.hizuki,41);assert.equal(s.mp,10);assert.equal(s.enemy,ENEMIES.crab.hp);
 s=tick(s,900+length);assert.equal(s.mode,'enemy');
 s=tick(s,s.phaseAt+740);assert.equal(s.hizuki,41);
 s=dispatch(s,{type:'flee'},4000);s=tick(s,4620);
 assert.deepEqual(s.fieldResult,{outcome:'flee',hp:41,mp:10});
});
test('original boss encounter defaults are unchanged',()=>{
 const s=dispatch(start(),{type:'encounter',bossIntroDone:true,atPosition:true},0);
 assert.equal(s.boss,true);assert.equal(s.hizuki,100);assert.equal(s.white,100);assert.equal(s.enemy,100);
 assert.equal(cmd(s,'attack',1).picker,'white');
});

test('spell and item menus route to the original reducer and the dumpling count survives battle exit',async()=>{
 const {commandChoice,openingVitals}=await import('../../game/field-commands.mjs');
 let s=dispatch(start(),{type:'encounter',setup:{hero:OPENING_HERO,enemy:ENEMIES.frog,vitals:{...openingVitals(OPENING_HERO),hp:13},timing:archiveTiming}},0);
 s=dispatch(s,{type:'tick'},1480);
 assert.deepEqual(commandChoice('root','items',s),{menu:'items'});
 assert.equal(commandChoice('root','dumpling',s),null);
 assert.deepEqual(commandChoice('items','back',s),{menu:'root'});
 s=dispatch(s,commandChoice('items','dumpling',s).event,1500);
 assert.equal(s.mode,'useItem');
 assert.equal(dispatch(s,{type:'tick'},1904).items,2);
 s=dispatch(s,{type:'tick'},1905);
 assert.equal(s.items,1);assert.equal(s.hizuki,38);
 s=dispatch(s,{type:'tick'},2260);
 s=dispatch(s,{type:'tick'},3460);
 s=dispatch(s,commandChoice('root','flee',s).event,3470);
 s=dispatch(s,{type:'tick'},3470+archiveTiming.leave.length);
 assert.equal(s.fieldResult.items,1);
});
