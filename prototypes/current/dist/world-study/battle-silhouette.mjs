// Interior alpha points sampled from the two actual character images.
// A ray at each of these screen-space points follows the sprite's exact depth
// convention; a center line alone can miss a tree covering an entire arm.
export const silhouettes=[
 [[.4,.18],[.8,.18],[.54,.36],[.31,.53],[.68,.53],[.43,.70],[.82,.70],[.54,.88]],
 [[.4,.18],[.68,.18],[.26,.36],[.54,.36],[.82,.36],[.12,.53],[.4,.53],[.82,.53],[.26,.70],[.54,.70],[.82,.70],[.4,.88],[.68,.88]]
];
export function billboards(cam,subjects){
 return subjects.map(([q,ht],j)=>{
  const [fx,fy,d]=cam.project(q.x,q.foot+.003,q.z),[,ty,dt]=cam.project(q.x,q.foot+ht,q.z);
  const w=(fy-ty)*(j?234/199:78/224);
  return {fx,fy,ty,d,dt,w};
 });
}
export function spriteRays(cam,box,j){
 return silhouettes[j].map(([u,v])=>{
  const x=box.fx+(u-.5)*box.w,y=box.ty+v*(box.fy-box.ty),q=box.dt*(1-v)+box.d*v;
  const dx=(x-cam.center[0])/cam.f,dy=(cam.center[1]-y)/cam.f;
  return cam.eye.map((e,i)=>e+(cam.forward[i]+dx*cam.side[i]+dy*cam.up[i])/q);
 });
}
export function visibilityFromDepth({cam,depth},subjects) {
 return billboards(cam,subjects).map((box,j)=>{
  const hits=silhouettes[j].filter(([u,v])=>{
   const x=Math.floor(box.fx+(u-.5)*box.w),y=Math.floor(box.ty+v*(box.fy-box.ty));
   return x>=0&&x<660&&y>=0&&y<420&&depth[y*660+x]<=box.dt*(1-v)+box.d*v+.01;
  });
  return hits.length/silhouettes[j].length;
 });
}
