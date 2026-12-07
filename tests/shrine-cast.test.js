import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {castLayout,createCast,loadCast,assetMap,guardHint,shirotaeHint} from '../prototypes/current/dist/shrine-study/shrine-cast.mjs';
import {canStand,player,step,checkpoints,introRoute,groundZ,walkDistance,atWaterGate,WATER_GATE_STOP} from '../prototypes/current/dist/shrine-study/model.mjs';
const centre={x:0,z:-3.47};
test('all three cast positions, safe guide positions, and the distinct roles',()=>{
 const n=createCast();
 assert.equal(castLayout.filter(a=>a.art==='shirotae').length,1);
 assert.equal(castLayout.filter(a=>a.art==='guard').length,2);
 for(const a of castLayout){assert.ok(canStand(a.x,a.z));assert.ok(n.occupied(a.x,a.z));}
 assert.equal(n.nearby(player(shirotaeHint))[0].id,'shirotae');
 assert.equal(n.nearby(player(guardHint))[0].id,'guard-east');
 assert.ok(!n.occupied(centre.x,centre.z));
 assert.ok(!canStand(0,WATER_GATE_STOP-.02));
});
test('the existing sequel approach can cross while the guards stand on either side',()=>{
 const n=createCast(true),p=player(introRoute[0],true);
 let crossed=false;
 for(const [x,z] of introRoute.slice(1)){
  const steps=Math.ceil(Math.hypot(x-p.x,z-p.z)/.024),a=(x-p.x)/steps,b=(z-p.z)/steps;
  for(let i=0;i<steps;i++){
   const old={...p};
   assert.ok(step(p,a,b,true)&&!n.occupied(p.x,p.z));
   crossed ||= atWaterGate(old,p);
  }
 }
 assert.ok(crossed);
});
test('Shirotae can walk in the actual footsteps, reset and keeps the same character',()=>{
 const n=createCast(),p=player(shirotaeHint);
 assert.ok(n.join(p));assert.ok(!n.join(p));
 const s=n.actors[0];let moving=false;
 for(let i=0;i<185;i++){
  const m=step(p,0,groundZ(.036));
  n.update(p,.02,m);
  moving ||= s.moving;
  assert.ok(canStand(s.x,s.z));
 }
 assert.ok(moving&&s.z>1.0&&Math.hypot(p.x-s.x,p.z-s.z)<1.0);
 n.reset(player([0,5.89]));
 assert.equal(s.id,'shirotae');assert.ok(s.z>5.2);
 assert.ok(canStand(s.x,s.z));
 assert.ok(n.isJoined());
});
test('source sheets are compact and Shirotae selects eight independent walk rows',async()=>{
 const buffers=[];
 const skills=await loadCast(async p=>{
  const png=readFileSync(new URL(p));buffers.push(png);
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  return {width,height,pixels:new Uint8ClampedArray(width*height*4)};
 });
 assert.equal(buffers.length,2);assert.notDeepEqual(buffers[0],buffers[1]);assert.notEqual(assetMap.shirotae.file,assetMap.guard.file);
 const rows=new Set();
 for(let dir=0;dir<8;dir++){
  const p=skills.shirotae({moving:true,dir,dist:.40});
  const stand=skills.shirotae({moving:false,dir,dist:0});
  rows.add(p.y);
  assert.equal(p.ay,132);
  assert.notEqual(p.y,stand.y);
  assert.equal(skills.guard({moving:false,dir,dist:0}).width,96);
 }
 assert.equal(rows.size,8);
});

test('the enlarged sacred grounds preserve a longer passable axial route and two court shoulders',()=>{
 assert.ok(walkDistance(0,checkpoints.entry[1]-checkpoints.approach[1])>15);
 assert.ok(canStand(-1.49,checkpoints.court[1]));
 assert.ok(canStand(1.49,checkpoints.court[1]));
 assert.ok(!canStand(2.4,checkpoints.court[1]));
 assert.ok(canStand(...checkpoints.entry));
});

test('scaled perspective background unprojects the sanctuary water back to the same plane',async()=>{
 const {makeSoftware,unprojectSample}=await import('../prototypes/current/dist/corner/render.mjs');
 const {CAM}=await import('../prototypes/current/dist/shrine-study/model.mjs');
 const color=[11,33,79],p=(x,z)=>[x,0,z,...color];
 const plane=new Float32Array([...p(-2,-2),...p(2,-2),...p(2,2),...p(-2,-2),...p(2,2),...p(-2,2)]);
 const scale=1.36;
 makeSoftware({},null,scale,true).raster(plane,CAM,[],null,(base,depth,w,h,c)=>{
  let probes=0;
  for(let i=0;i<depth.length;i+=47){
   if(!Number.isFinite(depth[i]))continue;
   const x=i%w,y=Math.floor(i/w);
   const world=unprojectSample(c,x+.5,y+.5,depth[i],c.s,c.ox,c.oy);
   assert.ok(Math.abs(world[1])<.002,'water skin shifted out of the depth plane');
   probes++;
  }
  assert.ok(probes>50);
  return base;
 });
});
