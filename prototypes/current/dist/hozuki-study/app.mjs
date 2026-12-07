import {bindPad,screenMove} from '../movement.mjs?v=hozuki2';
import {project,makeSoftware,W,H} from '../corner/render.mjs?v=hozuki2';
import {hizukiAtlas,atlasWidth,atlasHeight} from '../webgl/hizuki.mjs?v=c2field';
import {map,CAM,TILE,WATER,SPEED,X,Z,floor,canStand,player,step,routes,route,place} from './model.mjs?v=canon2';
import {mesh} from './art.mjs?v=canon2';
const $=s=>document.getElementById(s), ctx=$('scene').getContext('2d',{alpha:false});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val;};
const messages={intro:'道をタップするか、8方向パッドで移動。中央の木橋を渡ると、北の鐘撞堂と茶屋へ歩けます。'};
const make=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}).getContext('2d');
const safe=(x,a,b)=>Math.min(b,Math.max(a,x));
const padding=0,scale=1.36,zoom=2.10,BW=W*scale,BH=H*scale;
const keys=new Set(),table={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
let p=player(),overview=false,labeling=false,routeList=[],routeTitle='',drag=[0,0],dirty=true,poseLast=false,last=0,atWater=0,cam=null,ready=false;
let raster, base, sprite, scratch;
const cancel=()=>{keys.clear();drag=[0,0];release();routeList=[];routeTitle='';};
const release=bindPad($('virtualPad'),(x,y)=>{drag=[x,y];if(x||y){routeList=[];routeTitle='';}});
const clampCam=(x,y)=>[safe(x,0,BW-BW/zoom),safe(y,0,BH-BH/zoom)];
const groundLook=p=>{
 const [x,y]=project(CAM,p.x,p.foot,p.z);
 return clampCam(x*scale-BW/zoom*.52,y*scale-BH/zoom*.58);
};
const frame=(x,z,y=0)=>project(CAM,X(x),y,Z(z));
function moveTo(to,title=''){
 if(!ready)return;
 routeList=route([p.u,p.v],to);routeTitle=title;
 set('status',routeList.length?(title?title+'へ歩く':'目標地点へ歩く'):'水路や壁は通れません。道の上を選んでください。');
}
for(const [name,to] of routes){
 const button=document.createElement('button');button.type='button';button.textContent=name+'へ';
 button.onclick=()=>{button.closest('details').open=false;moveTo(to,name);};$('targets').append(button);
}
const notes=map.buildings.filter(b=>['bell','tea','inn'].includes(b.type)||b.name==='兵具屋').map(b=>[b.name,...b.approach,.02]);
notes.push(['中央の木橋',11.4,9.44,.1],['南西の畑',4,14.98,.04]);
function paint(t){
 const z=overview?1:zoom, tl=overview?[0,0]:cam;
 const cs=z/scale,[u,v]=tl;
 ctx.imageSmoothingEnabled=true;ctx.drawImage(base.canvas,u,v,BW/z,BH/z,0,0,W,H);
 ctx.save();ctx.lineCap='round';ctx.lineWidth=.55;
 for(let i=0;i<135;i++){
  const j=(i*37%61)/61,[top,depth]=map.river;
  const x=((i*59/13+j+t*.42)%24),zz=top+.13+(i*19%67)/67*(depth-.28);
  if(!raster.visible(CAM,X(x),WATER+.002,Z(zz),.018))continue;
  const [xx,yy]=frame(x,zz,WATER+.002);
  const sx=(xx*scale-u)*cs,sy=(yy*scale-v)*cs;
  ctx.strokeStyle='rgba(212,244,212,'+(.08+.18*Math.sin(i*2.31+t*1.9)**2)+')';
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx+(.6+i%7)*z,sy+.1);ctx.stroke();
 }
 ctx.restore();
 const g=raster.paintActor(sprite,p,p.dir,u,v,cs);
 sprite.putImageData(g.patch,0,0);
 ctx.drawImage(sprite.canvas,0,0,g.patch.width,g.patch.height,g.x,g.y,g.patch.width,g.patch.height);
 if(labeling){
  ctx.font='11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const [name,x,z,y] of notes){
   const [vX,vY]=frame(x,z,y),sx=(vX*scale-u)*cs,sy=(vY*scale-v)*cs-10,b=ctx.measureText(name).width+10;
   if(sx-b/2<2||sx+b/2>W-2||sy<12||sy>H-12)continue;
   ctx.fillStyle='#263730dc';ctx.fillRect(sx-b/2,sy-8,b,16);ctx.fillStyle='#fff2d2';ctx.fillText(name,sx,sy);
  }
 }
}
function tick(t){
 const dt=Math.min(.038,(t-last)*.001);last=t;
 let moved=false;
 if(drag.some(Boolean)||keys.size){
   let x=0,z=0;for(const k of keys){x+=table[k][0];z+=table[k][1];}
   if(drag.some(Boolean))[x,z]=drag;
   const [u,v]=screenMove(CAM,x,z);moved=step(p,u*SPEED*dt/TILE,v*SPEED*dt/TILE);
 }else if(routeList.length){
   const [x,z]=routeList[0],du=x-p.u,dv=z-p.v,d=Math.hypot(du,dv);
   if(d<.025){
    routeList.shift();if(!routeList.length){set('status',routeTitle?routeTitle+'に到着しました。':place(p.u,p.v)+'に到着しました。');routeTitle='';}
   }else{
    const k=Math.min(d,SPEED*dt/TILE);moved=step(p,du/d*k,dv/d*k,false);
    if(!moved&&dt>.001){routeList=[];set('status','道の端で止まりました。');}
   }
 }
 p.moving=moved;
 const goal=groundLook(p), swaying=Math.hypot(goal[0]-cam[0],goal[1]-cam[1])>.18;
 if(swaying){const n=1-Math.exp(-dt*12);cam=cam.map((v,i)=>v+(goal[i]-v)*n);}
 if(moved||poseLast!==moved||dirty||(!overview&&swaying)||(!reduced.matches&&t-atWater>46)){
  paint(reduced.matches?0:t*.001);dirty=false;atWater=t;set('where',place(p.u,p.v));
 }
 poseLast=moved;requestAnimationFrame(tick);
}
function targetFromTap(e){
 const r=$('scene').getBoundingClientRect(),col=(e.clientX-r.left)/r.width*W,row=(e.clientY-r.top)/r.height*H;
 const tl=overview?[0,0]:cam,sc=(overview?1:zoom)/scale,q=(xx,yy)=>[xx*sc-tl[0]*sc,yy*sc-tl[1]*sc];
 let pick=null,best=Infinity;
 for(let z=.12;z<map.size[1];z+=.21)for(let x=.12;x<map.size[0];x+=.21){
  if(!canStand(x,z))continue;
  const [a,b]=q(...frame(x,z,floor(x,z))),d2=(a-col)**2+(b-row)**2;
  if(d2<best){best=d2;pick=[x,z];}
 }
 if(pick&&best<45**2)moveTo(pick);
}
let down=null;
$('scene').addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
$('scene').addEventListener('pointerup',e=>{if(ready&&down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<10)targetFromTap(e);down=null;});
$('scene').addEventListener('pointercancel',()=>{down=null});
addEventListener('keydown',e=>{if(!ready||!table[e.code]||/BUTTON|INPUT|TEXTAREA|SELECT|SUMMARY/.test(document.activeElement?.tagName))return;e.preventDefault();routeList=[];keys.add(e.code)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
$('overview').onclick=()=>{overview=!overview;$('overview').textContent=overview?'追従':'全景';$('overview').setAttribute('aria-pressed',String(overview));dirty=true;};
$('labels').onclick=()=>{labeling=!labeling;$('labels').setAttribute('aria-pressed',String(labeling));dirty=true;};
$('reset').onclick=()=>{cancel();p=player();cam=groundLook(p);set('status',messages.intro);dirty=true;};
try{
 const avatar=new Image();avatar.src=hizukiAtlas;await avatar.decode();
 scratch=make(atlasWidth,atlasHeight);scratch.drawImage(avatar,0,0);
 base=make(Math.round(BW),Math.round(BH));sprite=make(205,195);
 raster=makeSoftware(base,scratch.getImageData(0,0,atlasWidth,atlasHeight).data,scale,true,padding);
 const pixels=base.createImageData(base.canvas.width,base.canvas.height);
 pixels.data.set(raster.raster(mesh(),CAM,[],null,raw=>raw));base.putImageData(pixels,0,0);
 cam=groundLook(p);ready=true;$('loading').hidden=true;$('virtualPad').setAttribute('aria-disabled','false');requestAnimationFrame(tick);
}catch(e){console.error(e);set('loading','マップを読み込めませんでした。');}
