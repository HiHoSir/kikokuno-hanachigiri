import test from 'node:test';
import assert from 'node:assert/strict';
import {partyCommandValue,partyCommandVisible,partyCommandChoice} from '../../game/party-field-commands.mjs';
import {start,dispatch} from '../../prototypes/combat-lab/dist/state.mjs';
const hero={hp:42,mp:15,atk:14,def:9,speed:13,spellPower:10,level:3},white={hp:36,mp:24,atk:9,def:7,speed:12,spellPower:16,level:1};
const setup={hero,white,vitals:{hp:20,mp:15,items:1},whiteVitals:{hp:15,mp:24},enemy:{hp:50,atk:12,def:5,speed:8,name:'敵',approach:'敵が現れた。'}};
const begin=()=>dispatch(dispatch(start(),{type:'encounter',setup},0),{type:'tick'},1000);
test('party buttons map same UI to active actor and keep unsupported spell hidden',()=>{
 let s=begin();assert.equal(partyCommandValue(s,'attack'),'attack');
 s=dispatch(s,{type:'action',value:'attack'},1100);assert.equal(s.picker,'white');
 assert.equal(partyCommandValue(s,'attack'),'paper');assert.equal(partyCommandValue(s,'heal'),'whiteHeal');assert.equal(partyCommandValue(s,'flowerBlade'),'spell');
 assert.equal(partyCommandVisible(s,'flowerStorm'),false);
});
test('healing two damaged targets opens target picker, then creates target-specific event',()=>{
 const s=begin(),q=partyCommandChoice(s,'spells','heal');
 assert.equal(q.menu,'targets');assert.deepEqual(q.targets,['hizuki','white']);
 const next=partyCommandChoice(s,'targets','targetShirotae',q.value);
 assert.deepEqual(next.event,{type:'action',value:'heroCast',target:'white'});
});
