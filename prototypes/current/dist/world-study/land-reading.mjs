// Trial in the same pass area. Keep relief independent of object footprints.
const W=32.55,E=40.95,N=12.30,S=17.55,STEP=.075;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const inSurfaceStudy=(x,z)=>x>W&&x<E&&z>N&&z<S;
export function createLandRead(height,path,blocksObject,ridgeWeight=null){
 const cache=new Map();
 const [w,e,n,s]=ridgeWeight?[31.98,42.44,11.50,17.55]:[W,E,N,S];
 const width=Math.ceil((e-w)/STEP)+1;
 function sample(i,j){
  const key=j*width+i;
  if(cache.has(key))return cache.get(key);
  const x=w+i*STEP,z=n+j*STEP,h=height(x,z);
  const rise=Math.max(Math.abs(height(x+.20,z)-height(x-.20,z)),Math.abs(height(x,z+.20)-height(x,z-.20)));
  const road=path(x,z).d;
  const r=Math.max(ridgeWeight?.(x,z)>.65?-10:(h-.77)/.037,(rise-.18)/.034);
  const rock=smooth((r+.74)/1.35)*smooth((road-.38)/.22);
  const rim=smooth((1-Math.abs(r))/.75)*smooth((road-.49)/.13);
  const high=smooth((h-.39)/.34);
  const cell={rock,rim,high};
  cache.set(key,cell);return cell;
 }
 return (x,z)=>{
  if(x<=w||x>=e||z<=n||z>=s)return null;
  const u=(x-w)/STEP,v=(z-n)/STEP,i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j;
  const a=sample(i,j),b=sample(i+1,j),c=sample(i,j+1),d=sample(i+1,j+1);
  const blend=k=>(1-q)*(a[k]*(1-p)+b[k]*p)+q*(c[k]*(1-p)+d[k]*p);
  const fade=smooth(Math.min(x-w,e-x,z-n,s-z)/(ridgeWeight?.94:.53));
  return {fade,rock:fade*blend('rock'),rim:fade*blend('rim'),high:fade*blend('high'),
   foot:blocksObject(x,z)?fade:0};
 };
}
