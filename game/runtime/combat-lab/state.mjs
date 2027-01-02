import {fuujinAttackMode} from '../../fuujin.mjs?v=fuujin1';
import {AILMENTS,applyAilment,beginAilmentAction,endAilmentRound,clearAilments,hasCurableAilment,physicalHitAilments} from '../../battle-ailments.mjs';
import {elementalDamage,affinityNotice,incomingElementalDamage} from '../../element-affinity.mjs?v=elementAffinity1';
import {ITEM_DEFS,recoveryHP,canUseItem,useRecoveryItem,consumeItem,migrateInventory} from '../../inventory.mjs?v=earlyRecovery2';
import {HERO_ARTS,artAvailable,spellDamage,spellHealing,chooseEnemyArt,enemyArtAttacks,enemyHealing} from '../../combat-arts.mjs?v=gearEffects1';
import {whiteRankLength} from './white-rank-data.mjs';
import {rankUpAfter,rankUpLength} from './rank-up-timing.mjs';
import {whiteGuardLength,whiteGuardHitAt,whiteGuardDamage} from './white-guard-timing.mjs';
import {actions,length} from './new-motions.mjs?v=doreiGuardian1';
import {whiteHitImpact,whiteEnemyLength,whiteIsTarget} from './white-hit-timing.mjs?v=partyTurn1';
import {slashLength,slashHitAt} from './slash-timing.mjs';
import {guardLength,guardHitAt,guardDamage} from './guard-timing.mjs';

export const biomes={
 grass:{label:'草原',site:'花渡り野',index:0},
 badlands:{label:'荒地',site:'赤岩の荒野',index:1},
 snow:{label:'雪原',site:'雪原と凍湖',index:2}
};
export const turnChoices={hizuki:['attack','heroCast','flowerBlade','flowerStorm','itemH','guard'],white:['paper','spell','itemW','whiteGuard']};
export const actionLabels={attack:'攻撃',guard:'防御',heroCast:'術',paper:'式神',whiteGuard:'防御',spell:'術',itemH:'道具',itemW:'道具'};
export const itemHeal=recoveryHP('dumpling',100); // legacy lab at maximum HP 100 only
export const tsumugiCost=5;
export const tsumugiHeal=spellHealing;
const isItem=command=>command==='itemH'||command==='itemW'||typeof command==='string'&&command.startsWith('item:')&&Object.hasOwn(ITEM_DEFS,command.slice(5));
const itemId=command=>command?.startsWith('item:')?command.slice(5):'dumpling';
export const availableItems=s=>Math.max(0,s.items-(s.mode==='ready'&&s.picker==='white'&&isItem(s.queue[0])?1:0));
const party=['hizuki','white'],names={hizuki:'緋月',white:'白妙'};
// The existing trial's two turn slots are also the runtime party. Only
// production setups opt in to actual companion stats; trial timings and
// single-member encounters retain their original contracts.
export const SWORD_ARTS=Object.freeze(Object.fromEntries([
 ['waterSlash','水の剣戟','water','#77dfff'],['earthSlash','大地の剣戟','earth','#e4bb69'],['windSlash','風の剣戟','wind','#b9faf0'],['woodSlash','木の剣戟','wood','#90e78b']
].map(([id,name,element,tint])=>[id,Object.freeze({name,element,tint,cost:6,power:1.15})])));
export const WHITE_ARTS=Object.freeze({
 spell:Object.freeze({name:'風の術',kind:'spell',element:'wind',cost:4,rank:1,power:.72,base:3}),
 whiteHeal:Object.freeze({name:'つむぎ',kind:'heal',cost:5,rank:1}),
 whitePurify:Object.freeze({name:'清め',kind:'cure',cost:4,rank:4}),
 whiteLullaby:Object.freeze({name:'花眠り',kind:'ailment',ailment:'sleep',statusChance:.55,cost:6,rank:6}),
 whiteFire:Object.freeze({name:'火の術',kind:'spell',element:'fire',cost:12,rank:18,power:.90,base:5,tint:'#ffad59'})
});
const hasWhite=s=>Boolean(s.setup?.white&&s.setup?.whiteVitals);
const statsFor=(s,actor)=>actor==='white'?s.setup?.white:s.setup?.hero;
const mpKey=actor=>actor==='white'?'whiteMP':'mp';
const guardKey=actor=>actor==='white'?'whiteGuardTurns':'guardTurns';
export const battleAilments=(s,actor)=>Number.isInteger(actor)?(s.enemies?.[actor]?.ailments??(actor===0?s.enemyAilments:{}))??{}:actor==='enemy'?s.enemyAilments??{}:s.allyAilments?.[actor]??{};
const allyStatus=(s,actor,ailments)=>({...s,allyAilments:{...s.allyAilments,[actor]:ailments}});
const statusRoll=s=>s.setup?.rollAilment??Math.random;
const statusText=(name,id)=>name+(id==='sleep'?'は眠っている。':id==='paralysis'?'は体がしびれて動けない。':'は'+AILMENTS[id].label+'状態になった。');
const statusPause=(s,now,log,next,index)=>({...s,mode:'status',phaseAt:now,acted:true,enemyTarget:'',log,statusNext:next,statusIndex:index});

