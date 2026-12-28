import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {decodeRowMotion,sampleRowMotion} from '../game/hizuki-row-motion.mjs';
import {voyagePose,LAKE_SEAT_SLOTS,boatSeat,VOYAGE_SECONDS} from '../game/lake-voyage.mjs';
test('row clip uses exact original vertex order, keeps stationary body and repeats with a moving paddle',()=>{
 const data=readFileSync(new URL('../game/assets/hizuki-c2-row.bin',import.meta.url)),buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),m=decodeRowMotion(buffer,12454);
 const mesh=readFileSync(new URL('../authoring/hizuki-c2/2026-12-17/field/hizuki-c2-mesh.bin',import.meta.url));
 const n=12454,base=new Float32Array(mesh.buffer.slice(mesh.byteOffset+12,mesh.byteOffset+12+n*12));
 const combat=readFileSync(new URL('../authoring/hizuki-c2/2026-12-17/combat/katana-combat.bin',import.meta.url));
 const stance=Float32Array.from(new Int16Array(combat.buffer.slice(combat.byteOffset+12,combat.byteOffset+12+n*6)),q=>q/8192);
 let stanceFloor=Infinity;for(let j=1;j<stance.length;j+=3)stanceFloor=Math.min(stanceFloor,stance[j]);for(let j=1;j<stance.length;j+=3)stance[j]-=stanceFloor;
 const k=mesh.readUInt32LE(8),indices=new Uint16Array(mesh.buffer.slice(mesh.byteOffset+12+n*18,mesh.byteOffset+12+n*18+k*2));
 const edge=(arr,a,b)=>Math.hypot(arr[3*a]-arr[3*b],arr[3*a+1]-arr[3*b+1],arr[3*a+2]-arr[3*b+2]);
 const edges=[];for(let j=0;j<indices.length;j+=3)for(const [a,b] of [[indices[j],indices[j+1]],[indices[j+1],indices[j+2]],[indices[j+2],indices[j]]])edges.push([a,b,edge(base,a,b)]);
 const vertices=new Float32Array(n*3),ends=new Float32Array(6),first=new Float32Array(n*3),minY=[],maxY=[];
 sampleRowMotion(m,0,vertices,ends);first.set(vertices);
 for(let frame=0;frame<48;frame++){sampleRowMotion(m,frame/48,vertices,ends);for(const [a,b,r] of edges){const len=edge(vertices,a,b);assert.ok(!(len>.08&&len>3*Math.max(.001,r)),`stretched triangle edge at frame ${frame} (${a},${b})`);}}
 for(let i=0;i<24;i++){
  sampleRowMotion(m,i/24,vertices,ends);
  assert.ok(vertices.every(Number.isFinite));assert.ok(ends.every(Number.isFinite));
  const length=Math.hypot(ends[0]-ends[3],ends[1]-ends[4],ends[2]-ends[5]);assert.ok(Math.abs(length-1.58)<.003);
  for(let i=0;i<base.length;i+=3)if(base[i+1]<.30)for(let j=0;j<3;j++)assert.ok(Math.abs(stance[i+j]-vertices[i+j])<.0002);
  const head=Array.from({length:n},(_,n)=>n*3).filter(i=>base[i+1]>1.27),anchor=head[0];
  for(const i of head.filter((_,k)=>k%17===0))assert.ok(Math.abs(Math.hypot(stance[i]-stance[anchor],stance[i+1]-stance[anchor+1],stance[i+2]-stance[anchor+2])-Math.hypot(vertices[i]-vertices[anchor],vertices[i+1]-vertices[anchor+1],vertices[i+2]-vertices[anchor+2]))<.0003);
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
test('the actual runtime hakama fit preserves rowing topology at every half frame',async()=>{
 const {decodeElder}=await import('../game/valley-cast.mjs');
 const {prepareHakamaFit}=await import('../game/hizuki-hakama-fit.mjs');
 const asBuffer=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
 const mesh=readFileSync(new URL('../authoring/hizuki-c2/2026-12-17/field/hizuki-c2-mesh.bin',import.meta.url)),g=decodeElder(asBuffer(mesh)),n=g.attributes.position.count;
 const m=decodeRowMotion(asBuffer(readFileSync(new URL('../game/assets/hizuki-c2-row.bin',import.meta.url))),n);
 const fit=prepareHakamaFit(g),rest=g.attributes.position.array,index=g.index.array;
 fit.applyFrames(m.frames,m.width,m.scale);
 const edge=(p,a,b)=>Math.hypot(p[3*a]-p[3*b],p[3*a+1]-p[3*b+1],p[3*a+2]-p[3*b+2]);
 const edges=[];for(let j=0;j<index.length;j+=3)for(const [a,b] of [[index[j],index[j+1]],[index[j+1],index[j+2]],[index[j+2],index[j]]])edges.push([a,b,edge(rest,a,b)]);
 const pose=new Float32Array(n*3),ends=new Float32Array(6);
 for(let f=0;f<48;f++){
  sampleRowMotion(m,f/48,pose,ends);
  for(const [a,b,r] of edges){const len=edge(pose,a,b);assert.ok(!(len>.08&&len>3*Math.max(.001,r)),`runtime fit stretched edge ${f} ${a} ${b}`);}
 }
 g.dispose();
});
