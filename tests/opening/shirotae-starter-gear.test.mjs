import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import {shirotaeGrowth,createShirotaeProgress,settleShirotaeGrowth} from '../../game/shirotae-growth.mjs';
import {equipmentPageView} from '../../game/equipment-menu.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {readFileSync} from 'node:fs';

const base=shirotaeGrowth(0);
test('Shirotae joins at rank one wearing genuinely owned weak equipment',()=>{
 const fresh=E.equipmentEmpty(),e=E.ensureStarterGear(fresh,'shirotae');
 assert.deepEqual(fresh,E.equipmentEmpty());
 assert.ok(E.equipmentValid(e));
 assert.equal(e.bag.whitePaper,1);assert.equal(e.bag.cottonMiko,1);
 const slots=E.equipmentActorSlots(e,'shirotae');
 assert.equal(slots.weapon,'whitePaper');assert.equal(slots.armor,'cottonMiko');
 const equipped=E.equippedActor(base,e,'shirotae');
 assert.equal(equipped.atk,base.atk+2);assert.equal(equipped.def,base.def+2);
 assert.equal(equipped.hp,36);assert.equal(equipped.level,1);
 assert.equal(E.canEquipGear('hizuki','whitePaper'),false);
 assert.equal(E.canEquipGear('hizuki','cottonMiko'),false);
 assert.equal(E.gearSellPrice('cottonMiko'),null);
 assert.ok(!E.gearGoodsForRegion('bridge-village').some(g=>['whitePaper','cottonMiko'].includes(g.id)));
 assert.equal(E.ensureStarterGear(fresh,'hizuki').equipped.weapon,'woodBlade');
 assert.equal(E.ensureStarterGear(fresh,'hizuki').equipped.armor,'plainTravelWear');
});
test('existing upgraded equipment is preserved, starter equipment stays owned after removing and rejoining',()=>{
 const old=E.selectEquipment({...E.equipmentEmpty(),bag:{windPinwheel:1,shrineSilk:1}},'weapon','windPinwheel','shirotae');
 const upgraded=E.selectEquipment(old,'armor','shrineSilk','shirotae');
 const migrated=E.ensureStarterGear(upgraded,'shirotae');
 assert.equal(E.equipmentActorSlots(migrated,'shirotae').weapon,'windPinwheel');
 assert.equal(E.equipmentActorSlots(migrated,'shirotae').armor,'shrineSilk');
 assert.deepEqual(migrated.bag,{...upgraded.bag,whitePaper:1,cottonMiko:1});
 const removed=E.selectEquipment(migrated,'armor',null,'shirotae');
 assert.deepEqual(E.ensureStarterGear(removed,'shirotae'),removed);
 assert.equal(E.equipmentAvailable(removed,'cottonMiko'),1);
 assert.deepEqual(E.ensureStarterGear(upgraded,'ainagi'),upgraded);
 assert.equal(E.equipmentValid(removed),true);
});
test('starter gear is visible in the ordinary equipment view and all name kanji have readings',()=>{
 const e=E.ensureStarterGear(E.equipmentEmpty(),'shirotae');
 const view=equipmentPageView(e,[{id:'shirotae',name:'白妙',base}],{actor:'shirotae'});
 assert.equal(view.parts.find(p=>p.id==='weapon').name,'白紙の形代');
 assert.equal(view.parts.find(p=>p.id==='armor').name,'木綿の巫女衣');
 for(const name of ['白紙の形代','木綿の巫女衣']) assert.equal(rubySegments(name).filter(([text,reading])=>/[\p{Script=Han}]/u.test(text)&&!reading).length,0,name);
 assert.ok(rubySegments('木綿の巫女衣').some(([word,r])=>word==='木綿'&&r==='もめん'));
});
test('recruitment and checkpoint recovery both grant gear without touching pre-recruitment state',()=>{
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(app,/shirotaeProgress=createShirotaeProgress\(\);equipment=ensureStarterGear\(equipment,'shirotae'\)/);
 assert.match(app,/if\(hasShirotae\(\)\)equipment=ensureStarterGear\(equipment,'shirotae'\)/);
});
test('existing catch-up pace is adequate without changing the boss or imposing a level gate',()=>{
 let p=createShirotaeProgress();
 p=settleShirotaeGrowth(p,'weasel','win');assert.equal(shirotaeGrowth(p.heart).level,3);
 p=settleShirotaeGrowth(p,'kite','win');assert.equal(shirotaeGrowth(p.heart).level,5);
 p=settleShirotaeGrowth(p,'gecko','win');assert.equal(shirotaeGrowth(p.heart).level,6);
});
