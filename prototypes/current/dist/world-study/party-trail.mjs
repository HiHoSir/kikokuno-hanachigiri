import {canTraverse as fieldCanTraverse,sx as fieldX,sz as fieldZ} from './model.mjs?v=fieldparity1';

// A follower consumes a point on the leader's accepted trail, not a direct
// vector toward the leader. This retains corners and authored bridge paths.
export function createPartyTrail({canTraverse=fieldCanTraverse,sx=fieldX,sz=fieldZ,gap=.245}={}){
 let path=[], actors=[];
 const length=(a,b)=>Math.hypot((b.x-a.x)*sx,(b.z-a.z)*sz);
 function reset(p){
  const turn=[0,-1,1,-2,2,-3,3,4],back=(p.dir+4)%8;
  let seed=null;
  for(const scale of [1,.8,.6,.4]){
   for(const offset of turn){
    const t=(back+offset)*Math.PI/4;
    const x=p.x+Math.sin(t)*2*gap*scale/sx,z=p.z+Math.cos(t)*2*gap*scale/sz;
    if(canTraverse(x,z,p.x,p.z)){seed={x,z,s:-2*gap*scale};break;}
   }
   if(seed)break;
  }
  path=seed?[seed,{x:p.x,z:p.z,s:0}]:[{x:p.x,z:p.z,s:0}];
  actors=[1,2].map(i=>({...sample(-gap*i),dist:0,dir:p.dir,moving:false}));
  return actors;
 }
 function sample(s){
  const first=path[0];
  if(s<=first.s)return {x:first.x,z:first.z,s:first.s};
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   if(s>b.s)continue;
   const u=(s-a.s)/(b.s-a.s);
   return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u,s};
  }
  return {...path.at(-1)};
 }
 function advance(points){
  for(const p of points){
   const a=path.at(-1),d=length(a,p);
   if(d>1e-6)path.push({x:p.x,z:p.z,s:a.s+d});
  }
  const end=path.at(-1).s;
  actors=actors.map((old,i)=>{
   let p=sample(end-gap*(i+1));
   const valid=q=>canTraverse(old.x,old.z,q.x,q.z);
   if(p.s>old.s+1e-6&&!valid(p)){
    // A single render tick may straddle a bend. Stop at its last safely
    // reachable waypoint instead of drawing a shortcut across the corner.
    const safe=path.findLast(q=>q.s>old.s+1e-6&&q.s<p.s&&valid(q));
    p=safe??old;
   }
   const progress=p.s-old.s;
   const dx=(p.x-old.x)*sx,dz=(p.z-old.z)*sz,changed=Math.hypot(dx,dz)>1e-6;
   const dir=changed?(Math.round(Math.atan2(dx,dz)/(Math.PI/4))+8)%8:old.dir;
   return {...p,dir,moving:changed,dist:old.dist+Math.max(0,progress)};
  });
  while(path.length>2&&path[1].s<=actors.at(-1).s)path.shift();
  return actors;
 }
 return {reset,advance};
}
