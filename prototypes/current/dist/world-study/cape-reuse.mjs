const STRIDE=7;

// Vertex identity includes world position, baked lighting and water material.
// Matching position alone would soften hard edges or break the coastline.
export function shareVertices(data,allowWide=true){
 const count=data.length/STRIDE,capacity=2**Math.ceil(Math.log2(Math.max(2,2*count)));
 const table=new Uint32Array(capacity),refs=new Uint32Array(count),out=new Float32Array(data.length);
 const source=new Uint32Array(data.buffer,data.byteOffset,data.length),copy=new Uint32Array(out.buffer);
 const mask=capacity-1;let used=0;
 for(let i=0;i<count;i++){
  const a=i*STRIDE;let hash=0x811c9dc5;
  for(let k=0;k<STRIDE;k++)hash=Math.imul(hash^source[a+k],0x01000193);
  let slot=(hash^(hash>>>16))&mask,id;
  for(;;slot=(slot+1)&mask){
   if(!table[slot]){
    id=used++;table[slot]=id+1;
    for(let k=0;k<STRIDE;k++)copy[id*STRIDE+k]=source[a+k];
    break;
   }
   id=table[slot]-1;let k=0;
   while(k<STRIDE&&copy[id*STRIDE+k]===source[a+k])k++;
   if(k===STRIDE)break;
  }
  refs[i]=id;
 }
 if(!allowWide&&used>65536)return {vertices:data,indices:null};
 const indices=used<=65536?new Uint16Array(refs):refs;
 if(used*STRIDE*4+indices.byteLength>=data.byteLength)return {vertices:data,indices:null};
 return {vertices:out.subarray(0,used*STRIDE),indices};
}

// One blade silhouette (two triangles). Translation and height vary per
// blade. The source and the instanced renderer use exactly the same shape.
export const REED_SHAPE=Object.freeze([
 [-.014,0,0],[.011,0,0],[.038,1,-.012],
 [.023,.73,-.003],[.059,1.13,-.016],[.074,1.17,-.018],
].map(Object.freeze));
const SX=.137,SZ=.162/Math.sin(57*Math.PI/180);
export const REED_TEMPLATE=new Float32Array(REED_SHAPE.flatMap(([x,y,z])=>[x*SX,y,z*SZ]));
export const REED_COLORS=Object.freeze([[128,148,91],[230,210,157]].map(Object.freeze));

const c8=x=>Math.round(Math.max(0,Math.min(1,x))*255);
export function shareReeds(packed,reeds){
 if(!reeds?.length)return {geometry:packed,instances:null};
 const instances=new Float32Array(reeds.length*10),span=6*STRIDE,geometry=new Float32Array(packed.length-reeds.length*span);
 let prior=0,to=0,at=0;
 for(const [offset,x,y,z,h] of reeds){
  const start=offset/6*STRIDE;
  geometry.set(packed.subarray(prior,start),to);
  to+=start-prior;prior=start+span;
  instances.set([x,y,z,h],at);
  for(let k=0;k<6;k++){
   const i=start+k*STRIDE+3;
   instances[at+4+k]=c8(packed[i])*65536+c8(packed[i+1])*256+c8(packed[i+2]);
  }
  at+=10;
 }
 geometry.set(packed.subarray(prior),to);
 return {geometry,instances};
}
