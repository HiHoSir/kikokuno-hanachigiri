// Repeatable planning probe for the fixed Forest Wrath stats. It drives the
// actual battle reducer, not a separate damage approximation. No game saves.
import {start,dispatch,battleActionAllowed} from '../game/runtime/combat-lab/state.mjs';
import {ENEMIES} from '../game/opening-encounters.mjs';
import {debugHeart} from '../game/debug-battle.mjs';
import {heroGrowth} from '../game/hero-growth.mjs';
import {shirotaeGrowth,shirotaeHeartToAdvance} from '../game/shirotae-growth.mjs';
import {equipmentEmpty,grantEquipment,selectEquipment,equippedActor,GEAR_GOODS} from '../game/equipment.mjs';
import {rollBattleCritical} from '../game/battle-window.mjs';
import {rollBattleEvasion} from '../game/battle-impact.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const enemy={...ENEMIES.forestWrath,...Object.fromEntries(['hp','atk','def','spellPower'].flatMap(k=>process.env['BOSS_'+k.toUpperCase()]?[ [k,Number(process.env['BOSS_'+k.toUpperCase()])] ]:[]))};
const loadouts={
 bridge:[['tachi','hizuki'],['platedWear','hizuki'],['platedHands','hizuki'],['legWraps','hizuki'],['silkPaper','shirotae'],['windMiko','shirotae'],['silkKnot','shirotae'],['clothTabi','shirotae']],
 forest:[['greatTachi','hizuki'],['steelArmor','hizuki'],['steelHands','hizuki'],['leatherTabi','hizuki'],['goldPaper','shirotae'],['silkMiko','shirotae'],['wovenBrace','shirotae'],['legWraps','shirotae']]
};
function stats(r,w,kind){let eq=equipmentEmpty();for(const [id,actor]of loadouts[kind]){eq=grantEquipment(eq,id);assert.ok(eq,id);eq=selectEquipment(eq,GEAR_GOODS.find(g=>g.id===id).slot,id,actor);}let h=0;for(let i=1;i<w;i++)h+=shirotaeHeartToAdvance(i);return [equippedActor(heroGrowth(debugHeart(r)),eq,'hizuki'),equippedActor(shirotaeGrowth(h),eq,'shirotae')];}
function rand(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const tick=s=>dispatch(s,{type:'tick'},s.phaseAt+10000);
function trial(hero,white,seed,prepared,fire=false){
 const random=rand(seed);
 const inventory={bag:{},held:{hizuki:prepared?{medicine:3,spiritWater:2}:{},shirotae:prepared?{medicine:3,spiritWater:2}:{},ainagi:{}}};
 const setup={hero,white,vitals:{hp:hero.hp,mp:hero.mp,items:0,inventory},whiteVitals:{hp:white.hp,mp:white.mp},enemy,rollEnemyAction:random,rollAilment:random,rollCritical:a=>rollBattleCritical(random,a?.criticalChance),rollEvasion:(a,b)=>rollBattleEvasion(a,b,random)};
 let s=tick(dispatch(start(),{type:'encounter',setup},0));
 let actions=0,heals=0,guards=0;
 const cmd=(value,target)=>{assert.ok(battleActionAllowed(s,value,target),value+' '+target+' '+s.picker);s=dispatch(s,{type:'action',value,target},s.phaseAt+1);actions++;};
 for(let i=0;i<50;i++){
  if(['win','lose'].includes(s.mode))return {win:s.mode==='win',turn:s.turn+1,heals,guards,hp:s.hizuki,white:s.white,mp:s.mp,whiteMP:s.whiteMP};
  assert.equal(s.mode,'ready');
  const target=s.turn%2===0||s.white<=0?'hizuki':'white';
  for(const [actor,key,max,mpKey]of [['hizuki','hizuki',hero.hp,'mp'],['white','white',white.hp,'whiteMP']]){
   if(s.picker!==actor)continue;
   const heal=actor==='hizuki'?'heroCast':'whiteHeal';
   const injured=s.hizuki<hero.hp*.48?'hizuki':s.white>0&&s.white<white.hp*.42?'white':null;
   // Defend the likely charge target. Other member can heal or keep attacking.
   if(prepared&&s.enemyCharge&&target===actor){cmd(actor==='white'?'whiteGuard':'guard');guards++;}
   else if(prepared&&injured&&battleActionAllowed(s,'item:medicine',injured)){cmd('item:medicine',injured);heals++;}
   else if(prepared&&injured&&battleActionAllowed(s,heal,injured)){cmd(heal,injured);heals++;}
   else if(actor==='white'&&fire&&s.whiteMP>=17&&battleActionAllowed(s,'whiteFire'))cmd('whiteFire'); // keep one heal in reserve
   else if(actor==='white'&&battleActionAllowed(s,'spell'))cmd('spell');
   else if(prepared&&actor==='white'&&s[mpKey]<4&&battleActionAllowed(s,'item:spiritWater','white')){cmd('item:spiritWater','white');}
   else cmd(actor==='hizuki'?'attack':'paper');
  }
  for(let n=0;!['ready','win','lose'].includes(s.mode)&&n<50;n++)s=tick(s);
 }
 return {win:false,turn:50,heals,guards,hp:s.hizuki,white:s.white,mp:s.mp,whiteMP:s.whiteMP};
}
export function forestBalanceProbe(rank,kind,prepared,N=200,{whiteRank=Math.max(7,rank-2),fire=false}={}){
 const [hero,white]=stats(rank,whiteRank,kind),trials=Array.from({length:N},(_,i)=>trial(hero,white,Math.imul(i+1,2654435761),prepared,fire)),wins=trials.filter(t=>t.win),avg=k=>wins.length?+(wins.reduce((a,t)=>a+t[k],0)/wins.length).toFixed(1):null;
 return {rank,whiteRank,kind,policy:(prepared?'guard/heal':'attack only')+(fire?' + fire':''),wins:wins.length,of:N,rounds:avg('turn'),heals:avg('heals'),guards:avg('guards'),hp:avg('hp'),whiteHp:avg('white')};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(JSON.stringify({boss:{hp:enemy.hp,atk:enemy.atk,def:enemy.def,spellPower:enemy.spellPower}}));
 for(const rank of [11,13,15,17,20])for(const kind of ['bridge','forest'])for(const prepared of [false,true])console.log(JSON.stringify(forestBalanceProbe(rank,kind,prepared)));
}
