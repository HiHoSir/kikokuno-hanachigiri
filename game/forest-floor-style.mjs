// Deterministic woodland ground mixing, independent of walkability and geometry.
import * as T from './assets/three.mjs';
const s=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
function hash(x,z){const n=Math.sin(x*127.14+z*77.31)*43758.5453;return n-Math.floor(n);}
export function floorNoise(x,z){const i=Math.floor(x),j=Math.floor(z),u=s(0,1,x-i),v=s(0,1,z-j),a=hash(i,j),b=hash(i+1,j),c=hash(i,j+1),d=hash(i+1,j+1);return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
export function forestFloorWeights({x,z,road,plantation=0,gap=0,water=false,bank=99}){
 const broad=.64*floorNoise(x*.32,z*.32)+.36*floorNoise(x*.91+3,z*.91-7),fine=floorNoise(x*2.7+3,z*2.5-4);
 const trail=water?0:1-s(.82,1.55,road+(broad-.5)*.28+(fine-.5)*.15);
 const forest=water?0:(1-trail)*.96;
 const wet=water?0:(1-s(1.02,3.7,bank))*(1-trail);
 // Open dappled pockets support grass; shaded cedar gets needle litter even
 // between small moss patches. Never make the whole woodland a green carpet.
 const green=water?0:s(.28,.79,broad)*(.82-.68*plantation)*(1-trail)*(1-wet*.6)*(.85+.15*gap);
 return {trail,forest,green,wet,dry:Math.min(1,Math.max(0,plantation*.92+.08*(broad-.5))),broad,fine};
}
let textures=null;
export function forestGroundMaps(){
 if(typeof document==='undefined')return null;if(textures)return textures;
 const loader=new T.TextureLoader();textures={};
 for(const key of ['cedar-litter','mixed-litter','trail','wet-bank']){const m=loader.load(new URL('./assets/forest-floor-'+key+'.webp?v=forestFloor1',import.meta.url).href);m.colorSpace=T.SRGBColorSpace;m.wrapS=T.MirroredRepeatWrapping;m.wrapT=T.MirroredRepeatWrapping;m.anisotropy=4;textures[key]=m;}
 return textures;
}

// Small floor objects are visible pockets, never walk blockers. A few mushrooms
// live beside root collars, leaf/needle piles and grass at trail edges.
export function forestFloorDetails(roots,paths,sample){
 const out=[];
 function place(x,z,kind,h,width){const y=sample(x,z,kind);if(!Number.isFinite(y)||out.some(a=>Math.hypot(a.x-x,a.z-z)<.39))return;out.push({x,y:y-.012,z,kind,h,width});}
 for(const r of roots){if(r.outer||r.young||hash(r.x+3,r.z+7)>.25)continue;const a=hash(r.x+16,r.z-9)*Math.PI*2,d=r.r+.34+hash(r.x,r.z)*.28,x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d,k=hash(r.z,r.x);
  if(k<.35)place(x,z,'mushroom-'+Math.floor(hash(r.x+31,r.z)*3),.12+hash(r.z+3,r.x)*.18,undefined);
  else if(k<.62)place(x,z,r.planted?'twig-pile':'leaf-pile',.10+hash(r.z,r.x+3)*.07,.42+hash(r.x+7,r.z)*.36);
  else place(x,z,'grass-clump',.22+hash(r.z+6,r.x)*.22,undefined);
 }
 // Foot traffic leaves discontinuous strips of leaf litter at the edges.
 for(let j=0;j<paths.length;j++)for(let i=1;i<paths[j].length;i++){
  const a=paths[j][i-1],b=paths[j][i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<1||hash(i,j)>.78)continue;
  const t=.15+hash(i+5,j+13)*.7,side=hash(i+44,j)>.5?1:-1,d=1.42+hash(j,i)*.45;
  const x=a.x+dx*t-side*dz/len*d,z=a.z+dz*t+side*dx/len*d;
  place(x,z,hash(i+2,j)>.53?'leaf-pile':'twig-pile',.10+hash(i+8,j)*.06,.38+hash(i+4,j)*.38);
 }
 return out;
}
