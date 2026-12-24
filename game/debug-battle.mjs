// Debug settings are carried in the URL only; never mutate a player's save.
import {ENEMY_SIZES} from './enemy-sizes.mjs?v=enemyScale1';
import {ENEMIES} from './opening-encounters.mjs?v=encounterRoster1';
import {heroGrowth,heartToAdvance,battleReward,settleBattleGrowth} from './hero-growth.mjs?v=encounterRoster1';
import {travelProceeds} from './lake-economy.mjs?v=encounterRoster1';
import {evasionChance,rollBattleEvasion} from './battle-impact.mjs?v=battleEvade1';
import {rollBattleCritical} from './battle-window.mjs?v=encounterRoster1';
export const DEBUG_ZONES=Object.freeze({frog:'field',mouse:'field',crab:'field',kodama:'field',kawahime:'field',susuki:'world',tanuki:'world',nurikabe:'world',moguri:'clay',mirrorSpirit:'field',stonePrincess:'clay',mizuchi:'lake',guardian:'clay'});
export const DEBUG_RANKS=Object.freeze({frog:1,mouse:1,crab:2,kodama:2,kawahime:3,susuki:3,tanuki:4,nurikabe:5,moguri:6,mirrorSpirit:3,stonePrincess:7,mizuchi:5,guardian:8});
export const DEBUG_AREAS=Object.freeze({field:'山裾',world:'フィールド',clay:'粘土の洞窟',lake:'蛟の淵'});
export const DEBUG_ROLLS=Object.freeze({normal:'通常の確率',hit:'必ず通常命中',critical:'次の攻撃を会心', 'foe-dodge':'敵が次の攻撃を回避','hero-dodge':'緋月が次の敵攻撃を回避'});
export const isRareDebug=id=>['mirrorSpirit','stonePrincess'].includes(id);
export function readDebugConfig(query){
 const p=new URLSearchParams(query);
 if(p.get('debug')!=='1'||!Object.hasOwn(ENEMIES,p.get('enemy')))return null;
 const enemy=p.get('enemy'),n=Number(p.get('rank')??DEBUG_RANKS[enemy]);
 const rank=Math.max(1,Math.min(99,Number.isFinite(n)?Math.floor(n):DEBUG_RANKS[enemy]));
 let roll=p.get('roll')??'normal';
 if(!Object.hasOwn(DEBUG_ROLLS,roll)||ENEMIES[enemy].boss&&roll==='foe-dodge')roll='normal';
 return {enemy,rank,roll,promotion:p.get('promotion')==='1'&&rank<99,zone:DEBUG_ZONES[enemy]};
}
export function debugHeart(rank,promotion=false){
 let heart=0;for(let n=1;n<rank;n++)heart+=heartToAdvance(n);
 return heart+(promotion&&rank<99?heartToAdvance(rank)-1:0);
}
export function debugBattleStats(config){
 const heart=debugHeart(config.rank,config.promotion),hero=heroGrowth(heart),enemy=ENEMIES[config.enemy];
 return {hero,enemy,heart,displayHeight:ENEMY_SIZES[config.enemy]?.height??null,heartGain:battleReward(heart,config.enemy,'win').gain,moneyGain:travelProceeds(0,config.enemy,'win').gain,
  heroDodge:evasionChance(enemy,hero),foeDodge:evasionChance(hero,enemy)};
}
export function debugLiveStats(config,state=null){
 const base=debugBattleStats(config),hero=state?.setup?.hero??base.hero;
 const vitals=state?{hp:state.hizuki,mp:state.mp,items:state.items}:{hp:hero.hp,mp:hero.mp,items:3};
 const won=state?.mode==='win'||state?.mode==='leave'&&state.exitResult==='win';
 const result=won?settleBattleGrowth(base.heart,config.enemy,'win',vitals):null;
 return {...base,hero:result?.hero??hero,vitals:result?.vitals??vitals,enemyHP:state?.enemy??base.enemy.hp};
}
export function debugBattleRolls(config,hero,enemy,random=Math.random){
 let used=false;
 return {
  rollCritical(){
   if(config.roll==='hit')return false;
   if(!used&&config.roll==='critical'){used=true;return true;}
   if(!used&&['foe-dodge','hero-dodge'].includes(config.roll))return false;
   return rollBattleCritical(random);
  },
  rollEvasion(attacker,defender){
   if(config.roll==='hit')return false;
   if(!used&&config.roll==='foe-dodge'&&defender===enemy){used=true;return true;}
   if(!used&&config.roll==='hero-dodge'&&defender===hero){used=true;return true;}
   if(!used&&['foe-dodge','hero-dodge'].includes(config.roll))return false;
   return rollBattleEvasion(attacker,defender,random);
  }
 };
}
const params=c=>new URLSearchParams({enemy:c.enemy,rank:String(c.rank),roll:c.roll,promotion:c.promotion?'1':'0'});
export const debugMenuURL=c=>'./debug.html?'+params(c)+'&v=enemyScale1';
export const debugGameURL=c=>'./index.html?debug=1&'+params(c)+'&v=enemyScale1';
