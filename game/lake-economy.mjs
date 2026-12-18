import {ITEM_NAME,OPENING_ITEMS} from './field-commands.mjs';
export const MAX_MONEY=99999;
export const DUMPLING_PRICE=8;
const rewards=Object.freeze({frog:8,mouse:6,crab:8});
export function travelProceeds(money,enemy,outcome){
 const gain=outcome==='win'&&Object.hasOwn(rewards,enemy)?Math.min(MAX_MONEY-money,rewards[enemy]):0;
 return {money:money+gain,gain};
}
export function buyLakeDumpling(money,vitals){
 if(vitals.items>=OPENING_ITEMS)return {money,vitals,notice:'回復団子はこれ以上持てません。'};
 if(money<DUMPLING_PRICE)return {money,vitals,notice:'所持金が足りません。'};
 return {money:money-DUMPLING_PRICE,vitals:{...vitals,items:vitals.items+1},notice:ITEM_NAME+'をひとつ買った。'};
}
export function restAtLakeInn(vitals,hero){
 return {...vitals,hp:hero.hp,mp:hero.mp};
}
