import * as T from './assets/three.mjs';
import {mergeGeometries} from './assets/gltf/BufferGeometryUtils.mjs';

// Small, shared, deterministic art textures. All values are opaque sRGB;
// physically scaled UVs follow the mesh instead of stretching one texture
// over differently sized posts, cabinets, walls and floors.
export const INTERIOR_SURFACES=Object.freeze(['plank','wood','tatami','paper','plaster','fabric','stone','clay','metal','earth']);
const N=256,TAU=Math.PI*2,textures=new Map(),materials=new Map(),batchMaterials=new Map();
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=(t)=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function hash(x,y,s=0){let q=(Math.imul(x+1013+s*79,374761393)+Math.imul(y+2027,668265263))|0;q=Math.imul(q^(q>>>13),1274126177);return ((q^(q>>>16))>>>0)/4294967295;}
function noise(x,y,k,seed=0){
 const X=x*k,Y=y*k,a=Math.floor(X),b=Math.floor(Y),u=smooth(X-a),v=smooth(Y-b),wrap=n=>(n%k+k)%k;
 const A=hash(wrap(a),wrap(b),seed),B=hash(wrap(a+1),wrap(b),seed),C=hash(wrap(a),wrap(b+1),seed),D=hash(wrap(a+1),wrap(b+1),seed);
 return (A+(B-A)*u)*(1-v)+(C+(D-C)*u)*v;
}
function wood(x,y){
 // Long, irregular growth bands with small knots. No noisy normal map or
 // extra texture fetch in the shader: the detail lives in the diffuse map.
 const warp=.024*Math.sin(TAU*x)+.018*Math.sin(TAU*(2*x+y))+.022*(noise(x,y,4,21)-.5);
 const ring=Math.sin(TAU*(y*9+warp*9+1.1*noise(x,y,3,6)));
 const fine=Math.sin(TAU*(y*43+warp*38+1.7*noise(x,y,5,7)));
 const split=Math.max(0,Math.sin(TAU*(y*17+warp*13)))**14;
 return 225+10*ring+5*fine-19*split*(.24+.76*noise(x,y,6,17))+12*(noise(x,y,4,1)-.5);
}
function sample(kind,x,y,px,py){
 const n=hash(px,py,17)-.5,coarse=noise(x,y,5,3)-.5,mid=noise(x,y,23,4)-.5;
 if(kind==='wood')return wood(x,y)+n*8;
 if(kind==='plank'){
  const row=Math.floor(y*7),v=y*7-row,u=(x+[.14,.54,.32,.80,.04,.66,.24][row%7])%1;
  const end=Math.min(u,1-u,Math.abs(u-(row%2?.62:.43))),edge=Math.min(v,1-v);
  const grain=wood(x,(v*.19+row*.139)%1)+20*(hash(row,Math.floor(u*2),8)-.5);
  return grain-(edge<.024?49:edge<.05?15:0)-(end<.006?37:0)+(v>.053&&v<.075?10:0)+n*6;
 }
 if(kind==='tatami'){
  const edge=Math.min(x,1-x,y,1-y),borderX=Math.min(x,1-x)<.026,borderY=Math.min(y,1-y)<.035;
  if(borderX||borderY)return 94+13*Math.sin(TAU*(x*44+y*3))+n*14;
  return 225+8*Math.sin(TAU*(x*112+Math.sin(y*TAU*14)*.12))+6*Math.sin(TAU*y*77)+mid*15+coarse*13+n*10-(edge<.045?8:0);
 }
 if(kind==='paper')return 237+coarse*19+mid*13+n*9+4*Math.sin(TAU*(x*2+y));
 if(kind==='earth'){
  // Compacted earth: a broad mottled clay tone and sparse fine mineral grains,
  // distinct from plaster on the walls. Texture is still one small shared map.
  const grains=hash(px,py,53);return 205+coarse*30+mid*20+n*15+(grains>.968?17:grains<.028?-22:0);
 }
 if(kind==='plaster')return 227+coarse*19+mid*12+n*11;
 if(kind==='fabric')return 217+coarse*17+mid*10+7*Math.sin(TAU*x*96)+6*Math.sin(TAU*y*94)+n*12;
 if(kind==='stone')return 224+coarse*25+mid*18+n*19;
 if(kind==='clay')return 222+coarse*26+mid*18+n*13+7*Math.sin(TAU*(y*6+.1*Math.sin(x*TAU*4)));
 return 230+coarse*18+mid*12+n*11+7*Math.sin(TAU*y*56);
}
export function interiorTexture(kind){
 if(!INTERIOR_SURFACES.includes(kind))throw new Error('Unknown interior finish '+kind);
 if(textures.has(kind))return textures.get(kind);
 const data=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const v=sample(kind,i/N,j/N,i,j),k=(j*N+i)*4;
  data[k]=clamp(v,0,255);data[k+1]=clamp(v-(kind==='wood'||kind==='plank'?2:0),0,255);data[k+2]=clamp(v-(kind==='wood'||kind==='plank'?6:kind==='paper'?3:0),0,255);data[k+3]=255;
 }
 const t=new T.DataTexture(data,N,N,T.RGBAFormat);
 t.name='interior-'+kind;t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;textures.set(kind,t);return t;
}
export const interiorFloorSurface=kind=>kind==='tatami'||kind==='mat'?'tatami':kind==='earth'?'earth':['stone','garden'].includes(kind)?'stone':'plank';
export const tatamiRepeat=(width,depth)=>[Math.max(1,Math.round(width/1.8)),Math.max(1,Math.round(depth/.9))];
export function interiorMaterial(kind,color){
 const key=kind+':'+color;
 if(!materials.has(key)){
  const m=new T.MeshLambertMaterial({color,map:interiorTexture(kind)});
  m.name='interior-'+kind;m.userData.interiorSurface=kind;materials.set(key,m);
 }
 return materials.get(key);
}
function batchMaterial(kind){
 if(!batchMaterials.has(kind)){const m=new T.MeshLambertMaterial({color:0xffffff,map:interiorTexture(kind),vertexColors:true});m.name='interior-'+kind+'-batch';m.userData.interiorSurface=kind;batchMaterials.set(kind,m);}return batchMaterials.get(kind);
}
const tile={plank:[2.65,.96],wood:[1.65,.57],tatami:[1.8,.9],paper:[.85,.85],plaster:[1.45,1.45],fabric:[.70,.70],stone:[1.1,1.1],clay:[.65,.65],metal:[.58,.58],earth:[1.4,1.4]};
function surfaceGeometry(mesh,kind){
 const geo=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone(),pos=geo.getAttribute('position'),normal=geo.getAttribute('normal'),uv=geo.getAttribute('uv');
 const rgb=geo.getAttribute('color'),colors=new Float32Array(pos.count*3),textureUV=new Float32Array(pos.count*2),scale=mesh.scale,[u,v]=tile[kind];
 const base=mesh.material.color,offset=.13*hash(Math.round(mesh.position.x*31),Math.round(mesh.position.z*31),10);
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i)*scale.x,b=pos.getY(i)*scale.y,c=pos.getZ(i)*scale.z;
  if(mesh.userData.roomRepeat&&uv){textureUV[i*2]=uv.getX(i)*mesh.userData.roomRepeat[0];textureUV[i*2+1]=uv.getY(i)*mesh.userData.roomRepeat[1];}
  else{
   const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
   let U,V;
   if(ny>=nx&&ny>=nz){U=a;V=c;}
   else if(nx>=nz){U=c;V=b;}
   else {U=a;V=b;}
   // Turn the grain on narrow upright frames so it runs along the long axis.
   if(kind==='wood'&&scale.y>1.5*Math.max(scale.x,scale.z)&&ny<.5){const t=U;U=V;V=t;}
   textureUV[i*2]=U/u+offset;textureUV[i*2+1]=V/v+offset*.71;
  }
  colors[i*3]=base.r*(rgb?rgb.getX(i):1);colors[i*3+1]=base.g*(rgb?rgb.getY(i):1);colors[i*3+2]=base.b*(rgb?rgb.getZ(i):1);
 }
 geo.setAttribute('uv',new T.BufferAttribute(textureUV,2));geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.clearGroups();mesh.updateMatrix();geo.applyMatrix4(mesh.matrix);return geo;
}
// Static objects keep exactly the same transforms and their original shadow
// flags. Do not batch animated water, transparent contact shade or actors.
export function finishInteriorBatch(group){
 const groups=new Map();let source=0,triangles=0;
 for(const mesh of [...group.children]){
  const kind=mesh.material?.userData?.interiorSurface;
  if(!mesh.isMesh||!mesh.userData.roomStatic||!kind||mesh.material.transparent)continue;
  const key=[kind,mesh.castShadow,mesh.receiveShadow].join(':');if(!groups.has(key))groups.set(key,{kind,cast:mesh.castShadow,receive:mesh.receiveShadow,parts:[]});
  const geo=surfaceGeometry(mesh,kind);
  groups.get(key).parts.push(geo);if(mesh.userData.roomOwnedGeometry)mesh.geometry.dispose();source++;triangles+=geo.attributes.position.count/3;group.remove(mesh);
 }
 let batches=0;
 for(const {kind,cast,receive,parts} of groups.values()){
  const geo=mergeGeometries(parts,false);for(const p of parts)p.dispose();
  if(!geo)throw Error('Could not merge interior '+kind);
  geo.computeBoundingSphere();const mesh=new T.Mesh(geo,batchMaterial(kind));mesh.name='room-'+kind+'-batch';mesh.castShadow=cast;mesh.receiveShadow=receive;group.add(mesh);batches++;
 }
 return {source,batches,triangles,textures:textures.size};
}
