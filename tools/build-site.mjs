import {HIZUKI_FIELD_DIR,HIZUKI_FIELD_FILES} from '../game/hizuki-field-release.mjs';
// Publish only the current runtime. Archive/skills/tests never enter Pages.
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(new URL('..',import.meta.url).pathname);
const args=process.argv.slice(2),outIndex=args.indexOf('--out'),outArg=outIndex>=0?args[outIndex+1]:null;
const publicOnly=args.includes('--production-only'),production=publicOnly||args.includes('--production');
if(outIndex>=0&&(!outArg||!/^hanachigiri-release-/.test(path.basename(outArg))))throw Error('Invalid isolated build output');
async function buildSite(out,release=false,withoutQA=false){
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const item of (release?['index.html']:['index.html','classic.html','demo-3d2d.html','demo-3d2d-oblique.html','demo-3d2d-textured-v4.html','demo-3d2d-woodgrain-v5.html','demo-3d2d-watercolor-v6.html','demo-3d2d-landscape-v7.html','demo-3d2d-sakura-layers-v8.html','demo-3d2d-sakura-shared-character-v9.html','demo-3d2d-sakura-roots-v10.html','demo-3d2d-sakura-roots-2d-v11.html','demo-3d2d-sakura-lsystem-v12.html','demo-3d2d-watercolor-trees-v13.html','demo-3d2d-village-watercolor-v14.html','demo-3d2d-house-model-locked-v17.html','demo-height-town-v1.html','demo-image-first-3d-v3.html','house-block-editor.html','block-map-editor.html','src','maps','assets']))fs.cpSync(path.join(root,item),path.join(out,item),{recursive:true,filter:source=>path.basename(source)!=='old'});
const inspect=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){if(e.name==='old')throw Error('Archive leaked into publication');inspect(p);}else if(/\.(js|html|json)$/.test(e.name)&&/(?:["'`])(?:\.\.\/)*old\//.test(fs.readFileSync(p,'utf8')))throw Error('Current runtime references archive: '+p);}};
inspect(out);console.log('Built current map runtime only: dist/ (archive excluded)');

// The branch root and Actions artifact both redirect to the canonical game/.
// Keep the original map in classic.html until the separate release pruning step.
if(!release)fs.cpSync(path.join(root,'prototypes','index.html'),path.join(out,'studies.html'));
fs.cpSync(path.join(root,'game'),path.join(out,'game'),{recursive:true});
if(!release)for (const prototype of ['current','combat-lab','legacy/terrace-village','legacy/village-scenes']) {
  const rel = path.join('prototypes',prototype,'dist');
  fs.cpSync(path.join(root,rel),path.join(out,rel),{recursive:true});
}

// Publish only the approved main-story field model and matching field clips.
const fieldDir=path.join(out,HIZUKI_FIELD_DIR);
fs.mkdirSync(fieldDir,{recursive:true});
for(const name of Object.values(HIZUKI_FIELD_FILES))
 fs.copyFileSync(path.join(root,HIZUKI_FIELD_DIR,name),path.join(fieldDir,name));

// The story encounter uses only this curated set of matching C2 combat clips.
const {archiveBase,fieldBattleClips}=await import('../game/field-combat-plan.mjs');
const combatDir=path.join(archiveBase.replace(/^\.\.\//,''),'combat');
const clipManifest=JSON.parse(fs.readFileSync(path.join(root,combatDir,'clips.json'),'utf8'));
fs.mkdirSync(path.join(out,combatDir),{recursive:true});
for(const name of ['weapons.json','katana-scabbard.json',...fieldBattleClips.flatMap(key=>{
 const clip=clipManifest.clips[key];
 return [clip.poseBank,clip.track];
})])fs.copyFileSync(path.join(root,combatDir,name),path.join(out,combatDir,name));
fs.writeFileSync(path.join(out,combatDir,'clips.json'),JSON.stringify({...clipManifest,
 clips:Object.fromEntries(fieldBattleClips.map(key=>[key,clipManifest.clips[key]]))
}));

if(release){
 const game=path.join(out,'game'),html=fs.readFileSync(path.join(game,'index.html'),'utf8');
 const marked=(source,mode)=>source.replace('<html lang="ja">','<html lang="ja" data-release-mode="'+mode+'">');
 fs.writeFileSync(path.join(game,'index.html'),marked(html,'production'));
 fs.writeFileSync(path.join(game,'qa.html'),marked(html,'qa')
  .replace('<title>鬼哭の花契り</title>','<title>鬼哭の花契り（検査専用）</title>')
  .replace('<p>鬼と人を結ぶ物語</p>','<p>検査専用・本編の記録には影響しません</p>'));
 const debug=path.join(game,'debug.html');
 fs.writeFileSync(debug,marked(fs.readFileSync(debug,'utf8'),'qa')
  .replaceAll('href="./index.html?exploreDebug=1','href="./qa.html?exploreDebug=1')
  .replaceAll('href="./index.html?debug=1','href="./qa.html?debug=1'));
 const world=path.join(game,'world-expedition.html');
 fs.writeFileSync(world,marked(fs.readFileSync(world,'utf8'),'qa'));
 // Hosted rooms are runtime dependencies, not standalone public studies.
 // Only a real parent-provided bridge may initialize a published room.
 const room=path.join(game,'runtime/lake-interior-3d/index.html');
 const roomHTML=marked(fs.readFileSync(room,'utf8'),'production');
 fs.writeFileSync(room,roomHTML.replace(/<script type="module" src="([^"]+)"><\/script>/,
  (_,src)=>'<script type="module">if(window.frameElement?.lakeRoomBridge){import('+JSON.stringify(src)+')}else location.replace("../../index.html");</script>'));
 // The active field renderer loads approved authoring copies, not these
 // earlier trial binaries. Keep source and full QA build intact.
 for(const name of ['hizuki-c2-mesh.bin','hizuki-c2-motion.bin','hizuki-c2-tea.bin'])
  fs.rmSync(path.join(game,'assets',name),{force:true});
 if(withoutQA)for(const name of ['qa.html','debug.html','debug-menu.mjs','world-expedition.html'])
  fs.rmSync(path.join(game,name),{force:true});
 console.log('Built public game'+(withoutQA?' without QA entry':' plus explicit QA entry')+': '+path.basename(out));
}
}
if(outArg)await buildSite(path.resolve(outArg),production,publicOnly);
else if(production)await buildSite(path.join(root,'dist-release'),true,publicOnly);
else {await buildSite(path.join(root,'dist'));await buildSite(path.join(root,'dist-release'),true);}
