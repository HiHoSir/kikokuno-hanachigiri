// Palette-matched ink. Terrain has no tag, and ink never spills onto it.
const INK=[[0,0,0],[38,58,38],[64,43,36],[52,58,54]];
export function inkScenery(pixels,tags,w,h,step=1){
 const r=Math.max(1,Math.round(step));
 for(let y=r;y<h-r;y++)for(let x=r;x<w-r;x++){
  const p=y*w+x,kind=tags[p];if(!kind)continue;
  const line=(tags[p-r]!==kind)+(tags[p+r]!==kind)+(tags[p-r*w]!==kind)+(tags[p+r*w]!==kind);
  if(!line)continue;
  const strength=(kind===2?.54:kind===1?.42:.32)*(line===1?.79:1);
  const rgb=INK[kind],i=p*4;
  for(let c=0;c<3;c++)pixels[i+c]=Math.round(pixels[i+c]*(1-strength)+rgb[c]*strength);
 }
}
export function actorContour(read,x,y,r){
 if(read(x,y)>=138)return 0;
 const a=Math.max(read(x-r,y),read(x+r,y),read(x,y-r),read(x,y+r));
 if(a>=138)return 235;
 const d=r*.7071;
 return Math.max(read(x-d,y-d),read(x+d,y-d),read(x-d,y+d),read(x+d,y+d))>=138?160:0;
}
