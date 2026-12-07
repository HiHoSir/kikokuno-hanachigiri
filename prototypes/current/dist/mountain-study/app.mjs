import {bindPad,screenMove} from '../movement.mjs';
import {dockMapPad} from '../map-pad.mjs?v=landscape1';
import {createRenderer,project,W,H,S,PIXEL} from '../corner/render.mjs?v=lens1&v=c2field';
import {cell,facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {CAM,markers,route,player,step,place,datum,stream,WATER} from './layout.mjs';
import {build,color} from './art.mjs';
import {cameras} from '../webgl/camera.mjs';
import {C2_BODY_PX,localHeroHeight,localStageZoom,localViewOrigin} from '../local-camera.mjs?v=1';
const $=k=>document.getElementById(k),fx=$('water').getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const pressed=new Set(),views=[...document.querySelectorAll('[data-view][aria-pressed]')],stops=[...document.querySelectorAll('[data-stop]')];
let p=player(markers.entry),way=0,prev=0,fxAt=-Infinity,dirty=true,face=0,drag=[0,0],view='game',renderer,release=()=>{};
// Match the C2 front sheet's visible pixels, not the 144 px transparent cell.
const heroHeight=C2_BODY_PX*S*PIXEL*cell.scale*(cameras[CAM].actorScale??1);
const stage=$('scene').parentElement.parentElement, world=$('world-layer');
const cameraCheck=$('points');
let camera=null, cameraSize=null, cameraFoot=null;
const qa=new URL(location.href).searchParams.has('qa');
function follow(dt=0){
 if(!dt||!cameraSize){
  const target=localHeroHeight(window);
  const inspection=view!=='game'||cameraCheck.getAttribute('aria-pressed')==='true';
  stage.style.maxWidth=inspection?'':Math.floor(W*target/(heroHeight*1.2))+'px';
  const width=stage.clientWidth,height=stage.clientHeight;
  if(!width||!height)return;
  cameraSize={width,height,scale:inspection?1:localStageZoom(window,width,W,heroHeight)};
 }
 const {width,height,scale}=cameraSize;
 if(dt&&cameraFoot&&cameraFoot[0]===p.x&&cameraFoot[1]===p.z&&cameraFoot[2]===p.foot&&cameraFoot[3])return;
 const [x,y]=project(CAM,p.x,p.foot,p.z);
 const [ox,oy]=localViewOrigin(x,y,W,H,scale,.5,.63);
 const goal=[ox*width/W*scale,oy*height/H*scale];
 if(!camera||camera.scale!==scale||!dt)camera={x:goal[0],y:goal[1],scale};
 else {
  const t=1-Math.exp(-dt*12);
  camera.x+=(goal[0]-camera.x)*t;camera.y+=(goal[1]-camera.y)*t;
 }
 cameraFoot=[p.x,p.z,p.foot,Math.hypot(goal[0]-camera.x,goal[1]-camera.y)<.06];
 world.style.transform=`translate(${-camera.x}px,${-camera.y}px) scale(${scale})`;
 if(qa)stage.dataset.camera=JSON.stringify({
  scale, cssHeroHeight:heroHeight*width/W*scale, x:camera.x,y:camera.y, p:[p.x,p.z,p.foot]
 });
}
new ResizeObserver(()=>follow()).observe(stage);
addEventListener('resize',()=>follow());
const diagram=(id,real)=>{
 const svg=$(id),ns='http://www.w3.org/2000/svg';
 const el=(tag,attr)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))a.setAttribute(k,v);svg.append(a);return a;};
 const p=Object.fromEntries(datum.map(({id,image,world})=>[id,real?project(CAM,...world).slice(0,2):image]));
 el('polyline',{class:'trail',points:['entry','lowerFoot','lowerHead','upperFoot','upperHead','bell'].map(k=>p[k].join(',')).join(' ')});
 for(const {id,title,offset:[dx,dy]} of datum){
  const [x,y]=p[id],w=title.length*11+10,l=Math.max(5,Math.min(W-w-4,x+dx)),t=Math.max(4,Math.min(H-19,y+dy));
  el('line',{class:'lead',x1:x,y1:y,x2:l+w/2,y2:t+7});el('circle',{cx:x,cy:y,r:4});
  el('rect',{x:l,y:t,width:w,height:17,rx:3});el('text',{x:l+5,y:t+12}).textContent=title;
 }
};
diagram('ref-points',false);diagram('game-points',true);
function points(on){cameraCheck.setAttribute('aria-pressed',String(on));$('ref-points').toggleAttribute('hidden',!on);$('game-points').toggleAttribute('hidden',!on);}
cameraCheck.onclick=()=>{points(cameraCheck.getAttribute('aria-pressed')!=='true');follow();};

