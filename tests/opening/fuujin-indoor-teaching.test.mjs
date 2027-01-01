import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../../game/fuujin.mjs';
test('teaching session is offered only by the ready designated room',()=>{
 for(const location of [{zone:'lake',instanceId:'fuujin-hermit',template:'hermit'},{zone:'world',instanceId:'other',template:'hermit'},{zone:'world',instanceId:'fuujin-hermit',template:'home'}]){
  assert.equal(F.hermitRoomTeaching(location,()=>true,()=>[],()=>assert.fail('wrong room')),null);
 }
 let ready=false,handled=[];
 const teaching=F.hermitRoomTeaching({zone:'world',instanceId:'fuujin-hermit',template:'hermit'},()=>ready,()=>handled,next=>{handled=next;});
 assert.equal(teaching.pages(),null);assert.equal(teaching.complete(),false);
 ready=true;assert.equal(teaching.complete(),false,'the conversation must have started');
 assert.equal(teaching.pages().length,4);assert.deepEqual(handled,[]);
 ready=false;assert.equal(teaching.complete(),false);assert.deepEqual(handled,[]);
 ready=true;assert.equal(teaching.complete(),false,'stale conversation cannot grant');
 assert.equal(teaching.pages().length,4);assert.equal(teaching.complete(),true);
 assert.deepEqual(handled,[F.FUUJIN_LEARNED]);assert.equal(teaching.complete(),false);
 assert.equal(teaching.pages().length,1);assert.equal(teaching.complete(),false);assert.equal(handled.length,1);
});
import {roomSession} from '../../game/runtime/lake-interior-3d/live-room.mjs';
test('the live hermit template requires its actual world room instance',()=>{
 assert.equal(roomSession('?live=lake',{room:'hermit',zone:'world',instanceId:'fuujin-hermit'})?.room,'hermit');
 assert.equal(roomSession('?live=lake',{room:'hermit',zone:'lake',instanceId:'fuujin-hermit'}),null);
 assert.equal(roomSession('?live=lake',{room:'hermit',zone:'world',instanceId:'other'}),null);
 assert.equal(roomSession('?room=hermit',null),null);
});
import {roomResidents} from '../../game/runtime/lake-interior-3d/residents.mjs';
test('hermit uses separate approved model rather than an ordinary villager asset',()=>{
 const [npc]=roomResidents('hermit',false,'world','fuujin-hermit');
 assert.equal(npc.id,'fuujin-hermit');
 assert.equal(npc.model,'hermit');assert.equal(npc.palette,'wind');
 assert.deepEqual(npc.approach,{x:149,z:151});
 assert.equal(roomResidents('hermit',false,'lake','other').length,0);
});
import * as T from '../../game/assets/three.mjs';
import * as H from '../../game/hermit-model.mjs';
test('hermit loader normalizes feet and preserves fixed face, with only independent robe materials recolored',()=>{
 const raw=new T.Group(),geometry=new T.BoxGeometry(.6,1.6,.4);geometry.translate(0,.8,0);
 const mat=(name,color)=>Object.assign(new T.MeshStandardMaterial({color}),{name});
 const body=new T.Mesh(geometry,mat('OuterRobe',0x315a65)),face=new T.Mesh(new T.BoxGeometry(.1,.1,.1),mat('Face',0xe1bf9c));
 face.position.set(0,1.46,.2);raw.add(body,face);
 const oldFace=face.material.color.getHex(),oldRobe=body.material.color.getHex();
 const actor=H.prepareHermitModel({scene:raw},'fire');
 assert.equal(face.material.color.getHex(),oldFace);
 assert.notEqual(body.material.color.getHex(),oldRobe);
 assert.ok(body.material.isMeshToonMaterial);
 actor.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(actor,true);
 assert.ok(Math.abs(bounds.min.y)<.001);assert.ok(Math.abs(bounds.max.y-1.58)<.001);
});
import {roomPlotFor,roomTemplateFor,roomExteriorPoint,crossedRoomEntrance} from '../../game/room-entrances.mjs';
test('world hermit hut uses the shared directional door line and exact exterior arrival',()=>{
 const p=roomPlotFor('world','fuujin-hermit');
 assert.equal(roomTemplateFor('world','fuujin-hermit'),'hermit');assert(p);
 assert.equal(roomPlotFor('lake','fuujin-hermit'),undefined);
 const line=p.door.front+.43;
 for(const off of [-.25,0,.25]){
  const a={x:p.door.x+off,z:line+.2},b={x:p.door.x+off,z:line-.12};
  assert.equal(crossedRoomEntrance('world',a,b)?.id,p.id);
  assert.equal(crossedRoomEntrance('world',b,a),undefined);
 }
 assert.equal(crossedRoomEntrance('world',{x:p.door.x+.8,z:line+.2},{x:p.door.x+.8,z:line-.2}),undefined);
 assert.deepEqual(roomExteriorPoint('world',p.id),{x:p.door.x,z:p.door.z+.075});
});
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
test('approved V10c hermit idle is the actual preserved mesh and retains all independent garment materials',()=>{
 const data=readFileSync(new URL('../../game/assets/'+H.HERMIT_MODEL.file,import.meta.url));
 assert.equal(createHash('sha256').update(data).digest('hex'),H.HERMIT_MODEL.sha256);
 assert.equal(data.readUInt32LE(0),0x46546c67);assert.equal(data.readUInt32LE(4),2);
 const g=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
 assert.equal(g.meshes.length,1);
 assert.equal(g.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+g.accessors[p.indices].count/3,0),96604);
 const names=new Set(g.materials.map(m=>m.name));
 for(const palette of Object.values(H.HERMIT_PALETTES))for(const k of Object.keys(palette))assert(names.has(k),k);
 for(const k of ['Skin','Face painted age features','Hair white'])assert(names.has(k));
});
