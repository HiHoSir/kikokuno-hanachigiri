import {HIZUKI_FIELD_DIR,HIZUKI_FIELD_FILES} from '../game/hizuki-field-release.mjs';
// Publish only the current runtime. Archive/skills/tests never enter Pages.
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(new URL('..',import.meta.url).pathname),outArg=process.argv[2]==='--out'?process.argv[3]:null,out=outArg?path.resolve(outArg):path.join(root,'dist');
if(outArg&&!/^hanachigiri-release-/.test(path.basename(out)))throw Error('Invalid isolated build output');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const item of ['index.html','demo-3d2d.html','demo-3d2d-oblique.html','demo-3d2d-textured-v4.html','demo-3d2d-woodgrain-v5.html','demo-3d2d-watercolor-v6.html','demo-3d2d-landscape-v7.html','demo-3d2d-sakura-layers-v8.html','demo-3d2d-sakura-shared-character-v9.html','demo-3d2d-sakura-roots-v10.html','demo-3d2d-sakura-roots-2d-v11.html','demo-3d2d-sakura-lsystem-v12.html','demo-3d2d-watercolor-trees-v13.html','demo-3d2d-village-watercolor-v14.html','demo-3d2d-house-model-locked-v17.html','demo-height-town-v1.html','demo-image-first-3d-v3.html','house-block-editor.html','block-map-editor.html','src','maps','assets'])fs.cpSync(path.join(root,item),path.join(out,item),{recursive:true,filter:source=>path.basename(source)!=='old'});
const inspect=dir=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory()){if(e.name==='old')throw Error('Archive leaked into publication');inspect(p);}else if(/\.(js|html|json)$/.test(e.name)&&/(?:["'`])(?:\.\.\/)*old\//.test(fs.readFileSync(p,'utf8')))throw Error('Current runtime references archive: '+p);}};
inspect(out);console.log('Built current map runtime only: dist/ (archive excluded)');

// Preserve the previous map and studies; the playable story is now the Pages entry.
fs.renameSync(path.join(out,'index.html'),path.join(out,'classic.html'));
fs.cpSync(path.join(root,'prototypes','index.html'),path.join(out,'studies.html'));
fs.cpSync(path.join(root,'game'),path.join(out,'game'),{recursive:true});
const opening=fs.readFileSync(path.join(root,'game','index.html'),'utf8');
fs.writeFileSync(path.join(out,'index.html'),opening.replace('<meta charset="utf-8">','<meta charset="utf-8"><base href="./game/">'));
for (const prototype of ['current','combat-lab','legacy/terrace-village','legacy/village-scenes']) {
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
