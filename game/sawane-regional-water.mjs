import * as T from './assets/three.mjs';
import {SMALL_BOAT_COAST_ROWS} from './small-boat-coast-data.mjs?v=coastalBoat1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=earthCompact1';
export const OUTER_SEA_NAVY=new T.Color(0x3277a7);
let navigationMask,colorMask;
export function smallBoatNavigationMask(){
 if(navigationMask)return navigationMask;
 const width=Math.max(0,...SMALL_BOAT_COAST_ROWS.flat())+2,height=SMALL_BOAT_COAST_ROWS.length+1,data=new Uint8Array(width*height);
 SMALL_BOAT_COAST_ROWS.forEach((row,z)=>{for(let i=0;i<row.length;i+=2)data.fill(255,z*width+row[i],z*width+row[i+1]+1);});
 const texture=new T.DataTexture(data,width,height,T.RedFormat,T.UnsignedByteType);texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;texture.unpackAlignment=1;texture.needsUpdate=true;
 return navigationMask={texture,width,height,offset:WEST_REGION_OFFSET};
}
// Keep navigation exact; generate a separate, padded signed-distance color
// field from its 1m cells. The color transition begins inside the shelf
// and continues out over a natural continental slope, never moving collision.
const smooth01=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const SHELF_INSET=5,SHELF_SLOPE=18,PAD=24;
export function smallBoatColorMask(){
 if(colorMask)return colorMask;
 const raw=smallBoatNavigationMask(),width=raw.width+PAD*2,height=raw.height+PAD*2,inside=new Uint8Array(width*height);
 for(let z=0;z<raw.height;z++)inside.set(raw.texture.image.data.subarray(z*raw.width,(z+1)*raw.width),((z+PAD)*width+PAD));
 function distance(target){
  const d=new Float32Array(width*height);for(let i=0;i<d.length;i++)d[i]=inside[i]===target?0:1e5;
  const relax=(i,j,w)=>{d[i]=Math.min(d[i],d[j]+w);};
  for(let z=0;z<height;z++)for(let x=0;x<width;x++){const i=z*width+x;
   if(x>0)relax(i,i-1,1);if(z>0){relax(i,i-width,1);if(x>0)relax(i,i-width-1,Math.SQRT2);if(x+1<width)relax(i,i-width+1,Math.SQRT2);}
  }
  for(let z=height-1;z>=0;z--)for(let x=width-1;x>=0;x--){const i=z*width+x;
   if(x+1<width)relax(i,i+1,1);if(z+1<height){relax(i,i+width,1);if(x>0)relax(i,i+width-1,Math.SQRT2);if(x+1<width)relax(i,i+width+1,Math.SQRT2);}
  }return d;
 }
 const toInside=distance(255),toOutside=distance(0),data=new Uint8Array(width*height);
 for(let i=0;i<data.length;i++){const signed=inside[i]?toOutside[i]-.5:.5-toInside[i];data[i]=Math.round(255*smooth01((signed+SHELF_SLOPE)/(SHELF_SLOPE+SHELF_INSET)));}
 const texture=new T.DataTexture(data,width,height,T.RedFormat,T.UnsignedByteType);texture.minFilter=texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;texture.unpackAlignment=1;texture.needsUpdate=true;
 return colorMask={texture,width,height,offset:{x:raw.offset.x+PAD,z:raw.offset.z+PAD}};
}
function sampleMask(m,x,z){const a=x+m.offset.x,b=z+m.offset.z,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;const cell=(x,z)=>x>=0&&z>=0&&x<m.width&&z<m.height?m.texture.image.data[z*m.width+x]/255:0;return (cell(i,j)*(1-u)+cell(i+1,j)*u)*(1-v)+(cell(i,j+1)*(1-u)+cell(i+1,j+1)*u)*v;}
export const smallBoatNavigationWeight=(x,z)=>sampleMask(smallBoatNavigationMask(),x,z);
export const smallBoatColorWeight=(x,z)=>sampleMask(smallBoatColorMask(),x,z);

const themes={
 sea:{tones:[0xa0c9b1,0x559fb4,0x267eac],edge:8.8,deep:28,frequency:.30},
 lake:{tones:[0x9caf91,0x709890,0x527f84],edge:2.6,deep:9.4,frequency:.49},
 pool:{tones:[0xa7b997,0x6e9c93,0x386770],edge:.75,deep:2.7,frequency:.62},
 brook:{tones:[0xa1b69b,0x7b9d83,0x547e73],edge:.65,deep:1.1,frequency:.92}
};
for(const t of Object.values(themes))t.tones=t.tones.map(c=>new T.Color(c));
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};

export function regionalWaterPaint(kind,x,z,depth,light=1){
 const {tones:[sand,shallows,deep],edge,deep:far,frequency:f}=themes[kind];
 const d=Math.max(0,depth);
 const texture=.976+.028*Math.sin((x*.81+z*.61)*f)+.017*Math.cos((z*1.23-x*.37)*f);
 return sand.clone().lerp(shallows,ease(d/edge)).lerp(deep,ease((d-edge*.61)/(far-edge*.61))).multiplyScalar(texture*light);
}
// Point colors are evaluated on the very same triangulated shoreline in all regions;
// changing depth or tints never changes a water vertex.
export function regionalWaterQuad(data,points,kind,sample){
 const colors=points.map(v=>{
  const [x,,z]=v,h=sample(x,z);
  return Array.isArray(h)?regionalWaterPaint(kind,x,z,...h):regionalWaterPaint(kind,x,z,h);
 });
 for(const i of [0,1,2,0,2,3]){
  const c=colors[i];data.p.push(...points[i]);data.c.push(c.r,c.g,c.b);
 }
}

// One color profile for the two mesh builders of the continuous ocean.
// Physical bed depth, not the independent signed outline, determines color.
// Deep water converges to a literal common color including the far plane.
export function connectedSeaPaint(x,z,seaY,bedY,smallBoatRange=false){
 const depth=Math.max(0,seaY-bedY),far=ease((depth-2.8)/1.25);
 const c=regionalWaterPaint('sea',x,z,depth*6.4).lerp(themes.sea.tones[2],far);
 return smallBoatRange?c.lerp(OUTER_SEA_NAVY,(1-smallBoatColorWeight(x,z))*ease((depth-.35)/2.2)*.84):c;
}
