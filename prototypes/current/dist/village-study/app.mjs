import {bindPad,screenMove} from '../movement.mjs';
import {dockMapPad} from '../map-pad.mjs?v=landscape1';
import {createRenderer,project,W,H,S,PIXEL} from '../corner/render.mjs?v=c2field';
import {cell,facingFor} from '../webgl/hizuki.mjs?v=c2field';
import {CAM,LOW,HIGH,WATER,referenceAnchors,anchors,bridge,stair,stairPoint,river,houses,planter,treePositions,route,markers,player,step,place} from './layout.mjs?v=akane2';
import {build,color} from './art.mjs?v=akane2';
import {C2_BODY_PX,localHeroHeight,localStageZoom,localViewOrigin} from '../local-camera.mjs?v=1';
const $=k=>document.getElementById(k),fx=$('water').getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const key={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const pressed=new Set(),views=[...document.querySelectorAll('[data-view][aria-pressed]')],stops=[...document.querySelectorAll('[data-stop]')];
let p=player(markers.entry),way=0,prev=0,fxAt=-Infinity,dirty=true,face=0,drag=[0,0],view='game',renderer,release=()=>{};
// Match the C2 front sheet's visible pixels, not the 144 px transparent cell.
const heroHeight=C2_BODY_PX*S*PIXEL*cell.scale;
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
const labels={entry:['入口',6,14],westDoor:['西の家',-18,17],bridge:['朱橋',-14,17],stairFoot:['石段 下',-30,20],stairHead:['石段 上',-6,-15],highDoor:['上段の家',25,11],eastDoor:['下段の家',16,20],flowers:['花壇',-33,-8],sakura:['桜',-14,-13]};
const sx=(x,y,z)=>project(CAM,x,y,z).slice(0,2);
const avg=(a,b)=>(a+b)*.5;
function diagram(id,real){
 const svg=$(id),ns='http://www.w3.org/2000/svg';
 const el=(tag,attr,parent=svg)=>{const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))a.setAttribute(k,v);parent.append(a);return a;};
 const marks=Object.fromEntries(Object.entries(referenceAnchors).map(([k,a])=>[k,a.slice(0,2)]));
 if(real){
  for(const h of houses)marks[h.anchor]=sx(h.x,h.y,h.z);
  marks.entry=sx(markers.entry[0],LOW,markers.entry[1]);
  const a=stairPoint(stair.front),b=stairPoint(stair.back);
  marks.stairFoot=sx(a[0],LOW,a[1]);marks.stairHead=sx(b[0],HIGH,b[1]);
  marks.bridge=sx(avg(bridge.x0,bridge.x1),LOW,avg(bridge.z0,bridge.z1));
  marks.flowers=sx(avg(planter.x0,planter.x1),HIGH,avg(planter.z0,planter.z1));
  marks.sakura=sx(treePositions[0].x,LOW,treePositions[0].z);
 }
 const path=['entry','bridge','stairFoot','stairHead','highDoor'].map(k=>marks[k]);
 el('polyline',{class:'trail',points:path.map(v=>v.join(',')).join(' ')});
 for(const [k,[x,y]] of Object.entries(marks)){
  const [title,dx,dy]=labels[k], width=14+title.length*10,left=Math.max(4,Math.min(W-width-4,x+dx)),top=Math.max(4,Math.min(H-21,y+dy));
  el('line',{class:'lead',x1:x,y1:y,x2:left+width*.5,y2:top+8});
  el('circle',{cx:x,cy:y,r:4});
  el('rect',{x:left,y:top,width,height:17,rx:3});
  el('text',{x:left+5,y:top+12}).textContent=title;
 }
}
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
 const [px,py,pd]=project(CAM,p.x,p.foot,p.z),y=WATER+.023;
 function line(x,z,xx,zz,col,width){
  if(!renderer.visible(CAM,x,y,z)||!renderer.visible(CAM,xx,y,zz))return;
  const v=project(CAM,x,y,z),w=project(CAM,xx,y,zz);
  if(Math.abs(v[0]-px)<18&&v[1]>py-60&&v[1]<py+4&&v[2]<pd)return;
  fx.strokeStyle=col;fx.lineWidth=width;fx.beginPath();fx.moveTo(v[0],v[1]);fx.lineTo(w[0],w[1]);fx.stroke();
 }
 for(let i=0;i<106;i++){
  const a=frac(hash(i*5+11)+t*(.065+.015*hash(i+29))),z=-11+a*20;
  const r=river(z),x=r.x+(hash(i*9+31)-.5)*r.w*1.57;
  const rap=.24+.44*Math.exp(-((z+4.25)**2)*1.26),glow=Math.sin((a*12+i*.4)*Math.PI)**4;
  const dz=.06+.13*hash(i+10),xx=x+.065*hash(i+77);
  line(x,z,xx,z+dz,'rgba(165,233,218,'+(rap*glow*.67)+')',.7+hash(i)*.7);
 }
 for(let j=0;j<15;j++){
  const a=frac(t*.69+j*.137),z=-4.68+a*.82,r=river(z),x=r.x+(hash(j*9+71)-.50)*r.w*1.48;
  line(x-.078,z,x+.072,z+.105,'rgba(222,249,225,'+(Math.sin(a*Math.PI)**2*.57)+')',.83+hash(j+8)*.92);
 }
}
function tick(t){
 const dt=Math.min(.035,(t-prev)*.001);prev=t;
 if(view!=='concept'){
  const been=p.moving;let moved=false;
  if(way){
   const [x,z]=route[way],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.023){if(++way>=route.length){way=0;status('上段の家に到着');}}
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
