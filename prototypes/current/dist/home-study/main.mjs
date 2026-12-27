import {C2_BODY_PX,localHeroHeight} from '../local-camera.mjs?v=1';
const HERO_BODY=C2_BODY_PX*50/96;
import {xy,ground} from '../inn-study/space.mjs';
import {makeActorOcclusion} from '../tea-study/actor-occlusion.mjs';
import {shadow} from '../tea-study/art.mjs';
import {compile} from './plan.mjs?v=4';
import {base,scenery,motion} from './room.mjs?v=interiorFinish1';
import {hozukiPlans} from './hozuki-plans.mjs?v=1';
const $=s=>document.querySelector(s),game=$('#game'),c=game.getContext('2d',{alpha:false}),dialog=$('#detail'),act=$('#act'),pad=$('#pad'),nub=pad.firstElementChild,view=$('#view');
const get=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url);return r.json();};
async function importImage(url){const i=new Image();i.src=url;await i.decode();return i;}
const roomData={...await get('./plans.json?v=interiorFinish1'),...hozukiPlans};
const atlas=await get('../inn-study/assets/atlas.json');
const [standing,walk]=await Promise.all(['stand','walk'].map(k=>importImage('../inn-study/assets/'+atlas.motions[k].file)));
const dirs=['N','NE','E','SE','S','SW','W','NW'],sole=[133,135,138,139,139,139,138,135];
const mem=new Map(),params=new URL(location.href);
const qa=params.searchParams.has('qa');
function room(id){
 if(mem.has(id))return mem.get(id);
 const p=compile(id,roomData[id]),[l,t,r,b]=p.bounds,w=r-l,h=b-t,R=2;
 const floor=document.createElement('canvas'),furniture=document.createElement('canvas');
 floor.width=furniture.width=w*R;floor.height=furniture.height=h*R;
 const f=floor.getContext('2d'),g=furniture.getContext('2d'),layers=scenery(p);
 for(const ctx of [f,g])ctx.setTransform(R,0,0,R,-l*R,-t*R);
 base(f,p);for(const a of layers)a.draw(g);
 const result={p,l,t,w,h,floor,furniture,actor:makeActorOcclusion(layers)};
 mem.set(id,result);return result;
}
let scene,p,dir=0,walkDist=0,moving=false,lift=0,overview=false,center,near=null;
let width=1,height=1,dpr=1,px=0,py=0,scale=1,prev=performance.now(),q=[],goal=null;
const keys=new Set();let pointer=null,stick=[0,0];
function stop(){
 keys.clear();q=[];goal=null;stick=[0,0];nub.style.transform='';
 if(pointer!==null&&pad.hasPointerCapture(pointer))pad.releasePointerCapture(pointer);
 pointer=null;
}
const select=id=>{
 if(!Object.hasOwn(roomData,id))id='farm';
 if(scene?.p.id===id)return;
 if(dialog.open)dialog.close();stop();scene=room(id);
 const [x,y]=scene.p.spawn;p={x,y};dir=0;walkDist=0;moving=false;
 lift=scene.p.level(x,y);center=xy(x,y,lift);near=null;act.disabled=true;act.classList.remove('ready');
 $('#hint').textContent='行きたい場所をタップ、またはスティックで移動';
 $('#name').textContent=scene.p.name;$('#note').textContent=scene.p.note;
 for(const k of document.querySelectorAll('[data-house]'))k.setAttribute('aria-pressed',String(k.dataset.house===id));
 params.searchParams.set('house',id);history.replaceState(null,'',params);
 document.documentElement.dataset.status='ready';
 update(0);
};
function size(){
 const d=game.getBoundingClientRect();width=d.width;height=d.height;dpr=Math.min(devicePixelRatio||1,2);
 game.width=Math.max(1,Math.round(width*dpr));game.height=Math.max(1,Math.round(height*dpr));
 if(scene)update(0);
}
new ResizeObserver(size).observe(game);size();
select(params.searchParams.get('house'));
for(const btn of document.querySelectorAll('[data-house]'))btn.addEventListener('click',()=>select(btn.dataset.house));
view.addEventListener('click',()=>{
 overview=!overview;view.textContent=overview?'追従':'全景';view.setAttribute('aria-pressed',String(overview));update(0);
});
const keyMap={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
addEventListener('keydown',e=>{
 if(dialog.open||!keyMap[e.key.toLowerCase()])return;
 e.preventDefault();keys.add(e.key.toLowerCase());q=[];goal=null;
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();prev=performance.now();});
function steer(e){
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5,m=Math.hypot(x,y),r=Math.min(1,25/(m||1));
 nub.style.transform=`translate(${x*r}px,${y*r}px)`;
 const a=Math.round(Math.atan2(y,x)/(Math.PI/4))*Math.PI/4;
 stick=m<8?[0,0]:[Math.cos(a),Math.sin(a)];
}
pad.addEventListener('pointerdown',e=>{
 if(pointer!==null||dialog.open)return;e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(pointer);q=[];goal=null;steer(e);
});
pad.addEventListener('pointermove',e=>{if(e.pointerId===pointer)steer(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{
 if(e.pointerId!==pointer)return;pointer=null;stick=[0,0];nub.style.transform='';
});
game.addEventListener('pointerdown',e=>{
 if(e.button>0||dialog.open||pointer!==null)return;
 const r=game.getBoundingClientRect(),u=(e.clientX-r.left-px)/scale,v=(e.clientY-r.top-py)/scale;
 const [x,y]=scene.p.pick(u,v);
 const path=scene.p.path(p.x,p.y,x,y);if(path.length){q=path;goal=path.at(-1);}
});
act.addEventListener('click',()=>{
 if(!near)return;
 stop();$('#label').textContent=near[0];$('#description').textContent=near[3];dialog.showModal();
});
$('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>act.focus({preventScroll:true}));
function update(dt){
 const old={...p};let [dx,dy]=stick;
 for(const k of keys){dx+=keyMap[k][0];dy+=keyMap[k][1];}
 let budget=92*dt;
 if(dx||dy){const [x,y]=ground(dx,dy),n=Math.hypot(x,y);scene.p.move(p,x*budget/n,y*budget/n);}
 else while(q.length&&budget>.001){
  const [x,y]=q[0],a=x-p.x,b=y-p.y,d=Math.hypot(a,b);
  if(d<.045){q.shift();continue;}
  const j=Math.min(d,budget);scene.p.move(p,a*j/d,b*j/d);budget-=j;
  if(Math.hypot(x-p.x,y-p.y)>.065)break;q.shift();
 }
 if(!q.length)goal=null;
 const delta=Math.hypot(p.x-old.x,p.y-old.y);moving=delta>.008;walkDist+=delta;
 if(moving){const [x,y]=xy(p.x-old.x,p.y-old.y);dir=(8+Math.round(Math.atan2(x,-y)/(Math.PI/4)))%8;}
 const candidate=scene.p.stops.find(([,x,y])=>Math.hypot(x-p.x,y-p.y)<19);
 if(candidate!==near){
  near=candidate;act.disabled=!near;act.classList.toggle('ready',!!near);
  $('#hint').textContent=near?near[0]+'を調べる':'行きたい場所をタップ、またはスティックで移動';
 }
 const Z=scene.p.level(p.x,p.y);lift+=(Z-lift)*(dt?1-Math.exp(-dt*27):1);
 const {l,t,w,h}=scene;
 const mobileWidth=width<height,usableH=Math.max(height*.6,height-(mobileWidth?220:115));
 scale=overview?Math.min(.94*width/w,.98*usableH/h):localHeroHeight(window)/HERO_BODY;
 const [u,v]=xy(p.x,p.y,lift),ww=width/2/scale,hh=height/2/scale;
 const common=[l+w/2,t+h/2];
 const aim=overview?common:[ww>w/2?u:Math.max(l+ww,Math.min(l+w-ww,u)),hh>h/2?v-36:Math.max(t+hh,Math.min(t+h-hh,v-36))];
 if(overview||!dt)center=aim;
 else center=center.map((q,i)=>q+(aim[i]-q)*(1-Math.exp(-dt*10)));
 px=width*.5-center[0]*scale;py=height*.51-center[1]*scale;
 if(qa)game.dataset.position=JSON.stringify({x:p.x,y:p.y,lift,px,py,s:scale,moving,near:near?.[0],house:scene.p.id});
}
function paint(t){
 c.setTransform(dpr,0,0,dpr,0,0);
 const g=c.createRadialGradient(width*.52,height*.48,0,width*.52,height*.48,Math.hypot(width,height)*.65);
 g.addColorStop(0,scene.p.air[0]);g.addColorStop(1,scene.p.air[1]);c.fillStyle=g;c.fillRect(0,0,width,height);
 c.translate(px,py);c.scale(scale,scale);
 const {l,t:y,w,h,floor,furniture}=scene;
 c.drawImage(floor,l,y,w,h);shadow(c,p.x,p.y,14,8,.48,lift);
 if(goal){const [x,y]=xy(...goal,scene.p.level(...goal));c.beginPath();c.ellipse(x,y,3.3,2.0,0,0,Math.PI*2);c.lineWidth=.8;c.strokeStyle='#f5deb7';c.stroke();}
 c.drawImage(furniture,l,y,w,h);
 const m=atlas.motions[moving?'walk':'stand'],row=m.dirs.indexOf(dirs[dir]),col=moving?Math.floor(walkDist/40%1*m.counts[row]):0;
 scene.actor(c,moving?walk:standing,col*96,row*144,p.x,p.y,lift,sole[row],[],1);
 motion(c,scene.p,t);
}
function frame(now){const dt=Math.min(.045,Math.max(0,(now-prev)/1000));prev=now;update(dt);paint(now/1000);requestAnimationFrame(frame);}
requestAnimationFrame(frame);
