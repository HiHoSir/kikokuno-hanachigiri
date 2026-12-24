import {ITEM_DEFS,canUseItem,useRecoveryItem,consumeItem,migrateInventory} from '../../../game/inventory.mjs?v=treasure1';
import {HERO_ARTS,artAvailable,spellDamage,spellHealing,chooseEnemyArt,enemyArtAttacks,enemyHealing} from '../../../game/combat-arts.mjs?v=battleArts1';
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
export const itemHeal=25;
export const tsumugiCost=5;
export const tsumugiHeal=spellHealing;
const isItem=command=>command==='itemH'||command==='itemW'||typeof command==='string'&&command.startsWith('item:')&&Object.hasOwn(ITEM_DEFS,command.slice(5));
const itemId=command=>command?.startsWith('item:')?command.slice(5):'dumpling';
export const availableItems=s=>Math.max(0,s.items-(s.mode==='ready'&&s.picker==='white'&&isItem(s.queue[0])?1:0));
const party=['hizuki','white'],names={hizuki:'緋月',white:'白妙'};
const strikes={
 ...actions,attack:{impact:slashHitAt,damage:35,start:'緋月が踏み込む。',hit:'緋月の一太刀。'},
 spell:{impact:1660,damage:48,start:'白妙が術を結ぶ。',hit:'白妙の術が土鈴の番人に届いた。'}
};
const durations={approach:900,enter:720,attack:slashLength,spell:2440,heroCast:length,paper:length,prepareGuard:240,
 useItem:760,guard:guardLength,whiteGuard:whiteGuardLength,enemy:740,leave:620};
const timeFor=s=>s.setup?.timing?.[s.mode]?.length??(whiteIsTarget(s)?whiteEnemyLength:(durations[s.mode]||1));

export const start=(biome='grass')=>({biome,originBiome:biome,position:0,mode:'field',phaseAt:0,
 victoryAt:null,boss:false,items:2,rankTrial:'',rankActor:'',rankUpAt:null,enemy:100,hizuki:100,white:100,turn:0,log:'',returnLog:'',
 picker:'',queue:[null,null],queueIndex:-1,acted:false,dodged:false,enemyTarget:'',enemyMP:0,enemyGuard:false,enemyGuardFactor:.55,enemyBarrier:false,enemyCharge:null,enemyHealCount:0,lastEnemyKind:null,enemyAction:null,heroArt:null,heroDazzle:0,guardTurns:0});

function nextInput(s,now,log=s.log){
 return {...s,mode:s.hizuki||s.white?'ready':'lose',phaseAt:now,
   picker:s.hizuki>0?'hizuki':s.white>0?'white':'',queue:[null,null],queueIndex:-1,acted:false,dodged:false,enemyTarget:'',log};
}
function endEnemy(s,now){return nextInput({...s,turn:s.turn+1,guardTurns:Math.max(0,s.guardTurns-1),heroDazzle:Math.max(0,s.heroDazzle-1)},now);}
function enemyTurn(s,now){
 const preferred=s.turn%2===0?'hizuki':'white';
 const enemyTarget=s[preferred]>0?preferred:party.find(p=>s[p]>0);
 if(!enemyTarget)return endEnemy(s,now);
 const defend=s.queue[party.indexOf(enemyTarget)];
 const mode=defend==='guard'||defend==='whiteGuard'?defend:'enemy';
 const log=mode==='whiteGuard'?'白妙が紙人形の盾を張る。':mode==='guard'?'緋月が攻撃に備える。':(s.setup?.enemy.name??'土鈴の番人')+'は'+names[enemyTarget]+'に狙いを定めた。';
 const enemyAction=s.setup?chooseEnemyArt(s.setup.enemy,s,s.setup.rollEnemyAction):null;
 const dodged=Boolean(mode==='enemy'&&enemyArtAttacks(enemyAction)&&enemyAction?.kind!=='spell'&&s.setup?.rollEvasion?.(s.setup.enemy,s.setup.hero));
 return {...s,mode,phaseAt:now,enemyTarget,acted:false,dodged,log,enemyAction,enemyGuard:false,enemyGuardFactor:.55,enemyBarrier:false};
}
function nextAlly(s,i,now){
 while(i<party.length&&(!s.queue[i]||s[party[i]]<=0))i++;
 if(i>=party.length)return enemyTurn(s,now);
 const command=s.queue[i],heroArt=s.setup&&i===0?HERO_ARTS[command]:null,strike=heroArt?strikes.heroCast:strikes[command],item=isItem(command);
 const critical=command==='attack'&&s.setup?.rollCritical?.()===true;
 const dodged=Boolean(command==='attack'&&!critical&&(s.setup?.rollEvasion?.(s.setup.hero,s.setup.enemy)||(s.heroDazzle>0&&(s.setup?.rollEnemyAction??Math.random)()<.25)));
 return {...s,heroArt:heroArt?command:null,mode:heroArt?'heroCast':strike?command:item?'useItem':'prepareGuard',phaseAt:now,queueIndex:i,picker:'',acted:false,dodged,critical,
  log:strike?(s.setup?.timing?.[command]?.start??strike.start):names[party[i]]+(item?'が'+ITEM_DEFS[itemId(command)].name+'を取り出した。':'が防御に構えた。')};
}
const victoryLog=s=>(s.setup?.enemy.name??'土鈴の番人')+'は改心した。';
function won(s,now){
 const rankActor=party.includes(s.rankTrial)&&s[s.rankTrial]>0?s.rankTrial:'';
 return {...s,mode:rankActor?'celebrate':'win',rankActor,rankTrial:'',victoryAt:now,phaseAt:now,
  log:victoryLog(s),picker:'',queue:[null,null],enemyTarget:''};
}

