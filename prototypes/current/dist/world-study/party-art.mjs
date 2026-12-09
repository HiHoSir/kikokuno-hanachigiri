import {WALK_RATE} from './model.mjs?v=fieldparity1';

const [w,h]=[96,144],dirs=['S','SE','E','NE','N','NW','W','SW'];
const cast=[
 {name:'白妙',file:'shirotae-field.webp',ay:132,relative:.465,cycle:1.5},
 {name:'藍凪',file:'ainagi-field.webp',ay:122,relative:.45,cycle:28/24},
];
export async function loadParty(){
 return Promise.all(cast.map(async ({name,file,ay,relative,cycle})=>{
  const img=new Image();img.src=new URL('./party-assets/'+file,import.meta.url);await img.decode();
  if(img.naturalWidth!==w*9||img.naturalHeight!==h*8)throw Error('Invalid field atlas for '+name);
  const cv=Object.assign(document.createElement('canvas'),{width:img.naturalWidth,height:img.naturalHeight});
  const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
  const pixels=g.getImageData(0,0,cv.width,cv.height).data;
  return p=>{
   const row=p.dir??0,phase=p.dist/(WALK_RATE*cycle),col=p.moving?1+Math.floor((phase%1)*8):0;
   return {name,pixels,width:cv.width,w,h,ax:48,ay,relative,x:col*w,y:row*h,motion:p.moving?'walk':'stand',dir:dirs[row],col};
  };
 }));
}
