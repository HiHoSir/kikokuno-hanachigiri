import {test} from 'node:test';
import assert from 'node:assert/strict';
import {map,WATER,DECK,X,Z,CAM,floor,canStand,player,route,step,line,routes,bell} from '../prototypes/current/dist/hozuki-study/model.mjs';
import {mesh} from '../prototypes/current/dist/hozuki-study/art.mjs';
import {makeSoftware,project,W,H} from '../prototypes/current/dist/corner/render.mjs';
import {cell} from '../prototypes/current/dist/webgl/hizuki.mjs';
test('active scene coordinates and source collision: all destinations traverse both ways',()=>{
 assert.match(map.source,/^HiHoSir\/kikokuno-hanamusubi@/);
 assert.equal(map.sourcePath,'data/maps/hozuki-village/scene.json');
 assert.deepEqual(map.size,[24,22.4]);assert.deepEqual(map.spawn,[11.4,10.7]);
 assert.deepEqual(map.river,[8.8,1.28]);
 assert.deepEqual(map.walkway,[10.88,8.8,1.04,1.28]);
 assert.deepEqual(map.buildings.find(x=>x.type==='inn').approach,[19.3,21.6]);
 assert.deepEqual(map.fieldExit,[10.88,22.08,1.04]);assert.equal(map.buildings.length,10);
 assert.equal(map.beds.length,7);
 const arrivals=[...map.buildings.map(h=>h.approach),...routes.map(([,p])=>p)];
 for(const by of arrivals)for(const [a,b] of [[map.spawn,by],[by,map.spawn]]){
  const path=route(a,b);assert.ok(path.length,b+' route missing');
  const p=player(a);
  for(const [x,z] of path){
   assert.ok(line([p.u,p.v],[x,z]));
   step(p,x-p.u,z-p.v,false);
   assert.ok(Math.hypot(x-p.u,z-p.v)<.002,b+' stopped early');
  }
 }
 assert.ok(!canStand(8,9.44) && !canStand(11.98,9.44));
 assert.ok(canStand(11.4,9.44) && canStand(...map.exitPoint));
 assert.equal(floor(11.4,9.44),DECK);
 assert.equal(floor(...bell.approach),.22);
});
test('camera uses the same depth for shore, bridge deck, door and elevated bell court',()=>{
 const v=mesh();assert.equal(v.length%18,0);assert.ok(v.length>200000&&v.every(Number.isFinite));
 const q=(x,y,z)=>project(CAM,X(x),y,Z(z)),a=q(4,0,7),b=q(5,0,7),c=q(4,0,8);
 const dx=b[0]-a[0],dy=b[1]-a[1],u=q(2,1,3),w=q(3,1,3);
 assert.ok(Math.abs(w[0]-u[0]-dx)<1e-8&&Math.abs(w[1]-u[1]-dy)<1e-8);assert.ok(q(4,1,7)[1]<a[1]&&c[1]>a[1]);
 for(const h of map.buildings){
  const [x,z]=h.approach,[px,py]=q(x,floor(x,z),z);
  assert.ok(px>4&&px<W-4&&py>4&&py<H-4);
 }
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
 const raster=makeSoftware(ctx,null,1,true);raster.raster(v,CAM,[],null,p=>p);
 assert.ok(raster.visible(CAM,X(11.4),DECK+.018,Z(9.44),.035),'deck covered');
 assert.ok(!raster.visible(CAM,X(11.4),WATER,Z(9.44),.02),'bridge should hide water directly below deck');
 assert.ok(!raster.visible(CAM,X(18.1),.04,Z(19.1),.04),'inn hides interior ground');
 assert.equal(cell.ay,132);
});
test('readable roads: shortened rear roofs and low fence expose the three south routes',()=>{
 const r=makeSoftware({},null,1.36,true);r.raster(mesh(),CAM,[],null,p=>p);
 const missed=[];
 for(const [i,road] of map.roads.entries()){
  let hidden=0,points=0;
  for(let j=1;j<road.points.length;j++){
   const [x,z]=road.points[j-1],[a,b]=road.points[j],n=Math.ceil(Math.hypot(a-x,b-z)/.17);
   for(let k=0;k<=n;k++){
    const u=x+(a-x)*k/n,v=z+(b-z)*k/n;if(!canStand(u,v))continue;points++;
    if(!r.visible(CAM,X(u),floor(u,v)+.025,Z(v),.085))hidden++;
   }
  }
  missed.push(hidden);
  if([0,6,7,8,12,13].includes(i))assert.equal(hidden,0,'route '+i);
  assert.ok(points>0,'road not walkable '+i);
 }
 assert.ok(missed.reduce((a,b)=>a+b,0)<=9,missed.join(','));
 assert.ok(!canStand(12.37,10.85),'bench is a solid object');
 assert.ok(canStand(11.40,10.85),'bench does not block the high street');
});

test('playable Hizuki uses exact C2 inn frames on spawn, all walks, and all turns',async()=>{
 const {loadPlayerArt,playerAssets}=await import('../prototypes/current/dist/hozuki-study/player-art.mjs');
 const {readFileSync}=await import('node:fs');
 const {createHash}=await import('node:crypto');
 const hashes=Object.fromEntries(Object.entries(playerAssets).map(([motion,path])=>[motion,createHash('sha256').update(readFileSync(path)).digest('hex')]));
 assert.deepEqual(hashes,{
  stand:'85268a20d8241f4655ea75a05b9b55702e6450c0e66862a7685f32329827c900',
  walk:'589808b9f90c8c4953e238611e19cd2f4ce2ef2cc4bb593c857361e3f9d36c55',
 });
 const pose=await loadPlayerArt(async path=>{
  const png=readFileSync(path),width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  return {width,height,pixels:new Uint8ClampedArray(width*height*4)};
 });
 const p=player();
 assert.equal(p.dir,0);
 const frame=pose(p);
 assert.equal(frame.y,4*cell.h,'show the front of the adopted lead on entry');
 assert.equal(frame.width,cell.w);
 const directions=new Set();
 for(let dir=0;dir<8;dir++){
  const g=pose({...p,dir,dist:.42,moving:true});directions.add(g.y);
  assert.equal(g.ay,132);assert.equal(g.width,cell.w*(cell.columns-1));
  assert.notEqual(g.pixels,frame.pixels);
 }
 assert.equal(directions.size,8);
});

test('cast frame keeps its own actor pixels when the painter draws different actors into one frame',async()=>{
 const {placeActorPatch}=await import('../prototypes/current/dist/hozuki-study/actor-layer.mjs');
 const rgba=(...colors)=>new Uint8ClampedArray(colors.flat());
 const frame={width:3,height:2,data:new Uint8ClampedArray(24)};
 const fill=[60,123,220,255],plum=[160,70,114,255],cream=[252,237,199,255],clear=[0,0,0,0];
 placeActorPatch(frame,{x:0,y:0,patch:{width:2,height:1,data:rgba(fill,fill)}});
 placeActorPatch(frame,{x:1,y:0,patch:{width:2,height:1,data:rgba(clear,plum)}});
 placeActorPatch(frame,{x:-1,y:1,patch:{width:2,height:1,data:rgba(plum,cream)}});
 assert.deepEqual(frame.data,rgba(fill,fill,plum,cream,clear,clear));
 // Patches are detached from the finished frame; later reuse cannot repaint earlier actors.
 const data=rgba(fill);placeActorPatch(frame,{x:0,y:1,patch:{width:1,height:1,data}});
 data.set(plum);
 assert.deepEqual(frame.data,rgba(fill,fill,plum,fill,clear,clear));
});
