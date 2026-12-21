import test from 'node:test';
import assert from 'node:assert/strict';
import {Texture} from '../../game/assets/three.mjs';
import {buildInkWoodland,woodlandNearHouse} from '../../game/ink-world.mjs';
import {middleTreeProfile,middleBoughSamples,coherentMeadow,valleyStyleBudget} from '../../game/sawane-valley-style.mjs';
import {pathDistance} from '../../game/world.mjs';
import {seatedTerrain} from '../../game/foundation.mjs';

const trees=[[-13.9,16.1,7.4,true],[-14.7,11,5.9,true],[-15.4,15.2,8.3,false],[-18.3,14.5,7.6,false],
 [-13.6,19,7.9,false],[-17.8,3,6.4,false],woodlandNearHouse,[16.9,-6.6,6.3,false],[18.9,-8.7,7.4,false],
 [23.0,-23.5,5.6,false,true],[4,-27.5,5.3,true,true]];
test('background silhouettes share the painted style without replacing the two approved main trees',()=>{
 const m=new Texture(), atlas=new Texture();
 const prior=buildInkWoodland(trees,false,[],false,null,false,m,m,m,true);
 const style=buildInkWoodland(trees,false,[],false,null,false,m,m,m,true,null,atlas);
 for(const name of ['sawane-shaped-trees','sawane-upright-cedar']){
  const a=prior.getObjectByName(name),b=style.getObjectByName(name);
  assert.deepEqual(b.geometry.attributes.position.array,a.geometry.attributes.position.array);
  assert.equal(b.material.map,a.material.map);
 }
 assert.ok(style.getObjectByName('sawane-profile-middle').material.map===atlas);
 assert.ok(style.getObjectByName('sawane-profile-cedars').material.map===m);
 assert.ok(style.children.every(m=>!m.name.endsWith('-leaves')));
 assert.ok(style.userData.trunks.some(p=>p.x===14.4&&p.z===-4.65));
});
test('far cutouts use less geometry and grass patches are deterministic and leave paths and fields clear',()=>{
 const tree={x:4,z:10,sx:4,sy:4,sz:4,kind:'pine'};
 const a=middleTreeProfile(tree),b=middleTreeProfile({...tree,kind:'pine-far'});
 assert.ok(a.rows*a.columns>b.rows*b.columns);
 assert.equal(a.tile,0);assert.equal(middleTreeProfile({...tree,kind:'maple'}).tile,1);
 assert.ok(middleBoughSamples(a).every(p=>p[1]>0));
 const allowed=(x,z)=>pathDistance(x,z)>1.46&&['bank','grass','hillside'].includes(seatedTerrain(x,z).type);
 const a0=coherentMeadow((x,z)=>seatedTerrain(x,z).y,allowed);
 assert.ok(a0.length>70&&a0.length<valleyStyleBudget.meadow);
 assert.ok(a0.every(p=>allowed(p.x,p.z)));
 assert.deepEqual(a0,coherentMeadow((x,z)=>seatedTerrain(x,z).y,allowed));
});
test('middle-distance pine and broadleaf share one lightweight atlas',async()=>{
 const {readFileSync}=await import('node:fs');
 const img=readFileSync(new URL('../../game/assets/sawane-middle-trees.webp',import.meta.url));
 assert.equal(img.toString('ascii',8,12),'WEBP');
 assert.ok(img.length<valleyStyleBudget.mapBytes);
});
