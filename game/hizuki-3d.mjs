import {decodeRowMotion,sampleRowMotion,createPaddle} from './hizuki-row-motion.mjs';
import {prepareHakamaFit} from './hizuki-hakama-fit.mjs';
import {hizukiFieldAsset} from './hizuki-field-release.mjs';
import {loadFieldCombat,mountFieldCombat} from './field-combat-motion.mjs?v=firstAwakening1';
import {applyEyeProjection,loadEyePaint} from './hizuki-eye-paint.mjs?v=valley23';
import {decodeTeaMotion,sampleTeaMotion} from './hizuki-tea-motion.mjs?v=oldRoadHint1';
// Keep one color mesh in scene space and interpolate the original C2 poses.
// C2 geometry shares one topology across all three clips: no directional PNGs.
import * as T from './assets/three.mjs';
import {decodeElder} from './valley-cast.mjs?v=contactGrade1';

import {celActor} from './character-cel.mjs?v=contactGrade1';

export function decodeC2Motion(buffer,expected){
 const data=new DataView(buffer);
 if(data.byteLength<12||data.getUint32(0,false)!==0x485a4d31)throw new Error('Not HZM1');
 const vertices=data.getUint32(4,true),idle=data.getUint8(8),walk=data.getUint8(9),run=data.getUint8(10),bits=data.getUint8(11);
 const width=vertices*3;
 if(vertices!==expected||!idle||walk<3||run<3||bits<9||bits>14||12+2*width*(idle+walk+run)!==data.byteLength)throw new Error('Invalid C2 clips');
 return {width,scale:1/(1<<bits),frames:new Int16Array(buffer,12),clips:{
  stand:{offset:0,count:idle},walk:{offset:idle,count:walk},run:{offset:idle+walk,count:run},
 }};
}

export function interpolatePose(motion,mode,phase,destination,previous=null,weight=1){
 const {offset,count}=motion.clips[mode],{width,scale,frames}=motion;
 const f=((phase%1+1)%1)*count,j=Math.floor(f),w=f-j;
 const i0=(offset+j)*width,i1=(offset+(j+1)%count)*width;
 if(!previous||weight>=1){
  for(let i=0;i<width;i++)destination[i]=(frames[i0+i]+(frames[i1+i]-frames[i0+i])*w)*scale;
 }else{
  for(let i=0;i<width;i++){
   const pose=(frames[i0+i]+(frames[i1+i]-frames[i0+i])*w)*scale;
   destination[i]=previous[i]+(pose-previous[i])*weight;
  }
 }
}

