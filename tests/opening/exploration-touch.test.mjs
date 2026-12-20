import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partyCardValues} from '../../game/exploration-menu.mjs';
test('touch menu has the chosen heading, a close/back target and no virtual controller',()=>{
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 const menu=html.match(/<dialog id="hero-status-panel"[\s\S]*?<\/dialog>/)[0];
 assert.match(menu,/<h2 id="hero-status-title">メニュー<\/h2>/);
 assert.match(menu,/data-menu-close>閉じる/);
 assert.match(menu,/data-menu-party/);
 assert.doesNotMatch(menu,/data-menu-(dir|back|confirm)|menu-controller/);
});
test('party summary has live numerical and bounded gauge values',()=>{
 const stats=partyCardValues({level:7,hp:31,maxHp:42,mp:19,maxMp:15});
 assert.equal(stats.level,'7 段');
 assert.deepEqual(stats.hp,{text:'31/42',ratio:31/42});
 assert.deepEqual(stats.mp,{text:'19/15',ratio:1});
 assert.deepEqual(partyCardValues({hp:0,maxHp:0}).hp,{text:'0/0',ratio:0});
});
