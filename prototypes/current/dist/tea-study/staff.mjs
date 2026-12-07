import {depth,xy} from '../inn-study/space.mjs';
import {clerk,grillCook} from './layout.mjs';

export const cell=[96,144],onFloor=[48,138],scale=50/96;
export const clerkName='茶店娘';
export const welcome='いらっしゃいませ。焼きたてのお団子と、温かいお茶はいかがですか？';
export function greetingFrame(elapsed){
 return elapsed>=.11&&elapsed<.65?1:0;
}
export function hostessFrame(atlas,elapsed,look=3){
 const bow=elapsed>=0?atlas.greeting.find(x=>elapsed<x.until):null;
 return bow?.frame ?? atlas.gaze.frames[look];
}
export function staffLayers(clerkSprites,cookSprite,atlas=null){
 return [[clerk,clerkSprites,atlas?(elapsed,look)=>hostessFrame(atlas,elapsed,look):greetingFrame],[grillCook,cookSprite,()=>0]].map(([spot,image,frame])=>({
  key:depth(spot.x,spot.y),
  draw(g,elapsed,look,bowRow=0){
   const format=atlas&&spot===clerk?atlas:null;
   const [x,y]=xy(spot.x,spot.y),[w,h]=cell,[a,b]=format?.anchor??onFloor;
   if(format)g.imageSmoothingEnabled=false;
   const col=frame(elapsed,look),row=format&&elapsed>=0&&elapsed<format.greeting.at(-1).until?bowRow:0;
   g.drawImage(image,col*w,row*h,w,h,x-a*scale,y-b*scale,w*scale,h*scale);
   if(format)g.imageSmoothingEnabled=true;
  }
 }));
}
