// Site-specific sacred forms. All geometry is placed in the shared 3D world,
// with no screen overlay, light bake, or additional render pass.
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData,placeLibrary,inkRockLibrary} from './ink-props.mjs?v=rockPaint1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=rockPaint1';
import {makeFieldVolume} from './field-tree-volume.mjs?v=rockPaint1';
import {createRegionalWater,updateRegionalWater} from './sawane-water-surface.mjs?v=waterPresence2';
import {SHRINE_SIDE_SPRINGS,SHRINE_SACRED_TREES,shrineHeight} from './tenyo-sanctum.mjs?v=bridgeVillageSeparate1';

const C=n=>new T.Color(n),rnd=(i,j)=>{const p=Math.sin(i*61.7+j*53.87)*43758.545;return p-Math.floor(p);};
const mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const v=(x,y,z)=>new T.Vector3(x,y,z);
const quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
function mesh(g,name,material){const m=new T.Mesh(geometryFor(g),material);m.name=name;return m;}
const basic=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function rope(group,curve,length,radius,twists){
 // Three individually spiraled strands make the braided straw; the central
 // strand is tapered toward ties, not one featureless smooth cylinder.
 const steps=Math.max(24,Math.ceil(length*25)),sides=8,geo=meshData();
 const shades=[C(0xbca476),C(0xd7c494),C(0x9b8258)];
 for(let strand=0;strand<3;strand++){
  const point=(i,j)=>{
   const t=i/steps,center=curve(t),a=t*twists*TAU+strand*TAU/3;
   const axis=curve(Math.min(1,t+.002)).sub(curve(Math.max(0,t-.002))).normalize();
   const up=Math.abs(axis.y)>.85?v(1,0,0):v(0,1,0),u=up.cross(axis).normalize(),w=axis.clone().cross(u),thick=radius*(.61+.39*Math.sin(t*Math.PI)**.7);
   const r=thick*.58,theta=j/sides*TAU;
   return center.addScaledVector(u,Math.cos(a)*thick*.56+Math.cos(theta)*r).addScaledVector(w,Math.sin(a)*thick*.56+Math.sin(theta)*r).toArray();
  };
  for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
   quad(geo,point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),shades[strand].clone().multiplyScalar(.86+.17*Math.sin(j*1.7+i*.42)**2));
  }
 }
 group.add(mesh(geo,'braided-straw',basic));
}
function shide(group,x,y,z,size,tilt=0){
 // Folded zig-zag paper, not a white rectangular pennant.
 const g=meshData(),p=[[-.20,0],[.19,0],[.19,-.22],[.39,-.22],[.39,-.45],[.05,-.45],[.05,-.67],[-.30,-.67],[-.30,-.45],[-.12,-.45],[-.12,-.23],[-.20,-.23]];
 const points=p.map(([X,Y],i)=>[X*size,Y*size,(i%3===0?.027:-.017)*size]);
 // Fold as three staggered connected sections, each slightly opposing in depth.
 quad(g,points[0],points[1],points[2],points[11],C(0xf5ecd9));
 quad(g,points[11],points[3],points[4],points[9],C(0xdcded0));
 quad(g,points[9],points[5],points[6],points[7],C(0xf9f0dc));
 const m=mesh(g,'folded-shide',basic);
 m.position.set(x,y,z);m.rotation.y=tilt;group.add(m);return m;
}
export function mountGateRope(scene,gate){
 const group=new T.Group();group.name='tenyo-shimenawa-'+gate.id;scene.add(group);
 const water=gate.id==='water',r=water?.078:.065,half=gate.post-.03,base=water?3.42:2.60,sag=water?.22:.14,z=gate.z-.16;
 const path=t=>v(mix(-half,half,t),base-sag*Math.sin(t*Math.PI),z+.018*Math.sin(t*TAU));
 rope(group,path,half*2,r,water?18:14);
 const paper=[];
 for(let i=0;i<(water?5:3);i++){
  const t=(i+1)/(water?6:4),p=path(t),size=water?.46:.36;
  paper.push(shide(group,p.x,p.y-r*.60,p.z+.025,size,(i%2?-.12:.09)));
  // Straw tassels between the white papers.
  const a=path(Math.min(.94,t+.062));const tail=t=>v(a.x+.025*Math.sin(t*3),a.y-t*(water?.24:.15),a.z+.04*t);
  rope(group,tail,.24,r*.27,2.5);
 }
 return t=>paper.forEach((m,i)=>{m.rotation.x=.05*Math.sin(t*1.1+i*.7);m.rotation.z=.035*Math.sin(t*.91+i*1.7);});
}
function ringRope(group,x,y,z,rx,rz,r,twists,shides=3){
 const curve=t=>v(x+rx*Math.cos(t*TAU),y+.045*Math.sin(t*TAU-1),z+rz*Math.sin(t*TAU));
 rope(group,curve,TAU*Math.max(rx,rz),r,twists);
 for(let i=0;i<shides;i++){const a=Math.PI+i*Math.PI/(shides+1),p=curve(a/TAU);shide(group,p.x,p.y-r*.75,p.z-.015,.44,a+Math.PI/2);}
}
export function sacredTreePlacements(){
 return SHRINE_SACRED_TREES.map((q,i)=>({...q,kind:'cedar',y:shrineHeight(q.x,q.z)-.035,sx:q.sy*.73,sz:q.sy*.73,tone:.82+i*.03}));
}
export function addSacredCedars(scene,soft,trees){
 const group=new T.Group();group.name='tenyo-sacred-cedars';scene.add(group);
 const wood=regionalWoodland(trees,scene.userData.regionalTreeAtlas,'tenyo-old-cedars',{height:shrineHeight,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:()=>0,volumeBudget:2});
 if(wood)group.add(wood);else{const form=makeFieldVolume(trees,shrineHeight,'tenyo-old-cedars',null);group.add(form.mesh);}
 for(const q of trees){
  // Lower trunk width comes from the same cedar volume (0.049 * height).
  const h=q.sy,rad=h*.047;
  ringRope(group,q.x,q.y+1.24,q.z,rad*.94,rad*.91,.063,14,4);
 }
}
export function addSacredIwakura(scene,soft){
 const group=new T.Group();group.name='tenyo-sacred-iwakura';scene.add(group);
 const x=-3.10,z=-.85,y=-.44,rocks=[
  {kind:'moss',x,z,y:y-.05,sx:1.16,sy:2.2,sz:.92,angle:.21,tone:.88},
  {kind:'bank',x:x-.66,z:z+.23,y:y-.16,sx:.74,sy:.96,sz:.70,angle:1.63,tone:.94},
  {kind:'moss',x:x+.66,z:z-.20,y:y-.06,sx:.49,sy:.66,sz:.53,angle:2.51,tone:.97}
 ];
 group.add(placeLibrary(inkRockLibrary(),rocks,soft,'tenyo-sacred-rock-mass'));
 ringRope(group,x,y+.92,z,.98,.70,.069,18,3);
}
export function groundedRockY(x,z,rx,rz){
 let low=shrineHeight(x,z);for(let i=0;i<8;i++){const a=i*TAU/8;low=Math.min(low,shrineHeight(x+rx*.66*Math.cos(a),z+rz*.66*Math.sin(a)));}return low;
}
export function placeRavineRocks(rocks){
 // Water-worn rocks cluster at the real bank line, rather than tall spikes.
 for(const side of [-1,1])for(let i=0;i<23;i++){
  const z=-9+i*.8+(rnd(i,side)-.5)*.42;
  const x=side*(5.5+.66*Math.sin(z*.39+side)+.22*rnd(i,side+9));
  const k=.55+.68*rnd(i,side+3),y=groundedRockY(x,z,k*1.28,k);
  rocks.push({kind:i%3===0?'bank':'moss',x,z,y:y-.35*k,sx:k*1.28,sy:k*.75,sz:k,angle:rnd(i,27)*TAU,tone:.83+.14*rnd(i,32)});
  if(i%2===0){const X=x-side*.65,Z=z+.19,k=.32+.40*rnd(i,19);rocks.push({kind:'moss',x:X,z:Z,y:groundedRockY(X,Z,k,k*.92)-.12,sx:k,sy:k*.72,sz:k*.92,angle:rnd(i,74)*TAU,tone:.86});}
 }
}
export function addSpringBedrock(scene){
 // Continuous layered rock mass from pool bottom to spring source.
 const g=meshData(),moss=meshData();
 for(const [i,f] of SHRINE_SIDE_SPRINGS.entries()){
  const N=14,tiers=10,base=-1.22,w=1.65;
  const P=(j,n)=>{
   const t=j/tiers,a=n/N*TAU,r=(1-.18*t+.13*Math.cos(j*1.6+i)+.09*Math.sin(n*2.3+j*.7));
   const x=f.x+Math.cos(a)*w*r+.12*Math.sin(j*1.4),z=f.z+.67+Math.sin(a)*.98*r+.14*Math.cos(j*2.0);
   const y=mix(base,f.y+.24,t)+.11*Math.sin(a*3.2+j*.8);
   return [x,y,z];
  };
  for(let j=0;j<tiers;j++)for(let n=0;n<N;n++){
   const A=P(j,n),B=P(j,n+1),D=P(j+1,n),E=P(j+1,n+1);
   const tint=C([0x626e68,0x717e74,0x53655d,0x738179][(j+i)%4]).multiplyScalar(.86+.14*rnd(j,n));
   quad(g,A,B,E,D,tint);
   if(j%3===0&&(n+i)%3!==0&&Math.sin(n*1.8+j)>.15){
    const t=.14,between=(a,b)=>a.map((x,k)=>mix(x,b[k],t));
    const lift=p=>[p[0]+Math.cos(n/N*TAU)*.016,p[1]+.007,p[2]+Math.sin(n/N*TAU)*.018];
    quad(moss,lift(A),lift(B),lift(between(B,E)),lift(between(A,D)),C(0x687d51).multiplyScalar(.85+.19*rnd(j,n)));
   }
  }
  const top=[f.x+.10,f.y+.17,f.z+.67];
  for(let n=0;n<N;n++)face(g,P(tiers,n),P(tiers,n+1),top,C(n%3===0?0x63764d:0x7c8b70));
 }
 scene.add(mesh(g,'tenyo-layered-bedrock',basic),mesh(moss,'tenyo-bedrock-moss',basic));
}
export function addSideCascades(scene,soft){
 const group=new T.Group();group.name='tenyo-side-cascades';scene.add(group);
 const g=meshData(),uv=[];
 for(const f of SHRINE_SIDE_SPRINGS){
  const at=(u,t)=>[f.x+(u-.5)*f.w*(.94+.35*t)+.055*Math.sin(t*4.8),mix(f.y,.038,t),f.z-.42-.70*t*t+.035*Math.sin(u*TAU)];
  for(let i=0;i<24;i++)for(let j=0;j<5;j++){
   const a=i/24,b=(i+1)/24,u=j/5,w=(j+1)/5;
   quad(g,at(u,a),at(w,a),at(w,b),at(u,b),C(j===0||j===4?0x749e9c:0xc0d7c8));
   uv.push(u,a,w,a,w,b,u,a,w,b,u,b);
  }
 }
 const mat=createRegionalWater('spring',v(-9,14,-3));
 const falls=mesh(g,'tenyo-spring-ribbons',mat);falls.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));group.add(falls);
 // Rippling arcs and spray at actual impact. Batches keep draw count small.
 const count=soft?12:24,geo=new T.BufferGeometry(),attr=new T.BufferAttribute(new Float32Array(SHRINE_SIDE_SPRINGS.length*count*18),3);attr.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',attr);
 const foam=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xe2f4e5,transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide}));foam.name='tenyo-spring-impact-foam';foam.frustumCulled=false;group.add(foam);
 const pGeo=new T.BufferGeometry(),pAttr=new T.BufferAttribute(new Float32Array(SHRINE_SIDE_SPRINGS.length*count*3),3);pGeo.setAttribute('position',pAttr);
 const spray=new T.Points(pGeo,new T.PointsMaterial({color:0xe3f0df,size:.043,transparent:true,depthWrite:false,opacity:.63}));spray.frustumCulled=false;group.add(spray);
 return t=>{
  updateRegionalWater(mat,t,true);
  for(const [i,f] of SHRINE_SIDE_SPRINGS.entries())for(let j=0;j<count;j++){
   const k=(t*(.26+.19*rnd(i,j))+rnd(j,i+6))%1,a=rnd(j,i+12)*TAU,R=.10+k*.91,r=R+.012+.035*Math.sin(k*Math.PI);
   const X=f.x-.055,Z=f.z-1.12,span=(.04+.13*rnd(j,i+24))*Math.sin(k*Math.PI)/R;
   const pt=(a,r)=>[X+Math.cos(a)*r*f.w,.029,Z+Math.sin(a)*r*.68];
   const pts=[pt(a-span,R),pt(a+span,R),pt(a+span,r),pt(a-span,R),pt(a+span,r),pt(a-span,r)];
   for(const [n,p] of pts.entries())attr.setXYZ((i*count+j)*6+n,...p);
   const u=(t*(.8+.5*rnd(j,i+13))+rnd(i,j+47))%1;
   pAttr.setXYZ(i*count+j,X+Math.cos(a)*u*.54*f.w,.04+Math.sin(u*Math.PI)*(.16+.32*rnd(j,i+29)),Z+Math.sin(a)*u*.49);
  }
  attr.needsUpdate=pAttr.needsUpdate=true;
 };
}
export function addSacredHaze(scene,soft){
 // Mist localized to the two spring basins and drifting between trees.
 // Radial alpha is computed in the shader; no square transparent cards.
 const group=new T.Group();group.name='tenyo-spring-mist';scene.add(group);
 const g=new T.PlaneGeometry(1,1),mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},opacity:{value:.17}},vertexShader:`
 varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 q;uniform float t,opacity;void main(){vec2 p=(q-.5)*2.;float r=dot(p,p);float roll=.75+.25*sin(p.x*3.2+t*.25+sin(p.y*4.));float a=pow(max(0.,1.-r),2.1)*roll*opacity;gl_FragColor=vec4(.76,.86,.81,a);}`});
 const sheets=[];
 for(const [i,f] of SHRINE_SIDE_SPRINGS.entries())for(let j=0;j<(soft?2:3);j++){
  const m=new T.Mesh(g,mat);m.position.set(f.x+(j-1)*.50,.33+j*.27,f.z-1.14-j*.35);m.scale.set(2.65+j*.75,1.28+j*.30,1);group.add(m);sheets.push({m,x:m.position.x,z:m.position.z,i:i*3+j});
 }
 return (t,cam)=>{
  mat.uniforms.t.value=t;
  for(const {m,x,z,i} of sheets){m.position.x=x+.21*Math.sin(t*.23+i);m.position.z=z+.15*Math.sin(t*.19+i*1.4);if(cam)m.quaternion.copy(cam.quaternion);}
 };
}

