import {C2_BODY_PX,localHeroHeight} from '../local-camera.mjs?v=1';
const HERO_BODY=C2_BODY_PX*50/96;
import {W,H,rooms,spawn,clear,segment,route,move,desk,spots,pond,tree,walls,blocks,RAD,pondOutline,gardenBox,doorPoint,gardens,staffSpot} from './layout.mjs';
import {floor,scenery,details,water,rect,ell} from './art.mjs?v=inn-match';
import {A,B,C,D,xy,ground,pick,depth,slab,raised,heightAt,projectedBounds,facadeCutaway} from './space.mjs?v=inn-match';
import {cast,ledges,buildArchitecture,overlapsActor,entryCurtain} from './architecture.mjs?v=inn-match';
import {entry} from './layout.mjs';
import {greetingPose} from './staff.mjs';
import {staffWalkAt,staffSpeed,routeLength} from './nakai-pilot.mjs';
import {greetingRow,gazeFromCounter,turnHeroToward} from './counter-facing.mjs';
import {desiredGaze,updateGaze,gazeFrame} from './nakai-gaze.mjs';
import {reviewSpawn,reviewStaff,reviewArt,nextReviewAngle,playerReviewDirection} from './nakai-style-check.mjs';
import {bakeLight,actorShade} from './light.mjs';
const $=s=>document.querySelector(s), can=$('#game'),c=can.getContext('2d',{alpha:false});
const g=document.createElement('canvas');g.width=W;g.height=H;const a=g.getContext('2d');
floor(a);details(a);
const parts=[...buildArchitecture(),...scenery().map(o=>({...o,z:depth(o.x,o.y),furniture:true}))].sort((a,b)=>a.z-b.z);
const bounds=projectedBounds(), [minX,minY,maxX,maxY]=bounds, spanX=maxX-minX,spanY=maxY-minY;
function plane(g,z=0){g.transform(A,B,C,D,0,xy(0,0,z)[1]);}
function floorMask(dst,regions,z){dst.save();plane(dst,z);dst.beginPath();for(const r of regions)dst.rect(...r);dst.clip();dst.drawImage(g,0,0);dst.restore();}
const base=document.createElement('canvas');
// Bake the whole projected ground once; the only animated part of the ground is pond water.
const padPx=16,bakeX=Math.floor(minX-padPx),bakeY=Math.floor(minY-padPx);
base.width=Math.ceil(spanX+2*padPx);base.height=Math.ceil(spanY+2*padPx);
const bg=base.getContext('2d');bg.translate(-bakeX,-bakeY);
floorMask(bg,[...gardens,entry],0);floorMask(bg,raised,slab);
ledges(bg);bg.save();plane(bg,slab);bg.beginPath();for(const r of raised)bg.rect(...r);bg.clip();
bg.setTransform(1,0,0,1,-bakeX,-bakeY);cast(bg);bg.restore();
bg.save();plane(bg);bakeLight(bg,false);bg.restore();
bg.save();plane(bg,slab);bakeLight(bg,true);bg.restore();

