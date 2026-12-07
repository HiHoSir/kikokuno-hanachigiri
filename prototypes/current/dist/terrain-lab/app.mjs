import {bindPad,screenMove} from '../movement.mjs';
import {createRenderer,project,W,H} from '../corner/render.mjs?v=c2field';
import {facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {WATER,scenes,field,groveFork,avatar,move,place} from './model.mjs?v=beach-grade';
import {build,gradeFor} from './art.mjs?v=beach-grade';
import {paintSwash} from './swash.mjs?v=beach-grade';
const $=k=>document.getElementById(k),fx=$('effects').getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const buttons=[...document.querySelectorAll('[data-map]')],pressed=new Set();
const meshes=new Map();
const frac=x=>x-Math.floor(x);
const hash=i=>frac(Math.sin(i*16.537+4.29)*17588.402);
let renderer,id,s,p,last=0,lastFX=-Infinity,route=null,way=0,face=0,drag=[0,0],dirty=true,release=()=>{};
function status(v){if($('status').textContent!==v)$('status').textContent=v;}
function halt(){route=null;pressed.clear();release();drag=[0,0];}
function teleport(point){lastFX=-Infinity;p=avatar(id,point);face=0;dirty=true;status(place(id,p.x,p.z));}
function loadMap(key){
 halt();id=key;s=scenes[id];
 for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.map===id));
 $('name').textContent=s.title;$('hint').textContent=s.hints;$('tour').textContent=s.focus;$('spot').textContent=s.spotLabel;$('fork').hidden=id!=='wood';
 $('scene').setAttribute('aria-label',s.title+'を緋月で歩く');
 let mesh=meshes.get(id);if(!mesh){mesh=build(id);meshes.set(id,mesh);}
 renderer.setupLandscape(mesh,s.cam,gradeFor(id));teleport(s.route[0]);fx.clearRect(0,0,W,H);
}
function play(path,to){halt();teleport(path[0]);route={path,to};way=1;}
function coastFX(t){
 const cam=s.cam, water=WATER+.017;
 function line(a,b,c,width){
  if(!renderer.visible(cam,a[0],water,a[1])||!renderer.visible(cam,b[0],water,b[1]))return;
  const u=project(cam,a[0],water,a[1]),v=project(cam,b[0],water,b[1]);
  fx.strokeStyle=c;fx.lineWidth=width;fx.beginPath();fx.moveTo(...u);fx.lineTo(...v);fx.stroke();
 }
 paintSwash(fx,cam,renderer.visible,p,t+1.40);
 for(let i=0;i<74;i++){
  const x=-8.9+hash(i*13+21)*12,z=-7.5+hash(i*7+71)*14.8,f=field('coast',x,z);
  if(f>=WATER-.025)continue;
  const m=frac(hash(i*17+7)+t*(.34+hash(i+6)*.16));
  const alpha=Math.sin(m*Math.PI)**4*(f>-.62?.47:.26);
  line([x+m*.17,z],[x+m*.17+.06+.16*hash(i*3+221),z+.035],'rgba(222,245,226,'+alpha+')',1);
 }
 if(p.foot<WATER&&p.moving){
  for(let i=0;i<2;i++){
   const e=frac(t*2.45+i*.5),r=.20+e*.38;
   for(let j=0;j<9;j++){
    const a=j/9*6.282,b=a+.39;
    line([p.x+r*Math.cos(a),p.z+r*Math.sin(a)],[p.x+r*Math.cos(b),p.z+r*Math.sin(b)],'rgba(230,249,224,'+((1-e)*.55)+')',1);
   }
  }
 }
}
function floating(t){
 const forest=id==='wood';
 for(let i=0;i<(forest?29:17);i++){
  const u=frac(hash(i*7+19)+t*(forest?.08:.23)),z=-4.9+hash(i*51+11)*8.0;
  const x=(forest?-2.34:-6.0)+hash(i*13+84)*(forest?4.6:9.2)+(u-.5)*(forest?.66:1.65);
  const h=field(id,x,z)+(forest?.46:0)+u*(forest?2.0:.45);
  if(!renderer.visible(s.cam,x,h,z))continue;
  const [sx,sy]=project(s.cam,x,h,z),alpha=Math.sin(u*Math.PI)**2*(forest?.41:.37);
  fx.fillStyle=forest?'rgba(249,236,152,'+alpha+')':'rgba(242,194,143,'+alpha+')';
  fx.fillRect(sx,sy,forest?1.5:2.5,1);
 }
}
function frame(t){
 const dt=Math.min(.033,(t-last)*.001);last=t;
 const prev=p.moving;let moving=false;
 if(route){
  const [x,z]=route.path[way],dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);
  if(l<.024){
   if(++way>=route.path.length){status(route.to);route=null;}
  }else{
   const distance=Math.min(l,dt*(id==='coast'&&p.foot<WATER?1.76:2.58));
   moving=move(id,p,dx/l*distance,dz/l*distance);
   if(!moving&&dt>.01){route=null;status('足場の端で停止');}
  }
 }else if(pressed.size||drag.some(Boolean)){
  let x=0,y=0;for(const k of pressed){x+=keys[k][0];y+=keys[k][1];}
  const [a,b]=screenMove(s.cam,...(drag.some(Boolean)?drag:[x,y]));
  const distance=dt*(id==='coast'&&p.foot<WATER?1.65:2.13);
  moving=move(id,p,a*distance,b*distance);
 }
 if(moving||dirty||prev!==moving){
  p.moving=moving;face=facingFor(p.dir,face);renderer.paint(s.cam,p,face,!!s.reveal);dirty=false;
  if(moving)status(place(id,p.x,p.z));
 }
 if(t-lastFX>=33&&(!reduced.matches||moving||prev!==moving||!Number.isFinite(lastFX))){
  lastFX=t;
  fx.clearRect(0,0,W,H);
  if(id==='coast')coastFX(reduced.matches?0:t*.001);
  else if(!reduced.matches)floating(t*.001);
 }
 requestAnimationFrame(frame);
}
try{
 renderer=await createRenderer($('scene'));
 release=bindPad($('pad'),(x,y)=>{if(x||y)route=null;drag=[x,y];});
 const hint=new URLSearchParams(location.search).get('map');loadMap(Object.hasOwn(scenes,hint)?hint:'coast');
 for(const b of buttons)b.onclick=()=>{if(b.dataset.map!==id)loadMap(b.dataset.map);};
 for(const k of ['tour','spot','fork','reset'])$(k).disabled=false;
 $('tour').onclick=()=>play(s.route,s.arrival);$('fork').onclick=()=>play(groveFork,'杉ノ森の脇道に到着');
 $('spot').onclick=()=>{halt();teleport(s.spot);};$('reset').onclick=()=>{halt();teleport(s.route[0]);};
 $('pad').setAttribute('aria-disabled','false');
 addEventListener('keydown',e=>{if(keys[e.code]){e.preventDefault();pressed.add(e.code);route=null;}});
 addEventListener('keyup',e=>pressed.delete(e.code));
 addEventListener('blur',()=>pressed.clear());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pressed.clear();});
 reduced.addEventListener?.('change',()=>{lastFX=-Infinity;});
 requestAnimationFrame(t=>{last=t;frame(t);});
}catch(e){console.error(e);status('地形を表示できませんでした。ページを開き直してください。');}
