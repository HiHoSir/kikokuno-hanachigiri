import {before,after,test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm,stat,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=new URL('..',import.meta.url).pathname;
let output;
before(async()=>{output=await mkdtemp(join(tmpdir(),'hanachigiri-release-production-'));execFileSync(process.execPath,['tools/build-site.mjs','--out',output,'--production'],{cwd:root});});
after(async()=>{if(output)await rm(output,{recursive:true,force:true});});
const exists=async p=>{try{await stat(join(output,p));return true;}catch{return false;}};
const read=p=>readFile(join(output,p),'utf8');
test('public artifact excludes original trials but preserves the canonical entry and explicit game QA route',async()=>{
 for(const path of ['index.html','game/index.html','game/qa.html','game/debug.html','game/world-expedition.html','game/runtime/lake-interior-3d/index.html','authoring/hizuki-c2/2026-12-17/field/hizuki-c2-mesh.bin'])assert.ok(await exists(path),path);
 for(const path of ['classic.html','studies.html','demo-3d2d.html','block-map-editor.html','house-block-editor.html','prototypes','old','src','maps','assets'])assert.equal(await exists(path),false,path);
 assert.match(await read('game/index.html'),/data-release-mode="production"/);
 assert.match(await read('game/qa.html'),/data-release-mode="qa"/);
 assert.match(await read('game/debug.html'),/data-release-mode="qa"/);
 assert.match(await read('game/debug.html'),/href="\.\/qa\.html\?exploreDebug=1/);
 assert.match(await read('game/runtime/lake-interior-3d/index.html'),/frameElement\?\.lakeRoomBridge/);
});
test('published trial copies of obsolete field binaries are excluded, but required authoring and rowing assets stay',async()=>{
 for(const f of ['hizuki-c2-mesh.bin','hizuki-c2-motion.bin','hizuki-c2-tea.bin']){
  assert.equal(await exists('game/assets/'+f),false,f);
  assert.ok(await exists('authoring/hizuki-c2/2026-12-17/field/'+f),f);
 }
 assert.ok(await exists('game/assets/hizuki-c2-row.bin'));
});
test('production launch ignores all QA parameters while keeping the supported graphics setting',async()=>{
 const {launchMode}=await import('../game/release-mode.mjs');
 const raw='?debug=1&enemy=frog&exploreDebug=1&preview=boat&qa=1&nature=cards&roomView=legacy&graphics=balanced&v=x';
 const prod=launchMode(raw,'production');
 assert.equal(prod.qaEntry,false);assert.equal(prod.params.toString(),'graphics=balanced&v=x');
 assert.equal(launchMode(raw,'qa').params.get('debug'),'1');
 assert.equal(launchMode(raw,'qa').qaEntry,true);
 assert.equal(launchMode(raw).params.get('debug'),'1');
});
test('the production game and its room use the same launch policy rather than reading raw query flags',async()=>{
 const app=await read('game/app.mjs'),rooms=await read('game/lake-rooms.mjs');
 assert.match(app,/launchMode\(location\.search,document\.documentElement\.dataset\.releaseMode\)/);
 assert.doesNotMatch(app,/new URLSearchParams\(location\.search\)/);
 assert.match(app,/if\(qaEntry\|\|debugConfig\|\|exploreDebug/);
 assert.match(rooms,/launchMode\(doc\.defaultView\.location\.search,doc\.documentElement\.dataset\.releaseMode\)/);
});
test('a public-only build can disable even the separate QA entry at build time',async()=>{
 const pure=await mkdtemp(join(tmpdir(),'hanachigiri-release-public-only-'));
 try{
  execFileSync(process.execPath,['tools/build-site.mjs','--out',pure,'--production-only'],{cwd:root});
  const names=await readdir(join(pure,'game'));
  assert.ok(names.includes('index.html'));
  for(const name of ['qa.html','debug.html','debug-menu.mjs','world-expedition.html'])assert.ok(!names.includes(name),name);
  assert.match(await readFile(join(pure,'game/index.html'),'utf8'),/data-release-mode="production"/);
 }finally{await rm(pure,{recursive:true,force:true});}
});
test('production allows opt-in visual actor-shadow and performance trials without enabling QA or saving settings',async()=>{
 const {launchMode}=await import('../game/release-mode.mjs');
 const prod=launchMode('?perf=1&actorShadow=1&qa=1&debug=1&exploreDebug=1','production');
 assert.equal(prod.qaEntry,false);
 assert.deepEqual(Object.fromEntries(prod.params),{perf:'1',actorShadow:'1'});
 assert.deepEqual(Object.fromEntries(launchMode('?perf=2&actorShadow=0&qa=1','production').params),{});
 assert.deepEqual(Object.fromEntries(launchMode('?v=ordinary','production').params),{v:'ordinary'});
});
