// Shared low timber boundaries for local villages. Land-only segments are
// sampled at the actual existing map limit, never across a natural shore,
// gate opening, bridge or a specified exploration path.
const pt=(x,z)=>Object.freeze({x,z});
const segment=(a,b)=>Object.freeze({a,b});
const clamp=x=>Math.max(0,Math.min(1,x));
export function fenceDistance(p,{a,b}){
 const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1));
 return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
}
export function fenceBlocks(segments,x,z,r=.16){
 const d=r+.075;
 return segments.some(s=>x>=Math.min(s.a.x,s.b.x)-d&&x<=Math.max(s.a.x,s.b.x)+d&&z>=Math.min(s.a.z,s.b.z)-d&&z<=Math.max(s.a.z,s.b.z)+d&&fenceDistance({x,z},s)<d);
}
// Keep the fence's inside face on the previously authored map limit, so
// walking collision stays congruent without stealing the existing terrain.
export function landEdgeFences(bounds,edges,eligible,height){
 const {w,e,n,s}=bounds,out=[],outside=.075;
 for(const edge of edges){
  const horizontal=edge==='north'||edge==='south',lo=horizontal?w:n,hi=horizontal?e:s;
  const fixed=(edge==='north'?n:edge==='south'?s:edge==='west'?w:e),dir=edge==='north'||edge==='west'?-1:1;
  const p=(v,inset)=>horizontal?pt(v,fixed-dir*inset):pt(fixed-dir*inset,v);
  const count=Math.ceil((hi-lo)/.72);
  for(let i=0;i<count;i++){
   const v=lo+(hi-lo)*i/count,u=lo+(hi-lo)*(i+1)/count,m=(v+u)/2;
   if(![v+.03,m,u-.03].every(q=>eligible(p(q,.33),p(q,-outside))))continue;
   const a=p(v,-outside),b=p(u,-outside),y=height(a.x,a.z),z=height(b.x,b.z);
   if(!Number.isFinite(y)||!Number.isFinite(z)||Math.abs(y-z)>Math.hypot(a.x-b.x,a.z-b.z)*1.05)continue;
   out.push(segment(a,b));
  }
 }
 return Object.freeze(out);
}
// A short side wing starts at the real gate post. It is never extended
// across an unrelated path or coastal clearing.
export function gateWingFences(at,through,halfWidth,lengths,eligible=()=>true){
 const n=Math.hypot(...through),u=through[0]/n,v=through[1]/n,posts=halfWidth+.24,out=[];
 for(const [i,length] of lengths.entries()){
  const sign=i===0?-1:1,point=d=>pt(at.x-v*sign*d,at.z+u*sign*d),count=Math.ceil(Math.max(0,length-posts)/.70);
  for(let j=0;j<count;j++){
   const a=point(posts+(length-posts)*j/count),b=point(posts+(length-posts)*(j+1)/count),m=pt((a.x+b.x)/2,(a.z+b.z)/2);
   if(!eligible(a)||!eligible(b)||!eligible(m))break;
   out.push(segment(a,b));
  }
 }
 return Object.freeze(out);
}
