import {registerNpcFacing,npcFacingYaw} from './npc-conversation.mjs?v=npcShared1';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
import * as T from './assets/three.mjs';
import {LAKE_PATROL,loadResidentWalk,loadResidentIdle,applyResidentIdle,startPatrol,createPatrolPacer,walkDeformer} from './lake-resident-walk.mjs?v=lakeDoorSpace1';
import {celActor} from './character-cel.mjs?v=contactGrade1';

export const FISHER_POS=Object.freeze({x:-1.94,z:-29,r:1.25});
const roles=[
 {...FISHER_POS,id:'hamlet',asset:'fisher-indigo',previousAsset:'fisherman',yaw:.49,approach:{x:-.97,z:-28.65}},
 {x:.19,z:-32.20,r:1.15,id:'tea-dyer',asset:'dyer-rust',previousAsset:'tea-dyer',yaw:-.81,approach:{x:-.71,z:-31.85}},
 {x:-7.38,z:-6.70,r:1.08,id:'shore-boy',asset:'shore-boy',yaw:.74,child:true,approach:{x:-6.48,z:-6.42}},
 {x:-5.14,z:-24.02,r:1.08,id:'errand-girl',asset:'errand-girl',yaw:.78,child:true,approach:{x:-4.23,z:-23.76}}
];
export const LAKE_RESIDENTS=Object.freeze(roles.map(n=>Object.freeze({...n,approach:Object.freeze(n.approach)})));
const previousResidents=Object.freeze(LAKE_RESIDENTS.filter(n=>!n.child).map(n=>Object.freeze({...n,asset:n.previousAsset??n.asset})));
const millWorker=Object.freeze({x:-3,z:-20.70,r:1.15,id:'waterwheel-worker',asset:'mill-keeper',geometryAsset:'fisher-indigo',yaw:-.54,approach:Object.freeze({x:-3.86,z:-20.36})});
const activeResidents=Object.freeze([...LAKE_RESIDENTS,millWorker]);
export const lakeResidentsFor=mode=>mode===true?activeResidents:mode==='previous'?previousResidents:mode?LAKE_RESIDENTS:[LAKE_RESIDENTS[0]];
export const residentPlantingAnchors=mode=>lakeResidentsFor(mode).flatMap(person=>{
 const target=mode===true?LAKE_PATROL[person.id]?.end:null;
 return target?[person,{x:(person.x+target.x)*.5,z:(person.z+target.z)*.5},target]:[person];
});
export function residentTarget(p,expanded=false,positions){
 let best=null,d=Infinity;
 for(const n of lakeResidentsFor(expanded)){
  const at=positions?positions.get(n.id):n;if(!at)continue;
  const k=Math.hypot(p.x-at.x,p.z-at.z);
  if(k<n.r&&k<d){best=n;d=k;}
 }
 return best;
}
const casual=Object.freeze({
 'waterwheel-worker':Object.freeze({who:'水車番',lines:Object.freeze([
  '軸は直したんだがなあ。水だけは、いくら手を入れても言うことをきかん。',
  '水車の手前で、水面に浮かんだ葉を見てみな。何か変だと分かる。'
 ])}),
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

});
const restoredTalk=Object.freeze({
 'waterwheel-worker':{who:'水車番',lines:['ようやく、いつもの向きに水車が回りだしたよ。','沢の水を受け取るばかりじゃなく、これからは淵にも流れを通すことにする。']},
 'shore-boy':{who:'湖辺の男の子',lines:['見て！ 小魚がまた橋の下に戻ってきたよ。']},
 'tea-dyer':{who:'布染めの里人',lines:['桟橋もいつもの高さまで水が戻ったね。','今日は漁の人たちも茶店に帰ってくるねえ。']}
});
export const residentTalk=(id,restored=false)=>(restored?restoredTalk[id]:null)??casual[id]??null;

