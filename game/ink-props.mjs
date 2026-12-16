import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
export const paletteMesh=celMaterial({vertexColors:true,side:T.DoubleSide});
export const meshData=()=>({p:[],c:[]});
export function face(mesh,a,b,c,color){
 mesh.p.push(...a,...b,...c);
 for(let i=0;i<3;i++)mesh.c.push(color.r,color.g,color.b);
}
export function geometryFor(data){
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(data.c,3));
 geo.computeVertexNormals();
 return geo;
}
export function pose({x,y,z,angle=0,sx=1,sy=1,sz=1}){
 return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle),new T.Vector3(sx,sy,sz));
}
export function putMesh(dest,src,matrix,tone=1){
 const v=new T.Vector3(),e=matrix.elements;
 for(let i=0;i<src.p.length;i+=3){
  v.fromArray(src.p,i);dest.p.push(...v.applyMatrix4(matrix).toArray());
  dest.c.push(src.c[i]*tone,src.c[i+1]*tone,src.c[i+2]*tone);
 }
}
export function placeLibrary(library,placements,soft,name='ink-props'){
 const out=new T.Group();out.name=name;
 const bake=new Map(), batches=new Map(), tint=new T.Color();
 for(const p of placements){
  const proto=library[p.kind];if(!proto)throw Error('Unknown ink model '+p.kind);
  const matrix=pose(p);
  if(soft){
   for(const [part,data] of Object.entries(proto.parts)){
    if(!bake.has(part))bake.set(part,meshData());
    putMesh(bake.get(part),data,matrix,p.tone??1);
   }
  }else{
   if(!batches.has(p.kind))batches.set(p.kind,[]);
   batches.get(p.kind).push({matrix,tone:p.tone});
  }
 }
 const finish=(m,part)=>{m.name=part;m.userData.inkForm=1;out.add(m);};
 for(const [part,geo] of bake)finish(new T.Mesh(geometryFor(geo),paletteMesh),part);
 for(const [key,items] of batches){
  for(const [part,data] of Object.entries(library[key].parts)){
   const m=new T.InstancedMesh(geometryFor(data),paletteMesh,items.length);
   items.forEach(({matrix,tone},i)=>{m.setMatrixAt(i,matrix);tint.setScalar(tone??1);m.setColorAt(i,tint);});
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();finish(m,key+'-'+part);
  }
 }
 return out;
}
const stoneSpecs={
 bank:{n:8,height:.73,depth:.88,angle:.44,colors:[0x515d51,0x6e765f,0x858777],moss:false},
 brook:{n:9,height:.48,depth:1.04,angle:1.32,colors:[0x435954,0x556c63,0x758277],moss:false},
 moss:{n:7,height:.94,depth:.79,angle:2.14,colors:[0x5a6254,0x6c765d,0x78894f],moss:true}
};
const ringScale=[.72,1,.70];
let rocks;
export function inkRockLibrary(){
 if(rocks)return rocks;
 rocks={};
 for(const [name,s] of Object.entries(stoneSpecs)){
  const body=meshData(),moss=meshData(), H=s.height;
  const p=(tier,i)=>{
   const j=i%s.n, a=j/s.n*Math.PI*2+s.angle+(tier===2?.12:0);
   const scallop=.94+.15*Math.sin(j*2.431+s.angle)+.092*Math.cos(j*3.72);
   const r=scallop*ringScale[tier];
   return [r*Math.cos(a)+tier*.048,[-.26,H*.21,H*.83][tier]+(tier>=1?.16*H*Math.cos(j*1.32+s.angle):0),s.depth*r*Math.sin(a)-tier*.035];
  };
  for(let i=0;i<s.n;i++){
   for(let k=0;k<2;k++){
    const A=p(k,i),B=p(k,i+1),C=p(k+1,i+1),D=p(k+1,i);
    const tint=new T.Color(s.colors[k]).multiplyScalar(.83+.22*Math.abs(Math.sin(i*3.03+k)));
    face(body,B,A,D,tint);face(body,B,D,C,tint);
   }
   const a=p(2,i),b=p(2,i+1),t=[.13,H*.96,-.069];
   const green=s.moss&&i!==1&&i!==5;
   const data=green?moss:body,tint=new T.Color(green?(i%2===0?0x7d8a50:0x657942):s.colors[2]);
   face(data,b,a,t,tint);
  }
  rocks[name]={height:H,mossFaces:moss.p.length/9,parts:moss.p.length?{stone:body,moss}:{stone:body}};
 }
 return rocks;
}
