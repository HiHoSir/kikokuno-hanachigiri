import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {prepareBattleActor,prepareEncounterActor,createEncounterActor,enemySpriteSpec} from '../../game/opening-encounter-actor.mjs';
const texture=()=>new T.Texture({width:640,height:960});

test('ordinary mirror spirit battles load a single reflection and render a thick decorated frame around one planar portrait',async t=>{
 const paths=[],image=texture();
 t.mock.method(T.TextureLoader.prototype,'loadAsync',async url=>{paths.push(url);return image;});
 const lease=await prepareBattleActor('mirrorSpirit');
 assert.deepEqual(paths.map(url=>url.split('/').at(-1).split('?')[0]),['mirror-spirit-face.webp']);
 assert.equal(lease.mirrorFace,image);
 const actor=createEncounterActor('mirrorSpirit',lease,false);
 assert.equal(actor.modelId,'mirrorSpirit');
 const body=actor.root.getObjectByName('mirror-body'),face=actor.root.getObjectByName('mirror-reflection');
 const frame=actor.root.getObjectByName('mirror-bronze-frame'),relief=actor.root.getObjectByName('mirror-raised-ornaments');
 assert.ok(body&&face&&frame&&relief);
 const rear=actor.root.getObjectByName('mirror-back-engraving');assert.ok(rear&&!rear.material.map,'closed decorated metal back');
 assert.equal(face.material.map,image);
 body.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(body),f=new T.Box3().setFromObject(face);
 assert.ok(b.max.z-b.min.z>.12&&b.max.z-b.min.z<.30,'physical thickness');
 assert.ok(b.max.y<=enemySpriteSpec('mirrorSpirit').height+.045&&b.min.y>.05,'floating within approved framing');
 assert.ok(f.max.z-f.min.z<.002,'one flat illustration, no separate body');
 assert.ok(f.max.x<b.max.x&&f.min.x>b.min.x&&f.max.y<b.max.y&&f.min.y>b.min.y);
 let triangles=0;body.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
 assert.ok(triangles<9000,'bounded mobile mesh');
 actor.dispose();
});

test('mirror motion is independent per instance, with a gentle moving reflection and reduced-motion stillness',async t=>{
 t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>texture());
 const a=createEncounterActor('mirrorSpirit',await prepareBattleActor('mirrorSpirit'),true),b=createEncounterActor('mirrorSpirit',await prepareBattleActor('mirrorSpirit'),true);
 const body=a.root.getObjectByName('mirror-body'),face=a.root.getObjectByName('mirror-reflection'),bBody=b.root.getObjectByName('mirror-body');
 assert.ok(body&&face&&bBody);
 a.root.position.set(5,2,3);a.faceOpponent({x:8,z:3});
 assert.ok(Math.abs(a.root.rotation.y-Math.PI/2)<1e-8);
 // A real mirror may turn slightly to catch the view, rather than presenting
 // only its edge to the fixed battle camera; the facing root is unchanged.
 a.updateView({x:5.9,z:-2});
 const camYaw=Math.atan2(.9,-5),visual=a.root.rotation.y+body.rotation.y;
 assert.ok(Math.cos(camYaw-visual)>.70&&Math.abs(camYaw-visual)>.18);
 assert.ok(Math.abs(a.root.rotation.y-Math.PI/2)<1e-8);
 a.updateView({x:0,z:3});assert.ok(Math.cos(a.root.rotation.y+body.rotation.y+Math.PI/2)<-.75,'rear stays solid');
 let disposals=0;face.material.map.addEventListener('dispose',()=>disposals++);
 a.update({time:0,reveal:1});const y=body.position.y,uv=Array.from(face.geometry.attributes.uv.array),other=bBody.position.y;
 a.update({time:1.2,reveal:1});
 assert.ok(Math.abs(body.position.y-y)>.004&&Math.abs(body.position.y-y)<.11);
 assert.notDeepEqual(Array.from(face.geometry.attributes.uv.array),uv);
 assert.equal(bBody.position.y,other);assert.deepEqual(a.root.position.toArray(),[5,2,3]);
 a.update({time:1,reveal:1,motion:{reduced:true}});const still=Array.from(face.geometry.attributes.uv.array),stillY=body.position.y;
 a.update({time:100,reveal:1,motion:{reduced:true}});
 assert.deepEqual(Array.from(face.geometry.attributes.uv.array),still);
 assert.equal(body.position.y,stillY);
 a.update({time:1,reveal:1,motion:{mode:'guard',elapsed:300,timing:{impact:600,length:1000},anticipation:200}});
 assert.equal(a.root.userData.motion,'attack');
 a.update({time:2,reveal:1,motion:{mode:'guard',elapsed:1100,timing:{impact:600,length:1000},anticipation:200}});
 assert.equal(a.root.userData.motion,'idle');
 a.update({time:0,reveal:0});assert.equal(a.root.visible,false);
 a.dispose();a.dispose();assert.equal(disposals,1);b.dispose();
});

test('reflection load failure and explicitly requested directional QA retain the existing sprite fallback',async t=>{
 let fail=true;const urls=[];
 t.mock.method(T.TextureLoader.prototype,'loadAsync',async url=>{urls.push(url);if(fail&&url.includes('mirror-spirit-face.webp'))throw Error('texture unavailable');return texture();});
 t.mock.method(console,'warn',()=>{});
 const a=await prepareBattleActor('mirrorSpirit');
 assert.ok(a.bank?.front&&a.bank?.back);
 const fallback=createEncounterActor('mirrorSpirit',a);
 assert.equal(fallback.updateView({x:0,z:4}),'front');fallback.dispose();
 fail=false;urls.length=0;
 await prepareEncounterActor('guardian');
 const directed=await prepareBattleActor('mirrorSpirit',true);
 assert.ok(directed.bank?.front&&directed.bank?.back);assert.equal(urls.length,4);
 const old=createEncounterActor('mirrorSpirit',directed);
 assert.equal(old.updateView({x:0,z:4}),'front');old.dispose();await prepareEncounterActor('guardian');
});
test('approved reflection texture is a compact standalone WebP, separate from the original sprite',()=>{
 const b=readFileSync(new URL('../../game/assets/opponents/mirror-spirit-face.webp',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length>30000&&b.length<280000);
});
