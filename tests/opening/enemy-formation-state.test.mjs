import test from 'node:test';
import assert from 'node:assert/strict';
import * as battle from '../../game/runtime/combat-lab/state.mjs';
import {battleReward} from '../../game/hero-growth.mjs';
import {travelProceeds} from '../../game/lake-economy.mjs';
const {start,dispatch}=battle;
const hero={level:8,hp:84,mp:29,atk:28,def:20,speed:24,spellPower:24};
const white={level:1,hp:36,mp:24,atk:9,def:7,speed:12,spellPower:16};
const monster=(name,p={})=>({name,approach:name+'が現れた。',hit:name+'の攻撃。',hp:100,atk:20,def:4,speed:10,mp:8,spellPower:10,actions:[],...p});
const a=monster('甲'),b=monster('乙');
const inv={bag:{},held:{hizuki:{},shirotae:{},ainagi:{}}};
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
const action=(s,value,enemyTarget,target)=>dispatch(s,{type:'action',value,enemyTarget,target},s.phaseAt+1);
function encounter(entries=[{id:'frog',enemy:a},{id:'mouse',enemy:b}],p={}){
 const setup={hero,vitals:{hp:84,mp:29,items:0,inventory:inv},white,whiteVitals:{hp:36,mp:24},enemy:entries[0].enemy,enemies:entries,rollEnemyAction:()=>1,rollCritical:()=>false,rollEvasion:()=>false,...p};
 return tick(dispatch(start(),{type:'encounter',setup},0));
}
function round(s){let n=0;while(!['ready','win','lose','field'].includes(s.mode)&&n++<20)s=tick(s);assert.ok(n<20);return s;}
const entries=(first=a,second=b)=>[{id:'frog',enemy:first},{id:'mouse',enemy:second}];

test('two monsters have independent slots and opening announcement',()=>{
 const s=encounter();
 assert.equal(s.enemies?.length,2);assert.deepEqual(s.enemies.map(e=>e.hp),[100,100]);
 assert.match(s.log,/甲.*乙/);assert.deepEqual(battle.battleEnemyTargets(s,'attack'),[0,1]);
 assert.deepEqual(battle.battleEnemyTargets(s,'heroCast'),[]);
 assert.equal(action(s,'attack',8),s);
});
test('both allies choose different targets, and each attack applies own target defence',()=>{
 let s=encounter(entries(a,monster('乙',{def:16})));
 s=action(s,'attack',1);assert.equal(s.picker,'white');assert.deepEqual(s.queueEnemyTargets,[1,null]);
 s=action(s,'paper',0);assert.equal(s.activeEnemyIndex,1);s=tick(s);
 assert.deepEqual(s.enemies.map(e=>e.hp),[100,90]);assert.equal(s.activeEnemyIndex,0);s=tick(s);
 assert.deepEqual(s.enemies.map(e=>e.hp),[97,90]);
});
test('second attack retargets defeated enemy and critical/evasion is rolled for actual recipient',()=>{
 const e=monster('甲',{hp:1});let observed=[];
 let s=encounter(entries(e,b),{rollCritical:(x,y)=>{observed.push([x,y]);return false;}});
 s=action(action(s,'attack',0),'paper',0);s=tick(s);
 assert.equal(s.activeEnemyIndex,1);assert.equal(s.enemies[0].hp,0);assert.equal(observed[1][1],b);
 s=tick(s);assert.ok(s.enemies[1].hp<100);assert.notEqual(s.mode,'win');
});
test('both living enemies act; turn and guard duration advance once',()=>{
 let s=encounter();s=action(action(s,'guard'),'whiteGuard');
 s=tick(tick(s));assert.equal(s.activeEnemyIndex,0);assert.equal(s.enemyTarget,'hizuki');
 s=tick(s);assert.equal(s.turn,0);assert.equal(s.activeEnemyIndex,1);assert.equal(s.enemyTarget,'white');
 s=tick(s);assert.equal(s.turn,1);assert.equal(s.hizuki,81);assert.equal(s.white,32);
});
test('individual enemy MP, heal counts, and guard states survive switching slots',()=>{
 const heal={kind:'heal',name:'癒やし',cost:4},guard={kind:'guard',name:'構え',barrier:true};
 let s=encounter([{id:'frog',enemy:monster('甲',{actions:[[heal,1]]}),initialHP:20},{id:'mouse',enemy:monster('乙',{actions:[[guard,1]]})}],{rollEnemyAction:()=>0});
 s=round(action(action(s,'guard'),'whiteGuard'));assert.equal(s.turn,1);
 assert.equal(s.enemies[0].mp,4);assert.equal(s.enemies[0].healCount,1);assert.equal(s.enemies[0].guard,false);
 assert.equal(s.enemies[1].mp,8);assert.equal(s.enemies[1].healCount,0);assert.equal(s.enemies[1].guard,true);assert.equal(s.enemies[1].barrier,true);
});
test('both defeated enemies required for victory and duplicate reward ids retain multiplicity',()=>{
 let s=encounter([{id:'frog',enemy:monster('甲',{hp:1})},{id:'frog',enemy:monster('甲',{hp:1})}]);
 s=action(action(s,'attack',0),'paper',0);s=tick(s);assert.notEqual(s.mode,'win');s=tick(s);assert.equal(s.mode,'win');assert.match(s.log,/甲.*改心/);
 s=dispatch(s,{type:'leave'},s.phaseAt+1);s=tick(s);assert.deepEqual(s.fieldResult.enemyIds,['frog','frog']);
 assert.equal(battleReward(0,s.fieldResult.enemyIds,'win').gain,16);
 assert.equal(travelProceeds(0,s.fieldResult.enemyIds,'win').gain,16);
});
test('boss encountered even if incorrectly paired is single and does not expose formation state',()=>{
 const boss=monster('天狗',{boss:true});const s=encounter(entries(boss,a));
 assert.equal(s.boss,true);assert.equal(s.enemies,undefined);
 assert.equal(dispatch(s,{type:'flee'},s.phaseAt+1),s);
});
test('flee gives no rewards, escaped enemy IDs cannot award hearts/money',()=>{
 let s=encounter();s=dispatch(s,{type:'flee'},s.phaseAt+1);s=tick(s);
 assert.deepEqual(s.fieldResult.enemyIds,[]);
 assert.equal(battleReward(0,['frog','mouse'],'flee').gain,0);
 assert.equal(travelProceeds(0,['frog','mouse'],'flee').gain,0);
});

