import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {decodeRowMotion,sampleRowMotion} from '../game/hizuki-row-motion.mjs';
import {voyagePose,LAKE_SEAT_SLOTS,boatSeat,VOYAGE_SECONDS} from '../game/lake-voyage.mjs';
test('row clip uses exact original vertex order, keeps stationary body and repeats with a moving paddle',()=>{
 const data=readFileSync(new URL('../game/assets/hizuki-c2-row.bin',import.meta.url)),buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),m=decodeRowMotion(buffer,12454);
 const mesh=readFileSync(new URL('../authoring/hizuki-c2/2026-12-17/field/hizuki-c2-mesh.bin',import.meta.url));
 const n=12454,base=new Float32Array(mesh.buffer.slice(mesh.byteOffset+12,mesh.byteOffset+12+n*12));
 const vertices=new Float32Array(n*3),ends=new Float32Array(6),first=new Float32Array(n*3),minY=[],maxY=[];
 sampleRowMotion(m,0,vertices,ends);first.set(vertices);
 for(let i=0;i<24;i++){
  sampleRowMotion(m,i/24,vertices,ends);
  assert.ok(vertices.every(Number.isFinite));assert.ok(ends.every(Number.isFinite));
  const length=Math.hypot(ends[0]-ends[3],ends[1]-ends[4],ends[2]-ends[5]);assert.ok(Math.abs(length-1.58)<.003);
  for(let i=0;i<base.length;i+=3)if(base[i+1]<.30)for(let j=0;j<3;j++)assert.ok(Math.abs(base[i+j]-vertices[i+j])<.0002);
  const head=Array.from({length:n},(_,n)=>n*3).filter(i=>base[i+1]>1.27),anchor=head[0];
  for(const i of head.filter((_,k)=>k%17===0))assert.ok(Math.abs(Math.hypot(base[i]-base[anchor],base[i+1]-base[anchor+1],base[i+2]-base[anchor+2])-Math.hypot(vertices[i]-vertices[anchor],vertices[i+1]-vertices[anchor+1],vertices[i+2]-vertices[anchor+2]))<.0003);
  minY.push(ends[4]);maxY.push(ends[4]);
 }
 assert.ok(Math.min(...minY)<-.1,'blade penetrates water during catch/drive');
 assert.ok(Math.max(...maxY)>.25,'blade clears water on return');
 sampleRowMotion(m,1,vertices,ends);assert.deepEqual(vertices,first);
});
test('voyage seats align to real benches both directions; passenger not created if no party',()=>{
 assert.deepEqual(LAKE_SEAT_SLOTS,[-.42,.43]);
 for(const returning of [false,true]){
  const start={x:0,z:0,y:1.29},p=voyagePose(3,returning,start,start);
  assert.equal(p.sailing,true);assert.equal(p.passenger.seated,true);assert.deepEqual(boatSeat(p.boat,0),{x:p.passenger.x,y:p.passenger.y,z:p.passenger.z,bearing:p.passenger.bearing});
  assert.equal(p.bearing,p.boat.yaw+Math.PI/2);assert.equal(boatSeat(p.boat,2),null);
  assert.equal(voyagePose(0,returning,start,start).passenger.seated,undefined);
  assert.equal(voyagePose(VOYAGE_SECONDS,returning,start,start).sailing,false);
  assert.equal(voyagePose(3,returning,start).passenger,undefined);
  const triple=voyagePose(3,returning,start,[start,start]);assert.equal(triple.passengers.length,2);assert.equal(triple.capacityExceeded,false);
  assert.ok(Math.hypot(triple.passengers[1].x-p.passenger.x,triple.passengers[1].z-p.passenger.z)>.8);
  assert.equal(voyagePose(3,returning,start,[start,start,start]).capacityExceeded,true);
  assert.ok(boatSeat({...p.boat,seatSlots:[-.6,0,.6]},2));
 }
});
