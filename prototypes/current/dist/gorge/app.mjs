import {bindPad,screenMove} from '../movement.mjs';
import {createRenderer,project,W,H} from '../corner/render.mjs?v=gorge2&v=c2field';
import {facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {start,player,step,place,stops,tour,climb,river,WATER,FALL_Z,HEAD,fallingPoint,waterCenter} from './model.mjs';
import {buildGorge} from './terrain.mjs?v=rock-art';
import {gorgeColor} from './color.mjs?v=rock-art';
const $=s=>document.getElementById(s);
let cam='angled',mesh,path=tour,basin=false;
const fx=$('water-layer').getContext('2d');
const pressed=new Set(), key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const controls=[...document.querySelectorAll('[data-stop]'),$('tour'),$('climb')];
let p=player(...start),face=0,drag=[0,0],route=0,last=0,dirty=true,renderer;
function selectSpot(name){
 route=0;basin=name==='falls';p=player(...stops[name]);face=0;dirty=true;
 $('status').textContent=name==='falls'?'滝のそばの岸':place(p);
}
function follow(){
 const view=p.z < (cam==='gorgeUpper'?-5.90:-6.12)?'gorgeUpper':basin?'gorgeBasin':'angled';
 if(view===cam)return;
 cam=view;renderer.setupLandscape(mesh,cam,gorgeColor);dirty=true;
}
const hash=(n)=>{const q=Math.sin(n*32.391+7.011)*43791.51;return q-Math.floor(q);};
const tendrils=Array.from({length:55},(_,i)=>({x:hash(51+i),z:hash(27+i*13),w:hash(i+17)*.12+.05,phase:hash(i*3+71)}));
const streams=Array.from({length:90},(_,i)=>({x:hash(i*13+77),u:hash(i*31+9),w:hash(i*7+11),speed:.72+hash(65+i*3)*.32}));
const spray=Array.from({length:115},(_,i)=>({x:hash(i*29+11),t:hash(i*19+25),a:hash(i*11+13),w:hash(i*3+62)}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function waterPaint(t){
 fx.clearRect(0,0,W,H);
 const [sx,sy]=project(cam,p.x,p.foot,p.z);
 const allowed=(x,y)=>Math.abs(x-sx)>21||y>sy+9||y<sy-67;
 if(reduced.matches)t=.65;
 function at(x,y,z){
  if(!renderer.visible(cam,x,y,z))return null;
  const p=project(cam,x,y,z);
  return allowed(...p)?p:null;
 }
 function line(a,b,c,w){
  if(!a||!b)return;
  fx.strokeStyle=c;fx.lineWidth=w;fx.beginPath();fx.moveTo(a[0],a[1]);fx.lineTo(b[0],b[1]);fx.stroke();
 }
 for(const a of tendrils){
  const z=-4.58+((a.z+t*.063)%1)*13.7, ve=river(z);
  const x=ve.x+(a.x-.5)*ve.w*1.67, y=WATER+.014;
  line(at(x,y,z),at(x+a.w,y,z+.09),'rgba(154,205,214,'+(.12+.31*Math.max(0,Math.sin((t*.39+a.phase)*Math.PI*2))**2)+')',1);
 }
 // The same flow travels on the upper river, quickens as it crests the lip,
 // and stretches under gravity before disappearing into the impact zone.
 const fall=(band,u)=>{const [x,y,z]=fallingPoint(band,u);return at(x,y+.018,z+.052);};
 function flow(band,u){
  if(u>=0)return fall(band,u);
  const z=FALL_Z+u*3.35,edge=river(z),f=Math.min(1,-u*2.4);
  return at(edge.x+(band*2-1)*(.61+f*.56),HEAD+.025,z);
 }
 for(const a of streams){
  const u=((a.u+t*.88*a.speed)%1)*1.66-.66,tail=(.067+.077*a.w)*(u<0?1.12:1);
  const alpha=(.27+a.w*.63)*Math.min(1,(u+.66)*8,(1-u)*14);
  const c='rgba(232,247,232,'+alpha+')';
  line(flow(a.x,u-tail),flow(a.x,u-tail*.50),c,.65+a.w*1.15);
  line(flow(a.x,u-tail*.50),flow(a.x,u),c,.65+a.w*1.15);
 }
 // Ground-level foam shears downstream: rings thin out into broken white seams.
 const zi=FALL_Z+.60;
 for(let i=0;i<7;i++){
  const u=(t*.89+i/7)%1;
  for(let j=0;j<13;j++){
   const a=(j/13-.5)*Math.PI*1.42,b=a+.112+spray[(i*13+j)%115].a*.06;
   const pt=(v)=>at(waterCenter+Math.sin(v)*(.50+u*1.33),WATER+.03,zi+.09+u*.31+Math.cos(v)*(.16+u*1.20));
   line(pt(a),pt(b),'rgba(218,240,228,'+((1-u)**2*(.32+.19*spray[j+i].a))+')',1+1.3*(1-u));
  }
 }
 // Mist is a small underlay. The bright motion is ballistic splash,
 // thrown from the collision point instead of drifting bubbles.
 for(let i=0;i<16;i++){
  const a=spray[i],u=(t*.78+a.t)%1;
  const b=at(waterCenter+(a.x-.5)*(1.36+u*.83),WATER+.12+u*.53,zi+.10+a.w*.33+u*.58);
  if(!b)continue;
  const r=4+u*13,g=fx.createRadialGradient(b[0],b[1],0,b[0],b[1],r);
  g.addColorStop(0,'rgba(219,240,230,'+(Math.sin(u*Math.PI)*.30)+')');g.addColorStop(1,'rgba(219,240,230,0)');
  fx.fillStyle=g;fx.fillRect(b[0]-r,b[1]-r,2*r,2*r);
 }
 for(const a of spray){
  const u=(t*(1.23+a.w*.48)+a.t)%1;
  const pt=v=>{v=Math.max(0,v);return at(waterCenter+(a.x-.5)*(.92+v*(1.26+a.a)),WATER+.03+(2.15+a.w*2.97)*v*(1-v),zi+.035+v*(.43+a.a*1.22));};
  line(pt(u-.043),pt(u),'rgba(235,251,237,'+((.40+a.a*.55)*(1-u*.72))+')',.67+a.w*1.40);
 }
}
function tick(t){
 const dt=Math.min(.033,(t-last)*.001);last=t;
 const wasMoving=p.moving;let moving=false;
 if(route){
  const [x,z]=path[route],dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);
  if(l<.025){
   if(++route>=path.length){route=0;$('status').textContent=path===climb?'滝口の岩棚に到着':'西岸の滝そばに到着';}
  }else{
   const amount=Math.min(l,dt*2.1);
   moving=step(p,dx/l*amount,dz/l*amount);
   if(!moving&&dt>.001){route=0;$('status').textContent='足場の端で停止';}
  }
 }else if(pressed.size||drag.some(Boolean)){
  let x=0,y=0;
  for(const k of pressed){x+=key[k][0];y+=key[k][1];}
  const [a,b]=screenMove(cam,...(drag.some(Boolean)?drag:[x,y]));
  moving=step(p,a*dt*2.03,b*dt*2.03);
 }
 if(moving||dirty)follow();
 if(moving||dirty||wasMoving!==moving){p.moving=moving;face=facingFor(p.dir,face);renderer.paint(cam,p,face);dirty=false;}
 if(moving&&$('status').textContent!==place(p))$('status').textContent=place(p);
 waterPaint(t*.001);
 requestAnimationFrame(tick);
}
try{
 renderer=await createRenderer($('scene'));
 mesh=buildGorge();renderer.setupLandscape(mesh,cam,gorgeColor);
 renderer.paint(cam,p,face);
 $('status').textContent=place(p);
 $('pad').setAttribute('aria-disabled','false');
 const releasePad=bindPad($('pad'),(x,y)=>{if(x||y)route=0;drag=[x,y];});
 for(const b of controls)b.disabled=false;
 for(const b of document.querySelectorAll('[data-stop]'))b.onclick=()=>{releasePad();pressed.clear();selectSpot(b.dataset.stop);};
 $('tour').onclick=()=>{releasePad();pressed.clear();basin=false;p=player(...start);path=tour;route=1;dirty=true;};
 $('climb').onclick=()=>{releasePad();pressed.clear();basin=false;p=player(...climb[0]);path=climb;route=1;dirty=true;};
 addEventListener('keydown',e=>{if(key[e.code]){e.preventDefault();route=0;pressed.add(e.code);}});
 addEventListener('keyup',e=>pressed.delete(e.code));
 addEventListener('blur',()=>pressed.clear());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pressed.clear();});
 requestAnimationFrame(t=>{last=t;tick(t);});
}catch(e){console.error(e);$('status').textContent='渓谷を表示できませんでした。ページを開き直してください。';}
