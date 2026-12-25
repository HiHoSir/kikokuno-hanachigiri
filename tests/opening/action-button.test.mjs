import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf-8');
for(const [scene,html,js,menu] of [
 ['field','game/index.html','game/app.mjs','hero-status-button'],
 ['room','prototypes/current/dist/lake-interior-3d/index.html','prototypes/current/dist/lake-interior-3d/main.mjs','room-menu']
]){
 test(scene+' uses an accessible icon menu and canvas action rather than an A button',()=>{
  assert.doesNotMatch(read(html),/<button[^>]*id="action"/);
  assert.match(read(html),new RegExp('id="'+menu+'"[^>]*aria-label="メニュー"[^>]*>\x3csvg'));
  assert.match(read(js),/onTap:/);
  assert.doesNotMatch(read(js),/A または本文タップ/);
 });
}
