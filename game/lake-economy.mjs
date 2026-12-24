import {ITEM_NAME,OPENING_ITEMS} from './field-commands.mjs?v=mizuchiBoss1';
export const MAX_MONEY=99999;
export const DUMPLING_PRICE=8;
export const INN_PRICE=12;
const rewards=Object.freeze({frog:8,mouse:6,crab:8,susuki:9,kodama:7,kawahime:10,tanuki:13,nurikabe:14,moguri:15,mirrorSpirit:24,stonePrincess:32,mizuchi:42,guardian:58});
export function travelProceeds(money,enemy,outcome){
 const gain=outcome==='win'&&Object.hasOwn(rewards,enemy)?Math.min(MAX_MONEY-money,rewards[enemy]):0;
 return {money:money+gain,gain};
}
export function buyLakeDumpling(money,vitals){
 if(vitals.items>=OPENING_ITEMS)return {money,vitals,notice:'回復団子はこれ以上持てません。'};
 if(money<DUMPLING_PRICE)return {money,vitals,notice:'所持金が足りません。'};
 return {money:money-DUMPLING_PRICE,vitals:{...vitals,items:vitals.items+1},notice:ITEM_NAME+'をひとつ買った。'};
}
export function restAtLakeInn(money,vitals,hero,innName='湖畔の宿'){
 if(money<INN_PRICE)return {money,vitals,stayed:false,notice:'一泊'+INN_PRICE+'両だよ。今の持ち合わせじゃ足りないね。'};
 return {money:money-INN_PRICE,vitals:{...vitals,hp:hero.hp,mp:hero.mp},stayed:true,notice:INN_PRICE+'両払って休んだ。体力と技が全快した。'+innName+'が再開地点になった。'};
}
export function villagerRelief(money,vitals,hero){
 if(money>=INN_PRICE)return vitals;
 const hp=Math.max(vitals.hp,Math.ceil(hero.hp/2)),mp=Math.max(vitals.mp,Math.ceil(hero.mp/2));
 return hp===vitals.hp&&mp===vitals.mp?vitals:{...vitals,hp,mp};
}
