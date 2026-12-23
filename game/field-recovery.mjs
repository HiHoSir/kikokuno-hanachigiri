import {itemHeal,tsumugiCost,tsumugiHeal} from '../prototypes/combat-lab/dist/state.mjs?v=doreiGuardian1';

// Both menus use the live encounter vitals. Never spend a resource for zero recovery.
export function fieldRecovery(kind,hero,vitals){
 const missing=hero.hp-vitals.hp;
 if(missing<=0)return null;
 if(kind==='items'&&vitals.items>0)return {...vitals,hp:vitals.hp+Math.min(missing,itemHeal),items:vitals.items-1};
 if(kind==='magic'&&vitals.mp>=tsumugiCost)return {...vitals,hp:vitals.hp+Math.min(missing,tsumugiHeal(hero.spellPower)),mp:vitals.mp-tsumugiCost};
 return null;
}
