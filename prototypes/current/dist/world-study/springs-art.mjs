// Small meadow plants: a shared silhouette with per-placement height and tint.
export function emitSpringPlant({x,z,size:s,type,color},y,{P,T,Q}){
 if(type==='fern'){
  for(let i=0;i<5;i++){
   const a=i*1.257+x*.7,dx=Math.cos(a),dz=Math.sin(a);
   for(let k=0;k<3;k++){
    const t=.36+.23*k,h=y+s*(.27+.44*Math.sin(t*2.65)),w=s*(.59-.11*k);
    const u=x+dx*t*s*2.25,v=z+dz*t*s*1.95;
    T(P(u-dz*w,h-.011,v+dx*w),P(u+dz*w,h-.009,v-dx*w),P(u+dx*s*.53,h+s*.066,v+dz*s*.42),k%2?[105,154,68]:[59,124,73]);
   }
  }
 }else{
  const h=y+s*.94,u=x+s*.15,w=z-s*.06;
  T(P(x-.012,y,z),P(x+.012,y,z),P(u,h,w),[61,122,62]);
  for(let i=0;i<5;i++){
   const a=i*1.257+x,b=a+1.257,p=s*.39;
   T(P(u,h,w),P(u+Math.cos(a)*p,h-.003,w+Math.sin(a)*p),P(u+Math.cos(b)*p,h-.003,w+Math.sin(b)*p),color);
  }
  Q(P(u-.008,h+.004,w-.008),P(u+.008,h+.004,w-.008),P(u+.008,h+.004,w+.008),P(u-.008,h+.004,w+.008),[232,181,80]);
 }
}