export function dispatch(s,event,now){
 if(event.type==='rankTrial'&&s.mode==='field')return {...s,rankTrial:party.includes(event.value)?event.value:''};
 if(event.type==='biome'&&['field','ready','win'].includes(s.mode)&&Object.hasOwn(biomes,event.value)){
  if(event.value===s.biome)return s;
  return s.mode==='field'?{...start(event.value),rankTrial:s.rankTrial}:{...s,biome:event.value};
 }
 if(event.type==='encounter'&&s.mode==='field'){
  if(event.setup){
   const {setup}=event,enemy=setup.enemy;
   return {...start(s.biome),setup,boss:enemy.boss===true,mode:'enter',phaseAt:now,log:enemy.approach,hizuki:setup.vitals.hp,mp:setup.vitals.mp,enemy:Math.max(1,Math.min(enemy.hp,setup.initialEnemyHP??enemy.hp)),white:0,items:setup.vitals.items??0,...(setup.vitals.inventory?{inventory:migrateInventory(setup.vitals).inventory}:{}),enemyMP:enemy.mp??0};
  }
  if(event.bossIntroDone)return nextInput({...start(s.biome),rankTrial:s.rankTrial,position:s.position,boss:true},now,'土鈴の番人と対峙した。');
  const immediate=event.atPosition||s.position===8;
  return {...start(s.biome),rankTrial:s.rankTrial,mode:immediate?'enter':'approach',position:s.position,phaseAt:now,log:immediate?'何かが道をふさいだ。':'緋月が街道を進む。'};
 }
 if(event.type==='flee'&&s.mode==='ready'&&!s.boss)return {...s,mode:'leave',exitResult:'flee',picker:'',queue:[null,null],phaseAt:now,log:'',returnLog:'戦闘から逃走し、元の場所へ戻った。'};
 if(event.type==='leave'&&['win','lose'].includes(s.mode))return {...s,mode:'leave',exitResult:s.mode,picker:'',queue:[null,null],phaseAt:now,log:'',returnLog:s.mode==='win'?'戦闘を終え、元の場所へ戻った。':'元の場所へ戻った。'};
 if(event.type==='chooseBack'&&s.mode==='ready'&&s.picker==='white'&&s.hizuki>0&&s.queue[0])
  return {...s,picker:'hizuki',queue:[null,null],log:'緋月のコマンドを選び直す。'};
 if(event.type==='action'&&s.mode==='ready'&&((turnChoices[s.picker]||[]).includes(event.value)||s.setup&&s.picker==='hizuki'&&typeof event.value==='string'&&event.value.startsWith('item:')&&isItem(event.value))&&s[s.picker]>0){
  if(isItem(event.value)&&(s.setup?(!canUseItem({...s,hp:s.hizuki},s.setup.hero,itemId(event.value),'hizuki',true)||itemId(event.value)==='guardCharm'&&s.guardTurns>0):(availableItems(s)===0||s[s.picker]>=100)))return s;
  if(HERO_ARTS[event.value]&&(!s.setup?event.value!=='heroCast':!artAvailable(s.setup.hero,s.mp,event.value)||event.value==='heroCast'&&s.hizuki>=s.setup.hero.hp))return s;
  const i=party.indexOf(s.picker),queue=s.queue.slice();queue[i]=event.value;
  if(i===0&&s.white>0)return {...s,queue,picker:'white',log:'次に白妙のコマンドを選ぶ。'};
  return nextAlly({...s,queue},0,now);
 }
 if(event.type!=='tick')return s;
 const elapsed=now-s.phaseAt;
 if(s.mode==='celebrate'&&elapsed>=rankUpAfter)
  return {...s,mode:'rankUp',phaseAt:now,rankUpAt:now,log:names[s.rankActor]+'が昇段した！'};
 if(s.mode==='rankUp'&&elapsed>=(s.rankActor==='white'?whiteRankLength:rankUpLength))
  return {...s,mode:'win',phaseAt:now,log:victoryLog(s)};
 const strike=strikes[s.mode];
 if(strike&&!s.acted&&elapsed>=(s.setup?.timing?.[s.mode]?.impact??strike.impact)){
  if(s.setup&&s.mode==='heroCast'&&s.heroArt&&s.heroArt!=='heroCast'){
   const art=HERO_ARTS[s.heroArt],amount=spellDamage(s.setup.hero,art,s.enemyBarrier);
   s={...s,enemy:Math.max(0,s.enemy-amount),mp:s.mp-art.cost,acted:true,log:art.name+'！ ダメージ '+amount+'。'};
  }else if(s.setup&&s.mode==='heroCast'){
   const power=s.setup.hero.spellPower??10;
   const amount=Math.min(tsumugiHeal(power),s.setup.hero.hp-s.hizuki);
   s={...s,hizuki:s.hizuki+amount,mp:s.mp-tsumugiCost,acted:true,log:'つむぎ。体力が '+amount+' 戻った。'};
  }else if(s.setup&&s.mode==='attack'&&s.dodged){
   s={...s,acted:true,log:s.setup.enemy.name+'は攻撃をかわした。'};
  }else if(s.setup&&s.mode==='attack'){
   const amount=Math.max(1,Math.floor(s.setup.hero.atk/2-(s.setup.enemy.def)/4));
   const reduced=s.enemyGuard?Math.max(1,Math.ceil(amount*(s.enemyGuardFactor??.55))):amount;
   const dealt=s.critical?reduced*2:reduced;
   s={...s,enemy:Math.max(0,s.enemy-dealt),acted:true,log:s.critical?'会心の一撃！ ダメージ '+dealt+'。':(s.enemyGuard?'敵が攻撃を受け止めた。':strike.hit)+' ダメージ '+dealt+'。'};
  }else s={...s,enemy:Math.max(0,s.enemy-strike.damage),acted:true,log:strike.hit};
 }
 if(s.mode==='useItem'&&!s.acted&&elapsed>=405){
  const who=party[s.queueIndex],id=itemId(s.queue[s.queueIndex]),def=ITEM_DEFS[id];
  if(s.setup&&s.inventory){
   const before={hp:s[who],mp:s.mp,items:s.items,inventory:s.inventory};
   const next=def.guard?consumeItem(before,'hizuki',id):useRecoveryItem(before,s.setup.hero,id,'hizuki');
   if(next){const hp=next.hp-before.hp,mp=next.mp-before.mp;
    s={...s,acted:true,[who]:next.hp,mp:next.mp,inventory:next.inventory,items:next.items,guardTurns:def.guard??s.guardTurns,log:def.guard?'守り札で身を守った。':names[who]+'の'+(hp?'体力が '+hp:'技が '+mp)+' 回復。'};
   }else s={...s,acted:true,log:def.name+'は使わなかった。'};
  }else{
   const heal=s.items>0?Math.min(itemHeal,(s.setup?.hero.hp??100)-s[who]):0;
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
   }else{
    const physical=e?Math.max(1,Math.floor(e.atk/2-s.setup.hero.def/4)):11;
    const base=kind==='spell'?spellDamage(e,art):kind==='heavy'?Math.ceil(physical*art.multiplier):kind==='double'?Math.ceil(physical*1.5):physical;
    const dodged=s.mode==='enemy'&&s.dodged;
    const reduced=s.guardTurns>0?Math.ceil(base*.7):base;
    const damage=Math.min(s[target],dodged?0:s.mode==='guard'?(s.setup?Math.ceil(reduced/2):guardDamage):s.mode==='whiteGuard'?whiteGuardDamage:reduced);
    const log=(s.mode==='whiteGuard'?'紙人形の盾が攻撃を受け止めた。':guarded?'緋月が攻撃を受け止めた。':names[target]+'が衝撃を受けた。')+'ダメージ '+damage+'。';
    const hit=kind==='attack'?e?.hit:e?.name+'の'+art?.name+'が当たった。';
    s={...s,...spend,[target]:s[target]-damage,heroDazzle:kind==='dazzle'&&!dodged?3:s.heroDazzle,acted:true,log:dodged?names[target]+'は攻撃をかわした。':e&&!guarded?hit+' ダメージ '+damage+'。'+(kind==='dazzle'?' 緋月は幻に惑わされた。':''):log};
   }
  }
 }
 if(!Object.hasOwn(durations,s.mode)||elapsed<timeFor(s))return s;
 if(s.mode==='approach')return {...s,position:8,mode:'enter',phaseAt:now,log:'何かが道をふさいだ。'};
 if(s.mode==='enter')return nextInput(s,now,s.setup?.enemy.approach??'土鈴の番人が現れた。');
 if(s.mode==='leave')return {...start(s.originBiome),rankTrial:s.rankTrial,position:8,returnLog:s.returnLog,...(s.setup?{fieldResult:{outcome:s.exitResult,hp:s.hizuki,mp:s.mp,...(Object.hasOwn(s.setup.vitals,'items')?{items:s.items}:{}),...(s.inventory?{inventory:s.inventory}:{})}}:{})};
 if(strike||s.mode==='prepareGuard'||s.mode==='useItem')return s.enemy<=0?won(s,now):nextAlly(s,s.queueIndex+1,now);
 return endEnemy(s,now);
}
export const phase=(s,now)=>Math.min(1,Math.max(0,(now-s.phaseAt)/timeFor(s)));
