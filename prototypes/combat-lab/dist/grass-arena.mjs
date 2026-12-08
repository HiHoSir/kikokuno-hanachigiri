import {grassAtlas,grassTransition} from './review/terrain-3d/grass-cameras.mjs';
export const grassPaths={
 wide:'./review/terrain-3d/grass-camera-atlas.webp',
 hero:'./review/terrain-3d/grass-hero-atlas.webp',
 white:'./review/terrain-3d/grass-white-atlas.webp',
 swap:'./review/terrain-3d/grass-swap-atlas.webp'
};
export function createGrassCamera(focus=null){
 const tracks=focus?{
  hero:{from:'wide',to:'hero',poses:focus.grassHeroFrames,ms:350},
  white:{from:'wide',to:'white',poses:focus.grassWhiteFrames,ms:350},
  ...(focus.grassSwapFrames?{swap:{from:'hero',to:'white',poses:focus.grassSwapFrames,ms:430}}:{})
 }:{wide:{from:'wide',to:'both',poses:grassTransition,ms:390}};
 let current='wide',edgeKey='',progress=0;
 const sample=(key,i)=>({key,i,pose:tracks[key].poses[i]});
 function atRest(){
  if(!focus)return sample('wide',current==='wide'?0:grassTransition.length-1);
  const key=current==='white'?'white':'hero';
  return sample(key,current==='wide'?0:tracks[key].poses.length-1);
 }
 return (mode,dt,reduced,picker)=>{
  if(mode==='field'||mode==='approach'||reduced){current='wide';edgeKey='';return atRest();}
  const target=mode==='ready'?(focus?(picker==='white'?'white':'hero'):'both'):'wide';
  if(!edgeKey&&target!==current){
   edgeKey=Object.keys(tracks).find(k=>{const e=tracks[k];return [e.from,e.to].includes(target)&&[e.from,e.to].includes(current);})
    ||(current==='wide'?target:current);
   progress=tracks[edgeKey].from===current?0:1;
  }
  if(!edgeKey)return atRest();
  const e=tracks[edgeKey];
  // Reverse immediately if changing back; a third destination goes via the nearest endpoint.
  const dest=target===e.to?1:target===e.from?0:((focus&&!tracks.swap&&e.from==='wide')?0:progress>=.5?1:0);
  const step=Math.min(.1,Math.max(0,dt))*1000/(target==='wide'?Math.min(290,e.ms):e.ms);
  progress+=Math.max(-step,Math.min(step,dest-progress));
  const i=Math.round(progress*progress*(3-2*progress)*(e.poses.length-1));
  const view=sample(edgeKey,i);
  if(progress===0||progress===1){current=progress===0?e.from:e.to;edgeKey='';}
  return view;
 };
}

export function drawGrassPlate(ctx,atlases,view,W,H){
 const {w,h,columns}=grassAtlas,i=view.i;
 ctx.drawImage(atlases[view.key],(i%columns)*w,Math.floor(i/columns)*h,w,h,0,0,W,H);
}
