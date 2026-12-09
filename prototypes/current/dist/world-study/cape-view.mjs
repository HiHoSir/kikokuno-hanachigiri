import {cameras} from '../webgl/camera.mjs?v=cape-highland1';
import {W,H} from '../corner/render.mjs?v=cape-highland1';

export const {right,up,depth}=cameras.islandHighland;
export const DISTANCE=5.15,FOCAL=1340,NEAR=.13,FAR=44;
export const LENS_CURVE=Object.freeze([.95,.50,.089]);
const [rx,,rz]=right;
const forward=[rz,0,-rx];
export function fromLensXZ(view,side,away,y){
 return [view.target[0]+side*rx+away*rz,y,view.target[2]+side*rz-away*rx];
}
export function fieldCurve(view,x,z){
 if(!view.fieldLens)return 0;
 const a=x-view.target[0],b=z-view.target[2],side=a*rx+b*rz,away=a*forward[0]+b*forward[2];
 const [onset,width,strength]=LENS_CURVE;
 const r=Math.max(0,Math.hypot(side*width,Math.max(0,away))-onset);
 return strength*r*r;
}
const dot=(v,q)=>v[0]*q[0]+v[1]*q[1]+v[2]*q[2];

// Move the eye and the focus together, not the viewport or the world.
export function capeView(actor,ground=actor.foot,fieldLens=false,focal=FOCAL){
 const target=[actor.x,ground+.15,actor.z];
 return {target,fieldLens,focal,eye:target.map((v,i)=>v+DISTANCE*depth[i]),viewScale:1};
}
export function projectCape(view,x,y,z){
 const f=view.focal??FOCAL,v=[x-view.eye[0],y-view.eye[1],z-view.eye[2]],d=-dot(v,depth);
 return [W/2+f*dot(v,right)/d,H/2-f*(dot(v,up)-up[1]*fieldCurve(view,x,z))/d,d];
}
export function capeInput(view,actor,x,y){
 if(!x&&!y)return [0,0];
 const {x:px,foot:py,z:pz}=actor;
 const [u,v]=projectCape(view,px,py,pz),[a,c]=projectCape(view,px+.0001,py,pz),[b,d]=projectCape(view,px,py,pz+.0001);
 const j=a-u,k=b-u,l=c-v,m=d-v,det=j*m-k*l;
 return [.0001*(m*x-k*y)/det,.0001*(j*y-l*x)/det];
}
