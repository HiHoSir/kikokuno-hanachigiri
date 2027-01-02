import {gear} from './runtime/gear-study/shop.mjs';
import {slots as originalSlots} from './runtime/equipment-menu-study/equipment.mjs?v=gearIdentity1';
import {heroGrowth} from './hero-growth.mjs?v=gearIdentity1';
import {ACTOR_IDS,BAG_LIMIT} from './inventory.mjs?v=earlyRecovery1';

// First village stock: retain the approved study's identities/bonuses, price
// for the early journey economy (6–9 ryo per ordinary encounter).
const prices={steel:48,indigo:44,guard:24};
const traditionalGear=Object.freeze(['steel','indigo','guard']);
const earthHizukiGear=Object.freeze({id:'earthBlade',name:'土守の太刀',slot:'weapon',bonus:14,description:'攻撃力 +14・大地属性',price:165,swatch:'steel',element:'earth',allowedActors:Object.freeze(['hizuki']),shopRegions:Object.freeze(['earth'])});
const windHizukiGear=[
 {id:'windCutter',name:'風切の太刀',slot:'weapon',bonus:13,description:'攻撃力 +13',price:96,swatch:'steel'},
 {id:'windArmor',name:'風渡りの胴',slot:'armor',bonus:10,description:'守備力 +10',price:82,swatch:'indigo'},
 {id:'azureGauntlet',name:'蒼紐の籠手',slot:'hands',bonus:5,description:'守備力 +5',price:42,swatch:'guard'}
].map(item=>({...item,allowedActors:Object.freeze(['hizuki']),shopRegions:Object.freeze(['bridge-village'])}));
const shirotaeGear=[
 {id:'windPinwheel',name:'風車の形代',slot:'weapon',bonus:7,description:'攻撃力 +7',price:58,swatch:'wind',attackTint:'#c6efab'},
 {id:'shrineSilk',name:'白絹の巫女衣',slot:'armor',bonus:5,description:'守備力 +5',price:44,swatch:'indigo'},
 {id:'knotBrace',name:'結び紐の腕飾り',slot:'hands',bonus:3,description:'守備力 +3',price:26,swatch:'guard'}
].map(item=>({...item,allowedActors:Object.freeze(['shirotae']),shopRegions:Object.freeze(['bridge-village'])}));
// Worn at recruitment; these unique humble items are not shop stock.
const starterGear=[
 {id:'whitePaper',name:'白紙の形代',slot:'weapon',bonus:2,description:'攻撃力 +2',price:null},
 {id:'cottonMiko',name:'木綿の巫女衣',slot:'armor',bonus:2,description:'守備力 +2',price:null}
].map(item=>({...item,allowedActors:Object.freeze(['shirotae'])}));
const hizukiGear=(id,name,slot,bonus,price,regions,extra={})=>({id,name,slot,bonus,price,description:(slot==='weapon'?'攻撃力':slot==='feet'?'素早さ':'守備力')+' +'+bonus,swatch:slot==='weapon'?'steel':'indigo',allowedActors:Object.freeze(['hizuki']),shopRegions:Object.freeze(regions),...extra});
const starterHizuki=[
 hizukiGear('woodBlade','木刀','weapon',1,null,[]),
 hizukiGear('plainTravelWear','木綿の旅装束','armor',1,null,[])
];
const LAKE=['lake'],EARTH=['earth'],WIND=['bridge-village'],LAKE_EARTH=['lake','earth'],EARTH_WIND=['earth','bridge-village'];
const FOREST=['woodwork-village'];
const genericGear=[
 hizukiGear('plainBlade','無銘の刀','weapon',6,30,LAKE),
 hizukiGear('katana','刀','weapon',10,88,LAKE_EARTH),
 hizukiGear('uchigatana','打刀','weapon',16,190,EARTH_WIND),
 hizukiGear('tachi','太刀','weapon',20,460,[...WIND,...FOREST]),
 hizukiGear('cottonWear','木綿の胴','armor',4,24,LAKE),
 hizukiGear('leatherWear','革の胴','armor',8,78,LAKE_EARTH),
 hizukiGear('ironWear','鉄の胴','armor',12,164,EARTH_WIND),
 hizukiGear('platedWear','鉄板の胴','armor',16,320,[...WIND,...FOREST]),
 hizukiGear('leatherHands','革の籠手','hands',2,14,LAKE),
 hizukiGear('hardHands','硬革の籠手','hands',4,48,LAKE_EARTH),
 hizukiGear('ironHands','鉄の籠手','hands',6,94,EARTH_WIND),
 hizukiGear('platedHands','重ねの籠手','hands',8,170,[...WIND,...FOREST]),
 ...[
  ['strawSandals','草履',1,10,LAKE],['waraji','草鞋',2,22,LAKE_EARTH],['clothTabi','足袋',3,42,EARTH_WIND],['legWraps','脚絆',5,96,[...WIND,...FOREST]]
 ].map(([id,name,bonus,price,regions])=>hizukiGear(id,name,'feet',bonus,price,regions,{allowedActors:Object.freeze(['hizuki','shirotae','ainagi'])})),
 ...[
  ['foldedPaper','折り紙の形代','weapon',4,30],['silkPaper','絹紙の形代','weapon',10,150],
  ['hempMiko','麻の巫女衣','armor',4,32],['windMiko','風織の巫女衣','armor',9,136],
  ['cottonKnot','木綿の腕飾り','hands',2,14],['silkKnot','絹紐の腕飾り','hands',5,72]
 ].map(([id,name,slot,bonus,price])=>hizukiGear(id,name,slot,bonus,price,[...WIND,...FOREST],{allowedActors:Object.freeze(['shirotae'])}))
];
const STARTER_GEAR_BY_ACTOR=Object.freeze({hizuki:Object.freeze(starterHizuki.map(g=>g.id)),shirotae:Object.freeze(starterGear.map(g=>g.id))});
// Shizukumori keeps a reachable previous tier and rewards further training.
const forestGear=[
 hizukiGear('oakTachi','樫の太刀','weapon',22,570,FOREST,{element:'wood',description:'攻撃力 +22・木属性'}),
 hizukiGear('greatTachi','大太刀','weapon',30,1100,FOREST),
 hizukiGear('layeredArmor','重ねの胴','armor',20,580,FOREST),
 hizukiGear('steelArmor','鋼の胴','armor',25,980,FOREST),
 hizukiGear('steelHands','鋼の籠手','hands',11,340,FOREST),
 hizukiGear('leatherTabi','革の足袋','feet',7,280,FOREST,{allowedActors:Object.freeze(['hizuki','shirotae','ainagi'])}),
 ...[
 ['woodTalisman','木札の形代','weapon',13,350],['goldPaper','金箔の形代','weapon',18,760],
 ['layeredMiko','重ねの巫女衣','armor',13,300],['silkMiko','絹の巫女衣','armor',17,650],
 ['wovenBrace','組紐の腕飾り','hands',8,270]
 ].map(([id,name,slot,bonus,price])=>hizukiGear(id,name,slot,bonus,price,FOREST,{allowedActors:Object.freeze(['shirotae'])}))
];
// Unique endgame set: only equipment worn by a single actor counts.
export const TSUKUMO_PARTS=Object.freeze({weapon:'tsukumoBlade',armor:'tsukumoArmor',hands:'tsukumoGauntlet',feet:'tsukumoWaraji'});
const tsukumoGear=[
 {id:TSUKUMO_PARTS.weapon,name:'九十九の太刀',slot:'weapon',bonus:78,description:'攻撃力 +78・会心率4%',criticalChance:.04,allowedActors:Object.freeze(['hizuki'])},
 {id:TSUKUMO_PARTS.armor,name:'九十九の胴当て',slot:'armor',bonus:38,description:'守備力 +38・獲得心5%増',heartMultiplier:1.05},
 {id:TSUKUMO_PARTS.hands,name:'九十九の籠手',slot:'hands',bonus:18,description:'守備力 +18・通常レアドロップ率1.15倍',dropMultiplier:1.15},
 {id:TSUKUMO_PARTS.feet,name:'九十九の草鞋',slot:'feet',bonus:6,description:'素早さ +6・緋月の走行速度10%増',runMultiplier:1.10}
].map(g=>({...g,price:null,setId:'tsukumo'}));
const treasureGear=[
 {id:'tideKnotNetsuke',name:'潮路の根付',slot:'charm',bonus:0,description:'素早さ +3・水属性の被害を15%軽減',price:null,speedBonus:3,elementDefense:Object.freeze({water:85})},
 {id:'oldBarkCharm',name:'古木のお守り',slot:'charm',bonus:4,description:'守備力 +4・木属性の被害を25%軽減',price:null,elementDefense:Object.freeze({wood:75})},
 {id:'bambooShoes',name:'竹編みの足袋',slot:'feet',bonus:8,description:'素早さ +8',price:null},
 {id:'mossHandGuard',name:'苔石の手甲',slot:'hands',bonus:10,description:'守備力 +10・大地属性の被害を20%軽減',price:null,elementDefense:Object.freeze({earth:80})},
 {id:'streamCharm',name:'清流のお守り',slot:'charm',bonus:3,description:'守備力 +3・水属性の被害を30%軽減',price:null,elementDefense:Object.freeze({water:70})},

 {id:'trailTabi',name:'山歩きの足袋',slot:'feet',bonus:3,description:'素早さ +3・大地属性の被害を15%軽減',price:null,elementDefense:Object.freeze({earth:85})},
 {id:'cottonBrace',name:'木綿の手甲',slot:'hands',bonus:2,description:'守備力 +2・水属性の被害を15%軽減',price:null,elementDefense:Object.freeze({water:85})},
 {id:'moonShellNetsuke',name:'月白の根付',slot:'charm',bonus:0,description:'素早さ +2・通常レアドロップ率1.1倍',price:null,speedBonus:2,dropMultiplier:1.1},
 {id:'stoneBrace',name:'石護の腕輪',slot:'charm',bonus:5,description:'守備力 +5',price:null},
 {id:'tideCharm',name:'潮守りのお守り',slot:'charm',bonus:3,description:'守備力 +3・素早さ +1・水属性の被害を25%軽減',price:null,speedBonus:1,elementDefense:Object.freeze({water:75})},
 {id:'shellCharm',name:'甲羅のお守り',slot:'charm',bonus:3,description:'守備力 +3',price:null},
 {id:'seedCharm',name:'木の実のお守り',slot:'charm',bonus:2,description:'守備力 +2・水属性の被害を20%軽減',price:null,elementDefense:Object.freeze({water:80})},
 {id:'galeClaw',name:'疾風の爪',slot:'charm',bonus:0,description:'素早さ +5',price:null,speedBonus:5},
 {id:'featherCharm',name:'風切羽のお守り',slot:'charm',bonus:2,description:'守備力 +2・風属性の被害を20%軽減',price:null,elementDefense:Object.freeze({wind:80})},
 {id:'bambooKnot',name:'笹結びのお守り',slot:'charm',bonus:1,description:'守備力 +1・素早さ +2',price:null,speedBonus:2},
 {id:'susukiLegWrap',name:'すすきの脚絆',slot:'feet',bonus:4,description:'素早さ +4',price:null},
 {id:'waterTabi',name:'水紋の足袋',slot:'feet',bonus:3,description:'素早さ +3・水属性の被害を20%軽減',price:null,elementDefense:Object.freeze({water:80})},
 {id:'clayGauntlet',name:'土もぐりの手甲',slot:'hands',bonus:5,description:'守備力 +5・大地属性の被害を15%軽減',price:null,elementDefense:Object.freeze({earth:85}),allowedActors:Object.freeze(['hizuki'])},
 {id:'windSilkBrace',name:'風織の腕飾り',slot:'hands',bonus:6,description:'守備力 +6・風属性の被害を15%軽減',price:null,elementDefense:Object.freeze({wind:85}),allowedActors:Object.freeze(['shirotae'])},
 {id:'mirrorCharm',name:'水鏡の勾玉',slot:'charm',bonus:2,description:'守備力 +2・水属性の被害を25%軽減・水属性の被弾時に技を2回復',price:null,elementDefense:Object.freeze({water:75}),rareEffect:'waterRestore'},
 {id:'stoneFlowerCharm',name:'石花の守り石',slot:'charm',bonus:3,description:'守備力 +3・戦闘中1度だけ致命傷を体力1で耐える',price:null,rareEffect:'lastStand'},
 {id:'bellCharm',name:'風除けの鈴',slot:'charm',bonus:2,description:'守備力 +2・素早さ +2・通常遭遇が約30%減',price:null,speedBonus:2,rareEffect:'windWard'}
];
export const GEAR_GOODS=Object.freeze([...gear.goods.map(item=>({...item,description:item.description.replace(/^攻撃 /,'攻撃力 ').replace(/^守備 /,'守備力 '),price:prices[item.id],allowedActors:Object.freeze(['hizuki']),shopRegions:Object.freeze(['lake','earth'])})),earthHizukiGear,...windHizukiGear,...shirotaeGear,...starterGear,...starterHizuki,...genericGear,...forestGear,...treasureGear,...tsukumoGear].map(Object.freeze));
export const gearGoodsForRegion=region=>GEAR_GOODS.filter(g=>Number.isSafeInteger(g.price)&&(!g.shopRegions||g.shopRegions.includes(region))&&!g.excludeShopRegions?.includes(region));
const slots=Object.freeze([...originalSlots,{id:'feet',label:'足',original:'なし'},{id:'charm',label:'お守り',original:'なし'}]);
export const EQUIPMENT_SLOTS=slots;
// bag keeps the total owned quantity, including worn copies. This is the
// legacy save contract; deriving spare stock avoids a lossy migration.
const emptySlots=()=>Object.fromEntries(slots.map(s=>[s.id,null]));
export const equipmentEmpty=()=>({bag:{},equipped:emptySlots()});
const byId=id=>GEAR_GOODS.find(item=>item.id===id);
const record=value=>Boolean(value&&typeof value==='object'&&!Array.isArray(value));
export const equipmentActorSlots=(state,actor='hizuki')=>({...emptySlots(),...(actor==='hizuki'?state?.equipped:state?.partyEquipped?.[actor])});
export const tsukumoSetCount=(state,actor='hizuki')=>Object.entries(TSUKUMO_PARTS).filter(([slot,id])=>equipmentActorSlots(state,actor)[slot]===id).length;
const slotEffect=(state,actor,slot,key,fallback)=>byId(equipmentActorSlots(state,actor)[slot])?.[key]??fallback;
export const equipmentHeartMultiplier=(state,actor='hizuki')=>slotEffect(state,actor,'armor','heartMultiplier',1);
export const equipmentRareDropMultiplier=(state,activeActorIds)=>Math.max(1,...activeActorIds.flatMap(actor=>['hands','charm'].map(slot=>slotEffect(state,actor,slot,'dropMultiplier',1))));
export const equipmentRunMultiplier=(state,fast)=>fast?slotEffect(state,'hizuki','feet','runMultiplier',1):1;
export const canEquipGear=(actor,id)=>ACTOR_IDS.includes(actor)&&Boolean(byId(id))&&(!byId(id).allowedActors||byId(id).allowedActors.includes(actor));
function wornCount(state,id){return ACTOR_IDS.reduce((n,actor)=>n+Object.values(equipmentActorSlots(state,actor)).filter(worn=>worn===id).length,0);}
export const equipmentAvailable=(state,id)=>Math.max(0,(state?.bag?.[id]??0)-wornCount(state,id));
function validSlots(row,actor,bag,requireOriginal=false,legacy=false){
 if(!record(row)||Object.keys(row).some(id=>!slots.some(s=>s.id===id)))return false;
 return slots.every(({id})=>{
  if(!Object.hasOwn(row,id))return !requireOriginal||!originalSlots.some(s=>s.id===id);
  return row[id]===null||Boolean(bag[row[id]]&&byId(row[id])?.slot===id&&(canEquipGear(actor,row[id])||legacy&&traditionalGear.includes(row[id])));
 });
}
function validateEquipment(state,legacy=false){
 if(!record(state)||!record(state.bag)||!validSlots(state.equipped,'hizuki',state.bag,true,legacy))return false;
 if(Object.entries(state.bag).some(([id,n])=>!byId(id)||!Number.isSafeInteger(n)||n<1||n>BAG_LIMIT||(byId(id).price===null&&n!==1)))return false;
 if(state.partyEquipped!==undefined&&(!record(state.partyEquipped)||Object.keys(state.partyEquipped).some(actor=>actor==='hizuki'||!ACTOR_IDS.includes(actor)||!validSlots(state.partyEquipped[actor],actor,state.bag,false,legacy))))return false;
 return Object.keys(state.bag).every(id=>wornCount(state,id)<=state.bag[id]);
}
export const equipmentValid=state=>validateEquipment(state);
// Saves from before actor restrictions may contain traditional equipment on a
// companion. Validate against that exact legacy rule, then return only worn
// incompatible pieces to spare stock. Never lose a bought copy or actor gear.
export function migrateLegacyEquipment(state){
 if(equipmentValid(state)||!validateEquipment(state,true))return state;
 const next={...state,bag:{...state.bag},equipped:{...state.equipped},partyEquipped:{}};
 for(const [actor,row] of Object.entries(state.partyEquipped??{})){
  next.partyEquipped[actor]=Object.fromEntries(Object.entries(row).map(([slot,id])=>[slot,id===null||canEquipGear(actor,id)?id:null]));
 }
 return next;
}
export function equipmentBaseName(actor,slot){
 if(actor==='shirotae'&&slot==='weapon')return '紙の形代';
 return actor==='hizuki'?slots.find(s=>s.id===slot)?.original??'なし':'なし';
}
export const shirotaeAttackTint=state=>byId(equipmentActorSlots(state,'shirotae').weapon)?.attackTint;
export function equipmentCopy(state){
 if(!equipmentValid(state))return equipmentEmpty();
 const copy={bag:{...state.bag},equipped:equipmentActorSlots(state)};
 if(state.partyEquipped)copy.partyEquipped=Object.fromEntries(Object.keys(state.partyEquipped).map(actor=>[actor,equipmentActorSlots(state,actor)]));
 return copy;
}
export function grantEquipment(state,id){
 if(!equipmentValid(state)||!byId(id)||state.bag[id])return null;
 const next=equipmentCopy(state);next.bag[id]=1;return next;
}
// Grant only missing, unique starting pieces. Ownership is the migration
// marker: an intentionally removed piece is never automatically re-equipped.
// Older joins retain purchased equipment, even when the starting pieces arrive later.
export function ensureStarterGear(state,actor){
 if(!equipmentValid(state)||!STARTER_GEAR_BY_ACTOR[actor])return state;
 let next=state;
 for(const id of STARTER_GEAR_BY_ACTOR[actor]){
  if(next.bag[id])continue;
  const item=byId(id),granted=grantEquipment(next,id);
  if(!granted)continue;
  next=equipmentActorSlots(granted,actor)[item.slot]===null?selectEquipment(granted,item.slot,id,actor):granted;
 }
 return next;
}
const validMoney=money=>Number.isSafeInteger(money)&&money>=0&&money<=99999;
const validQuantity=n=>Number.isSafeInteger(n)&&n>0&&n<=BAG_LIMIT;
const refusal=(money,equipment,notice)=>({money,equipment,changed:false,notice});
export const gearSellPrice=id=>Number.isSafeInteger(byId(id)?.price)?Math.max(1,Math.floor(byId(id).price/2)):null;
export function gearPurchase(money,state,id,quantity=1){
 const item=byId(id);
 if(!validMoney(money)||!equipmentValid(state)||!item||!Number.isSafeInteger(item.price)||!validQuantity(quantity))return refusal(money,state,'その品は購入できません。');
 if(money<item.price*quantity)return refusal(money,state,'所持金が足りません。');
 if((state.bag[id]??0)+quantity>BAG_LIMIT)return refusal(money,state,'ふくろがいっぱいです。');
 const next=equipmentCopy(state);next.bag[id]=(next.bag[id]??0)+quantity;
 return {money:money-item.price*quantity,equipment:next,changed:true,notice:item.name+'を購入しました。'};
}
export function gearSale(money,state,id,quantity=1){
 const price=gearSellPrice(id);
 if(!validMoney(money)||!equipmentValid(state)||price===null||!validQuantity(quantity)||equipmentAvailable(state,id)<quantity)return refusal(money,state,'その品は売れません。');
 if(money+price*quantity>99999)return refusal(money,state,'所持金がいっぱいです。');
 const next=equipmentCopy(state);next.bag[id]-=quantity;if(!next.bag[id])delete next.bag[id];
 return {money:money+price*quantity,equipment:next,changed:true,notice:byId(id).name+'を売りました。'};
}
export function equipmentAction(money,state,id,mode){
 // Retain the legacy single-hero purchase/toggle API for saved prototypes;
 // the current shop uses explicit purchase, sale and equip commands.
 if(!equipmentValid(state)||!validMoney(money))return refusal(money,state,'装備を確認できません。');
 const item=byId(id);
 if(!item||item.price===null)return refusal(money,state,'その品は取り扱っていません。');
 if(mode==='buy'){
  if(state.bag[id])return refusal(money,state,'すでに持っています。');
  return gearPurchase(money,state,id);
 }
 if(mode!=='use')return refusal(money,state,'操作できません。');
 if(!state.bag[id])return refusal(money,state,'先に購入してください。');
 const unequip=state.equipped[item.slot]===id;
 const next=selectEquipment(state,item.slot,unequip?null:id);
 if(!next)return refusal(money,state,'その品は装備できません。');
 return {money,equipment:next,changed:true,notice:item.name+(unequip?'を外しました。':'を装備しました。')};
}
export function equipmentCandidates(state,slot,actor='hizuki'){
 const part=slots.find(x=>x.id===slot);if(!part||!ACTOR_IDS.includes(actor)||!equipmentValid(state))return [];
 const worn=equipmentActorSlots(state,actor)[slot];
 return [{id:null,name:equipmentBaseName(actor,part.id),slot,bonus:0},...GEAR_GOODS.filter(i=>i.slot===slot&&canEquipGear(actor,i.id)&&(i.id===worn||equipmentAvailable(state,i.id)>0))];
}
export function selectEquipment(state,slot,id,actor='hizuki'){
 if(!equipmentValid(state)||!equipmentCandidates(state,slot,actor).some(x=>x.id===id))return null;
 const next=equipmentCopy(state),row={...equipmentActorSlots(next,actor),[slot]:id};
 if(actor==='hizuki')next.equipped=row;
 else next.partyEquipped={...next.partyEquipped,[actor]:row};
 return next;
}
export function equippedActor(base,state=equipmentEmpty(),actor='hizuki'){
 const worn=equipmentActorSlots(state,actor),bonus=slot=>byId(worn[slot])?.bonus??0;
 const weaponElement=byId(worn.weapon)?.element;
 const rareEffect=byId(worn.charm)?.rareEffect,criticalChance=byId(worn.weapon)?.criticalChance;
 const extraAttackChance=tsukumoSetCount(state,actor)===4?.2:undefined;
 // Only explicitly authored resistance effects on worn equipment contribute.
 const elementDefense={};
 for(const id of Object.values(worn))for(const [element,p] of Object.entries(byId(id)?.elementDefense??{})){
  if(Number.isFinite(p)&&p>=0&&p<=100)elementDefense[element]=(elementDefense[element]??100)*p/100;
 }
 return {...base,atk:base.atk+bonus('weapon'),def:base.def+bonus('armor')+bonus('hands')+bonus('charm'),speed:base.speed+bonus('feet')+(byId(worn.charm)?.speedBonus??0),...(weaponElement?{weaponElement}:{}),...(Object.keys(elementDefense).length?{elementDefense}:{}),...(rareEffect?{rareEffect}:{}),...(criticalChance?{criticalChance}:{}),...(extraAttackChance?{extraAttackChance}:{})};
}
// The wind ward changes ordinary distance-based encounters, never fixed or rare discovery checks.
export const encounterPaceMultiplier=(state,activeActorIds)=>activeActorIds.some(actor=>byId(equipmentActorSlots(state,actor).charm)?.rareEffect==='windWard')? .7 : 1;
export function equippedHero(heart,state=equipmentEmpty()){return equippedActor(heroGrowth(heart),state);}
export function previewGear(base,state,id,actor='hizuki',slot=byId(id)?.slot){
 if(!equipmentValid(state)||!ACTOR_IDS.includes(actor)||!slots.some(s=>s.id===slot)||id!==null&&(!canEquipGear(actor,id)||byId(id)?.slot!==slot))return null;
 const current=equippedActor(base,state,actor),copy=equipmentCopy(state),row={...equipmentActorSlots(copy,actor),[slot]:id};
 // Preview prospective purchase even if not yet in bag. It is a pure
 // comparison, never a commit; only selectEquipment consumes spare stock.
 if(actor==='hizuki')copy.equipped=row;
 else copy.partyEquipped={...copy.partyEquipped,[actor]:row};
 return {current,next:equippedActor(base,copy,actor)};
}
export function gearShopView(money,heart,state,region='lake'){
 const stats=equippedHero(heart,state);
 return {money,atk:stats.atk,def:stats.def,goods:gearGoodsForRegion(region).filter(i=>canEquipGear('hizuki',i.id)).map(item=>({...item,owned:Boolean(state.bag[item.id]),worn:state.equipped[item.slot]===item.id}))};
}
