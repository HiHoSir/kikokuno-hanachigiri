import {bindPad,screenMove} from '../movement.mjs?v=biomes1';
import {createRenderer} from '../corner/render.mjs?v=biomes1&v=c2field';
import {facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {CAM,world} from './model.mjs';
import {build,grader} from './mesh.mjs';
import {effects} from './fx.mjs';
import snow from './snow.mjs';
import desert from './desert.mjs';
import grass from './grass.mjs';
import badlands from './badlands.mjs';
const descs={snow,desert,grass,badlands};
const $=s=>document.getElementById(s),fx=effects($('atmosphere'),$('surface')),buttons=[...document.querySelectorAll('[data-map]')],reduce=matchMedia('(prefers-reduced-motion: reduce)');
const inputs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const keys=new Set(),models={};
let renderer,release=()=>{},map,ctrl,p,way=0,face=0,pad=[0,0],last=0,markTime=0,lastFx=-1e3,dirty=true,enabled=true,prevMoving=false,selection=0;
const status=m=>{if($('status').textContent!==m)$('status').textContent=m;};
function halt(){way=0;keys.clear();release();pad=[0,0];}
function restart(){
 halt();p=ctrl.player();face=facingFor(4,face);dirty=true;fx.clear();markTime=0;lastFx=-1e3;status('出発点');
}
function mapFromURL(){
 const key=new URL(location.href).searchParams.get('map');return Object.hasOwn(descs,key)?key:'snow';
}
async function show(key){
 const token=++selection;
 if(!Object.hasOwn(descs,key)||!renderer)return;
 halt();map=null;$('tour').disabled=true;$('reset').disabled=true;$('pad').setAttribute('aria-disabled','true');
 for(const a of buttons){if(a.dataset.map===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 const d=descs[key];$('title').textContent=d.title;$('summary').textContent=d.summary;status('地形を準備中');
 // Hand control to the browser so the new selection is visible before the cached landscape is rebuilt.
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 if(token!==selection)return;
 try{
  ctrl=world(d);
  models[key]??=build(d,23548+key.charCodeAt(0)*719);
  renderer.setupLandscape(models[key],CAM,grader(d));map=key;restart();
  $('tour').disabled=false;$('reset').disabled=false;$('pad').setAttribute('aria-disabled','false');
 }catch(e){console.error(e);status('地形を表示できませんでした。');}
}
function tick(t){
 const dt=Math.min(.038,(t-last)*.001);last=t;
 if(map&&!document.hidden){
  markTime+=dt;let moved=false,arrival='';
  if(way){
   const [x,z]=ctrl.route[way],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.027){if(++way===ctrl.route.length){way=0;arrival=ctrl.desc.arrival;}}
   else{const k=Math.min(d,dt*2.31)/d;moved=ctrl.step(p,dx*k,dz*k);if(!moved&&dt>.012){way=0;status('足場の端で停止');}}
  }else if(keys.size||pad.some(Boolean)){
   let x=0,y=0;for(const k of keys){x+=inputs[k][0];y+=inputs[k][1];}
   const [a,b]=screenMove(CAM,...(pad.some(Boolean)?pad:[x,y]));moved=ctrl.step(p,a*dt*2.13,b*dt*2.13);
  }
  if(moved||dirty||prevMoving!==moved){
   p.moving=moved;face=facingFor(p.dir,face);renderer.paint(CAM,p,face);dirty=false;
   if(moved)status(way?'見どころへ歩いています':'散策中');
  }
  if(arrival)status(arrival);
  if(enabled)fx.markFrame(map,p,markTime,moved);
  if(t-lastFx>40&&(!reduce.matches||!Number.isFinite(lastFx)||moved&&(map==='snow'||map==='desert'))){
   fx.paint(map,renderer,ctrl.desc,p,markTime,reduce.matches,enabled);lastFx=t;
  }
  prevMoving=moved;
 }
 requestAnimationFrame(tick);
}
try{
 renderer=await createRenderer($('scene'));
 release=bindPad($('pad'),(x,y)=>{if(x||y)way=0;pad=[x,y];});
 for(const a of buttons)a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(a.dataset.map===map)return;history.pushState({},'',a.getAttribute('href'));show(a.dataset.map);};
 addEventListener('popstate',()=>show(mapFromURL()));
 $('reset').onclick=restart;
 $('tour').onclick=()=>{restart();way=1;};
 $('effect').onclick=()=>{enabled=!enabled;$('effect').setAttribute('aria-pressed',String(enabled));fx.clear();lastFx=-1e3;};
 reduce.addEventListener?.('change',()=>{fx.clear();lastFx=-1e3;});
 addEventListener('keydown',e=>{if(map&&inputs[e.code]){e.preventDefault();way=0;keys.add(e.code);}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',halt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();else lastFx=-1e3;});
 show(mapFromURL());requestAnimationFrame(t=>{last=t;tick(t);});
}catch(e){console.error(e);status('試作を表示できませんでした。ページを開き直してください。');}
