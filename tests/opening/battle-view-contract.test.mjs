import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {battleViewport} from '../../game/dialogue-ui.mjs';
import {fieldBattleCut} from '../../game/field-combat-plan.mjs';
import {enemySpriteFrame} from '../../game/enemy-sizes.mjs';

const read=p=>readFileSync(new URL('../../game/'+p,import.meta.url));
const gitBlob=file=>createHash('sha1').update('blob '+file.length+'\0').update(file).digest('hex');

// Baseline is the last revision BEFORE the first readable-UI change,
// 504ef9b0e28ee05bc7ff7eed9385615b8666cd3c. UI never owns camera geometry.
test('battle camera uses the original full-screen viewport, independent of HUD',()=>{
 for(const [w,h] of [[852,393],[667,375],[393,852],[320,568]]){
  assert.deepEqual(battleViewport(w,h).scene,{x:0,y:0,width:w,height:h});
 }
});
test('original battle shot and enemy framing contract is restored',()=>{
 assert.equal(fieldBattleCut('ready'),'hero');
 assert.equal(enemySpriteFrame('mouse',{x:0,y:0,z:0}),null);
 // Relocation changes only the import URL. Normalize that URL so the
 // historical camera implementation is still protected by its original SHA.
 assert.equal(fieldBattleCut('status'),'wide');
 const plan=read('field-combat-plan.mjs').toString().replace("status:'ready',",'').replace('./runtime/world-study/springs-encounter.mjs','../prototypes/current/dist/world-study/springs-encounter.mjs');
 assert.equal(gitBlob(Buffer.from(plan)),'0b1e3613ae98dee83340034ef2890c5a5c41430b');
 const canonical=read('runtime/world-study/springs-encounter.mjs').toString().replace('../combat-lab/review/','../../../combat-lab/dist/review/');
 assert.equal(gitBlob(Buffer.from(canonical)),gitBlob(readFileSync(new URL('../../prototypes/current/dist/world-study/springs-encounter.mjs',import.meta.url))));
 // 2026-12-29: user-approved two-metre humanoid yokai; camera implementation above remains byte-identical.
 // 2026-12-30: approved distinct red crab shares the existing crab dimensions.
 const sizes=read('enemy-sizes.mjs').toString();
 assert.match(sizes,/^ redCrab:size\(\.84,502,344,\[\.47,\.28\],\.64\),$/m);
 assert.equal(gitBlob(Buffer.from(sizes.replace(/^ (?:redCrab|bambooMouse|oldKodama|mossWall|sawaHime):size[^\n]*\n/gm,''))),'bff2ff2e73cf34cd0bc062ac01d2cd58b15b6a71');
 const app=read('app.mjs').toString();
 assert.match(app,/enemySpriteFrame\(event\.enemy,\{x:fx,y,z:fz\}\)/);
 assert.doesNotMatch(read('style.css').toString(),/\[data-battle-layout[^\]]*\][^{\n]*#view/);
});
test('battle overlay uses fixed lower anchors, never camera-following dialogue placement',()=>{
 const app=read('app.mjs').toString(),css=read('style.css').toString();
 assert.doesNotMatch(app,/placeDialogue\(combatPanel/);
 assert.doesNotMatch(css,/#dusk-skirmish[^{}]*\[data-placement/);
 assert.match(css,/#game\[data-encounter\] #dusk-skirmish\{[^}]*left:auto;right:max\(12px,env\(safe-area-inset-right\)\);bottom:max\(8px,env\(safe-area-inset-bottom\)\);top:auto;transform:none/);
});
test('battle header only names the player; enemy details require opening debug parameters',()=>{
 const html=read('index.html').toString(),app=read('app.mjs').toString();
 assert.match(html,/<strong id="skirmish-name">緋月<\/strong>/);
 assert.match(app,/setRubyText\(\$\('skirmish-name'\),p\?'仲間':'緋月'\)/);
 assert.equal([...app.matchAll(/setRubyText\(\$\('skirmish-name'\)/g)].length,1);
 assert.doesNotMatch(app,/\$\('debug-live'\)\.textContent=[^;]*v\.enemy(?:HP|MP)/);
 assert.match(app,/\$\('debug-live-detail'\)\.textContent=[^;]*v\.enemyHP/);
});


test('the victory and defeat results suppress the entire party vital-stat header while retaining rewards and advance controls',()=>{
 const app=read('app.mjs').toString(),css=read('style.css').toString();
 assert.match(app,/const hud=battleHudVisibility\(state.mode\)/);
 assert.match(app,/combatPanel\.hidden=!hud\.visible/);
 assert.match(app,/combatPanel\.toggleAttribute\('data-result',!hud\.vitals\)/);
 assert.match(css,/#dusk-skirmish\[data-result\] header\s*\{\s*display:none/);
 assert.match(app,/result=state.mode==='win'\|\|state.mode==='lose'/);
 assert.match(app,/\+heartLine\+rareLine\+defeatLine/);
 assert.match(app,/move==='close'\?!result/);
});