const carriedBy=actor=>actor==='white'?'shirotae':'hizuki';
const normalizeTarget=target=>target==='shirotae'?'white':target;
const intendedTarget=(s,target)=>normalizeTarget(target??s.picker);
const recoveryArt=value=>value==='heroCast'||value==='whiteHeal'||value==='whitePurify';
const targetable=value=>recoveryArt(value)||isItem(value);
// Opt in only with an explicit valid pair. The active slot projects into the
// existing combat reducer so its timing, damage and guard rules remain shared.
const offensive=value=>Object.hasOwn(SWORD_ARTS,value)||['attack','paper'].includes(value)||['spell','ailment'].includes((WHITE_ARTS[value]??HERO_ARTS[value])?.kind);
const allTargetArt=value=>HERO_ARTS[value]?.target==='all';
const hasFormation=s=>Array.isArray(s.enemies);
const enemyFields={hp:'enemy',mp:'enemyMP',guard:'enemyGuard',guardFactor:'enemyGuardFactor',
 barrier:'enemyBarrier',charge:'enemyCharge',healCount:'enemyHealCount',lastKind:'lastEnemyKind',action:'enemyAction',ailments:'enemyAilments'};
const initialFormation=setup=>{
 const list=setup.enemies;
 if(setup.enemy?.boss||!Array.isArray(list)||list.length!==2||
    list.some(x=>!x?.id||!x.enemy||x.enemy.boss||!(x.enemy.hp>0)))return null;
 return list.map(({id,enemy,initialHP},i)=>({id,enemy,
   hp:Math.max(1,Math.min(enemy.hp,initialHP??(i===0?setup.initialEnemyHP:undefined)??enemy.hp)),
   mp:enemy.mp??0,guard:false,guardFactor:.55,barrier:false,charge:null,healCount:0,lastKind:null,action:null,ailments:{}}));
};
function syncEnemy(s){
 if(!hasFormation(s))return s;
 const i=s.activeEnemyIndex,e=s.enemies[i];
 const patch=Object.fromEntries(Object.entries(enemyFields).map(([key,field])=>[key,s[field]]));
 if(Object.keys(patch).every(key=>e[key]===patch[key]))return s;
 const enemies=s.enemies.slice();enemies[i]={...e,...patch};
 return {...s,enemies};
}
function projectEnemy(s,i){
 if(!hasFormation(s)||i==null)return s;
 const e=s.enemies[i];
 return {...s,activeEnemyIndex:i,setup:{...s.setup,enemy:e.enemy},
   ...Object.fromEntries(Object.entries(enemyFields).map(([key,field])=>[field,e[key]]))};
}
const liveEnemies=s=>hasFormation(s)?s.enemies.flatMap((e,i)=>e.hp>0?[i]:[]):s.enemy>0?[0]:[];
const allEnemiesDefeated=s=>hasFormation(s)?liveEnemies(s).length===0:s.enemy<=0;
const actingEnemyIndex=(s,i)=>liveEnemies(s).includes(i)?i:liveEnemies(s)[0];
export function battleEnemyTargets(s,value){
 if(s.mode!=='ready'||!offensive(value)||allTargetArt(value)||!battleActionAllowed(s,value))return [];
 return liveEnemies(s);
}
// Distinguish identical monsters by slot for actual target selection only.
export function battleEnemyTargetName(s,index){
 if(!hasFormation(s))return s.setup?.enemy.name??'土鈴の番人';
 const e=s.enemies[index];if(!e)return '';
 return s.enemies.some((other,i)=>i!==index&&other.enemy.name===e.enemy.name)?
   e.enemy.name+' '+String.fromCharCode(65+index):e.enemy.name;
}
const formationNames=s=>s.enemies.map((_,i)=>battleEnemyTargetName(s,i)).join('、');
export const battleRewardIds=s=>hasFormation(s)&&['win','celebrate','rankUp'].includes(s.mode)&&allEnemiesDefeated(s)?s.enemies.map(e=>e.id):[];
export const battleOpeningLog=s=>hasFormation(s)?formationNames(s)+'が現れた。':s.setup?.enemy.approach??'土鈴の番人が現れた。';

