import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const GRIP=[-.2754,.536,.091];

export function workPosePoint([x,y,z],pose,arm,normal=false){
 // The cuff and skin share the elbow motion; keep the shoulder sewn into the coat.
 if(!normal&&y<=.48&&arm===0)return [x,y,z];
 const Y=normal?0:.775,Z=normal?0:.018, c=Math.cos(pose.arm*arm),s=Math.sin(pose.arm*arm);
 const yy=Y+(y-Y)*c-(z-Z)*s,zz=Z+(y-Y)*s+(z-Z)*c;
 const tilt=pose.lean*(normal?1:ease((y-.48)/.37)),w=normal?0:.74;
 return [x,w+(yy-w)*Math.cos(tilt)-zz*Math.sin(tilt),(yy-w)*Math.sin(tilt)+zz*Math.cos(tilt)];
}
export function sampleRake(t,state){
 const p=((t%2.8)+2.8)%2.8/2.8;
 // Reach out, drag a little more slowly, lift clear to reset.
 const reach=p<.25?ease(p/.25):1-ease((p-.25)/.53);
 const active=state==='unmet',back=active&&p>.76?Math.sin(Math.PI*(p-.76)/.24):0;
 const pull=active?reach:state==='asked'?.73:.20;
 const pose={arm:-.76-.58*pull,lean:state==='helped'?.09:.18+.12*pull};
 const grip=workPosePoint(GRIP,pose,1);
 const tip=state==='helped'?[.04,-.22,.66]:
   [.08+.18*pull,-.46+.015*pull+.23*back,.76+.41*pull+.12*back];
 return {...pose,grip,tip,pull,reset:back};
}

export function buildWaterwork(geometry,soft){
 // Stable ranges match the approved ASTRA ELD1 export (negative-X sleeve, cuff, hand).
 // Other comparison meshes keep their standing poses and don't share these indices.
 const n=geometry.attributes.position.count,raw=geometry.attributes.position.array;
 if(n<11664||Math.abs(raw[10948*3]+.275)>.08)return null;
 const g=geometry.clone(),pos=g.attributes.position,nrm=g.attributes.normal,baseNormal=geometry.attributes.normal.array;
 pos.setUsage(T.DynamicDrawUsage);
 const rake=new T.Group();rake.name='沢の落ち葉をさらう熊手';
 function cyl(radius,len,color){
  const m=new T.Mesh(new T.CylinderGeometry(radius,radius,len,7),celMaterial({color}));
  return m;
 }
 const handle=cyl(.023,1,0x9a794f), head=new T.Group();
 const bar=new T.Mesh(new T.BoxGeometry(.34,.053,.065),celMaterial({color:0x705639}));
 head.add(bar);
 for(let i=-2;i<=2;i++){
  const tooth=cyl(.016,.12,0x61513c);tooth.position.set(i*.074,-.046,.037);tooth.rotation.x=-.22;head.add(tooth);
 }
 for(const x of [-.098,.098]){
  const lashing=cyl(.011,.09,0xcbbb8b);lashing.position.set(x,.016,.013);head.add(lashing);
 }
 rake.add(handle,head);
 const u=new T.Vector3(),v=new T.Vector3(),delta=new T.Vector3(),yAxis=new T.Vector3(0,1,0);
 const bands=Array.from({length:n},(_,i)=>{
  const y=raw[i*3+1],sleeve=i>=10564&&i<=10743,cuffOrHand=i>=10744&&i<=11113;
  return sleeve?ease((1.095-y)/.314)*.93:cuffOrHand?1:0;
 });
 let lastPose=null,lastState=null,since=0,from=null;
 function update(t,state){
  let pose=sampleRake(t,state);
  if(lastState!==state){from=lastPose;since=t;lastState=state;}
  const blend=ease((t-since)/.33);
  if(from&&blend<1){
   const mix=(a,b)=>a+(b-a)*blend;
   const arm=mix(from.arm,pose.arm),lean=mix(from.lean,pose.lean);
   pose={...pose,arm,lean,pull:mix(from.pull,pose.pull),grip:workPosePoint(GRIP,{arm,lean},1),tip:pose.tip.map((v,i)=>mix(from.tip[i],v))};
  }
  if(lastPose?.arm===pose.arm&&lastPose.lean===pose.lean&&lastPose.tip[1]===pose.tip[1])return pose;
  lastPose=pose;
  for(let i=0;i<n;i++){
   const j=i*3,y=raw[j+1];if(y<.48&&bands[i]===0)continue;
   const [a,b,c]=workPosePoint([raw[j],y,raw[j+2]],pose,bands[i]);
   pos.setXYZ(i,a,b,c);
   if(!soft){
    const nn=workPosePoint([baseNormal[j],baseNormal[j+1],baseNormal[j+2]],{...pose,lean:pose.lean*ease((y-.48)/.37)},bands[i],true);
    nrm.setXYZ(i,nn[0]/127,nn[1]/127,nn[2]/127);
   }
  }
  pos.needsUpdate=true;if(!soft)nrm.needsUpdate=true;
  u.fromArray(pose.tip);v.fromArray(pose.grip);delta.subVectors(v,u);
  const span=Math.max(1.63,delta.length()+.07);
  handle.scale.y=span;handle.position.copy(u).addScaledVector(delta,.5*span/delta.length());
  handle.quaternion.setFromUnitVectors(yAxis,delta.normalize());head.position.copy(u);
  return pose;
 }
 return {geometry:g,rake,update,get pose(){return lastPose;}};
}
