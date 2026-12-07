import {ground,depth} from '../inn-study/space.mjs';
import {trace,clerk} from '../gear-study/layout.mjs';
import {bounds,makeDepthScene} from '../gear-study/depth-scene.mjs';
import {shadow} from '../gear-study/art.mjs';
export const start=[286,132], span=.81, speed=92, stride=40;
const walkDir=ground(-1,1),l=Math.hypot(...walkDir),delta=walkDir.map(x=>x/l*speed*span);
export const finish=start.map((x,i)=>x+delta[i]);
export const okRoute=()=>trace(...start,...finish);
export const roomPoint=t=>start.map((v,i)=>v+delta[i]*Math.max(0,Math.min(t/span,1)));
const image=url=>{const img=new Image();img.src=url;return img.decode().then(()=>img);};
export function reviewInShop(frames){
 const root=document.getElementById('shop-review'),button=document.getElementById('shop-walk'),message=document.getElementById('shop-note');
 const contexts=['shop-ref','shop-new'].map(id=>document.getElementById(id).getContext('2d',{alpha:false}));
 const quiet=matchMedia('(prefers-reduced-motion: reduce)');
 const [left,top,right,bottom]=bounds;
 const [x0,y0,factor]=[103,27,2.10];
 let ready=null,stamp=null,transit=0;
 async function make(){
  if(!okRoute())throw Error('The practice path is no longer clear');
  const base='../gear-study/assets/';
  const [room,depthmap]=await Promise.all([image(base+'room-volume.webp'),image(base+'room-depth.png')]);
  return makeDepthScene(room,depthmap);
 }
 function paint(scene,t,moving){
  const [x,y]=roomPoint(t),d=depth(x,y),k=50/96;
  const f=Math.floor(((t*speed/stride)%1)*8);
  for(const [idx,g] of contexts.entries()){
   const surf=g.canvas;
   g.setTransform(1,0,0,1,0,0);g.fillStyle='#29342b';g.fillRect(0,0,surf.width,surf.height);
   g.setTransform(factor,0,0,factor,-x0*factor,-y0*factor);
   g.imageSmoothingEnabled=true;
   g.drawImage(scene.base,left,top,right-left,bottom-top);
   shadow(g,x,y,10.5,6,.43,0);
   const npc=()=>scene.actor(g,frames.gear,0,0,96,144,clerk.x,clerk.y,48,138,k,true,true);
   const pose=idx?frames.pixel:(moving?frames.walk:frames.stand),
    row=idx?(moving?1:0):5, col=moving?f:(idx?1:0);
   const hero=()=>scene.actor(g,pose,col*96,row*144,96,144,x,y,48,139,k,true);
   if(d<depth(clerk.x,clerk.y)){hero();npc();}else{npc();hero();}
  }
  root.dataset.motion=moving?'walking':'still';
 }
 root.addEventListener('toggle',async()=>{
  if(!root.open){transit++;stamp=null;button.disabled=false;return;}
  button.disabled=true;
  try{ready??=make();const scene=await ready;if(!root.open)return;paint(scene,0,false);message.textContent='同じ店内を、元の版と新しい版が同じ速度で歩きます。';button.disabled=false;}
  catch(e){console.error(e);message.textContent='店内の素材を読み込めませんでした。';}
 });
 button.onclick=async()=>{
  if(!ready||!root.open)return;
  const scene=await ready,id=++transit;stamp=null;button.disabled=true;
  if(quiet.matches){paint(scene,span,false);button.disabled=false;return;}
  function loop(now){
   if(!root.open||transit!==id)return;
   stamp??=now;
   const t=Math.min(span,(now-stamp)/1000);
   paint(scene,t,t<span);
   if(t<span)requestAnimationFrame(loop);
   else {button.disabled=false;button.textContent='もう一度歩く';}
  }
  requestAnimationFrame(loop);
 };
}
