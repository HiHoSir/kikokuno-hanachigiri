import test from 'node:test';
import assert from 'node:assert/strict';
import {WOODWORK_FIELD_SITE,WOODWORK_VILLAGE,WOODWORK_GATES,woodworkVillageWalkable,woodworkVillageRoutes} from '../../game/woodwork-village-layout.mjs';
import {forestRoadAt,forestRegionTerrain} from '../../game/forest-region.mjs';
import {fieldSettlementOccupied,fieldSettlementFence} from '../../game/field-settlement.mjs';
import {crossedRoute} from '../../game/contact-line.mjs';
const pt=(x,z)=>({x,z});
const above=({x,z},[u,v],d)=>({x:x+u*d,z:z+v*d});
test('three field gates are on the existing forest routes and the settlement is land',()=>{
 assert.equal(WOODWORK_GATES.length,3);
 for(const g of WOODWORK_GATES){assert.ok(forestRoadAt(g.field.x,g.field.z).d<.15,g.id);for(const p of [g.field,g.fieldBack]){const t=forestRegionTerrain(p.x,p.z);assert.equal(t.kind,'land');assert.ok(t.shore>.8);}assert.ok(!fieldSettlementOccupied(WOODWORK_FIELD_SITE,g.field,.16));assert.ok(!fieldSettlementFence(WOODWORK_FIELD_SITE,g.field,.16));}
 assert.equal(fieldSettlementOccupied(WOODWORK_FIELD_SITE,pt(267,57),.16),true);
});
test('local independent layout has six approved plots and the three entrances plus usable door approaches',()=>{
 assert.equal(WOODWORK_VILLAGE.plots.length,6);assert.equal(WOODWORK_VILLAGE.plots.filter(p=>p.kind==='inn').length,1);
 for(const b of WOODWORK_VILLAGE.plots){assert.ok(!woodworkVillageWalkable(b.x,b.z));assert.ok(woodworkVillageWalkable(b.door.x,b.door.z),b.id);assert.ok(woodworkVillageWalkable(b.door.x,b.door.z+.45),b.id);}
 const seen=new Set(),q=[WOODWORK_GATES[0].inside];const key=p=>`${Math.round(p.x*4)},${Math.round(p.z*4)}`;
 for(let i=0;i<q.length;i++){const p=q[i],k=key(p);if(seen.has(k)||!woodworkVillageWalkable(p.x,p.z))continue;seen.add(k);for(const [u,v] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const t=pt(p.x+u,p.z+v);if(!seen.has(key(t)))q.push(t);}}
 for(const p of [...WOODWORK_GATES.map(g=>g.inside),...WOODWORK_VILLAGE.plots.map(b=>b.door)])assert.ok([...seen].some(k=>{const [x,z]=k.split(',').map(Number);return Math.hypot(x/4-p.x,z/4-p.z)<.28}),JSON.stringify(p));
 assert.ok(!woodworkVillageWalkable(-12.3,-8));assert.ok(woodworkVillageWalkable(-9,-1.5));
});
test('field and local counterpart gates cross in only the intended direction',()=>{
 const opt={windStoryFlags:31,lakeCrossed:true,earthResolved:true};const field=woodworkVillageRoutes('windfield',opt),local=woodworkVillageRoutes('woodwork-village',opt);
 assert.equal(field.length,3);assert.equal(local.length,3);assert.deepEqual(woodworkVillageRoutes('windfield',{}),[]);
 for(const g of WOODWORK_GATES){const a=field.find(r=>r.id===`woodwork-enter-${g.id}`),b=local.find(r=>r.id===`woodwork-exit-${g.id}`);for(const r of [a,b]){
 assert.ok(r);assert.equal(crossedRoute([r],above(r.at,r.through,-.3),above(r.at,r.through,.3)),r);assert.equal(crossedRoute([r],above(r.at,r.through,.3),above(r.at,r.through,-.3)),undefined);}
 assert.deepEqual(a.position,g.inside);assert.ok(woodworkVillageWalkable(g.inside.x,g.inside.z));}
});

test('actual woodwork scene builds all six detailed buildings, physical props and inland terrain',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildWoodworkVillage}=await import('../../game/woodwork-village-scene.mjs');
 const scene=new T.Scene(), region=buildWoodworkVillage(scene,true,null);const h=region.height(0,0);
 assert.ok(Number.isFinite(h));assert.equal(scene.getObjectByName('world-deep-sea')?.visible,false);
 for(const p of WOODWORK_VILLAGE.plots){const mesh=scene.getObjectByName(p.id+'-carpentry');assert.ok(mesh?.geometry.attributes.position.count>100,p.id);assert.ok(region.obstacles.blocks(0,0,p.x,p.z));}
 assert.ok(scene.getObjectByName('woodwork-timber-stack'));assert.ok(scene.getObjectByName('woodwork-well'));assert.ok(scene.getObjectByName('woodwork-local-boundary'));
 assert.equal(scene.userData.actorEnvironment,'woodwork-village');
});

