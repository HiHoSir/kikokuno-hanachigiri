import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as leap from '../../game/field-jump-attack.mjs';
import {dispatch,start} from '../../prototypes/combat-lab/dist/state.mjs';
import {OPENING_HERO,ENEMIES} from '../../game/opening-encounters.mjs';
import {archiveTiming,fieldEnemyReaction,fieldEnemyHitHop,decodeCombatClip,fieldBattleClips} from '../../game/field-combat-plan.mjs';

test('one jump from a standing start hits on descent, lands and returns without overshooting clearance',()=>{
 const a=leap.jumpBattleTiming.attack,at=t=>leap.jumpAttackPose(t,3.7,2.26);
 for(const t of [0,90,a.launch-1,a.launch]){
  assert.equal(at(t).distance,0);assert.equal(at(t).lift,0);
 }
 const peak=at((a.launch+a.land)/2),hit=at(a.impact);
 assert.ok(Math.abs(peak.lift-.565)<.0001);assert.ok(hit.lift>0&&hit.lift<peak.lift);assert.ok(hit.distance>1.9);
 assert.equal(at(a.land).lift,0);assert.equal(at(a.land).distance,2.26);
 assert.ok(at(a.returnAt+180).lift>.14);assert.equal(at(a.length).distance,0);
 assert.equal(at(a.length).lift,0);assert.equal(hit.poseSeconds,a.impact/1000);
 assert.ok(leap.jumpAttackPose(a.impact,3.7,2.26,true).lift<hit.lift);
 for(let t=0;t<=a.length;t+=8){const p=at(t);assert.ok(p.distance>=0&&p.distance<=2.260001&&p.lift>=0);}
});
test('the full-body leap is one C2B1 with its own registered hand and prop track',()=>{
 const read=name=>fs.readFileSync(new URL('../../authoring/hizuki-c2/2026-12-17/combat/'+name,import.meta.url));
 const bank=decodeCombatClip(Uint8Array.from(read('leap-combat.bin')).buffer,12454);
 const track=JSON.parse(read('leap-track.json')),meta=JSON.parse(read('clips.json')).clips.leap;
 assert.ok(fieldBattleClips.includes('leap'));assert.equal(bank.count,87);
 assert.equal(track.length,bank.count);assert.equal(meta.count,bank.count);
 assert.equal(meta.seconds*1000,leap.jumpBattleTiming.attack.length);
 assert.deepEqual(bank.data.slice(0,bank.width),bank.data.slice(-bank.width));
 for(let i=0;i<track.length;i++){
  const k=track[i],axis=k.axis.map(row=>row[2]);
  for(const [hand,offset] of [['gripR',.045],['gripL',-.136]]){
   for(let j=0;j<3;j++)assert.ok(Math.abs(k[hand][j]-k.pos[j]-axis[j]*offset)<.000001);
  }
  const t=i*20;
  let minY=Infinity;
  for(let j=1;j<bank.width;j+=3)minY=Math.min(minY,bank.data[bank.width*i+j]*bank.scale);
  if(t<=240||(t>=760&&t<=1060)||t>=1440)assert.ok(Math.abs(minY)<.002);
 }
});
test('damage and recoil match the airborne frame rather than the old walking cue',()=>{
 const t=leap.jumpBattleTiming, setup={vitals:{hp:42,mp:15},hero:OPENING_HERO,enemy:ENEMIES.frog,timing:t};
 const tick=(s,ms)=>dispatch(s,{type:'tick'},ms);
 const st=dispatch(start(),{type:'encounter',setup},0);
 const a=dispatch(tick(st,1480),{type:'action',value:'attack'},1600);
 assert.equal(tick(a,1600+t.attack.impact-1).enemy,10);
 assert.equal(tick(a,1600+t.attack.impact).enemy,4);
 assert.notEqual(t.attack.impact,archiveTiming.attack.impact);
 const measure=elapsed=>fieldEnemyReaction({mode:'attack',elapsed,acted:true,hero:{x:1,z:1},foe:{x:4,z:1},timing:t});
 assert.equal(measure(t.attack.impact-1).offset,0);
 const cue=t.attack.impact,move=cue+t.attack.recoilDelay;
 assert.equal(t.attack.recoilDelay,116);
 const context={mode:'attack',acted:true,hero:{x:-2,z:3},foe:{x:-4,z:-1},timing:t};
 for(let elapsed=cue-10;elapsed<=move;elapsed++){
  assert.equal(measure(elapsed).offset,0);
  assert.equal(fieldEnemyHitHop({...context,elapsed}),0);
 }
 assert.ok(measure(move+1).x>4);
 assert.ok(fieldEnemyHitHop({...context,elapsed:move+35})>0);
 assert.equal(fieldEnemyHitHop({...context,elapsed:move+35,reduced:true}),0);
 assert.equal(measure(move+185).offset,.59);
 assert.equal(measure(cue+890).offset,0);
 for(let elapsed=move+1;elapsed<=t.attack.length;elapsed++){
  const q=fieldEnemyReaction({...context,elapsed});
  assert.ok(q.x<=context.foe.x&&q.z<=context.foe.z&&q.offset>=0&&q.offset<=.59);
 }
});
