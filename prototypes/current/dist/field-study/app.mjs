import {bindPad,screenMove} from '../movement.mjs?v=field1';
import {createRenderer,project,W,H} from '../corner/render.mjs?v=field1&v=c2field';
import {facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {CAM,marks,names,trunk,branches,ref,player,step,place,support,river,waterLevel} from './layout.mjs';
import {build,color} from './art.mjs';
import {createCloudLayer} from './clouds.mjs?v=cloud2';
const $=k=>document.getElementById(k),fx=$('water').getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const sky=createCloudLayer($('atmosphere'));
let cloudOn=true,cloudDirty=true,windTime=0,cloudFrame=-Infinity;
const pressed=new Set(),views=[...document.querySelectorAll('[data-view][aria-pressed]')],demos=[...document.querySelectorAll('[data-go]')];
let p=player(marks.entry),path=null,target='',way=0,prev=0,fxAt=-Infinity,dirty=true,face=0,drag=[0,0],view='game',renderer,release=()=>{};
function diagram(id,real){
 const svg=$(id),ns='http://www.w3.org/2000/svg';
 const el=(tag,attr)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))e.setAttribute(k,v);svg.append(e);return e;};
 const points=Object.fromEntries(ref.map(([k,,img])=>{const [x,z]=marks[k];return [k,real?project(CAM,x,support(x,z),z).slice(0,2):img]}));
 for(const ids of [['entry','fork','village'],['fork','pass'],['fork','bridge','bank']])el('polyline',{class:'trail',points:ids.map(k=>points[k].join(',')).join(' ')});
 for(const [id,title,,[dx,dy]] of ref){
  const [x,y]=points[id],w=title.length*10+14,l=Math.max(4,Math.min(W-w-4,x+dx)),t=Math.max(4,Math.min(H-21,y+dy));
  el('line',{class:'lead',x1:x,y1:y,x2:l+w/2,y2:t+8});el('circle',{cx:x,cy:y,r:4});
  el('rect',{x:l,y:t,width:w,height:17,rx:3});el('text',{x:l+6,y:t+12}).textContent=title;
 }
}
diagram('ref-points',false);diagram('game-points',true);
$('points').onclick=()=>{const on=$('points').getAttribute('aria-pressed')!=='true';$('points').setAttribute('aria-pressed',String(on));for(const id of ['ref-points','game-points'])$(id).toggleAttribute('hidden',!on);};
const status=t=>{if($('status').textContent!==t)$('status').textContent=t;};
function stop(){path=null;target='';}
function halt(){stop();pressed.clear();release();drag=[0,0];}
function select(v){
 view=v;halt();$('frames').dataset.view=v;
 $('game-frame').hidden=v==='concept';$('ref-frame').hidden=v==='game';$('actions').hidden=v==='concept';$('deck').hidden=v==='concept';
 for(const b of views)b.setAttribute('aria-pressed',String(b.dataset.view===v));
 dirty=true;fxAt=-Infinity;cloudDirty=true;
 $('clouds').hidden=v==='concept';
}
for(const b of views)b.onclick=()=>select(b.dataset.view);
$('clouds').onclick=()=>{cloudOn=!cloudOn;$('clouds').setAttribute('aria-pressed',String(cloudOn));if(!cloudOn)sky.clear();else cloudDirty=true;};
reduce.addEventListener?.('change',()=>{cloudDirty=true;});

function reset(){halt();p=player(marks.entry);face=facingFor(4,face);dirty=true;status('南の入口');}
const frac=t=>t-Math.floor(t),hash=i=>frac(Math.sin(i*72.81+4.3)*7416.98);
function water(t){
 fx.clearRect(0,0,W,H);
 const [px,py,pd]=project(CAM,p.x,p.foot,p.z);
 const at=(x,z)=>{const y=waterLevel(z)+.037;if(!renderer.visible(CAM,x,y,z))return null;const c=project(CAM,x,y,z);return Math.abs(c[0]-px)<14&&c[1]<py+2&&c[1]>py-42&&c[2]<pd?null:c;};
 function line(a,b,c,w){if(!a||!b)return;fx.strokeStyle=c;fx.lineWidth=w;fx.beginPath();fx.moveTo(a[0],a[1]);fx.lineTo(b[0],b[1]);fx.stroke();}
 for(let i=0;i<124;i++){
  const z=-7+frac(hash(i+67)+t*(.031+.038*hash(i+31)))*14,r=river(z),x=r.x+(hash(i*17+34)-.5)*r.w*1.71,zz=z+.09+.12*hash(i+9);
  line(at(x,z),at(x+.056,zz),'rgba(193,242,220,'+(.12+.38*(Math.sin(i*2.3+t*2.7)**6))+')',.62);
 }
 for(const [i,z0] of [-1.42,-2.68,-3.95].entries())for(let j=0;j<12;j++){
  const u=frac(t*.87+hash(i*19+j*17+9)),z=z0+.07+u*.38,r=river(z),x=r.x+(hash(j*13+i)-.50)*r.w*1.69;
  line(at(x-.061,z-.016),at(x+.057,z+.084),'rgba(211,246,229,'+(.43*(1-u)**1.33)+')',.80);
 }
}
function tick(t){
 const dt=Math.min(.038,(t-prev)*.001);prev=t;
 if(view!=='concept'&&!document.hidden){
  const been=p.moving;let moved=false,arrived='';
  if(path){
   const [x,z]=path[way],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.030){if(++way>=path.length){arrived=names[target]+'に到着';stop();}}
   else{const k=Math.min(d,dt*2.44);moved=step(p,dx/d*k,dz/d*k);if(!moved&&dt>.011){stop();status('足場の端で停止');}}
  }else if(pressed.size||drag.some(Boolean)){
   let x=0,y=0;for(const k of pressed){x+=key[k][0];y+=key[k][1];}
   const [a,b]=screenMove(CAM,...(drag.some(Boolean)?drag:[x,y]));moved=step(p,a*dt*2.16,b*dt*2.16);
  }
  if(moved||dirty||moved!==been){p.moving=moved;face=facingFor(p.dir,face);renderer.paint(CAM,p,face);dirty=false;if(moved)status(place(p));}
  if(arrived)status(arrived);
  if(cloudOn){
   if(!reduce.matches)windTime+=dt;
   if(cloudDirty||!reduce.matches&&t-cloudFrame>=42){
    sky.paint(reduce.matches?0:windTime);cloudDirty=false;cloudFrame=t;
   }
  }
  if(t-fxAt>44&&(!reduce.matches||moved||!Number.isFinite(fxAt))){water(reduce.matches?0:t*.001);fxAt=t;}
 }
 requestAnimationFrame(tick);
}
try{
 renderer=await createRenderer($('scene'));renderer.setupLandscape(build(),CAM,color);
 release=bindPad($('pad'),(x,y)=>{if(x||y)stop();drag=[x,y];});
 for(const b of demos){b.disabled=false;b.onclick=()=>{reset();target=b.dataset.go;path=[...trunk,...branches[target].slice(1)];way=1;};}
 $('reset').disabled=false;$('reset').onclick=reset;
 $('pad').setAttribute('aria-disabled','false');status('南の入口');
 addEventListener('keydown',e=>{if(view!=='concept'&&key[e.code]){e.preventDefault();stop();pressed.add(e.code);}});
 addEventListener('keyup',e=>pressed.delete(e.code));addEventListener('blur',halt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();else{cloudDirty=true;fxAt=-Infinity;}});
 requestAnimationFrame(t=>{prev=t;tick(t);});
}catch(e){console.error(e);status('野を表示できませんでした。ページを開き直してください。');}
