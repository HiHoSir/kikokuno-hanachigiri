// Individual fixed coastal species. Sea region influences encounter
// composition only, never the strength of an existing enemy ID.
const art=(kind,name,extra={})=>Object.freeze({kind,name,...extra});
const def=e=>Object.freeze({...e,actions:Object.freeze(e.actions.map(Object.freeze))});
const spell=(name,power,base,element,cost=4)=>art('spell',name,{power,base,cost,element});
export const SEA_ENEMY_DISPLAY=Object.freeze({
 flyingFish:Object.freeze({height:1.00,shadow:[.46,.31],air:true,waterOffset:.13,water:true}),
 seaJelly:Object.freeze({height:1.28,shadow:[.44,.43],waterOffset:-.20,water:true}),
 tideSnake:Object.freeze({height:1.35,shadow:[.50,.50],waterOffset:-.15,water:true}),
 waveOctopus:Object.freeze({height:1.26,shadow:[.58,.58],waterOffset:-.13,water:true})
});
export const SEA_ENEMY_DEFS=Object.freeze({
 flyingFish:def({element:'wind',name:'飛魚妖',hp:71,mp:4,atk:48,def:15,speed:46,spellPower:14,heart:32,money:29,radius:.48,evasionBonus:.07,evasionCap:.25,actions:[[art('double','飛沫連撃'),.30],[spell('風切り',.85,3,'wind',3),.25]],approach:'飛魚妖が海面から跳び上がった。',anticipation:'がひれを広げた……',attackName:'飛び込み',hit:'飛魚妖がすばやく飛びかかった。'}),
 seaJelly:def({element:'water',name:'海月妖',hp:78,mp:22,atk:39,def:17,speed:22,spellPower:28,heart:35,money:31,radius:.48,actions:[[art('ailment','しびれの触手',{cost:4,ailment:'paralysis',statusChance:.47}),.40],[art('dazzle','海の幻',{cost:3}),.32]],approach:'海月妖がゆらりと浮かび上がった。',anticipation:'が触手を揺らした……',attackName:'触手打ち',hit:'海月妖が触手を振るった。'}),
 tideSnake:def({element:'water',name:'潮蛇',hp:103,mp:18,atk:55,def:21,speed:31,spellPower:26,heart:41,money:36,radius:.48,actions:[[art('poison','潮の毒牙',{ailment:'poison',statusChance:.56}),.42],[spell('潮の術',.90,5,'water'),.38]],approach:'波間から潮蛇が首をもたげた。',anticipation:'が口を開けた……',attackName:'噛みつき',hit:'潮蛇が鋭い牙で噛みついた。'}),
 waveOctopus:def({element:'water',name:'波蛸',hp:113,mp:10,atk:57,def:26,speed:17,spellPower:12,heart:43,money:38,radius:.54,actions:[[art('dazzle','墨吹き',{cost:3}),.44],[art('double','八本足の連撃'),.34]],approach:'船べりで波蛸が足を伸ばした。',anticipation:'が足を振り上げた……',attackName:'足打ち',hit:'波蛸が太い足を振るった。'})
});
const pool=rows=>Object.freeze(rows.map(Object.freeze));
const WEST=pool([['flyingFish',42],['seaJelly',30],['tideSnake',17],['waveOctopus',11]]);
const INNER=pool([['flyingFish',23],['seaJelly',31],['tideSnake',29],['waveOctopus',17]]);
const FIRE=pool([['flyingFish',13],['seaJelly',17],['tideSnake',37],['waveOctopus',33]]);
export function seaHabitatPool(p){return p.x>270&&p.z>90?FIRE:p.x<210?WEST:INNER;}
export function chooseSeaEnemy(p,random=Math.random){
 const pool=seaHabitatPool(p),sum=pool.reduce((a,[,n])=>a+n,0);let r=Math.min(.999999,Math.max(0,random()))*sum;
 for(const [id,n] of pool){r-=n;if(r<0)return id;}return pool.at(-1)[0];
}
