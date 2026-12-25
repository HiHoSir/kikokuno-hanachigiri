import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = name => readFileSync(new URL('../../' + name, import.meta.url), 'utf-8');
for (const [scene, html, js, variable] of [
 ['field and story', 'game/index.html', 'game/app.mjs', 'action'],
 ['lake interiors', 'prototypes/current/dist/lake-interior-3d/index.html',
  'prototypes/current/dist/lake-interior-3d/main.mjs', 'act'],
]) {
 test(scene + ' uses a single visible A label without changing it on target changes', () => {
  const controls=read(html), script=read(js);
  assert.match(controls, /<button\b[^>]*\bid="action"[^>]*>A <span data-action-label><\/span><\/button>/);
  assert.match(controls, /\bid="action"[^>]*\baria-label="Aボタン"/);
  assert.doesNotMatch(script, new RegExp('\\b'+variable+'\\.textContent\\s*[=!]?='));
 });
}
