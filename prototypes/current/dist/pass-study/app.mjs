import {bindPad,screenMove} from '../movement.mjs?v=pass1';
import {createRenderer,project,unprojectSample,W,H,S,OX,OY} from '../corner/render.mjs?v=pass1&v=c2field';
import {cameras} from '../webgl/camera.mjs?v=pass1';
import {facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {CAM,markers,route,player,step,place,datum} from './layout.mjs';
import {build,color} from './art.mjs';
const $=k=>document.getElementById(k),fx=$('atmosphere').getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const pressed=new Set(),views=[...document.querySelectorAll('[data-view][aria-pressed]')],stops=[...document.querySelectorAll('[data-stop]')];
let p=player(markers.entry),way=0,prev=0,fxAt=-Infinity,dirty=true,face=0,drag=[0,0],view='game',renderer,release=()=>{};
const diagram=(id,real)=>{
 const svg=$(id),ns='http://www.w3.org/2000/svg';
 const el=(tag,attr)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))a.setAttribute(k,v);svg.append(a);return a;};
 const p=Object.fromEntries(datum.map(({id,image,world})=>[id,real?project(CAM,...world).slice(0,2):image]));
 el('polyline',{class:'trail',points:['entry','cairn','bend','lookout','farTrail'].map(k=>p[k].join(',')).join(' ')});
 for(const {id,title,offset:[dx,dy]} of datum){
  const [x,y]=p[id],w=title.length*11+10,l=Math.max(5,Math.min(W-w-4,x+dx)),t=Math.max(4,Math.min(H-19,y+dy));
  el('line',{class:'lead',x1:x,y1:y,x2:l+w/2,y2:t+7});el('circle',{cx:x,cy:y,r:4});
  el('rect',{x:l,y:t,width:w,height:17,rx:3});el('text',{x:l+5,y:t+12}).textContent=title;
 }
};
diagram('ref-points',false);diagram('game-points',true);
$('points').onclick=()=>{const on=$('points').getAttribute('aria-pressed')!=='true';$('points').setAttribute('aria-pressed',String(on));$('ref-points').toggleAttribute('hidden',!on);$('game-points').toggleAttribute('hidden',!on);};
const status=t=>{if($('status').textContent!==t)$('status').textContent=t;};
function halt(){way=0;pressed.clear();release();drag=[0,0];}
function select(v){view=v;halt();$('frames').dataset.view=v;
 $('game-frame').hidden=v==='concept';$('ref-frame').hidden=v==='game';$('actions').hidden=v==='concept';$('deck').hidden=v==='concept';
 for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===v));
 dirty=true;
}
for(const b of views)b.onclick=()=>select(b.dataset.view);
function spot(k){halt();p=player(markers[k]);face=0;dirty=true;status(place(p));}
const sky=Array.from({length:15},(_,i)=>({x:((i*131+17)%213)/213,y:101+(i*91%264),r:14+(i*13%22),k:4+i%5}));
function atmosphere(t){
 fx.clearRect(0,0,W,H);
 const cam=cameras[CAM];
 for(const a of sky){
  const x=436+((a.x+t*.009)%1)*292,y=a.y+3*Math.sin(t*.18+a.x*18);
  const visible=(x,y)=>x>414&&x<W-1&&renderer.visible(CAM,...unprojectSample(cam,x,y,-32,S,OX,OY));
  if(![[-1,0],[0,-1],[0,0],[1,0],[0,1]].every(([u,v])=>visible(x+u*a.r,y+v*a.k)))continue;
  fx.save();fx.translate(x,y);fx.scale(a.r,a.k);
  const g=fx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(255,234,202,.095)');g.addColorStop(1,'rgba(255,234,202,0)');
  fx.fillStyle=g;fx.fillRect(-1,-1,2,2);fx.restore();
 }
}
function tick(t){
 const dt=Math.min(.035,(t-prev)*.001);prev=t;
 if(view!=='concept'){
  const been=p.moving;let moved=false;
  if(way){
   const [x,z]=route[way],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.023){if(++way>=route.length){way=0;status('見晴らし台に到着');}}
   else{const k=Math.min(d,dt*2.36);moved=step(p,dx/d*k,dz/d*k);if(!moved&&dt>.009){way=0;status('足場の端で停止');}}
  }else if(pressed.size||drag.some(Boolean)){
   let x=0,y=0;for(const k of pressed){x+=key[k][0];y+=key[k][1];}
   const [a,b]=screenMove(CAM,...(drag.some(Boolean)?drag:[x,y]));moved=step(p,a*dt*2.16,b*dt*2.16);
  }
  if(moved||dirty||moved!==been){p.moving=moved;face=facingFor(p.dir,face);renderer.paint(CAM,p,face);dirty=false;if(moved)status(place(p));}
  if(t-fxAt>32&&(!reduce.matches||moved||!Number.isFinite(fxAt))){atmosphere(reduce.matches?0:t*.001);fxAt=t;}
 }
 requestAnimationFrame(tick);
}
try{
 renderer=await createRenderer($('scene'));
 renderer.setupLandscape(build(),CAM,color);
 release=bindPad($('pad'),(x,y)=>{if(x||y)way=0;drag=[x,y];});
 for(const b of stops){b.disabled=false;b.onclick=()=>spot(b.dataset.stop);}
 $('tour').disabled=false;$('tour').onclick=()=>{spot('entry');way=1;};
 $('pad').setAttribute('aria-disabled','false');status(place(p));
 addEventListener('keydown',e=>{if(view!=='concept'&&key[e.code]){e.preventDefault();way=0;pressed.add(e.code);}});
 addEventListener('keyup',e=>pressed.delete(e.code));
 addEventListener('blur',()=>pressed.clear());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pressed.clear();});
 requestAnimationFrame(t=>{prev=t;tick(t);});
}catch(e){console.error(e);status('峠を表示できませんでした。ページを開き直してください。');}
