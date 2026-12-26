import * as T from './assets/three.mjs';

// Safe companion footprints in the existing combat scene. Camera pose is
// input ONLY: no subject added to the renderer or lens, no camera change.
export function chooseCompanionBattlePosition({hero,face,walk,height,foes=[],score=()=>0}){
 const candidates=[];
 for(const forward of [-.35,.16,.57,-.76,1.05,-1.20])for(const sign of [1,-1])for(const size of [1.03,.85,.70,1.30]){
  const dx=face[1]*sign+forward*face[0],dz=-face[0]*sign+forward*face[1],n=Math.hypot(dx,dz),q={x:hero.x,z:hero.z};
  const moved=walk(q,dx/n,dz/n,size);
  if(moved<size-.03||Math.abs(height(q.x,q.z)-height(hero.x,hero.z))>.42||foes.some(f=>Math.hypot(q.x-f.x,q.z-f.z)<1.17))continue;
  const cost=score(q)+Math.abs(size-1.03)*.12+Math.abs(forward+.35)*.06;
  if(Number.isFinite(cost))candidates.push({q,cost});
 }
 return candidates.sort((a,b)=>a.cost-b.cost)[0]?.q??null;
}
const v=new T.Vector3();
export function companionViewScore(pose,aspect,hero,height,foe=null){
 const camera=new T.PerspectiveCamera(pose.fov,aspect,.09,160);
 camera.position.fromArray(pose.eye);camera.lookAt(...pose.focus);camera.updateMatrixWorld(true);
 const project=(p,y)=>v.set(p.x,height(p.x,p.z)+y,p.z).project(camera).clone();
 const h=project(hero,.84),f=foe?project(foe,foe.visualHeight*.52):null;
 return q=>{
  const a=project(q,1.43),b=project(q,.79),feet=project(q,.13);
  const boundary=p=>Math.max(0,Math.abs(p.x)-.79)*12+Math.max(0,p.y-.84)*8+Math.max(0,-.64-p.y)*6+(p.z < -1||p.z > 1?30:0);
  const overlap=Math.max(0,(aspect<1?.36:.18)-Math.abs(h.x-b.x))*7+Math.max(0,.09-Math.abs(h.y-b.y))*1.5;
  const foeOverlap=f?Math.max(0,(aspect<1?.48:.25)-Math.abs(f.x-b.x))*10:0;
  return boundary(a)+boundary(b)+boundary(feet)*.24+overlap+foeOverlap;
 };
}