test('the public movement dispatcher connects all field approaches through one physical footprint',async()=>{
 const {walkingRoutes,walkingTransition}=await import('../../game/map-transitions.mjs');
 const {continuousWalkable,toContinuousWorld,restoreWindRoadPosition}=await import('../../game/wind-field-model.mjs');
 const opt={windStoryFlags:31,lakeCrossed:true,earthResolved:true};
 const center=toContinuousWorld(pt(267,57));assert.ok(!continuousWalkable(center.x,center.z,.16,true,true,true));
 for(const g of WOODWORK_GATES){const r=walkingRoutes('world',opt).find(x=>x.id===`woodwork-enter-${g.id}`);assert.ok(r,g.id);for(const d of [-.55,-.3,-.1,.05]){const a=above(r.at,r.through,d);assert.ok(continuousWalkable(a.x,a.z,.16,true,true,true),`${g.id}: ${JSON.stringify(a)}`);}assert.equal(walkingTransition('world',above(r.at,r.through,-.22),above(r.at,r.through,.05),opt)?.map,VILLAGE_ID());
 const back=toContinuousWorld(g.fieldBack);assert.ok(continuousWalkable(back.x,back.z,.16,true,true,true),g.id);}
 const restored=restoreWindRoadPosition(center);assert.ok(restored&&continuousWalkable(restored.x,restored.z,.16,true,true,true));
 function VILLAGE_ID(){return WOODWORK_VILLAGE.id;}
});

test('woodwork rooms and inn use common entry, recording, rescue and suspended party state',async()=>{
 const {crossedRoomEntrance,roomExteriorPoint,roomTemplateFor}=await import('../../game/room-entrances.mjs');const {innCheckpoint,innIdentity}=await import('../../game/inn-checkpoint.mjs');const {writeSuspend,loadSuspend,canRecordAt}=await import('../../game/suspend.mjs');const {createShirotaeProgress}=await import('../../game/shirotae-growth.mjs');
 for(const b of WOODWORK_VILLAGE.plots){const d=b.door;assert.equal(crossedRoomEntrance('woodwork-village',pt(d.x,d.z+.2),pt(d.x,d.front+.3))?.id,b.id);assert.equal(roomTemplateFor('woodwork-village',b.id),b.template);}
 const inn=innCheckpoint('woodwork-inn');assert.equal(inn.zone,'woodwork-village');assert.equal(innIdentity(inn.zone,inn.room),'woodwork-inn');assert.ok(canRecordAt(inn.zone,inn.room));
 const state={zone:'woodwork-village',x:-10.75,z:0,face:[1,0],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,mizuchiSeen:true,mizuchiResolved:true,lakeCrossed:true,earthSeen:true,earthResolved:true,earthBell:true,earthBriefed:true,windFlags:31,shirotaeProgress:createShirotaeProgress(),heart:150,money:100,handled:['mizuchi-boss','earth-guardian','wind-tengu','woodwork-intro'],innerVesselDock:'forest',lastInn:'woodwork-inn'};
 const rows=new Map(),storage={getItem:k=>rows.get(k),setItem:(k,v)=>rows.set(k,v)};
 assert.ok(writeSuspend(storage,state));assert.deepEqual(loadSuspend(storage),state);
 const room={...state,...roomExteriorPoint('woodwork-village','woodwork-inn'),face:[0,-1],interior:{id:'woodwork-inn',x:150,z:120,heading:Math.PI}};assert.ok(writeSuspend(storage,room));assert.deepEqual(loadSuspend(storage),room);
 assert.equal(writeSuspend(storage,{...state,windFlags:15}),false);
});

test('woodwork workshop and timber storage are workrooms, not reused domestic room plans',async()=>{
 const {woodcraftPlan}=await import('../../game/runtime/lake-interior-3d/plans.mjs');
 for(const id of ['woodwork-workshop','woodwork-stock']){const plan=woodcraftPlan(id);assert.equal(plan.id,id);assert.ok(plan.clear(...plan.spawn));for(const [,x,z] of plan.targets)assert.ok(plan.path(...plan.spawn,x,z).length,id);assert.ok(!plan.props.some(([k])=>['futon','tea-table','tatami'].includes(k)));assert.ok(plan.props.some(([k])=>k==='woodpile'));}
});
