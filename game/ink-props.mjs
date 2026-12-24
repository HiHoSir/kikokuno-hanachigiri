import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
import {rockPaintMaterial,paintedRockTemplate} from './rock-paint.mjs?v=rockPaint1';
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
 if(data.uv?.length===data.p.length/3*2)geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
 geo.computeVertexNormals();
 return geo;
}
export function pose({x,y,z,angle=0,sx=1,sy=1,sz=1}){
 return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle),new T.Vector3(sx,sy,sz));
}
export function putMesh(dest,src,matrix,tone=1,tint=null){
 const v=new T.Vector3(),e=matrix.elements;
 for(let i=0;i<src.p.length;i+=3){
  v.fromArray(src.p,i);dest.p.push(...v.applyMatrix4(matrix).toArray());
  const shade=src.shade?.[i/3]??1;
  if(tint)dest.c.push(tint.r*shade*tone,tint.g*shade*tone,tint.b*shade*tone);
  else dest.c.push(src.c[i]*tone,src.c[i+1]*tone,src.c[i+2]*tone);
 }
 if(src.uv){dest.uv??=[];dest.uv.push(...src.uv);}
}
export function placeLibrary(library,placements,soft,name='ink-props'){
 const out=new T.Group();out.name=name;
 const bake=new Map(), batches=new Map(), tint=new T.Color();
 let paint;const getPaint=()=>paint??=rockPaintMaterial();
 for(const p of placements){
  const original=library[p.kind];if(!original)throw Error('Unknown ink model '+p.kind);
  const small=original.rockPaint&&(soft||Math.max(p.sx??1,p.sy??1,p.sz??1)<.36);
  const proto=small?original.pebble:original;
  const matrix=pose(p);
  if(soft){
   for(const [part,data] of Object.entries(proto.parts)){
    const key=proto.rockPaint?'paint:'+part:part;
    if(!bake.has(key))bake.set(key,{part,geo:meshData(),paint:proto.rockPaint});
    putMesh(bake.get(key).geo,data,matrix,p.tone??1);
   }
  }else{
   const key=p.kind+(small?'-pebble':'');
   if(!batches.has(key))batches.set(key,{proto,items:[]});
   batches.get(key).items.push({matrix,tone:p.tone});
  }
 }
 const finish=(m,part)=>{m.name=part;m.userData.inkForm=1;out.add(m);};
 for(const {part,geo,paint:painted} of bake.values())finish(new T.Mesh(geometryFor(geo),painted?getPaint():paletteMesh),part);
 for(const [key,{proto,items}] of batches){
  for(const [part,data] of Object.entries(proto.parts)){
   const m=new T.InstancedMesh(geometryFor(data),proto.rockPaint?getPaint():paletteMesh,items.length);
   items.forEach(({matrix,tone},i)=>{m.setMatrixAt(i,matrix);tint.setScalar(tone??1);m.setColorAt(i,tint);});
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();finish(m,key+'-'+part);
  }
 }
 return out;
}
const stoneSpecs={
 bank:{n:8,height:.73,depth:.88,angle:.44,moss:false},
 brook:{n:9,height:.48,depth:1.04,angle:1.32,moss:false,wet:true},
 moss:{n:7,height:.94,depth:.79,angle:2.14,moss:true}
};
let rocks;
export function inkRockLibrary(){
 if(rocks)return rocks;
 rocks={};
 for(const [name,s] of Object.entries(stoneSpecs)){
  const main=paintedRockTemplate(s);main.pebble=paintedRockTemplate(s,true);main.micro=paintedRockTemplate(s,2);rocks[name]=main;
 }
 return rocks;
}
// Small loose stones with an explicitly supplied footprint and elevation.
// Keep the approved map placement; only the surface and roundness change.
const pebbleBoxes=new Map();
export function appendWeatheredStone(dest,{x,y,z,rx,height,rz,angle=0,color,micro=false}){
 const brook=inkRockLibrary().brook;
 const data=(micro||Math.max(rx,height,rz)<.30?brook.micro:brook).parts.stone;
 if(!pebbleBoxes.has(data))pebbleBoxes.set(data,new T.Box3().setFromBufferAttribute(new T.Float32BufferAttribute(data.p,3)));
 const pebbleBox=pebbleBoxes.get(data);
 const size=pebbleBox.getSize(new T.Vector3()),center=pebbleBox.getCenter(new T.Vector3());
 const transform=pose({x,y,z,angle,sx:2*rx/size.x,sy:height/size.y,sz:2*rz/size.z});
 transform.multiply(new T.Matrix4().makeTranslation(-center.x,-pebbleBox.min.y,-center.z));
 putMesh(dest,data,transform,1,color);
}