test('sole hero fights two slots, defeated monsters skip action and are excluded from later target selection',()=>{
 let s=encounter(entries(monster('甲',{hp:1}),b),{white:undefined,whiteVitals:undefined});
 s=action(s,'attack',0);s=tick(s);assert.equal(s.activeEnemyIndex,1);assert.equal(s.enemyTurnIndex,1);
 s=tick(s);assert.equal(s.turn,1);assert.equal(s.hizuki,79);
 assert.deepEqual(battle.battleEnemyTargets(s,'attack'),[1]);
 assert.equal(action(s,'attack',0),s);
 s=action(s,'attack');assert.equal(s.activeEnemyIndex,1);
});
test('actual target names for two of one species remain distinct after the first is defeated',()=>{
 const e=monster('甲',{hp:1});let s=encounter(entries(e,e));
 assert.equal(battle.battleEnemyTargetName(s,0),'甲 A');assert.equal(battle.battleEnemyTargetName(s,1),'甲 B');
 assert.match(s.log,/甲 A、甲 B/);
 s=action(action(s,'attack',0),'whiteGuard');s=round(s);
 assert.deepEqual(battle.battleEnemyTargets(s,'attack'),[1]);assert.equal(battle.battleEnemyTargetName(s,1),'甲 B');
});
test('reward IDs are available only after every enemy is reformed, including win preview',()=>{
 let s=encounter(entries(monster('甲',{hp:1}),monster('乙',{hp:1})));
 assert.deepEqual(battle.battleRewardIds(s),[]);
 s=tick(action(action(s,'attack',0),'paper',0));assert.deepEqual(battle.battleRewardIds(s),[]);
 s=tick(s);assert.deepEqual(battle.battleRewardIds(s),['frog','mouse']);
});
test('two slot attacks spend each actor spell points once and use their selected barrier',()=>{
 let s=encounter(entries(a,monster('乙',{actions:[[{kind:'guard',name:'結界',barrier:true},1]]})),{rollEnemyAction:()=>0});
 s=round(action(action(s,'guard'),'whiteGuard'));
 assert.equal(s.enemies[1].barrier,true);
 const hp=s.enemies.map(e=>e.hp);
 s=action(action(s,'flowerBlade',1),'spell',0);s=tick(s);
 assert.equal(s.enemies[1].hp,hp[1]-Math.ceil((3+Math.floor(hero.spellPower*.6))*.65));assert.equal(s.mp,25);
 s=tick(s);assert.equal(s.enemies[0].hp,hp[0]-(3+Math.floor(white.spellPower*.72)));assert.equal(s.whiteMP,20);
});
test('back from companion selection clears both pending choices and enemy slots',()=>{
 let s=encounter();s=action(s,'attack',1);assert.deepEqual(s.queueEnemyTargets,[1,null]);
 s=dispatch(s,{type:'chooseBack'},s.phaseAt+1);assert.equal(s.picker,'hizuki');
 assert.deepEqual(s.queueEnemyTargets,[null,null]);assert.deepEqual(s.queue,[null,null]);
 s=action(action(s,'attack',0),'paper',1);assert.equal(s.activeEnemyIndex,0);
 s=tick(s);assert.equal(s.activeEnemyIndex,1);
});
test('independent charge and recovery history cannot leak between slots',()=>{
 const charge={kind:'charge',name:'集める',heavyName:'大撃'};
 let s=encounter(entries(monster('甲',{actions:[[charge,1]]}),b),{rollEnemyAction:()=>0});
 s=round(action(action(s,'guard'),'whiteGuard'));
 assert.equal(s.enemies[0].charge,'大撃');assert.equal(s.enemies[1].charge,null);
 s=tick(tick(action(action(s,'guard'),'whiteGuard')));
 assert.equal(s.enemyAction.kind,'heavy');s=tick(s);assert.equal(s.enemyAction.kind,'attack');
 s=tick(s);assert.equal(s.enemies[0].charge,null);assert.equal(s.enemies[1].lastKind,'attack');
});
test('common command selection enters enemy target menu only when two live enemies and back returns to parent menu',async()=>{
 const {partyCommandChoice}=await import('../../game/party-field-commands.mjs');
 let s=encounter();
 assert.deepEqual(partyCommandChoice(s,'root','attack'),{menu:'enemyTargets',value:'attack',targets:[0,1]});
 assert.deepEqual(partyCommandChoice(s,'enemyTargets','enemyTargetBack','attack'),{menu:'root'});
 assert.deepEqual(partyCommandChoice(s,'enemyTargets','targetEnemy1','attack'),{event:{type:'action',value:'attack',enemyTarget:1}});
 assert.deepEqual(partyCommandChoice(s,'spells','flowerBlade'),{menu:'enemyTargets',value:'flowerBlade',targets:[0,1]});
 assert.deepEqual(partyCommandChoice(s,'enemyTargets','enemyTargetBack','flowerBlade'),{menu:'spells'});
 s=action(s,'attack',0);
 assert.deepEqual(partyCommandChoice(s,'root','attack'),{menu:'enemyTargets',value:'paper',targets:[0,1]});
 assert.deepEqual(partyCommandChoice(s,'spells','flowerBlade'),{menu:'enemyTargets',value:'spell',targets:[0,1]});
});
test('single surviving enemy is automatically selected, including solo hero',async()=>{
 const {partyCommandChoice,partyCommandEnabled}=await import('../../game/party-field-commands.mjs');
 let s=encounter(entries(monster('甲',{hp:1}),b),{white:undefined,whiteVitals:undefined});s=round(action(s,'attack',0));
 assert.deepEqual(partyCommandChoice(s,'root','attack'),{event:{type:'action',value:'attack',enemyTarget:1}});
 assert.equal(partyCommandEnabled(s,'targetEnemy0','attack'),false);
 assert.equal(partyCommandEnabled(s,'targetEnemy1','attack'),true);
});
test('active enemy slot mirrors its just-announced action immediately, without awaiting another frame',()=>{
 const guard={kind:'guard',name:'構え'};
 let s=encounter(entries(monster('甲',{actions:[[guard,1]]}),b),{rollEnemyAction:()=>0});
 s=tick(tick(action(action(s,'guard'),'whiteGuard')));
 assert.equal(s.enemyAction.kind,'guard');assert.equal(s.enemies[0].action.kind,'guard');
 assert.equal(s.activeEnemyIndex,0);assert.equal(s.enemies[1].action,null);
});

