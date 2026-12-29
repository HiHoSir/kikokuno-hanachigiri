// A solid antique mirror with a single painted reflection, not a humanoid
// rig. The portrait's real map and UVs are also readable by paint3d's CPU path.
import * as T from './assets/three.mjs';
import {mergeGeometries} from './assets/gltf/BufferGeometryUtils.mjs';
import {actorLightProfile,makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {enemyMotionPhase} from './enemy-models.mjs?v=yokaiTwoMetres1';
import {ENEMY_SIZES} from './enemy-sizes.mjs?v=yokaiTwoMetres1';

const N=64,midY=.94,outerX=.59,outerY=.80,innerX=.466,innerY=.697;
const C=v=>new T.Color(v),TAU=Math.PI*2;
const gold=0xcda36b,patina=0x66503a,dark=0x473a2e;
function bandGeometry(){
 // From the inside bead, across the decorated front, to the rolled rim and
 // all the way across the real bronze side to the recessed back.
 const profile=[
  [innerX,innerY,.066,0x70452c],[.473,.704,.096,0xe2bb79],[.482,.713,.099,0xc49a57],
  [.490,.721,.088,0x64513c],[.555,.765,.087,0x665540],[.568,.778,.104,0xca9e60],
  [.580,.790,.098,0xe0b474],[outerX,outerY,.076,0xa47a44],[outerX,outerY,-.063,0x765134],
  [.582,.791,-.085,0xa37746],[.565,.778,-.097,0x584432]
 ];
 const positions=[],colors=[],idx=[];
 for(let j=0;j<profile.length;j++){
  const [rx,ry,z,base]=profile[j];
  for(let i=0;i<N;i++){
   const a=i/N*TAU,c=C(base);
   c.multiplyScalar(.93+.055*Math.cos(a*13+j*.67)+.035*Math.sin(a*47+j*1.8));
   positions.push(rx*Math.cos(a),midY+ry*Math.sin(a),z);colors.push(c.r,c.g,c.b);
  }
 }
 for(let j=0;j<profile.length-1;j++)for(let i=0;i<N;i++){
  const a=j*N+i,b=j*N+(i+1)%N,d=(j+1)*N+i,c=(j+1)*N+(i+1)%N;
  idx.push(a,d,c,a,c,b);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}
function ovalDisc(rx,ry,z,back=false,rings=6){
 const p=[0,midY,z],uv=[.5,.5],idx=[];
 for(let j=1;j<=rings;j++)for(let i=0;i<N;i++){
  const a=TAU*i/N,r=j/rings,x=r*Math.cos(a),y=r*Math.sin(a);
  p.push(rx*x,midY+ry*y,z);uv.push(.5+x*.5,.5+y*.5);
 }
 const tri=(a,b,c)=>idx.push(...(back?[a,c,b]:[a,b,c]));
 for(let i=0;i<N;i++)tri(0,1+i,1+(i+1)%N);
 for(let j=1;j<rings;j++)for(let i=0;i<N;i++){
  const a=1+(j-1)*N+i,b=1+(j-1)*N+(i+1)%N,d=1+j*N+i,c=1+j*N+(i+1)%N;
  tri(a,d,c);tri(a,c,b);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function ornamentGeometry(){
 const parts=[];
 const painted=(g,tint)=>{const c=C(tint),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b;}g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g);};
 const basis=a=>{
  const cx=.529*Math.cos(a),cy=midY+.750*Math.sin(a),tx=-.529*Math.sin(a),ty=.750*Math.cos(a),len=Math.hypot(tx,ty);
  return (u,v,z=.107)=>new T.Vector3(cx+u*tx/len+v*ty/len,cy+u*ty/len-v*tx/len,z);
 };
 const curve=(at,pts,r=.006,tint=gold)=>{
  const points=pts.map(([u,v,z])=>at(u,v,z??.108));
  const path=new T.CatmullRomCurve3(points);
  painted(new T.TubeGeometry(path,Math.max(8,Math.ceil(pts.length*.95)),r,5,false),tint);
 };
 function petal(at,u,v,sx,sy,theta=0,tint=gold,z=.111){
  const where=at(u,v,z),t=at(u+.001*Math.cos(theta),v+.001*Math.sin(theta),z).sub(where);
  const g=new T.SphereGeometry(1,8,4);g.scale(sx,sy,.009);g.rotateZ(Math.atan2(t.y,t.x));g.translate(where.x,where.y,where.z);painted(g,tint);
 }
 const cloud=a=>{
  const at=basis(a);
  for(const [u,v,rx,ry] of [[-.06,-.003,.051,.035],[.005,.009,.060,.045],[.066,-.008,.051,.032]])petal(at,u,v,rx,ry,0,0x896945,.099);
  // Three cloud curls and flowing tails in raised, polished bronze.
  for(const [u,v,r] of [[-.068,-.002,.041],[.005,.008,.046],[.068,-.007,.035]]){
   const points=Array.from({length:22},(_,i)=>{const t=i/21,a=t*TAU*1.05+.2,rr=r*(1-.76*t);return [u+rr*Math.cos(a),v+rr*.75*Math.sin(a),.113];});
   curve(at,points,.0065,0xe1b975);
  }
  curve(at,[[-.142,-.021],[-.095,-.032],[-.035,-.022],[.028,-.025],[.106,-.032],[.143,-.008]],.0052);
 };
 for(const a of [Math.PI/2,-Math.PI/2,0,Math.PI])cloud(a);
 for(let i=0;i<8;i++){
  const a=(i+.5)*TAU/8,at=basis(a);
  for(let j=0;j<2;j++)curve(at,[[-.12,-.025+j*.022],[-.065,-.032+j*.022],[.01,-.010+j*.020],[.081,-.025+j*.019],[.12,-.010+j*.016]],.0045,0xb9915b);
 }
 for(const a of [.34,Math.PI-.34,-.36,Math.PI+.36]){
  const at=basis(a);
  for(let i=0;i<5;i++){const t=i/5*TAU;petal(at,.024*Math.cos(t),.024*Math.sin(t),.023,.012,t,0xcfad75);}
  petal(at,0,0,.012,.012,0,0xf0cb84,.126);
 }
 for(const a of [.72,Math.PI-.72,-.75,Math.PI+.75])petal(basis(a),0,0,.012,.012,0,0xe1b875);
 const out=mergeGeometries(parts);parts.forEach(g=>g.dispose());return out;
}

// The reverse is a solid bronze mirror back, not a duplicate portrait.
function backEngraving(){
 const pieces=[];
 function loop(rx,ry,z,sides){
  const ring=new T.TorusGeometry(1,.015,4,sides);ring.scale(rx,ry,.62);ring.translate(0,midY,z);pieces.push(ring);
 }
 loop(.491,.674,-.105,40);loop(.153,.153,-.110,24);
 for(let i=0;i<5;i++){
  const t=i/5*TAU,g=new T.SphereGeometry(1,6,4);g.scale(.068,.025,.010);g.rotateZ(t);g.translate(.073*Math.cos(t),midY+.073*Math.sin(t),-.110);pieces.push(g);
 }
 const g=mergeGeometries(pieces);pieces.forEach(p=>p.dispose());return g;
}

export function createMirrorSpirit({texture,release=()=>{},soft=false}){
 const root=new T.Group(),body=new T.Group();root.name='opponent-mirrorSpirit';body.name='mirror-body';
 const shadow=makeContactShadow(...ENEMY_SIZES.mirrorSpirit.shadow,soft);
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.24,side:T.DoubleSide,alphaHash:true});
 const rearMat=new T.MeshStandardMaterial({color:0xb28b58,roughness:.59,metalness:.15,side:T.DoubleSide,alphaHash:true});
 const backMat=new T.MeshStandardMaterial({color:patina,roughness:.72,metalness:.15,side:T.DoubleSide,alphaHash:true});
 const faceMat=new T.MeshBasicMaterial({map:texture,color:0xffffff,alphaHash:true,side:T.FrontSide,toneMapped:false});
 const frame=new T.Mesh(bandGeometry(),metal);frame.name='mirror-bronze-frame';
 const back=new T.Mesh(ovalDisc(.568,.780,-.096,true,1),backMat);back.name='mirror-metal-back';
 const rear=new T.Mesh(backEngraving(),rearMat);rear.name='mirror-back-engraving';
 const relief=new T.Mesh(ornamentGeometry(),metal);relief.name='mirror-raised-ornaments';
 const reflection=new T.Mesh(ovalDisc(innerX,innerY,.075),faceMat);reflection.name='mirror-reflection';
 const faceUV=reflection.geometry.attributes.uv,baseUV=Array.from(faceUV.array);
 for(const o of [frame,back,rear,relief,reflection]){o.userData.inkForm=2;body.add(o);}
 root.add(shadow,body);
 let flashNow=0,disposed=false,viewYaw=0,motionYaw=0;
 reflection.onBeforeRender=(_renderer,scene)=>{
  const color=actorLightProfile(scene.userData.actorEnvironment);
  faceMat.color.setRGB(color[0],color[1]*(1-.25*flashNow),color[2]*(1-.28*flashNow));
 };
 function update({time=0,lift=0,squash=0,flash=0,reveal=1,groundHeight,motion}={}){
  if(disposed)return;
  root.visible=reveal>.02;flashNow=flash;
  const still=Boolean(motion?.reduced),t=still?0:time,phase=motion?enemyMotionPhase('mirrorSpirit',motion):null,attack=phase!==null;
  const thrust=attack?.065*Math.sin(Math.PI*phase):0;
  body.position.y=lift+.014+.032*Math.sin(t*1.85);
  body.rotation.z=.015*Math.sin(t*1.48)+(attack?.032:0);
  motionYaw=.047*Math.sin(t*1.24)+thrust;body.rotation.y=viewYaw+motionYaw;
  body.scale.set(1+.035*squash,1-.035*squash,1);
  for(let i=0;i<faceUV.count;i++){
   const u=baseUV[i*2],v=baseUV[i*2+1],r=Math.hypot((u-.5)*2,(v-.5)*2),fade=Math.max(0,1-r);
   faceUV.setXY(i,u+.0067*fade*Math.sin(v*24-t*1.8),v+.0045*fade*Math.cos(u*19+t*1.4));
  }
  faceUV.needsUpdate=true;
  faceMat.color.setRGB(1,1-.25*flashNow,1-.28*flashNow);
  metal.color.setRGB(1,1-.18*flashNow,1-.23*flashNow);
  backMat.color.copy(C(patina)).multiplyScalar(1-.11*flashNow);
  for(const o of body.children){o.userData.reveal=reveal;o.material.opacity=reveal;}
  placeContactShadow(shadow,root.position.x,root.position.z,root.position.y,groundHeight,true);
  shadow.material.opacity=shadow.userData.contact.baseOpacity*reveal*.64/(1+3*(lift+.16));
  root.userData.motion=attack?'attack':'idle';
 }
 update();
 return {root,modelId:'mirrorSpirit',update,faceOpponent(target){root.rotation.y=Math.atan2(target.x-root.position.x,target.z-root.position.z);shadow.rotation.y=-root.rotation.y;viewYaw=0;body.rotation.y=motionYaw;},
 // This creature is a floating mirror: turn the solid frame enough that
 // the fixed combat camera does not only see its narrow edge. Retain a
 // visible obliqueness and its genuine metal back when viewed from behind.
 updateView(camera){
  const dx=camera.x-root.position.x,dz=camera.z-root.position.z;
  if(Math.hypot(dx,dz)<1e-5)return 'oblique';
  const delta=Math.atan2(Math.sin(Math.atan2(dx,dz)-root.rotation.y),Math.cos(Math.atan2(dx,dz)-root.rotation.y)),a=Math.abs(delta);
  const fade=Math.max(0,Math.min(1,(Math.PI-a)/(.25*Math.PI)));
  viewYaw=Math.sign(delta)*Math.min(.96,Math.max(0,a-.66))*fade;
  body.rotation.y=viewYaw+motionYaw;
  return a>2.35?'back':a>.66?'oblique':'front';
 },dispose(){
  if(disposed)return;disposed=true;body.traverse(o=>o.geometry?.dispose());metal.dispose();backMat.dispose();rearMat.dispose();faceMat.dispose();shadow.geometry.dispose();shadow.material.dispose();root.clear();release();
 }};
}
