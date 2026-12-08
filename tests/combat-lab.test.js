import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root=new URL('../prototypes/combat-lab/dist/', import.meta.url);
for(const t of ['pad','party-turn','rank-up']){
  test('combat lab: '+t,async()=>{await import('../prototypes/combat-lab/test/'+t+'.mjs');});
}
test('combat lab exposes only executable and review formats',async()=>{
  const entries=await fs.readdir(root,{recursive:true,withFileTypes:true});
  for(const e of entries){
    assert.ok(!e.isSymbolicLink(),e.name);
    if(e.isFile())assert.match(e.name,/\.(?:css|html|js|json|mjs|mp4|webp)$/i);
    // The three named originals in this comparison are lighting-baseline WebP renders.
    if(e.parentPath.endsWith("/boss-shading")&&/^(hero|white|wide)-original\.webp$/.test(e.name))continue;
    assert.doesNotMatch(e.name,/hanamusubi-preview|(^|[-_])(original|raw|source-assets)([-_]|\.)/i);
  }
  for(const rel of ['','review/boss-battle-demo/','review/grassland-enemy/','review/legacy-tanuki/','review/battle-expressions/','review/face-dialogue/'])
    await fs.access(new URL(rel+'index.html',root));
  const tanuki=await fs.readFile(new URL('review/legacy-tanuki/index.html',root),'utf8');
  assert.match(tanuki,/tanuki-front\.webp/);
  assert.doesNotMatch(tanuki,/hanamusubi-preview\.webp/);
});