export async function loadHizuki3D(software,keepLegacyEyes=false){
 const [eyeMap,...files]=await Promise.all([keepLegacyEyes?null:loadEyePaint(hizukiFieldAsset('eyes')).catch(()=>null),...['mesh','motion'].map(async part=>{
  const r=await fetch(hizukiFieldAsset(part));
  if(!r.ok)throw new Error('Missing Hizuki '+part);
  return r.arrayBuffer();
 })]);
 const g=decodeElder(files[0]),points=g.attributes.position;
 const motion=decodeC2Motion(files[1],points.count);
 const waist=prepareHakamaFit(g);
 waist.applyFrames(motion.frames,motion.width,motion.scale);
 points.setUsage(T.DynamicDrawUsage);
 // The shoulder cam is near the actor, so margin is better than recomputing bounds each frame.
 g.boundingSphere.radius+=.48;
 if(eyeMap)applyEyeProjection(g);
 const root=celActor(g,2,software,eyeMap);
 root.userData.eyePaint=!!eyeMap;
 const from=new Float32Array(points.array.length);
 let lastMode='',blend=1,lastAt=-Infinity,pending=0;
 let teaMotion,teaPromise,combat,walkMean,walkStride,rowMotion,rowPromise;
 const paddle=createPaddle(),rowEndpoints=new Float32Array(6);root.add(paddle.root);
 const cup=new Float32Array(5);
 const refreshGeometry=()=>{
  points.needsUpdate=true;
  if(!software){
   if(g.attributes.normal.array instanceof Int8Array)g.setAttribute('normal',new T.Float32BufferAttribute(new Float32Array(points.count*3),3).setUsage(T.DynamicDrawUsage));
   g.computeVertexNormals();
  }
 };
 function prepareTea(){
  return teaPromise??=fetch(hizukiFieldAsset('tea'))
   .then(r=>{if(!r.ok)throw Error('No veranda animation');return r.arrayBuffer();})
   .then(buffer=>{
    teaMotion=decodeTeaMotion(buffer,points.count);
    waist.applyFrames(teaMotion.frames,teaMotion.width,teaMotion.scale);
    return teaMotion;
   })
   .catch(e=>{teaPromise=null;throw e;});
 }
 function prepareRow(){
  return rowPromise??=fetch(new URL('./assets/hizuki-c2-row.bin?v=lakeRowRepair1',import.meta.url)).then(r=>{if(!r.ok)throw Error('No rowing animation');return r.arrayBuffer();}).then(buffer=>{rowMotion=decodeRowMotion(buffer,points.count);waist.applyFrames(rowMotion.frames,rowMotion.width,rowMotion.scale);return rowMotion;}).catch(e=>{rowPromise=null;throw e;});
 }
 return {root,prepareTea,prepareRow,row(phase,angle,now){
  if(!rowMotion)return false;
  root.rotation.y=angle;
  if(lastMode!=='row'||now-lastAt>(software?43:30)){
   lastMode='row';lastAt=now;sampleRowMotion(rowMotion,phase,points.array,rowEndpoints);refreshGeometry();paddle.update(rowEndpoints);
  }
  return true;
 },prepareCombat(){
  return loadFieldCombat(waist).then(data=>combat??=mountFieldCombat(root,points.array,refreshGeometry,software,data));
 },battle(mode,elapsed,acted,angle,now,reduced){
  paddle.hide();
  const active=combat?.sample(mode,elapsed,acted,now,reduced);
  if(active){root.rotation.y=angle;lastMode='combat';lastAt=now;}
  return active;
 },shortOffset(ms,reduced){return combat?.shortOffset(ms,reduced)??0;
 },shortBladeAt(ms,reduced,out){return combat?.shortBladeAt(ms,reduced,out);
 },leapBladeAt(seconds,out){return combat?.bladeAt(seconds,out);
 },battleJump(pose,angle,now){
  if(!combat)return null;
  root.rotation.y=angle;lastMode='combat';lastAt=now;
  return combat.jump(pose,now);
 },battleStep(kind,progress,phase,angle,now){
  if(!combat)return null;
  if(!walkMean){
   walkMean=new Float32Array(points.array.length);walkStride=new Float32Array(points.array.length);
   const {offset,count}=motion.clips.walk;
   for(let i=0;i<motion.width;i++){
    let total=0;
    for(let f=0;f<count;f++)total+=motion.frames[(offset+f)*motion.width+i];
    walkMean[i]=total*motion.scale/count;
   }
  }
  interpolatePose(motion,'walk',phase,walkStride);
  root.rotation.y=angle;lastMode='combat';lastAt=now;
  return combat.step(kind,progress,walkStride,walkMean,now);
 },endBattle(){combat?.hide();},tea(t,angle,now){
  paddle.hide();
  const entering=lastMode!=='tea';
  lastMode='tea';root.rotation.y=angle;
  if(entering||now-lastAt>=(software?38:25)){
   lastAt=now;sampleTeaMotion(teaMotion,t,points.array,cup);refreshGeometry();
  }
  return cup;
 },update(mode,phase,angle,dt,now){
  paddle.hide();
  if(lastMode!==mode){blend=lastMode?0:1;from.set(points.array);lastMode=mode;}
  root.rotation.y+=Math.atan2(Math.sin(angle-root.rotation.y),Math.cos(angle-root.rotation.y))*Math.min(1,dt*24+.05);
  pending+=dt;
  if(now-lastAt<(software?43:30))return;
  const step=pending;pending=0;lastAt=now;
  blend=Math.min(1,blend+step/.105);
  const amount=blend*blend*(3-2*blend);
  interpolatePose(motion,mode,phase,points.array,from,amount);
  refreshGeometry();
 },poseCount:motion.clips};
}
