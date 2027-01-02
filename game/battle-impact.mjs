import {enemyArtAttacks} from './combat-arts.mjs?v=gearEffects1';
// Start from the approved trial's 8% evasion rate. Speed difference matters,
// but even a fast opponent cannot turn a fight into repeated empty turns.
export function evasionChance(attacker,defender){
 if(defender?.boss)return 0; // Large guardian bodies do not sidestep.
 const a=Number.isFinite(attacker?.speed)?attacker.speed:13,d=Number.isFinite(defender?.speed)?defender.speed:13;
 // Explicit enemy traits can opt into a wider evasion band. Keep ordinary
 // enemies and allies on the original 3–13% band.
 const bonus=Number.isFinite(defender?.evasionBonus)?defender.evasionBonus:0;
 const cap=Math.max(.03,Math.min(.5,Number.isFinite(defender?.evasionCap)?defender.evasionCap:.13));
 return Math.max(.03,Math.min(cap,.08+(d-a)*.003+bonus));
}
export const rollBattleEvasion=(attacker,defender,random=Math.random)=>random()<evasionChance(attacker,defender);
export const BATTLE_SE=Object.freeze({
 hit:{file:'battle-hit.mp3',lead:95,gain:.80},
 dodge:{file:'battle-dodge.mp3',lead:120,gain:.75},
 critical:{file:'battle-critical.mp3',lead:100,gain:.90},
 guard:{file:'battle-guard.mp3',lead:35,gain:.82}
});
// Outcome is chosen once when an action starts; no hit/guard cue for an
// enemy's empty shell turn. The recorded clip onset leads the existing hit.
export function battleImpactCue(state,timing){
 const m=state.mode,white=Boolean(state.setup?.white);
 if(m==='attack'&&state.attackMode==='unreachable')return null;
 if(state.acted||!['attack','enemy','guard','heroCast',...(white?['paper','spell','whiteGuard']:[])].includes(m)||!Number.isFinite(timing[m]?.impact))return null;
 if(m==='heroCast'&&(!state.heroArt||state.heroArt==='heroCast')||m==='spell'&&['whiteHeal','whitePurify','whiteLullaby'].includes(state.whiteArt))return null;
 if(['enemy','guard','whiteGuard'].includes(m)&&(!enemyArtAttacks(state.enemyAction)||state.setup?.enemy.shell&&state.turn%3===0))return null;
 const id=state.dodged?'dodge':['guard','whiteGuard'].includes(m)?'guard':['attack','paper'].includes(m)&&state.critical?'critical':'hit';
 const impact=timing[m].impact;
 return {id,start:impact-BATTLE_SE[id].lead,impact};
}
export function dodgeEnvelope(elapsed,impact){
 const u=(elapsed-impact+140)/400;
 return u>0&&u<1?Math.sin(Math.PI*u):0;
}

