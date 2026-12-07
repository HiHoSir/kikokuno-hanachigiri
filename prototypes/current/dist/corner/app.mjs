import {screenMove,bindPad} from '../movement.mjs?v=8pad';
import {layout,makePlayer,step,zone,tour,wallStart,wallTarget,frontSpot,eaveSpot,rearSpot,alleySpot,blocked,R} from './model.mjs?v=roof';
import {geometry,marks} from './terrain.mjs?v=roof-plane';
import {createRenderer,project,W,H} from './render.mjs?v=sunlight2&v=c2field';
import {facingFor} from '../webgl/hizuki.mjs?v=c2field';
const $=id=>document.getElementById(id), overlay=$('overlay').getContext('2d');
const zones={first:'石段・一段目',turn:'折り返し',second:'石段・二段目',lane:'石畳の下段',eave:'軒下',alley:'狭い路地',behind:'建物の裏',street:'上段の通り'};
const inputs={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
const controlIds=['demo','wall','rim','front','eave','rear','alley','lower','reset','debug','cam','shift','art'];
let toon=new URLSearchParams(location.search).get('style')!=='standard';
let world=layout(), p=makePlayer(...eaveSpot(world)),cam='angled',facing=0,debug=false,dirty=true;
let mode='',idx=1,finish='',lastStamp=0,route=[],events=[],lastKey='', renderer,mask=0;
const held=new Map();
let drag=[0,0],releaseDrag=()=>{};
function enable(ok){$('virtualPad').setAttribute('aria-disabled',String(!ok));for(const b of [...controlIds.map($),...document.querySelectorAll('[data-dir]')])b.disabled=!ok;}
function setWorld(){
 renderer.setup(geometry(world),cam,world,toon);dirty=true;
 $('art').setAttribute('aria-pressed',String(toon));
 $('art').textContent=toon?'描画：トゥーン':'描画：従来';
 $('width').textContent=world.shifted?'店を移動済み｜路地幅 −約38%':'元の配置';
 $('shift').setAttribute('aria-pressed',String(world.shifted));
 $('shift').textContent=world.shifted?'店を元に戻す':'店を右へ動かす';
}
function drawMarks(){
 overlay.clearRect(0,0,W,H);
 if(!debug)return;
 overlay.lineWidth=2.2;overlay.lineJoin='round';
 for(const {a,b,col} of marks(world)){
   const l=project(cam,...a),r=project(cam,...b);
   overlay.strokeStyle=col;overlay.setLineDash(col==='#9ee2df'?[5,4]:col.startsWith('rgba')?[3,4]:[]);
   overlay.beginPath();overlay.moveTo(l[0],l[1]);overlay.lineTo(r[0],r[1]);overlay.stroke();
 }
 overlay.strokeStyle=p.hit?'#ff9a89':'#ebf2be';overlay.setLineDash([]);overlay.beginPath();
 for(let i=0;i<=20;i++){const a=i*Math.PI/10,[u,v]=project(cam,p.x+R*Math.cos(a),p.foot+.031,p.z+R*Math.sin(a));if(i===0)overlay.moveTo(u,v);else overlay.lineTo(u,v);}
 overlay.stroke();
}
function jump(dest,dir=0){
 p=makePlayer(...dest);p.dir=dir;facing=facingFor(dir,facing);dirty=true;
}
function quitRun(){mode='';finish='';events=[];lastKey='';p.hit=null;}
function run(which){
 held.clear();releaseDrag();quitRun();
 if(which==='demo'){
  route=tour(world);jump(route[0],4);mode='demo';idx=1;
 }else if(which==='lower'){
  route=[[.25,3.03],[.25,2.04]];jump(route[0],4);mode='lower';idx=1;
 }else if(which==='rim'){
  route=[[-3.90,-.52],[-3.90,.31]];jump(route[0],0);mode='rim';idx=1;
 }else{
  jump(wallStart(world),2);route=[wallStart(world),wallTarget(world)];mode='wall';idx=1;
 }
 $('routeLog').textContent=which==='demo'?'石段の下から歩行を開始':which==='rim'?'上段から石垣のふちに向かいます':which==='lower'?'下段から石垣の壁に向かいます':'店の脇から外壁に向かいます';
}
function changeScene(){
 const previous=mode==='demo'?'demo':mode==='wall'||p.hit==='wall'?'wall':'';
 const was=zone(world,p);
 world=layout(!world.shifted);setWorld();
 if(previous)run(previous);
 else {
   quitRun();
   if(was==='eave'||was==='behind')jump(was==='eave'?eaveSpot(world):rearSpot(world),0);
   else if(was==='alley')jump(alleySpot(world),2);
   else if(blocked(world,p.x,p.z,p.y))jump(wallStart(world),6);
   $('routeLog').textContent=world.shifted?'店を右へ移動。外壁・軒・柱もまとめて移動。':'店を元の位置に戻しました。';
 }
 dirty=true;
}
function manual(){
 if(mode||finish){quitRun();$('routeLog').textContent='手動操作';}
}
function advance(dt){
 p.moving=false;
 if(mode){
   const [x,z]=route[idx],dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz);
   if(l<=.003){
    if(++idx>=route.length){mode='';finish='デモ完了：石段 → 軒下 → 路地 → 建物の裏';dirty=true;}
   }else{
    const speed=mode==='demo'?1.82:1.5,amount=Math.min(l,dt*speed);
    p.hit=null;step(world,p,dx/l*amount,dz/l*amount);
    if(p.hit&&mode==='lower'){mode='';finish='下段で石垣の手前に停止。';dirty=true;}
    else if(p.hit&&mode==='rim'){mode='';finish='石垣のふちで停止。足元は上段に残っています。';dirty=true;}
    else if(p.hit&&mode==='wall'){mode='';finish='外壁で停止。この位置から先には進めません。';dirty=true;}
    else if(p.hit&&!p.moving){mode='';finish='デモが通行不可の場所で停止しました。';dirty=true;}
   }
 }else if(held.size||drag[0]||drag[1]){
   const v=[...held.values()],x=Number(v.includes('right'))-Number(v.includes('left')),y=Number(v.includes('down'))-Number(v.includes('up'));
   const [a,b]=screenMove(cam,...((drag[0]||drag[1])?drag:[x,y]));
   if(a||b){p.hit=null;step(world,p,a*dt*1.72,b*dt*1.72);dirty=true;}
 }
 if(p.moving){dirty=true;facing=facingFor(p.dir,facing);}
}
function redraw(){
 const key=zone(world,p);
 const paint=renderer.paint(cam,p,facing,key==='alley');mask=paint.blocked;drawMarks();
 const feet=project(cam,p.x,p.foot,p.z);
 $('scene').dataset.feetX=feet[0].toFixed(2);
 $('scene').dataset.feetY=feet[1].toFixed(2);
 $('zone').textContent=zones[key];
 const obstruction=mask>.90?'ほぼ全身が隠れる':mask>.22?'一部が隠れる':mask>.025?'輪郭の一部が隠れる':'手前から見える';
 $('cover').textContent=paint.revealed?'隠れた部分を薄く表示':obstruction;
 $('hit').textContent=p.hit==='wall'?'外壁・柱などで停止':p.hit==='edge'?'段差・端で停止':'移動可能';
 if(finish)$('routeLog').textContent=finish;
 else if(mode==='demo'&&key!==lastKey){
    if(events.at(-1)!==key)events.push(key);
    $('routeLog').textContent=events.map(x=>zones[x]).slice(-4).join(' → ');
 }
 lastKey=key;
 dirty=false;
}
function frame(timestamp){
 const dt=Math.min(.04,Math.max(0,(timestamp-lastStamp)/1000));lastStamp=timestamp;
 const was=p.moving;advance(dt);
 if(dirty||was!==p.moving)redraw();
 requestAnimationFrame(frame);
}
function setup(){
 releaseDrag=bindPad(document.getElementById('virtualPad'),(x,y)=>{
   if(x||y)manual();
   drag=[x,y];
 });
 $('demo').onclick=()=>run('demo');
 $('wall').onclick=()=>run('wall');
 $('rim').onclick=()=>run('rim');
 $('lower').onclick=()=>run('lower');
 $('front').onclick=()=>{held.clear();releaseDrag();quitRun();jump(frontSpot(world));$('routeLog').textContent='店より手前。緋月が屋根に隠れずに見えます。';};
 $('eave').onclick=()=>{held.clear();releaseDrag();quitRun();jump(eaveSpot(world));$('routeLog').textContent='店先の軒下。屋根は通行を止めません。';};
 $('alley').onclick=()=>{held.clear();releaseDrag();quitRun();jump(alleySpot(world),2);$('routeLog').textContent='家の間の路地。壁の判定はそのまま。見えない部分だけ、緋月の姿を薄く表示します。';};
 $('rear').onclick=()=>{held.clear();releaseDrag();quitRun();jump(rearSpot(world));$('routeLog').textContent='建物の裏。壁や屋根が緋月より手前に描かれます。';};
 $('reset').onclick=()=>{held.clear();releaseDrag();quitRun();jump(tour(world)[0],4);$('routeLog').textContent='石段の出発点';};
 $('debug').onclick=()=>{
  debug=!debug;$('debug').setAttribute('aria-pressed',String(debug));$('debug').textContent=debug?'判定表示：入':'判定表示：切';
  $('legend').hidden=!debug;dirty=true;
 };
 $('cam').onclick=()=>{
  cam=cam==='angled'?'front':'angled';$('cam').textContent=cam==='angled'?'視点：斜め':'視点：正面';
  $('cam').setAttribute('aria-pressed',String(cam==='front'));setWorld();
 };
 $('shift').onclick=changeScene;
 $('art').onclick=()=>{toon=!toon;setWorld();redraw();};
 addEventListener('keydown',e=>{if(inputs[e.code]){e.preventDefault();if(!e.repeat){manual();held.set(e.code,inputs[e.code]);}}});
 addEventListener('keyup',e=>{if(inputs[e.code]){e.preventDefault();held.delete(e.code);}});
 addEventListener('blur',()=>held.clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)held.clear()});
}
try{
 enable(false);
 renderer=await createRenderer($('scene'));
 $('renderer').textContent=renderer.kind;
 if(renderer.kind!=='WebGL')$('renderer').title='WebGLが使えないため、同じ地形・通行・奥行きで描画する軽量版です。';
 setWorld();setup();enable(true);redraw();requestAnimationFrame(t=>{lastStamp=t;frame(t);});
 window.cornerLab={snapshot:()=>({place:zone(world,p),toon,p:{...p},obscured:mask,width:world.width,shifted:world.shifted,renderer:renderer.kind,finish})};
}catch(e){
 console.error(e);
 $('renderer').textContent='起動できませんでした';
 $('routeLog').textContent='試作を起動できませんでした。ページを開き直してください。';
}
