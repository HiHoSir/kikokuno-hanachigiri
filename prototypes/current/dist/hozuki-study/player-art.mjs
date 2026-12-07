// Use the very same directional renders as the player's inn scene.
// No generic actor sheet or NPC fall-back is allowed for the playable lead.
import {cell,poseFor} from '../webgl/hizuki.mjs?v=c2field';
const root=new URL('../inn-study/assets/',import.meta.url);
export const playerAssets=Object.freeze({
 stand:new URL('hizuki-stand.png',root),
 walk:new URL('hizuki-walk.png',root),
});
async function readSheet(path){
 const img=new Image();img.src=path.href;await img.decode();
 const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
 return {width:c.width,height:c.height,pixels:g.getImageData(0,0,c.width,c.height).data};
}
export async function loadPlayerArt(read=readSheet){
 const sheets={stand:await read(playerAssets.stand),walk:await read(playerAssets.walk)};
 for(const [name,s] of Object.entries(sheets)){
  const expected=cell.w*(name==='stand'?1:cell.columns-1);
  if(s.width!==expected||s.height!==cell.h*cell.rows||s.pixels?.length!==s.width*s.height*4)throw Error('Unexpected Hizuki C2 '+name+' sheet');
 }
 const cache=new Map();
 return p=>{
  const {row,col}=poseFor(p.dir,p.moving,p.dist),key=9*row+col;
  if(!cache.has(key)){
   const s=col?sheets.walk:sheets.stand;
   cache.set(key,{w:cell.w,h:cell.h,ax:cell.ax,ay:cell.ay,x:Math.max(0,col-1)*cell.w,y:row*cell.h,width:s.width,pixels:s.pixels,relative:cell.scale});
  }
  return cache.get(key);
 };
}
