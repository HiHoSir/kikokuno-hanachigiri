import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
const keys=['grassmat','pathmat','stonemat','forestmat','canopymat'];
export const maps=Object.create(null);
export async function loadMaterials(){
 await Promise.all(keys.map(async k=>{
  const img=new Image();img.src=`./assets/${k}.webp`;
  try {await img.decode();}catch{return;}
  const c=document.createElement('canvas');c.width=256;c.height=256;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,256,256);
  const p=g.getImageData(0,0,256,256).data;
  const levels=[{p,w:256,h:256}];
  for(const w of [128,64,32]){
   const cv=document.createElement('canvas');cv.width=cv.height=w;
   const gc=cv.getContext('2d',{willReadFrequently:true});gc.imageSmoothingQuality='high';gc.drawImage(img,0,0,w,w);
   levels.push({p:gc.getImageData(0,0,w,w).data,w,h:w});
  }
  const tx=new T.Texture(img);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=T.MirroredRepeatWrapping;tx.wrapT=T.MirroredRepeatWrapping;tx.anisotropy=4;tx.needsUpdate=true;
  maps[k]={p,tx,levels,size:256};
 }));
}
export function tone(k,x,y,sub=.42){
 const src=maps[k];if(!src)return 1;
 const N=src.size,a=Math.floor(x*N),b=Math.floor(y*N);
 const u=a&N?N-1-(a&(N-1)):a&(N-1),v=b&N?N-1-(b&(N-1)):b&(N-1), n=(u+v*N)*4;
 const l=(src.p[n]*.32+src.p[n+1]*.49+src.p[n+2]*.19)/255;
 return 1+(l-.46)*sub;
}
export function surface(k,scale,strength=.55){
 const m=celMaterial({vertexColors:true,side:T.DoubleSide});
 m.userData.terrainPattern={key:k,scale};
 const sample=maps[k]?.tx;
 if(sample) {
   m.customProgramCacheKey=()=>k+'/'+scale+'/'+strength;
   m.onBeforeCompile=shader=>{
    shader.uniforms.paperMap={value:sample};
    shader.vertexShader='varying vec3 paperP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaperP=position;');
    shader.fragmentShader='varying vec3 paperP;uniform sampler2D paperMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 pattern=texture2D(paperMap,vec2(paperP.x,paperP.z+paperP.y*.82)*${scale.toFixed(4)}).rgb;
    float pat=dot(pattern,vec3(.29,.52,.19));
    float patBand=floor(pat*8.+.18)/8.;
    diffuseColor.rgb *= mix(vec3(1.),vec3(.85+patBand*.48),${strength.toFixed(3)});
    `);
   };
 }
 return m;
}
