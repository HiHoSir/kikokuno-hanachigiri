import test from 'node:test';
import assert from 'node:assert/strict';
import {overlandWalkable,geography,OVERLAND_START,VILLAGE_GATE,OVERLAND_ROAD,walkOverland,EAST_ROAD,lookOverland,overlandFloor,overlandGrid,WORLD_EAST_LIMIT} from '../../game/overland.mjs';
import {FAR_WORLD,FAR_WORLD_START} from '../../game/lake-voyage.mjs';
import {loadSuspend,writeSuspend,SUSPEND_KEY,loadRecord,RECORD_KEY} from '../../game/suspend.mjs';

// Over-approximate player movement: even point-sized, diagonal traversal
// through any open field cell must not connect the two bank networks.
function reachable(start,step=.35){
 const width=Math.ceil((WORLD_EAST_LIMIT+25)/step)+1,height=Math.ceil(50/step)+1;
 const index=(x,z)=>Math.round((x+25)/step)+width*Math.round((z+29)/step);
 const target=new Set(),seen=new Set(),queue=[index(start.x,start.z)];
 for(let n=0;n<queue.length;n++){
  const id=queue[n];if(seen.has(id))continue;seen.add(id);
  const i=id%width,j=Math.floor(id/width),x=-25+i*step,z=-29+j*step;
  if(i<0||i>=width||j<0||j>=height||!overlandWalkable(x,z,0))continue;
  target.add(id);
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if((dx||dz)&&i+dx>=0&&i+dx<width&&j+dz>=0&&j+dz<height)queue.push(id+dx+dz*width);
 }
 return p=>target.has(index(p.x,p.z));
}
test('the boat is the only connection between the two connected land networks',()=>{
 const west=reachable(OVERLAND_START),east=reachable(FAR_WORLD_START);
 assert(west(VILLAGE_GATE),'the original village remains attainable');
 assert(!west(FAR_WORLD_START),'the far bank must not be reachable by land');
 assert(!west(FAR_WORLD),'the far pier must not be reachable by land');
 assert(east(FAR_WORLD),'the boat landing can be revisited');
 for(const [x,z] of EAST_ROAD)assert(east({x,z}),'the next eastern route is walkable from the landing');
 assert(!east(VILLAGE_GATE),'no land shortcut back to village');
 assert(!east(OVERLAND_START),'no land shortcut to the mountain pass');
});
test('existing west paths remain walkable and far-bank ridge has real terrain height',()=>{
 for(const [x,z] of OVERLAND_ROAD.slice(0,-1))assert(overlandWalkable(x,z));
 assert(!overlandWalkable(...OVERLAND_ROAD.at(-1)),'the field route ends at the actual village entrance, not inside its miniature footprint');
 assert(overlandWalkable(FAR_WORLD.x,FAR_WORLD.z));
 assert(overlandWalkable(FAR_WORLD_START.x,FAR_WORLD_START.z));
 for(const z of [-28,-5,0,8,17]){
  const ridge=Array.from({length:81},(_,i)=>{const x=2+i*.25;return {x,...geography(x,z)};}).sort((a,b)=>(b.ridge??0)-(a.ridge??0))[0];
  assert(ridge.ridge>3.8,`missing mountain divide at z=${z}`);
  assert(!overlandWalkable(ridge.x,z),'ridge collision agrees with the raised ground');
 }
});
test('pre-update saves from now-isolated terrain cannot strand or bypass the boat',()=>{
 const initial={version:1,zone:'world',x:FAR_WORLD_START.x,z:FAR_WORLD_START.z,face:[0,1],gateStory:'helped',thanked:true,teaState:'examined',stoneSeen:true,heart:21,money:33};
 const disk={getItem:k=>JSON.stringify(initial)};
 for(const restored of [loadSuspend(disk),loadRecord(disk)]){
  assert(restored,'save remains usable');
  assert.notEqual(restored.x,initial.x);
  assert.equal(restored.heart,21);assert.equal(restored.money,33);
  assert(reachable(OVERLAND_START)(restored),'recovery remains on the original side');
 }
 assert(!writeSuspend({setItem(){}},initial),'new saves cannot enter the east without crossing');
 const crossed={...initial,lakeCrossed:true,mizuchiResolved:true,mizuchiSeen:true,handled:['mizuchi-boss']};
 assert.deepEqual([loadSuspend({getItem:()=>JSON.stringify(crossed)}).x,loadSuspend({getItem:()=>JSON.stringify(crossed)}).z],[initial.x,initial.z]);
});

test('the village and isolated eastern road remain connected within their own side in the actual scenes',async()=>{
 const T=await import('../../game/assets/three.mjs');
 const {buildOverland}=await import('../../game/overland-scene.mjs');
 for(const soft of [true,false]){
  const scene=new T.Scene();Object.assign(scene.userData,{sawaneRegional:true,natureCraft:true});
  const stage=buildOverland(scene,soft,true,false);
  const p={...FAR_WORLD_START};
  for(const [x,z] of EAST_ROAD){
   const dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
   assert(walkOverland(p,dx/len,dz/len,len,stage.obstacles)>len-.04);
  }
 }
});
test('the raised ridge does not block the fixed field camera in portrait or landscape',()=>{
 for(const soft of [true,false])for(const aspect of [.46,2.16]){
  const grid=overlandGrid(soft),height=(x,z)=>overlandFloor(x,z,grid);
  for(let z=-28;z<21;z+=1)for(let x=-24;x<31;x+=1){
   if(!overlandWalkable(x,z))continue;
   const y=height(x,z),pose=lookOverland({x,z},y,aspect);
   for(let n=1;n<=16;n++){
    const t=n/16,xx=x+(pose.eye[0]-x)*t,zz=z+(pose.eye[2]-z)*t;
    const line=y+.95+(pose.eye[1]-y-.95)*t;
    assert(line>=height(xx,zz)+.27,`terrain blocks view at ${x},${z}`);
   }
  }
 }
});
test('the village-scale lake has no walkable path between its piers after restoration',async()=>{
 const {walkable,PIER_LOOK}=await import('../../game/lakeside.mjs');
 const {FAR_LOOK}=await import('../../game/lake-voyage.mjs');
 const step=.35,k=(x,z)=>`${Math.round(x/step)},${Math.round(z/step)}`;
 const seed=[Math.round(PIER_LOOK.x/step),Math.round(PIER_LOOK.z/step)];
 assert(walkable(seed[0]*step,seed[1]*step,0,true));
 const visited=new Set(),queue=[seed];
 for(let i=0;i<queue.length;i++){
  const [x,z]=queue[i],key=`${x},${z}`;
  if(visited.has(key))continue;visited.add(key);
  if(!walkable(x*step,z*step,0,true))continue;
  assert.notEqual(key,k(FAR_LOOK.x,FAR_LOOK.z));
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(dx||dz)queue.push([x+dx,z+dz]);
 }
});
