// Debug settings are carried in the URL only; never mutate a player's save.
import {SEA_ENEMY_DEFS} from './sea-enemies.mjs?v=seaBattle1';
import {WIND_DISPLAY} from './enemy-models.mjs?v=seaBattle1';
import {ENEMY_SIZES} from './enemy-sizes.mjs?v=enemyRegions1';
import {ENEMIES} from './opening-encounters.mjs?v=firstAwakening1';
import {heroGrowth,heartToAdvance,battleReward,settleBattleGrowth} from './hero-growth.mjs?v=firstAwakening1';
import {travelProceeds} from './lake-economy.mjs?v=firstAwakening1';
import {evasionChance,rollBattleEvasion} from './battle-impact.mjs?v=fuujin1';
import {rollBattleCritical} from './battle-window.mjs?v=firstAwakening1';
export const DEBUG_ZONES=Object.freeze({flyingFish:'sea',seaJelly:'sea',tideSnake:'sea',waveOctopus:'sea',forestWrath:'forest-sanctum',armoredBeetle:'windfield',forestOwl:'windfield',forestSnake:'windfield',bambooMouse:'windfield',oldKodama:'windfield',mossWall:'windfield',sawaHime:'windfield',warajiSpirit:'windfield',weasel:'windfield',kite:'windfield',gecko:'windfield',hermit:'windfield',bell:'windfield',windWoman:'windfield',frog:'field',mouse:'field',crab:'field',redCrab:'clay',kodama:'field',kawahime:'field',susuki:'world',tanuki:'world',nurikabe:'world',moguri:'clay',mirrorSpirit:'field',stonePrincess:'clay',mizuchi:'lake',guardian:'clay',tengu:'windbridge'});
export const DEBUG_RANKS=Object.freeze({flyingFish:12,seaJelly:12,tideSnake:14,waveOctopus:14,forestWrath:15,armoredBeetle:14,forestOwl:14,forestSnake:14,bambooMouse:13,oldKodama:14,mossWall:15,sawaHime:14,warajiSpirit:12,weasel:10,kite:10,gecko:10,hermit:10,bell:10,windWoman:10,frog:1,mouse:1,crab:2,redCrab:7,kodama:2,kawahime:3,susuki:3,tanuki:4,nurikabe:5,moguri:6,mirrorSpirit:3,stonePrincess:7,mizuchi:5,guardian:8,tengu:11});
export const DEBUG_AREAS=Object.freeze({sea:'小船・海上','forest-sanctum':'御神木の神域',field:'山裾',world:'フィールド',clay:'粘土の洞窟',lake:'蛟の淵',windbridge:'風鳴き橋',windfield:'風鳴き地域'});
export const DEBUG_ROLLS=Object.freeze({normal:'通常の確率',hit:'必ず通常命中',critical:'次の攻撃を会心', 'foe-dodge':'敵が次の攻撃を回避','hero-dodge':'緋月が次の敵攻撃を回避'});
export const DEBUG_ARTS=Object.freeze({normal:'通常の行動',spell:'術攻撃',heal:'回復',guard:'防御',charge:'力をためる',double:'連撃',dazzle:'幻惑',poison:'毒',ailment:'状態異常'});
export const debugArtOptions=id=>['normal',...new Set([...(ENEMIES[id]?.actions??[]).map(([a])=>a.kind),...(ENEMIES[id]?.shell?['guard']:[])])];
export const isRareDebug=id=>['mirrorSpirit','stonePrincess','bell','warajiSpirit'].includes(id);
export function readDebugConfig(query){
 const p=new URLSearchParams(query);
 if(p.get('debug')!=='1'||!Object.hasOwn(ENEMIES,p.get('enemy')))return null;
 const enemy=p.get('enemy'),n=Number(p.get('rank')??DEBUG_RANKS[enemy]);
 const rank=Math.max(1,Math.min(99,Number.isFinite(n)?Math.floor(n):DEBUG_RANKS[enemy]));
 let roll=p.get('roll')??'normal';
 if(!Object.hasOwn(DEBUG_ROLLS,roll)||ENEMIES[enemy].boss&&roll==='foe-dodge')roll='normal';
 const foeArt=debugArtOptions(enemy).includes(p.get('foeArt'))?p.get('foeArt'):'normal';
 const candidate=p.get('second'),second=!SEA_ENEMY_DEFS[enemy]&&!ENEMIES[enemy].boss&&Object.hasOwn(ENEMIES,candidate)&&!SEA_ENEMY_DEFS[candidate]&&!ENEMIES[candidate].boss?candidate:null;
 return {enemy,rank,roll,foeArt,second,party:Boolean(SEA_ENEMY_DEFS[enemy])||p.get('party')==='1',promotion:p.get('promotion')==='1'&&rank<99,zone:DEBUG_ZONES[enemy]};
}
export function debugHeart(rank,promotion=false){
 let heart=0;for(let n=1;n<rank;n++)heart+=heartToAdvance(n);
 return heart+(promotion&&rank<99?heartToAdvance(rank)-1:0);
}
export function debugBattleStats(config){
 const heart=debugHeart(config.rank,config.promotion),hero=heroGrowth(heart),enemy=ENEMIES[config.enemy];
 return {hero,enemy,heart,displayHeight:ENEMY_SIZES[config.enemy]?.height??WIND_DISPLAY[config.enemy]?.height??null,heartGain:battleReward(heart,config.enemy,'win').gain,moneyGain:travelProceeds(0,config.enemy,'win').gain,
  heroDodge:evasionChance(enemy,hero),foeDodge:evasionChance(hero,enemy)};
}
export function debugLiveStats(config,state=null){
 const base=debugBattleStats(config),hero=state?.setup?.hero??base.hero;
 const vitals=state?{hp:state.hizuki,mp:state.mp,items:state.items}:{hp:hero.hp,mp:hero.mp,items:3};
 const won=state?.mode==='win'||state?.mode==='leave'&&state.exitResult==='win';
 const roster=state?.enemies?.map(e=>e.id)??config.enemy;
 const result=won?settleBattleGrowth(base.heart,roster,'win',vitals):null;
 return {...base,...(state?.enemies?{enemy:state.setup.enemy,heartGain:battleReward(base.heart,roster,'win').gain,moneyGain:travelProceeds(0,roster,'win').gain}:{}),hero:result?.hero??hero,vitals:result?.vitals??vitals,enemyHP:state?.enemy??(config.foeArt==='heal'?Math.max(1,Math.floor(base.enemy.hp*.44)):base.enemy.hp),enemyMP:state?.enemyMP??base.enemy.mp,enemyAction:state?.enemyAction?.name??''};
}
export function debugBattleRolls(config,hero,enemy,random=Math.random){
 let used=false;
 return {
  forceEnemyArt:config.foeArt!=='normal'?config.foeArt:null,initialEnemyHP:config.foeArt==='heal'?Math.max(1,Math.floor(enemy.hp*.44)):enemy.hp,
  rollCritical(attacker){
   if(config.roll==='hit')return false;
   if(!used&&config.roll==='critical'){used=true;return true;}
   if(!used&&['foe-dodge','hero-dodge'].includes(config.roll))return false;
   return rollBattleCritical(random,attacker?.criticalChance);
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
const params=c=>new URLSearchParams({enemy:c.enemy,rank:String(c.rank),roll:c.roll,foeArt:c.foeArt??'normal',promotion:c.promotion?'1':'0',...(c.second?{second:c.second}:{}),...(c.party?{party:'1'}:{})});
export const debugMenuURL=c=>'./debug.html?'+params(c)+'&v=tsukumo1';
export const debugGameURL=(c,entry='index.html')=>'./'+(entry==='qa.html'?'qa.html':'index.html')+'?debug=1&'+params(c)+'&v=tsukumo1';
