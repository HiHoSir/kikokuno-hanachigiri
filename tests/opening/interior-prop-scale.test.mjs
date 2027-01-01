import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makePlans} from '../../game/runtime/lake-interior-3d/plans.mjs';
import {katanaDisplayDimensions, renderInteriorProp, interiorPropProfile} from '../../game/interior-props.mjs';
const homes=JSON.parse(readFileSync(new URL('../../game/runtime/home-study/plans.json',import.meta.url)));
const plans=makePlans(homes.fish,homes);
function draw(type,W,D,plan,profile={}){
 const parts=[];
 const add=(shape)=>(x,y,z,w,h,d,m,a=0)=>parts.push({shape,x,y,z,w,h,d,m,a});
 const handled=renderInteriorProp({type,X:0,Y:0,Z:0,W,D,plan,box:add('box'),round:add('round'),oval:add('oval'),surface:(kind,color)=>({kind,color}),...profile});
 return {handled,parts};
}
test('katana and scabbard scale cap independent of furniture width',()=>{
 for(const width of [1.1,2.31,4]){
  const q=katanaDisplayDimensions(width);
  assert.ok(q.overall<=1.05 && q.overall<=width*.9);
  assert.ok(q.sheath/q.overall>.65 && q.hilt/q.overall<.3);
  assert.ok(q.thickness<=.05);
 }
 const {parts}=draw('armory-swords',2.31,.53,plans.gear);
 assert.equal(parts.filter(p=>p.shape==='box' && p.m.kind==='wood' && Math.abs(p.w-katanaDisplayDimensions(2.31).sheath)<.0001).length,3);
});
test('recognizable props stay within their actual fixture collision footprints',()=>{
 const expected=new Set(['armory-swords','armory-armor','armory-fitting','grill','stove','pot','washTub','storageJar','net','gearRack','oars','floatbox','shoe','harvest','woodpile','basket','alcove','thread','cloth','spools','meal','table','tea-table','roundMeal','bench','counter','shelf','display','lantern','chest','plainChest','kitchen','hearth']);
 for(const plan of Object.values(plans))for(const [type,,,w,d] of plan.props){
  const W=w*plan.scale,D=d*plan.scale;
  for(const variant of [{},{zone:'earth'},{zone:'bridge-village'},{zone:'east-port',instanceId:'east-port-boatwright'},...(plan.id==='tea'?[{zone:'bridge-village',instanceId:'bridge-tool-shop'},{zone:'east-port',instanceId:'east-port-shop'}]:[])]){
   const {handled,parts}=draw(type,W,D,plan,variant);
   if(expected.has(type))assert.equal(handled,true,type);
   if(!handled)continue;
   assert.ok(parts.length>=2,type);
   for(const p of parts){
    const x=p.shape==='box'?(Math.abs(Math.cos(p.a))*p.w+Math.abs(Math.sin(p.a))*p.d)/2:p.w;
    const z=p.shape==='box'?(Math.abs(Math.sin(p.a))*p.w+Math.abs(Math.cos(p.a))*p.d)/2:p.d;
    assert.ok(Math.abs(p.x)+x<=W/2+.001,type+' x '+JSON.stringify(p));
    assert.ok(Math.abs(p.z)+z<=D/2+.001,type+' z '+JSON.stringify(p));
    assert.ok(p.w>0&&p.h>0&&p.d>0,type);
   }
  }
 }
});
test('regional room occupations select distinct meaningful fixture profiles',()=>{
 assert.equal(interiorPropProfile('lake'),'lake');
 assert.equal(interiorPropProfile('earth'),'pottery');
 assert.equal(interiorPropProfile('bridge-village'),'wind');
 assert.equal(interiorPropProfile('east-port','east-port-boatwright'),'shipwright');
 const p=plans.home;
 assert.notDeepEqual(draw('gearRack',.46,1.11,p,{zone:'east-port',instanceId:'east-port-boatwright'}).parts,draw('gearRack',.46,1.11,p).parts);
});

test('tool shops use travel supplies and repair stock instead of their reused tea-house food props',()=>{
 const p=plans.tea;
 for(const [type,,,w,d] of p.props.filter(([type])=>['counter','shelf','grill','stove','pot','tea-table'].includes(type))){
  const normal=draw(type,w*p.scale,d*p.scale,p).parts;
  const shop=draw(type,w*p.scale,d*p.scale,p,{zone:'bridge-village',instanceId:'bridge-tool-shop'}).parts;
  assert.notDeepEqual(normal,shop,type);
 }
});

