import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile,stat} from 'node:fs/promises';
import {atlasWidth,atlasHeight,cell,poseFor,walkSpeed} from '../prototypes/current/dist/webgl/hizuki.mjs';
const runtime=new URL('../prototypes/current/dist/',import.meta.url);
const load=p=>readFile(new URL(p,runtime));
test('the C2 atlas is the same eight-direction asset used by outdoor scenes and battle',async()=>{
 const png=await load('webgl/assets/hizuki-c2-field.png');
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[atlasWidth,atlasHeight]);
 assert.equal(cell.ax,48); assert.equal(cell.ay,132);
 for(const [dir,maxWalk] of [8,8,6,6,6,6,6,8].entries()){
  const standing=poseFor(dir,false,0);assert.equal(standing.col,0);
  const frames=new Set(Array.from({length:100},(_,j)=>poseFor(dir,true,walkSpeed*1.05*j/100).col));
  assert.equal(frames.size,maxWalk);
  assert.equal(frames.has(0),false);
 }
 assert.equal(new Set(Array.from({length:8},(_,dir)=>poseFor(dir,false).row)).size,8);
 for(const p of ['webgl/app.mjs','corner/render.mjs','battle-study/ui.mjs'])
  assert.match((await load(p)).toString(),/hizukiAtlas/);
 assert.match((await load('godot/index.pck')).toString('latin1'),/hizuki-c2-field/);
 const config=JSON.parse((await load('config.json')).toString());
 assert.equal(config.fileSizes['index.pck'],(await stat(new URL('godot/index.pck',runtime))).size);
});
