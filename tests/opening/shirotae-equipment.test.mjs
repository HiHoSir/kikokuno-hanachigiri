import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import * as S from '../../game/shop-transactions.mjs';
import {equipmentPageView} from '../../game/equipment-menu.mjs';
import {createShirotaeProgress,shirotaeGrowth} from '../../game/shirotae-growth.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
import {migrateInventory} from '../../game/inventory.mjs';
import * as F from '../../game/field-leap-brush.mjs';
import {loadSuspend,SUSPEND_KEY} from '../../game/suspend.mjs';
import {readFileSync} from 'node:fs';
const party=[{id:'hizuki',name:'緋月',base:heroGrowth(150)},{id:'shirotae',name:'白妙',base:shirotaeGrowth(0)}];
const shop=(region='bridge-village',members=party)=>({kind:'gear',region,money:200,vitals:migrateInventory({hp:42,mp:15,items:0}),equipment:E.equipmentEmpty(),party:members});
test('Shirotae carries her own paper vessel from the moment she joins, not a sword',()=>{
 const page=equipmentPageView(E.equipmentEmpty(),party,{actor:'shirotae',slot:'weapon'});
 assert.equal(page.parts.find(p=>p.id==='weapon').name,'紙の形代');
 assert.equal(page.selected.name,'紙の形代');
 for(const id of ['steel','indigo','guard'])assert.equal(E.canEquipGear('shirotae',id),false,id);
 assert.equal(E.canEquipGear('shirotae','stoneBrace'),true);
 assert.equal(E.equippedActor(party[1].base,E.equipmentEmpty(),'shirotae').atk,9);
});
test('the bridge village offers Shirotae exclusive equipment with real purchase, preview and equip stats',()=>{
 const s=shop();
 const v=S.shopTradeView(s),pin=v.goods.find(g=>g.id==='windPinwheel');
 assert.equal(pin.name,'風車の形代');assert.equal(pin.price,58);
 assert.equal(pin.comparisons.hizuki,null);assert.equal(pin.comparisons.shirotae.next.atk,16);
 for(const g of v.goods.filter(g=>['windPinwheel','shrineSilk','knotBrace'].includes(g.id))){assert.equal(g.limits.hizuki,0);assert.equal(g.limits.shirotae,1);}
 assert.equal(S.shopQuantityLimit(shop('lake'),'buy','windPinwheel','bag'),0);
 assert.equal(S.shopTradeView(shop('bridge-village',party.slice(0,1))).goods.find(g=>g.id==='windPinwheel').limits.shirotae,undefined);
 assert.equal(S.commitTrade(s,{mode:'buy',id:'windPinwheel',location:'hizuki'}).changed,false);
 let p=S.commitTrade(s,{mode:'buy',id:'windPinwheel',location:'shirotae'});
 assert.equal(p.money,142);assert.equal(E.equipmentActorSlots(p.equipment,'shirotae').weapon,null);
 p=S.equipTrade(p,'shirotae','windPinwheel');assert.equal(p.changed,true);
 assert.equal(E.equippedActor(party[1].base,p.equipment,'shirotae').atk,16);
 assert.equal(E.equippedActor(party[1].base,p.equipment,'shirotae').spellPower,16);
 assert.equal(E.equippedActor(party[0].base,p.equipment,'hizuki').atk,party[0].base.atk);
 assert.equal(S.equipTrade(p,'hizuki','windPinwheel').changed,false);
 for(const id of ['shrineSilk','knotBrace']) {p=S.commitTrade(p,{mode:'buy',id,location:'shirotae'});assert.equal(p.changed,true);p=S.equipTrade(p,'shirotae',id);assert.equal(p.changed,true);}
 assert.equal(E.equippedActor(party[1].base,p.equipment,'shirotae').def,15);
 assert.equal(E.equipmentValid(p.equipment),true);
});
test('legacy saves preserve bought items and Hizuki garments but remove incompatible companion equipment',()=>{
 const original={bag:{steel:2,indigo:1,guard:1},equipped:{weapon:'steel',armor:null,hands:null},partyEquipped:{shirotae:{weapon:'steel',armor:'indigo',hands:'guard'}}};
 const record={version:1,zone:'bridge-village',x:186.6,z:118.2,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,handled:['mizuchi-boss','earth-guardian'],heart:150,money:100,windFlags:3,shirotaeProgress:createShirotaeProgress(),equipment:original};
 const r=loadSuspend({getItem:k=>k===SUSPEND_KEY?JSON.stringify(record):null});
 assert.ok(r);assert.deepEqual(r.equipment.bag,original.bag);assert.equal(r.equipment.equipped.weapon,'steel');
 assert.equal(E.equipmentActorSlots(r.equipment,'shirotae').weapon,null);assert.equal(E.equipmentAvailable(r.equipment,'indigo'),1);
 assert.equal(E.equipmentValid(r.equipment),true);assert.equal(E.equipmentValid(original),false);
});
test('reuse existing normal-attack brush design with per-equipped-weapon tint only',()=>{
 let e=E.equipmentEmpty();assert.equal(E.shirotaeAttackTint(e),undefined);
 e=E.gearPurchase(200,e,'windPinwheel').equipment;e=E.selectEquipment(e,'weapon','windPinwheel','shirotae');
 assert.equal(E.shirotaeAttackTint(e),'#c6efab');assert.equal(F.artEffectColor('ally-spell',E.shirotaeAttackTint(e)),'#c6efab');
 assert.equal(F.artEffectColor('ally-spell'),'#ffd2e7');assert.equal(F.artEffectColor('ally-heal','#c6efab'),'#d6f7b5');
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');assert.match(app,/m==='paper'\?shirotaeAttackTint\(equipment\):m==='spell'\?WHITE_ARTS\[state.whiteArt\]\?\.tint:undefined/);
});

import {rubySegments} from '../../game/furigana.mjs';
test('all kanji in the new gear have contextual readings',()=>{
 for(const name of ['紙の形代','風車の形代','白絹の巫女衣','結び紐の腕飾り'])assert.equal(rubySegments(name).filter(([text,reading])=>/[\p{Script=Han}]/u.test(text)&&!reading).length,0,name);
 assert.ok(rubySegments('風車の形代').some(([word,r])=>word==='形代'&&r==='かたしろ'));
});
