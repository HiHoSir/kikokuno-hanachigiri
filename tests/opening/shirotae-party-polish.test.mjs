import test from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../../game/lake-voyage.mjs';
import {walkable} from '../../game/lakeside.mjs';
import * as C from '../../game/party-field-commands.mjs';
import * as T from '../../game/assets/three.mjs';
import * as M from '../../game/tenyo-shirotae.mjs';
import {readFileSync} from 'node:fs';
const hero={hp:42,mp:15,atk:14,def:9,speed:13,spellPower:10,level:3},white={hp:36,mp:24,atk:9,def:7,speed:12,spellPower:16,level:1};
test('joined actor sails on the same hull, never water height, and lands on a distinct walkable dock' ,()=>{
 for(const returning of [false,true]){
  const start=returning?V.FAR_LOOK:V.PIER_LOOK,passenger={x:start.x+(returning?.75:-.75),z:start.z,y:V.PIER.top};
  const first=V.voyagePose(0,returning,start,passenger),last=V.voyagePose(V.VOYAGE_SECONDS,returning,start,passenger);
  assert.ok(first.passenger);assert.deepEqual([first.passenger.x,first.passenger.z,first.passenger.y],[passenger.x,passenger.z,passenger.y]);
  assert.ok(walkable(last.passenger.x,last.passenger.z,.16,true));assert.ok(Math.hypot(last.hero.x-last.passenger.x,last.hero.z-last.passenger.z)>.7);
  for(let t=1.30;t<V.VOYAGE_SECONDS-1.30;t+=.15){const f=V.voyagePose(t,returning,start,passenger);const p=f.passenger,dx=p.x-f.boat.x,dz=p.z-f.boat.z;assert.ok(Math.abs(Math.hypot(dx,dz)-Math.abs(V.LAKE_SEAT_SLOTS[0]))<.001);assert.deepEqual([p.x,p.z,p.y],[V.boatSeat(f.boat,0).x,V.boatSeat(f.boat,0).z,V.boatSeat(f.boat,0).y]);assert.equal(p.seated,true);assert.ok(Math.abs(dx*Math.sin(f.boat.yaw)+dz*Math.cos(f.boat.yaw))<.001);assert.equal(p.y,f.hero.y);assert.equal(p.moving,false);}
 }
});
test('return-to-Hizuki occupies flee slot only while a previous live ally command exists',()=>{
 const base={picker:'hizuki',hizuki:42,white:36,queue:[null,null],boss:false,mode:'ready',setup:{hero,white}};assert.equal(C.partyCommandVisible(base,'flee'),true);
 const selecting={...base,picker:'white',queue:['attack',null]};assert.equal(C.partyCommandVisible(selecting,'flee'),false);assert.equal(C.partyCommandEnabled(selecting,'flee'),false);assert.equal(C.partyCommandEnabled(selecting,'chooseBack'),true);assert.equal(C.partyCommandChoice(selecting,'root','chooseBack').event.type,'chooseBack');
 assert.equal(C.partyCommandVisible({...selecting,hizuki:0},'flee'),true);assert.equal(C.partyCommandEnabled({...selecting,hizuki:0},'chooseBack'),false);
 const html=readFileSync(new URL('../../game/index.html',import.meta.url),'utf8');assert.match(html,/data-move="flee"[^>]*>逃げる<\/button>\s*<button type="button" data-move="chooseBack"/);
 const css=readFileSync(new URL('../../game/style.css',import.meta.url),'utf8');assert.match(css,/\[data-move=flee\],\[data-move=chooseBack\],\[data-move=close\]\)\{grid-column:1\/-1\}/);
});
test('the actual sanitized GLTF bone names resolve and the reused walk has a distinct fast gait',()=>{
 const root=new T.Group(),bone=new T.Bone();bone.name=T.PropertyBinding.sanitizeNodeName('upperarm.R');root.add(bone);assert.equal(M.shirotaeBone(root,'upperarm.R'),bone);
 const q0=new T.Quaternion(),q1=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.3);const times=[0,.75,1.5];
 const walk=new T.AnimationClip('Walk',1.5,[new T.QuaternionKeyframeTrack('thighL.quaternion',times,[...q0,...q1,...q0]),new T.VectorKeyframeTrack('hips.position',times,[0,.81,0,0,.82,0,0,.81,0])]);
 const idle=new T.AnimationClip('Idle',1,[new T.QuaternionKeyframeTrack('thighL.quaternion',[0,1],[...q0,...q0])]);
 const run=M.createShirotaeRunClip(walk,idle);assert.equal(run.name,'Shirotae_Run');assert.ok(run.duration<walk.duration*.6);assert.ok(run.tracks[0].values[4]>walk.tracks[0].values[4]);assert.deepEqual([...walk.tracks[0].times],times);assert.equal(M.shirotaeMotionFor(2.8),'run');assert.equal(M.shirotaeMotionFor(1.15),'walk');assert.equal(M.shirotaeMotionFor(0),'idle');
});

import {drawMotionEffect} from '../../prototypes/combat-lab/dist/motion-effects.mjs';
test('the existing trial paper-flight silhouette can reuse a weapon tint without an extra post-impact burst',()=>{
 const colors=[];const c={save(){},restore(){},translate(){},rotate(){},scale(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},clip(){},fillRect(){},stroke(){},createRadialGradient(){return {addColorStop(){}}},fill(){colors.push(this.fillStyle);}};
 drawMotionEffect(c,'paper',925,[100,100],[180,125],true,{tint:'#c6efab',noGlow:true,skipImpact:true});assert.ok(colors.includes('#c6efab'));
 colors.length=0;drawMotionEffect(c,'paper',1200,[100,100],[180,125],true,{tint:'#c6efab',noGlow:true,skipImpact:true});assert.equal(colors.length,0);
});

import {chooseCompanionBattlePosition} from '../../game/party-battle-placement.mjs';
test('uses the safe side visible from the already chosen battle camera, rather than the first legal footprint',()=>{
 const hero={x:0,z:0},face=[0,1];
 const p=chooseCompanionBattlePosition({hero,face,walk:(q,u,v,d)=>{q.x+=u*d;q.z+=v*d;return d;},height:()=>0,foes:[{x:0,z:4}],score:q=>q.x<0?0:100});
 assert.ok(p.x<-.5);assert.ok(Math.hypot(p.x,p.z)>=.7);
 const blocked=chooseCompanionBattlePosition({hero,face,walk:()=>0,height:()=>0,foes:[],score:()=>0});assert.equal(blocked,null);
});
