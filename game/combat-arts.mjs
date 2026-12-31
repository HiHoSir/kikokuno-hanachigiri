import {SEA_ENEMY_DEFS} from './sea-enemies.mjs?v=seaBattleTrial1';
import {FOREST_ENEMY_DEFS} from './forest-enemies.mjs';
import {WIND_ENEMY_DEFS} from './wind-enemies.mjs?v=enemyRegions1';
// Shared technique economy and spell power, for allies and yokai.
export const HERO_ARTS=Object.freeze({
 heroCast:Object.freeze({name:'つむぎ',kind:'heal',cost:5,rank:1}),
 flowerBlade:Object.freeze({name:'花刃',kind:'spell',cost:4,rank:1,power:.6,base:3}),
 flowerStorm:Object.freeze({name:'花嵐',kind:'spell',target:'all',cost:8,rank:5,power:.50,base:2})
});
export const artAvailable=(actor,mp,id)=>Boolean(HERO_ARTS[id]&&mp>=HERO_ARTS[id].cost&&(actor.level??1)>=HERO_ARTS[id].rank);
export const spellHealing=(power=10,base=8,scale=.5)=>Math.max(1,base+Math.floor(Math.max(0,power)*scale));
export const spellDamage=(actor,art,barrier=false)=>Math.max(1,Math.ceil((art.base+Math.floor(Math.max(0,actor.spellPower??10)*art.power))*(barrier?.65:1)));
const action=(kind,name,extra={})=>Object.freeze({kind,name,...extra});
const heal=(name)=>action('heal',name,{cost:4});
const spell=(name,power=.85,base=2,element)=>action('spell',name,{cost:3,power,base,...(element?{element}:{})});
const guard=(name,barrier=false)=>action('guard',name,{barrier});
const charge=(name,heavyName)=>action('charge',name,{heavyName});
export const ATTACK=action('attack','攻撃');
const values=Object.freeze({
 warajiSpirit:{mp:0,spellPower:5,actions:[[action('double','駆け足'),.30]]},
 frog:{mp:0,spellPower:2,actions:[]},
 mouse:{mp:0,spellPower:2,actions:[]},
 susuki:{mp:4,spellPower:5,actions:[[action('double','穂の連撃'),.28]]},
 crab:{mp:0,spellPower:3,actions:[]},
 redCrab:{mp:0,spellPower:4,actions:[]},
 kodama:{mp:8,spellPower:9,actions:[[heal('根の癒やし'),.65],[spell('葉の舞',.85,2,'wood'),.18]]},
 kawahime:{mp:12,spellPower:13,actions:[[heal('水の癒やし'),.75],[spell('水の術',.85,2,'water'),.36]]},
 tanuki:{mp:6,spellPower:8,actions:[[action('dazzle','化かしの葉',{cost:3}),.34]]},
 nurikabe:{mp:0,spellPower:4,actions:[[guard('岩の構え'),.32],[charge('力をためる','岩押し'),.25]]},
 moguri:{mp:0,spellPower:5,actions:[[guard('土の中に身を隠す'),.35]]},
 mirrorSpirit:{mp:12,spellPower:16,actions:[[guard('水鏡の結界',true),.35],[spell('水鏡の波',.85,2,'water'),.42]]},
 stonePrincess:{mp:12,spellPower:17,actions:[[heal('石花の癒やし'),.65],[spell('石花の舞',.85,2,'earth'),.35],[guard('石花の結界',true),.23]]},
 mizuchi:{mp:12,spellPower:18,actions:[[heal('水の癒やし'),.55],[charge('水を集める','大水撃'),.25],[spell('水撃',.85,2,'water'),.22]]},
 forestWrath:{mp:28,spellPower:50,actions:[[charge('根に力を集める','大樹の一撃'),.34],[spell('荒ぶる枝葉',.92,5,'wood'),.37],[guard('古木の構え',true),.21]]},
 tengu:{mp:20,spellPower:24,actions:[[charge('風を集める','烈風'),.33],[spell('風刃',.9,5,'wind'),.34],[guard('風の結界',true),.18]]},
 guardian:{mp:8,spellPower:14,actions:[[charge('鈴に力を込める','地鳴り'),.40],[guard('大地の構え'),.25]]}
});
export const enemyArts=id=>values[id]??((FOREST_ENEMY_DEFS[id]??WIND_ENEMY_DEFS[id]??SEA_ENEMY_DEFS[id])&&(({mp,spellPower,actions})=>({mp,spellPower,actions}))(FOREST_ENEMY_DEFS[id]??WIND_ENEMY_DEFS[id]??SEA_ENEMY_DEFS[id]))??{mp:0,spellPower:0,actions:[]};
export const enemyArtAttacks=art=>!art||['attack','spell','heavy','double','dazzle','poison'].includes(art.kind);
export const enemyArtName=art=>art?.name??'攻撃';
export function chooseEnemyArt(enemy,state,random=Math.random){
 if(!enemy)return ATTACK;
 if(state.enemyCharge)return action('heavy',state.enemyCharge,{multiplier:1.6,...(enemy.element?{element:enemy.element}:{})});
 if(enemy.shell&&state.turn%3===0)return action('guard','甲羅', {shell:true});
 const forced=state.turn===0&&state.setup?.forceEnemyArt;
 if(forced){const special=enemy.actions?.find(([a])=>a.kind===forced)?.[0];if(special&&(!special.cost||state.enemyMP>=special.cost))return special;}
 for(const [art,chance] of enemy.actions??[]){
  if(art.cost>(state.enemyMP??0))continue;
  if(art.kind==='heal'&&(state.enemy>enemy.hp*.45||state.enemyHealCount>=2||state.lastEnemyKind==='heal'))continue;
  if(['guard','charge','dazzle','ailment'].includes(art.kind)&&state.lastEnemyKind===art.kind)continue;
  if(random()<chance)return art;
 }
 return ATTACK;
}
export function enemyHealing(enemy,missing){
 return Math.min(missing,Math.ceil(enemy.hp*.25),spellHealing(enemy.spellPower));
}
