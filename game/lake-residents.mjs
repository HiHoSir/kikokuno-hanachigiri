import * as T from './assets/three.mjs';
import {celActor} from './character-cel.mjs?v=valley16';

export const FISHER_POS=Object.freeze({x:-1.94,z:-29,r:1.25});
const roles=[
 {...FISHER_POS,id:'hamlet',asset:'fisher-indigo',previousAsset:'fisherman',yaw:.49,approach:{x:-.97,z:-28.65}},
 {x:.19,z:-32.20,r:1.15,id:'tea-dyer',asset:'dyer-rust',previousAsset:'tea-dyer',yaw:-.81,approach:{x:-.71,z:-31.85}},
 {x:-2.45,z:-21.38,r:1.15,id:'mill-hand',asset:'mill-hand',yaw:-.97,approach:{x:-3.55,z:-21.57}},
 {x:-7.38,z:-6.70,r:1.08,id:'shore-boy',asset:'shore-boy',yaw:.74,child:true,approach:{x:-6.48,z:-6.42}},
 {x:-6.04,z:-24.02,r:1.08,id:'errand-girl',asset:'errand-girl',yaw:.78,child:true,approach:{x:-5.13,z:-23.76}}
];
export const LAKE_RESIDENTS=Object.freeze(roles.map(n=>Object.freeze({...n,approach:Object.freeze(n.approach)})));
const previousResidents=Object.freeze(LAKE_RESIDENTS.filter(n=>!n.child).map(n=>Object.freeze({...n,asset:n.previousAsset??n.asset})));
export const lakeResidentsFor=mode=>mode==='previous'?previousResidents:mode?LAKE_RESIDENTS:[LAKE_RESIDENTS[0]];
export function residentTarget(p,expanded=false){
 let best=null,d=Infinity;
 for(const n of lakeResidentsFor(expanded)){
  const k=Math.hypot(p.x-n.x,p.z-n.z);
  if(k<n.r&&k<d){best=n;d=k;}
 }
 return best;
}
const casual=Object.freeze({
 'shore-boy':Object.freeze({who:'湖辺の男の子',lines:Object.freeze([
  'ここの橋の下にも、いつもなら小魚がいるんだ。',
  '今日はみんな石の陰にかくれてる。流れの向きが変だからかな。'
 ])}),
 'errand-girl':Object.freeze({who:'おつかいの女の子',lines:Object.freeze([
  'お茶屋さんに布を届けるの。藍のしみがついてるほうじゃなくて、きれいなほう。',
  'おだんごは、帰りにひとつだけだって。'
 ])}),
 'tea-dyer':Object.freeze({who:'布染めの里人',lines:Object.freeze([
  '洗った布は、いつも桟橋の杭にかけて干すんだ。今日は、ずいぶん下まで杭がむき出しだねえ。',
  '漁の舟も出ないから、茶店は朝から静かなもんさ。'
 ])}),
 'mill-hand':Object.freeze({who:'水車番',lines:Object.freeze([
  '軸を外して見たけど、歯はひとつも欠けていなかった。壊れてるのは水車じゃなさそうだ。',
  '葉を浮かべてみな。どこから流れが変になるか、目で追えるぞ。'
 ])})
});
export const residentTalk=id=>casual[id]??null;

const srgb=Array.from({length:256},(_,i)=>{const f=i/255;return f<=.04045?f/12.92:((f+.055)/1.055)**2.4;});
export function decodeLakeResident(buffer){
 const view=new DataView(buffer);
 if(view.byteLength<12||view.getUint32(0)!==0x4c4e4331)throw new Error('Missing LNC1 resident mesh');
 const n=view.getUint32(4,true),k=view.getUint32(8,true),at=12+n*16;
 if(!n||n>65535||!k||k%3||at+2*k!==view.byteLength)throw new Error('Invalid resident mesh length');
 const p=new Float32Array(n*3),rgb=new Float32Array(n*3),indices=new Uint16Array(k);
 for(let i=0;i<n;i++){
  const base=12+i*16;
  for(let c=0;c<3;c++){
   const value=view.getFloat32(base+c*4,true);
   if(!Number.isFinite(value)||Math.abs(value)>3)throw new Error('Invalid resident vertex');
   p[3*i+c]=value;rgb[3*i+c]=srgb[view.getUint8(base+12+c)];
  }
 }
 for(let i=0;i<k;i++){
  const v=view.getUint16(at+2*i,true);
  if(v>=n)throw new Error('Invalid resident index');
  indices[i]=v;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));
 g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
