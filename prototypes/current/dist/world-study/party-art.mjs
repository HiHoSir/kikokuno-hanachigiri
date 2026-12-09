import {finishCelSprite} from './cel-light.mjs?v=field-cel1';
import {WALK_RATE} from './model.mjs?v=fieldparity1';

const [w,h]=[96,144],ay=126;
export const PARTY_DIRECTIONS=Object.freeze(['S','SE','E','NE','N','NW','W','SW']);
export const PARTY_CAST=Object.freeze([
 {id:'hizuki',name:'緋月',relative:.48,cycle:1.05},
 {id:'shirotae',name:'白妙',relative:.465,cycle:1.5},
 {id:'ainagi',name:'藍凪',relative:.45,cycle:28/24},
]);

// All three sheets use world direction order, rendered independently.
// In particular, never flip pixels: each costume is asymmetric.
export function partyFrame(p,cycle){
 const row=PARTY_DIRECTIONS[p.dir]?p.dir:0;
 const phase=p.dist/(WALK_RATE*cycle),col=p.moving?1+Math.floor((phase%1)*8):0;
 return {w,h,ax:48,ay,row,col,x:col*w,y:row*h,motion:p.moving?'walk':'stand',dir:PARTY_DIRECTIONS[row]};
}

export async function loadParty(cel=false){
 return Promise.all(PARTY_CAST.map(async ({id,name,relative,cycle})=>{
  const img=new Image();img.src=new URL('./party-assets/'+id+'-field.webp?v=unified2',import.meta.url);
  await img.decode();
  if(img.naturalWidth!==w*9||img.naturalHeight!==h*8)throw Error('Invalid field atlas for '+name);
  const cv=Object.assign(document.createElement('canvas'),{width:img.naturalWidth,height:img.naturalHeight});
  const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
  const pixels=g.getImageData(0,0,cv.width,cv.height).data;
  if(cel)finishCelSprite(pixels);
  return p=>({name,pixels,width:cv.width,relative,...partyFrame(p,cycle)});
 }));
}
