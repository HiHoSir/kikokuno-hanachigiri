import {FOREST_HABITAT_POOLS} from './forest-enemies.mjs?v=gearEffects1';
// Fixed rank-9–12 enemy roster. No scaling by the player's progression.
const art=(kind,name,extra={})=>Object.freeze({kind,name,...extra});
const odds=(a,p)=>Object.freeze([a,p]);
const spell=(name,power=.8,base=3,cost=3)=>art('spell',name,{power,base,cost,element:'wind'});
const heal=name=>art('heal',name,{cost:4});
const guard=(name,barrier=false)=>art('guard',name,{barrier});
const def=(e)=>Object.freeze({...e,actions:Object.freeze(e.actions)});
export const WIND_ENEMY_DEFS=Object.freeze({
 weasel:def({element:'wind',name:'鎌鼬',hp:50,mp:4,atk:40,def:11,speed:29,spellPower:8,heart:19,money:17,radius:.73,
  actions:[odds(art('double','風切り',{element:'wind'}),.30)],approach:'草が揺れ、鎌鼬が飛び出した。',anticipation:'が身を低くした……',attackName:'風切り',hit:'鎌鼬がすばやく飛びかかった。'}),
 kite:def({element:'wind',name:'潮鳶',hp:48,mp:8,atk:41,def:12,speed:27,spellPower:14,heart:20,money:19,radius:.80,
  actions:[odds(spell('羽風',.75,3),.24)],approach:'風に乗り、潮鳶が舞い降りた。',anticipation:'が翼を大きく広げた……',attackName:'急降下',hit:'潮鳶が空から飛びかかった。'}),
 gecko:def({element:'earth',name:'岩守ヤモリ',hp:64,mp:0,atk:38,def:25,speed:11,spellPower:4,heart:23,money:20,radius:.79,
  actions:[odds(guard('岩肌の構え'),.30),odds(art('charge','身をかがめる',{heavyName:'岩尾打ち'}),.20)],approach:'岩肌が動いた。岩守ヤモリだ。',anticipation:'が尾をしならせた……',attackName:'尾打ち',hit:'岩のような尾が振り下ろされた。'}),
 hermit:def({name:'宿借りの妖',hp:67,mp:0,atk:39,def:22,speed:9,spellPower:5,heart:24,money:22,radius:.78,shell:true,
  actions:[odds(guard('殻にこもる'),.22)],approach:'浜辺の大きな貝が動き出した。宿借りの妖だ。',anticipation:'がはさみを振り上げた……',attackName:'貝殻の一撃',hit:'宿借りの妖がはさみを振った。'}),
 windWoman:def({element:'wind',name:'風女',hp:57,mp:16,atk:33,def:13,speed:21,spellPower:23,heart:26,money:22,radius:.76,
  actions:[odds(heal('風の癒やし'),.62),odds(spell('風刃',.8,3),.33)],approach:'風の中から風女が現れた。',anticipation:'が袖を広げた……',attackName:'風刃',hit:'風が鋭く吹きつけた。'}),
 bell:def({element:'wind',name:'風鈴の精',hp:76,mp:20,atk:33,def:17,speed:22,spellPower:24,heart:42,money:45,radius:.70,
  actions:[odds(heal('鈴音の癒やし'),.55),odds(guard('鈴音の結界',true),.28),odds(spell('響風',.85,4),.33)],approach:'涼やかな鈴の音と共に、風鈴の精が現れた。',anticipation:'が鈴を鳴らした……',attackName:'響風',hit:'鈴の音と風が押し寄せた。'})
});
const weights=entries=>Object.freeze(entries.map(Object.freeze));
// The land corridor is transitional; the island proper favors native wind
// creatures. Shared species retain their exact fixed definitions everywhere.
const WIND_COAST_POOL=weights([['kite',57],['hermit',43]]);
// Inland rivers and the sea are distinct habitats: keep the shell dweller coastal.
const WIND_WATER_POOL=weights([['kite',57],['kawahime',43]]);
export const WIND_CORRIDOR_HABITAT_POOLS=Object.freeze({
 grass:weights([['weasel',45],['tanuki',25],['susuki',20],['windWoman',10]]),
 wood:weights([['weasel',40],['windWoman',30],['kodama',20],['tanuki',10]]),
 water:WIND_WATER_POOL,coast:WIND_COAST_POOL,
 cliff:weights([['gecko',45],['nurikabe',25],['kite',20],['windWoman',10]])
});
export const WIND_HABITAT_POOLS=Object.freeze({
 grass:weights([['weasel',60],['windWoman',20],['tanuki',10],['susuki',10]]),
 wood:weights([['weasel',40],['windWoman',40],['kodama',15],['tanuki',5]]),
 water:WIND_WATER_POOL,coast:WIND_COAST_POOL,
 cliff:weights([['gecko',50],['kite',30],['nurikabe',10],['windWoman',10]])
});
export const WIND_BELL_SITE=Object.freeze({id:'rare-wind-bell',enemy:'bell',zone:'windfield',at:Object.freeze({x:213.8,z:50.65}),radius:.60,forward:Object.freeze([-Math.SQRT1_2,-Math.SQRT1_2]),hint:'島の道祖神から北西の海を向いて歩くと、風に鈴の音が混じることがある。'});
const companions=Object.freeze({
 weasel:['gecko','susuki','weasel'],kite:['windWoman','hermit','kite'],gecko:['weasel','nurikabe'],hermit:['kite','kawahime'],windWoman:['kite','weasel'],susuki:['weasel','tanuki'],tanuki:['susuki','weasel'],kodama:['weasel','windWoman'],kawahime:['hermit','kite'],nurikabe:['gecko','kite']
});
export function windFormation(lead,habitat,joined,random=Math.random,region='wind'){
 const pools=region==='forest'?FOREST_HABITAT_POOLS:region==='corridor'?WIND_CORRIDOR_HABITAT_POOLS:WIND_HABITAT_POOLS;
 const neutral=pools[habitat]??pools.grass;
 if(!joined||!neutral.some(([id])=>id===lead)||random()>=.44)return [lead];
 // Pick from the habitat and adjacent compatible roles, fallback to same
 // species only when no mixed option belongs to this habitat.
 const legal=new Set(neutral.map(([id])=>id));
 const adjacent=(habitat==='grass'?['gecko']:habitat==='wood'?['kite']:habitat==='water'?['windWoman']:habitat==='coast'?[]:['weasel']);
 const choices=(region==='forest'?neutral.map(([id])=>id):companions[lead]??[]).filter(e=>legal.has(e)||adjacent.includes(e));
 if(!choices.length)return [lead,lead];
 return [lead,choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))]];
}
