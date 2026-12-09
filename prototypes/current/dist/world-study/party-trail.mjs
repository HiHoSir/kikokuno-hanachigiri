import {canTraverse as fieldCanTraverse,sx as fieldX,sz as fieldZ,WALK_RATE} from './model.mjs?v=cape-highland1';

const ids=['shirotae','ainagi'],EPS=1e-6;
const facing=(dx,dz)=>(Math.round(Math.atan2(dx,dz)/(Math.PI/4))+8)%8;

// Ordinary walking replays the accepted trail through bends and bridges.
// A backtrack gets a walking route around the leader instead of a fade or a teleport.
export function createPartyTrail({canTraverse=fieldCanTraverse,sx=fieldX,sz=fieldZ,gap=.245}={}){
 let path=[],actors=[],head=null,regroup=null,heading=null;
 const length=(a,b)=>Math.hypot((b.x-a.x)*sx,(b.z-a.z)*sz);
 const legal=(a,b)=>canTraverse(a.x,a.z,b.x,b.z);
 const offset=(p,x,z)=>({x:p.x+x/sx,z:p.z+z/sz});
 function baseTrail(p,backtracking=false){
  const back=((p.dir??0)+4)%8;
  const dirs=backtracking?[0,-1,1]:[0,-1,1,-2,2,-3,3,4];
  for(const angle of dirs){
   const t=(back+angle)*Math.PI/4;
   for(const k of [1,.8,.6,.4,.2]){
    const q=offset(p,Math.sin(t)*2*gap*k,Math.cos(t)*2*gap*k);
    if(legal(q,p))return {path:[{...q,s:-2*gap*k},{x:p.x,z:p.z,s:0}],spacing:gap*k};
   }
  }
  return {path:[{x:p.x,z:p.z,s:0}],spacing:0};
 }
 function reset(p){
  head={...p};heading=null;regroup=null;
  const start=baseTrail(p);path=start.path;
  actors=ids.map((id,i)=>({...sample(-start.spacing*(i+1)),id,dist:0,dir:p.dir??0,moving:false,opacity:1}));
  return actors;
 }
 function sample(s){
  const first=path[0];
  if(s<=first.s)return {x:first.x,z:first.z,s:first.s};
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i];
   if(s>b.s)continue;
   const f=(s-a.s)/(b.s-a.s);
   return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,s};
  }
  return {...path.at(-1)};
 }
 const routeIsLegal=(from,points)=>points.every((q,i)=>legal(i?points[i-1]:from,q));
 function passRoute(from,to,prior,normal,i){
  if(length(from,to)<.06)return legal(from,to)?[to]:null;
  const dx=(to.x-from.x)*sx,dz=(to.z-from.z)*sz,d=Math.hypot(dx,dz);
  const u=[dx/d,dz/d],side=i===0?1:-1;
  for(const lane of [.17,.12,.075]){
   for(const f of [side,-side]){
    const drift=Math.min(.075,d*.20);
    const points=[
     offset(from,normal[0]*lane*f+u[0]*drift,normal[1]*lane*f+u[1]*drift),
     offset(to,normal[0]*lane*f-u[0]*drift,normal[1]*lane*f-u[1]*drift),to
    ];
    if(routeIsLegal(from,points))return points;
   }
  }
  // On an actually one-person-wide trail we can't side-step through a wall.
  // Pass on the path itself, still on foot; a winding path uses its prior bends.
  if(legal(from,to))return [to];
  const candidates=[...prior.filter(q=>q.s>from.s+EPS),path.at(-1),to];
  return routeIsLegal(from,candidates)?candidates:null;
 }
 function startRegroup(p,dir){
  const prior=path,start=baseTrail(p,true);path=start.path;
  const normal=[dir[1],-dir[0]];
  regroup=actors.map((from,i)=>{
   const join=sample(-start.spacing*(i+1));
   return {join,way:passRoute(from,join,prior,normal,i),index:0,catching:true,normal};
  });
 }
 function pose(old,p,dist){
  const dx=(p.x-old.x)*sx,dz=(p.z-old.z)*sz,moving=Math.hypot(dx,dz)>EPS;
  return {...p,id:old.id,dir:moving?facing(dx,dz):old.dir,moving,dist:old.dist+dist,opacity:1};
 }
 function walkRoute(old,plan,budget){
  let pos=old,used=0;
  while(plan.index<plan.way.length&&budget>EPS){
   const q=plan.way[plan.index],d=length(pos,q);
   if(d<EPS){pos={...q,s:fromTrail(pos)};plan.index++;continue;}
   const step=Math.min(d,budget),w=step/d,next={x:pos.x+(q.x-pos.x)*w,z:pos.z+(q.z-pos.z)*w,s:fromTrail(pos)};
   if(!legal(pos,next))break;
   pos=next;used+=step;budget-=step;
   if(d-step<EPS)plan.index++;
  }
  if(plan.index===plan.way.length){pos=plan.join;plan.way=null;plan.join=null;}
  return pose(old,pos,used);
 }
 const fromTrail=p=>p.s??0;
 function advance(points,dt=1/60){
  for(const p of points){
   const dx=(p.x-head.x)*sx,dz=(p.z-head.z)*sz,d=Math.hypot(dx,dz);
   if(d<=EPS)continue;
   const dir=[dx/d,dz/d],fx=(actors[0].x-head.x)*sx,fz=(actors[0].z-head.z)*sz,r=Math.hypot(fx,fz);
   const towards=r>.065&&r<gap*1.5&&(dir[0]*fx+dir[1]*fz)>r*.84;
   const turn=heading&&dir[0]*heading[0]+dir[1]*heading[1]<-.72;
   head={...p,dir:facing(dx,dz)};heading=dir;
   if(towards&&(!regroup||turn)){startRegroup(head,dir);continue;}
   const last=path.at(-1);path.push({x:p.x,z:p.z,s:last.s+length(last,p)});
  }
  const end=path.at(-1).s, budget=Math.max(0,dt)*WALK_RATE*1.86;
  actors=actors.map((old,i)=>{
   const plan=regroup?.[i];
   if(plan?.join){
    if(!plan.way){
     plan.join=sample(end-gap*(i+1));
     plan.way=passRoute(old,plan.join,[],plan.normal,i);plan.index=0;
    }
    if(plan.way)return walkRoute(old,plan,budget);
    return pose(old,old,0);
   }
   const wanted=Math.max(old.s,end-gap*(i+1));
   let p=sample(plan?.catching?Math.min(wanted,old.s+budget):wanted);
   if(p.s>old.s+EPS&&!legal(old,p)){
    // Do not cut across a blocked corner between recorded trail points.
    p=path.findLast(q=>q.s>old.s+EPS&&q.s<p.s&&legal(old,q))??old;
   }
   if(plan&&wanted-p.s<EPS)plan.catching=false;
   return pose(old,p,Math.max(0,p.s-old.s));
  });
  if(regroup&&regroup.every(p=>!p.catching))regroup=null;
  if(!regroup)while(path.length>2&&path[1].s<=actors.at(-1).s)path.shift();
  return actors;
 }
 return {reset,advance};
}
