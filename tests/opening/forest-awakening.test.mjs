import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as S from '../../game/forest-dungeon-story.mjs';
import {forestVisionDuration,mountForestStoryVision} from '../../game/forest-story-vision.mjs';

test('the initial awakening follows the wooden instrument reward and precedes the unchanged black thread',()=>{
 const pages=S.FOREST_REWARD_PAGES;
 const reward=pages.findIndex(p=>p[1]==='森の木琴を手に入れた！');
 const ritual=pages.findIndex(p=>p[2]==='forest-awakening');
 const threat=pages.findIndex(p=>p[2]==='forest-black-thread');
 assert.ok(reward>=0&&ritual>reward&&threat>ritual);
 const text=pages.slice(reward+1,threat).map(p=>p[1]).join('');
 for(const x of ['水の剣戟','大地の剣戟','風の剣戟','木の剣戟','特技'])assert.ok(text.includes(x),x);
 assert.equal(pages.filter(p=>p[2]==='forest-awakening').length,1);
 const old=[...S.FOREST_DISCOVERY_IDS,...S.FOREST_CHAPTER_FLAGS];
 assert.equal(S.forestContinuationStep(old),null);
 assert.ok(!S.forestLocalStory('forest-sacred-observe',old).pages.some(p=>p[2]==='forest-awakening'));
});
test('the four lights gather at the actor, finish within the dialogue cue and dispose cleanly',()=>{
 for(const reduced of [false,true]){
  const scene=new T.Scene(),actor={x:4,z:-7,y:2,yaw:0};
  const vision=mountForestStoryVision(scene,'forest-awakening',()=>0,{actor:()=>actor});
  const group=scene.getObjectByName('forest-awakening');
  const duration=forestVisionDuration('forest-awakening',reduced);
  assert.ok(duration>0&&duration<=4.2);
  vision.update(duration*.45,reduced);
  const threads=group.children.filter(x=>x.isMesh&&x.geometry.type==='BufferGeometry');
  assert.equal(threads.length,4);
  assert.equal(new Set(threads.map(t=>t.material.color.getHex())).size,4);
  assert.ok(threads.every(t=>t.material.opacity>0));
  const ends=threads.map(t=>new T.Vector3().fromBufferAttribute(t.geometry.attributes.position,t.geometry.attributes.position.count-1));
  for(const q of ends)assert.ok(q.distanceTo(new T.Vector3(4.28,2.87,-6.91))<.03);
  actor.x=2;actor.z=3;actor.y=1;actor.yaw=Math.PI/2;
  vision.update(duration*.7,reduced);
  for(const t of threads){const q=new T.Vector3().fromBufferAttribute(t.geometry.attributes.position,t.geometry.attributes.position.count-1);assert.ok(q.distanceTo(new T.Vector3(2.09,1.87,2.72))<.03);}
  vision.update(duration+.1,reduced);assert.equal(group.visible,false);
  vision.dispose();assert.equal(scene.getObjectByName('forest-awakening'),undefined);
 }
});
