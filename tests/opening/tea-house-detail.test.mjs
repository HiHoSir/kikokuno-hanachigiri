import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {makePlans} from '../../prototypes/current/dist/lake-interior-3d/plans.mjs';
import {renderInteriorProp} from '../../game/interior-props.mjs';
import * as tea from '../../prototypes/current/dist/tea-study/layout.mjs';
const homes=JSON.parse(fs.readFileSync(new URL('../../prototypes/current/dist/home-study/plans.json',import.meta.url)));
const plans=makePlans(homes.fish,homes), plan=plans.tea;
function render(type,W,D,scope={}) {
 const parts=[];
 const record=shape=>(x,y,z,w,h,d,m,a=0)=>parts.push({shape,x,y,z,w,h,d,m,a});
 const lathe=(x,y,z,w,h,d,profile,m)=>parts.push({shape:'lathe',x,y,z,w,h,d,profile,m});
 const curve=(x,y,z,points,radii,m)=>parts.push({shape:'curve',x,y,z,points,radii,m});
 const handled=renderInteriorProp({type,X:0,Y:0,Z:0,W,D,plan,box:record('box'),round:record('round'),oval:record('oval'),smallOval:record('oval'),lathe,curve,surface:(kind,color)=>({kind,color}),...scope});
 return {parts,handled};
}
function draw(kind,scope={}){const [,x,z,w,d]=plan.props.find(p=>p[0]===kind);return render(kind,w*plan.scale,d*plan.scale,scope);}
test('the real tea-house cups and dishes have hollow turned profiles and tea kettle handle/spout geometry',()=>{
 const {parts}=draw('tea-table');
 const hollows=parts.filter(p=>p.shape==='lathe'&&p.profile.some(([r,y],i)=>i>1&&y<p.profile[i-1][1]));
 assert.ok(hollows.length>=3,'separate actual hollow cups and serving dish');
 assert.ok(parts.filter(p=>p.shape==='curve').length>=2,'tea kettle has separate curved handle and spout');
});
test('food counter and grill visibly contain actual skewers and true raised grill parts',()=>{
 const counter=draw('counter').parts,grill=draw('grill').parts;
 assert.ok(counter.filter(p=>p.shape==='box'&&p.w<.02&&p.d>.15).length>=3,'visible bamboo skewers on trays');
 assert.ok(grill.filter(p=>p.shape==='box'&&p.w<.03&&p.d>.3&&p.m.kind==='metal').length>=5,'grill bars over charcoal');
});
test('same tea template used for tool shops must not acquire tea ceramics or grilled food',()=>{
 const q=draw('tea-table',{zone:'bridge-village',instanceId:'bridge-tool-shop'}).parts;
 assert.ok(q.length>0);assert.ok(q.every(p=>p.shape!=='lathe'&&p.shape!=='curve'),'tool-shop stock stays on the stock table');
 const p=draw('grill',{zone:'earth',instanceId:'earth-tool-shop'}).parts;
 assert.ok(p.every(p=>p.shape!=='lathe'&&p.shape!=='curve'));
});
test('tea fixture parts preserve the approved collision envelopes',()=>{
 for(const [type,,,w,d] of plan.props){
  const W=w*plan.scale,D=d*plan.scale;
  const {parts}=render(type,W,D);
  for(const p of parts){
   if(p.shape==='curve'){
    for(let i=0;i<p.points.length;i++){
     const [x,,z]=p.points[i], r=p.radii[i];
     assert.ok(Math.abs(p.x+x)+r<=W/2+.001,type+' curve x');
     assert.ok(Math.abs(p.z+z)+r<=D/2+.001,type+' curve z');
    }
   }else{
    let x,z;if(p.shape==='box'){x=(Math.abs(Math.cos(p.a))*p.w+Math.abs(Math.sin(p.a))*p.d)/2;z=(Math.abs(Math.sin(p.a))*p.w+Math.abs(Math.cos(p.a))*p.d)/2;}
    else{x=p.w;z=p.d;}
    assert.ok(Math.abs(p.x)+x<=W/2+.001,type+' x '+JSON.stringify(p));assert.ok(Math.abs(p.z)+z<=D/2+.001,type+' z '+JSON.stringify(p));
   }
  }
 }
 assert.equal(tea.path(119,289,126,139).length>0,true);
 assert.equal(tea.path(119,289,299,149).length>0,true);
});

test('window frames fit inside human-height room walls, with real header clearance',async()=>{
 const {interiorWallMetrics}=await import('../../game/interior-structure.mjs');
 for(const p of Object.values(plans))for(const win of p.windows??[]){
  const h=interiorWallMetrics(p,'window-wall').height;
  assert.ok((win.y+win.h)*p.scale+.078<=h+.001,p.id+' window top above wall');
 }
});
