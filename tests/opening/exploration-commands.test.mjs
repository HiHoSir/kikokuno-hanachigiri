import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIELD_COMMANDS,gridMove} from '../../game/exploration-menu.mjs';

test('Hanamusubi command order and D-pad navigation are retained',()=>{
 assert.deepEqual(FIELD_COMMANDS,['items','status','settings','magic','equipment','record','suspend']);
 assert.equal(gridMove(0,'left'),2);
 assert.equal(gridMove(2,'right'),0);
 assert.equal(gridMove(2,'down'),5);
 assert.equal(gridMove(5,'up'),2);
 assert.equal(gridMove(3,'left'),5);
});
test('UI has an enabled equipment page and explicit recovery actions',()=>{
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');
 const commands=[...html.matchAll(/data-field-command="(\w+)"([^>]*)>/g)];
 assert.deepEqual(commands.map(x=>x[1]),FIELD_COMMANDS);
 assert.doesNotMatch(commands[4][2],/\bdisabled\b/);
 assert.match(html,/data-field-menu-consume>使う/);
 assert.match(html,/data-field-menu-cast>使う/);
 assert.match(html,/id="suspend"[^>]*>中断する/);
 assert.match(html,/id="write-record"[^>]*>記録する/);
});
