import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PARAMETER_NAMES,parameterText,PARAMETER_RUBY,battleVitalText} from '../../game/parameter-labels.mjs';
import {rubySegments} from '../../game/furigana.mjs';
import {STAT_LABELS} from '../../game/shop-menu.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('Hanamusubi names are retained, with the existing speed and spell-power attributes',()=>{
 assert.deepEqual(PARAMETER_NAMES,{level:'段',hp:'体力',mp:'技',atk:'攻撃力',def:'守備力',speed:'素早さ',spellPower:'術力',heart:'心の数',next:'次の段まで'});
 assert.equal(parameterText({atk:14,def:9,speed:13}),'攻撃力 14　守備力 9　素早さ 13');
 for(const [name,segments] of Object.entries(PARAMETER_RUBY))assert.deepEqual(rubySegments(name),segments);
 const html=read('game/index.html');
 for(const key of ['level','hp','mp','atk','def','speed','spellPower','heart','next'])assert.ok(html.includes('<dt>'+PARAMETER_NAMES[key]+'</dt><dd data-stat="'+key+'">'),key);
 const app=read('game/app.mjs');assert.match(app,/partyStatusView\(/);assert.match(read('game/party-exploration-menu.mjs'),/heart:String\(member.heart\?\?0\)/);assert.match(app,/renderEquipmentPage\(/);assert.match(read('game/equipment-menu.mjs'),/previewGear\(/);
 for(const key of ['atk','def','speed','spellPower'])assert.equal(STAT_LABELS[key],PARAMETER_NAMES[key]);
 const debug=read('game/debug-menu.mjs');assert.match(debug,/PARAMETER_NAMES\.atk/);assert.match(debug,/PARAMETER_NAMES\.def/);
});


test('long vitality labels are used outside the battle HUD',()=>{
 assert.equal(parameterText({hp:42,mp:15},['hp','mp']),'体力 42　技 15');
 assert.equal(battleVitalText({level:1,hp:42,mp:15},30,5),'1段　体 30/42　技 5/15');
 assert.deepEqual(rubySegments('体力'),[['体力','たいりょく']]);
 assert.match(read('game/exploration-menu.mjs'),/PARAMETER_NAMES\[key\]/);
 assert.match(read('game/runtime/lake-interior-3d/live-room.mjs'),/PARAMETER_NAMES\.hp/);
 assert.match(read('game/app.mjs'),/battleVitalText\(heroStats,vitals.hp,vitals.mp\)/);
 const app=read('game/app.mjs');assert.doesNotMatch(app,/debug-live[^\n]*　体 /);
});
