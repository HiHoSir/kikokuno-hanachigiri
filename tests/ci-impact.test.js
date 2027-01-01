import test from 'node:test';
import assert from 'node:assert/strict';
import {selectImpact,cacheOnly,validReceipt,ALL_GROUPS} from '../tools/ci-impact.mjs';
const selected=(...paths)=>selectImpact(paths);
test('local shop CSS requires shop checks, not unrelated battle or traversal',()=>{
 assert.deepEqual(selected('game/shop-menu.css').groups,['shop']);
});
test('warp and combat model changes select the union of impacted suites',()=>{
 assert.deepEqual(selected('game/enishi-sound.mjs','game/assets/opponents/foo.glb').groups,['party-combat','party-rewards','forest']);
});
test('shared runtime, save data and unclassified files conservatively select all',()=>{
 for(const path of ['game/app.mjs','game/suspend.mjs','game/unknown-new-effect.mjs','.github/workflows/map.yml','tools/build-site.mjs','game/assets/unknown.png']){
  assert.deepEqual(selected(path).groups,ALL_GROUPS,path);
 }
});
test('narrow forest vegetation still covers shared field and shadow',()=>{
 const p=selected('game/assets/forest-plant-bamboo-0.webp');
 assert.ok(p.groups.includes('forest')&&p.groups.includes('walk')&&p.groups.includes('shadow')&&p.groups.includes('world'));
 assert.ok(!p.groups.includes('party-rewards'));
});
test('docs-only skips unit and browser; manual invokes all',()=>{
 assert.deepEqual(selected('docs/superpowers/specs/x.md'),{unit:false,groups:[]});
 assert.deepEqual(selectImpact([],true),{unit:true,groups:ALL_GROUPS});
});
test('cache version change is not a runtime logic difference',()=>{
 assert.ok(cacheOnly("import {x} from './a.mjs?v=old';","import {x} from './a.mjs?v=new';"));
 assert.ok(!cacheOnly("import {x} from './a.mjs?v=old';","import {y} from './a.mjs?v=new';"));
 assert.ok(!cacheOnly("const x='x?v=1';","const x='x?v=2';"));
 assert.ok(!cacheOnly("import './a.mjs?v=old';","import './b.mjs?v=old';"));
});
test('receipt requires exact main tree and expected source run and PR head',()=>{
 const expected={tree:'abc',head:'def',runId:'10'};
 assert.ok(validReceipt({schema:1,...expected},expected));
 for(const changed of [{schema:2},{tree:'old'},{head:'other'},{runId:'11'}])
  assert.equal(validReceipt({schema:1,...expected,...changed},expected),false);
 assert.equal(validReceipt(null,expected),false);
});
test('actual diff excludes cache-only changes and preserves real logic changes',async()=>{
 const {mkdtempSync,writeFileSync,mkdirSync,rmSync}=await import('node:fs');
 const {tmpdir}=await import('node:os');
 const {join}=await import('node:path');
 const {execFileSync}=await import('node:child_process');
 const {fileURLToPath}=await import('node:url');
 const cwd=mkdtempSync(join(tmpdir(),'impact-ci-'));
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']});
 const check=(a,b)=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('../tools/ci-impact.mjs',import.meta.url)),'diff',a,b],{cwd,encoding:'utf8'}));
 try{
  git('init','-q');git('config','user.email','qa@example.invalid');git('config','user.name','CI QA');
  mkdirSync(join(cwd,'game'));writeFileSync(join(cwd,'game','app.mjs'),"import {x} from './a.mjs?v=old';");
  writeFileSync(join(cwd,'game','shop-menu.css'),'a{color:red}');
  git('add','.');git('commit','-qm','base');const base=git('rev-parse','HEAD').trim();
  writeFileSync(join(cwd,'game','app.mjs'),"import {x} from './a.mjs?v=new';");
  writeFileSync(join(cwd,'game','shop-menu.css'),'a{color:blue}');
  git('add','.');git('commit','-qm','narrow');
  assert.deepEqual(check(base,'HEAD'),{unit:true,groups:['shop']});
  writeFileSync(join(cwd,'game','app.mjs'),"import {y} from './a.mjs?v=new';");
  git('add','.');git('commit','-qm','shared');
  assert.deepEqual(check(base,'HEAD'),{unit:true,groups:ALL_GROUPS});
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
