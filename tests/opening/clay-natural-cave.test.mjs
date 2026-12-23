import test from 'node:test';
import assert from 'node:assert/strict';
import {earthTerrain,earthWalkable,CLAY_START,GUARDIAN_LOOK,CLAY_CACHES,CLAY_SITE,CLAY_TRACE} from '../../game/earth-journey.mjs';
const walk=(x,z)=>earthWalkable('clay',x,z);
test('the three approved routes have continuous real floors and solid divisions',async()=>{
 const {CLAY_ROUTES,CLAY_LINKS}=await import('../../game/clay-layout.mjs');
 assert.equal(CLAY_ROUTES.length,3);assert(CLAY_LINKS.length>=3);
 for(const route of [...CLAY_ROUTES,...CLAY_LINKS]){
  for(let i=1;i<route.points.length;i++){
   const [x,z]=route.points[i-1],[u,v]=route.points[i];
   for(let j=0;j<=10;j++){const k=j/10;assert(walk(x+(u-x)*k,z+(v-z)*k),`route ${route.id} ${i}:${j}`);}
  }
 }
 for(const [x,z] of [[-5,10],[5,7],[-4.5,-3],[4.5,-10]])assert(earthTerrain('clay',x,z).wall>3,`divider ${x},${z}`);
 assert(GUARDIAN_LOOK.z< -13);
});
test('spring has a real lowered basin, walkable bank, and blocked deep water',async()=>{
 const {CLAY_SPRING}=await import('../../game/clay-layout.mjs');
 assert(earthTerrain('clay',CLAY_SPRING.x,CLAY_SPRING.z).y<earthTerrain('clay',10,7).y-.45);
 assert(!walk(CLAY_SPRING.x,CLAY_SPRING.z));assert(walk(10,7));
});
test('each of the three paths independently reaches the boss through actual scenery, with reachable items',async()=>{
 const T=await import('../../game/assets/three.mjs'),{buildEarthScene}=await import('../../game/earth-scene.mjs');
 const {CLAY_ROUTES,CLAY_APPROACH,CLAY_SPRING}=await import('../../game/clay-layout.mjs');
 for(const soft of [true,false]){
 const scene=new T.Scene(),stage=buildEarthScene(scene,'clay',soft);
 const step=.38, q=[[Math.round(CLAY_START.x/step),Math.round(CLAY_START.z/step)]],seen=new Set(),cells=[];
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i],key=x+','+z;if(seen.has(key))continue;seen.add(key);
  const X=x*step,Z=z*step;if(!walk(X,Z)||stage.obstacles.blocks(X,Z,X,Z,.18))continue;
  cells.push({x:X,z:Z});for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])q.push([x+dx,z+dz]);
 }
 const near=(x,z,r=.7)=>cells.some(p=>Math.hypot(p.x-x,p.z-z)<r);
 for(const route of CLAY_ROUTES){
  for(const [x,z] of route.points)assert(near(x,z,1.3),route.id+' '+x+','+z);
  const corridors=[CLAY_APPROACH,route], dist=(x,z,r)=>Math.min(...r.points.slice(1).map(([u,v],i)=>{const [a,b]=r.points[i],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a-t*dx,z-b-t*dz);}));
  const queue=[[Math.round(CLAY_START.x/step),Math.round(CLAY_START.z/step)]],seenLocal=new Set();let reached=false;
  for(let i=0;i<queue.length;i++){const [x,z]=queue[i],k=x+','+z;if(seenLocal.has(k))continue;seenLocal.add(k);const X=x*step,Z=z*step;
   if(!corridors.some(r=>dist(X,Z,r)<r.width+.30)||!walk(X,Z)||stage.obstacles.blocks(X,Z,X,Z,.18))continue;
   // The individual path must reach the chamber itself; no detour through another route.
   if(Z< -18&&Math.abs(X)<4.5){reached=true;break;}
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+dx,z+dz]);
  }
  assert(reached,'independent route '+route.id);
 }
 for(const p of [...CLAY_CACHES,CLAY_SITE,CLAY_TRACE,GUARDIAN_LOOK])assert(near(p.x,p.z,p.r),JSON.stringify(p));
 assert(near(10,7,1.0)&&!near(CLAY_SPRING.x,CLAY_SPRING.z,.8));
 for(const name of ['cave-spring-water','cave-calcite-formations','cave-torch-flames','cave-connected-rock-vault','clay-continuous-bedrock','cave-natural-sacred-arch'])assert(scene.getObjectByName(name),name);
 const f=scene.getObjectByName('cave-torch-flames').children[0],before=f.scale.y;
 stage.update(1.3,false,null,{x:0,z:22.95});assert.notEqual(f.scale.y,before);
 let lights=0;scene.traverse(o=>{if(o.isPointLight)lights++;});assert(lights>0&&lights<=3);
 }
});
