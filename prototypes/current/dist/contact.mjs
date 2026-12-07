// Collision diameter is independent of the sprite's hair, clothing and shadow.
export const BODY_RADIUS=.235;
const samples=Object.freeze(Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]));
export function diskHits(rect,x,z,radius=BODY_RADIUS){
 const dx=x<rect.x0?rect.x0-x:x>rect.x1?x-rect.x1:0;
 const dz=z<rect.z0?rect.z0-z:z>rect.z1?z-rect.z1:0;
 return dx*dx+dz*dz<radius*radius-1e-8;
}
export function supportsDisk(r,usable){
 for(const [x,z] of samples)if(!usable(x*r,z*r))return false;
 return true;
}
