import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dispatch,start} from '../../prototypes/combat-lab/dist/state.mjs';
import {OPENING_HERO,ENEMIES} from '../../game/opening-encounters.mjs';
import {jumpBattleTiming} from '../../game/field-jump-attack.mjs';

test('every opening enemy is described as having repented on victory',()=>{
 for(const enemy of Object.values(ENEMIES)){
  const setup={hero:OPENING_HERO,enemy,vitals:{hp:42,mp:15},timing:jumpBattleTiming};
  const entered=dispatch(start(),{type:'encounter',setup},0);
  const ready=dispatch(entered,{type:'tick'},jumpBattleTiming.enter.length);
  const attacking=dispatch(ready,{type:'action',value:'attack'},2000);
  const win=dispatch({...attacking,enemy:0,acted:true},{type:'tick'},2000+jumpBattleTiming.attack.length);
  assert.equal(win.mode,'win');
  assert.equal(win.log,enemy.name+'は改心した。');
  const fled=dispatch(ready,{type:'flee'},2000);
  if(enemy.boss)assert.equal(fled,ready,'a boss cannot be fled from');
  else{assert.equal(fled.exitResult,'flee');assert.doesNotMatch(fled.returnLog,/改心/);}
 }
});
test('the rank-up effect is a separate trial, and its victory text also returns to the same wording',()=>{
 const s={...start(),mode:'attack',enemy:0,phaseAt:0,acted:true,rankTrial:'hizuki'};
 const celebrate=dispatch(s,{type:'tick'},3000);
 assert.equal(celebrate.mode,'celebrate');
 assert.equal(celebrate.log,'土鈴の番人は改心した。');
 const rank=dispatch(celebrate,{type:'tick'},6000);
 assert.equal(rank.mode,'rankUp');assert.match(rank.log,/昇段/);
 const win=dispatch(rank,{type:'tick'},9000);
 assert.equal(win.mode,'win');assert.equal(win.log,'土鈴の番人は改心した。');
});
