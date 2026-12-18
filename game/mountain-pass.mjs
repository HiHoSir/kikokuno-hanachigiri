// The opening is centered on the actual transfer point in either map.
// Coordinates along/across the road keep the geometry and its clear lane aligned.
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
export function mountainPass(gate,approach){
 const len=Math.hypot(gate.x-approach.x,gate.z-approach.z),dx=(gate.x-approach.x)/len,dz=(gate.z-approach.z)/len;
 const at=(along,across)=>({x:gate.x+dx*along+dz*across,z:gate.z+dz*along-dx*across});
 return {
  at,
  sample(x,z){
   const u=(x-gate.x)*dx+(z-gate.z)*dz,v=(x-gate.x)*dz-(z-gate.z)*dx;
   const profile=Math.exp(-(((u-.15)/2.27)**2+(Math.abs(v)-2.03)**2/1.6));
   const lift=profile*smooth(.73,1.80,Math.abs(v))*(v<0?2.45:2.14);
   const taper=smooth(3.05,.82,Math.abs(u));
   const dust=taper*(1-smooth(.46,.90,Math.abs(v)));
   return {lift,taper,dust};
  }
 };
}
// Tails overlap the terrain banks and angle away from the opening, not across it.
export const PASS_OUTCROPS=[
 [-.32,-1.61,1.10,1.56,.96,'bank'],[.65,-2.20,1.34,1.28,1.26,'moss'],
 [-.19,1.58,1.00,1.31,1.08,'bank'],[.88,2.16,1.32,1.10,1.19,'moss']
];
