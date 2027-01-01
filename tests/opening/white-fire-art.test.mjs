import test from 'node:test';
import assert from 'node:assert/strict';
import {start,dispatch,battleActionAllowed,WHITE_ARTS} from '../../game/runtime/combat-lab/state.mjs';
import {partyCommandChoice,partyCommandVisible} from '../../game/party-field-commands.mjs';
import {battleCall} from '../../game/battle-window.mjs';
import {ENEMIES} from '../../game/opening-encounters.mjs';

const hero={level:20,hp:156,mp:53,atk:52,def:38,speed:42,spellPower:48};
const white={level:20,hp:126,mp:73,atk:28,def:28,speed:38,spellPower:69};
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const command=(s,value,enemyTarget)=>dispatch(s,{type:'action',value,enemyTarget},s.phaseAt+1);
const ready=(opts={})=>tick(dispatch(start(),{type:'encounter',setup:{hero,white,enemy:ENEMIES.forestWrath,vitals:{hp:156,mp:53,items:0},whiteVitals:{hp:126,mp:73},rollCritical:()=>false,rollEvasion:()=>false,rollEnemyAction:()=>1,...opts}},0));
function cast(s,enemyTarget){return tick(command(command(s,'guard'),'whiteFire',enemyTarget))}
test('white-only fire art is learned at 18 and requires 12 technique points',()=>{
 assert.deepEqual({...WHITE_ARTS.whiteFire},{name:'火の術',kind:'spell',element:'fire',cost:12,rank:18,power:.90,base:5,tint:'#ffad59'});
 assert.equal(partyCommandVisible(ready(),'whiteFire'),false);
 assert.equal(battleActionAllowed(ready(),'whiteFire'),false);
 const at17=command(ready({white:{...white,level:17}}),'guard');
 assert.equal(battleActionAllowed(at17,'whiteFire'),false);
 const at18=command(ready({white:{...white,level:18},whiteVitals:{hp:126,mp:12}}),'guard');
 assert.deepEqual(partyCommandChoice(at18,'spells','whiteFire'),{event:{type:'action',value:'whiteFire'}});
 const insufficient=command(ready({whiteVitals:{hp:126,mp:11}}),'guard');
 assert.equal(battleActionAllowed(insufficient,'whiteFire'),false);
});
test('rank 20 fire hits wood weakness 87 for 12 technique, caster only; ordinary wind stays unchanged',()=>{
 const spell=cast(ready());assert.equal(spell.mode,'spell');assert.equal(spell.whiteArt,'whiteFire');
 assert.equal(battleCall(spell).text,'白妙の火の術！');
 const result=dispatch(spell,{type:'tick'},spell.phaseAt+1660);assert.equal(result.enemy,405-87);assert.equal(result.whiteMP,61);assert.equal(result.mp,53);assert.match(result.log,/弱点を突いた/);
 const wind=tick(tick(command(command(ready(),'guard'),'spell')));assert.equal(wind.enemy,405-52);assert.equal(wind.whiteMP,69);
});
test('fire uses existing resistance and barrier, and targets only selected living enemy',()=>{
 const same=tick(cast(ready({enemy:{...ENEMIES.forestWrath,element:'fire'}})));assert.equal(same.enemy,405-47);
 const barrier=tick({...cast(ready()),enemyBarrier:true});assert.equal(barrier.enemy,405-57);
 const a={...ENEMIES.forestOwl,hp:200},b={...ENEMIES.oldKodama,hp:200};
 const s=ready({enemy:a,enemies:[{id:'forestOwl',enemy:a},{id:'oldKodama',enemy:b}]});
 const choices=partyCommandChoice(command(s,'guard'),'spells','whiteFire');
 assert.deepEqual(choices,{menu:'enemyTargets',value:'whiteFire',targets:[0,1]});
 const hit=tick(cast(s,1));assert.equal(hit.enemies[0].hp,200);assert.equal(hit.enemies[1].hp,113);
});

test('an already level-20 save lists fire in White arts but it cannot be used outside battle; ruby reads hi no jutsu',async()=>{
 const {partyArtView}=await import('../../game/party-exploration-menu.mjs');
 const {equipmentEmpty}=await import('../../game/equipment.mjs');
 const {rubySegments}=await import('../../game/furigana.mjs');
 const party=[{id:'shirotae',base:white,vitals:{hp:126,mp:73},arts:WHITE_ARTS}];
 const fire=partyArtView(party,equipmentEmpty(),'shirotae').find(a=>a.id==='whiteFire');
 assert.equal(fire?.name,'火の術');assert.equal(fire?.enabled,false);assert.deepEqual(fire?.targets,[]);
 assert.equal(rubySegments('火の術を会得した！').filter(x=>x[1]).map(x=>x[1]).join('/'),'ひ/じゅつ/えとく');
});
