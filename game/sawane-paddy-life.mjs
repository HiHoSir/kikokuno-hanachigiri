import * as T from './assets/three.mjs';
import {bands,pathDistance} from './world.mjs?v=sawaneQuality1';

const TAU=2*Math.PI,MAX_PATCHES=2,NEAR2=4.7**2;
const STRIDER_SCALE=.55,TADPOLE_SCALE=.58;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};

// One stroke moves a short arc: reach ahead, push back, then glide and settle.
export function striderMotion(cycle){
 const whole=Math.floor(cycle),p=cycle-whole;
 const glide=smooth((p-.17)/.57);
 const a=(whole+glide)*TAU/6;
 const paddle=.70*smooth(p/.14)-1.62*smooth((p-.14)/.24)+.92*smooth((p-.39)/.28);
 const lift=.05*Math.sin(Math.PI*Math.min(1,p/.16))+.033*Math.sin(Math.PI*Math.min(1,Math.max(0,(p-.43)/.25)));
 return {x:.32*Math.sin(a),z:.21*Math.cos(a),angle:Math.atan2(.32*Math.cos(a),-.21*Math.sin(a)),paddle,lift};
}

const palette={strider:0x423828,legs:0x5c4c38,light:0xb6d5c5,tadpole:0x354d49,tail:0x57716b,back:0x47675d};
const C=Object.fromEntries(Object.entries(palette).map(([n,c])=>[n,new T.Color(c)]));

export function paddyLifeSites(ground,height){
 const picks=[];
 for(const [plot,b] of bands.entries()){
  const candidates=[];
  for(let x=b.x-b.w+.6;x<b.x+b.w-.6;x+=.35)
   for(let z=b.z-b.h+.42;z<b.z+b.h-.42;z+=.32){
    const p=ground(x,z);
    if(p.type!=='paddy'||p.i!==plot||!Number.isFinite(p.wet))continue;
    if(![-.65,-.325,0,.325,.65].every(dx=>[-.48,-.24,0,.24,.48].every(dz=>{
     const q=ground(x+dx,z+dz);
     return q.type==='paddy'&&q.i===plot&&height(x+dx,z+dz)<p.wet-.06;
    })))continue;
    candidates.push({x,z,y:p.wet,plot,dist:pathDistance(x,z)});
   }
  candidates.sort((a,b)=>a.dist-b.dist);
  const first=candidates[0];
  if(first){
   picks.push(first);
   const next=candidates.find(s=>s.dist<4.5&&Math.hypot(s.x-first.x,s.z-first.z)>2);
   if(next)picks.push(next);
  }
 }
 return picks;
}

