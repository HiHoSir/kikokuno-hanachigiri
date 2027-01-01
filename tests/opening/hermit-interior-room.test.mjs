import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../../game/assets/three.mjs';
import {makePlans,roomExitKey,toWorld} from '../../game/runtime/lake-interior-3d/plans.mjs';
import {buildInterior,interiorWindowSources,interiorDaylightFactor} from '../../game/runtime/lake-interior-3d/scene.mjs';
const data=JSON.parse(readFileSync(new URL('../../game/runtime/home-study/plans.json',import.meta.url)));
const plans=makePlans(data.fish,data);
const plan=()=>{const p=plans.hermit;assert.ok(p,'shared hermit template must exist');return p;};
test('hermit has ten separate full tatami in a staggered, gapless rectangle',()=>{
 const p=plan(),mats=p.floors.filter(([k])=>k==='tatami');
 assert.equal(mats.length,10);
 assert.deepEqual(p.room,[24,24,250,242]);
 for(const [k,x,z,w,h,y] of mats){
  assert.ok(x>=24&&x+w<=274&&z>=66&&z+h<=266);
  assert.deepEqual([w,h].sort((a,b)=>a-b),[50,100]);
  assert.equal(y,1);
 }
 for(let x=24.5;x<274;x+=1)for(let z=66.5;z<266;z+=1)
  assert.equal(mats.filter(([,a,b,w,h])=>x>=a&&x<a+w&&z>=b&&z<b+h).length,1);
 assert.ok(mats.some(([,x,z,w,h])=>w<h)&&mats.some(([,x,z,w,h])=>w>h));
 assert.equal(p.level(149,151),1);
 assert.equal(p.level(...p.spawn),0);
});
test('hermit room fixtures block the real footprints while approach and doorway are reachable',()=>{
 const p=plan(),npc=p.hermitAnchor;
 assert.deepEqual(npc,{x:149,z:114,approach:{x:149,z:151}});
 assert.ok(p.clear(...p.spawn)&&p.clear(npc.x,npc.z)&&p.clear(npc.approach.x,npc.approach.z));
 assert.ok(p.path(...p.spawn,npc.approach.x,npc.approach.z).length);
 assert.ok(Math.hypot(npc.x-npc.approach.x,npc.z-npc.approach.z)*p.scale<.86);
 for(const [type,x,z,w,h] of p.props)assert.equal(p.clear(x+w/2,z+h/2),false,type+' must block actual fixture footprint');
 assert.equal(p.clear(54,45),false,'unreachable bay behind rear shoji');
 assert.equal(p.clear(254,45),false,'unreachable bay behind rear shoji');
 assert.equal(p.clear(14,170),false,'side wall');
 const [l,r,z]=p.exit,x=(l+r)/2;
 assert.ok(p.path(npc.approach.x,npc.approach.z,x,z+.2).length);
 assert.equal(roomExitKey(p,{x,z:z-.2},{x,z:z+.2}),'primary');
 assert.equal(roomExitKey(p,{x,z:z+.2},{x,z:z-.2}),null);
 assert.equal(roomExitKey(p,{x:l-2,z:z-.2},{x:l-2,z:z+.2}),null);
});
test('actual shared interior scene contains independent scroll and shoji side daylight',()=>{
 const p=plan(),s=new T.Scene(),room=buildInterior(s,p,null,{zone:'world',instanceId:'fuujin-hermit'});
 assert.ok(room.stats.triangles>0);
 const scroll=s.getObjectByName('hermit-ink-scroll');
 assert.ok(scroll?.isMesh);
 assert.ok(scroll.material.depthTest&&scroll.material.depthWrite);
 const [x,z]=toWorld(p,149,24);
 assert.ok(Math.abs(scroll.position.x-x)<.2&&scroll.position.z>z&&scroll.position.z<z+.23);
 assert.ok(scroll.position.y>.6&&scroll.position.y<1.9);
 const sources=interiorWindowSources(p);
 assert.ok(sources.some(x=>x.nx===1)&&sources.some(x=>x.nx===-1),'shoji on both sides contributes shared daylight');
 assert.ok(interiorDaylightFactor(-1.8,0,sources)>0);
});
test('entry floor meets the room without duplicate slab overlap',()=>{
 const p=plan(),base=p.floors.find(row=>row[0]==='base'),entry=p.floors.find(row=>row[0]==='stone');
 assert.equal(entry[2],base[2]+base[4],'entry stone surface begins exactly at the end of base slab');
});
test('scene resolves single opaque surfaces at mat centers and hanging scroll artwork',()=>{
 const p=plan(),s=new T.Scene();buildInterior(s,p);s.updateMatrixWorld(true);
 const meshes=[];s.traverse(o=>{if(o.isMesh&&!o.material.transparent)meshes.push(o);});
 const ray=new T.Raycaster(),probes=[];
 for(const [,x,z,w,h] of p.floors.filter(row=>row[0]==='tatami')){
  const [a,b]=toWorld(p,x+w*.30,z+h*.76);
  // Ignore the blocked cushion and tray; sample neighboring clear mat spots.
  if(p.clear(x+w*.30,z+h*.76))probes.push([[a,1,b],[0,-1,0],'tatami']);
 }
 const scroll=s.getObjectByName('hermit-ink-scroll');
 probes.push([[scroll.position.x-.14,scroll.position.y-.20,scroll.position.z+.25],[0,0,-1],'scroll']);
 assert.ok(probes.length>=8);
 for(const [origin,direction,label] of probes){
  ray.set(new T.Vector3(...origin),new T.Vector3(...direction));
  const hits=ray.intersectObjects(meshes,false);
  assert.ok(hits.length,label);
  assert.equal(hits.filter(h=>Math.abs(h.distance-hits[0].distance)<.00005).length,1,label);
  assert.equal(hits[0].object.name,label==='scroll'?'hermit-ink-scroll':'room-tatami-batch');
 }
});
test('shoji daylight filters into room rather than casting a solid exterior wall shadow',()=>{
 const p=plan(),s=new T.Scene();buildInterior(s,p);
 const groups=[];s.traverse(o=>{if(o.userData.interiorWall?.kind==='shoji-side-window')groups.push(o);});
 assert.equal(groups.length,2);
 for(const g of groups){
  const meshes=g.children.filter(o=>o.isMesh);
  assert.ok(meshes.length>0);assert.ok(meshes.every(o=>!o.castShadow));
 }
});