const atlas=await fetch('./assets/atlas.json').then(r=>r.json());
const dirs=['N','NE','E','SE','S','SW','W','NW'], images={};
async function load(name){const I=new Image();I.src='./assets/'+name;await I.decode();return I;}
for(const [k,v] of Object.entries(atlas.motions))images[k]=await load(v.file);
const [legacyStaffAtlas,legacyStaffImage]=await Promise.all([fetch('./assets/nakai-v3.json').then(r=>r.json()),load('nakai-v3.png?v=c2-staff')]);
const trial=typeof location!=='undefined'?new URLSearchParams(location.search).get('nakai'):null;
const adopted=trial===null, demoReception=trial==='reception',reception=adopted||demoReception;
const pilot=trial==='c2'||demoReception, styleReview=trial==='parity';
const gaitSpeed=reception?22:staffSpeed;
const reviewImages=styleReview?await Promise.all(reviewArt.map(load)):[];
let reviewAngle=0,reviewVersion=0;
const staffPack=reception?'nakai-c2-reception':'nakai-c2-polished';
const [pilotAtlas,pilotImage]=pilot||adopted?await Promise.all([fetch('./assets/'+staffPack+'.json').then(r=>r.json()),load(staffPack+'.png')]):[null,null];
let trackedGaze=0,trackedFrame=3,bowRow=0;
let staffGreetingAt=-100,staffPose='front',staffNew=pilot||adopted,staffWalk=-1,staffTurn=-1,staffPosition={...staffSpot};
if(styleReview)staffPosition={...reviewStaff};
let receivedGuest=false,walkedForGuest=false;
const lakeBridge=new URLSearchParams(location.search).get('live')==='lake'?window.frameElement?.lakeRoomBridge:null;
const rescued=lakeBridge?.rescueLoss!=null;
const p=rescued?{x:392,y:347,dir:2,dist:0}:styleReview?{...reviewSpawn}:pilot?{x:151,y:328,dir:0,dist:0}:{...spawn};
if(styleReview){
 document.documentElement.classList.add('pilot-ready');
 const style=$('#staff-style'),angle=$('#style-angle');
 style.hidden=false;angle.hidden=false;
 style.textContent='仲居：改良';
 style.addEventListener('click',()=>{
  reviewVersion=1-reviewVersion;style.textContent=reviewVersion?'仲居：前回':'仲居：改良';
  style.setAttribute('aria-pressed',String(reviewVersion===0));
 });
 angle.addEventListener('click',()=>{
  reviewAngle=nextReviewAngle(reviewAngle);angle.textContent=reviewAngle?'角度：斜め':'角度：正面';
  direction=playerReviewDirection(reviewAngle);
 });
}

if(pilot){
 document.documentElement.classList.add('pilot-ready');
 const style=$('#staff-style'),step=$('#staff-walk');
 style.hidden=false;step.hidden=false;
 if(reception)$('#inn-hint').textContent='緋月を左右に動かすと、仲居が目で追う';
 style.addEventListener('click',()=>{staffNew=!staffNew;style.textContent=staffNew?'仲居：新':'仲居：従来';
  style.setAttribute('aria-pressed',String(staffNew));step.disabled=!staffNew;step.textContent='歩行を見る';staffWalk=-1;staffTurn=-1;staffPosition={...staffSpot};staffGreetingAt=-100;});
 step.addEventListener('click',()=>{if(!staffNew)return;
  if(staffWalk>=0){if(staffWalk<routeLength*.5)staffWalk=routeLength-staffWalk;staffTurn=0;return;}
  queued=[];target=null;closeMsg();staffGreetingAt=-100;staffWalk=0;staffTurn=-1;step.textContent='受付に戻る';
 });
}

let lift=heightAt(p.x,p.y), direction=p.dir, walking=false, queued=[], target=null, nearTimer=0, oldRoom='', messageTo=0,
    zoom=false, debug=false, last=performance.now(), stick={x:0,y:0,id:null}, keys=new Set(),
    projection={x:0,y:0,s:1},cx=xy(p.x,p.y)[0],cy=xy(p.x,p.y)[1],sw=0,sh=0,ratio=1,visited=new Set();
const pad=$('#pad'),nub=pad.querySelector('.nub'),dialog=$('#dialog'),action=$('#action');
function resize(){const b=can.getBoundingClientRect();sw=b.width;sh=b.height;ratio=Math.min(devicePixelRatio||1,2);
 can.width=Math.max(1,Math.round(sw*ratio));can.height=Math.max(1,Math.round(sh*ratio));}
