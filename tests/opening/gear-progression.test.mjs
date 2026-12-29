import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../game/equipment.mjs';
import {LOOT,fieldLootTarget,roomLootTarget} from '../../game/exploration-loot.mjs';
import {heroGrowth} from '../../game/hero-growth.mjs';
const goods=region=>E.gearGoodsForRegion(region);
test('early settlements have overlapping lower and upper tiers with purchasable footwear',()=>{
 for(const [region,mid,top] of [['lake','plainBlade','katana'],['earth','katana','uchigatana'],['bridge-village','uchigatana','tachi']]){
  const g=goods(region),a=g.find(x=>x.id===mid),b=g.find(x=>x.id===top);
  assert.ok(a&&b,region);assert.ok(a.bonus<b.bonus&&a.price<b.price);
  for(const slot of ['armor','hands','feet'])assert.ok(g.filter(x=>x.slot===slot&&E.canEquipGear('hizuki',x.id)).length>=2,region+slot);
 }
 assert.ok(goods('bridge-village').filter(x=>x.slot==='weapon'&&E.canEquipGear('shirotae',x.id)).length>=2);
 assert.ok(!goods('lake').some(x=>x.id==='earthBlade'));
 assert.ok(goods('earth').some(x=>x.id==='earthBlade'));
});
test('starter equipment is weak, existing saves retain their equipment and removing it is respected',()=>{
 let e=E.ensureStarterGear(E.equipmentEmpty(),'hizuki');
 assert.equal(e.equipped.weapon,'woodBlade');assert.equal(e.equipped.armor,'plainTravelWear');
 assert.equal(E.equippedHero(0,e).atk,heroGrowth(0).atk+1);
 e=E.selectEquipment(e,'weapon',null);
 assert.equal(E.ensureStarterGear(e,'hizuki').equipped.weapon,null);
 const old=E.selectEquipment(E.gearPurchase(100,E.equipmentEmpty(),'steel').equipment,'weapon','steel');
 assert.equal(E.ensureStarterGear(old,'hizuki').equipped.weapon,'steel');
});
test('stone amulet has no speed penalty; standard footwear has a visible clue',()=>{
 let e=E.selectEquipment(E.grantEquipment(E.equipmentEmpty(),'stoneBrace'),'charm','stoneBrace');
 assert.equal(E.equippedHero(0,e).speed,heroGrowth(0).speed);
 assert.equal(E.equippedHero(0,e).def,heroGrowth(0).def+5);
 const q=LOOT['foothill-stone'];
 assert.equal(q.visible,true);
 assert.equal(fieldLootTarget('field',{x:q.x,z:q.z+1.48},[0,-1],[]).id,'foothill-stone');
 assert.equal(fieldLootTarget('field',{x:q.x,z:q.z+1.48},[0,-1],['foothill-stone']),null);
});
test('the foothill footwear marker can be reached from the real start via the rendered obstacle index',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildNorthEastField}=await import('../../game/northeast-field-scene.mjs');
 const {FIELD_SPAWN,stepField}=await import('../../game/northeast-field.mjs');
 const stage=buildNorthEastField(new T.Scene(),true,true);
 const q=[{...FIELD_SPAWN}],seen=new Set(),stride=.4;
 let found=false;
 for(let i=0;i<q.length&&!found;i++){
  const p=q[i];
  if(fieldLootTarget('field',p,undefined,[])?.id==='foothill-stone'){found=true;break;}
  for(const [x,z] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const k=Math.round((p.x-FIELD_SPAWN.x)/stride+x)+','+Math.round((p.z-FIELD_SPAWN.z)/stride+z);
   if(seen.has(k))continue;seen.add(k);
   const next={...p};if(stepField(next,x,z,stride,stage.obstacles)>stride-.008)q.push(next);
  }
 }
 assert.ok(found);
});
