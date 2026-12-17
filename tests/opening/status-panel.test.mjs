import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {OPENING_HERO} from '../../game/opening-encounters.mjs';
import {statusValues} from '../../game/status-panel.mjs';

test('status values use current vitals and the dedicated spell power without changing them',()=>{
 const vitals={hp:23,mp:10,items:1};
 assert.deepEqual(statusValues(OPENING_HERO,vitals),{hp:'23 / 42',mp:'10 / 15',atk:'14',def:'9',speed:'13',spellPower:'10'});
 assert.deepEqual(vitals,{hp:23,mp:10,items:1});
});
test('spell power is presented in the exploration status dialog only',()=>{
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(html,/<dialog[^>]+id="hero-status-panel"[^>]*>[\s\S]+術力[\s\S]+data-stat="spellPower"[\s\S]+<\/dialog>/);
 assert.doesNotMatch(html.match(/<section id="dusk-skirmish"[\s\S]*?<\/section>/)[0],/術力/);
 const battle=js.slice(js.indexOf('function showCombat'),js.indexOf('function warmBattle'));
 assert.doesNotMatch(battle,/術力|spellPower/);
});