new ResizeObserver(resize).observe(can);resize();
function msg(name,txt,duration=5){$('#who').textContent=name;$('#line').textContent=txt;dialog.hidden=false;messageTo=performance.now()/1000+duration;}
function closeMsg(){dialog.hidden=true;messageTo=0;}
const dist=(x,y)=>Math.hypot(p.x-x,p.y-y);
function interact(){
 if(!dialog.hidden){closeMsg();return;}
 const room=rooms.find(r=>p.x>r.x&&p.x<r.x+r.w&&p.y>=r.y&&p.y<r.y+r.h);
 const spot=spots.reduce((near,b)=>dist(b.x,b.y)<dist(near.x,near.y)?b:near,spots[0]);
 if(room){msg(room.name,room.text);return;}
 if(dist(spot.x,spot.y)<58){
  if(spot.kind==='desk'){
   if(staffWalk<0){staffGreetingAt=last/1000;
    if(reception&&staffNew){bowRow=greetingRow(pilotAtlas,staffPosition,p);direction=turnHeroToward(p,staffPosition);}
   }
   if(adopted)receivedGuest=true;msg('宿の仲居',lakeBridge?lakeBridge.rest():spot.text,6);}
  else msg(spot.name,spot.text);
 }
 else msg(lakeBridge?'湖畔の宿':'こもれびの宿','飛び石の先が受付。右手の板廊下から、3つの客間へ。',3.7)
}
action.addEventListener('click',interact);
$('#zoom').addEventListener('click',()=>{zoom=!zoom;$('#zoom').textContent=zoom?'追従':'全景';});
$('#debug').addEventListener('click',()=>{debug=!debug;$('#debug').setAttribute('aria-pressed',String(debug));});
function resetStick(){stick={x:0,y:0,id:null};nub.style.transform='';}
function changeStick(ev){
 const b=pad.getBoundingClientRect(),x=ev.clientX-(b.left+b.width/2),y=ev.clientY-(b.top+b.height/2),raw=Math.hypot(x,y),max=b.width*.31,k=Math.min(1,max/(raw||1));
 nub.style.transform=`translate(${x*k}px,${y*k}px)`;
 if(raw<8){stick.x=0;stick.y=0;return;}
 const h=Math.atan2(y,x), step=Math.round(h/(Math.PI/4))*Math.PI/4;
 stick.x=Math.cos(step);stick.y=Math.sin(step);
}
pad.addEventListener('pointerdown',e=>{if(stick.id!==null)return;e.preventDefault();stick.id=e.pointerId;pad.setPointerCapture(e.pointerId);queued=[];target=null;changeStick(e);});
pad.addEventListener('pointermove',e=>{if(e.pointerId===stick.id)changeStick(e)});
for(const mode of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(mode,e=>{if(e.pointerId===stick.id)resetStick()});
can.addEventListener('pointerdown',e=>{
 if(stick.id!==null||e.button>0)return;
 const b=can.getBoundingClientRect(),[x,y]=pick((e.clientX-b.left-projection.x)/projection.s,(e.clientY-b.top-projection.y)/projection.s);
 let q=route(p.x,p.y,x,y);
 if(!q.length&&((x>desk[0]-5&&x<desk[0]+desk[2]+5&&y>desk[1]-25&&y<desk[1]+desk[3])||Math.hypot(x-staffSpot.x,y-staffSpot.y)<18)){const d=spots.find(s=>s.kind==='desk');q=route(p.x,p.y,d.x,d.y);}
 if(!q.length){
  const r=rooms.find(r=>x>r.x+7&&x<r.x+r.w-7&&y>r.y+7&&y<r.y+r.h-7);
  if(r)for(const d of [7,13,19]){
   for(let i=0;i<8;i++){
    const X=x+Math.cos(i*Math.PI/4)*d,Y=y+Math.sin(i*Math.PI/4)*d;
    if(X<r.x+11||X>r.x+r.w-11||Y<r.y+11||Y>r.y+r.h-11||!clear(X,Y))continue;
    q=route(p.x,p.y,X,Y);if(q.length)break;
   }
   if(q.length)break;
  }
 }
 if(q.length){queued=q;target=q.at(-1)}
});
const valid=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','w','a','s','d',' ']);
addEventListener('keydown',e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(!valid.has(k))return;e.preventDefault();
 if(k===' '){if(!e.repeat)interact();return;}keys.add(k);queued=[];target=null;
});
addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
function clearInput(){keys.clear();resetStick();queued=[];target=null;}
addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput();last=performance.now();});
function update(dt,ts){
 let dx=stick.x+(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0);
 let dy=stick.y+(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0);
 // Once per visit she sees the guest off toward the rooms, then returns.
 // The desk stays staffed until the guest actually leaves for the corridor.
 if(adopted&&receivedGuest&&!walkedForGuest&&p.x>238&&p.y>312&&p.y<425){
  walkedForGuest=true;staffWalk=0;staffTurn=-1;
 }
 if(staffWalk>=0){
  const mid=routeLength*.5;
  let d=Math.min(routeLength,staffWalk+dt*gaitSpeed);
  if(staffTurn<0&&staffWalk<mid&&d>=mid){staffTurn=.60;d=mid;}
  else if(staffTurn>0){staffTurn=Math.max(0,staffTurn-dt);d=staffWalk;}
  const q=staffWalkAt(d);
  // Never walk through 緋月; hold the frame until the path is clear.
  if(Math.hypot(p.x-q.x,p.y-q.y)>17){staffWalk=d;staffPosition=q;}
  if(staffWalk>=routeLength){staffWalk=-1;staffPosition={...staffSpot};$('#staff-walk').textContent='歩行を見る';}
 }
 let budget=84*dt,oldX=p.x,oldY=p.y;
 const h=Math.hypot(dx,dy);
 if(h){queued=[];target=null;const [u,v]=ground(dx,dy),l=Math.hypot(u,v);move(p,budget*u/l,budget*v/l);}
 else for(let i=0;i<8&&queued.length&&budget>0.001;i++){
  let [x,y]=queued[0],ax=x-p.x,ay=y-p.y,ln=Math.hypot(ax,ay);if(ln<.9&&segment(p.x,p.y,x,y)){p.x=x;p.y=y;queued.shift();continue;}
  let spend=Math.min(ln,budget);let dn=move(p,ax*spend/ln,ay*spend/ln);budget-=spend;
  if(spend>.15&&dn<spend*.2){queued=[];break;}
 }
 if(!queued.length)target=null;
 if((staffWalk>=0||styleReview)&&Math.hypot(p.x-staffPosition.x,p.y-staffPosition.y)<15){p.x=oldX;p.y=oldY;queued=[];target=null;}
 if(reception&&staffNew){
  const dx=p.x-staffPosition.x,dy=p.y-staffPosition.y;
  const hold=staffWalk>=0||ts-staffGreetingAt>=0&&ts-staffGreetingAt<.977;
  const target=hold?0:desiredGaze(dx,dy,gazeFromCounter(pilotAtlas,dx,dy));
  trackedGaze=updateGaze(trackedGaze,target,dt);
  trackedFrame=gazeFrame(pilotAtlas.gaze,trackedGaze,trackedFrame);
 }
 const changed=Math.hypot(p.x-oldX,p.y-oldY);
 walking=changed>0.015;p.dist+=changed;
 if(walking){const [sx,sy]=xy(p.x-oldX,p.y-oldY);direction=(8+Math.round(Math.atan2(sx,-sy)/(Math.PI/4)))%8;}
 const r=rooms.find(r=>p.x>r.x+5&&p.x<r.x+r.w-5&&p.y>r.y+6&&p.y<r.y+r.h-7);
 const courtyard=p.x>311&&p.y>491&&p.y<552&&gardens.some(([x,y,w,h])=>p.x>x&&p.x<x+w&&p.y>y&&p.y<y+h);
 if(r&&r.id!==oldRoom){oldRoom=r.id;visited.add(r.id);msg(r.name,r.text,3.6);}
 else if(!r&&courtyard&&oldRoom!=='garden'){oldRoom='garden';msg('室内庭園','飛び石と砂利の庭。小さな池と楓がある。',3);}
 else if(!r&&!courtyard)oldRoom='';
 if(messageTo&&ts>messageTo)closeMsg();
 if(lakeBridge){
  const atDesk=!r&&dist(spots[0].x,spots[0].y)<58;
  const label=!dialog.hidden?'閉じる':atDesk?`泊まる（${lakeBridge.price}両）`:'調べる';
  if(action.textContent!==label)action.textContent=label;
 }
 const fit=Math.min(sw/spanX,sh/spanY),s=zoom?fit:localHeroHeight(window)/HERO_BODY;
 const halfX=sw/(2*s),halfY=sh/(2*s);
 lift+=(heightAt(p.x,p.y)-lift)*(dt?1-Math.exp(-dt*28):1);
 const [px,py]=xy(p.x,p.y,lift);
 const aimX=halfX>spanX/2?px:Math.min(maxX-halfX,Math.max(minX+halfX,px));
 const aimY=halfY>spanY/2?py-44:Math.min(maxY-halfY,Math.max(minY+halfY,py-44));
 const k=dt?1-Math.exp(-dt*10):1;
 if(zoom){cx=aimX;cy=aimY;}else{cx+=(aimX-cx)*k;cy+=(aimY-cy)*k;}
 projection={x:sw*.5-cx*s,y:sh*.5-cy*s,s};
}
function actor(g){
 const A=atlas;const k=walking?'walk':'stand',m=A.motions[k],d=dirs[direction],pos=m.dirs.indexOf(d);
 const row=Math.max(0,pos),col=walking?Math.floor((p.dist/39)%1*(m.counts?.[row]??m.count)):0;
 const w=A.size[0],h=A.size[1];
 const z=lift,[X,Y]=xy(p.x,p.y,z);
 g.save();plane(g,z);actorShade(g,p.x,p.y);g.restore();
 g.imageSmoothingEnabled=false;const ds=50/w;
 g.drawImage(images[k],col*w,row*h,w,h,Math.round(X-A.anchor[0]*ds),Math.round(Y-A.anchor[1]*ds),w*ds,h*ds);
 g.imageSmoothingEnabled=true;
}
function drawNakai(g,t){
 const {x,y}=staffPosition,z=heightAt(x,y),[X,Y]=xy(x,y,z);
 if(styleReview){
  staffPose=reviewAngle?'right':'front';
  const k=50/96;
  g.save();plane(g,z);actorShade(g,x,y);g.restore();
  g.imageSmoothingEnabled=false;
  g.drawImage(reviewImages[reviewVersion],reviewAngle*96,0,96,144,Math.round(X-48*k),Math.round(Y-132*k),96*k,144*k);
  g.imageSmoothingEnabled=true;return;
 }
 const offset=dist(x,y)<120&&p.y>y?p.x-x:0;
 const staffAtlas=staffNew?pilotAtlas:legacyStaffAtlas,staffImage=staffNew?pilotImage:legacyStaffImage;
 const [w,h]=staffAtlas.size,[ax,ay]=staffAtlas.anchor,k=staffAtlas.scale;
 let col,row=0;
 if(staffNew&&staffWalk>=0&&staffTurn<=0){
  staffPose='walk-'+staffPosition.direction;
  row=staffAtlas.walk.rows[staffPosition.direction]??staffAtlas.walk.rows.S;
  col=Math.floor(staffWalk/gaitSpeed*staffAtlas.walk.fps)%staffAtlas.walk.count;
 }else{
  const elapsed=t-staffGreetingAt;
  if(reception&&staffNew){
   const bow=elapsed>=0?staffAtlas.greeting.find(k=>elapsed<k.until):null;
   staffPose=bow?.frame??staffAtlas.gaze.frames[trackedFrame];if(bow)row=bowRow;
  }else staffPose=greetingPose(staffAtlas,elapsed,offset);
  col=staffAtlas.frames[staffPose];
 }
 g.save();plane(g,z);actorShade(g,x,y);g.restore();
 g.imageSmoothingEnabled=false;
 g.drawImage(staffImage,col*w,row*h,w,h,Math.round(X-ax*k),Math.round(Y-ay*k),w*k,h*k);
 g.imageSmoothingEnabled=true;
}
function paint(t){
 c.setTransform(ratio,0,0,ratio,0,0);
 const bg=c.createRadialGradient(sw*.54,sh*.46,0,sw*.54,sh*.46,Math.hypot(sw,sh)*.64);
 bg.addColorStop(0,'#334035');bg.addColorStop(1,'#17231f');rect(c,0,0,sw,sh,bg);
 c.translate(projection.x,projection.y);c.scale(projection.s,projection.s);
 c.drawImage(base,bakeX,bakeY);
 c.save();plane(c);water(c,t);c.restore();
 if(target){c.save();plane(c,heightAt(...target));ell(c,target[0],target[1],4+Math.sin(t*8)*1.2,2.4,'#e4d6ab8a');c.restore();}
 const playerDepth=depth(p.x,p.y),[px,py]=xy(p.x,p.y,lift);
 const hiddenRuns=new Set(), roomCuts=new Set(rooms.filter(r=>facadeCutaway(r,p,zoom)).map(r=>r.id));
 for(const n of parts){
  if(!n.cutDraw||!overlapsActor(n,px,py,playerDepth))continue;
  if(n.run)hiddenRuns.add(n.run);
  if(n.room)roomCuts.add(n.room);
 }
 let painted=false,staffPainted=false;
 const staffDepth=depth(staffPosition.x,staffPosition.y);
 const drawActorsBefore=z=>{
  if(!painted&&playerDepth<z&&(!staffPainted&&staffDepth<z?playerDepth<=staffDepth:true)){actor(c);painted=true;}
  if(!staffPainted&&staffDepth<z){drawNakai(c,t);staffPainted=true;}
  if(!painted&&playerDepth<z){actor(c);painted=true;}
 };
 for(const n of parts){
  drawActorsBefore(n.z);
  if(n.furniture){
   const z=heightAt(n.x,n.y);
   c.save();if(n.billboard){const [X,Y]=xy(n.x,n.y,z);c.translate(X-n.x,Y-n.y);}
   else plane(c,z);
   n.draw(c);c.restore();
  }else{
   const curtain=painted&&n.kind==='noren'&&p.x>entryCurtain.left&&p.x<entryCurtain.right&&Math.abs(p.y-entryCurtain.y)<43;
   const cut=!!n.cutDraw&&(hiddenRuns.has(n.run)||roomCuts.has(n.room));
   if(cut)n.cutDraw(c);
   else if(curtain){c.save();c.globalAlpha=.44;n.draw(c);c.restore();}
   else n.draw(c);
  }
 }
 drawActorsBefore(Infinity);
 if(debug){
  c.save();plane(c);
  for(const [x,y,w,h] of blocks)rect(c,x,y,w,h,'#ba555257');ell(c,...pond,'#527ec760');ell(c,tree[0],tree[1],tree[2],tree[2],'#ba555271');
  c.beginPath();c.arc(p.x,p.y,RAD,0,Math.PI*2);c.strokeStyle='#ecffbb';c.lineWidth=1.7;c.stroke();c.restore();
 }
}
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;update(dt,now/1000);paint(now/1000);requestAnimationFrame(frame);}
window.__inn={state:()=>({x:p.x,y:p.y,visited:[...visited],dir:dirs[direction],sw,sh,zoom,debug,staffPose,staffNew,staffWalk,staffTurn,reception,bowRow,adopted,receivedGuest,walkedForGuest,trackedGaze,trackedFrame,styleReview,reviewAngle,reviewVersion,staffPosition:{...staffPosition},projection:{...projection},model:'C2-20261206-polished',camera:'47deg',geometry:'three aligned rooms',cutaway:rooms.filter(r=>facadeCutaway(r,p,zoom)).map(r=>r.id)}),routeTo:(x,y)=>{queued=route(p.x,p.y,x,y);target=queued.at(-1);return queued.length;}};
update(0,last/1000);
if(lakeBridge){
 $('#inn-hint').textContent=`受付：一泊 ${lakeBridge.price}両`;
 if(rescued)msg('宿の仲居','道で倒れていたところを、旅の方が運んでくださったんです。体力と技は全快しています。'+(lakeBridge.rescueLoss?' '+lakeBridge.rescueLoss+'両を失った。':''),30);
}
else if(!pilot&&!styleReview)msg('こもれびの宿','飛び石の先に受付。右に曲がる廊下の先が客間。',4.6);
paint(last/1000);requestAnimationFrame(frame);
