import assert from 'node:assert/strict';
import {test} from 'node:test';
import {route,spawn,sites,terrain,canWalk,step,interact} from '../../game/world.mjs';
test('trail connects transfer, three terraces, sluice junction and house both ways',()=>{
 for(const pts of [route,route.slice().reverse()]){
   const p={x:pts[0][0],z:pts[0][1]};
   for(const [x,z] of pts.slice(1)){
    for(let n=0; Math.hypot(x-p.x,z-p.z)>.035 && n<1000; n++){
     const d=Math.hypot(x-p.x,z-p.z);
     step(p,(x-p.x)/d,(z-p.z)/d,Math.min(.035,d));
    }
    assert.ok(Math.hypot(x-p.x,z-p.z)<.039,JSON.stringify({p,x,z}));
   }
 }
});
test('spawn near mirror, house footprint and water blocked',()=>{
 assert.equal(interact(spawn)?.id,'mirror');
 assert.equal(interact({x:8,z:-7.9})?.id,'house');
 assert.equal(interact({x:9.3,z:-3})?.id,'sluice');
 for(const p of [[8,-11],[13,0],[-9,4],[-12,10],[-31,7]])assert.equal(canWalk(...p),false,p.join(','));
});
test('paddies step down and divide clear ground from flowing stream',()=>{
 const h=[-5,0,4,10].map(z=>terrain(-10,z).y);
 assert.ok(h[0]>h[1]&&h[1]>h[2]&&h[2]>h[3],h);
 assert.equal(terrain(13,0).type,'stream');
 assert.equal(terrain(-10,4).type,'paddy');
 assert.equal(terrain(...route[3]).type,'path');
});
test('large movement cannot overshoot onto stream',()=>{
 const p={x:9.3,z:-3};step(p,1,0,2);assert.ok(canWalk(p.x,p.z));assert.ok(p.x<11.4);
});