const actorVitals=(s,actor)=>({...s,hp:s[actor],mp:s[mpKey(actor)],ailments:battleAilments(s,actor)});
const validPartyTarget=(s,target)=>party.includes(target)&&s[target]>0&&Boolean(statsFor(s,target));
const canRecoverTarget=(s,actor,value,target)=>{
 if(!validPartyTarget(s,target))return false;
 const recipient=statsFor(s,target),vitals=actorVitals(s,target);
 if(isItem(value)){
  const id=itemId(value);
  return canUseItem(vitals,recipient,id,carriedBy(actor),true)&&!(id==='guardCharm'&&s[guardKey(target)]>0);
 }
 return value==='whitePurify'?hasCurableAilment(vitals.ailments):recoveryArt(value)&&vitals.hp<recipient.hp;
};
export function battleActionTargets(s,value){
 if(s.mode!=='ready'||!targetable(value)||s[s.picker]<=0)return [];
 if(!hasWhite(s))return battleActionAllowed(s,value)?[s.picker]:[];
 return party.filter(target=>battleActionAllowed(s,value,target));
}
export function battleActionAllowed(s,value,target,enemyTarget){
 if(hasFormation(s)&&offensive(value)&&enemyTarget!=null&&!liveEnemies(s).includes(enemyTarget))return false;
 const actor=s.picker;
 if(s.mode!=='ready'||!party.includes(actor)||s[actor]<=0)return false;
 if(Object.hasOwn(SWORD_ARTS,value))return actor==='hizuki'&&Boolean(s.setup?.swordAwakened)&&s.mp>=SWORD_ARTS[value].cost;
 const isSpecificItem=typeof value==='string'&&value.startsWith('item:')&&isItem(value);
 if(!(turnChoices[actor].includes(value)||s.setup&&actor==='hizuki'&&isSpecificItem||hasWhite(s)&&actor==='white'&&(isSpecificItem||Object.hasOwn(WHITE_ARTS,value))))return false;
 if(hasWhite(s)){
  const art=actor==='white'?WHITE_ARTS[value]:HERO_ARTS[value];
  if(art&&((statsFor(s,actor).level??1)<art.rank||s[mpKey(actor)]<art.cost))return false;
  return !targetable(value)||canRecoverTarget(s,actor,value,intendedTarget(s,target));
 }
 if(s.setup&&targetable(value)&&target!=null&&normalizeTarget(target)!==actor)return false;
 if(isItem(value)&&(s.setup?(!canUseItem({...s,hp:s.hizuki,ailments:battleAilments(s,'hizuki')},s.setup.hero,itemId(value),'hizuki',true)||itemId(value)==='guardCharm'&&s.guardTurns>0):(availableItems(s)===0||s[actor]>=100)))return false;
 if(HERO_ARTS[value]&&(!s.setup?value!=='heroCast':!artAvailable(s.setup.hero,s.mp,value)||value==='heroCast'&&s.hizuki>=s.setup.hero.hp))return false;
 return true;
}
const strikes={
 ...actions,attack:{impact:slashHitAt,damage:35,start:'緋月が踏み込む。',hit:'緋月の一太刀。'},
 spell:{impact:1660,damage:48,start:'白妙が術を結ぶ。',hit:'白妙の術が土鈴の番人に届いた。'}
};
const durations={approach:900,enter:720,attack:slashLength,spell:2440,heroCast:length,paper:length,prepareGuard:240,
 useItem:760,guard:guardLength,whiteGuard:whiteGuardLength,enemy:740,status:900,leave:620};
const timeFor=s=>s.setup?.timing?.[s.mode]?.length??(whiteIsTarget(s)?whiteEnemyLength:(durations[s.mode]||1));

export const start=(biome='grass')=>({biome,originBiome:biome,position:0,mode:'field',phaseAt:0,
 victoryAt:null,boss:false,items:2,rankTrial:'',rankActor:'',rankUpAt:null,enemy:100,hizuki:100,white:100,turn:0,log:'',returnLog:'',
 picker:'',queue:[null,null],queueIndex:-1,acted:false,dodged:false,enemyTarget:'',enemyMP:0,enemyGuard:false,enemyGuardFactor:.55,enemyBarrier:false,enemyCharge:null,enemyHealCount:0,lastEnemyKind:null,enemyAction:null,heroArt:null,allyAilments:{hizuki:{},white:{}},enemyAilments:{},guardTurns:0});

function leaderDefeated(s,now){
 return {...s,mode:'lose',phaseAt:now,picker:'',queue:[null,null],enemyTarget:'',acted:false,log:'緋月は戦闘不能になった。'};
}
function nextInput(s,now,log=s.log){
 if(s.setup&&s.hizuki<=0)return leaderDefeated(s,now);
 return {...s,mode:s.hizuki||s.white?'ready':'lose',phaseAt:now,
   picker:s.hizuki>0?'hizuki':s.white>0?'white':'',queue:[null,null],...(hasWhite(s)?{queueTargets:[null,null]}:{}),...(hasFormation(s)?{queueEnemyTargets:[null,null],enemyTurnIndex:-1}:{}),queueIndex:-1,acted:false,dodged:false,enemyTarget:'',log};
}
function endEnemy(s,now){
 if(s.setup&&s.hizuki<=0)return leaderDefeated(syncEnemy(s),now);
 if(hasFormation(s)){
  s=syncEnemy(s);
  const next=liveEnemies(s).find(i=>i>s.enemyTurnIndex);
  if(next!=null&&party.some(p=>s[p]>0))return enemyTurn(s,now,next);
 }
 return finishRound(s,now);}
function finishRound(s,now){
 s=syncEnemy(s);const messages=[];
 for(const actor of party){
  if(s[actor]<=0||!statsFor(s,actor))continue;
  const {ailments,damage}=endAilmentRound(battleAilments(s,actor),statsFor(s,actor).hp);
  if(damage){
   const last=statsFor(s,actor).rareEffect==='lastStand'&&!s.rareLastStandUsed?.[actor]&&damage>=s[actor];
   const dealt=Math.min(damage,s[actor]-(last?1:0));
   s={...s,[actor]:s[actor]-dealt,...(last?{rareLastStandUsed:{...s.rareLastStandUsed,[actor]:true}}:{})};
   s=allyStatus(s,actor,ailments);messages.push(names[actor]+'は毒で '+dealt+' のダメージ。'+(last?' 石花の守り石が守った。':''));
   if(!ailments.poison)messages.push(names[actor]+'の毒が消えた。');
  }
 }
 if(hasFormation(s)){
  const enemies=s.enemies.map((e,i)=>{
   if(e.hp<=0)return e;const {ailments,damage}=endAilmentRound(e.ailments,e.enemy.hp);
   if(!damage)return e;const dealt=Math.min(damage,e.hp);messages.push(battleEnemyTargetName(s,i)+'は毒で '+dealt+' のダメージ。');
   return {...e,hp:e.hp-dealt,ailments};
  });
  s=projectEnemy({...s,enemies},s.activeEnemyIndex);
 }else if(s.enemy>0&&s.setup?.enemy){
  const {ailments,damage}=endAilmentRound(s.enemyAilments,s.setup.enemy.hp);
  if(damage){const dealt=Math.min(damage,s.enemy);s={...s,enemy:s.enemy-dealt,enemyAilments:ailments};messages.push(s.setup.enemy.name+'は毒で '+dealt+' のダメージ。');}
 }
 s={...s,turn:s.turn+1,guardTurns:Math.max(0,s.guardTurns-1),...(hasWhite(s)?{whiteGuardTurns:Math.max(0,s.whiteGuardTurns-1)}:{})};
 if(messages.length)return statusPause(s,now,messages.join(' '),'round',0);
 return nextInput(s,now);
}

