import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {battleViewport} from '../../game/dialogue-ui.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('outdoor and hosted room use the shared lower dock with a compact icon menu',()=>{
 for(const [path,menu] of [['game/index.html','hero-status-button'],['prototypes/current/dist/lake-interior-3d/index.html','room-menu']]){
  const html=read(path);assert.match(html,/touch-ui\.css/);assert.match(html,new RegExp('class="touch-dock"[^>]*>[\\s\\S]*?id="'+menu+'"'));
  assert.match(html,/class="menu-icon"/);assert.doesNotMatch(html,/id="action"/);
 }
 const css=read('game/touch-ui.css');assert.match(css,/@media\s*\(orientation:\s*portrait\)/);assert.match(css,/@media\s*\(orientation:\s*landscape\)/);
});
test('both scene inputs release movement at orientation change and allow dialogue tap',()=>{
 for(const path of ['game/app.mjs','prototypes/current/dist/lake-interior-3d/main.mjs']){
  const js=read(path);assert.match(js,/bindDialogueTap\(/);assert.match(js,/matchMedia\('\(orientation: portrait\)'\)\.addEventListener\('change'/);
 }
});
test('battle HUD overlay does not change the full-screen camera',()=>{
 for(const [w,h] of [[393,852],[320,568],[852,393],[667,375]])assert.deepEqual(battleViewport(w,h).scene,{x:0,y:0,width:w,height:h});
});
test('inventory has dedicated tabs, distinct selected row and fixed action controls',()=>{
 const html=read('game/index.html');assert.match(html,/data-inventory-tab="hizuki"/);assert.match(html,/data-inventory-tab="bag"/);assert.match(html,/data-inventory-use/);assert.match(html,/data-inventory-transfer/);
 assert.match(read('game/app.mjs'),/inventorySelection/);
 assert.match(read('game/exploration-menu.css'),/\.inventory-actions\s*\{[^}]*position:sticky/);
});
