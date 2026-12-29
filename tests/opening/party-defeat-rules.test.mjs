import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dispatch} from '../../game/runtime/combat-lab/state.mjs';
import {ENEMIES,OPENING_HERO} from '../../game/opening-encounters.mjs';
import {shirotaeGrowth,settleShirotaeGrowth,SHIROTAE_MAX_HEART} from '../../game/shirotae-growth.mjs';
import * as inn from '../../game/inn-checkpoint.mjs';
import * as party from '../../game/party-exploration-menu.mjs';
const white=shirotaeGrowth(0),foe={...ENEMIES.frog,hp:200,atk:80};
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const action=(s,value)=>dispatch(s,{type:'action',value},s.phaseAt+1);
function battle(hp=1,whp=30,pair=false){
 const setup={hero:OPENING_HERO,white,vitals:{hp,mp:15,items:0},whiteVitals:{hp:whp,mp:17},enemy:foe,
  ...(pair?{enemies:[{id:'frog',enemy:foe},{id:'mouse',enemy:foe}]}:{}),rollEnemyAction:()=>1,rollCritical:()=>false,rollEvasion:()=>false};
 return tick(dispatch(start(),{type:'encounter',setup},0));
}
const finish=s=>{for(let i=0;i<20&&!['ready','lose','win'].includes(s.mode);i++)s=tick(s);return s;};
test('leader KO loses after the killing hit, including a two-enemy battle without a second hit',()=>{
 for(const pair of [false,true]){
  let s=finish(action(action(battle(1,30,pair),'guard'),'whiteGuard'));
  assert.equal(s.mode,'lose');
  assert.equal(s.hizuki,0);assert.equal(s.white,30);assert.equal(s.whiteMP,17);
  assert.equal(action(s,'paper'),s);
  s=tick(dispatch(s,{type:'leave'},s.phaseAt+1));
  assert.equal(s.fieldResult.outcome,'lose');assert.equal(s.fieldResult.hp,0);assert.equal(s.fieldResult.white.hp,30);
 }
});
test('ally KO alone does not end the battle',()=>{
 let s=battle(42,1);
 s={...s,turn:1};s=finish(action(action(s,'guard'),'whiteGuard'));
 assert.equal(s.mode,'ready');assert.equal(s.white,0);assert.ok(s.hizuki>0);
});
test('ally KO on victory or escape returns to 1HP except promotion fully heals; loss keeps KO',()=>{
 const down={heart:0,hp:0,mp:3};
 assert.deepEqual(settleShirotaeGrowth(down,'frog','flee'),{...down,hp:1,gain:0,promotedTo:null});
 assert.equal(settleShirotaeGrowth(down,'frog','lose').hp,0);
 const promoted=settleShirotaeGrowth(down,'frog','win');assert.equal(promoted.hp,shirotaeGrowth(promoted.heart).hp);assert.equal(promoted.mp,shirotaeGrowth(promoted.heart).mp);
 const maxed=settleShirotaeGrowth({heart:SHIROTAE_MAX_HEART,hp:0,mp:3},'frog','win');assert.equal(maxed.hp,1);assert.equal(maxed.mp,3);
});
const m=(id,hp,mp=6)=>({id,base:{...OPENING_HERO},vitals:{hp,mp}});
test('only leader returns to 1HP if someone survived, otherwise all 1HP with tech unchanged',()=>{
 const first=inn.settleRescueParty([m('hizuki',0,2),m('shirotae',17,6),m('ainagi',0,5),m('party4',8,4)]);
 assert.deepEqual(first,{patches:{hizuki:{hp:1,mp:2}},rescueBy:'companion'});
 assert.deepEqual(inn.settleRescueParty([m('hizuki',0,2),m('shirotae',0,6)]),{patches:{hizuki:{hp:1,mp:2},shirotae:{hp:1,mp:6}},rescueBy:'traveller'});
 assert.deepEqual(inn.settleRescueParty([m('hizuki',0,2)]),{patches:{hizuki:{hp:1,mp:2}},rescueBy:'traveller'});
});
test('meal when below lodging cost restores at least half without reducing higher vitals or going above half',()=>{
 const roster=[m('hizuki',1,0),m('shirotae',40,1),m('ainagi',0,15),m('party4',30,12)];
 const patches=party.innReliefPatches(11,roster,{});
 assert.deepEqual(patches,{hizuki:{hp:21,mp:8},shirotae:{hp:40,mp:8},ainagi:{hp:21,mp:15}});
 assert.deepEqual(party.innReliefPatches(12,roster,{}),{});
 const restored=roster.map(x=>({...x,vitals:{...x.vitals,...patches[x.id]}}));
 assert.deepEqual(party.innReliefPatches(11,restored,{}),{});
});

test('every actual inn identifies its own checkpoint, never a tea shop or house',()=>{
 for(const [zone,room,id] of [['lake','inn',inn.LAKE_INN],['earth','inn',inn.EARTH_INN],['bridge-village','bridge-inn',inn.BRIDGE_INN],['east-port','east-port-inn',inn.EAST_PORT_INN]]){
  assert.equal(inn.innIdentity(zone,room),id);assert.equal(inn.innCheckpoint(id).zone,zone);
 }
 assert.equal(inn.innIdentity('valley','sawane-home'),null);
 assert.equal(inn.innIdentity('lake','tea'),null);
});
