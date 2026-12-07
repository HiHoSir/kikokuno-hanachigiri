import {bindPad,screenMove} from '../movement.mjs';
import {makeSoftware,project,W,H} from '../corner/render.mjs?v=field1';
import {cameras} from '../webgl/camera.mjs?v=atlas2';
import {CAM,player,step,place,river,waterLevel} from '../field-study/layout.mjs';
import {build,color} from '../field-study/art.mjs';
import {START,WALK,encounterAt,readyToReplay,fase} from './continuity.mjs';
import {rasterRear,makeRearLayer,footShadow} from './rear.mjs';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d',{alpha:false}),stage=$('stage');
function fixed(){const c=document.createElement('canvas');c.width=W;c.height=H;return c;}
const field=fixed(),rear=fixed(),fx=fixed();
const bg=field.getContext('2d'),rctx=rear.getContext('2d'),fctx=fx.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const qa=new URLSearchParams(location.search).has('qa');
function image(url){return new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>fail(new Error(url));i.src=url;});}
const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
let geometry,ortho,atl,walkImg,standImg,heroImg,enemyImg,heroLayer,enemyLayer,rearView;
let p=player(START),event=null,start=0,last=0,mode='loading',arr=null,ix=0,stick=[0,0],down=new Set(),release=()=>{},armed=true;
const dirs=['S','SE','E','NE','N','NW','W','SW'];
const sole=[133,135,138,139,139,139,138,135],width=96,height=144;
const status=(s)=>{if($('status').textContent!==s)$('status').textContent=s;};
function halt(){arr=null;ix=0;down.clear();release();stick=[0,0];p.moving=false;}
function phase(name){
 mode=name;stage.dataset.phase=name;$('back').hidden=name!=='battle';$('pad').setAttribute('aria-disabled',String(name!=='walk'));
 $('demo').disabled=name!=='walk';$('reset').disabled=name==='loading'||name==='transition';
 if(name!=='transition')$('contact').style.opacity='0';
}
function reset(){halt();p=player(START);armed=true;event=null;phase('walk');status('川の木橋へ');}
function returnToWalk(){
 if(mode!=='battle'||!event)return;
 // Keep exact world-space and walking direction; wait until outside the encounter strip before arming again.
 p={...event.hero,moving:false};event=null;armed=false;phase('walk');status('探索に戻った');
}
function makeField(){
 ortho=makeSoftware(bg,new Uint8ClampedArray(256*384*4));
 const raw=ortho.raster(geometry,CAM,[],null,color),im=bg.createImageData(W,H);im.data.set(raw);bg.putImageData(im,0,0);
}
function fieldActor(g,pose){
 const [x,y]=project(CAM,pose.x,pose.foot+.012,pose.z);
 const a=atl.motions[pose.moving?'walk':'stand'],row=a.dirs.indexOf(dirs[pose.dir]),i=pose.moving?Math.floor((pose.dist/.84%1)*a.counts[row]):0;
 const scale=.45,dx=x-width/2*scale,dy=y-sole[row]*scale;
 const [sx,sy,sz]=[pose.x,pose.foot+.02,pose.z];
 if(ortho.visible(CAM,sx,sy,sz,.13)){
  g.beginPath();g.ellipse(x,y,8,3.25,0,0,Math.PI*2);g.fillStyle='#212c26a1';g.fill();
 }
 if(!ortho.visible(CAM,sx,sy+.53,sz,.34))return;
 g.imageSmoothingEnabled=false;g.drawImage(pose.moving?walkImg:standImg,i*width,row*height,width,height,dx,dy,width*scale,height*scale);g.imageSmoothingEnabled=true;
}
function drawRiver(t){
 fctx.clearRect(0,0,W,H);
 for(let i=0;i<63;i++){
  const z=-5.9+((i*.227+t*.17)%10+10)%10,r=river(z),x=r.x+Math.sin(i*7.31)*r.w*.72,y=waterLevel(z)+.018;
  if(!ortho.visible(CAM,x,y,z,.074))continue;
  const a=project(CAM,x,y,z),b=project(CAM,x+.058,y,z+.071);
  fctx.beginPath();fctx.moveTo(a[0],a[1]);fctx.lineTo(b[0],b[1]);fctx.strokeStyle=i%4?'#c1e7df47':'#d2f5ed77';fctx.lineWidth=.8;fctx.stroke();
 }
}
const destDot=(t)=>{
 const dot=project(CAM,1.12,.95,.36),a=.30+.09*Math.sin(t*.005);
 ctx.beginPath();ctx.ellipse(dot[0],dot[1],7,4,0,0,Math.PI*2);ctx.fillStyle='rgba(235,201,125,'+a+')';ctx.fill();
 ctx.strokeStyle='#ffe3a781';ctx.lineWidth=.8;ctx.stroke();
};
function paintField(pose,t,zoom=0){
 const [x,y]=project(CAM,pose.x,pose.foot,pose.z),k=1+zoom*.86;
 ctx.save();ctx.translate(mix(x,W*.444,zoom),mix(y,H*.64,zoom));ctx.scale(k,k);ctx.translate(-x,-y);
 ctx.drawImage(field,0,0);
 ctx.drawImage(fx,0,0);
 if(!zoom)destDot(t);fieldActor(ctx,pose);ctx.restore();
}
function prepareRear(){
 rearView=rasterRear(geometry,event,rctx);rctx.putImageData(rearView.img,0,0);
 footShadow(rctx,rearView,event.hero,.255);footShadow(rctx,rearView,event.foe,.49);
 heroLayer=makeRearLayer(rctx,rearView,heroImg,event.hero,1.12);
 enemyLayer=makeRearLayer(rctx,rearView,enemyImg,event.foe,1.34);
}
function begin(t){
 const found=encounterAt(p);
 if(!found)return;
 event=found;start=t;halt();phase('transition');status('接敵');
 // Let the approach paint first, then prepare the fixed camera once, not every animation frame.
 rearView=null;heroLayer=null;enemyLayer=null;
}
function drawBattle(alpha,t){
 ctx.drawImage(rear,0,0);
 if(enemyLayer&&alpha>0){
  ctx.globalAlpha=alpha;ctx.drawImage(enemyLayer.s,enemyLayer.left,enemyLayer.top+(reduce.matches?0:(1-alpha)*8));ctx.globalAlpha=1;
 }
 if(heroLayer)ctx.drawImage(heroLayer.s,heroLayer.left,heroLayer.top);
 const v=ctx.createRadialGradient(332,222,133,332,222,422);v.addColorStop(0,'#2b271c00');v.addColorStop(1,'#14231e4e');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}