function enemyTurn(s,now,index){
 if(hasFormation(s)){
  const next=index??liveEnemies(s)[0];
  s=projectEnemy(syncEnemy(s),next);
  s={...s,enemyTurnIndex:next};
 }
 const status=beginAilmentAction(s.enemyAilments,statusRoll(s));
 s={...s,enemyAilments:status.ailments};
 if(status.skip)return statusPause(syncEnemy(s),now,statusText(s.setup?.enemy.name??'妖',status.skip),'enemy',0);
 const preferred=(s.turn+(hasFormation(s)?s.enemyTurnIndex:0))%2===0?'hizuki':'white';
 const enemyTarget=s[preferred]>0?preferred:party.find(p=>s[p]>0);
 if(!enemyTarget)return endEnemy(s,now);
 const defend=s.queue[party.indexOf(enemyTarget)];
 const mode=defend==='guard'||defend==='whiteGuard'?defend:'enemy';
 const log=mode==='whiteGuard'?'白妙が紙人形の盾を張る。':mode==='guard'?'緋月が攻撃に備える。':(s.setup?.enemy.name??'土鈴の番人')+'は'+names[enemyTarget]+'に狙いを定めた。';
 const enemyAction=s.setup?chooseEnemyArt(s.setup.enemy,s,s.setup.rollEnemyAction):null;
 const dodged=Boolean(mode==='enemy'&&enemyArtAttacks(enemyAction)&&enemyAction?.kind!=='spell'&&!(battleAilments(s,enemyTarget).sleep>0)&&(s.setup?.rollEvasion?.(s.setup.enemy,hasWhite(s)?statsFor(s,enemyTarget):s.setup.hero)||status.dazzled&&statusRoll(s)()<.25));
 return syncEnemy({...s,mode,phaseAt:now,enemyTarget,acted:false,dodged,log,enemyAction,enemyGuard:false,enemyGuardFactor:.55,enemyBarrier:false});
}
function nextAlly(s,i,now,extraAttack=false){
 while(i<party.length&&(!s.queue[i]||s[party[i]]<=0))i++;
 if(i>=party.length)return enemyTurn({...s,extraAttack:false},now);
 const command=s.queue[i],actor=party[i];
 const status=extraAttack?{dazzled:s.actionDazzled,skip:null,ailments:battleAilments(s,actor)}:beginAilmentAction(battleAilments(s,actor),statusRoll(s));
 s=allyStatus(s,actor,status.ailments);
 if(status.skip){const queue=s.queue.slice();queue[i]=null;return statusPause({...s,queue,queueIndex:i},now,statusText(names[actor],status.skip),'ally',i+1);}

 if(hasFormation(s)&&offensive(command))s=projectEnemy(syncEnemy(s),actingEnemyIndex(s,s.queueEnemyTargets[i]));
 const heroArt=s.setup&&i===0?HERO_ARTS[command]:null,whiteArt=hasWhite(s)&&i===1?WHITE_ARTS[command]:null;
 const swordArt=i===0&&s.setup?.swordAwakened?SWORD_ARTS[command]:null;
 const strike=heroArt?strikes.heroCast:whiteArt?strikes.spell:swordArt?strikes.attack:strikes[command],item=isItem(command);
 const attackMode=(command==='attack'||swordArt)?fuujinAttackMode({sea:s.setup?.sea,enemy:s.setup?.enemy,learned:s.setup?.fuujin}):null;
 const physical=(command==='attack'||Boolean(swordArt))&&attackMode!=='unreachable'||hasWhite(s)&&command==='paper';
 const critical=physical&&s.setup?.rollCritical?.(statsFor(s,actor),s.setup.enemy)===true;
 const dodged=Boolean(physical&&!critical&&((!(s.enemyAilments?.sleep>0)&&s.setup?.rollEvasion?.(hasWhite(s)?statsFor(s,actor):s.setup.hero,s.setup.enemy))||(status.dazzled&&statusRoll(s)()<.25)));
 return {...s,extraAttack,attackMode,swordArt:swordArt?command:null,actionDazzled:status.dazzled,hitEnemyIndices:[],heroArt:heroArt?command:null,...(hasWhite(s)?{whiteArt:whiteArt?command:null,actionTarget:s.queueTargets[i]??actor}:{}),mode:heroArt?'heroCast':whiteArt?'spell':swordArt?'attack':strike?command:item?'useItem':'prepareGuard',phaseAt:now,queueIndex:i,picker:'',acted:false,dodged,critical,
  log:attackMode==='wind-blade'?'緋月が風刃を放つ。':attackMode==='unreachable'?'緋月が刀を振る。':strike?(s.setup?.timing?.[command]?.start??strike.start):names[party[i]]+(item?'が'+ITEM_DEFS[itemId(command)].name+'を取り出した。':'が防御に構えた。')};
}
const victoryLog=s=>(hasFormation(s)?formationNames(s):s.setup?.enemy.name??'土鈴の番人')+'は改心した。';
function won(s,now){
 const rankActor=party.includes(s.rankTrial)&&s[s.rankTrial]>0?s.rankTrial:'';
 return {...s,...(hasFormation(s)?{queueEnemyTargets:[null,null]}:{}),mode:rankActor?'celebrate':'win',extraAttack:false,rankActor,rankTrial:'',victoryAt:now,phaseAt:now,
  log:victoryLog(s),picker:'',queue:[null,null],enemyTarget:'',...(hasWhite(s)?{queueTargets:[null,null]}:{})};
}

