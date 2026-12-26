import test from 'node:test';
import assert from 'node:assert/strict';
import {partyStatusView,partyArtView,partyRecovery,partyRestView} from '../../game/party-exploration-menu.mjs';
import {equipmentEmpty,selectEquipment} from '../../game/equipment.mjs';
import {HERO_ARTS} from '../../game/combat-arts.mjs';
import {WHITE_ARTS} from '../../prototypes/combat-lab/dist/state.mjs';

const party=[
 {id:'hizuki',name:'緋月',heart:90,base:{hp:60,mp:21,atk:20,def:14,speed:18,spellPower:16,level:4,next:36},vitals:{hp:25,mp:12},arts:HERO_ARTS},
 {id:'shirotae',name:'白妙',heart:8,base:{hp:41,mp:27,atk:10,def:8,speed:13,spellPower:20,level:2,next:5},vitals:{hp:21,mp:24},arts:WHITE_ARTS},
 {id:'ainagi',name:'藍凪',heart:16,base:{hp:47,mp:18,atk:17,def:11,speed:20,spellPower:12,level:3,next:30},vitals:{hp:47,mp:18},arts:{}}
];
test('strength selects any joined member and uses their own equipped stats and growth',()=>{
 const p=partyStatusView(party,undefined,'shirotae');
 assert.equal(p.member.id,'shirotae');
 assert.deepEqual(p.values,{level:'2',hp:'21 / 41',mp:'24 / 27',atk:'10',def:'8',speed:'13',spellPower:'20',heart:'8',next:'5'});
 assert.equal(partyStatusView(party,undefined,'ainagi').values.heart,'16');
 const e=equipmentEmpty();e.bag.windPinwheel=1;const equipped=selectEquipment(e,'weapon','windPinwheel','shirotae');
 assert.equal(partyStatusView(party,equipped,'shirotae').values.atk,'17');
 assert.equal(partyStatusView(party,equipped,'hizuki').values.atk,'20');
 assert.equal(partyStatusView(party.slice(0,1),undefined,'shirotae').member.id,'hizuki');
});
test('known arts and caster-specific healing targets, costs and power match battle',()=>{
 const arts=partyArtView(party,undefined,'shirotae');
 assert.deepEqual(arts.map(a=>[a.id,a.enabled]),[['spell',false],['whiteHeal',true]]);
 assert.deepEqual(arts[1].targets,['hizuki','shirotae']);
 const heal=partyRecovery(party,undefined,'shirotae','whiteHeal','hizuki');
 assert.deepEqual(heal,{amount:18,patches:{shirotae:{mp:19},hizuki:{hp:43}}});
 assert.equal(party[1].vitals.mp,24);
 assert.deepEqual(partyRecovery(party,undefined,'shirotae','whiteHeal','shirotae'),{amount:18,patches:{shirotae:{mp:19,hp:39}}});
 assert.equal(partyRecovery(party,undefined,'shirotae','whiteHeal','ainagi'),null);
 assert.equal(partyRecovery(party,undefined,'hizuki','whiteHeal','shirotae'),null);
 assert.equal(partyRecovery([{...party[0],vitals:{hp:0,mp:21}},party[1]],undefined,'hizuki','heroCast','shirotae'),null);
 assert.equal(partyRecovery([party[0],{...party[1],vitals:{hp:21,mp:4}}],undefined,'shirotae','whiteHeal','hizuki'),null);
 assert.equal(partyRecovery([party[0],{...party[1],vitals:{hp:0,mp:24}}],undefined,'hizuki','heroCast','shirotae'),null);
 assert.equal(partyArtView(party,undefined,'hizuki').some(a=>a.id==='flowerStorm'),false);
});
test('party rest is per member, no charges if all healthy, and supports any roster',()=>{
 assert.deepEqual(partyRestView(party,undefined,30,8),{hizuki:{hp:55,mp:20},shirotae:{hp:41,mp:27}});
 assert.deepEqual(partyRestView([party[2]],undefined,30,8),{});
 assert.deepEqual(partyRestView(party,undefined,Infinity,Infinity),{hizuki:{hp:60,mp:21},shirotae:{hp:41,mp:27}});
});
