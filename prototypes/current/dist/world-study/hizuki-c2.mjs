import {finishCelSprite} from './cel-light.mjs?v=field-cel1';
// The walk/stand renders already used in the inn come from the same
// approved rig as the encounter shoulder render. Do not mirror the
// asymmetrical fire-red long sleeve or layered hem to fill directions.
import {WALK_RATE} from './model.mjs?v=fieldparity1';
const ROOT=new URL('../inn-study/assets/',import.meta.url);
const SEQUENCE=['S','SE','E','NE','N','NW','W','SW'];
const STRIDE=WALK_RATE*1.05;
export function frameFor(atlas,p){
 const motion=p.moving?'walk':'stand',m=atlas.motions[motion],dir=SEQUENCE[p.dir]??'S',row=m.dirs.indexOf(dir);
 if(row<0)throw new Error('Missing C2 pose '+dir);
 const phase=(p.dist/STRIDE)%1;
 const col=p.moving?Math.floor(phase*m.counts[row]):0;
 return {motion,dir,row,col};
}
async function pixels(path){
 const img=new Image();img.src=new URL(path,ROOT);await img.decode();
 const el=Object.assign(document.createElement('canvas'),{width:img.naturalWidth,height:img.naturalHeight});
 const g=el.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
 return {width:el.width,pixels:g.getImageData(0,0,el.width,el.height).data};
}
export async function loadHizuki(cel=false){
 const atlas=await fetch(new URL('atlas.json',ROOT)).then(r=>{if(!r.ok)throw Error('C2 atlas unavailable');return r.json();});
 const frames=Object.fromEntries(await Promise.all(Object.entries(atlas.motions).map(async ([k,m])=>[k,await pixels(m.file)])));
 if(cel)for(const frame of Object.values(frames))finishCelSprite(frame.pixels);
 const [w,h]=atlas.size,[ax,ay]=atlas.anchor;
 return p=>{
  const {motion,dir,row,col}=frameFor(atlas,p),data=frames[motion];
  return {...data,w,h,ax,ay,x:col*w,y:row*h,relative:.48,motion,dir,col};
 };
}
