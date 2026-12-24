import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Scene} from '../../game/assets/three.mjs';
import {buildOverlandNature,NATURE_HINT,fieldNatureAction} from '../../game/overland-nature.mjs';
import {BROOK_FORD} from '../../game/northeast-field.mjs';
const source=f=>readFileSync(new URL('../../game/'+f+'.mjs',import.meta.url),'utf8');
test('each map has its own mix, water follows actual geography, and cave contains no insect chorus',async()=>{
 const {acousticZoneMix,acousticMix}=await import('../../game/ambience.mjs');
 const point={x:0,z:10};const zones=['valley','field','world','lake','earth','clay','tenyo','island'];
 const all=zones.map(z=>acousticZoneMix(z,point,.43));
 assert.equal(new Set(all.map(p=>JSON.stringify(p))).size,zones.length);
 for(const mix of all)for(const k of ['water','insects','cut','waterPan','forestPan'])assert.ok(Number.isFinite(mix[k]),k);
 assert.deepEqual(all[0],acousticMix(point,.43));
 assert.ok(acousticZoneMix('field',BROOK_FORD,.43).water>acousticZoneMix('field',{x:10,z:0},.43).water*2);
 assert.ok(acousticZoneMix('clay',{x:13.35,z:6.85},.43).water>acousticZoneMix('clay',{x:0,z:-14},.43).water);
 assert.equal(acousticZoneMix('clay',{x:13.35,z:6.85},.43).insects,0);
 assert.equal(acousticZoneMix('clay',{x:0,z:-14},.43).water,0);
 assert.equal(acousticZoneMix('earth',point,.43).water,0);
 assert.equal(acousticZoneMix('room',point,.43).insects,0);
});
test('separate logical cave and boss slots preserve ordinary encounters and play their own approved tracks without fallback',async()=>{
 const {sceneMusic,availableMusic}=await import('../../game/bgm.mjs');
 assert.equal(sceneMusic('off',false,'clay'),'cave');
 assert.equal(sceneMusic('off','enter','clay',true),'encounter');
 assert.equal(sceneMusic('off','ready','clay',true),'boss');
 assert.equal(sceneMusic('off','ready','lake',true),'boss');
 assert.equal(sceneMusic('off','ready','clay',false),'battle');
 assert.equal(sceneMusic('off',false,'lake'),'lake');
 assert.equal(availableMusic('cave'),'cave');
 assert.equal(availableMusic('boss'),'boss');
 assert.equal(availableMusic('encounter'),'encounter');
 const clips=Object.fromEntries(['cave','boss','battle','field'].map(key=>[key,readFileSync(new URL('../../game/assets/bgm/'+availableMusic(key)+'.mp3',import.meta.url))]));
 for(const clip of Object.values(clips))assert.ok(clip.length>100000);
 assert.ok(!clips.cave.equals(clips.field));
 assert.ok(!clips.boss.equals(clips.battle));
 assert.ok(!clips.cave.equals(clips.boss));
 assert.match(source('bgm'), /source\.loop = track !== 'opening' && track !== 'encounter'/);
 assert.match(source('app'),/sceneMusic\(cinema,skirmish\?\.state\.mode\?\?false,zone,Boolean\(skirmish\?\.state\.boss\)\)/);
 assert.match(source('app'),/if\(lakeRooms\.active\)\{sound\.silence\(\)/);
});
test('normal broad field no longer creates proximity flowers, wind stone remains inspectable',()=>{
 assert.match(source('overland-scene'),/atmosphere=true,plants=false/);
 const scene=new Scene(),update=buildOverlandNature(scene,()=>1,true);
 update(10,NATURE_HINT);
 assert.equal(scene.getObjectByName('overland-nature').children.length,0);
 assert.ok(scene.getObjectByName('wind-stone'));
 assert.equal(fieldNatureAction(NATURE_HINT).id,'wind-stone');
});

test('all eight formally approved Sound BGM files are present and routed together',async()=>{
 const {createHash}=await import('node:crypto');
 const {sceneMusic,availableMusic}=await import('../../game/bgm.mjs');
 const approved={
  menu:'ff9d334f0a8e88f87f1bbba7375326ce728833f0',
  opening:'d3828ea9b73f867dc54cfe062fff421a1e3c07e7',
  home:'2db5e89006b37dcf98dc3f53257611addff2cac0',
  field:'6e1e2bd2609c81b39c68edcd2063bc35843547ca',
  lake:'8dd1f4a560cf80b04e3b646d8fe0dda0a18ad565',
  battle:'32fe6e2bd68bfa32b6d62dc8441dd911b24a9d99',
  cave:'72654413a8dc8d42e4f96c0d72ec4c8c667441d8',
  boss:'d0f4602e84adf54b6b2f1963f28f18870c98caed'
 };
 for(const [key,hash] of Object.entries(approved)){
  assert.equal(availableMusic(key),key);
  const bytes=readFileSync(new URL('../../game/assets/bgm/'+key+'.mp3',import.meta.url));
  assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),hash,key);
 }
 for(const [cinema,mode,zone,boss,want] of [
  ['waiting',false,'valley',false,'menu'],['playing',false,'valley',false,'opening'],
  ['off',false,'valley',false,'home'],['off',false,'field',false,'field'],
  ['off',false,'world',false,'field'],['off',false,'lake',false,'lake'],
  ['off',false,'earth',false,'lake'],['off',false,'clay',false,'cave'],
  ['off','enter','clay',true,'encounter'],['off','ready','clay',false,'battle'],
  ['off','ready','clay',true,'boss']
 ]) assert.equal(sceneMusic(cinema,mode,zone,boss),want);
 assert.ok(source('bgm').includes('.mp3?v=soundAll1'));
 assert.ok(source('bgm').includes("source.loop = track !== 'opening' && track !== 'encounter'"));
});
