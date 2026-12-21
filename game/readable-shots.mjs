import * as T from './assets/three.mjs';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const angle=[0,18,-18,32,-32,48,-48,66,-66,88,-88,115,-115,145,-145,180].map(a=>a*Math.PI/180);
function crownVolumes(planting){
 const volumes=[];
 for(const p of planting){
  const h=p.sy??p.height??0;
  if(h<1.12)continue;
  const willow=p.kind?.startsWith('willow'),cedar=p.kind?.startsWith('cedar');
  // Ellipsoids describe painted or modelled crowns without mistaking a card's
  // transparent texels for solid branches. The smaller second volume is stem.
  const w=p.sx??h,z=p.sz??h;
  const [leanX,leanZ]=p.lean??[0,0];
  volumes.push({
   x:p.x+leanX*h*.20,y:p.y+h*.60,z:p.z+leanZ*h*.20,
   rx:Math.max(.32,w*(willow?.49:cedar?.46:.47)),ry:h*(willow?.59:.56),rz:Math.max(.35,z*(willow?.49:cedar?.46:.47))
  });
  volumes.push({x:p.x,y:p.y+h*.29,z:p.z,rx:Math.max(.12,w*.071),ry:h*.31,rz:Math.max(.12,z*.071)});
 }
 return volumes;
}
function blocksCrown(from,to,e){
 const px=(from[0]-e.x)/e.rx,py=(from[1]-e.y)/e.ry,pz=(from[2]-e.z)/e.rz;
 const dx=(to[0]-from[0])/e.rx,dy=(to[1]-from[1])/e.ry,dz=(to[2]-from[2])/e.rz;
 const t=clamp(-(px*dx+py*dy+pz*dz)/Math.max(1e-6,dx*dx+dy*dy+dz*dz),0,.974);
 return (px+dx*t)**2+(py+dy*t)**2+(pz+dz*t)**2<1;
}
export function waterwheelSubjects(p){
 // Wheel hub, upper rim, shoreward paddles, and the moving surface beneath.
 return [[p.x,p.y+.04,p.z],[p.x,p.y+.84,p.z],[p.x-.88,p.y+.21,p.z],[p.x+.88,p.y+.21,p.z],[p.x+.58,p.y-.47,p.z],[p.x+.58,p.y+.63,p.z],[p.x-.43,p.y-.66,p.z+.15]];
}
export function createShotReadability(planting=[],opaque=[],height=()=>-80){
 const volumes=crownVolumes(planting),probe=new T.Raycaster(),start=new T.Vector3(),delta=new T.Vector3();
 const cam=new T.PerspectiveCamera(53,1,.09,200),temp=new T.Vector3();
 function visible(from,to){
  if(volumes.some(v=>blocksCrown(from,to,v)))return false;
  start.fromArray(from);delta.fromArray(to).sub(start);
  const distance=delta.length();
  if(distance<.24)return false;
  for(let d=.22;d<distance-.28;d+=Math.max(.34,distance*.087)){
   const t=d/distance,x=from[0]+delta.x*t,z=from[2]+delta.z*t;
   if(from[1]+delta.y*t<height(x,z)+.04)return false;
  }
  if(!opaque.length)return true;
  probe.set(start,delta.multiplyScalar(1/distance));probe.near=.075;probe.far=distance-.19;
  return probe.intersectObjects(opaque,false).length===0;
 }
 function screenPoints(pose,points,aspect){
  cam.aspect=aspect;cam.fov=pose.fov??53;cam.updateProjectionMatrix();
  cam.position.fromArray(pose.eye);cam.lookAt(...pose.focus);cam.updateMatrixWorld(true);
  return points.map(p=>temp.fromArray(p).project(cam).toArray());
 }
 function choose(prefer,points,aspect){
  if(!points?.length)return prefer;
  const fov=prefer.fov??53,targets=points.filter(p=>p.every(Number.isFinite));if(!targets.length)return prefer;
  const primary=targets[0], focus=[primary[0]-.10,primary[1]-(aspect<.70?.48:.43),primary[2]];
  const sepX=prefer.eye[0]-primary[0],sepZ=prefer.eye[2]-primary[2],radius=Math.max(2.2,Math.hypot(sepX,sepZ));
  const theta=Math.atan2(sepZ,sepX);
  function score(pose,limit=Infinity){
   let penalty=0;
   if(pose.facingAxis){
    const x=pose.eye[0]-primary[0],z=pose.eye[2]-primary[2],len=Math.hypot(x,z)||1;
    const [nx,nz]=pose.facingAxis;
    penalty+=9*Math.max(0,.77-Math.abs(x*nx+z*nz)/len);
   }
   if(penalty>=limit)return penalty;
   const image=screenPoints(pose,targets,aspect);
   for(const [i,[x,y,z]] of image.entries()){
    const weight=i===0?1.7:1;
    if(z<-1||z>1||!Number.isFinite(x+y))penalty+=8*weight;
    else penalty+=weight*(4*Math.max(0,Math.abs(x)-.86)+4*Math.max(0,-.22-y)+4*Math.max(0,y-.89));
   }
   if(penalty>=limit)return penalty;
   for(const [i,point] of targets.entries()){
    if(!visible(pose.eye,point))penalty+=i===0?13.6:8;
    if(penalty>=limit)break;
   }
   return penalty;
  }
  const base={...prefer,fov},baseScore=score(base);
  if(baseScore<.007)return base;
  let best=base,bestScore=baseScore+1.0;
  // Try the nearest safe direction first. Even for an unplanned obstacle the
  // shot can move sideways, rise, tighten or widen, without touching the map.
  for(const turn of angle)for(const lift of [0,.62,1.19,1.78,-.28])for(const dist of [1,1.17,.83,.70]){
   const x=primary[0]+Math.cos(theta+turn)*radius*dist,z=primary[2]+Math.sin(theta+turn)*radius*dist;
   const y=Math.max(height(x,z)+.66,prefer.eye[1]+lift);
   const pose={...prefer,eye:[x,y,z],focus,fov};
   const moved=.119*Math.abs(turn)+.094*Math.abs(lift)+.06*Math.abs(dist-1);
   if(moved>=bestScore)continue;
   const cost=score(pose,bestScore-moved)+moved;
   if(cost<bestScore){bestScore=cost;best=pose;}
   if(cost<.012)return best;
  }
  return best;
 }
 return {choose,visible,screenPoints};
}
export function sceneShotReadability(scene,height){
 const planting=[],opaque=[];
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(o.userData.natureCanopies)planting.push(...o.userData.natureCanopies);
  if(o.isMesh&&(o.userData.architecture||/(?:-structures|-carpentry|^bridge|outcrop|shore-rocks|^willow-)/.test(o.name))&&!o.isInstancedMesh)opaque.push(o);
 });
 return createShotReadability(planting,opaque,height);
}
export function createSceneCloseups(){
 const cache=new WeakMap();
 return (key,scene,height,prefer,points,aspect)=>{
  let c=cache.get(scene);
  if(!c){c={resolver:sceneShotReadability(scene,height),poses:new Map()};cache.set(scene,c);}
  const name=key+':'+Math.round(aspect*200)+':'+Math.round(prefer.fov??53);
  if(!c.poses.has(name)){
   if(c.poses.size>=20)c.poses.delete(c.poses.keys().next().value);
   c.poses.set(name,c.resolver.choose(prefer,points,aspect));
  }
  return c.poses.get(name);
 };
}
