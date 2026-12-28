import {test,before} from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,access,readdir,rm} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
let output;
before(async()=>{output=await mkdtemp(join(tmpdir(),'hanachigiri-release-'));execFileSync(process.execPath,['tools/build-site.mjs','--out',output],{cwd:root});});
test('Pages root launches the story from the start, not the visual comparison', async()=>{
 const production=await readFile(join(root,'index.html'),'utf8');
 const built=await readFile(join(output,'index.html'),'utf8');
 assert.equal(production,built,'branch deployment and Actions artifact have the same entry');
 for(const rootURL of ['https://hihosir.github.io/kikokuno-hanachigiri/','https://hihosir.github.io/kikokuno-hanachigiri/index.html']){
  const start=new URL(rootURL+'?v=entryCheck#save');let next;
  const script=production.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script,'root must canonicalize to game, not boot prototype');
  runInNewContext(script,{URL,location:{href:start.href,search:start.search,hash:start.hash,replace:v=>next=v}});
  assert.equal(next,'https://hihosir.github.io/kikokuno-hanachigiri/game/?v=entryCheck#save');
 }
 const html=await readFile(join(output,'game/index.html'),'utf8');
 assert.match(production,/<a href="\.\/game\/">/);
 assert.match(html,/はじめから/u);
 assert.doesNotMatch(html,/造形比較|従来調|試遊版/u);
 const game=await readFile(join(output,'game/app.mjs'),'utf8');
 assert.match(game,/const openingPick=true/);
 assert.match(game,/const heroDefault='3d'/);
 assert.doesNotMatch(game,/reviewParams\.get\('(?:hero|view|proportions|elders|eyes)'\)/);
});
test('playable dependencies exist at a Pages project subpath and authoring-only references stay out',async()=>{
 const base=join(output,'game');
 for(const file of await readdir(base)){
  if(!file.endsWith('.mjs'))continue;
  const js=await readFile(join(base,file),'utf8');
  for(const match of js.matchAll(/['"](\.\/[^'"]+?\.(?:js|mjs))(?:\?[^'"]*)?['"]/g)){
   await access(join(base,match[1]));
  }
 }
 for(const name of ['hizuki-c2-mesh.bin','hizuki-c2-motion.bin','hizuki-c2-tea.bin','hizuki-eye-paint.png','valley-elder-f-astra.bin','valley-elder-m-astra.bin','LICENSE-three.txt'])await access(join(base,'assets',name));
 for(const name of ['couple-sculpt.html','assets/elder-style-reference','assets/valley-elder-m.bin'])await assert.rejects(access(join(base,name)),{code:'ENOENT'});
});
test('new game does not overwrite the playable classic or remove the studies index',async()=>{
 assert.match(await readFile(join(output,'classic.html'),'utf8'),/木漏れ日の村/);
 assert.equal(await readFile(join(root,'classic.html'),'utf8'),await readFile(join(output,'classic.html'),'utf8'));
 assert.match(await readFile(join(output,'studies.html'),'utf8'),/試作一覧/);
});
import {after} from 'node:test';
after(async()=>{if(output)await rm(output,{recursive:true,force:true});});

test('README uses the canonical direct game URL and describes the current west-to-wind progression',async()=>{
 const readme=await readFile(join(root,'README.md'),'utf8');
 assert.match(readme,/\[本編を遊ぶ\]\(https:\/\/hihosir\.github\.io\/kikokuno-hanachigiri\/game\/\)/);
 assert.match(readme,/西の大地/);assert.match(readme,/風鳴き橋/);assert.match(readme,/雫森/);
 assert.doesNotMatch(readme,/北東の大陸/);
});
