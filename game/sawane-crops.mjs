import * as T from './assets/three.mjs';
import {bands,paddyLip} from './world.mjs?v=sawaneQuality1';
import {gardenRows} from './sawane-garden.mjs?v=sawaneGarden1';

const TAU=Math.PI*2;
const seed=(a,b)=>{const x=Math.sin(a*73.031+b*41.833)*43758.5453;return x-Math.floor(x);};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mesh=()=>({p:[],color:[]});
export const farmBudget=Object.freeze({riceClumps:410,leafyClumps:96,riceTriangles:17500,earTriangles:3800});
export const gardenTreePosition=Object.freeze({x:.96,z:-15.21});
const riceColor=[0x476833,0x729549,0x85a759,0xacba68].map(c=>new T.Color(c));
const greens=[0x476d3a,0x86a665,0x4a7547,0xb3c17b].map(c=>new T.Color(c));
const soil=[0x866244,0xaa8154,0x795a3e].map(c=>new T.Color(c));

function tri(g,p,q,r,c){
 g.p.push(...p,...q,...r);for(let k=0;k<3;k++)g.color.push(c.r,c.g,c.b);
}
function surface(g){
 const out=new T.BufferGeometry();
 out.setAttribute('position',new T.Float32BufferAttribute(g.p,3));
 out.setAttribute('color',new T.Float32BufferAttribute(g.color,3));
 return out;
}
export function farmPaddyRows(ground,allow=()=>true){
 const sample=(step)=> {
  const rows=[];
  for(let j=0; j*step<34; j++)for(let i=0;i*step<28;i++){
   const x=-18.83+i*step+.017*(seed(i,j)-.5),z=-15.87+j*step+.027*(seed(j,i)-.5);
   const t=ground(x,z);
   if(t.type!=='paddy'||!Number.isFinite(t.wet)||!allow(x,z))continue;
   const dx=step*.21;
   if(![[-dx,0],[dx,0],[0,-dx],[0,dx]].every(([u,v])=>{const k=ground(x+u,z+v);return k.type==='paddy'&&k.i===t.i;}))continue;
   rows.push({x,y:t.wet-.040,z,row:j,col:i,plot:t.i,scale:.84+.24*seed(i,j+30),angle:TAU*seed(j,i+24),color:.81+.19*seed(i+j,55)});
  }
  return rows;
 };
 let step=.44;let plants=sample(step);
 while(plants.length>farmBudget.riceClumps){step*=1.085;plants=sample(step);}
 return plants;
}
export function leafyBedPositions(ground,height,bunds=false){
 const beds=[];
 for(const {row,x,back,front,crop,plants} of gardenRows){
  if(![back,(back+front)*.5,front].every(z=>ground(x,z).type==='garden'))continue;
  const items=[];
  for(const [col,z] of plants.entries()){
   const xx=x+.019*(seed(row,col)-.5),zz=z+.035*(seed(col,row)-.5);
   items.push({x:xx,z:zz,y:height(xx,zz)+(bunds?.198:.087),scale:1.03+.24*seed(row,col+2),angle:TAU*seed(col,row+3),color:.84+.15*seed(row+17,col)});
  }
  beds.push({x,back,front,crop,items});
 }
 return beds;
}
export function riceBlade(t,spread,height,bend){
 return [spread*t*t,height*(t*(1+bend)-bend*t*t*t),0];
}
export function ricePrototype(){
 const out=mesh(), ranks=[0,.30,.65,.84,1];
 for(let leaf=0;leaf<6;leaf++){
  const rotation=leaf*2.39996+(seed(leaf,4)-.5)*.51,co=Math.cos(rotation),s=Math.sin(rotation);
  const h=.37+.18*seed(leaf,4.25),d=leaf===0?.043:.09+.18*seed(leaf,6);
  const w=.016+.009*seed(leaf,8),curl=.27+.32*seed(leaf,9);
  const vertex=(t,side)=>{
   const [x,y]=riceBlade(t,d,h,curl),wide=w*(.33+.80*Math.sin(Math.PI*t))*(1-t)**.49;
   // Extend only the planted base beneath the surface; blade tips stay at the approved height.
   return [x*co-s*wide*side,t===0?-.155:y,x*s+co*wide*side];
  };
  for(let i=1;i<ranks.length;i++){
   const a=ranks[i-1],b=ranks[i],L=vertex(a,-1),R=vertex(a,1),N=vertex(b,-1),M=vertex(b,1);
   tri(out,L,R,N,riceColor[Math.min(3,Math.floor((i-1)*.84)+(leaf%3===0?1:0))]);
   if(i!==ranks.length-1)tri(out,R,M,N,riceColor[Math.min(3,i-1)]);
  }
 }
 return out;
}
function youngEars(){
 const g=mesh(), stem=new T.Color(0x839a53), green=new T.Color(0x9dab54), tip=new T.Color(0xc0bd72);
 const p=(t)=>[.028+.138*t*t,.49+.15*t-.049*t*t,-.016+.044*t];
 for(let j=0;j<3;j++){
  const a=p(j/3),b=p((j+1)/3);
  tri(g,[a[0]-.009,a[1]-.42*(j===0?1:0),a[2]],b,[a[0]+.009,a[1]-.42*(j===0?1:0),a[2]],stem);
 }
 for(let i=0;i<8;i++){
  const t=.18+i*.105,a=p(t),k=i%2===0?-1:1,ox=.035*(1-t*.31)*k,oz=.021*k;
  const b=[a[0]+ox,a[1]+.017,a[2]+oz];
  const e=[b[0]+ox*.26,b[1]+.031,b[2]+.013];
  tri(g,a,b,e,i%3===0?tip:green);
  tri(g,[b[0]-.014,b[1],b[2]+.014],[b[0]+.009,b[1]-.025,b[2]],e,green);
 }
 return g;
}
const cropColors={
 root:[0xe2e2b1,0xb4be8b],daikon:[0x4d7332,0x7e9d4f,0x9eb666],stem:[0x6b6a41,0xa5a568],
 eggplant:[0x41194c,0x693478,0x2d162f],calyx:[0x668149,0x444d3a],
 leaf:[0x465f3d,0x678b4c,0x95ab61],taro:[0x476d55,0x648d68,0x9ab282]
};
for(const name of Object.keys(cropColors))cropColors[name]=cropColors[name].map(c=>new T.Color(c));
const ball=new T.SphereGeometry(1,8,6).toNonIndexed().attributes.position;
function fruit(g,x,y,z,rx,ry,rz,colors,tilt=0){
 for(let j=0;j<ball.count;j+=3){
  const at=k=>{const u=ball.getX(k),v=ball.getY(k),w=ball.getZ(k),full=.9-.13*v;
   return [x+u*rx*full+v*tilt,y+v*ry,z+w*rz*full];};
  const tint=ball.getY(j)>.19||ball.getX(j)>.32&&ball.getY(j)>-.60?1:ball.getZ(j)>.55&&colors.length>2?2:0;
  tri(g,at(j),at(j+1),at(j+2),colors[tint]);
 }
}
function stalk(g,from,to,wide,tints=cropColors.stem){
 const [x,y,z]=from,[tx,ty,tz]=to;
 for(let k=0;k<5;k++){
  const a=k*TAU/5,b=(k+1)*TAU/5;
  const A=[x+Math.cos(a)*wide,y,z+Math.sin(a)*wide],B=[x+Math.cos(b)*wide,y,z+Math.sin(b)*wide];
  const C=[tx+Math.cos(a)*wide*.55,ty,tz+Math.sin(a)*wide*.55],D=[tx+Math.cos(b)*wide*.55,ty,tz+Math.sin(b)*wide*.55];
  tri(g,A,B,C,tints[k%tints.length]);tri(g,C,B,D,tints[k%tints.length]);
 }
}
function blade(g,root,angle,length,width,lift,colors,shape){
 const [x,y,z]=root,c=Math.cos(angle),s=Math.sin(angle);
 const factors=shape==='lobed'?[.0,.25,.78,.42,.94,.48,1,.60,0]:
  shape==='heart'?[.30,.95,1,.91,.72,.55,.36,.17,0]:[0,.36,.77,1,.92,.71,.49,.28,0];
 const P=(i,k)=>{
  const t=i/(factors.length-1),w=factors[i]*width;
  const back=shape==='heart'&&i===0&&k!==0?-.16*length:0;
  return [x+c*(t*length+back)-s*w*k,y+lift*(1.6*t-.82*t*t)-Math.abs(k)*w*.20,z+s*(t*length+back)+c*w*k];
 };
 for(let i=1;i<factors.length;i++)for(const k of [-1,1]){
  const a=P(i-1,0),b=P(i-1,k),c=P(i,0),d=P(i,k),palette=colors[k>0?1:0];
  tri(g,a,b,c,palette);tri(g,c,b,d,i<3&&k>0?colors[2]:palette);
 }
}
function eggplantFruit(g,x,y,z,k=1){
 fruit(g,x,y,z,.058,.126,.058,cropColors.eggplant,-k*.022);
 for(let i=0;i<6;i++){
  const a=i*TAU/6,b=(i+1)*TAU/6;
  const at=(t,r,h)=>[x+Math.cos(t)*r,y+h,z+Math.sin(t)*r];
  tri(g,[x,y+.129,z],at(a,.04,.097),at(b,.04,.097),cropColors.calyx[i%2]);
  tri(g,at(a,.04,.097),at(a+.23,.053,.071),at(b,.04,.097),cropColors.calyx[i%2]);
 }
}
function gardenCropPrototype(kind,omitFruit=-1){
 const g=mesh();
 if(kind==='daikon'){
  fruit(g,.004,.018,0,.065,.104,.065,cropColors.root,-.010);
  for(let i=0;i<7;i++){
   const a=i*2.39996,h=.095+.08*seed(i,20),r=.048+.032*seed(i,14);
   const p=[Math.cos(a)*r,h,Math.sin(a)*r];
   stalk(g,[0,.06,0],p,.011);
   blade(g,p,a,.135+.067*seed(i,32),.053,.11,cropColors.daikon,'lobed');
  }
 }else if(kind==='eggplant'){
  stalk(g,[0,0,0],[.026,.53,0],.022);
  for(let i=0;i<5;i++){
   const a=i*2.39996,h=.23+i*.073,r=.103+.034*seed(i,32);
   const p=[Math.cos(a)*r,h,Math.sin(a)*r];
   stalk(g,[.012,h-.105,0],p,.013);
   blade(g,p,a,.149,.108,i%2===0?.070:-.046,cropColors.leaf,'oval');
  }
  for(const [index,[x,z,y,k]] of [[.092,.039,.266,1],[-.088,.072,.34,-1]].entries()){
   stalk(g,[.007,y+.11,.004],[x,y+.135,z],.014,cropColors.calyx);
   if(index!==omitFruit)eggplantFruit(g,x,y,z,k);
  }
 }else{
  for(let i=0;i<4;i++){
   const a=.54+i*2.24,h=.43+.14*seed(i,33),r=.086+.066*seed(i,83);
   const p=[Math.cos(a)*r,h,Math.sin(a)*r];
   stalk(g,[0,0,0],[p[0]*.44,h*.56,p[2]*.44],.018);
   stalk(g,[p[0]*.44,h*.56,p[2]*.44],p,.013);
   blade(g,p,a,.267+.08*seed(i,41),.161,i%2===0?-.202:-.095,cropColors.taro,'heart');
  }
 }
 return g;
}
function bokChoy(){
 const g=mesh();
 for(let i=0;i<7;i++){
  const a=i*2.39996,co=Math.cos(a),s=Math.sin(a),len=.19+.074*seed(i,34),wide=.054+.020*seed(i,32),h=.13+seed(i,3)*.14;
  const P=(t,d)=>{
   const spread=len*(.18*t+.82*t*t),w=wide*Math.sin(t*Math.PI)**.58;
   return [spread*co-d*w*s,h*(1.65*t-.70*t*t)-Math.abs(d)*.014*Math.sin(t*Math.PI),spread*s+d*w*co];
  };
  const fractions=[0,.27,.59,.83,1];
  for(let k=1;k<fractions.length;k++){
   const a=fractions[k-1],b=fractions[k],B=P(a,0),N=P(b,0),L=P(a,-1),R=P(a,1),L1=P(b,-1),R1=P(b,1);
   if(k===1){tri(g,B,L1,N,greens[3]);tri(g,B,N,R1,greens[1]);}
   else if(k===fractions.length-1){tri(g,B,L,N,greens[1]);tri(g,B,N,R,greens[2]);}
   else{tri(g,B,L,L1,greens[i%3===0?1:0]);tri(g,B,L1,N,greens[1]);tri(g,B,N,R1,greens[2]);tri(g,B,R1,R,greens[0]);}
  }
 }
 return g;
}
// A dry ridge has a rounded crown and exposed soil on either side of it.
const ridgeProfile=[[-.345,-.006],[-.27,.032],[-.18,.115],[-.082,.188],[0,.207],[.08,.192],[.18,.12],[.27,.035],[.345,-.006]];
const ridgeTones=[0x886b4c,0x8c6c4e,0xa07952,0xb48b61,0xb99265,0xae875a,0x8c6848,0x76583e,0x886b4c].map(c=>new T.Color(c));
function gradientTri(g,a,b,c,ca,cb,cc){
 g.p.push(...a,...b,...c);
 for(const k of [ca,cb,cc])g.color.push(k.r,k.g,k.b);
}
function gardenRidges(beds,height){
 const g=mesh();
 for(const b of beds){
  const n=Math.ceil((b.front-b.back)/.25);
  const slices=Array.from({length:n+1},(_,j)=>{
   const z=b.back+(b.front-b.back)*j/n;
   const fade=clamp(Math.min(j,n-j)/2,0,1);
   const w=(.38+.62*fade)*(.98+.045*Math.sin(j*.58+b.x));
   return ridgeProfile.map(([dx,dy],k)=>{
    const x=b.x+dx*w+(seed(b.x,j)-.5)*.026;
    return [[x,height(x,z)+dy*(.21+.79*fade),z],ridgeTones[k].clone().multiplyScalar(.96+.08*seed(j*.44,b.x+k*.17))];
   });
  });
  for(let j=0;j<n;j++)for(let k=0;k<ridgeProfile.length-1;k++){
   const [a,A]=slices[j][k],[b,B]=slices[j][k+1],[c,C]=slices[j+1][k],[d,D]=slices[j+1][k+1];
   gradientTri(g,a,b,c,A,B,C);gradientTri(g,b,d,c,B,D,C);
  }
 }
 const o=new T.Mesh(surface(g),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 o.name='sawane-garden-ridges';return o;
}
const corners=[[-.74,-1],[.74,-1],[1,-.74],[1,.74],[.74,1],[-.74,1],[-1,.74],[-1,-.74]];
const bundProfile=[[.873,-.007,0x65643e],[.907,.058,0x7b6946],[.936,.184,0x92764c],
 [.956,.208,0x889458],[.982,.168,0x919958],[1.005,.072,0x758049],[1.024,-.008,0x77844f]];
const bundTones=bundProfile.map(v=>new T.Color(v[2]));
function paddyBunds(ground,height){
 const g=mesh(),ranges=[];
 for(const b of bands){
  const start=g.p.length/3,ring=[];
  for(let i=0;i<corners.length;i++){
   const [u,v]=corners[i],[U,V]=corners[(i+1)%corners.length];
   const n=Math.ceil(Math.hypot((U-u)*b.w,(V-v)*b.h)/.46);
   for(let j=0;j<n;j++){
    const t=j/n,a=u+(U-u)*t,d=v+(V-v)*t;
    const points=bundProfile.map(([r,dy],k)=>{
     const [x,lip]=paddyLip(b,a,r);
     const z=lip+(d-Math.min(1,1.74-Math.abs(a)))*b.h*r;
     const y=height(x,z),groundType=ground(x,z).type;
     const target=k>1&&k<5?Math.max(y+dy,b.y+.12):y+dy;
     return {p:[x,y,z],rise:target-y,ok:!['path','stream','bank','garden'].includes(groundType)};
    });
    ring.push(points);
   }
  }
  const ok=ring.map(row=>row.every(p=>p.ok));
  const slices=ring.map((row,i)=>row.map(({p,rise},k)=>{
   const adj=[-2,-1,1,2].map(d=>ok[(i+d+ring.length)%ring.length]);
   const fade=adj[1]&&adj[2]?(adj[0]&&adj[3]?1:.7):.18;
   const tint=bundTones[k].clone().multiplyScalar(.96+.075*seed(i*.31,b.x));
   return [[p[0],p[1]+rise*fade,p[2]],tint];
  }));
  for(let j=0;j<slices.length;j++){
   const q=(j+1)%slices.length;if(!ok[j]||!ok[q])continue;
   for(let k=0;k<bundProfile.length-1;k++){
    const [a,A]=slices[j][k],[b,B]=slices[j][k+1],[c,C]=slices[q][k],[d,D]=slices[q][k+1];
    gradientTri(g,a,b,c,A,B,C);gradientTri(g,b,d,c,B,D,C);
   }
  }
  ranges.push({start,count:g.p.length/3-start});
 }
 const o=new T.Mesh(surface(g),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 o.userData.plotRanges=ranges;o.name='sawane-paddy-bunds';return o;
}
function farmRows(beds,height){
 const g=mesh();
 for(const b of beds){
  const offsets=[-.285,-.17,0,.16,.285],rise=[.014,.052,.097,.054,.014],n=Math.ceil((b.front-b.back)/.33);
  const point=(j,k)=>{
   const z=b.back+(b.front-b.back)*j/n,x=b.x+offsets[k]*(.94+.11*Math.sin(j*.62+b.x));
   return [x,height(x,z)+rise[k]*(j===0||j===n?.44:1),z];
  };
  for(let j=0;j<n;j++)for(let k=0;k<4;k++){
   const A=point(j,k),B=point(j,k+1),C=point(j+1,k),D=point(j+1,k+1);
   const tint=soil[k===0?0:k===3?2:1].clone().multiplyScalar(.91+.10*seed(j,b.x));
   tri(g,A,B,C,tint);tri(g,B,D,C,tint);
  }
 }
 const o=new T.Mesh(surface(g),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 o.name='sawane-garden-ridges';return o;
}
function instance(g,plants,name,wind=null){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 if(wind){
  m.customProgramCacheKey=()=> 'sawane-farm-sway';
  m.onBeforeCompile=s=>{
   s.uniforms.sawaneFarmClock=wind;
   s.vertexShader='uniform float sawaneFarmClock;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float stem = clamp(position.y*1.95,0.0,1.0);
   float air = sin(sawaneFarmClock*1.76 + instanceMatrix[3].x*1.72 + instanceMatrix[3].z*.93);
   transformed.x+=air*stem*stem*.021;
   transformed.z+=air*stem*stem*.013;
   `);
  };
 }
 const obj=new T.InstancedMesh(surface(g),m,plants.length),stub=new T.Object3D(),tint=new T.Color();
 for(const [i,b] of plants.entries()){
  stub.position.set(b.x,b.y,b.z);stub.rotation.set(0,b.angle,0);stub.scale.setScalar(b.scale);stub.updateMatrix();
  obj.setMatrixAt(i,stub.matrix);obj.setColorAt(i,tint.setScalar(b.color));
 }
 obj.instanceMatrix.needsUpdate=true;obj.computeBoundingSphere();obj.name=name;return obj;
}
export function sawaneFarmScene(scene,{ground,height,allow,bunds=false,garden=false,harvest=false}){
 const rice=farmPaddyRows(ground,allow),beds=leafyBedPositions(ground,height,bunds);
 const riceClock={value:0};
 if(rice.length){
  scene.add(instance(ricePrototype(),rice,'sawane-rice-clumps',riceClock));
  const heading=rice.filter(p=>seed(p.row+4,p.col+39)>.59).slice(0,185);
  if(heading.length)scene.add(instance(youngEars(),heading,'sawane-young-rice-ears',riceClock));
 }
 if(bunds&&rice.length)scene.add(paddyBunds(ground,height));
 if(beds.length){
  scene.add(bunds?gardenRidges(beds,height):farmRows(beds,height));
  if(garden){
   for(const k of ['daikon','eggplant','taro']){
    const plants=beds.filter(b=>b.crop===k).flatMap(b=>b.items);
    if(plants.length){
     // Separate one real fruit (not the whole plant) from the regular garden
     // instance batch. The stem remains when the grandfather picks it.
     const target=harvest&&k==='eggplant'?beds.find(b=>b.crop===k&&Math.abs(b.x+1.76)<.02)?.items.at(-1):null;
     if(target){
      scene.add(instance(gardenCropPrototype(k),plants.filter(p=>p!==target),'sawane-crop-'+k));
      scene.add(instance(gardenCropPrototype(k,0),[target],'sawane-harvest-plant'));
      const piece=mesh();eggplantFruit(piece,0,0,0);const fruitMesh=instance(piece,[{x:0,y:0,z:0,scale:1,angle:0,color:target.color}],'sawane-pickable-eggplant');
      const angle=target.angle,c=Math.cos(angle),s=Math.sin(angle);
      fruitMesh.position.set(target.x+(.092*c+.039*s)*target.scale,target.y+.266*target.scale,target.z+(-.092*s+.039*c)*target.scale);
      fruitMesh.rotation.y=angle;fruitMesh.scale.setScalar(target.scale);scene.add(fruitMesh);
      scene.userData.sawaneHarvestFruit=fruitMesh;
     }else scene.add(instance(gardenCropPrototype(k),plants,'sawane-crop-'+k));
    }
   }
  }else scene.add(instance(bokChoy(),beds.flatMap(b=>b.items),'sawane-leafy-vegetables'));
 }
 return t=>{riceClock.value=t;};
}