test('flower storm targets everyone without an enemy picker and spends technique once', async()=>{
 const {partyCommandChoice}=await import('../../game/party-field-commands.mjs');
 let s=encounter();
 assert.deepEqual(partyCommandChoice(s,'spells','flowerStorm'),{event:{type:'action',value:'flowerStorm'}});
 assert.deepEqual(battle.battleEnemyTargets(s,'flowerStorm'),[]);
 s=action(action(s,'flowerStorm'),'whiteGuard');
 assert.equal(s.mp,29);
 s=dispatch(s,{type:'tick'},s.phaseAt+1100);
 assert.deepEqual(s.enemies.map(e=>e.hp),[86,86]);assert.equal(s.mp,21);
 assert.deepEqual(s.hitEnemyIndices,[0,1]);
 const again=dispatch(s,{type:'tick'},s.phaseAt+1100);
 assert.deepEqual(again.enemies.map(e=>e.hp),[86,86]);assert.equal(again.mp,21);
});
test('flower storm applies each barrier separately and only hits living enemies',()=>{
 let s=encounter(entries(monster('甲',{hp:1}),monster('乙',{actions:[[{kind:'guard',name:'結界',barrier:true},1]]})),{rollEnemyAction:()=>0});
 s=round(action(action(s,'attack',0),'whiteGuard'));
 assert.equal(s.enemies[0].hp,0);assert.equal(s.enemies[1].barrier,true);
 const before=s.enemies[1].hp;
 s=action(action(s,'flowerStorm'),'whiteGuard');
 s=dispatch(s,{type:'tick'},s.phaseAt+1100);
 assert.deepEqual(s.enemies.map(e=>e.hp),[0,before-10]);assert.deepEqual(s.hitEnemyIndices,[1]);assert.equal(s.mp,21);
});
test('flower storm wins both identical foes without performing queued companion attack',()=>{
 const e=monster('甲',{hp:10});let s=encounter(entries(e,e));
 s=tick(action(action(s,'flowerStorm'),'paper',0));
 assert.equal(s.mode,'win');assert.deepEqual(s.enemies.map(e=>e.hp),[0,0]);assert.equal(s.mp,21);
 assert.deepEqual(battle.battleRewardIds(s),['frog','mouse']);
});
test('flower storm leaves a surviving enemy available to the queued companion attack',()=>{
 let s=encounter(entries(monster('甲',{hp:10}),b));
 s=tick(action(action(s,'flowerStorm'),'paper',0));
 assert.equal(s.mode,'paper');assert.equal(s.activeEnemyIndex,1);assert.deepEqual(s.enemies.map(e=>e.hp),[0,86]);
 s=tick(s);assert.equal(s.enemies[1].hp,83);
});
test('flower storm single boss uses revised damage and technique cost with no formation',()=>{
 const boss=monster('天狗',{boss:true}),s=encounter(entries(boss,b),{white:undefined,whiteVitals:undefined});
 const hit=dispatch(action(s,'flowerStorm'),{type:'tick'},s.phaseAt+1101);
 assert.equal(hit.enemy,86);assert.equal(hit.mp,21);
});

test('flower storm simultaneously damages two living slots with different barriers',()=>{
 let s=encounter(entries(a,monster('乙',{actions:[[{kind:'guard',name:'結界',barrier:true},1]]})),{rollEnemyAction:()=>0});
 s=round(action(action(s,'guard'),'whiteGuard'));
 assert.equal(s.enemies[0].barrier,false);assert.equal(s.enemies[1].barrier,true);
 s=action(action(s,'flowerStorm'),'whiteGuard');s=dispatch(s,{type:'tick'},s.phaseAt+1100);
 assert.deepEqual(s.enemies.map(e=>e.hp),[86,90]);assert.deepEqual(s.hitEnemyIndices,[0,1]);assert.equal(s.mp,21);
});
