import {SEA_ENEMY_DEFS} from './sea-enemies.mjs?v=seaBattleTrial1';
import {FOREST_ENEMY_DEFS} from './forest-enemies.mjs';
import {WIND_ENEMY_DEFS} from './wind-enemies.mjs?v=enemyRegions1';
import {ITEM_DEFS,itemsForRegion,grantItem,countItem,BAG_LIMIT} from './inventory.mjs?v=gearExplore1';
import {ITEM_NAME,OPENING_ITEMS} from './field-commands.mjs?v=enemyRegions1';
export const MAX_MONEY=99999;
export const DUMPLING_PRICE=8;
export const INN_PRICE=12;
const rewards=Object.freeze({...Object.fromEntries(Object.entries({...WIND_ENEMY_DEFS,...FOREST_ENEMY_DEFS,...SEA_ENEMY_DEFS}).map(([id,e])=>[id,e.money])),warajiSpirit:40,frog:8,mouse:6,crab:8,redCrab:17,susuki:9,kodama:7,kawahime:10,tanuki:13,nurikabe:14,moguri:15,mirrorSpirit:24,stonePrincess:32,mizuchi:64,guardian:105,tengu:160,forestWrath:260});
export function travelProceeds(money,enemy,outcome){
 const gain=outcome==='win'?Math.min(MAX_MONEY-money,(Array.isArray(enemy)?enemy:[enemy]).reduce((sum,id)=>sum+(Object.hasOwn(rewards,id)?rewards[id]:0),0)):0;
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

// Live shop uses the shared bag. The old single-item helper is for legacy tests.
export const shopItems=(vitals,region='lake')=>itemsForRegion(region).map(([id,d])=>({id,...d,owned:countItem(vitals,'bag',id),max:BAG_LIMIT}));
export function buyShopItem(money,vitals,id,region='lake'){
 const item=shopItems(vitals,region).find(d=>d.id===id);
 if(!item||money<item.price)return {money,vitals,notice:'所持金が足りません。'};
 const next=grantItem(vitals,id);
 return next?{money:money-item.price,vitals:next,notice:item.name+'をひとつ買い、ふくろに入れた。'}:{money,vitals,notice:'ふくろがいっぱいです。'};
}
