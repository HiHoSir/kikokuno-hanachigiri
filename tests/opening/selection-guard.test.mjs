import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
test('both gameplay entry points use the shared selection guard',async()=>{
 const field=await read('../../game/index.html'),room=await read('../../game/runtime/lake-interior-3d/index.html');
 assert.match(field,/href="\.\/touch-ui\.css\?v=selectionGuard1"/);
 assert.match(room,/href="\.\.\/\.\.\/touch-ui\.css\?v=selectionGuard1"/);
});
test('gameplay selection guard covers descendants and live dialogs, preserving editors and debug scope',async()=>{
 const css=await read('../../game/touch-ui.css');
 assert.match(css,/#game:not\(\[data-debug-battle\]\):not\(\[data-explore-debug\]\)/);
 assert.match(css,/html\[data-live\] #view,html\[data-live\] #room-service/);
 assert.match(css,/-webkit-user-select:none;user-select:none;-webkit-touch-callout:none/);
 assert.match(css,/:is\(input,textarea,\[contenteditable\]:not\(\[contenteditable="false"\]\)\)/);
 assert.match(css,/-webkit-user-select:text;user-select:text;-webkit-touch-callout:default/);
});
