import * as T from './assets/three.mjs';
import {releaseAt,paperAt} from './runtime/combat-lab/new-motions.mjs?v=doreiGuardian1';
export const WHITE_PAPER_APPEAR=467;
export const WHITE_PAPER_RELEASE=releaseAt;
export const WHITE_PAPER_IMPACT=paperAt;
export const WHITE_MOTION_KEYS=Object.freeze({paper:Object.freeze([0,.30,.467,.800,1.170,2]),wind:Object.freeze([0,.50,1.20,1.66,2.44]),heal:Object.freeze([0,.50,1.20,1.66,2.44])});
export function battleMotionFor({mode,whiteArt}={}){return mode==='paper'?'paper':mode==='spell'?(['whiteHeal','whitePurify'].includes(whiteArt)?'heal':'wind'):null;}
export function releaseAnchor(previous,key,elapsed,hand,exactRelease=null){
 if(previous?.key===key&&previous.frozen)return previous;
 const frozen=elapsed>=WHITE_PAPER_RELEASE;
 return {key,frozen,from:frozen?(exactRelease??hand):hand};
}
export function createShirotaeBattleClips(model,boneAt){
 const saved=new Map();model.traverse(o=>{if(o.isBone)saved.set(o,{q:o.quaternion.clone(),p:o.position.clone()});});
 const bone=name=>boneAt(model,name),pos=name=>bone(name).getWorldPosition(new T.Vector3()),v=a=>new T.Vector3(...a);
 const essentials=['hips','chest','head','thigh.L','thigh.R','shin.L','shin.R','foot.L','foot.R','upperarm.L','upperarm.R','forearm.L','forearm.R','hand.L','hand.R'];
 if(essentials.some(n=>!bone(n)))throw Error('Incomplete Shirotae battle skeleton');
 function reset(){for(const [b,p] of saved){b.position.copy(p.p);b.quaternion.copy(p.q);}model.updateMatrixWorld(true);}
 function rotate(name,axis,a){const b=bone(name),q=b.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromAxisAngle(v(axis),a)),inv=b.parent.getWorldQuaternion(new T.Quaternion()).invert();b.quaternion.copy(inv.multiply(q));model.updateMatrixWorld(true);}
 function translate(name,d){const b=bone(name),inv=b.parent.getWorldQuaternion(new T.Quaternion()).invert();b.position.add(v(d).applyQuaternion(inv));model.updateMatrixWorld(true);}
 function aim(name,next,target){const b=bone(name),origin=pos(name),axis=pos(next).sub(origin).normalize(),d=v(target).sub(origin).normalize(),q=new T.Quaternion().setFromUnitVectors(axis,d),w=b.getWorldQuaternion(new T.Quaternion()).premultiply(q);b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(w));model.updateMatrixWorld(true);}
 function aimAxis(name,target){const b=bone(name),w=b.getWorldQuaternion(new T.Quaternion()),axis=new T.Vector3(0,1,0).applyQuaternion(w);w.premultiply(new T.Quaternion().setFromUnitVectors(axis.normalize(),v(target).normalize()));b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(w));model.updateMatrixWorld(true);}
 function ik(a,b,c,target,pole){const start=pos(a),mid=pos(b),end=pos(c),l=start.distanceTo(mid),r=mid.distanceTo(end),delta=v(target).sub(start),length=T.MathUtils.clamp(delta.length(),.025,l+r-.006),axis=delta.normalize(),p=v(pole);p.addScaledVector(axis,-p.dot(axis)).normalize();const x=(l*l+length*length-r*r)/(2*length),h=Math.sqrt(Math.max(0,l*l-x*x)),elbow=start.clone().addScaledVector(axis,x).addScaledVector(p,h),wrist=start.clone().addScaledVector(axis,length);aim(a,b,elbow.toArray());aim(b,c,wrist.toArray());}
 function leg(side,ankle){ik('thigh.'+side,'shin.'+side,'foot.'+side,ankle,[0,0,1]);aimAxis('foot.'+side,[0,-.35,1]);}
 function arm(side,wrist,hand){const sign=side==='L'?-1:1;ik('upperarm.'+side,'forearm.'+side,'hand.'+side,wrist,[sign*.6,-.9,-.6]);aimAxis('hand.'+side,hand);}
 function body(dy,pitch,twist=0){translate('hips',[0,dy,0]);rotate('chest',[1,0,0],pitch);rotate('chest',[0,1,0],twist);rotate('head',[1,0,0],-pitch*.48);}
 const attack=[null,
  {dy:-.02,pitch:.04,tw:-.06,l:[-.13,.105,.09],r:[.13,.105,-.13],la:[-.20,.96,.15],ra:[.16,1.02,.16],lh:[0,-.7,.7],rh:[0,-.4,.9]},
  {dy:-.065,pitch:.05,tw:-.24,l:[-.13,.105,.18],r:[.17,.105,-.20],la:[-.22,1.10,.18],ra:[.32,1.29,-.09],lh:[0,.1,1],rh:[0,.9,.3]},
  {dy:-.06,pitch:.21,tw:.23,l:[-.13,.105,.28],r:[.17,.105,-.18],la:[-.31,1.0,.02],ra:[.11,1.16,.47],lh:[0,-.3,1],rh:[0,.03,1]},
  {dy:-.04,pitch:.12,tw:.10,l:[-.13,.105,.23],r:[.17,.105,-.13],la:[-.22,.98,.11],ra:[.23,.93,.36],lh:[0,-.7,.6],rh:[0,-.3,1]},null];
 const cast=[null,
  {dy:-.045,pitch:.03,l:[-.13,.105,.08],r:[.13,.105,-.08],la:[-.12,1.11,.26],ra:[.12,1.11,.26],lh:[.45,.85,.18],rh:[-.45,.85,.18]},
  {dy:-.055,pitch:.07,l:[-.13,.105,.08],r:[.13,.105,-.08],la:[-.22,1.22,.30],ra:[.22,1.22,.30],lh:[.25,.85,.3],rh:[-.25,.85,.3]},
  {dy:0,pitch:.07,l:[-.13,.105,.11],r:[.13,.105,-.10],la:[-.35,1.12,.35],ra:[.35,1.12,.35],lh:[-.15,.35,.95],rh:[.15,.35,.95]},null];
 function pose(data){reset();if(!data)return;body(data.dy,data.pitch,data.tw??0);leg('L',data.l);leg('R',data.r);arm('L',data.la,data.lh);arm('R',data.ra,data.rh);}
 function bake(name,data){
  const times=WHITE_MOTION_KEYS[name],tracks=new Map([...saved.keys()].map(b=>[b,{p:[],q:[]}]));
  for(const d of data){pose(d);for(const [b,a] of tracks){a.p.push(...b.position.toArray());a.q.push(...b.quaternion.toArray());}}
  const keys=[];for(const [bone,{p,q}] of tracks)keys.push(new T.VectorKeyframeTrack(bone.name+'.position',times,p),new T.QuaternionKeyframeTrack(bone.name+'.quaternion',times,q));
  return new T.AnimationClip('Shirotae_'+name,times.at(-1),keys);
 }
 try{const heal=cast.map((d,i)=>i===3?{...d,la:[-.20,1.04,.43],ra:[.20,1.04,.43],lh:[.2,.2,1],rh:[-.2,.2,1]}:d);return {paper:bake('paper',attack),wind:bake('wind',cast),heal:bake('heal',heal)};}finally{reset();}
}
