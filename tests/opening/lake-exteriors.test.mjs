import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../game/assets/three.mjs';
import {buildLakeside} from '../../game/lakeside-scene.mjs';
import {lakeCarpentry} from '../../game/architecture.mjs';
import {LAKE_PLOTS} from '../../game/lakeside.mjs';

test('roof structure changes, not just accessories, for the optional four-exterior study',()=>{
 for(const id of ['tea','inn','home','mill']){
  const dim={x:0,y:0,z:0,w:3.3,d:2.4,h:1.92,id,detailed:true};
  const a={p:[],c:[]},b={p:[],c:[]};
  lakeCarpentry(a,dim);lakeCarpentry(b,{...dim,exterior:true});
  const roofTop=m=>{
   const maxY=Math.max(...m.p.filter((_,i)=>i%3===1));
   return m.p.filter((_,i)=>{const y=m.p[i-i%3+1];return y>maxY-.18});
  };
  assert.notDeepEqual(roofTop(a),roofTop(b),'new skyline '+id);
  assert.ok(b.p.length/9<4000,'architecture budget '+id);
 }
});
test('new shop fascias retain street-facing, mounted signs and clear door approaches',()=>{
 const scene=new T.Scene();
 Object.assign(scene.userData,{sawaneRegional:true,lakeCarpentry:true,lakeJoinery:true,lakeExteriors:true,lakeFrontEntry:true});
 const stage=buildLakeside(scene,false,true,false);
 const art=scene.getObjectByName('lakeside-carpentry'),signs=scene.getObjectByName('shop-signs');scene.updateMatrixWorld(true);
 for(const {kind,x,y,z,w,h} of signs.userData.shopSigns){
  const plot=LAKE_PLOTS.find(p=>p.id===kind);
  assert.ok(x<plot.door.x-.52,'not across entry '+kind);
  assert.ok(z>plot.door.front&&z+.055<plot.door.z);
  assert.ok(x+w/2<plot.door.x-.30,kind+' sign stays beside actual door corridor');
  assert.ok(w>.85&&h>.35);
  const ray=new T.Raycaster(new T.Vector3(x,y,z+.8),new T.Vector3(0,0,-1),0,.746);
  assert.equal(ray.intersectObject(art).length,0,'roof may not conceal sign '+kind);
  assert.equal(stage.obstacles.blocks(plot.door.x,plot.door.z+.4,plot.door.x,plot.door.z),false);
 }
});
