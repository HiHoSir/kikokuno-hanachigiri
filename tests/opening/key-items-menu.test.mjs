import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as Menu from '../../game/exploration-menu.mjs';
import {ITEM_DEFS,CARRY_LIMIT,carriedTotal,grantItemTo,transferItem,canUseItem,migrateInventory} from '../../game/inventory.mjs';
import {BOND_INSTRUMENTS} from '../../game/bond-instruments.mjs';
import {MOON_SHELLS,TIDE_BELL_ID} from '../../game/moon-shells.mjs';
import {BAMBOO_FLASK_ID} from '../../game/kyubi-shell-event.mjs';

test('key items are a dedicated tab, independent of party size and bag',()=>{
 assert.deepEqual(Menu.inventoryLocations([{id:'hizuki',name:'緋月'}]),[
  {id:'hizuki',label:'緋月の所持品'},{id:'bag',label:'ふくろ'},{id:'key',label:'大切なもの'}
 ]);
 const party=[{id:'hizuki',name:'緋月'},{id:'shirotae',name:'白妙'},{id:'ainagi',name:'藍凪'},{id:'party4',name:'仲間'}];
 assert.deepEqual(Menu.inventoryLocations(party).map(t=>t.id),['hizuki','shirotae','ainagi','party4','bag','key']);
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 assert.match(html,/data-inventory-tab="key"[^>]*>大切なもの/);
 assert.match(html,/data-inventory-normal[^>]*>[\s\S]*?data-inventory-list[^>]*><\/div><\/div>/);
 assert.match(html,/data-inventory-key hidden[^>]*>[\s\S]*?data-bond-instruments/);
});
test('story objects never consume item capacity or enter normal shops, transfer, use, or legacy consumable migration',()=>{
 const v=migrateInventory({hp:1,mp:1,items:CARRY_LIMIT});
 assert.equal(carriedTotal(v,'hizuki'),CARRY_LIMIT);
 const keyIDs=[...BOND_INSTRUMENTS.map(x=>x.id),Object.keys(MOON_SHELLS)[0],TIDE_BELL_ID,BAMBOO_FLASK_ID];
 for(const id of keyIDs){
  assert.ok(!Object.hasOwn(ITEM_DEFS,id));
  assert.equal(grantItemTo(v,'hizuki',id),null);
  assert.equal(grantItemTo(v,'bag',id),null);
  assert.equal(transferItem(v,'bag','hizuki',id),null);
  assert.equal(canUseItem(v,{hp:100,mp:20},id),false);
 }
 assert.equal(carriedTotal(v,'hizuki'),CARRY_LIMIT);
 assert.deepEqual(migrateInventory(v),v);
});
