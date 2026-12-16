export function clipNear(tri,n=.1){
 const out=[];
 for(let i=0;i<tri.length;i++){
  const a=tri[i],b=tri[(i+1)%tri.length],v=a[2]>=n,w=b[2]>=n;
  if(v)out.push(a);
  if(v!==w){
    const f=(n-a[2])/(b[2]-a[2]),q=a.map((x,k)=>x+(b[k]-x)*f);q[2]=n;out.push(q);
  }
 }
 return out;
}
export function sampleCoord(v,size){
 const n=Math.floor(v*size),i=((n%(size*2))+size*2)%(size*2);return i<size?i:2*size-i-1;
}
export const depthOver=(invZ,prior,alpha)=>invZ>prior&&alpha>=102;
