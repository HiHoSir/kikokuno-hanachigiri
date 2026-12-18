import {C2_BODY_PX,localHeroHeight} from '../local-camera.mjs?v=1';
const HERO_BODY=C2_BODY_PX*50/96;
import {xy,ground,depth} from '../inn-study/space.mjs';
import {spawn,clerk,grillCook,service,nearService,path,move,elevation} from './layout.mjs';
import {bounds,floor,scenery,shadow,steam,pickFloor} from './art.mjs?v=window2';
import {makeActorOcclusion} from './actor-occlusion.mjs';
import {tea as studyTea,fresh,transact} from './shop.mjs';
import {staffLayers,greetingFrame,hostessFrame,clerkName,welcome} from './staff.mjs';
import {gazeFromCounter,greetingRow} from '../inn-study/counter-facing.mjs';
import {desiredGaze,updateGaze,gazeFrame} from '../inn-study/nakai-gaze.mjs';
const $=s=>document.querySelector(s);
const canvas=$('#game'),c=canvas.getContext('2d',{alpha:false});
const [l,t,r,b]=bounds,bw=r-l,bh=b-t;
const bake=document.createElement('canvas');bake.width=bw*2;bake.height=bh*2;
const bctx=bake.getContext('2d');bctx.scale(2,2);bctx.translate(-l,-t);floor(bctx);
const dirs=['N','NE','E','SE','S','SW','W','NW'];
// The existing C2 atlas has a common registration anchor, but its visible sole
// sits at a different offset in each direction. Use the stand-contact line for
// all frames of that direction so the walking motion still has its natural bob.
const sole=[133,135,138,139,139,139,138,135];
async function image(url){const i=new Image();i.src=url;await i.decode();return i;}
const atlas=await fetch('../inn-study/assets/atlas.json').then(r=>r.json());
const staffTrial=new URLSearchParams(location.search).get('staff')==='c2';
const [standing,walk,clerkSprites,cookSprite,staffAtlas]=await Promise.all([
 image('../inn-study/assets/'+atlas.motions.stand.file),
 image('../inn-study/assets/'+atlas.motions.walk.file),
 image(staffTrial?'./assets/tea-hostess-c2.png':'./assets/tea-hostess.png?v=c2-staff'),image('./assets/dango-cook.png?v=c2-staff'),
 staffTrial?fetch('./assets/tea-hostess-c2.json').then(r=>r.json()):null
]);
const layers=[...scenery(),...staffLayers(clerkSprites,cookSprite,staffAtlas)].sort((a,b)=>a.key-b.key);
const paintActor=makeActorOcclusion(layers);
let greetingAt=-1000,greetingAgain=-1000,trackedGaze=0,trackedFrame=3,bowRow=0;
const pad=$('#pad'), nub=pad.firstElementChild, dialog=$('#shop'), act=$('#act');
const p={...spawn};let keys=new Set(),pointer=null,stick=[0,0],q=[],goal=null,dir=p.dir,walkDist=0,moving=false,overview=false;
let w=1,h=1,dpr=1,px=0,py=0,s=1,center=xy(p.x,p.y),prev=performance.now(),lift=elevation(p.x,p.y);
const params=new URLSearchParams(location.search),qa=params.has('qa');
const bridge=params.get('live')==='lake'?window.frameElement?.lakeRoomBridge:null;
const stock=bridge?.readShop?.();
const state=bridge?null:fresh();
const tea=bridge?{label:'湖畔の茶店',goods:stock?[{id:'dango',name:stock.itemName,description:'体力を'+stock.itemRecovery+'回復',price:stock.price,swatch:'dango'}]:[]}:studyTea;
if(bridge){
 $('#shop-title').textContent=tea.label;
 $('#shop .tabs').style.display='none';
 $('#shop footer').hidden=true;
}
function stop(){keys.clear();pointer=null;stick=[0,0];nub.style.transform='';q=[];goal=null;}
function size(){const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));}
new ResizeObserver(size).observe(canvas);size();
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
 const [a,b0]=(Math.abs(u-mx)<78&&v>my-71&&v<my+42&&x<205&&y<132)?[service.x,service.y]:[x,y];
 const next=path(p.x,p.y,a,b0);
 q=next;goal=q.at(-1)??null;
});
$('#view').addEventListener('click',e=>{
 overview=!overview;e.currentTarget.textContent=overview?'追従':'全景';e.currentTarget.setAttribute('aria-pressed',String(overview));
});
let mode='buy',ready=false;
function drawGoods(){
 $('#seller').textContent=clerkName;
 const v=bridge?bridge.readShop():state;
 if(!v)return;
 const stats=$('#stats');stats.textContent=`所持金 ${v.money} 両　｜　体力 ${v.hp}/${v.maxHp}　｜　${bridge?'技':'術力'} ${v.mp}/${v.maxMp}`;
 $('#buy').setAttribute('aria-pressed',String(mode==='buy'));$('#use').setAttribute('aria-pressed',String(mode==='use'));
 for(const item of tea.goods){
  const row=$('[data-id="'+item.id+'"]');row.querySelector('.description').textContent=item.description+' ・ 所持 '+(bridge?v.items:(v.bag[item.id]??0));
  row.querySelector('button').textContent=mode==='buy'?item.price+' 両':'使う';
  row.querySelector('button').disabled=!!bridge&&(v.items>=v.maxItems||v.money<item.price);
  row.querySelector('button').setAttribute('aria-label',item.name+(mode==='buy'?'を購入（'+item.price+'両）':'を使う'));
 }
}
for(const item of tea.goods){
 const row=document.createElement('div');row.className='row';row.dataset.id=item.id;
 const icon=document.createElement('span');icon.className='mark '+item.swatch;icon.setAttribute('aria-hidden','true');
 const words=document.createElement('div'),name=document.createElement('b'),desc=document.createElement('small'),btn=document.createElement('button');
 name.textContent=item.name;desc.className='description';words.append(name,desc);btn.type='button';
 btn.addEventListener('click',()=>{$('#result').textContent=(bridge?bridge.buyDumpling():transact(tea,state,item.id,mode));drawGoods();});row.append(icon,words,btn);$('#goods').append(row);
}
for(const id of ['buy','use'])$('#'+id).addEventListener('click',()=>{mode=id;drawGoods();$('#result').textContent='';});
$('#close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{act.focus({preventScroll:true});});
function interact(){
 if(!nearService(p.x,p.y)){ $('#hint').textContent='番台の手前で「話す」';return;}
 const [u,v]=xy(clerk.x-p.x,clerk.y-p.y);dir=(8+Math.round(Math.atan2(u,-v)/(Math.PI/4)))%8;
 stop();bowRow=greetingRow(staffAtlas,clerk,p);greetingAt=performance.now()/1000;mode='buy';drawGoods();$('#result').textContent=bridge?'いらっしゃい。旅のお供に、回復団子はいかが？':welcome;dialog.showModal();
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
  ready=now;act.classList.toggle('ready',ready);$('#hint').textContent=ready?'茶店娘と話して品揃えを見る':'番台まで歩いて「話す」';
  if(ready&&prev/1000-greetingAgain>3){bowRow=greetingRow(staffAtlas,clerk,p);greetingAt=prev/1000;greetingAgain=greetingAt;}
 }
 lift+=(elevation(p.x,p.y)-lift)*(dt?1-Math.exp(-dt*29):1);
 const fit=Math.min(w/bw,h/bh);
 s=overview?fit*.9:localHeroHeight(window)/HERO_BODY;
 const [x,y]=xy(p.x,p.y,lift),hw=w/s/2,hh=h/s/2;
 const aim=[hw>bw/2?x:Math.min(r-hw,Math.max(l+hw,x)),hh>bh/2?y-68:Math.min(b-hh,Math.max(t+hh,y-68))];
 const k=overview||!dt?1:1-Math.exp(-dt*9);center=center.map((v,i)=>v+(aim[i]-v)*k);px=w*.5-center[0]*s;py=h*.49-center[1]*s;
 if(staffAtlas){
  const dx=p.x-clerk.x,dy=p.y-clerk.y;
  const bowNow=prev/1000-greetingAt>=0&&prev/1000-greetingAt<staffAtlas.greeting.at(-1).until;
  const want=bowNow?0:desiredGaze(dx,dy,gazeFromCounter(staffAtlas,dx,dy));
  trackedGaze=updateGaze(trackedGaze,want,dt);trackedFrame=gazeFrame(staffAtlas.gaze,trackedGaze,trackedFrame);
 }
 if(qa){canvas.dataset.position=JSON.stringify({x:p.x,y:p.y,lift,px,py,s,moving});canvas.dataset.cell=Math.round(p.x)+','+Math.round(p.y);canvas.dataset.height=String(Math.round(lift));canvas.dataset.bowRow=String(bowRow);canvas.dataset.greeting=String(staffAtlas?hostessFrame(staffAtlas,prev/1000-greetingAt,trackedFrame):greetingFrame(prev/1000-greetingAt));}
}
function paint(ts){
 c.setTransform(dpr,0,0,dpr,0,0);
 const grad=c.createRadialGradient(w*.54,h*.46,0,w*.54,h*.46,Math.hypot(w,h)*.64);grad.addColorStop(0,'#334035');grad.addColorStop(1,'#17231f');c.fillStyle=grad;c.fillRect(0,0,w,h);
 c.translate(px,py);c.scale(s,s);c.drawImage(bake,l,t,bw,bh);
 shadow(c,p.x,p.y,16,9,.49,lift);shadow(c,clerk.x,clerk.y,13,8);shadow(c,grillCook.x,grillCook.y,13,8);
 if(goal){const [x,y]=xy(...goal,elevation(...goal));c.beginPath();c.ellipse(x,y,4,2,0,0,Math.PI*2);c.strokeStyle='#ffedbb';c.lineWidth=1;c.stroke();}
 const z=depth(p.x,p.y),args=[ts-greetingAt,trackedFrame,bowRow];
 let fabric=1;
 const curtain=layers.find(o=>o.kind==='curtain');
 if(z<curtain.key&&p.x>72&&p.x<176){
  const [u,v]=xy(p.x,p.y,lift),[left,top]=xy(76,265,91),[right,end]=xy(170,265,91);
  const edge=top+(u-left)*(end-top)/(right-left);
  if(u>left-3&&u<right+3&&v-58<edge+23&&v>edge)fabric=.4;
 }
 for(const obj of layers){
  c.save();if(obj===curtain)c.globalAlpha=fabric;
  obj.draw(c,...args);c.restore();
 }
 const m=atlas.motions[moving?'walk':'stand'],row=m.dirs.indexOf(dirs[dir]);
 const col=moving?Math.floor((walkDist/40)%1*m.counts[row]):0;
 // Composition masks only the hero; the counter continues to hide the staff behind it.
 paintActor(c,moving?walk:standing,col*96,row*144,p.x,p.y,lift,sole[row],args,fabric);
 steam(c,ts);
}
function frame(now){const dt=Math.max(0,Math.min(.045,(now-prev)/1000));prev=now;update(dt);paint(now/1000);requestAnimationFrame(frame);}
update(0);paint(prev/1000);requestAnimationFrame(frame);