const srgb=Array.from({length:256},(_,i)=>{const f=i/255;return f<=.04045?f/12.92:((f+.055)/1.055)**2.4;});
function residentNormals(g){
 g.computeVertexNormals();
 // UV seams split texture coordinates, not the smooth shading at those points.
 if(!g.hasAttribute('uv'))return;
 const pos=g.getAttribute('position'),normal=g.getAttribute('normal'),groups=new Map();
 const keys=new Array(pos.count);
 for(let i=0;i<pos.count;i++){
  const key=[pos.getX(i),pos.getY(i),pos.getZ(i)].join('/');
  let group=groups.get(key);
  if(!group){group=[0,0,0];groups.set(key,group);}
  group[0]+=normal.getX(i);group[1]+=normal.getY(i);group[2]+=normal.getZ(i);keys[i]=group;
 }
 for(let i=0;i<pos.count;i++){
  const [x,y,z]=keys[i],len=Math.hypot(x,y,z)||1;
  normal.setXYZ(i,x/len,y/len,z/len);
 }
 normal.needsUpdate=true;
}
export function decodeLakeResident(buffer){
 const view=new DataView(buffer);
 if(view.byteLength<12)throw new Error('Missing resident mesh header');
 const kind=view.getUint32(0),textured=kind===0x4c4e4332;
 if(!textured&&kind!==0x4c4e4331)throw new Error('Missing resident mesh header');
 const stride=textured?10:16,n=view.getUint32(4,true),k=view.getUint32(8,true),at=12+n*stride;
 if(!n||n>65535||!k||k%3||at+2*k!==view.byteLength)throw new Error('Invalid resident mesh length');
 const p=new Float32Array(n*3),appearance=new Float32Array(n*(textured?2:3)),indices=new Uint16Array(k);
 for(let i=0;i<n;i++){
  const base=12+i*stride;
  for(let c=0;c<3;c++){
   const value=textured?view.getInt16(base+c*2,true)/8192:view.getFloat32(base+c*4,true);
   if(!Number.isFinite(value)||Math.abs(value)>3)throw new Error('Invalid resident vertex');
   p[3*i+c]=value;
   if(!textured)appearance[3*i+c]=srgb[view.getUint8(base+12+c)];
  }
  if(textured)for(let c=0;c<2;c++)appearance[2*i+c]=view.getUint16(base+6+c*2,true)/65535;
 }
 for(let i=0;i<k;i++){
  const v=view.getUint16(at+2*i,true);
  if(v>=n)throw new Error('Invalid resident index');
  indices[i]=v;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute(textured?'uv':'color',new T.BufferAttribute(appearance,textured?2:3));
 g.setIndex(new T.BufferAttribute(indices,1));residentNormals(g);g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}
// The approved field model is the scale reference. Each threshold is fitted
// to the neck on the unchanged mesh, not to its overall bounding-box ratio.
const headFits=Object.freeze({
 'fisher-indigo':[1.125,1.225,1.035,1.087,1.065,.01],
 'dyer-rust':[1.065,1.150,1.053,1.095,1.065,0],
 'shore-boy':[.775,.858,1.04,1.073,1.062,.005],
 'errand-girl':[.764,.837,1.025,1.07,1.055,0]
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
 residentNormals(geometry);geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}

// The fisher keeps his adopted mesh/UVs; this pose-space finish is specific
// to lake-fisher-indigo-uv.bin, not a new male base or a walk-rig transform.
const smoothRange=(lo,hi,value)=>{
 const t=Math.min(1,Math.max(0,(value-lo)/(hi-lo)));
 return t*t*(3-2*t);
};
const peak=(lo,mid,hi,value)=>smoothRange(lo,mid,value)*(1-smoothRange(mid,hi,value));
function fitFisherFace(geometry){
 const points=geometry.getAttribute('position');
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
  if(y<.975)continue;
  const ax=Math.abs(x-.006);
  const head=smoothRange(1.095,1.215,y),face=smoothRange(.024,.105,z);
  const jaw=peak(1.135,1.183,1.248,y)*face;
  const cheeks=peak(1.175,1.222,1.274,y)*face;
  const middle=peak(1.181,1.238,1.313,y)*face;
  const brow=peak(1.252,1.298,1.343,y)*face*peak(.017,.07,.125,ax);
  const nose=peak(1.205,1.245,1.293,y)*face*(1-smoothRange(.012,.046,ax));
  const cheekSide=smoothRange(.045,.108,ax);
  const neckShoulder=peak(1.005,1.126,1.205,y);
  points.setXYZ(i,
   .006+(x-.006)*(1+.105*head+.18*jaw*(.58+.42*cheekSide)-.045*cheeks),
   y-.026*neckShoulder-.038*jaw-.021*middle-.009*brow,
   z*(1+.153*head)+.016*nose+.008*jaw*(1-cheekSide));
 }
 points.needsUpdate=true;
 residentNormals(geometry);geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}
export function prepareLakeResidentGeometry(geometry,asset,mode){
 if(mode===true&&asset==='fisher-indigo')return fitFisherFace(geometry);
 return mode===true||mode==='prior-face'?fitLakeHead(geometry,asset):geometry;
}
export async function loadLakeResidentModel(n,mode=true){
 const textured=mode!=='previous';
 const asset=n.geometryAsset??n.asset, root='./assets/lake-'+asset;
 const [r,texture,idleOffsets]=await Promise.all([
  fetch(new URL(root+(textured?'-uv.bin?v=lakeSurface1':'.bin?v=lakeVariants1'),import.meta.url)),
  textured?new T.TextureLoader().loadAsync(new URL('./assets/lake-'+n.asset+'.webp?v='+(n.geometryAsset?'lakeWalk1':'lakeSurface1'),import.meta.url).href):null,
  mode===true?loadResidentIdle(asset):null
 ]);
 if(!r.ok)throw new Error('Could not load lake resident '+n.asset);
 const geometry=decodeLakeResident(await r.arrayBuffer());
 if(texture)texture.colorSpace=T.SRGBColorSpace;
 prepareLakeResidentGeometry(geometry,asset,mode);
 if(idleOffsets){applyResidentIdle(geometry,idleOffsets);residentNormals(geometry);}
 return {geometry,texture,idleOffsets};
}
const requests=new Map();
function loadModels(mode){
 const people=lakeResidentsFor(mode);
 if(!requests.has(mode)){
  requests.set(mode,Promise.allSettled(people.map(async n=>{
   return loadLakeResidentModel(n,mode);
  })).then(results=>results.map(r=>{if(r.status==='fulfilled')return r.value;console.warn(r.reason);return null;})));
 }
 return requests.get(mode);
}
// Load the meshes only when the village scene is made. No title load waits on them.
export function mountLakeResidents(world,height,soft,read=loadModels){
 const people=[],positions=new Map(),pacer=createPatrolPacer();
 const mode=world.userData.lakeResidentMode??true;
 const ready=read(mode).then(meshes=>{
  for(const [i,n] of lakeResidentsFor(mode).entries()){
   if(!meshes[i])continue;
   const {geometry:base,texture,idleOffsets}=meshes[i];
   // The cached model is neutral; animation must not mutate it for the next visit.
   const geometry=base.clone();
   const o=celActor(geometry,3,soft,null,texture);
   o.name='lake-resident-'+n.asset;o.position.set(n.x,height(n.x,n.z),n.z);o.rotation.y=n.yaw;
   const shadow=makeContactShadow(n.child?.22:.30,n.child?.15:.20,soft);
   placeContactShadow(shadow,n.x,n.z,o.position.y,height);
   const patrol=mode===true?startPatrol(n):null;
   world.add(shadow,o);people.push({o,n,i,shadow,patrol,geometry,idleOffsets,deform:null,loading:false,weight:0,elapsed:0});
   positions.set(n.id,patrol??n);registerNpcFacing(world,n.id,o,()=>patrol?.yaw??n.yaw);
  }
  return people.length;
 }).catch(e=>{console.error(e);return 0;});
 let prev=null;
 function update(t,hero,canStep,active=false,paused=false){
  if(!hero)return;
  const dt=Math.max(0,Math.min(prev===null?0:t-prev,.085));prev=t;
  pacer.tick(dt);
  for(const a of people){
   const {o,n,i,patrol,shadow,geometry}=a;
   let x=patrol?.x??n.x,z=patrol?.z??n.z,range=Math.hypot(hero.x-x,hero.z-z);
   if(patrol&&active&&range<12&&!a.loading){
    a.loading=true;
    loadResidentWalk(n.geometryAsset??n.asset).then(clip=>{a.deform=walkDeformer(geometry,clip,a.idleOffsets);}).catch(e=>console.warn(e));
   }
   if(patrol&&a.deform&&active&&range<12){
    pacer.step(patrol,dt,hero,canStep,paused);
    x=patrol.x;z=patrol.z;
   }else if(patrol)patrol.travel=0;
   const wanted=patrol?.yaw??n.yaw;
   range=Math.hypot(hero.x-x,hero.z-z);
   // Standalone studies retain ambient greeting; main uses the shared registry.
   if(!world.userData.npcFacingManaged)o.rotation.y=npcFacingYaw(o.rotation.y,wanted,{x,z},hero,!patrol?.travel&&range<1.65,dt);
   if(patrol){
    if(x!==o.position.x||z!==o.position.z){
     o.position.set(x,height(x,z),z);placeContactShadow(shadow,x,z,o.position.y,height);
    }
    if(a.deform){
     const old=a.weight,goal=patrol.travel>0?1:0;
     a.weight=goal?Math.min(1,old+dt*6):Math.max(0,old-dt*6);
     a.elapsed+=dt;
     if((a.elapsed>=.051&&a.weight>0)||(old>0&&a.weight===0)){
      a.deform(patrol.phase,a.weight);a.elapsed=0;
     }
    }
   }else if(!soft)o.scale.y=1+.002*Math.sin(t*(2.1+i*.11)+i*2);
  }
 }
 const blocks=(ax,az,x,z,r=.16,policy=null)=>{
  const feet=policy?Math.min(r,policy.footRadius):r;
  for(const [id,{x:px,z:pz}] of positions){
   const d=(x-px)**2+(z-pz)**2;
   if(d<(feet+.22)**2&&d<=(ax-px)**2+(az-pz)**2&&!policy?.npcContact?.(id))return true;
  }
  return false;
 };
 return {ready,positions,update,blocks};
}
