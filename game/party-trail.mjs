// Bounded route history: companions follow the actual player's walkable
// movement, including turns and door approaches, rather than shortcutting.
export function createPartyTrail(spacing=.92,maxMembers=4){
 let nodes=[],total=0;
 const reset=p=>{nodes=[{x:p.x,z:p.z,s:0}];total=0;};
 function push(p){
  if(!nodes.length){reset(p);return;}
  const last=nodes.at(-1),dx=p.x-last.x,dz=p.z-last.z,d=Math.hypot(dx,dz);
  if(d<.0001)return;
  // Actual movement is substepped by the walking simulation; a jump between
  // unrelated areas must reset the trail, not drag the party through cliffs.
  if(d>3){reset(p);return;}
  total+=d;nodes.push({x:p.x,z:p.z,s:total});
  const oldest=total-spacing*maxMembers-1.2;
  while(nodes.length>2&&nodes[1].s<oldest)nodes.shift();
 }
 function position(member=1){
  if(!nodes.length)return null;
  const target=Math.max(nodes[0].s,total-spacing*Math.max(0,member));
  for(let i=1;i<nodes.length;i++){
   const a=nodes[i-1],b=nodes[i];if(target>b.s)continue;
   const t=(target-a.s)/(b.s-a.s);return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
  }
  const {x,z}=nodes.at(-1);return {x,z};
 }
 return {reset,push,position};
}
