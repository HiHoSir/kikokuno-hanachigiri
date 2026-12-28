const inside=(x,y,[a,b,w,h])=>x>=a&&y>=b&&x<=a+w&&y<=b+h;
export function walkable(surfaces,blocks,radius=7){
const offsets=[[0,0],...Array.from({length:16},(_,i)=>[radius*Math.cos(i*Math.PI/8),radius*Math.sin(i*Math.PI/8)])];
function diskHits(x,y,[a,b,w,h]){
 const dX=x-Math.max(a,Math.min(x,a+w)),dY=y-Math.max(b,Math.min(y,b+h));
 return dX*dX+dY*dY<=radius*radius;
}
const clear=(x,y)=>offsets.every(([a,b])=>surfaces.some(r=>inside(x+a,y+b,r)))&&!blocks.some(r=>diskHits(x,y,r));
function trace(x,y,X,Y){
 const n=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)/1.5));
 for(let i=1;i<=n;i++)if(!clear(x+(X-x)*i/n,y+(Y-y)*i/n))return false;
 return true;
}
function move(p,dx,dy){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/2.5));
 dx/=n;dy/=n;
 for(let i=0;i<n;i++){
  if(clear(p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;}
  else{if(clear(p.x+dx,p.y))p.x+=dx;if(clear(p.x,p.y+dy))p.y+=dy;}
 }
}
const cell=8, cols=1+Math.ceil(Math.max(...surfaces.map(([x,,w])=>x+w))/cell), rows=1+Math.ceil(Math.max(...surfaces.map(([,y,,h])=>y+h))/cell);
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
function path(x,y,X,Y){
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
 return {clear,trace,move,path};
}
