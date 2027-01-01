import {HERO_ARTS} from './combat-arts.mjs?v=seaBattle1';
import {WHITE_ARTS,SWORD_ARTS} from './runtime/combat-lab/state.mjs?v=firstAwakening1';
// Short action calls are presented before contact. Result text takes over at impact.
export function battleCall(state,elapsed=Infinity){
 if(state.acted)return null;
 const {mode,setup}=state;
 if(state.extraAttack&&['attack','paper'].includes(mode))return {side:'ally',text:'九十九神が力を貸した！ 追い撃ち！'};
 if(mode==='attack')return {side:'ally',text:SWORD_ARTS[state.swordArt]?'緋月の'+SWORD_ARTS[state.swordArt].name+'！':'緋月の攻撃！'};
 if(setup?.white&&mode==='paper')return {side:'ally',text:'白妙の式神！'};
 if(setup?.white&&mode==='spell')return {side:'ally',text:state.whiteArt==='whiteHeal'?'白妙の回復術！':'白妙の'+(WHITE_ARTS[state.whiteArt]?.name??'風の術')+'！'};
 if(mode==='heroCast')return {side:'ally',text:'緋月の術「'+(HERO_ARTS[state.heroArt]?.name??'つむぎ')+'」！'};
 if(mode==='enemy'||mode==='guard'||mode==='whiteGuard'){
  const enemy=setup?.enemy;
  if(!enemy)return null;
  const art=state.enemyAction;
  if(art?.kind==='guard'||enemy.shell&&state.turn%3===0)return {side:'foe',text:enemy.name+'は身を守った！'};
  if(art?.kind==='charge')return {side:'wait',text:enemy.name+'が'+art.name+'……'};
  if(art&&art.kind!=='attack')return {side:'foe',text:enemy.name+'の'+art.name+'！'};
  if(mode==='enemy'&&elapsed<ENEMY_ANTICIPATION)return {side:'wait',text:enemy.name+(enemy.anticipation??(enemy.boss?'が水を集めている……':'が身構えた……'))};
  if(enemy.boss||enemy.attackName)return {side:'foe',text:enemy.name+'の'+(enemy.attackName??'水撃')+'！'};
  return {side:'foe',text:enemy.name+'の攻撃！'};
 }
 return null;
}

export const ENEMY_ANTICIPATION=240;
export const CRITICAL_CHANCE=.025;
export const rollBattleCritical=(random=Math.random,chance=CRITICAL_CHANCE)=>random()<chance;

// Let the result settle before handing the turn over, without moving the impact.
export function addBattleBreathingRoom(timing){
 const out={...timing};
 for(const [mode,ms] of [['attack',300],['enemy',320],['guard',320]]){
  out[mode]={...timing[mode],length:timing[mode].length+ms};
 }
 out.enemy={...out.enemy,impact:timing.enemy.impact+ENEMY_ANTICIPATION,length:out.enemy.length+ENEMY_ANTICIPATION};
 return out;
}


// The result message persists through victory and defeat, but actor parameters
// do not. During the return/escape transition even the empty frame disappears.
export function battleHudVisibility(mode){
 return {visible:mode!=='leave',vitals:!['win','lose','celebrate','rankUp','leave'].includes(mode)};
}