function advance(dt){
 let src=stick;
 if(down.size){src=[0,0];for(const k of down){src[0]+=keys[k][0];src[1]+=keys[k][1];}}
 if(src.some(Boolean)){arr=null;const [dx,dz]=screenMove(CAM,...src);step(p,dx*dt*2.08,dz*dt*2.08);}
 else if(arr){
  const [x,z]=arr[ix],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
  if(d<.03){if(++ix>=arr.length)halt();}
  else{const k=Math.min(dt*2.42,d);if(!step(p,dx/d*k,dz/d*k)&&dt>.015)halt();}
 }else p.moving=false;
}
function tick(t){
 const dt=Math.max(0,Math.min(.042,(t-last)/1000));last=t;
 if(!document.hidden){
  if(mode==='walk'){
   const moved0=p.dist;advance(dt);
   if(!armed&&!readyToReplay(p.x,p.z))armed=true;
   if(armed&&p.dist!==moved0&&encounterAt(p))begin(t);
   if(mode==='walk'){
    if(p.moving)status(place(p));
    if(!reduce.matches||p.moving||!fx.dataset.done){drawRiver(reduce.matches?0:t*.001);fx.dataset.done='1';}
    paintField(p,t);
   }
  }
  if(mode==='transition'){
   const elapsed=t-start,f=fase(elapsed,reduce.matches);
   if(!rearView&&elapsed>=Math.max(0,f.cut-125))prepareRear();
   if(elapsed<f.cut||!rearView){paintField(event.hero,t,ease(f.approach));}
   else{drawBattle(ease(f.enemy),t);if(f.ready){phase('battle');status('岩根の守り手');}}
   if(mode==='transition')$('contact').style.opacity=String(Math.max(0,Math.min(1,(elapsed-80)/180,(f.finish-elapsed)/200)));
  }else if(mode==='battle')drawBattle(1,t);
  if(qa){
   canvas.dataset.player=JSON.stringify({x:p.x,z:p.z,foot:p.foot});
   canvas.dataset.lock=event?JSON.stringify(event.hero):'';
   canvas.dataset.silhouettes=heroLayer&&enemyLayer?JSON.stringify([heroLayer.visible/heroLayer.solid,enemyLayer.visible/enemyLayer.solid]):'';
  }
 }
 requestAnimationFrame(tick);
}
try{
 [atl,standImg,walkImg,heroImg,enemyImg]=await Promise.all([
  fetch('../inn-study/assets/atlas.json').then(r=>r.json()),image('../inn-study/assets/hizuki-stand.png'),image('../inn-study/assets/hizuki-walk.png'),image('./assets/hizuki-shoulder.png'),image('./assets/river-guardian.png')
 ]);
 geometry=build();makeField();release=bindPad($('pad'),(x,y)=>{stick=[x,y];if(x||y)arr=null;});
 $('demo').onclick=()=>{reset();arr=WALK;ix=1;};$('reset').onclick=reset;$('back').onclick=returnToWalk;
 addEventListener('keydown',e=>{if(mode==='walk'&&keys[e.code]){e.preventDefault();down.add(e.code);arr=null;}});
 addEventListener('keyup',e=>down.delete(e.code));addEventListener('blur',halt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
 reset();requestAnimationFrame(t=>{last=t;tick(t);});
}catch(e){console.error(e);status('表示できませんでした。ページを開き直してください。');}
