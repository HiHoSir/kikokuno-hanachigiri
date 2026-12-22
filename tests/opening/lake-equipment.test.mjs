import test from 'node:test';
import assert from 'node:assert/strict';
import {equipmentEmpty,equipmentAction,equippedHero,equipmentValid,GEAR_GOODS,equipmentCandidates} from '../../game/equipment.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
import {writeSuspend,loadSuspend,SUSPEND_KEY} from '../../game/suspend.mjs';
import {LAKE_ROOM_PLOTS,walkable} from '../../game/lakeside.mjs';
import {makePlans,relativeArea} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {readFileSync} from 'node:fs';

test('shop purchases use real money, require ownership, change actual attack and defense only when equipped',()=>{
 const e=equipmentEmpty(),base=heroGrowth(26),sword=GEAR_GOODS.find(x=>x.slot==='weapon'),armor=GEAR_GOODS.find(x=>x.slot==='armor');
 assert.deepEqual(equippedHero(26,e),base);
 assert.equal(equipmentAction(0,e,sword.id,'buy').changed,false);
 assert.equal(equipmentAction(100,e,sword.id,'use').changed,false);
 let b=equipmentAction(100,e,sword.id,'buy');
 assert.equal(b.money,100-sword.price);assert.equal(b.changed,true);assert.equal(e.bag[sword.id],undefined);
 assert.equal(equipmentAction(b.money,b.equipment,sword.id,'buy').changed,false);
 assert.equal(equippedHero(26,b.equipment).atk,base.atk);
 b=equipmentAction(b.money,b.equipment,sword.id,'use');
 assert.equal(equippedHero(26,b.equipment).atk,base.atk+sword.bonus);
 let c=equipmentAction(100,b.equipment,armor.id,'buy');c=equipmentAction(c.money,c.equipment,armor.id,'use');
 assert.equal(equippedHero(26,c.equipment).def,base.def+armor.bonus);
 c=equipmentAction(c.money,c.equipment,sword.id,'use');assert.equal(equippedHero(26,c.equipment).atk,base.atk);
 assert.ok(equipmentCandidates(c.equipment,'weapon').some(x=>x.id===sword.id));
 assert.equal(equipmentValid(c.equipment),true);
 assert.equal(equipmentValid({...e,equipped:{...e.equipped,weapon:sword.id}}),false);
});
test('equipment ownership, worn gear and a visit to the armory survive suspend; old saves are unaffected',()=>{
 const plot=LAKE_ROOM_PLOTS.find(p=>p.id==='gear');assert.ok(plot);assert.ok(walkable(plot.door.x,plot.door.z));
 const data=new Map(),disk={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const base={zone:'lake',x:plot.door.x,z:plot.door.z,face:[0,-1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:false};
 assert.ok(writeSuspend(disk,base));assert.deepEqual(loadSuspend(disk),base);
 const item=GEAR_GOODS[0];let b=equipmentAction(100,equipmentEmpty(),item.id,'buy');b=equipmentAction(b.money,b.equipment,item.id,'use');
 const state={...base,money:b.money,equipment:b.equipment,interior:{id:'gear',x:211,z:132,heading:0}};
 assert.ok(writeSuspend(disk,state));assert.deepEqual(loadSuspend(disk),state);
 assert.equal(writeSuspend(disk,{...state,equipment:{bag:{bad:1},equipped:state.equipment.equipped}}),false);
});
test('the 3D armory reuses the existing merchant, layout, reachable counter and equipment displays',()=>{
 const homes=JSON.parse(readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url)));
 const plans=makePlans(homes.fish,homes),p=plans.gear;assert.ok(p);
 assert.equal(p.staff.length,1);assert.ok(p.staff[0].counterAtlas.includes('gear-study'));
 assert.ok(p.props.some(prop=>prop[0]==='armory-armor')&&p.props.some(prop=>prop[0]==='armory-swords'));
 for(const [title,x,z] of p.targets)assert.ok(p.path(...p.spawn,x,z).length,title);
 assert.ok(relativeArea(p)<relativeArea(plans.tea)&&relativeArea(p)>relativeArea(plans.home));
});
