import test from 'node:test';
import assert from 'node:assert/strict';
import {seaBattleCamera,seaBattleAnchors} from '../../game/sea-battle-layout.mjs';
test('sea camera looks over Hizuki toward foe, with Hizuki in foreground',()=>{
 for(const yaw of [0,.75,2.4,4.9])for(const side of [-1,1])for(const aspect of [852/393,393/852]){
  const boat={x:235,z:52,yaw},a=seaBattleAnchors(boat,side,0,'tideSnake'),p=seaBattleCamera(boat,side,aspect,'tideSnake');
  const d=(p,q)=>[q.x-p.x,q.z-p.z],dot=(p,q)=>p[0]*q[0]+p[1]*q[1],len=p=>Math.hypot(...p);
  const e={x:p.eye[0],z:p.eye[2]},f={x:p.focus[0],z:p.focus[2]};
  const toward=d(a.hero,a.enemy),view=d(e,f),behind=d(e,a.hero);
  assert(dot(view,toward)/(len(view)*len(toward))>.60,'look toward enemy instead of along hull');
  assert(dot(behind,toward)/(len(behind)*len(toward))>.4,'Hizuki seen from behind');
  assert(len(d(e,a.hero))<len(d(e,a.enemy)),'foreground hero');
 }
});
test('sailing combat selects a clear shoulder-based shot even behind the northern mountains',async()=>{
 const {windFloor,windTerrain,innerSeaTerrain}=await import('../../game/wind-field-model.mjs');
 const {overlandFloor,overlandGrid}=await import('../../game/overland.mjs');
 const {seaBattleSite}=await import('../../game/sea-battle-layout.mjs');
 const height=(x,z)=>x<=150?overlandFloor(x-85,z-175,overlandGrid(false),true):windFloor({x,z});
 for(const [x,z,yaw,side,aspect] of [[108,124,Math.PI/2,1,852/393],[108,124,Math.PI/2,1,393/852],[96,112,Math.PI/2,1,393/852],[138,124,Math.PI*1.5,-1,852/393],[120,124,Math.PI,-1,393/852]]){
  const b={x,z,yaw};
  assert.equal(seaBattleSite(b,innerSeaTerrain,{kind:'tideSnake',random:()=>side<0?.1:.9})?.side,side);
  const p=seaBattleCamera(b,side,aspect,'tideSnake',height),a=seaBattleAnchors(b,side,0,'tideSnake');
  for(const q of Object.values(a))for(let j=0;j<=50;j++){
   const t=j/50,X=p.eye[0]*(1-t)+q.x*t,Z=p.eye[2]*(1-t)+q.z*t,Y=p.eye[1]*(1-t)+Math.max(-.28,q.y+.1)*t;
   assert(height(X,Z)<Y+.08,JSON.stringify({x,z,yaw,side,aspect,X,Y,Z,terrain:height(X,Z)}));
  }
 }
});
test('the approved shoulder camera is unchanged in open sea and is selected only on battle entry or orientation change', async()=>{
 const b={x:235,z:52,yaw:.7};
 for(const side of [-1,1])for(const aspect of [852/393,393/852]){
  const p=seaBattleCamera(b,side,aspect,'tideSnake'),actual=seaBattleCamera(b,side,aspect,'tideSnake',()=>-4);
  assert.deepEqual(actual,p);
 }
 const {readFileSync}=await import('node:fs');
 const app=readFileSync(new URL('../../game/app.mjs',import.meta.url),'utf8');
 assert.match(app,/if\(sea\)\{\s+if\(skirmish\.seaCameraAspect!==cam\.aspect\)\{[\s\S]+?seaBattleCamera\(/);
 assert.match(app,/skirmish\.seaCameraAspect=cam\.aspect;hardLook=true;\s+\}\s+pose=skirmish\.seaCameraPose;/);
});
