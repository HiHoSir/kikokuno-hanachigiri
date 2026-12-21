import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as shots from '../../game/readable-shots.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';

test('a new blocker automatically reframes a close-up without a per-tree exception',()=>{
 const blocked=shots.createShotReadability([{x:0,y:0,z:2.2,sx:2.7,sy:3.9,sz:2.7,kind:'willow'}],[],()=>0);
 const prefer={eye:[0,2,5],focus:[0,1.25,0],fov:48},points=[[0,1.65,0],[.25,.94,0]];
 assert.equal(blocked.visible(prefer.eye,points[0]),false);
 const wide=blocked.choose(prefer,points,1.8),portrait=blocked.choose(prefer,points,.46);
 for(const selected of [wide,portrait]){
  assert.ok(selected.eye.every(Number.isFinite));
  assert.ok(points.every(p=>blocked.visible(selected.eye,p)));
 }
 const clear=shots.createShotReadability([],[],()=>0);
 assert.deepEqual(clear.choose(prefer,points,1.8).eye,prefer.eye);
});
test('lake mill investigation automatically frames the same wheel and creek in portrait and landscape',()=>{
 const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,regionalWillowCards:{willowLeaves:new T.Texture()}});
 const stage=buildLakeside(scene,false,true,false),wheel=scene.getObjectByName('mill-wheel');
 const pts=shots.waterwheelSubjects(wheel.position),r=shots.sceneShotReadability(scene,stage.height);
 const prefer={eye:[-4.18,3.24,-13.0],focus:[.14,1.47,-16.26],fov:60,facingAxis:[0,1]};
 assert.ok(pts.some(p=>!r.visible(prefer.eye,p)),'reproduce the screenshot obstruction');
 for(const aspect of [402/874,1,936/532]){
  const pose=r.choose(prefer,pts,aspect);
  assert.ok(pts.every(p=>r.visible(pose.eye,p)),JSON.stringify({aspect,pose}));
  const {x,z}=wheel.position;
  assert.ok(Math.abs(pose.eye[2]-z)/Math.hypot(pose.eye[0]-x,pose.eye[2]-z)>.72);
  assert.ok(r.screenPoints(pose,pts,aspect).every(([x,y])=>Math.abs(x)<.9&&y>-.29&&y<.96));
 }
});
