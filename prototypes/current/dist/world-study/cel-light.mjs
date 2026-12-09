// Three direct-light bands for selected scene geometry, lit by the existing sun map.
export const CEL_LIGHT=Object.freeze([.54,.83,1.09]);
const COOL=[2,9,17],MIDDLE=[8,11,13],WARM=[14,11,4];
export const CEL_TINT=Object.freeze([COOL,MIDDLE,WARM]);
export const celBand=light=>light<.25?0:light<.62?1:2;

// The characters are pre-rendered, so preserve their baked light direction.
// Simplify the value ramps, keeping hue and coverage, once after atlas decode.
const VALUE=[15,36,62,91,123,157,195,231,253];
const STOPS=[22,47,74,105,140,176,216,245];
export function finishCelSprite(rgba){
 for(let i=0;i<rgba.length;i+=4){
  if(!rgba[i+3])continue;
  const r=rgba[i],g=rgba[i+1],b=rgba[i+2],y=r*.24+g*.65+b*.11;
  let j=0;
  while(j<STOPS.length&&y>=STOPS[j])j++;
  const d=(VALUE[j]-y)*.90;
  const chroma=y<48?1.03:1.05;
  rgba[i]=y+(r-y)*chroma+d;
  rgba[i+1]=y+(g-y)*chroma+d;
  rgba[i+2]=y+(b-y)*chroma+d;
 }
 return rgba;
}