export function dispatch(s,event,now){
 if(event.type==='rankTrial'&&s.mode==='field')return {...s,rankTrial:party.includes(event.value)?event.value:''};
 if(event.type==='biome'&&['field','ready','win'].includes(s.mode)&&Object.hasOwn(biomes,event.value)){
  if(event.value===s.biome)return s;
  return s.mode==='field'?{...start(event.value),rankTrial:s.rankTrial}:{...s,biome:event.value};
 }
 if(event.type==='encounter'&&s.mode==='field'){
  if(event.setup){
   const {setup}=event,enemy=setup.enemy,partyRuntime=Boolean(setup.white&&setup.whiteVitals);
   const enemies=initialFormation(setup);
   const vitals=partyRuntime?migrateInventory(setup.vitals):setup.vitals;
   const next={...start(s.biome),setup,boss:enemy.boss===true,mode:'enter',phaseAt:now,log:enemy.approach,hizuki:vitals.hp,mp:vitals.mp,enemy:Math.max(1,Math.min(enemy.hp,setup.initialEnemyHP??enemy.hp)),white:partyRuntime?setup.whiteVitals.hp:0,
    ...(partyRuntime?{whiteMP:setup.whiteVitals.mp,whiteGuardTurns:0,whiteArt:null,queueTargets:[null,null]}:{}),
    items:vitals.items??0,...(vitals.inventory?{inventory:migrateInventory(vitals).inventory}:{}),enemyMP:enemy.mp??0};
   if(!enemies)return next;
   const formed={...next,enemies,activeEnemyIndex:0,enemyTurnIndex:-1,queueEnemyTargets:[null,null]};
   return projectEnemy({...formed,log:battleOpeningLog(formed)},0);
  }
  if(event.bossIntroDone)return nextInput({...start(s.biome),rankTrial:s.rankTrial,position:s.position,boss:true},now,'土鈴の番人と対峙した。');
  const immediate=event.atPosition||s.position===8;
  return {...start(s.biome),rankTrial:s.rankTrial,mode:immediate?'enter':'approach',position:s.position,phaseAt:now,log:immediate?'何かが道をふさいだ。':'緋月が街道を進む。'};
 }
 if(event.type==='flee'&&s.mode==='ready'&&!s.boss)return {...s,mode:'leave',exitResult:'flee',picker:'',queue:[null,null],phaseAt:now,log:'',returnLog:'戦闘から逃走し、元の場所へ戻った。'};
 if(event.type==='leave'&&['win','lose'].includes(s.mode))return {...s,mode:'leave',exitResult:s.mode,picker:'',queue:[null,null],phaseAt:now,log:'',returnLog:s.mode==='win'?'戦闘を終え、元の場所へ戻った。':'元の場所へ戻った。'};
 if(event.type==='chooseBack'&&s.mode==='ready'&&s.picker==='white'&&s.hizuki>0&&s.queue[0])
  return {...s,picker:'hizuki',queue:[null,null],...(hasWhite(s)?{queueTargets:[null,null]}:{}),...(hasFormation(s)?{queueEnemyTargets:[null,null]}:{}),log:'緋月のコマンドを選び直す。'};
 if(event.type==='action'&&battleActionAllowed(s,event.value,event.target,event.enemyTarget)){
  const i=party.indexOf(s.picker),queue=s.queue.slice();queue[i]=event.value;
  const queueTargets=hasWhite(s)?s.queueTargets.slice():null;
  if(queueTargets)queueTargets[i]=targetable(event.value)?intendedTarget(s,event.target):s.picker;
  const queueEnemyTargets=hasFormation(s)?s.queueEnemyTargets.slice():null;
  if(queueEnemyTargets)queueEnemyTargets[i]=offensive(event.value)&&!allTargetArt(event.value)?actingEnemyIndex(s,event.enemyTarget):null;
  const next={...s,queue,...(queueTargets?{queueTargets}:{}),...(queueEnemyTargets?{queueEnemyTargets}:{})};
  if(i===0&&s.white>0)return {...next,picker:'white',log:'次に白妙のコマンドを選ぶ。'};
  return nextAlly(next,0,now);
 }
 if(event.type!=='tick')return s;
 const elapsed=now-s.phaseAt;
 if(s.mode==='status'){
  if(elapsed<timeFor(s))return s;
  if(s.statusNext==='ally')return nextAlly(s,s.statusIndex,now);
  if(s.statusNext==='enemy')return endEnemy(s,now);
  if(s.setup&&s.hizuki<=0)return leaderDefeated(s,now);
  if(allEnemiesDefeated(s))return won(s,now);
  return nextInput(s,now);
 }

 if(s.mode==='celebrate'&&elapsed>=rankUpAfter)
  return {...s,mode:'rankUp',phaseAt:now,rankUpAt:now,log:names[s.rankActor]+'が昇段した！'};
 if(s.mode==='rankUp'&&elapsed>=(s.rankActor==='white'?whiteRankLength:rankUpLength))
  return {...s,mode:'win',phaseAt:now,log:victoryLog(s)};
 const strike=strikes[s.mode];
 if(strike&&!s.acted&&elapsed>=(s.setup?.timing?.[s.mode]?.impact??strike.impact)){
  const sword=s.mode==='attack'?SWORD_ARTS[s.swordArt]:null;
  if(sword&&!s.extraAttack)s={...s,mp:Math.max(0,s.mp-sword.cost)};
  if(hasWhite(s)&&(s.mode==='heroCast'&&s.heroArt==='heroCast'||s.mode==='spell'&&s.whiteArt==='whiteHeal')){
   const actor=party[s.queueIndex],target=s.actionTarget,art=actor==='white'?WHITE_ARTS.whiteHeal:HERO_ARTS.heroCast,key=mpKey(actor);
   if(!validPartyTarget(s,target)||s[target]>=statsFor(s,target).hp)s={...s,acted:true,log:art.name+'は使わなかった。'};
   else{
    const amount=Math.min(tsumugiHeal(statsFor(s,actor).spellPower),statsFor(s,target).hp-s[target]);
    s={...s,[target]:s[target]+amount,[key]:s[key]-art.cost,acted:true,log:art.name+'。'+names[target]+'の体力が '+amount+' 戻った。'};
   }
  }else if(hasWhite(s)&&s.mode==='spell'&&s.whiteArt==='whitePurify'){
   const target=s.actionTarget,art=WHITE_ARTS.whitePurify;
   if(!validPartyTarget(s,target)||!hasCurableAilment(battleAilments(s,target)))s={...s,acted:true,log:'清めは使わなかった。'};
   else s=allyStatus({...s,acted:true,whiteMP:s.whiteMP-art.cost,log:names[target]+'の状態異常が治った。'},target,{});
  }else if(hasWhite(s)&&s.mode==='spell'&&s.whiteArt==='whiteLullaby'){
   const art=WHITE_ARTS.whiteLullaby,hit=statusRoll(s)()<art.statusChance*(s.setup.enemy.boss?.45:1);
   s={...s,whiteMP:s.whiteMP-art.cost,acted:true,enemyAilments:hit?applyAilment(s.enemyAilments,art.ailment):s.enemyAilments,log:hit?s.setup.enemy.name+'は眠りについた。':'花眠りは効かなかった。'};
  }else if(hasWhite(s)&&s.mode==='spell'){
   const art=WHITE_ARTS[s.whiteArt]??WHITE_ARTS.spell,amount=elementalDamage(spellDamage(s.setup.white,art,s.enemyBarrier),art.element,s.setup.enemy.element,s.setup.enemy.corrupted);
   s={...s,enemy:Math.max(0,s.enemy-amount),whiteMP:s.whiteMP-art.cost,acted:true,log:art.name+'！ ダメージ '+amount+'。'+affinityNotice(art.element,s.setup.enemy)};
  }else if(hasWhite(s)&&s.mode==='paper'){
   if(s.dodged)s={...s,acted:true,log:s.setup.enemy.name+'は攻撃をかわした。'};
   else{
    const element=s.setup.white.weaponElement,amount=elementalDamage(Math.max(1,Math.floor(s.setup.white.atk/2-s.setup.enemy.def/4)),element,s.setup.enemy.element,s.setup.enemy.corrupted);
    const reduced=s.enemyGuard?Math.max(1,Math.ceil(amount*(s.enemyGuardFactor??.55))):amount;
    const dealt=s.critical?reduced*2:reduced;
    s={...s,enemy:Math.max(0,s.enemy-dealt),enemyAilments:physicalHitAilments(s.enemyAilments),acted:true,log:(s.critical?'会心の一撃！ ダメージ '+dealt+'。':'白妙の式神が'+s.setup.enemy.name+'に届いた。ダメージ '+dealt+'。')+affinityNotice(element,s.setup.enemy)};
   }
  }else if(s.setup&&s.mode==='heroCast'&&s.heroArt&&s.heroArt!=='heroCast'){
   const art=HERO_ARTS[s.heroArt];
   if(art.target==='all'&&hasFormation(s)){
    s=syncEnemy(s);
    const hitEnemyIndices=liveEnemies(s),messages=[];
    const enemies=s.enemies.map((e,i)=>{
     if(!hitEnemyIndices.includes(i))return e;
     const amount=elementalDamage(spellDamage(s.setup.hero,art,e.barrier),art.element,e.enemy.element,e.enemy.corrupted);
     messages.push(battleEnemyTargetName(s,i)+'に '+amount+' のダメージ。'+affinityNotice(art.element,e.enemy));
     return {...e,hp:Math.max(0,e.hp-amount)};
    });
    s=projectEnemy({...s,enemies,hitEnemyIndices,mp:s.mp-art.cost,acted:true,log:art.name+'！ '+messages.join(' ')},s.activeEnemyIndex);
   }else{
    const amount=elementalDamage(spellDamage(s.setup.hero,art,s.enemyBarrier),art.element,s.setup.enemy.element,s.setup.enemy.corrupted);
    s={...s,enemy:Math.max(0,s.enemy-amount),...(art.target==='all'?{hitEnemyIndices:[0]}:{}),mp:s.mp-art.cost,acted:true,log:art.name+'！ ダメージ '+amount+'。'+affinityNotice(art.element,s.setup.enemy)};
   }
  }else if(s.setup&&s.mode==='heroCast'){
   const power=s.setup.hero.spellPower??10;
   const amount=Math.min(tsumugiHeal(power),s.setup.hero.hp-s.hizuki);
   s={...s,hizuki:s.hizuki+amount,mp:s.mp-tsumugiCost,acted:true,log:'つむぎ。体力が '+amount+' 戻った。'};
  }else if(s.setup&&s.mode==='attack'&&s.attackMode==='unreachable'){
   s={...s,acted:true,log:'緋月の攻撃は届かなかった。'};
  }else if(s.setup&&s.mode==='attack'&&s.dodged){
   s={...s,acted:true,log:s.setup.enemy.name+'は攻撃をかわした。'};
  }else if(s.setup&&s.mode==='attack'){
   const element=sword?.element??s.setup.hero.weaponElement,raw=Math.max(1,Math.floor(s.setup.hero.atk/2-s.setup.enemy.def/4)),amount=elementalDamage(sword?Math.ceil(raw*sword.power):raw,element,s.setup.enemy.element,s.setup.enemy.corrupted);
   const reduced=s.enemyGuard?Math.max(1,Math.ceil(amount*(s.enemyGuardFactor??.55))):amount;
   const dealt=s.critical?reduced*2:reduced;
   s={...s,enemy:Math.max(0,s.enemy-dealt),enemyAilments:physicalHitAilments(s.enemyAilments),acted:true,log:(s.critical?'会心の一撃！ ダメージ '+dealt+'。':(s.enemyGuard?'敵が攻撃を受け止めた。':s.attackMode==='wind-blade'?'風刃が'+s.setup.enemy.name+'に届いた。':strike.hit)+' ダメージ '+dealt+'。')+affinityNotice(element,s.setup.enemy)};
  }else s={...s,enemy:Math.max(0,s.enemy-strike.damage),acted:true,log:strike.hit};
 }
 if(s.mode==='useItem'&&!s.acted&&elapsed>=405){
  const who=party[s.queueIndex],id=itemId(s.queue[s.queueIndex]),def=ITEM_DEFS[id];
  if(hasWhite(s)){
   const target=s.actionTarget,key=mpKey(target),guard=guardKey(target);
   const before={hp:s[target],mp:s[key],items:s.items,inventory:s.inventory};
   const next=canRecoverTarget(s,who,s.queue[s.queueIndex],target)?
    (def.guard||def.cure?consumeItem(before,carriedBy(who),id):useRecoveryItem(before,statsFor(s,target),id,carriedBy(who))):null;
   if(next){const hp=next.hp-before.hp,mp=next.mp-before.mp;
    s={...s,acted:true,[target]:next.hp,[key]:next.mp,inventory:next.inventory,items:next.items,[guard]:def.guard??s[guard],log:def.cure?names[target]+'の状態異常が治った。':def.guard?names[target]+'を守り札で守った。':names[target]+'の'+(hp?'体力が '+hp:'技が '+mp)+' 回復。'};
    if(def.cure)s=allyStatus(s,target,clearAilments(battleAilments(s,target),def.cure));
   }else s={...s,acted:true,log:def.name+'は使わなかった。'};
  }else if(s.setup&&s.inventory){
   const before={hp:s[who],mp:s.mp,items:s.items,inventory:s.inventory};
   const next=canRecoverTarget(s,who,s.queue[s.queueIndex],who)?(def.guard||def.cure?consumeItem(before,'hizuki',id):useRecoveryItem(before,s.setup.hero,id,'hizuki')):null;
   if(next){const hp=next.hp-before.hp,mp=next.mp-before.mp;
    s={...s,acted:true,[who]:next.hp,mp:next.mp,inventory:next.inventory,items:next.items,guardTurns:def.guard??s.guardTurns,log:def.cure?names[who]+'の状態異常が治った。':def.guard?'守り札で身を守った。':names[who]+'の'+(hp?'体力が '+hp:'技が '+mp)+' 回復。'};
    if(def.cure)s=allyStatus(s,who,clearAilments(battleAilments(s,who),def.cure));
   }else s={...s,acted:true,log:def.name+'は使わなかった。'};
  }else{
   const heal=s.items>0?Math.min(recoveryHP(id,s.setup?.hero.hp??100),(s.setup?.hero.hp??100)-s[who]):0;
   s={...s,acted:true,[who]:s[who]+heal,items:s.items-Number(heal>0),log:heal>0?names[who]+'の体力が '+heal+' 回復。':'回復団子は使わなかった。'};
  }
 }
 if(!s.acted&&['enemy','guard','whiteGuard'].includes(s.mode)){
  const guarded=s.mode!=='enemy';
  const impact=s.setup?.timing?.[s.mode]?.impact??(s.mode==='guard'?guardHitAt:s.mode==='whiteGuard'?whiteGuardHitAt:whiteIsTarget(s)?whiteHitImpact:470);
  if(elapsed>=impact){
   const target=s.enemyTarget;
   const e=s.setup?.enemy,art=s.enemyAction,kind=art?.kind??'attack',cost=art?.cost??0;
   const spend={enemyMP:Math.max(0,s.enemyMP-cost),lastEnemyKind:kind,enemyCharge:null};
   if(e&&kind==='heal'){
    const amount=enemyHealing(e,e.hp-s.enemy);
    s={...s,...spend,enemy:s.enemy+amount,enemyHealCount:s.enemyHealCount+1,acted:true,log:e.name+'の体力が '+amount+' 回復した。'};
   }else if(e&&kind==='guard'){
    s={...s,...spend,enemyGuard:true,enemyGuardFactor:art.shell?.35:.55,enemyBarrier:Boolean(art.barrier),acted:true,log:art.shell?e.name+'は甲羅に引っ込んだ。':e.name+'は身を守った。'};
   }else if(e&&kind==='charge'){
    s={...s,...spend,enemyCharge:art.heavyName,acted:true,log:e.name+'が力をためた。'};
   }else if(e&&kind==='ailment'){
    const hit=statusRoll(s)()<(art.statusChance??.5);
    s={...s,...spend,acted:true,log:hit?statusText(names[target],art.ailment):art.name+'は効かなかった。'};
    if(hit)s=allyStatus(s,target,applyAilment(battleAilments(s,target),art.ailment));
   }else{
    const physical=e?Math.max(1,Math.floor(e.atk/2-(hasWhite(s)?statsFor(s,target):s.setup.hero).def/4)):11;
    const raw=kind==='spell'?spellDamage(e,art):kind==='heavy'?Math.ceil(physical*art.multiplier):kind==='double'?Math.ceil(physical*1.5):physical;
    const recipient=hasWhite(s)?statsFor(s,target):s.setup?.hero;
    const base=incomingElementalDamage(raw,art?.element,recipient?.elementDefense,s.activeElementDefense?.[target]);
    const dodged=s.mode==='enemy'&&s.dodged;
    const reduced=s[hasWhite(s)?guardKey(target):'guardTurns']>0?Math.ceil(base*.7):base;
    let damage=Math.min(s[target],dodged?0:s.mode==='guard'?(s.setup?Math.ceil(reduced/2):guardDamage):s.mode==='whiteGuard'?(hasWhite(s)?Math.ceil(reduced/2):whiteGuardDamage):reduced);
    // Resolve the equipped wearer's one use before the ordinary KO check.
    // This state belongs to the battle, not to the persisted character.
    const lastStand=recipient?.rareEffect==='lastStand'&&s[target]>0&&damage>=s[target]&&!s.rareLastStandUsed?.[target];
    if(lastStand)damage=s[target]-1;
    const afterHP=s[target]-damage,key=mpKey(target);
    const restore=recipient?.rareEffect==='waterRestore'&&art?.element==='water'&&damage>0&&afterHP>0?Math.max(0,Math.min(2,recipient.mp-s[key])):0;
    const log=(s.mode==='whiteGuard'?'紙人形の盾が攻撃を受け止めた。':guarded?'緋月が攻撃を受け止めた。':names[target]+'が衝撃を受けた。')+'ダメージ '+damage+'。';
    const hit=hasWhite(s)&&target==='white'?names[target]+'が'+e?.name+'の攻撃を受けた。':kind==='attack'?e?.hit:e?.name+'の'+art?.name+'が当たった。';
    const impactLog=dodged?names[target]+'は攻撃をかわした。':e&&!guarded?hit+' ダメージ '+damage+'。'+(kind==='dazzle'?' '+names[target]+'は幻に惑わされた。':''):log;
    s={...s,...spend,[target]:afterHP,...(lastStand?{rareLastStandUsed:{...s.rareLastStandUsed,[target]:true}}:{}),...(restore?{[key]:s[key]+restore}:{}),acted:true,log:impactLog+(lastStand?'　石花の守り石が'+names[target]+'を守った。':restore?'　水鏡の勾玉で技が '+restore+' 回復した。':'')};
    if(damage>0&&afterHP>0){
     let row=battleAilments(s,target);
     if(kind!=='spell'&&row.sleep){row=physicalHitAilments(row);s={...s,log:s.log+' '+names[target]+'は目を覚ました。'};}
     const ailment=art?.ailment??(kind==='dazzle'?'dazzle':null);
     if(ailment&&statusRoll(s)()<(art?.statusChance??1)){row=applyAilment(row,ailment);if(kind!=='dazzle')s={...s,log:s.log+' '+statusText(names[target],ailment)};}
     s=allyStatus(s,target,row);
    }
   }
  }
 }
 s=syncEnemy(s);
 if(!Object.hasOwn(durations,s.mode)||elapsed<timeFor(s))return s;
 if(s.mode==='approach')return {...s,position:8,mode:'enter',phaseAt:now,log:'何かが道をふさいだ。'};
 if(s.mode==='enter')return nextInput(s,now,battleOpeningLog(s));
 if(s.mode==='leave')return {...start(s.originBiome),rankTrial:s.rankTrial,position:8,returnLog:s.returnLog,...(s.setup?{fieldResult:{outcome:s.exitResult,hp:s.hizuki,mp:s.mp,...(hasFormation(s)?{enemyIds:s.exitResult==='win'?s.enemies.map(e=>e.id):[]}:{}),...(hasWhite(s)?{white:{hp:s.white,mp:s.whiteMP}}:{}),...(Object.hasOwn(s.setup.vitals,'items')?{items:s.items}:{}),...(s.inventory?{inventory:s.inventory}:{})}}:{})};
 if(strike||s.mode==='prepareGuard'||s.mode==='useItem'){
  if(allEnemiesDefeated(s))return won(s,now);
  const actor=party[s.queueIndex],chance=statsFor(s,actor)?.extraAttackChance??0;
  if(!s.extraAttack&&['attack','paper'].includes(s.mode)&&s.attackMode!=='unreachable'&&chance>0&&(s.setup?.rollExtraAttack??Math.random)()<chance){
   return nextAlly(s,s.queueIndex,now,true);
  }
  return nextAlly(s,s.queueIndex+1,now);
 }
 return endEnemy(s,now);
}
export const phase=(s,now)=>Math.min(1,Math.max(0,(now-s.phaseAt)/timeFor(s)));
