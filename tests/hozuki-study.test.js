import {test} from 'node:test';
import assert from 'node:assert/strict';
import {map,WATER,DECK,X,Z,CAM,center,floor,canStand,player,route,step} from '../prototypes/current/dist/hozuki-study/model.mjs';
import {mesh} from '../prototypes/current/dist/hozuki-study/art.mjs';
import {makeSoftware,project,W,H} from '../prototypes/current/dist/corner/render.mjs';
import {cell} from '../prototypes/current/dist/webgl/hizuki.mjs';
const arrivals=[...map.buildings.map(h=>h.approach),map.bridge,[5,13],...map.exits];
test('the original Hozuki routes are connected and physically traversable both ways',()=>{
 assert.deepEqual(map.size,[21,18]);assert.deepEqual(map.spawn,[10,16]);assert.deepEqual(map.exits,[[9,17],[10,17],[11,17]]);
 assert.equal(map.water.length,54);assert.equal(map.buildings.length,7);
 assert.deepEqual(map.buildings.at(-1).door,[10,2]);assert.deepEqual(map.bridge,[7,13]);
 const p=player();
 for(const by of arrivals)for(const dest of [by,map.spawn]){
  const path=route([p.u,p.v],dest);assert.ok(path.length,dest+' route missing');
  for(const [x,z] of path){
   for(let i=0;i<30&&Math.hypot(x-p.u,z-p.v)>.004;i++){
    const dx=x-p.u,dz=z-p.v, n=Math.min(1,.085/Math.hypot(dx,dz));assert.ok(step(p,dx*n,dz*n,false));
   }
   assert.ok(Math.hypot(x-p.u,z-p.v)<.005);
  }
 }
 assert.ok(!canStand(5.5,5.5) && !canStand(7.5,13.15));
 assert.ok(canStand(7.5,13.5) && canStand(10.5,5.5));
 assert.equal(floor(7.5,13.5),DECK);
 assert.equal(floor(10.5,2.5),.32);
 assert.ok(floor(10.5,3.3)>floor(10.5,3.55)&&floor(10.5,3.55)>0);
});
test('camera axes, doors, raised bell court, and bridge use matching depths',()=>{
 const v=mesh();assert.equal(v.length%18,0);assert.ok(v.length>200000&&v.every(Number.isFinite));
 const q=(x,y,z)=>project(CAM,X(x),y,Z(z)),a=q(4,0,7),b=q(5,0,7),c=q(4,0,8);
 const dx=b[0]-a[0],dy=b[1]-a[1],u=q(2,1,3),w=q(3,1,3);
 assert.ok(Math.abs(w[0]-u[0]-dx)<1e-8&&Math.abs(w[1]-u[1]-dy)<1e-8);
 assert.ok(q(4,1,7)[1]<a[1]&&c[1]>a[1]);
 for(const h of map.buildings){
  const [x,z]=center(h.approach),[px,py]=q(x,floor(x,z),z);
  assert.ok(px>4&&px<W-4&&py>4&&py<H-4);
 }
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
 const raster=makeSoftware(ctx,null,1,true);
 raster.raster(v,CAM,[],null,p=>p);
 assert.ok(raster.visible(CAM,X(10.5),.025,Z(5.5),.035),'causeway covered');
 assert.ok(!raster.visible(CAM,X(7.5),WATER,Z(13.5),.02),'bridge should hide water directly below deck');
 assert.ok(!raster.visible(CAM,X(3.5),.04,Z(2.6),.04),'inn should hide ground behind its front plane');
 assert.equal(cell.ay,132);
});
