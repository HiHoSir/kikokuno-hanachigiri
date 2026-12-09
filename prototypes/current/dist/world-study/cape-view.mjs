import {cameras} from '../webgl/camera.mjs?v=cape-highland1';
import {W,H} from '../corner/render.mjs?v=cape-highland1';

export const {right,up,depth}=cameras.islandHighland;
export const DISTANCE=5.15,FOCAL=1340,NEAR=.13,FAR=44;
const dot=(v,q)=>v[0]*q[0]+v[1]*q[1]+v[2]*q[2];

// Move the eye and the focus together, not the viewport or the world.
export function capeView(actor,ground=actor.foot){
 const target=[actor.x,ground+.15,actor.z];
 return {target,eye:target.map((v,i)=>v+DISTANCE*depth[i]),viewScale:1};
}
export function projectCape(view,x,y,z){
 const v=[x-view.eye[0],y-view.eye[1],z-view.eye[2]],d=-dot(v,depth);
 return [W/2+FOCAL*dot(v,right)/d,H/2-FOCAL*dot(v,up)/d,d];
}
export function capeInput(view,actor,x,y){
 if(!x&&!y)return [0,0];
 const {x:px,foot:py,z:pz}=actor;
 const [u,v]=projectCape(view,px,py,pz),[a,c]=projectCape(view,px+.0001,py,pz),[b,d]=projectCape(view,px,py,pz+.0001);
 const j=a-u,k=b-u,l=c-v,m=d-v,det=j*m-k*l;
 return [.0001*(m*x-k*y)/det,.0001*(j*y-l*x)/det];
}
