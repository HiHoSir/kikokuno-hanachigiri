import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {resolve,relative} from 'node:path';
const root=resolve(new URL('../..',import.meta.url).pathname);
const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]);
test('canonical game has no execution or asset references to prototypes',()=>{
 const leaks=walk(resolve(root,'game')).filter(p=>/\.(mjs|js|html|css|json)$/.test(p)).filter(p=>/(?:\.\.\/|\/)?prototypes\//.test(readFileSync(p,'utf8'))).map(p=>relative(root,p));
 assert.deepEqual(leaks,[]);
});
test('the adopted runtime modules, images and hosted room exist under game without the prototype tree',()=>{
 for(const f of ['combat-lab/state.mjs','combat-lab/battle-clock.mjs','combat-lab/assets/face-camera/hizuki.webp','combat-lab/assets/face-camera/white.webp','combat-lab/review/grassland-enemy/susuki-kaburi.webp','combat-lab/review/legacy-tanuki/tanuki-front.webp','world-study/hanamusubi-data.mjs','field-study/clouds.mjs','webgl/assets/tree.webp','lake-interior-3d/index.html','lake-interior-3d/main.mjs','home-study/plans.json','inn-study/assets/nakai-c2-reception.png','tea-study/assets/tea-hostess-c2.png','gear-study/assets/merchant-counter.png','shrine-study/cast-layout.mjs'])assert.ok(existsSync(resolve(root,'game/runtime',f)),f);
});
