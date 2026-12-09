import {canTraverse as fieldCanTraverse,sx as fieldX,sz as fieldZ} from './model.mjs?v=fieldparity1';

const ids=['shirotae','ainagi'];
const FADE_OUT=.072, FADE_IN=.16;
const clamp01=x=>Math.max(0,Math.min(1,x));

// Follow the leader's accepted trail through ordinary corners and bridges.
// On a backtrack, that trail folds through itself. Reform the same actors
// behind the new heading, moving them only while fully faded out.
export function createPartyTrail({canTraverse=fieldCanTraverse,sx=fieldX,sz=fieldZ,gap=.245}={}){
 let path=[],actors=[],head=null,regroup=null;
 const length=(a,b)=>Math.hypot((b.x-a.x)*sx,(b.z-a.z)*sz);
 function seed(p,reversing=false){
  const back=((p.dir??0)+4)%8;
  const offsets=reversing?[0,-1,1]:[0,-1,1,-2,2,-3,3,4];
  let seed=null,spacing=gap;
  // Search shorter legal positions along the new rear before accepting diagonal ones.
  for(const offset of offsets){
   const t=(back+offset)*Math.PI/4;
   for(const k of [1,.8,.6,.4,.2]){
    const x=p.x+Math.sin(t)*2*gap*k/sx,z=p.z+Math.cos(t)*2*gap*k/sz;
    if(canTraverse(x,z,p.x,p.z)){spacing=gap*k;seed={x,z,s:-2*spacing};break;}
   }
   if(seed)break;
  }
  head={...p};
  path=seed?[seed,{x:p.x,z:p.z,s:0}]:[{x:p.x,z:p.z,s:0}];
  const old=actors;
  actors=ids.map((id,i)=>({...sample(-spacing*(i+1)),id,dist:reversing?(old[i]?.dist??0):0,dir:p.dir??0,moving:false,opacity:reversing?0:1}));
  return actors;
 }
 function reset(p){regroup=null;return seed(p);}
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
 function advance(points,dt=1/60){
  for(const p of points){
   const dx=(p.x-head.x)*sx,dz=(p.z-head.z)*sz,d=Math.hypot(dx,dz);
   if(d<=1e-6)continue;
   const fx=(actors[0].x-head.x)*sx,fz=(actors[0].z-head.z)*sz,r=Math.hypot(fx,fz);
   const backtrack=r>.06&&r<gap*1.5&&(dx*fx+dz*fz)>d*r*.83;
   head={...p,dir:(Math.round(Math.atan2(dx,dz)/(Math.PI/4))+8)%8};
   if(backtrack&&regroup?.phase!=='out'){
    const from=actors[0].opacity;
    if(from<.04){seed(head,true);regroup={phase:'in',elapsed:0};continue;}
    regroup={phase:'out',elapsed:0,from};
   }
   if(regroup?.phase==='out')continue;
   const last=path.at(-1);path.push({x:p.x,z:p.z,s:last.s+length(last,p)});
  }
  if(regroup?.phase==='out'){
   regroup.elapsed+=dt;
   if(regroup.elapsed+1e-8<FADE_OUT){
    actors=actors.map(p=>({...p,moving:false,opacity:regroup.from*(1-clamp01(regroup.elapsed/FADE_OUT))}));
    return actors;
   }
   seed(head,true);regroup={phase:'in',elapsed:0};
   return actors;
  }
  const fade=regroup?clamp01((regroup.elapsed+=dt)/FADE_IN):1;
  if(fade===1)regroup=null;
  const end=path.at(-1).s;
  actors=actors.map((old,i)=>{
   let p=sample(Math.max(old.s,end-gap*(i+1)));
   const valid=q=>canTraverse(old.x,old.z,q.x,q.z);
   if(p.s>old.s+1e-6&&!valid(p)){
    // Do not cut diagonally across a blocked corner between trail points.
    p=path.findLast(q=>q.s>old.s+1e-6&&q.s<p.s&&valid(q))??old;
   }
   const progress=p.s-old.s,dx=(p.x-old.x)*sx,dz=(p.z-old.z)*sz;
   const moving=Math.hypot(dx,dz)>1e-6,dir=moving?(Math.round(Math.atan2(dx,dz)/(Math.PI/4))+8)%8:old.dir;
   return {...p,id:old.id,dir,moving,dist:old.dist+Math.max(0,progress),opacity:fade};
  });
  // If a dead end only permits compressed spacing, don't draw two bodies on top of one another.
  actors=actors.map((p,i)=>({...p,opacity:Math.min(p.opacity,clamp01((length(i?actors[i-1]:head,p)-.085)/.065))}));
  while(path.length>2&&path[1].s<=actors.at(-1).s)path.shift();
  return actors;
 }
 return {reset,advance};
}
