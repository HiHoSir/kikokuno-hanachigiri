import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as model from '../prototypes/current/dist/hozuki-study/model.mjs';
import {RESIDENT_LAYOUT,TALK_RADIUS,createResidents} from '../prototypes/current/dist/hozuki-study/residents.mjs';

const loadImage=async url=>{
 // The layout check uses the actual public sheets' IHDR dimensions.
 const png=readFileSync(url),width=png.readUInt32BE(16),height=png.readUInt32BE(20);
 return {width,height,pixels:new Uint8ClampedArray(width*height*4)};
};
const setup=()=>createResidents(model,{loadImage});
test('three canonical residents use distinct dedicated atlases and walkable source marks',async()=>{
 const {actors,errors}=await setup();
 assert.deepEqual(errors,[]);
 assert.deepEqual(actors.map(n=>n.name),['里長','さとこ','お澄']);
 assert.equal(new Set(actors.map(n=>n.pose.pixels)).size,3);
 for(const n of actors){
  assert.ok(model.route(model.map.spawn,[n.u,n.v]).length);
  assert.equal(n.pose.width%96,0);
  assert.equal(n.foot,model.floor(n.u,n.v));
  assert.deepEqual([n.u,n.v],n.route[0]);
  for(let i=0;i<n.route.length;i++)assert.ok(model.line(n.route[i],n.route[(i+1)%n.route.length]));
 }
});
test('Sato walks an 8-direction art-supported loop without entering blocked terrain',async()=>{
 const {actors,update}=await setup(),s=actors.find(n=>n.id==='satoko');
 const x=s.x,z=s.z,rows=new Set(),frames=new Set();
 for(let i=0;i<800;i++){
  const changed=update(.04,model.player());
  assert.ok(model.canStand(s.u,s.v));
  if(s.walking){assert.equal(changed,true);rows.add(s.pose.y);frames.add(s.pose.x);}
 }
 assert.ok(rows.size>=4);
 assert.equal(frames.size,4);
 assert.ok(Math.hypot(s.x-x,s.z-z)<.8);
 assert.equal(s.foot,model.floor(s.u,s.v));
});
test('nearby dialogue cycles, respects walls, and leaves pathfinding unaffected',async()=>{
 const {actors,interact,nearest,update}=await setup(),s=actors.find(n=>n.id==='satoko');
 const remote=model.player();
 assert.equal(nearest(remote),null);
 assert.equal(interact(remote),null);
 const guest=model.player([s.u,s.v+.20]),x=s.x,z=s.z;
 assert.equal(nearest(guest).id,s.id);
 const line=interact(guest);
 assert.equal(line.name,'さとこ');
 assert.match(line.text,/鐘/);
 assert.notEqual(interact(guest).text,line.text);
 for(let t=0;t<50;t++)update(.04,guest);
 assert.deepEqual([s.x,s.z],[x,z]);
 assert.ok(model.canStand(s.u,s.v),'residents must not change base collision');
 const obstruction=await createResidents({...model,canStand:(u,v)=>model.canStand(u,v)&&!(v>6.96&&v<7.06)},{loadImage});
 assert.equal(obstruction.nearest(guest,TALK_RADIUS),null);
});
test('missing optional art does not disable the village or blow up interaction',async()=>{
 const {actors,errors}=await createResidents(model,{loadImage(url){
  if(url.pathname.endsWith('osumi-v2.png'))throw Error('art offline');
  return loadImage(url);
 }});
 assert.equal(errors.length,1);
 assert.deepEqual(actors.map(n=>n.id),['chief','satoko']);
 assert.ok(RESIDENT_LAYOUT.some(n=>n.id==='osumi'));
});

test('the resident sheets have unique file bytes and stay under 3 MiB decoded',()=>{
 const files=['chief','satoko','osumi'].map(key=>readFileSync(new URL('../prototypes/current/dist/hozuki-study/assets/'+key+'-v2.png',import.meta.url)));
 assert.equal(new Set(files.map(file=>file.toString('base64'))).size,3);
 assert.ok(files.reduce((n,p)=>n+4*p.readUInt32BE(16)*p.readUInt32BE(20),0)<3*1024*1024);
});
