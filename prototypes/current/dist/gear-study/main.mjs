import {C2_BODY_PX,localHeroHeight} from '../local-camera.mjs?v=1';
const HERO_BODY=C2_BODY_PX*50/96;
import {xy,ground,depth} from '../inn-study/space.mjs';
import {spawn,clerk,exhibits,service,nearService,path,move,elevation} from './layout.mjs';
import {curtain,shadow,pickFloor} from './art.mjs';
import {gear,fresh,transact,totals} from './shop.mjs';
import {clerkName,welcome,merchantPose} from './staff.mjs?v=counter-1';
import {turnHeroToward} from '../inn-study/counter-facing.mjs';
import {bounds,makeDepthScene} from './depth-scene.mjs?v=grounded-1';
async function start(){
const $=s=>document.querySelector(s);
const canvas=$('#game'),c=canvas.getContext('2d',{alpha:false});
const [l,t,r,b]=bounds,bw=r-l,bh=b-t;
const dirs=['N','NE','E','SE','S','SW','W','NW'];
// The existing C2 atlas has a common registration anchor, but its visible sole
// sits at a different offset in each direction. Use the stand-contact line for
// all frames of that direction so the walking motion still has its natural bob.
const sole=[133,135,138,139,139,139,138,135];
function image(url){return new Promise((resolve,reject)=>{
 const i=new Image();
 i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Cannot load image: '+url));i.src=url;
});}
const atlas=await fetch('../inn-study/assets/atlas.json').then(r=>{if(!r.ok)throw Error('Cannot load character atlas');return r.json();});
const [standing,walk,clerkSprite,base,depthImage]=await Promise.all([
 image('../inn-study/assets/'+atlas.motions.stand.file),
 image('../inn-study/assets/'+atlas.motions.walk.file),
 image('./assets/merchant-counter.png?v=counter-1'),image('./assets/room-volume.webp?v=grounded-1'),image('./assets/room-depth.png')
]);
const scene=makeDepthScene(base,depthImage);
const pad=$('#pad'), nub=pad.firstElementChild, dialog=$('#shop'), act=$('#act');
const p={...spawn};let keys=new Set(),pointer=null,stick=[0,0],q=[],goal=null,dir=p.dir,walkDist=0,moving=false,overview=false;
let w=1,h=1,dpr=1,px=0,py=0,s=1,center=xy(p.x,p.y),prev=performance.now(),lift=elevation(p.x,p.y);
const state=fresh(),qa=new URLSearchParams(location.search).has('qa');
function stop(){keys.clear();pointer=null;stick=[0,0];nub.style.transform='';q=[];goal=null;}
function size(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));}
if(typeof ResizeObserver==='function')new ResizeObserver(size).observe(canvas);else addEventListener('resize',size);size();
const keyMap={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
addEventListener('keydown',e=>{if(dialog.open)return;
 const k=e.key.toLowerCase();if((k===' '||k==='enter')&&!e.target.closest?.('button,a')){e.preventDefault();if(!e.repeat)interact();}
 if(keyMap[k]){e.preventDefault();keys.add(k);q=[];goal=null;}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();prev=performance.now();});
function steer(e){
 const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,m=Math.hypot(x,y),f=Math.min(1,25/(m||1));
 nub.style.transform=`translate(${x*f}px,${y*f}px)`;
 if(m<8){stick=[0,0];return;}
 const a=Math.round(Math.atan2(y,x)/(Math.PI/4))*Math.PI/4;stick=[Math.cos(a),Math.sin(a)];
}
pad.addEventListener('pointerdown',e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(e.pointerId);q=[];goal=null;steer(e);});
pad.addEventListener('pointermove',e=>{if(pointer===e.pointerId)steer(e);});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,e=>{if(e.pointerId===pointer){pointer=null;stick=[0,0];nub.style.transform='';}});
canvas.addEventListener('pointerdown',e=>{
 if(e.button>0||dialog.open||pointer!==null)return;
 const b=canvas.getBoundingClientRect(),u=(e.clientX-b.left-px)/s,v=(e.clientY-b.top-py)/s;
 const [x,y]=pickFloor(u,v),[mx,my]=xy(clerk.x,clerk.y);
 const exhibit=Object.entries({armor:[100,57,94,86],sword:[323,49,105,66],fitting:[334,175,65,42]}).find(([, [X,Y,W,H]])=>{
  const [U,V]=xy(X,Y);return Math.abs(u-U)<W*.5&&v>=V-H&&v<=V+7;
 });
 const [a,b0]=(Math.abs(u-mx)<54&&v>my-71&&v<my+42&&x>158&&x<268&&y<127)?[service.x,service.y]:exhibit?exhibits[exhibit[0]]:[x,y];
 const next=path(p.x,p.y,a,b0);
 q=next;goal=q.at(-1)??null;
});
$('#view').addEventListener('click',e=>{
 overview=!overview;e.currentTarget.textContent=overview?'追従':'全景';e.currentTarget.setAttribute('aria-pressed',String(overview));
});
let mode='buy',ready=false;
function drawGoods(){
 $('#seller').textContent=clerkName;
 const stats=$('#stats'),{atk,def}=totals(state);stats.textContent=`所持金 ${state.money} 両　｜　攻撃 ${atk}　｜　守備 ${def}`;
 $('#buy').setAttribute('aria-pressed',String(mode==='buy'));$('#use').setAttribute('aria-pressed',String(mode==='use'));
 for(const item of gear.goods){
  const row=$('[data-id="'+item.id+'"]'), owned=!!state.bag[item.id],equipped=state.equipped[item.slot]===item.id, btn=row.querySelector('button');
  row.querySelector('.description').textContent=item.description+(equipped?' ・ 装備中':owned?' ・ 所持':'');
  const verb=equipped?'外す':'装備する';
  btn.disabled=mode==='buy'?owned||state.money<item.price:!owned;
  btn.textContent=mode==='buy'?(owned?'購入済':item.price+' 両'):verb;
  btn.setAttribute('aria-label',item.name+(mode==='buy'?'を購入（'+item.price+'両）':'を'+verb));
 }
}
for(const item of gear.goods){
 const row=document.createElement('div');row.className='row';row.dataset.id=item.id;
 const icon=document.createElement('span');icon.className='mark '+item.swatch;icon.setAttribute('aria-hidden','true');
 const words=document.createElement('div'),name=document.createElement('b'),desc=document.createElement('small'),btn=document.createElement('button');
 name.textContent=item.name;desc.className='description';words.append(name,desc);btn.type='button';
 btn.addEventListener('click',()=>{$('#result').textContent=transact(gear,state,item.id,mode);drawGoods();});row.append(icon,words,btn);$('#goods').append(row);
}
for(const id of ['buy','use'])$('#'+id).addEventListener('click',()=>{mode=id;drawGoods();$('#result').textContent='';});
$('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{act.focus({preventScroll:true});});
function interact(){
 if(!nearService(p.x,p.y)){ $('#hint').textContent='帳場の手前で「話す」';return;}
 dir=turnHeroToward(p,clerk);
 stop();mode='buy';drawGoods();$('#result').textContent=welcome;dialog.showModal();
}
act.addEventListener('click',interact);
function update(dt){
 const ox=p.x,oy=p.y;
 let [dx,dy]=stick;
 for(const k of keys){dx+=keyMap[k][0];dy+=keyMap[k][1];}
 let budget=92*dt;
 if(dx||dy){const [a,b]=ground(dx,dy),n=Math.hypot(a,b);move(p,a*budget/n,b*budget/n);}
 else while(q.length&&budget>.001){
  const [x,y]=q[0],a=x-p.x,b=y-p.y,d=Math.hypot(a,b);
  if(d<.03){q.shift();continue;}
  const k=Math.min(d,budget);move(p,a*k/d,b*k/d);budget-=k;
  if(Math.hypot(x-p.x,y-p.y)>.06)break;else q.shift();
 }
 if(!q.length)goal=null;
 const dist=Math.hypot(p.x-ox,p.y-oy);moving=dist>.008;walkDist+=dist;
 if(moving){const [u,v]=xy(p.x-ox,p.y-oy);dir=(8+Math.round(Math.atan2(u,-v)/(Math.PI/4)))%8;}
 const now=nearService(p.x,p.y);if(now!==ready){
  ready=now;act.classList.toggle('ready',ready);$('#hint').textContent=ready?'店主と話して品揃えを見る':'帳場まで歩いて「話す」';
 }
 lift+=(elevation(p.x,p.y)-lift)*(dt?1-Math.exp(-dt*29):1);
 const fit=Math.min(w/bw,h/bh);
 s=overview?fit*.9:localHeroHeight(window)/HERO_BODY;
 const [x,y]=xy(p.x,p.y,lift),hw=w/s/2,hh=h/s/2;
 const aim=[hw>bw/2?x:Math.min(r-hw,Math.max(l+hw,x)),hh>bh/2?y-68:Math.min(b-hh,Math.max(t+hh,y-68))];
 const k=overview||!dt?1:1-Math.exp(-dt*9);center=center.map((v,i)=>v+(aim[i]-v)*k);px=w*.5-center[0]*s;py=h*.49-center[1]*s;
 if(qa){canvas.dataset.merchantPose=String(merchantPose(p));canvas.dataset.position=JSON.stringify({x:p.x,y:p.y,lift,px,py,s,moving});canvas.dataset.cell=Math.round(p.x)+','+Math.round(p.y);canvas.dataset.height=String(Math.round(lift));}
}
function drawActor(){
 const m=atlas.motions[moving?'walk':'stand'], row=m.dirs.indexOf(dirs[dir]);
 const col=moving?Math.floor((walkDist/40)%1*m.counts[row]):0;
 scene.actor(c,moving?walk:standing,col*96,row*144,96,144,p.x,p.y,48,sole[row],50/96,true);
}
function paint(){
 c.setTransform(dpr,0,0,dpr,0,0);
 const grad=c.createRadialGradient(w*.54,h*.46,0,w*.54,h*.46,Math.hypot(w,h)*.64);grad.addColorStop(0,'#334035');grad.addColorStop(1,'#17231f');c.fillStyle=grad;c.fillRect(0,0,w,h);
 c.translate(px,py);c.scale(s,s);c.drawImage(scene.base,l,t,bw,bh);
 shadow(c,p.x,p.y,10.5,6,.43,lift);
 if(goal){const [x,y]=xy(...goal,elevation(...goal));c.beginPath();c.ellipse(x,y,4,2,0,0,Math.PI*2);c.strokeStyle='#ffedbb';c.lineWidth=1;c.stroke();}
 const z=depth(p.x,p.y),cz=depth(clerk.x,clerk.y);
 const merchant=()=>scene.actor(c,clerkSprite,0,merchantPose(p)*144,96,144,clerk.x,clerk.y,48,138,50/96,true,true);
 const drawCloth=()=>{
  c.save();
  if(z<curtain.key&&p.x>152&&p.x<265){
   const [u,v]=xy(p.x,p.y),[a,b]=xy(159,261,93),[d,e]=xy(258,261,93),top=b+(u-a)*(e-b)/(d-a);
   if(u>a&&u<d&&v-59<top+25&&v>top)c.globalAlpha=.42;
  }
  curtain.draw(c);c.restore();
 };
 if(z<cz){drawActor();merchant();drawCloth();}
 else if(z<curtain.key){merchant();drawActor();drawCloth();}
 else{merchant();drawCloth();drawActor();}
}
function frame(now){const dt=Math.max(0,Math.min(.045,(now-prev)/1000));prev=now;update(dt);paint();requestAnimationFrame(frame);}
update(0);paint();requestAnimationFrame(frame);
document.documentElement.dataset.sceneStatus='ready';
dispatchEvent(new Event('gear-ready'));
}
start().catch((err)=>{
 console.error('鉄灯の兵具屋: '+err.message);
 dispatchEvent(new Event('gear-load-error'));
});
