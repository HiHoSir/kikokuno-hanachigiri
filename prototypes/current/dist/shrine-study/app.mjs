import {dockMapPad} from '../map-pad.mjs?v=landscape1';
import {bindPad,screenMove} from '../movement.mjs';
import {makeSoftware,project as projectWorld,W,H,S,PIXEL} from '../corner/render.mjs?v=shrine-sanctum1';
import {cell,facingFor,hizukiAtlas} from '../webgl/hizuki.mjs?v=c2field';
import {cameras} from '../webgl/camera.mjs?v=shrine-sanctum1';
import {C2_BODY_PX,localStageZoom,localViewOrigin} from '../local-camera.mjs?v=1';
import {placeActorPatch} from '../hozuki-study/actor-layer.mjs';
import {createCast,loadCast,guardHint,shirotaeHint} from './shrine-cast.mjs?v=sanctum1';
import {CAM,WATER,worldZ,groundZ,walkDistance,canStand,smooth,checkpoints,route,introRoute,atWaterGate,player,step,place,falls,fallPoint,gates,lights,halfShallows} from './model.mjs?v=sanctum1';
import {threshold} from '../world-study/threshold.mjs?v=gate1';
import {build,grade,islands} from './art.mjs?v=sanctum1';
const project=(cam,x,y,z)=>projectWorld(cam,x,y,worldZ(z));
// Cache a slightly denser backdrop so the closer view does not enlarge the
// pre-render's pixelation. Only the cropped view is drawn when walking.
const RES=1.36;
const $=s=>document.getElementById(s),fx=$('water').getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
const pressed=new Set(),switches=[...document.querySelectorAll('[data-view][aria-pressed]')],stops=[...document.querySelectorAll('[data-stop]')];
const hash=(i)=>frac(Math.sin(i*85.191+541.519)*43751.882),frac=x=>x-Math.floor(x),wave=(x)=>.5+.5*Math.sin(x);
const intro=new URL(location.href).searchParams.get('intro')==='water-gate', walk=intro?introRoute:route;
const qa=new URL(location.href).searchParams.has('qa');
const cast=createCast(intro),scene=$('scene').getContext('2d',{alpha:false}),aCtx=$('actors').getContext('2d'),aPixels=aCtx.createImageData(W,H);
const dialog=$('talk-dialog'),talk=$('talk'),joinButton=$('join');
let castArt,back,guide=[],selected=null,lookUp=false;
const lookout=$('lookout');
function setLook(on){lookUp=on;lookout.setAttribute('aria-pressed',String(on));lookout.textContent=on?'緋月に戻す':'門を見上げる';dirty=true;}
lookout.onclick=()=>{halt();setLook(!lookUp);};
let crop={left:0,top:0,zoom:1};
const spec=cameras[CAM],baseHero=C2_BODY_PX*S*PIXEL*cell.scale*spec.actorScale;
let crossing=false,p=player(checkpoints.entry,intro),face=facingFor(4,0),renderer,tour=0,last=0,lastFx=-1e3,routeFinish=false,view='game',dirty=true,release=()=>{},pad=[0,0],ripples=[],wakeAt=0;
if(intro){
 document.title='天妖の社・水上門から新大陸へ｜鬼哭の花契り';
 document.querySelector('header small').textContent='鬼哭の花契り / 導入試作';
 $('intro-copy').hidden=false;
 $('tour').textContent='水上門をくぐるデモ';
}
const stage=$('frames'),status=s=>{if($('status').textContent!==s)$('status').textContent=s;};
function halt(){tour=0;guide=[];routeFinish=false;pressed.clear();release();pad=[0,0];}
function select(next){
 view=next;halt();stage.dataset.view=view;
 $('game-frame').hidden=view==='reference';$('reference-frame').hidden=view==='game';
 $('actions').hidden=view==='reference';$('deck').hidden=view==='reference';
 for(const b of switches)b.setAttribute('aria-pressed',String(b.dataset.view===view));
 lastFx=-1e3;dirty=true;
}
for(const b of switches)b.onclick=()=>select(b.dataset.view);
function spot(k){
 halt();setLook(false);p=player(checkpoints[k],intro);face=facingFor(4,face);cast.reset(p);ripples=[];wakeAt=0;dirty=true;lastFx=-1e3;status(place(p));
}
function openTalk(){
 if(!selected||dialog.open)return;
 halt();p.moving=false;dirty=true;
 $('speaker').textContent=selected.name;
 $('speech').textContent=selected.id==='shirotae'&&cast.isJoined()?'緋月さま、先へまいりましょう。':selected.line;
 joinButton.hidden=selected.id!=='shirotae'||cast.isJoined();
 const g=$('portrait').getContext('2d'),art=castArt[selected.art]({dir:0,moving:false});
 const crop=g.createImageData(art.w,art.h);
 for(let y=0;y<art.h;y++){
  const at=((art.y+y)*art.width+art.x)*4;
  crop.data.set(art.pixels.subarray(at,at+art.w*4),y*art.w*4);
 }
 g.putImageData(crop,0,0);
 dialog.showModal();
}
talk.onclick=openTalk;
$('close-dialog').onclick=()=>dialog.close();
joinButton.onclick=()=>{
 if(selected?.id!=='shirotae'||!cast.join(p))return;
 dialog.close();dirty=true;
 $('party').hidden=false;status('白妙が同行しました（試作）');
};
function talkState(){
 const who=cast.nearby(p)[0]??null;
 if(who===selected)return;
 selected=who;talk.hidden=!who;
 if(who)talk.textContent=who.name+'と話す';
}
function npcGuide(which){
 halt();
 const target=which==='shirotae'?shirotaeHint:guardHint;
 // Follow the clear central causeway, then step towards the speaker.
 guide=[[0,p.z],[0,target[1]],target].filter(([x,z])=>canStand(x,z,intro));
 status(which==='shirotae'?'白妙のもとへ':'社守のもとへ');
}
function movePlayer(dx,dz){
 for(const [x,z] of [[dx,dz],[dx,0],[0,dz]]){
  const q={...p};
  if(step(q,x,z,intro)&&!cast.occupied(q.x,q.z)){Object.assign(p,q);return true;}
 }
 return false;
}
function paintCast(){
 const [px,py,depth]=project(CAM,p.x,p.foot,p.z);
 // The existing perspective projection still determines depth and geometry.
 // Counter its apparent-size change with camera zoom, not a per-actor resize.
 const lens=spec.lens?(1+depth/spec.lens.distance)*spec.lens.zoom:1;
 const zoom=localStageZoom(window,$('scene').getBoundingClientRect().width,W,baseHero*lens);
 const headroom=.59+.149*smooth((4.22-p.z)/4.32)+.109*Math.exp(-((p.z+.70)**2)/2.9);
 const [left,followTop]=localViewOrigin(px,py,W,H,zoom,.5,headroom);
 const crown=gates[1],roofY=project(CAM,0,crown.base+crown.height+.2,crown.z)[1];
 const top=lookUp?Math.max(0,Math.min(followTop,roofY-H/zoom*.11)):followTop;
 crop={left,top,zoom};
 scene.imageSmoothingEnabled=true;
 scene.drawImage(back,left*RES,top*RES,W/zoom*RES,H/zoom*RES,0,0,W,H);
 $('game-outline').setAttribute('viewBox',[left,top,W/zoom,H/zoom].join(' '));
 const sorted=[{...p,dir:face},...cast.actors.map(a=>({...a,pose:castArt[a.art](a)}))].sort((a,b)=>project(CAM,a.x,a.foot,a.z)[2]-project(CAM,b.x,b.foot,b.z)[2]);
 aPixels.data.fill(0);
 for(const a of sorted)placeActorPatch(aPixels,renderer.paintActor(aCtx,{...a,z:worldZ(a.z)},a.dir,left*RES,top*RES,zoom/RES));
 aCtx.putImageData(aPixels,0,0);
 if(qa)$('actors').dataset.positions=JSON.stringify({player:[p.x,p.z],cast:cast.actors.map(a=>[a.id,a.x,a.z,a.moving]),joined:cast.isJoined(),lookUp,camera:crop,heroCss:baseHero*lens*zoom*$('scene').getBoundingClientRect().width/W});
}
const markerPos=gates.map(g=>[-g.post,0,g.post].map(x=>project(CAM,x,g.base,g.z).slice(0,2)));
const diagram=$('game-outline'),path=diagram.querySelector('path'),points=diagram.querySelectorAll('circle'),labels=diagram.querySelectorAll('text');
path.setAttribute('d','M'+markerPos[0][1].join(' ')+' L'+markerPos[1][1].join(' ')+' '+markerPos.map(a=>'M'+a[0].join(' ')+' L'+a[2].join(' ')).join(' '));
for(let i=0;i<2;i++){
 const [x,y]=markerPos[i][1];points[i].setAttribute('cx',x);points[i].setAttribute('cy',y);
 labels[i].setAttribute('x',x+8);labels[i].setAttribute('y',y-8);
}
labels[2].setAttribute('x',338);labels[2].setAttribute('y',238);
function stopsOverlay(on){
 for(const id of ['game-outline','reference-outline'])$(id).toggleAttribute('hidden',!on);
 $('match').setAttribute('aria-pressed',String(on));
}
$('match').onclick=()=>stopsOverlay($('match').getAttribute('aria-pressed')==='false');
const lines=Array.from({length:120},(_,i)=>({x:(hash(i*7+31)-.5)*12.7,z:-8.9+hash(i*11+1)*13.8,phase:hash(i+79),l:.04+hash(i*19)*.18}));
const rain=Array.from({length:30},(_,i)=>({u:hash(i*9+3)*2-1,phase:hash(i*13+9),length:.035+hash(i*4+16)*.19,speed:.67+hash(i*11+9)*.51}));
function drawEffects(t){
 fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,W,H);
 const {left,top,zoom}=crop;fx.setTransform(zoom,0,0,zoom,-left*zoom,-top*zoom);
 const silhouettes=[p,...cast.actors].map(a=>project(CAM,a.x,a.foot,a.z)),low=reduced.matches;if(low)t=.399;
 function at(x,y,z,exclude=true){
  const v=project(CAM,x,y,z);
  if(v[0]<left-18||v[0]>left+W/zoom+18||v[1]<top-18||v[1]>top+H/zoom+18||!renderer.visible(CAM,x,y,worldZ(z)))return null;
  if(exclude&&silhouettes.some(([px,py,pd])=>Math.abs(v[0]-px)<16&&v[1]>py-54&&v[1]<py-4&&v[2]<pd+.31))return null;
  return v;
 }
 function line(a,b,col,w){
  if(!a||!b)return;
  fx.strokeStyle=col;fx.lineWidth=w;fx.beginPath();fx.moveTo(a[0],a[1]);fx.lineTo(b[0],b[1]);fx.stroke();
 }
 function ring(x,z,r0,r1,alpha,seed=0,n=20){
  for(let j=0;j<n;j++){
   const a=j*6.283/n,b=(j+1)*6.283/n,pt=v=>at(x+Math.cos(v)*r0,WATER+.019,z+Math.sin(v)*r1);
   line(pt(a),pt(b),'rgba(193,242,232,'+(alpha*(.52+.42*wave(j*1.4+seed)))+')',.73+(seed%1)*.38);
  }
 }
 for(const a of lines){
  const z=a.z+.19*Math.sin(a.phase*8+t*.56),x=a.x+.09*Math.sin(a.phase*8+t*.44);
  const lit=1-Math.min(1,Math.abs(x)/halfShallows(z)*.60),th=wave(t*1.83+a.phase*21);
  if(th<.35)continue;
  line(at(x,WATER+.014,z),at(x+a.l*(.78+th*.45),WATER+.014,z+.021),'rgba(178,240,222,'+((.16+lit*.25)*th*th)+')',.62+lit*.46);
 }
 for(const [i,f] of falls.entries()){
  const p0=fallPoint(f,0,1);
  for(let j=0;j<rain.length;j++){
   const a=rain[j],v=frac(t*.88*a.speed+a.phase+i*.22),u=a.u*.91;
   const path=(k)=>{const [x,y,z]=fallPoint(f,u,Math.max(0,k));return at(x,y+.027,z+.024);};
   line(path(v-a.length),path(v),'rgba(219,251,244,'+(.28+.38*wave(j*2.90))*(1-Math.max(0,v-.91)*3)+')',.64+(1-Math.abs(u))*.61);
  }
  const [x,,z]=p0;
  for(let j=0;j<4;j++){
   const v=frac(t*.93+j*.25+i*.21);
   ring(x,z+v*.20,f.w*(.45+.85*v),f.w*(.32+.62*v),(.49+.12*wave(t))*(1-v)**1.25,i+j,16);
  }
  for(let j=0;j<22;j++){
   const v=frac(t*.93+hash(j*11+i*19)),u=hash(j*5+91);
   const x1=x+(u-.5)*f.w*(.79+v*.51),z1=z+.06+v*.28+hash(j+317)*.20,y=.039+.32*Math.sin(Math.PI*v)*(1-v*.49);
   const p=at(x1,y,z1);
   if(p){fx.fillStyle='rgba(221,252,242,'+(.67*(1-v)) +')';fx.fillRect(p[0],p[1],.9+hash(j+19),.8+v*.7);}
  }
  const b=at(x,.047,z);
  if(b){
   const r=9+f.w*10,g=fx.createRadialGradient(b[0],b[1],1,b[0],b[1],r);
   g.addColorStop(0,'rgba(204,248,237,.33)');g.addColorStop(1,'rgba(204,248,237,0)');
   fx.fillStyle=g;fx.fillRect(b[0]-r,b[1]-r,r*2,r*2);
  }
 }
 for(let i=0;i<lights.length;i++){
  const l=lights[i],p=at(l.x,l.y+.64*l.k,l.z+.195*l.k);
  if(p){
   const a=.13+.038*wave(t*3.1+i*1.83),r=7+7*l.k;
   const glow=fx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
   glow.addColorStop(0,'rgba(255,198,112,'+(a+.38)+')');glow.addColorStop(.36,'rgba(255,151,58,'+a+')');glow.addColorStop(1,'rgba(255,137,47,0)');
   fx.fillStyle=glow;fx.fillRect(p[0]-r,p[1]-r,r*2,r*2);
  }
  for(let j=0;j<14;j++){
   const f=frac(j/14+t*.17),z=l.z+.23+f*1.70*l.k,x=l.x+Math.sin(f*31+t*2.7+i)*(.021+f*.145),b=.02+.15*f*l.k;
   line(at(x-b,WATER+.027,z),at(x+b,WATER+.027,z),'rgba(255,196,109,'+((1-f)**1.34*(.15+.22*wave(t*2.6+j*2.2)))+')',.8);
  }
 }
 for(let i=0;i<islands.length;i++){
  const [x,z,a,b]=islands[i],t2=frac(t*.40+i*.272),offset=.15+t2*.28;
  ring(x,z,a+offset,b+offset,.17*(1-t2),i,17);
 }
 if(p.foot<0){
  ring(p.x,p.z,.19,.15,.31,.2,24);
  if(!p.moving)ring(p.x,p.z,.24+frac(t*.64)*.25,.17+frac(t*.64)*.18,.27*(1-frac(t*.64)),1,21);
 }
 if(!low){
  ripples=ripples.filter(r=>t-r.time<.87);
  for(const a of ripples){const n=(t-a.time)/.87;if(n>=0)ring(a.x,a.z,.19+n*.37,.14+n*.28,.56*(1-n)**1.15,n,22);}
 }
 const crown=gates[1],v=at(0,crown.base+crown.height-.036,crown.z+.78);
 if(v){
  const r=20,g=fx.createRadialGradient(v[0],v[1],1,v[0],v[1],r);
  g.addColorStop(0,'rgba(255,239,158,.48)');g.addColorStop(.35,'rgba(255,181,71,.19)');g.addColorStop(1,'rgba(255,147,49,0)');
  fx.fillStyle=g;fx.fillRect(v[0]-r,v[1]-r,r*2,r*2);
 }
}
function currentPlace(){
 return intro&&p.z<-2.44?'水上門の先は新大陸':place(p);
}
function depart(){
 crossing=true;halt();lookout.hidden=true;$('tour').disabled=true;
 for(const b of stops)b.disabled=true;
 status('水上門をくぐりました。新大陸へ');
 $('transfer-veil').classList.add('show');
 setTimeout(()=>location.assign(threshold.arrivalHref),reduced.matches?120:590);
}
addEventListener('pageshow',ev=>{
 if(!ev.persisted||!crossing)return;
 crossing=false;$('transfer-veil').classList.remove('show');
 $('tour').disabled=false;for(const b of stops)b.disabled=false;
 spot('entry');
});
function tick(ms){
 const dt=Math.min(.038,(ms-last)*.001),t=ms*.001;last=ms;
 if(view!=='reference'&&!document.hidden&&!crossing&&!dialog.open){
  const was=p.moving,prior={x:p.x,z:p.z};let moved=false;
  if(tour){
   const [x,z]=walk[tour],a=x-p.x,b=z-p.z,d=walkDistance(a,b);
   if(d<.029){if(++tour===walk.length){tour=0;routeFinish=true;status('水上門の手前に到着');}}
   else{const k=Math.min(d,dt*2.37)/d;moved=movePlayer(a*k,b*k);if(!moved&&dt>.01){tour=0;status('足場の端で停止');}}
  }else if(guide.length){
   const [x,z]=guide[0],a=x-p.x,b=z-p.z,d=walkDistance(a,b);
   if(d<.032)guide.shift();
   else{const k=Math.min(dt*2.37,d)/d;moved=movePlayer(a*k,b*k);if(!moved&&dt>.01)guide=[];}
  }else if(pad.some(Boolean)||pressed.size){
   let x=0,y=0;for(const k of pressed){x+=keys[k][0];y+=keys[k][1];}
   const [a,b]=screenMove(CAM,...(pad.some(Boolean)?pad:[x,y]));
   moved=movePlayer(a*dt*2.06,groundZ(b*dt*2.06));
   if(!intro&&!moved&&p.z<-3.35&&b<-.3)status('水上門の先へは進めません');
  }
  p.moving=moved;if(moved&&lookUp)setLook(false);lookout.hidden=p.z>-.32||p.z<-3.69;
  const otherMove=cast.update(p,dt,moved);talkState();
  const painted=moved||dirty||was!==moved||otherMove;
  if(painted){face=facingFor(p.dir,face);paintCast();dirty=false;if(moved&&!routeFinish)status(currentPlace());}
  if(intro&&moved&&atWaterGate(prior,p))depart();
  if(moved&&p.foot<0&&t>wakeAt){ripples.push({x:p.x,z:p.z,time:t});wakeAt=t+.13;}
  if(painted||(t-lastFx>.048&&!reduced.matches)||lastFx<0){drawEffects(t);lastFx=t;}
 }
 requestAnimationFrame(tick);
}
try{
 const sprite=new Image();sprite.src=hizukiAtlas;await sprite.decode();
 const sample=document.createElement('canvas');sample.width=sprite.naturalWidth;sample.height=sprite.naturalHeight;
 const c=sample.getContext('2d',{willReadFrequently:true});c.drawImage(sprite,0,0);
 castArt=await loadCast();
 renderer=makeSoftware(scene,c.getImageData(0,0,sample.width,sample.height).data,RES,true);
 back=Object.assign(document.createElement('canvas'),{width:Math.round(W*RES),height:Math.round(H*RES)});
 const groundCtx=back.getContext('2d',{alpha:false}),background=groundCtx.createImageData(back.width,back.height);
 background.data.set(renderer.raster(build(),CAM,[],null,grade));groundCtx.putImageData(background,0,0);
 const refresh=()=>{dirty=true;lastFx=-1e3;};new ResizeObserver(refresh).observe($('scene'));window.addEventListener('resize',refresh);
 release=bindPad($('pad'),(x,y)=>{if(x||y){tour=0;guide=[];routeFinish=false;}pad=[x,y];});
 dockMapPad($('pad'),$('scene').closest('.stage'),release);
 for(const b of stops){b.disabled=false;b.onclick=()=>spot(b.dataset.stop);}
 $('tour').disabled=false;$('tour').onclick=()=>{spot('entry');tour=1;};
 $('pad').setAttribute('aria-disabled','false');status(currentPlace());
 for(const b of document.querySelectorAll('[data-npc]')){b.disabled=false;b.onclick=()=>npcGuide(b.dataset.npc);}
 addEventListener('keydown',e=>{if(dialog.open)return;if(view!=='reference'&&e.code==='KeyE'&&selected){e.preventDefault();openTalk();return;}if(view!=='reference'&&keys[e.code]){e.preventDefault();tour=0;guide=[];routeFinish=false;pressed.add(e.code);}});
 addEventListener('keyup',e=>pressed.delete(e.code));
 addEventListener('blur',halt);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
 requestAnimationFrame(t=>{last=t;tick(t);});
}catch(e){console.error(e);status('社を表示できませんでした。ページを開き直してください。');}