const status=t=>{if($('status').textContent!==t)$('status').textContent=t;};
function halt(){way=0;pressed.clear();release();drag=[0,0];}
function select(v){view=v;halt();if(v==='game')points(false);$('frames').dataset.view=v;
 $('game-frame').hidden=v==='concept';$('ref-frame').hidden=v==='game';$('actions').hidden=v==='concept';$('deck').hidden=v==='concept';
 for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===v));
 dirty=true;follow();
}
for(const b of views)b.onclick=()=>select(b.dataset.view);
function spot(k){halt();p=player(markers[k]);face=0;dirty=true;follow();status(place(p));}
const frac=t=>t-Math.floor(t),hash=i=>frac(Math.sin(i*31.81+4.3)*7416.98);
function water(t){
 fx.clearRect(0,0,W,H);
 for(let i=0;i<88;i++){
  const z=-18+frac(hash(i+67)+t*(.046+.044*hash(i+31)))*32,[x0,w]=stream(z);
  const x=x0+(hash(i*17+34)-.5)*w*1.62,y=WATER+.024;
  if(!renderer.visible(CAM,x,y,z)||!renderer.visible(CAM,x+.046,y,z+.23))continue;
  const a=project(CAM,x,y,z),b=project(CAM,x+.046,y,z+.23);
  fx.strokeStyle='rgba(196,235,215,'+(.10+.40*(Math.sin(i+t*2.7)**4))+')';
  fx.lineWidth=.68;fx.beginPath();fx.moveTo(a[0],a[1]);fx.lineTo(b[0],b[1]);fx.stroke();
 }
}
function tick(t){
 const dt=Math.min(.035,(t-prev)*.001);prev=t;
 if(view!=='concept'){
  const been=p.moving;let moved=false;
  if(way){
   const [x,z]=route[way],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.023){if(++way>=route.length){way=0;status('鐘楼前に到着');}}
   else{const k=Math.min(d,dt*2.36);moved=step(p,dx/d*k,dz/d*k);if(!moved&&dt>.009){way=0;status('足場の端で停止');}}
  }else if(pressed.size||drag.some(Boolean)){
   let x=0,y=0;for(const k of pressed){x+=key[k][0];y+=key[k][1];}
   const [a,b]=screenMove(CAM,...(drag.some(Boolean)?drag:[x,y]));moved=step(p,a*dt*2.16,b*dt*2.16);
  }
  if(moved||dirty||moved!==been){p.moving=moved;face=facingFor(p.dir,face);renderer.paint(CAM,p,face);dirty=false;if(moved)status(place(p));}
  follow(dt);
  if(t-fxAt>32&&(!reduce.matches||moved||!Number.isFinite(fxAt))){water(reduce.matches?0:t*.001);fxAt=t;}
 }
 requestAnimationFrame(tick);
}
try{
 renderer=await createRenderer($('scene'));
 renderer.setupLandscape(build(),CAM,color);
 release=bindPad($('pad'),(x,y)=>{if(x||y)way=0;drag=[x,y];});
 dockMapPad($('pad'),stage,release);
 for(const b of stops){b.disabled=false;b.onclick=()=>spot(b.dataset.stop);}
 $('tour').disabled=false;$('tour').onclick=()=>{spot('entry');way=1;};
 $('pad').setAttribute('aria-disabled','false');status(place(p));
 addEventListener('keydown',e=>{if(view!=='concept'&&key[e.code]){e.preventDefault();way=0;pressed.add(e.code);}});
 addEventListener('keyup',e=>pressed.delete(e.code));
 addEventListener('blur',()=>pressed.clear());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pressed.clear();});
 requestAnimationFrame(t=>{prev=t;tick(t);});
}catch(e){console.error(e);status('村を表示できませんでした。ページを開き直してください。');}
