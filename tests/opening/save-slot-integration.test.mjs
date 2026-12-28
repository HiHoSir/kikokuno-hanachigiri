import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('all three save entry points use slot choices and never a blocking browser confirmation',()=>{
 const app=read('game/app.mjs'),room=read('game/runtime/lake-interior-3d/live-room.mjs'),bridge=read('game/lake-rooms.mjs');
 assert.doesNotMatch(app,/window\.(?:confirm|alert)\(/);
 assert.doesNotMatch(room,/defaultView\.(?:confirm|alert)\(/);
 assert.match(app,/openSaveSlots\(document,/);
 assert.match(room,/openSaveSlots\(dialog.ownerDocument,/);
 assert.match(bridge,/record\(\{\.\.\.snapshot,id:room\},slot\)/);
 assert.match(app,/writeRecord\(browserStorage\(\),checkpointState\(position\),slot\)/);
 assert.match(app,/writeSuspend\(browserStorage\(\),checkpointState\(position\),gardenOpen,activeSaveSlot\)/);
});
test('automatic save failures must be checked for defeat and inn stay',()=>{
 const app=read('game/app.mjs');
 assert.match(app,/if\(!writeSuspend\(browserStorage\(\),checkpointState\(inn\?/);
 assert.match(app,/if\(!writeSuspend\(browserStorage\(\),checkpointState\(innCheckpoint\(lastInn\)\)/);
 assert.match(read('game/runtime/lake-interior-3d/live-room.mjs'),/stay\.saveNotice/);
});
