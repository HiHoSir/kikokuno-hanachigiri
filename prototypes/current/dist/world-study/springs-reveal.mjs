// A local scenic shot, not a different movement or collision mode.
const nearRadius=.44;
export const totalRevealTime=3900;
const smooth=t=>(t=Math.max(0,Math.min(1,t)),t*t*(3-2*t));
const lerp=(a,b,t)=>a+(b-a)*t;
const normalized=v=>{const len=Math.hypot(...v);return v.map(x=>x/(len||1));};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function revealAt(p,point){return Boolean(point)&&Math.hypot(p.x-point[0],p.z-point[1])<nearRadius;}
export function revealWeight(ms){
 return smooth(ms/740)*(1-smooth((ms-2960)/(totalRevealTime-2960)));
}
export function pondView(follow,actor,falls,t){
 if(t<=0)return follow;
 const delta=normalized([falls.x-actor.x,0,falls.z-actor.z]),side=[-delta[2],0,delta[0]];
 const shoulder=[actor.x-delta[0]*.38+side[0]*.34,actor.foot+.236,actor.z-delta[2]*.38+side[2]*.34];
 const point=[falls.x,falls.foot,falls.z];
 const eye=follow.eye.map((v,i)=>lerp(v,shoulder[i],t)),target=follow.target.map((v,i)=>lerp(v,point[i],t));
 const depth=normalized(eye.map((v,i)=>v-target[i]));
 const right=normalized([depth[2],0,-depth[0]]),up=cross(depth,right);
 return {...follow,eye,target,right,up,depth,focal:lerp(follow.focal,550,t),curveAmount:1-t,scenic:t};
}
