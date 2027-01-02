import {useRecoveryItem,ITEM_DEFS,recoveryHP} from './inventory.mjs?v=earlyRecovery1';
import {tsumugiCost,tsumugiHeal} from './runtime/combat-lab/state.mjs?v=earlyRecovery1';

// Both menus use the live encounter vitals. Never spend a resource for zero recovery.
export function fieldRecovery(kind,hero,vitals,location='hizuki'){
 const id=kind==='items'?'dumpling':kind;
 if(Object.hasOwn(ITEM_DEFS,id)){if(!vitals.inventory&&id==='dumpling'&&location==='hizuki')return vitals.hp<hero.hp&&vitals.items>0?{...vitals,hp:Math.min(hero.hp,vitals.hp+recoveryHP(id,hero.hp)),items:vitals.items-1}:null;return useRecoveryItem(vitals,hero,id,location);}
 const missing=hero.hp-vitals.hp;
 if(missing<=0)return null;
 if(kind==='magic'&&vitals.mp>=tsumugiCost)return {...vitals,hp:vitals.hp+Math.min(missing,tsumugiHeal(hero.spellPower)),mp:vitals.mp-tsumugiCost};
 return null;
}

