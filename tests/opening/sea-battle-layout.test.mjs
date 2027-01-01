import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import * as staging from '../../game/sea-battle-layout.mjs';
import {VESSELS} from '../../game/sea-vessel-stage.mjs';
test('boat battle anchors stay on actual two-seat deck while enemy sits beyond pre-Fuujin sword reach',()=>{
 for(const yaw of [0,.7,Math.PI,Math.PI*1.6])for(const side of [-1,1]){
  const boat={x:235,z:52,yaw},a=staging.seaBattleAnchors(boat,side,6);
  const local=p=>{const dx=p.x-boat.x,dz=p.z-boat.z;return {x:dx*Math.cos(yaw)-dz*Math.sin(yaw),z:dx*Math.sin(yaw)+dz*Math.cos(yaw)}};
  const h=local(a.hero),w=local(a.white),e=local(a.enemy);
  assert(Math.abs(h.x)<.37&&h.z< -1.32&&h.z> -2);
  assert(Math.abs(w.x)<.45&&w.z>1.42&&w.z<1.90);
  assert(Math.abs(e.x)>VESSELS.inner.width*.5+.10);
  assert(Math.hypot(e.x-h.x,e.z-h.z)>2.65&&Math.hypot(e.x-h.x,e.z-h.z)<4.8);
  assert.equal(Math.sign(e.x),side);
  assert.equal(a.hero.y,a.white.y);
 }
});
test('portrait and landscape camera contain both crew and enemy without placing a character behind the camera',()=>{
 for(const aspect of [852/393,393/852])for(const yaw of [0,.77,2.4])for(const side of [-1,1])for(const kind of ['flyingFish','seaJelly','tideSnake','waveOctopus']){
  const boat={x:235,z:52,yaw},a=staging.seaBattleAnchors(boat,side,0,kind),pose=staging.seaBattleCamera(boat,side,aspect,kind);
  const cam=new T.PerspectiveCamera(pose.fov,aspect,.05,120);cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.filmOffset=-(pose.shiftX??0)*cam.getFilmWidth()/cam.projectionMatrix.elements[0];cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const points=Object.entries(a).flatMap(([k,p])=>{const r=k==='enemy'?(kind==='waveOctopus'?.75:.56):.32,h=k==='enemy'?1.4:1.55;return [-r,r].flatMap(dx=>[-r,r].flatMap(dz=>[0,h].map(dy=>new T.Vector3(p.x+dx,p.y+dy,p.z+dz))));});
  // The portrait command panel covers the lower 40%; the landscape panel is on the right.
  for(const p of points){const ndc=p.project(cam);assert(ndc.x>-.94&&ndc.x<(aspect>1?.30:.94)&&ndc.y>(aspect>1?-.90:-.06)&&ndc.y<.94&&ndc.z<1,JSON.stringify({aspect,yaw,side,ndc}));}
  const center=k=>new T.Vector3(a[k].x,a[k].y+.7,a[k].z).project(cam);
  assert(Math.abs(center('hero').x-center('enemy').x)>.16,'enemy must not be hidden behind Hizuki');
 }
});
test('battle furling removes the exact cloth screen but preserves hull and both benches',async()=>{
 const {makeWorldBoat}=await import('../../game/world-expedition-scene.mjs');
 const normal=makeWorldBoat(),battle=makeWorldBoat({furled:true});
 const curtain=o=>{const p=o.geometry.attributes.position;let c=0;for(let i=0;i<p.count;i++)if(p.getY(i)>1.3&&p.getY(i)<2.9&&Math.abs(p.getX(i))>.17)c++;return c};
 assert(curtain(normal)>0);assert.equal(curtain(battle),0);
 battle.geometry.computeBoundingBox();assert(battle.geometry.boundingBox.max.y<1.15,"furled mast is secured low, does not hide Shirotae");
 assert.deepEqual(battle.userData.seatAnchors,normal.userData.seatAnchors);
});
test('sea encounter is created beside a real navigable boat, never on a wharf or the land',async()=>{
 const {innerSeaTerrain}=await import('../../game/wind-field-model.mjs');
 const boat={x:245,z:53,yaw:0},event=staging.seaBattleSite(boat,innerSeaTerrain,{random:()=>.1});
 assert(event);assert(event.sea);assert.equal(event.zone,'world');assert.equal(innerSeaTerrain(event).kind,'sea');
 assert.equal(staging.seaBattleSite(boat,innerSeaTerrain,{landing:true}),null);
 assert.equal(staging.seaBattleSite({x:109.5,z:27.3,yaw:0},innerSeaTerrain),null);
 assert.equal(staging.seaBattleSite(boat,()=>({kind:'land'})),null);
});
test('short katana attack uses the real archived foot extents centered within the aft deck',async()=>{
 const fs=await import('node:fs');const {decodeCombatClip}=await import('../../game/field-combat-plan.mjs');
 const at=new URL('../../authoring/hizuki-c2/2026-12-17/combat/',import.meta.url),idx=JSON.parse(fs.readFileSync(new URL('clips.json',at),'utf8')),clip=idx.clips.katana;
 const b=fs.readFileSync(new URL(clip.poseBank,at)),bank=decodeCombatClip(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),idx.vertexCount);
 const rows=[[-.5,.06],[-.35,.68],[-.15,.96],[.15,1],[.35,.65],[.5,.03]];
 const half=z=>{const t=z/VESSELS.inner.length;for(let k=0;k<rows.length-1;k++)if(t>=rows[k][0]&&t<=rows[k+1][0])return .36*VESSELS.inner.width*(rows[k][1]+(rows[k+1][1]-rows[k][1])*(t-rows[k][0])/(rows[k+1][0]-rows[k][0]));return 0;};
 for(let i=0;i<bank.count;i++){
  const p=staging.katanaFootCenter(bank,i);
  const correction=staging.seaKatanaOffset(p);
  assert(p.min+correction>=-.48&&p.max+correction<=.48,JSON.stringify({i,p,correction}));
  const base=i*bank.width;let y0=Infinity;for(let k=1;k<bank.width;k+=3)y0=Math.min(y0,bank.data[base+k]*bank.scale);
  for(let k=0;k<bank.width;k+=3){const x=bank.data[base+k]*bank.scale,y=bank.data[base+k+1]*bank.scale,z=bank.data[base+k+2]*bank.scale;if(y>y0+.10)continue;for(const side of [-1,1])assert(Math.abs(z+correction)<=half(-1.62-side*x)+.001,'actual foot leaves aft deck');}
 }
});