// The approved field model is the scale reference. Each threshold is fitted
// to the neck on the unchanged mesh, not to its overall bounding-box ratio.
const headFits=Object.freeze({
 'fisher-indigo':[1.125,1.225,1.13,1.05,1.10,.01],
 'dyer-rust':[1.065,1.150,1.16,1.05,1.09,0],
 'mill-hand':[1.295,1.414,1.58,1.22,1.19,.012],
 'shore-boy':[.775,.858,1.17,1.047,1.105,.005],
 'errand-girl':[.764,.837,1.10,1.046,1.080,0]
});
export function fitLakeHead(geometry,asset){
 const fit=headFits[asset];
 if(!fit)return geometry;
 const [low,high,sx,sy,sz,cx]=fit,p=geometry.getAttribute('position');
 const crown=geometry.boundingBox.max.y;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i);
  if(y<=low)continue;
  const t=Math.min(1,(y-low)/(high-low)),w=t*t*(3-2*t);
  p.setXYZ(i,cx+(p.getX(i)-cx)*(1+w*(sx-1)),crown+(y-crown)*(1+w*(sy-1)),p.getZ(i)*(1+w*(sz-1)));
 }
 p.needsUpdate=true;
 geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}
const requests=new Map();
function loadModels(mode){
 const people=lakeResidentsFor(mode);
 if(!requests.has(mode)){
  requests.set(mode,Promise.all(people.map(async n=>{
   const r=await fetch(new URL('./assets/lake-'+n.asset+'.bin?v=lakeVariants1',import.meta.url));
   if(!r.ok)throw new Error('Could not load lake resident '+n.asset);
   const geometry=decodeLakeResident(await r.arrayBuffer());
   return mode===true?fitLakeHead(geometry,n.asset):geometry;
  })).catch(e=>{requests.delete(mode);throw e;}));
 }
 return requests.get(mode);
}
// Load the meshes only when the village scene is made. No title load waits on them.
const shadowShape=new T.CircleGeometry(1,16);
const shadowMaterial=new T.MeshBasicMaterial({color:0x303521,transparent:true,opacity:.22,depthWrite:false});
export function mountLakeResidents(world,height,soft,read=loadModels){
 const people=[];
 const mode=world.userData.lakeResidentMode??true;
 const ready=read(mode).then(meshes=>{
  for(const [i,n] of lakeResidentsFor(mode).entries()){
   const o=celActor(meshes[i],3,soft);
   o.name='lake-resident-'+n.asset;o.position.set(n.x,height(n.x,n.z),n.z);o.rotation.y=n.yaw;
   const shadow=new T.Mesh(shadowShape,shadowMaterial);
   shadow.rotation.x=-Math.PI/2;shadow.scale.set(n.child?.196:.255,n.child?.132:.17,1);
   shadow.position.set(n.x,o.position.y+.013,n.z);
   world.add(shadow,o);people.push({o,n,i});
  }
  return people.length;
 }).catch(e=>{console.error(e);return 0;});
 let prev=0;
 function update(t,hero){
  if(!hero)return;
  const blend=1-Math.exp(-6*Math.max(0,Math.min(t-prev,.08)));prev=t;
  for(const {o,n,i} of people){
   const dx=hero.x-n.x,dz=hero.z-n.z;
   const towards=Math.atan2(dx,dz)-n.yaw,delta=Math.atan2(Math.sin(towards),Math.cos(towards));
   const yaw=n.yaw+(Math.hypot(dx,dz)<2.0?Math.max(-.67,Math.min(.67,delta)):0);
   o.rotation.y+=Math.atan2(Math.sin(yaw-o.rotation.y),Math.cos(yaw-o.rotation.y))*blend;
   if(!soft)o.scale.y=1+.002*Math.sin(t*(2.1+i*.11)+i*2);
  }
 }
 return {ready,update};
}
