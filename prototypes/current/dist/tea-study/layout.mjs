export const room=[24,24,368,244], entry=[72,268,100,48],
 spawn={x:119,y:289,dir:0}, clerk={x:124,y:81}, grillCook={x:237,y:52}, service={x:126,y:139},
 counter=[56,101,144,21], cabinet=[55,34,143,20], grill=[216,66,43,29],
 tables=[[314,97,51,39],[268,213,51,24]], stove=[42,198,27,25], pot=[360,227,22,24],
 benches=[[271,198,43,9],[268,243,51,10]], doorPosts=[[71,262,7,9],[168,262,8,9]], lanternFoot=[199,217,12,12], platform=[277,33,108,142], riser=12, steps=[296,175,65,16], sideStep=[261,98,16,55],
 blocks=[counter,cabinet,grill,stove,pot,lanternFoot,...doorPosts,[clerk.x-9,clerk.y-9,18,18],[grillCook.x-6,grillCook.y-6,12,12],...tables,...benches, [275,32,4,65],[275,154,4,21],[277,174,19,4],[361,174,24,4],
 [24,24,7,244],[385,24,7,244],[24,24,368,7],[24,260,48,8],[172,260,220,8]];
export const radius=7;
const inside=(x,y,[a,b,w,h])=>x>=a&&y>=b&&x<=a+w&&y<=b+h;
export function elevation(x,y){
 if(inside(x,y,platform))return riser;
 if(inside(x,y,steps))return Math.max(1,3-Math.floor((y-steps[1])*3/steps[3]))*3;
 if(inside(x,y,sideStep))return Math.min(3,1+Math.floor((x-sideStep[0])*3/sideStep[2]))*3;
 return 0;
}
const offsets=[[0,0],...Array.from({length:16},(_,i)=>[radius*Math.cos(i*Math.PI/8),radius*Math.sin(i*Math.PI/8)])];
function diskHits(x,y,[a,b,w,h]){
 const dX=x-Math.max(a,Math.min(x,a+w)),dY=y-Math.max(b,Math.min(y,b+h));
 return dX*dX+dY*dY<=radius*radius;
}
export const clear=(x,y)=>offsets.every(([a,b])=>[room,entry].some(r=>inside(x+a,y+b,r)))&&!blocks.some(r=>diskHits(x,y,r));
export function trace(x,y,X,Y){
 const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/1.5));
 for(let i=1;i<=n;i++)if(!clear(x+(X-x)*i/n,y+(Y-y)*i/n))return false;
 return true;
}
export function move(p,dx,dy){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2.5));
 dx/=n;dy/=n;
 for(let i=0;i<n;i++){
  if(clear(p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;}
  else{if(clear(p.x+dx,p.y))p.x+=dx;if(clear(p.x,p.y+dy))p.y+=dy;}
 }
}
export const nearService=(x,y)=>y>=128&&y<=159&&x>=71&&x<=180;
const cell=8, cols=53, rows=41;
const nodes=Array.from({length:cols*rows},(_,i)=>[(i%cols)*cell,Math.floor(i/cols)*cell]);
const valid=nodes.map(p=>clear(...p)), edges=nodes.map(([x,y],i)=>{
 if(!valid[i])return [];
 const result=[];
 for(const dx of [-1,0,1])for(const dy of [-1,0,1]){
  const j=i+dx+dy*cols;
  if((dx||dy)&&valid[j]&&trace(x,y,...nodes[j]))result.push(j);
 }
 return result;
});
export function path(x,y,X,Y){
 if(!clear(X,Y))return [];
 if(trace(x,y,X,Y))return [[X,Y]];
 const neighbor=(x,y)=>nodes.flatMap(([a,b],i)=>valid[i]&&Math.hypot(a-x,b-y)<16&&trace(x,y,a,b)?[i]:[]);
 const start=neighbor(x,y),end=new Set(neighbor(X,Y)),parents=new Map(start.map(i=>[i,-1])), q=[...start];
 for(let i=0;i<q.length;i++){
  let n=q[i];
  if(end.has(n)){
   const raw=[[X,Y]];for(;n!==-1;n=parents.get(n))raw.push(nodes[n]);raw.reverse();
   const cleaned=[];let px=x,py=y;
   for(let a=0;a<raw.length;){let b=raw.length-1;while(b>a&&!trace(px,py,...raw[b]))b--;cleaned.push(raw[b]);[px,py]=raw[b];a=b+1;}
   return cleaned;
  }
  for(const v of edges[n])if(!parents.has(v)){parents.set(v,n);q.push(v);}
 }
 return [];
}