function geometry(name){
 const p=[],color=[],sway=[];
 const tri=(a,b,c,t,weights=[0,0,0])=>{
  p.push(...a,...b,...c);sway.push(...weights);
  for(let i=0;i<3;i++)color.push(t.r,t.g,t.b);
 };
 const oval=(x,z,rx,rz,y,t,tip=.006,n=9,w=0)=>{
  for(let i=0;i<n;i++){
   const a=i*TAU/n,b=(i+1)*TAU/n;
   tri([x,y+tip,z],[x+rx*Math.cos(a),y,z+rz*Math.sin(a)],[x+rx*Math.cos(b),y,z+rz*Math.sin(b)],t,[w,w,w]);
  }
 };
 const leg=(a,b,w,t,wa,wb)=>{
  const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
  const edge=(v,s)=>[v[0]-s*dz*w/l,v[1],v[2]+s*dx*w/l];
  tri(edge(a,-1),edge(a,1),edge(b,-1),t,[wa,wa,wb]);tri(edge(a,1),edge(b,1),edge(b,-1),t,[wa,wb,wb]);
 };
 if(name==='strider'){
  oval(0,0,.032,.083,.020,C.strider,.017);oval(0,.075,.028,.033,.017,C.strider);
  for(const s of [-1,1]){
   for(const [z,x,k,end,drive] of [[.042,.117,.10,.142,.25],[.008,.213,.04,.091,1],[-.037,.186,-.051,-.113,.13]]){
    leg([s*.019,.021,z],[s*x,.023,k],.009,C.legs,0,drive*.56);
    leg([s*x,.023,k],[s*(x+.024),.002,end],.006,C.legs,drive*.56,drive);
    if(drive===1)oval(s*(x+.023),end,.014,.011,.003,C.light,.001,5,drive);
   }
  }
 }else{
  oval(0,.040,.045,.061,.005,C.tadpole,.006,10);
  oval(-.008,.053,.025,.026,.013,C.back,.002,7);
  const left=[[0,.005,-.009],[-.031,.004,-.047],[-.021,.004,-.098],[0,.003,-.143]];
  const right=[[.024,.005,-.009],[.027,.004,-.051],[.020,.004,-.100],left[3]];
  for(let i=0;i<3;i++){
   const a=i/3,b=(i+1)/3;
   tri(left[i],right[i],left[i+1],C.tail,[a,a,b]);if(i<2)tri(right[i],right[i+1],left[i+1],C.tail,[a,b,b]);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(color,3));
 g.setAttribute(name==='tadpole'?'tailWeight':'paddleWeight',new T.Float32BufferAttribute(sway,1));
 return g;
}

export function addSawanePaddyLife(scene,{ground,height}){
 const sites=paddyLifeSites(ground,height),clock={value:0},pose=new T.Object3D();
 const skin=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const feet=new T.InstancedBufferAttribute(new Float32Array(MAX_PATCHES*2),2).setUsage(T.DynamicDrawUsage);
 skin.customProgramCacheKey=()=> 'sawane-strider-paddle';
 skin.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 instancePaddle; attribute float paddleWeight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.z += instancePaddle.x * paddleWeight * .137;
   transformed.y += instancePaddle.y * paddleWeight;
   transformed.x *= 1.0 - abs(instancePaddle.x) * paddleWeight * .16;
  `);
 };
 const submerged=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:false,opacity:1,depthWrite:true});
 submerged.customProgramCacheKey=()=> 'sawane-tadpole-wiggle';
 submerged.onBeforeCompile=s=>{
  s.uniforms.paddyLifeClock=clock;
  s.vertexShader='uniform float paddyLifeClock; attribute float tailWeight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float beat = paddyLifeClock*10.0+instanceMatrix[3].x*6.8+instanceMatrix[3].z*5.6;
   transformed.x += sin(beat-tailWeight*2.4)*tailWeight*.037;
  `);
 };
 const striderGeo=geometry('strider');striderGeo.setAttribute('instancePaddle',feet);
 const striders=new T.InstancedMesh(striderGeo,skin,MAX_PATCHES);
 const tadpoles=new T.InstancedMesh(geometry('tadpole'),submerged,3*MAX_PATCHES);
 striders.name='sawane-water-striders';tadpoles.name='sawane-tadpoles';
 for(const obj of [striders,tadpoles]){
  obj.visible=false;obj.count=0;obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(obj);
 }
 function place(obj,index,x,y,z,theta,scale){
  pose.position.set(x,y,z);pose.rotation.y=theta;pose.scale.setScalar(scale);pose.updateMatrix();obj.setMatrixAt(index,pose.matrix);
 }
 return (t,hero)=>{
  let first=-1,second=-1,best=NEAR2,next=NEAR2;
  if(hero)for(const [i,s] of sites.entries()){
   const d2=(s.x-hero.x)**2+(s.z-hero.z)**2;
   if(d2<best){next=best;second=first;best=d2;first=i;}
   else if(d2<next){next=d2;second=i;}
  }
  const count=first<0?0:second<0?1:2;
  striders.count=count;tadpoles.count=3*count;
  striders.visible=tadpoles.visible=count>0;
  if(!count)return;
  clock.value=t;
  for(let i=0;i<count;i++){
   const index=i===0?first:second,s=sites[index];
   const stroke=striderMotion(t*.91+index*.417+.18);
   feet.setXY(i,stroke.paddle,stroke.lift);
   place(striders,i,s.x+stroke.x,s.y+.014,s.z+stroke.z,stroke.angle,STRIDER_SCALE);
   for(let j=0;j<3;j++){
    const phase=t*(1.24+j*.08)+index*1.1+j*2.08;
    const x=s.x+.30*Math.sin(phase)+.07*Math.cos(j*TAU/3),z=s.z+.22*Math.cos(phase-.23)+.063*Math.sin(j*TAU/3);
    // The water now transmits the actual submerged geometry.
    place(tadpoles,i*3+j,x,Math.max(height(x,z)+.015,s.y-.040),z,Math.atan2(.30*Math.cos(phase),-.22*Math.sin(phase-.23)),TADPOLE_SCALE*(.81+j*.07));
   }
  }
  feet.needsUpdate=true;striders.instanceMatrix.needsUpdate=true;tadpoles.instanceMatrix.needsUpdate=true;
 };
}
