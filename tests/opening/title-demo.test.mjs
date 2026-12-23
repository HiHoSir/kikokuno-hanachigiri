import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sampleTitleDemo,TITLE_DEMO_DURATION} from '../../game/title-demo.mjs';

test('the title loops through its three quiet landscape shots behind the menu',()=>{
 const scan=Array.from({length:TITLE_DEMO_DURATION*4},(_,i)=>sampleTitleDemo(i/4,402/874));
 assert.deepEqual([...new Set(scan.map(s=>s.id))],['brook','terraces','lake']);
 assert.deepEqual([...new Set(scan.map(s=>s.zone))],['valley','lake']);
 assert.deepEqual(sampleTitleDemo(TITLE_DEMO_DURATION+4,1.7),sampleTitleDemo(4,1.7));
 assert.notDeepEqual(sampleTitleDemo(1,1.7).eye,sampleTitleDemo(5,1.7).eye);
 for(let i=1;i<scan.length;i++){
  const p=scan[i-1],q=scan[i];
  assert.ok(q.fade>=0&&q.fade<=1&&q.eye.every(Number.isFinite));
  if(p.id!==q.id)assert.ok(q.fade===1,'shot cut is covered by the fade');
 }
});
test('reduced motion holds a still and the phone portrait composes differently',()=>{
 assert.deepEqual(sampleTitleDemo(1,.46,true),sampleTitleDemo(23,.46,true));
 assert.notDeepEqual(sampleTitleDemo(4,.46).eye,sampleTitleDemo(4,2.17).eye);
 assert.equal(sampleTitleDemo(4,.46,true).fade,0);
});
test('both game choices are offered on the title, with a separate natural sound control',async()=>{
 const html=await readFile(new URL('../../game/index.html',import.meta.url),'utf8');
 assert.match(html,/<h1[^>]*>鬼哭の花契り<\/h1>/);
 assert.match(html,/id="opening-resume"[^>]*disabled/);
 assert.match(html,/id="title-sound"[^>]*aria-pressed="false"/);
 assert.match(html,/id="opening-start"[^>]*>はじめから/);
});

test('the loading screen does not expose a map name or gameplay controls before JavaScript starts',async()=>{
 const html=await readFile(new URL('../../game/index.html',import.meta.url),'utf8');
 const css=await readFile(new URL('../../game/style.css',import.meta.url),'utf8');
 assert.match(html,/<main\b[^>]*\bdata-cinema="loading"/);
 assert.match(css,/#game\[data-cinema=loading\]\s*:is\(header,footer,#pad,#buttons\)/);
});
