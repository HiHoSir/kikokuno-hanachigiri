// Shizukumori species are separate enemies; the familiar species keep their
// original parameters in every region. Shared mesh/rig, distinct color grade.
const art=(kind,name,extra={})=>Object.freeze({kind,name,...extra});
const def=e=>Object.freeze({...e,actions:Object.freeze(e.actions.map(Object.freeze))});
const spell=(name,power,base,element)=>art('spell',name,{power,base,cost:4,element});
const model=(source,tint)=>Object.freeze({source,tint:Object.freeze(tint)});
export const FOREST_FAUNA_DISPLAY=Object.freeze({
 armoredBeetle:Object.freeze({height:.98,shadow:[.54,.39]}),
 forestOwl:Object.freeze({height:1.56,shadow:[.36,.28]}),
 forestSnake:Object.freeze({height:1.08,shadow:[.61,.45]})
});
export const FOREST_MODEL_VARIANTS=Object.freeze({
 bambooMouse:model('mouse',[.66,1.17,.68]),
 oldKodama:model('kodama',[.69,.89,.40]),
 mossWall:model('nurikabe',[.58,.91,.57]),
 sawaHime:model('kawahime',[.63,1.13,1.04])
});
export const FOREST_ENEMY_DEFS=Object.freeze({
 armoredBeetle:def({element:'earth',name:'鎧甲虫',hp:108,mp:0,atk:58,def:32,speed:14,spellPower:5,heart:42,money:36,radius:.79,shell:true,
 actions:[[art('guard','甲殻の構え'),.24],[art('charge','角に力を込める',{heavyName:'角突き'}),.28],[art('ailment','しびれの粉',{ailment:'paralysis',statusChance:.40}),.17]],approach:'朽ち木のそばから鎧甲虫が這い出した。',anticipation:'が角を振り上げた……',attackName:'角突き',hit:'鎧甲虫が角で突いた。'}),
 forestOwl:def({element:'wind',name:'森梟',hp:83,mp:24,atk:46,def:18,speed:36,spellPower:31,heart:41,money:35,radius:.74,
 actions:[[spell('木枯らし',.90,5,'wind'),.45],[art('ailment','眠りの声',{cost:5,ailment:'sleep',statusChance:.50}),.32],[art('dazzle','夜目の幻',{cost:3}),.25]],approach:'枝が揺れ、森梟が舞い降りた。',anticipation:'が翼を広げた……',attackName:'翼打ち',hit:'森梟が羽ばたいた。'}),
 forestSnake:def({name:'青蛇',hp:89,mp:0,atk:56,def:21,speed:31,spellPower:7,heart:39,money:32,radius:.86,
 actions:[[art('poison','毒牙',{ailment:'poison',statusChance:.65}),.42],[art('double','蛇の連撃'),.32]],approach:'落ち葉の間から青蛇が姿を現した。',anticipation:'が首をもたげた……',attackName:'噛みつき',hit:'青蛇が鋭く噛みついた。'}),
 bambooMouse:def({name:'竹ねずみ',hp:69,mp:6,atk:51,def:14,speed:38,spellPower:13,heart:31,money:26,radius:.55,
  actions:[[art('double','竹葉の連撃'),.30]],approach:'竹の葉が揺れ、小さな妖が飛び出した。',anticipation:'が身を低くした……',attackName:'飛びかかり',hit:'竹ねずみが素早く飛びかかった。'}),
 oldKodama:def({element:'wood',name:'古木霊',hp:94,mp:18,atk:49,def:20,speed:18,spellPower:28,heart:37,money:31,radius:.73,
  actions:[[art('heal','根の癒やし',{cost:4}),.44],[spell('木の葉の舞',.86,5,'wood'),.39]],approach:'苔むした古木が動いた。古木霊だ。',anticipation:'が古い枝をしならせた……',attackName:'古枝打ち',hit:'太い枝が振り下ろされた。'}),
 mossWall:def({element:'earth',name:'苔ぬりかべ',hp:113,mp:0,atk:59,def:33,speed:11,spellPower:8,heart:42,money:35,radius:1.20,
  actions:[[art('guard','岩の構え'),.27],[art('charge','力をためる',{heavyName:'苔岩押し'}),.30]],approach:'苔のついた岩壁が動き出した。',anticipation:'が体を傾けた……',attackName:'苔岩押し',hit:'苔ぬりかべが体当たりした。'}),
 sawaHime:def({element:'water',name:'沢姫',hp:82,mp:22,atk:43,def:16,speed:30,spellPower:31,heart:39,money:34,radius:.77,
  actions:[[art('heal','沢の癒やし',{cost:4}),.37],[spell('清流の舞',.92,5,'water'),.48]],approach:'沢の水が揺れ、沢姫が姿を現した。',anticipation:'が水を手に集めた……',attackName:'清流の舞',hit:'冷たい水が押し寄せた。'})
});
const pool=rows=>Object.freeze(rows.map(Object.freeze));
// A few familiar creatures remain at their original strength. The island's
// stronger native species dominate habitat-appropriate populations.
export const FOREST_HABITAT_POOLS=Object.freeze({
 grass:pool([['forestSnake',36],['armoredBeetle',32],['bambooMouse',22],['weasel',10]]),
 wood:pool([['forestOwl',38],['armoredBeetle',28],['oldKodama',24],['kodama',10]]),
 // No seaside shell dweller at a forest stream. Retain relative inland weights.
 water:pool([['forestSnake',40],['sawaHime',48],['kawahime',12]]),
 coast:pool([['hermit',45],['kite',30],['forestSnake',25]]),
 cliff:pool([['mossWall',38],['forestOwl',27],['armoredBeetle',25],['gecko',10]])
});