test('Sawane kitchen has separate wooden water bucket and identifiable vegetables from the actual farm',()=>{
 const p=plans['sawane-home'],bucket=p.props.find(([kind])=>kind==='sawane-water-bucket');
 assert.ok(bucket,'a usable bucket has an authored footprint');
 const {handled,parts}=draw(bucket[0],bucket[3]*p.scale,bucket[4]*p.scale,p);
 assert.ok(handled);assert.ok(parts.some(q=>q.m.kind==='wood'&&q.h>.1));
 assert.ok(parts.some(q=>q.m.kind==='clay'&&q.m.color===0x748e89),'water is visible inside the bucket');
 const basket=p.props.find(([k])=>k==='sawane-veg');
 const vegetables=draw(basket[0],basket[3]*p.scale,basket[4]*p.scale,p).parts;
 for(const color of [0xe6d7ad,0x655078,0x9d6744])assert.ok(vegetables.some(q=>q.m.color===color),'daikon, eggplant and sweet potato are distinguishable');
 const target=p.targets.find(([name])=>name==='水汲み桶');assert.ok(target&&p.clear(target[1],target[2]));assert.ok(p.path(...p.spawn,target[1],target[2]).length);
});

test('daily-life accessories are grounded on furniture and differentiated by household function',()=>{
 const guest=draw('table',.70,.43,plans.inn).parts;
 assert.ok(guest.some(q=>q.m.color===0xd8c6a7 && q.shape==='box' && q.y>.44 && q.y<.50),'guest tea cloth lies on the tabletop');
 const farm=draw('chest',.63,.44,plans['cedar-home']).parts;
 assert.ok(farm.some(q=>q.m.color===0xd8c6a7 && q.y>.37),'folded household linen');
 const fish=draw('plainChest',.74,.42,plans.home).parts;
 assert.ok(fish.some(q=>q.m.color===0xc1a37c && q.y>.37 && q.shape==='round'),'net-repair twine');
 const wood=draw('chest',1.03,.72,plans['woodwork-workshop'],{zone:'woodwork-village',instanceId:'woodwork-shop'}).parts;
 assert.ok(wood.some(q=>q.m.color===0x9c8465 && q.y>.37),'joinery measuring square');
 assert.ok(!wood.some(q=>q.m.color===0xd8c6a7),'workshop not furnished as a bedroom');
 const kitchen=draw('kitchen',1.48,.67,plans['cedar-home']).parts;
 assert.ok(kitchen.some(q=>q.m.color===0xc4a47c && q.y>.42 && q.shape==='oval'),'wooden ladle');
 const meal=draw('meal',.81,.52,plans['plaster-home']).parts;
 assert.ok(meal.some(q=>q.m.color===0x657c7b && q.y>.37),'tea vessel for the weaver’s meal');
});

test('household accessories have exact contact heights rather than floating above surfaces',()=>{
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} !== ${b}`);
 const foot=p=>p.y-p.h/(p.shape==='oval'?1:2);
 const farm=draw('chest',.63,.44,plans['cedar-home']).parts;
 near(foot(farm.find(q=>q.m.color===0xd8c6a7)),.37);
 near(foot(farm.find(q=>q.m.color===0x7d5944)),.37);
 const guest=draw('table',.70,.43,plans.inn).parts;
 near(foot(guest.find(q=>q.m.color===0xd8c6a7)),.44);
 const fish=draw('plainChest',.74,.42,plans.home).parts;
 for(const spool of fish.filter(q=>q.m.color===0xc1a37c)){
  const base=fish.find(q=>q.shape==='round'&&q.x===spool.x&&q.z===spool.z&&Math.abs(foot(q)-.37)<1e-6);
  assert.ok(base);
  near(base.y+base.h/2,foot(spool));
 }
 const kitchen=draw('kitchen',1.48,.67,plans['cedar-home']).parts;
 near(foot(kitchen.find(q=>q.m.color===0xc4a47c)),.42);
 const meal=draw('meal',.81,.52,plans['plaster-home']).parts;
 near(foot(meal.find(q=>q.m.color===0x657c7b)),.37);
});
