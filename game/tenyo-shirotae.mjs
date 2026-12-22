// Render the approved shrine study's unmodified, independently drawn 8-way
// sprite sheet as a depth-tested character in the current Three.js scene.
// The walk strip is retained for a later chapter, but she waits here for now.
import * as T from './assets/three.mjs';
import {compassDir} from './view.mjs';
import {assetMap} from '../prototypes/current/dist/shrine-study/shrine-cast.mjs?v=sanctum1';
import {SHIROTAE_POSITION} from './tenyo-shirotae-story.mjs?v=shirotaeVisit1';
import {SHRINE_YAW} from './tenyo-sanctum.mjs?v=shirotaeVisit1';
export const SHIROTAE_ATLAS=Object.freeze({...assetMap.shirotae,w:96,h:144,ax:48,ay:132});
export function shirotaeFrame(dir,moving=false,distance=0){
 const side=((Math.round(dir)%8)+8)%8,walk=SHIROTAE_ATLAS.motions.walk;
 const col=moving?Math.floor((((distance/.84)%1+1)%1)*walk.frames):0;
 const row=side+(moving?walk.row:0);
 return {row,col,x:col*96,y:row*144,w:96,h:144};
}
export function mountShirotae(scene,height){
 const n=SHIROTAE_POSITION,root=new T.Group();root.name='tenyo-shirotae';root.position.set(n.x,height(n.x,n.z)+.025,n.z);
 scene.add(root);
 let ready=false,sprite=null,draw=()=>{},lastDir=0;
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=144;
  const context=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=false;
  const material=new T.SpriteMaterial({map,alphaTest:.34,transparent:false,depthWrite:true});
  sprite=new T.Sprite(material);sprite.name='tenyo-shirotae-atlas';sprite.center.set(.5,12/144);sprite.scale.set(1.22,1.83,1);sprite.visible=false;root.add(sprite);
  const image=new Image();image.src=new URL('../prototypes/current/dist/shrine-study/assets/'+SHIROTAE_ATLAS.file+'?v=shrineCast1',import.meta.url).href;
  let shown=-1;
  draw=dir=>{
   if(!ready||dir===shown)return;
   shown=dir;const frame=shirotaeFrame(dir);
   context.clearRect(0,0,96,144);context.drawImage(image,frame.x,frame.y,frame.w,frame.h,0,0,96,144);map.needsUpdate=true;sprite.visible=true;
  };
  image.decode().then(()=>{
   if(image.naturalWidth!==384||image.naturalHeight!==2304)throw Error('Invalid white shrine atlas');
   ready=true;draw(lastDir);
  }).catch(error=>{console.warn('White shrine atlas:',error);});
 }
 return {...n,root,isReady:()=>ready,update(hero){
  if(!hero)return;
  const dx=hero.x-n.x,dz=hero.z-n.z,d=Math.hypot(dx,dz);
  // Follow the nearby player's gaze without moving into the path or following.
  lastDir=d>.17&&d<2.0?compassDir(dx,dz,SHRINE_YAW):0;
  draw(lastDir);
 }};
}