export function tenyoLightAt(x,z){
 const spot=(cx,cz,rx,rz)=>Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
 const two=Math.max(spot(.25,-3.3,2.4,2.7),spot(-.4,3.4,2.8,3.1));
 const broken=.5+.25*Math.sin(x*3.8+z*1.7)+.18*Math.sin(x*7.3-z*2.8);
 return .69+.24*two+.11*broken;
}
export function addSacredLight(scene){
 // Soft light between the old trees. Depth testing keeps the shafts behind solid geometry.
 const g=new T.PlaneGeometry(1,1),material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{gain:{value:.10}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 q;uniform float gain;void main(){float side=pow(max(0.,1.-abs(q.x-.5)*2.),2.);float ends=smoothstep(0.,.20,q.y)*(1.-smoothstep(.82,1.,q.y));float fade=.73+.27*sin(q.x*8.+q.y*2.);gl_FragColor=vec4(.96,.90,.69,side*ends*gain*fade);}'
 });
 const shafts=new T.Group();shafts.name='tenyo-filtered-light';scene.add(shafts);
 const spots=[{a:v(-3.6,7.4,-1.35),b:v(.85,.28,1.8),width:1.25},{a:v(-2.4,8.6,3.7),b:v(2.0,.33,6.3),width:1.12}];
 const normal=v(0,0,1);
 for(const s of spots){
  const m=new T.Mesh(g,material),axis=s.a.clone().sub(s.b),h=axis.length();
  m.position.copy(s.a).add(s.b).multiplyScalar(.5);
  const up=axis.normalize(),right=normal.clone().cross(up).normalize(),out=right.clone().cross(up).normalize();
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,out));
  m.scale.set(s.width,h,1);shafts.add(m);
 }
}
