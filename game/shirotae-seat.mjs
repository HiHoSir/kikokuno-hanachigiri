import * as T from './assets/three.mjs';
// Construct a reusable low-bench seated animation using the approved
// Shirotae skeleton. A fixed seated clip preserves the existing facial/cloth
// skin weights and transitions through the same mixer as walking.
export function createLowSeatClip(model,idle,boneAt){
 const original=new Map(),axis=new T.Vector3(),local=new T.Quaternion(),world=new T.Quaternion(),parentInv=new T.Quaternion(),target=new T.Vector3();
 const bones=[];
 function keep(b){if(!b)return;bones.push(b);original.set(b,{position:b.position.clone(),quaternion:b.quaternion.clone()});}
 const hip=boneAt(model,'hips');keep(hip);
 for(const side of ['L','R'])for(const n of ['thigh','shin','foot','upperarm','forearm','hand'])keep(boneAt(model,n+'.'+side));
 model.updateMatrixWorld(true);
 if(hip){
  axis.set(0,-.54,0);
  parentInv.copy(hip.parent.getWorldQuaternion(new T.Quaternion())).invert();axis.applyQuaternion(parentInv);
  hip.position.add(axis);model.updateMatrixWorld(true);
 }
 function aim(n,childName,vector){
  const b=boneAt(model,n),child=boneAt(model,childName);
  if(!b||!child)return;
  model.updateMatrixWorld(true);
  const p=b.getWorldPosition(new T.Vector3()),c=child.getWorldPosition(new T.Vector3());
  axis.copy(c).sub(p).normalize();target.fromArray(vector).normalize();
  local.setFromUnitVectors(axis,target);world.copy(b.getWorldQuaternion(new T.Quaternion())).premultiply(local);
  parentInv.copy(b.parent.getWorldQuaternion(new T.Quaternion())).invert();
  b.quaternion.copy(parentInv.multiply(world));model.updateMatrixWorld(true);
 }
 for(const side of ['L','R']){
  aim('thigh.'+side,'shin.'+side,[0,.28,.96]);
  aim('shin.'+side,'foot.'+side,[0,-.92,-.38]);
  const foot=boneAt(model,'foot.'+side);
  if(foot){
   model.updateMatrixWorld(true);
   world.copy(foot.getWorldQuaternion(new T.Quaternion()));axis.set(0,1,0).applyQuaternion(world).normalize();target.set(0,-.12,1).normalize();
   local.setFromUnitVectors(axis,target);world.premultiply(local);
   parentInv.copy(foot.parent.getWorldQuaternion(new T.Quaternion())).invert();foot.quaternion.copy(parentInv.multiply(world));model.updateMatrixWorld(true);
  }
  aim('upperarm.'+side,'forearm.'+side,[side==='L'?.09:-.09,-.95,.22]);
  aim('forearm.'+side,'hand.'+side,[side==='L'?.07:-.07,-.25,.97]);
 }
 const replacements=new Map();
 for(const b of bones){
  const q=b.quaternion.toArray(),pos=b.position.toArray();
  replacements.set(b.name+'.quaternion',new T.QuaternionKeyframeTrack(b.name+'.quaternion',[0,1],[...q,...q]));
  if(b===hip)replacements.set(b.name+'.position',new T.VectorKeyframeTrack(b.name+'.position',[0,1],[...pos,...pos]));
 }
 const tracks=idle.tracks.filter(t=>!replacements.has(t.name)).map(t=>{const v=Array.from(t.values.slice(0,t.getValueSize()));const c=t.clone();c.times=new Float32Array([0,1]);c.values=new Float32Array([...v,...v]);return c;});
 for(const track of replacements.values())tracks.push(track);
 for(const [b,p] of original){b.position.copy(p.position);b.quaternion.copy(p.quaternion);}
 model.updateMatrixWorld(true);
 return new T.AnimationClip('Shirotae_Boat_Seat',1,tracks);
}
