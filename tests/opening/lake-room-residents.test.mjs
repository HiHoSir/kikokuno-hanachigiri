import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlans} from '../../game/runtime/lake-interior-3d/plans.mjs';
import {roomResidents,roomTarget,blocksResident} from '../../game/runtime/lake-interior-3d/residents.mjs';
import {WARDROBES,hairMaskFor} from '../../game/runtime/lake-interior-3d/wardrobes.mjs';
import {travellerHatProfile} from '../../game/runtime/lake-interior-3d/traveller-kit.mjs';
import {LAKE_RESIDENTS,lakeResidentsFor,residentTalk,decodeLakeResident} from '../../game/lake-residents.mjs';

const homes=JSON.parse(readFileSync(new URL('../../game/runtime/home-study/plans.json',import.meta.url)));
const plans=makePlans(homes.fish,homes);
test('each room has one existing resident who can be approached and spoken to, without taking over existing actions',()=>{
 for(const [id,plan] of Object.entries(plans)){
  const residents=roomResidents(id);
  if(id==='gear'||id==='sawane-home'){assert.equal(residents.length,0,id==='gear'?'dedicated merchant only':'the elderly couple remain outdoors, not duplicated');continue;}
  assert.equal(residents.length,1,id);
  const [npc]=residents;
  if(id==='hermit')assert.equal(npc.model,'hermit');else assert.ok(LAKE_RESIDENTS.some(person=>person.asset===npc.asset),id);
  assert.ok(plan.clear(npc.x,npc.z),id);
  assert.ok(plan.clear(npc.approach.x,npc.approach.z),id);
  assert.ok(plan.path(...plan.spawn,npc.approach.x,npc.approach.z).length,id);
  assert.equal(roomTarget(plan,npc.approach,residents)?.resident,npc);
  assert.equal(roomTarget(plan,{x:plan.spawn[0],z:plan.spawn[1]},residents),null);
  for(const [title,x,z] of plan.targets)assert.equal(roomTarget(plan,{x,z},residents)?.title,title);
 }
});
test('each indoor placement represents a distinct person, not a copied outdoor villager or another room resident',()=>{
 const outdoor=lakeResidentsFor(true);
 const ids=new Set(outdoor.map(n=>n.id));
 const names=new Set(['漁師',...outdoor.map(n=>residentTalk(n.id)?.who).filter(Boolean)]);
 for(const id of Object.keys(plans)){
  if(id==='gear'||id==='sawane-home')continue;
  const [npc]=roomResidents(id);
  assert.ok(npc.id,'Resident identity is required in '+id);
  assert.ok(!ids.has(npc.id),'Same person appears in another location: '+npc.id);
  assert.ok(!names.has(npc.name),'Same name appears in another location: '+npc.name);
  if(id==='hermit'){assert.equal(npc.model,'hermit');assert.equal(npc.palette,'wind');}
  else{assert.equal(npc.wardrobe,npc.id,'Each indoor resident has an individually authored wardrobe');assert.equal(WARDROBES[npc.wardrobe]?.asset,npc.asset);}
  ids.add(npc.id);names.add(npc.name);
 }
});
test('hair dyes cover the crown and fringe on every common rig, but not the body',()=>{
 for(const {asset} of LAKE_RESIDENTS){
  const raw=readFileSync(new URL('../../game/assets/lake-'+asset+'-uv.bin',import.meta.url));
  const geometry=decodeLakeResident(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)),pos=geometry.attributes.position;
  const mask=hairMaskFor(asset,pos.count);
  const maxY=geometry.boundingBox.max.y;
  let crown=0,dyed=0;
  for(let i=0;i<mask.length;i++){
   if(pos.getY(i)>.94*maxY){crown++;dyed+=mask[i];}
   if(pos.getY(i)<.60*maxY)assert.equal(mask[i],0,asset+' torso is not hair');
  }
  assert.ok(dyed/crown>.96,asset+' crown is continuous');
  assert.throws(()=>hairMaskFor(asset,pos.count+1),/vertex order/);
  assert.ok(mask.reduce((a,b)=>a+b,0)>1500);
 }
});
test('traveller kasa overlaps the top of the actual head, has a wide brim, and an enclosed crown',()=>{
 const h=1.60,profile=travellerHatProfile(h);
 assert.ok(profile[1][0]<h&&profile[1][0]>h-.10);
 assert.ok(profile[1][1]>.30&&profile[1][2]>.30);
 assert.ok(profile.at(-1)[0]>h&&profile.at(-1)[1]===0);
});
test('room NPCs block passing through but never trap resumed player state',()=>{
 for(const [id,plan] of Object.entries(plans)){
  const residents=roomResidents(id),[npc]=residents;
  if(id==='gear'||id==='sawane-home')continue;
  assert.equal(blocksResident(plan,residents,npc.approach,npc),true,id);
  assert.equal(blocksResident(plan,residents,npc,npc.approach),false,id);
 }
});
test('tap-walk to resident, fixtures and exit stays clear in every room',()=>{
 for(const [id,p] of Object.entries(plans)){
  const residents=roomResidents(id);
  const [npc]=residents,[left,right,line]=p.exit;
  const destinations=[...p.targets,...(npc?[['会話',npc.approach.x,npc.approach.z]]:[]),['戸口',(left+right)/2,line+1]];
  for(const [title,x,z] of destinations){
   let from=p.spawn;
   const route=p.path(...from,x,z);
   assert.ok(route.length,id+' '+title);
   for(const end of route){
    const start=from,n=Math.max(1,Math.ceil(Math.hypot(end[0]-start[0],end[1]-start[1])/2));
    for(let i=1;i<=n;i++){
     const to=start.map((value,k)=>value+(end[k]-value)*i/n);
     assert.equal(blocksResident(p,residents,{x:from[0],z:from[1]},{x:to[0],z:to[1]}),false,id+' '+title);
     from=to;
    }
   }
  }
 }
});
