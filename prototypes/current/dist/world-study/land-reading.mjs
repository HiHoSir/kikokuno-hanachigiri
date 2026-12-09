// Trial in the same pass area. Keep relief independent of object footprints.
const W=32.55,E=40.95,N=12.30,S=17.55,STEP=.075;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export const inSurfaceStudy=(x,z)=>x>W&&x<E&&z>N&&z<S;
export function createLandRead(height,path,blocksObject){
 const cache=new Map();
 const width=Math.ceil((E-W)/STEP)+1;
 function sample(i,j){
  const key=j*width+i;
  if(cache.has(key))return cache.get(key);
  const x=W+i*STEP,z=N+j*STEP,h=height(x,z);
  const rise=Math.max(Math.abs(height(x+.20,z)-height(x-.20,z)),Math.abs(height(x,z+.20)-height(x,z-.20)));
  const road=path(x,z).d;
  const r=Math.max((h-.77)/.037,(rise-.18)/.034);
  const rock=smooth((r+.74)/1.35)*smooth((road-.38)/.22);
  const rim=smooth((1-Math.abs(r))/.75)*smooth((road-.49)/.13);
  const high=smooth((h-.39)/.34);
  const cell={rock,rim,high};
  cache.set(key,cell);return cell;
 }
 return (x,z)=>{
  if(!inSurfaceStudy(x,z))return null;
  const u=(x-W)/STEP,v=(z-N)/STEP,i=Math.floor(u),j=Math.floor(v),p=u-i,q=v-j;
  const a=sample(i,j),b=sample(i+1,j),c=sample(i,j+1),d=sample(i+1,j+1);
  const blend=k=>(1-q)*(a[k]*(1-p)+b[k]*p)+q*(c[k]*(1-p)+d[k]*p);
  const fade=smooth(Math.min(x-W,E-x,z-N,S-z)/.53);
  return {rock:fade*blend('rock'),rim:fade*blend('rim'),high:fade*blend('high'),
   foot:blocksObject(x,z)?fade:0};
 };
}
