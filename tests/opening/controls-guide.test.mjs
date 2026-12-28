import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
const html=source('game/index.html');
const noRuby=s=>s.replace(/<rt>[\s\S]*?<\/rt>/g,'').replace(/<[^>]+>/g,'');
test('the title and existing settings offer the same discoverable controls guide',()=>{
 const title=html.match(/<section id="opening"[\s\S]*?<\/section>/)[0];
 const settings=html.match(/<div class="menu-page" data-field-page="settings"[\s\S]*?<\/div>/)[0];
 assert.match(title,/id="opening-help"[^>]*aria-haspopup="dialog"[^>]*aria-controls="controls-guide"/);
 assert.match(settings,/id="settings-help"[^>]*aria-haspopup="dialog"[^>]*aria-controls="controls-guide"/);
 assert.match(title,/class="title-control-hint"/);
 const dialog=html.match(/<dialog id="controls-guide"[\s\S]*?<\/dialog>/)?.[0];
 assert.ok(dialog,'shared guide dialog');
 const text=noRuby(dialog);
 for(const phrase of ['縦持ち','横持ち','画面をドラッグ','スティック','大きく','WASD','方向キー','Shift','E・Enter・Space','Mキー','≡','タップ','閉じる'])assert.ok(text.includes(phrase),phrase);
});
test('the guide does not introduce controllers or change the existing gesture and keyboard contract',()=>{
 const app=source('game/app.mjs'),css=source('game/touch-ui.css'),stick=source('game/stick-input.mjs');
 assert.match(css,/@media \(orientation: portrait\)\{\s*#game #pad,#view #pad\{display:none\}/);
 assert.match(app,/bindPortraitSwipe\(screen,/);assert.match(app,/'enter'\|\|k===' '/);
 assert.match(app,/k==='m'/);assert.match(stick,/keys.has\('shift'\)/);
 assert.match(app,/bindControlsGuide\(/);
});
test('the guide text uses explicit correct ruby for all written kanji',()=>{
 const section=html.match(/<dialog id="controls-guide"[\s\S]*?<\/dialog>/)?.[0];assert.ok(section);
 const unmarked=section.replace(/<ruby>[\s\S]*?<\/ruby>/g,'').replace(/<[^>]+>/g,'');
 assert.doesNotMatch(unmarked,/[\p{Script=Han}々〆]/u);
 assert.match(section,/<ruby>画面<rt>がめん<\/rt><\/ruby>/);
 assert.match(section,/<ruby>縦持<rt>たても<\/rt><\/ruby>ち/);
 assert.match(section,/<ruby>横持<rt>よこも<\/rt><\/ruby>ち/);
});
test('device input and orientation choose the visible controls, with a manual all-inputs switch',()=>{
 const css=source('game/controls-guide.css'),js=source('game/controls-guide.mjs');
 for(const role of ['guide-touch','guide-keyboard','guide-vertical','guide-horizontal'])assert.match(html,new RegExp('data-'+role));
 assert.match(html,/id="controls-guide-more"[^>]*aria-expanded="false"/);
 assert.match(css,/@media\(pointer:coarse\)[\s\S]*?\[data-guide-keyboard\]/);
 assert.match(css,/@media\(pointer:fine\)[\s\S]*?\[data-guide-touch\]/);
 assert.match(css,/@media\(pointer:coarse\) and \(orientation:portrait\)[\s\S]*?\[data-guide-horizontal\]/);
 assert.match(css,/@media\(pointer:coarse\) and \(orientation:landscape\)[\s\S]*?\[data-guide-vertical\]/);
 assert.match(js,/setAttribute\('aria-expanded',String\(all\)\)/);
 assert.match(js,/guide\.dataset\.allInputs/);
 assert.doesNotMatch(js,/userAgent/);
});
