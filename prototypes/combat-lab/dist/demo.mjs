import {paintBossWide} from './boss-wide.mjs';
import {createBossCinematics} from './boss-cinematics.mjs?v=doreiGuardian1';
import {commandPortraitActor,createFaceCamera} from './face-camera.mjs?v=commandBreath';
import {sampleCommandBreath,drawBreathTile} from './command-breath.mjs';
import {createGrassCamera,drawGrassPlate,grassPaths} from './grass-arena.mjs';
import {createBattleClock} from './battle-clock.mjs?v=bossReview2';
import {whiteRankTile} from './white-rank-data.mjs';
import {whiteRankFrameAt,drawWhiteRankPapers} from './white-rank-effects.mjs';
import {whiteGuardTile,whiteGuardFrameAt,whiteGuardHitAt,whiteGuardLength} from './white-guard-timing.mjs';
import {actions,hz,white,releaseAt,castAt,frameAt} from './new-motions.mjs?v=doreiGuardian1';
import {drawMotionEffect} from './motion-effects.mjs?v=doreiGuardian1';
import {rankUpTile,rankUpFrameAt,rankHopAt} from './rank-up-timing.mjs';
import {victoryTile,victoryFrameAt} from './victory-timing.mjs';
import {whiteHitFrameAt,whiteHitTile,whiteIsTarget,whiteHitStart} from './white-hit-timing.mjs?v=partyTurn1';
import {guardTile,guardFrameAt} from './guard-timing.mjs';
import {actionLabels,availableItems,turnChoices,biomes,start,dispatch,phase} from './state.mjs?v=enemy3dFormation1';
import {slashHitAt,slashLength,slashFrameAt,slashTile} from './slash-timing.mjs';
import {initial,move,projected,snap8} from './field.mjs';
const $=id=>document.getElementById(id),buttons=[...document.querySelectorAll('[data-biome]')];
const game=$('game'),ctx=$('scene').getContext('2d',{alpha:false});
const clock=createBattleClock();
let grassCamera=createGrassCamera();
const params=new URLSearchParams(location.search);
const bossReview=document.body.dataset.bossReview==='true';
const wantGrass3D=bossReview||params.get('grass')==='3d'||params.get('arena')==='3d';
let cinematic=null,bossCutTurn=-1,bossWide=null;
let grassView=null,grassPlate=null;
const faceCameras={},portraits={},commandBreath={};
let activeBreath=null;
const wantsFaces=params.get('faces')!=='off';
const extraArenas={},pendingArenas={};
let activeArena=null;
const W=1280,H=720,reduce=matchMedia('(prefers-reduced-motion:reduce)');
let state=start(), assets,prev='',nav,locationByBiome,walked=0,lastT;
const paths={bg:'biomes.webp',swing:'hizuki-swing-step1.webp',guard:'hizuki-guard1.webp',victory:'hizuki-victory1.webp',rankUp:'hizuki-rank-double.webp',whiteRank:'shirotae-rank-joy.webp',white:'white.webp',whiteHit:'shirotae-hit1.webp',whiteGuard:'shirotae-paper-guard.webp',cast:'cast.webp',heroCast:'hizuki-cast-step.webp',paper:'shirotae-paper-send.webp',enemy:bossReview?'./review/boss-battle-demo/media/guardian-battle.webp':'guardian.webp',grass:'grass-pad.webp',badlands:'badlands-pad.webp',snow:'snow-pad.webp',mapStand:'map-stand.webp',mapWalk:'map-walk.webp'};
const clockMode=()=>cinematic?.active?'cinematicPause':state.mode;
const image=(src)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error(src));i.src=src.startsWith('./')?src:'./assets/'+src});
try{[assets,nav]=await Promise.all([Promise.all(Object.entries(paths).map(async ([k,v])=>[k,await image(v).catch(error=>{if(k==='enemy'&&bossReview)return image('guardian.webp');throw error;})])).then(Object.fromEntries),fetch('./assets/nav.json').then(x=>{if(!x.ok)throw new Error('navigation');return x.json();})]);locationByBiome=Object.fromEntries(Object.keys(biomes).map(k=>[k,initial(nav[k])]));}
catch(error){$('message').textContent='素材を読み込めませんでした。読み込み直してください。';throw error;}
if(bossReview){
 try{
  const [meta,atlas]=await Promise.all([fetch('./review/boss-battle-demo/media/wide3d.json').then(r=>{if(!r.ok)throw Error('wide metadata');return r.json();}),image('./review/boss-battle-demo/media/wide3d.webp')]);
  if(meta.shots?.idle&&meta.tileW>0&&meta.tileH>0&&meta.cols>0)bossWide={meta,atlas};
 }catch{ /* The existing boss staging remains available for a failed optional render. */ }
}
if(bossReview){
 const media='./review/boss-battle-demo/media/';
 try{
  const meta=await fetch(media+'command-breath.json').then(r=>{if(!r.ok)throw Error('command breath metadata');return r.json();});
  await Promise.all(['hizuki','white','wide'].map(async k=>{
   const m=meta[k];if(!m||!m.tileW||!m.tileH||!m.cols||!m.count)return;
   try{const atlas=await image(media+'command-breath-'+k+'.webp');
    if(atlas.width===m.tileW*m.cols&&atlas.height>=m.tileH*Math.ceil(m.count/m.cols))commandBreath[k]={...m,atlas};}catch{}
  }));
 }catch{ /* An optional missing loop must not prevent battle input. */ }
}
if(wantGrass3D){
 if(!bossWide){
 const [fallback,focus]=await Promise.all([image(grassPaths.wide).catch(()=>null),import('./review/terrain-3d/grass-focus.mjs').catch(()=>null)]);
 grassPlate=fallback?{wide:fallback}:null;
 if(focus){
  try{
   const keys=focus.grassSwapFrames?['hero','white','swap']:['hero','white'];
   const variants=await Promise.all(keys.map(async k=>[k,await image(grassPaths[k])]));
   grassPlate={...grassPlate,...Object.fromEntries(variants)};grassCamera=createGrassCamera(focus);
  }catch{ /* Keep the already-loaded wide/party camera when a focus atlas is unavailable. */ }
 }
 }
 if((grassPlate||bossWide)&&wantsFaces){
  try{
   await Promise.all(['hizuki','white'].map(async k=>{portraits[k]=await image('face-camera/'+k+'.webp');}));
   await preparePortraitBackground('grass');
  }catch{ /* The prior over-the-shoulder selection camera remains usable. */ }
 }
 if(grassPlate)extraArenas.grass={plates:grassPlate,frame:grassCamera};
}
async function preparePortraitBackground(biome){
 if(!wantsFaces||!portraits.hizuki||!portraits.white)return;
 const pref=biome==='grass'?'':biome+'-';
 try{
  const pairs=await Promise.all(['hizuki','white'].map(async k=>[k,{person:portraits[k],
    background:await image('face-camera/back-'+pref+k+'.webp'),breath:commandBreath[k]}]));
  faceCameras[biome]=createFaceCamera(Object.fromEntries(pairs));
 }catch{ /* The ordinary command camera is still available. */ }
}
function prepareExtraArena(biome){
 if(!wantGrass3D||!['badlands','snow'].includes(biome)||pendingArenas[biome]||extraArenas[biome])return;
 pendingArenas[biome]=true;
 const faceReady=preparePortraitBackground(biome);
 (async()=>{
  try{
   const data=(await import('./review/terrain-3d/extra-biome-cameras.mjs')).extraBiomeFrames[biome];
   if(!data)return;
   const root='./review/terrain-3d/'+biome;
   const w=Array.isArray(data.wide)?data.wide[0]:data.wide;
   const wide=await image(root+'-wide.webp');
   if(!w)throw Error('3D arena: no wide camera metadata');
   extraArenas[biome]={plates:{still:wide},frame:()=>({key:'still',i:0,pose:w})};
   if(data.hero&&data.white){
    const keys=data.swap?['hero','white','swap']:['hero','white'];
    const entries=await Promise.all(keys.map(async k=>[k,await image(root+'-'+k+'-atlas.webp')]));
    extraArenas[biome]={plates:Object.fromEntries(entries),frame:createGrassCamera({grassHeroFrames:data.hero,grassWhiteFrames:data.white,grassSwapFrames:data.swap})};
   }
  }catch{ /* The 2D backdrop stays available if an optional asset fails. */ }
  finally{await faceReady;delete pendingArenas[biome];prev='';sync();}
 })();
}
const pad=$('mapPad'), keys=new Set();
let pointer=null,padVector=[0,0];
const reset=()=>{if(pointer!==null&&pad.hasPointerCapture(pointer))pad.releasePointerCapture(pointer);pointer=null;padVector=[0,0];keys.clear();pad.style.setProperty('--pad-x','0px');pad.style.setProperty('--pad-y','0px');};
const send=event=>{
 const old=state.mode, biome=state.biome;
 if(old==='field'&&event.type==='encounter'){
  if(pendingArenas[biome])return;
  activeArena=extraArenas[biome]??null;
 }
 if(cinematic?.active)return;
 state=dispatch(state,event,clock(performance.now(),old));
 if(old==='field'&&biome!==state.biome)prepareExtraArena(state.biome);
 if((old==='field'&&state.mode!=='field')||(old==='field'&&biome!==state.biome)){reset();walked=0;}
 sync();
};
function updatePad(e){
 if(e.pointerId!==pointer||state.mode!=='field')return;
 const r=pad.getBoundingClientRect(),scale=r.width*.37,knob=r.width*.29;
 const vx=(e.clientX-r.left-r.width/2)/scale,vy=(e.clientY-r.top-r.height/2)/scale,l=Math.max(1,Math.hypot(vx,vy));
 padVector=snap8(vx,vy);
 pad.style.setProperty('--pad-x',Math.round(vx/l*knob)+'px');pad.style.setProperty('--pad-y',Math.round(vy/l*knob)+'px');
}
pad.addEventListener('pointerdown',e=>{if(state.mode!=='field'||pointer!==null)return;e.preventDefault();pointer=e.pointerId;pad.setPointerCapture(pointer);updatePad(e);});
pad.addEventListener('pointermove',updatePad);
for(const name of ['pointerup','pointercancel','lostpointercapture'])
 pad.addEventListener(name,e=>{if(e.pointerId===pointer)reset();});
addEventListener('blur',reset);
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
addEventListener('keydown',e=>{if(state.mode==='field'&&dirs[e.code]){e.preventDefault();keys.add(e.code);}});
addEventListener('keyup',e=>keys.delete(e.code));
for(const b of buttons)b.onclick=()=>send({type:'biome',value:b.dataset.biome});
$('rankTrial').onchange=e=>send({type:'rankTrial',value:e.currentTarget.value});
function startBossBattle(skip=false){
 if(!bossReview)return send({type:'encounter',atPosition:true});
 if(cinematic.active||state.mode!=='field')return;
 bossCutTurn=-1;
 const deploy=()=>send({type:'encounter',atPosition:true,bossIntroDone:true});
 if(skip)deploy();else cinematic.play('intro',deploy,true);
}
if(bossReview){
 cinematic=createBossCinematics({layer:$('bossCinematic'),video:$('bossVideo'),title:$('bossShotTitle'),skip:$('bossSkip'),
  now:()=>performance.now(),reduced:()=>reduce.matches,onBusy:()=>{prev='';sync();}});
 $('bossQuick').onclick=()=>startBossBattle(true);
 $('bossReplay').onclick=()=>{if(state.mode==='field')cinematic.play('enemy',null,true);};
}
$('encounter').onclick=()=>startBossBattle();
$('strike').onclick=()=>send({type:'action',value:'attack'});
$('whiteGuard').onclick=()=>send({type:'action',value:'whiteGuard'});
$('guard').onclick=()=>send({type:'action',value:'guard'});
$('heroCast').onclick=()=>send({type:'action',value:'heroCast'});
$('paper').onclick=()=>send({type:'action',value:'paper'});
$('spell').onclick=()=>send({type:'action',value:'spell'});
$('chooseBack').onclick=()=>send({type:'chooseBack'});
$('itemH').onclick=()=>send({type:'action',value:'itemH'});
$('itemW').onclick=()=>send({type:'action',value:'itemW'});
$('leave').onclick=()=>send({type:'flee'});
$('resultBack').onclick=()=>send({type:'leave'});
addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||cinematic?.active)return;
 if(e.target instanceof HTMLSelectElement||e.target instanceof HTMLInputElement)return;
 if(e.key==='Enter'&&state.mode==='field'&&!(e.target instanceof HTMLButtonElement))startBossBattle();
 if(state.mode==='ready'&&['1','2','3','4'].includes(e.key)){
  const v=turnChoices[state.picker]?.[Number(e.key)-1];
  if(v){e.preventDefault();send({type:'action',value:v});}
 }
 if(e.key==='Escape'&&state.picker==='white'&&state.queue[0])send({type:'chooseBack'});
});
function sync(){
 const {mode,biome,log,returnLog,enemy}=state;
 const key=JSON.stringify([mode,biome,log,returnLog,enemy,state.white,state.rankTrial,state.rankUpAt,state.picker,state.queue,state.turn,state.hizuki,state.items]);if(key===prev)return;prev=key;
 game.dataset.mode=mode;
 if(wantGrass3D){
  const shown=mode==='field'?extraArenas[biome]:activeArena;
  $('arenaLabel').hidden=!shown;
  $('arenaLabel').textContent=shown?biomes[biome].label+'・3D試作':'';
 }
 $('fieldActions').hidden=mode!=='field';
 $('encounter').disabled=mode!=='field'||Boolean(pendingArenas[biome])||!!cinematic?.active;
 if(bossReview){
  $('bossQuick').disabled=$('bossReplay').disabled=mode!=='field'||!!cinematic.active;
  $('message').setAttribute('aria-hidden',String(cinematic.active));
  $('controlsPanel').inert=cinematic.active;
 }
 $('rankTrial').disabled=mode!=='field';
 $('rankTrial').value=state.rankTrial;
 $('rankBanner').hidden=state.rankUpAt===null||!['rankUp','win'].includes(mode);
 const choosing=mode==='ready';
 $('fightActions').hidden=!choosing;
 const choices={strike:'hizuki',heroCast:'hizuki',guard:'hizuki',itemH:'hizuki',paper:'white',itemW:'white',spell:'white',whiteGuard:'white'};
 for(const [k,owner] of Object.entries(choices)){const b=$(k);b.hidden=!choosing||state.picker!==owner;b.disabled=b.hidden;}
 for(const [k,actor] of [['itemH','hizuki'],['itemW','white']]){
  const b=$(k),left=availableItems(state);
  if(!b.hidden){
   b.querySelector('small').textContent='残'+left;
   b.disabled=left===0||state[actor]>=100;
   b.title=left===0?'回復団子はありません':state[actor]>=100?'体力は満タンです':'回復団子で自分の体力を25回復';
  }
 }
 $('fleeGroup').hidden=!choosing||bossReview;
 $('leave').disabled=!choosing||bossReview;
 $('chooseBack').hidden=!choosing||state.picker!=='white'||!state.queue[0];
 $('turnPrompt').hidden=!choosing;
 $('turnPrompt').textContent=choosing?'第'+(state.turn+1)+'ターン｜'+(state.picker==='white'?'白妙':'緋月')+'のコマンド':'';
 $('queued').hidden=!choosing||!state.queue[0];
 $('queued').textContent=choosing&&state.queue[0]?'緋月：'+actionLabels[state.queue[0]]+'を選択済み':'';
 $('resultActions').hidden=!['win','lose'].includes(mode);
 $('nameplate').hidden=!!commandPortraitActor(faceCameras[biome],biome,mode,state.picker)||!['ready','attack','spell','guard','enemy','heroCast','paper','whiteGuard','prepareGuard','useItem'].includes(mode);
 $('enemyHp').value=enemy;
 $('stageLabel').textContent=['field','approach'].includes(mode)?(bossReview?'開幕前':'ワールドマップ'):['celebrate','rankUp','win','lose'].includes(mode)?'戦闘終了':'戦闘';
 $('area').textContent=bossReview?'土鈴の番人':biomes[biome].site;
 $('message').textContent=mode==='field'?(pendingArenas[biome]?'3D背景を準備中。':returnLog||(bossReview?'登場から通して再生するか、番人の行動だけを試せます。':'左下のスティックで歩くと接敵する。')):log;
 for(const b of buttons){
  b.setAttribute('aria-pressed',String(b.dataset.biome===biome));
  b.disabled=wantGrass3D?mode!=='field':!['field','ready','win'].includes(mode);
 }
}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);};
function crop(im,sx,sy,sw,sh,zoom=1){
 const d=Math.min(sw,sh*W/H),v=d*H/W;
 ctx.drawImage(im,sx+(sw-d/zoom)/2,sy+(sh-v/zoom)/2,d/zoom,v/zoom,0,0,W,H);
}
function field(zoom=1){
 const biome=state.mode==='leave'?state.originBiome:state.biome, im=assets[biome],n=nav[biome],p=locationByBiome[biome];
 crop(im,0,0,im.width,im.height,zoom);
 const [x,y]=projected(n,p),v=im.width*H/W,k=zoom*W/im.width;
 const px=W/2+(x-im.width/2)*k, py=H/2+(y-im.height/2)*k;
 const row=[4,3,2,1,0,7,6,5][p.dir]??4,count=[6,6,6,8,8,8,6,6][row];
 const col=p.moving?Math.floor((p.dist/.70%1)*count):0, src=assets[p.moving?'mapWalk':'mapStand'],scale=.629*k;
 shadow(px+4,py+1,11*k,4*k,.31);
 ctx.drawImage(src,col*96,row*144,96,144,px-48*scale,py-132*scale,96*scale,144*scale);
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101a252e');g.addColorStop(.48,'#0d192000');g.addColorStop(1,'#0d192058');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
const rows=[[0,507],[513,507],[1025,511]];
function background(){
 if(grassView){drawGrassPlate(ctx,(activeArena??extraArenas.grass).plates,grassView,W,H);return;}
 const [y,h]=rows[biomes[state.biome].index];crop(assets.bg,0,y,1024,h);
}
function shadow(x,y,w,h,a=.35){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);const g=ctx.createRadialGradient(0,0,.06,0,0,1);g.addColorStop(0,'rgba(21,24,24,'+a+')');g.addColorStop(1,'rgba(21,24,24,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
const sole={white:288,cast:289,enemy:664};
function actor(asset,x,y,h,frame=0,count=1,alpha=1){
 const im=assets[asset],iw=im.width/count,ih=im.height,w=h*iw/ih;
 ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(im,iw*frame,0,iw,ih,x-w/2,y-h*((Array.isArray(sole[asset])?sole[asset][frame]:sole[asset]||ih)/ih),w,h);ctx.restore();
}
function aura(x,y,w,a){
 if(a<=0)return;
 ctx.save();ctx.globalCompositeOperation='screen';
 const g=ctx.createRadialGradient(x,y,1,x,y,w);g.addColorStop(0,'rgba(252,225,168,'+a+')');g.addColorStop(.22,'rgba(238,191,255,'+(a*.65)+')');g.addColorStop(1,'rgba(177,127,238,0)');ctx.fillStyle=g;ctx.fillRect(x-w,y-w,w*2,w*2);ctx.restore();
}
function spell(p,t,sx=944,sy=455,ex=639,ey=280){
 const charge=ease((p-.15)/.26)*(1-ease((p-.55)/.12)),fly=ease((p-.52)/.19),burst=ease((p-.52)/.19)*(1-ease((p-.73)/.23));
 const ox=sx+(ex-sx)*fly,oy=sy+(ey-sy)*fly;
 aura(ox,oy,65+58*burst,.35*charge+.61*burst);
 ctx.save();ctx.globalCompositeOperation='screen';
 for(let i=0;i<24;i++){
  const z=i*2.3999,ang=z+t*.0031,r=(14+(i%5)*9)+82*burst;
  const x=ox+Math.cos(ang)*r,y=oy+Math.sin(ang)*r*.64;
  ctx.fillStyle='rgba('+(i%2?'206,167,252,':'255,230,174,')+(Math.max(charge,burst)*(.65-(i%4)*.08))+')';
  ctx.beginPath();ctx.ellipse(x,y,2+(i%4)*.75,1+(i%3)*.6,ang,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}
function drawHizuki(x,y,p,m,victoryTime,alpha=1,k=346/310){
 const victory=victoryTime!==null,guard=m==='guard';
 const {width:w,height:h,columns}=victory?victoryTile:guard?guardTile:slashTile;
 const index=victory?victoryFrameAt(victoryTime,reduce.matches):guard?guardFrameAt(p):slashFrameAt(p);
 ctx.save();ctx.globalAlpha=alpha;
 ctx.drawImage(victory?assets.victory:guard?assets.guard:assets.swing,(index%columns)*w,Math.floor(index/columns)*h,w,h,
               x-w*k/2,y-312*k,w*k,h*k);ctx.restore();
}
function clipActor(mode,clip,frame,x,y,k,opacity){
 const {w,h,c,sole}=clip;
 ctx.save();ctx.globalAlpha=opacity;
 ctx.drawImage(assets[mode],frame%c*w,Math.floor(frame/c)*h,w,h,x-w*k/2,y-sole*k,w*k,h*k);
 ctx.restore();
}
function palmXY(clip,frame,x,y,k){
 const [px,py]=clip.palms[frame];
 return [x+(px-clip.w/2)*k,y+(py-clip.sole)*k];
}
const motionFade=ms=>Math.min(ease(ms/145),ease((2000-ms)/160));
const hitProgress=slashHitAt/slashLength;
function battle(p,t){
 const m=state.mode,faceCamera=faceCameras[state.biome];
 const face=commandPortraitActor(faceCamera,state.biome,m,state.picker);
 if(face){faceCamera.paint(ctx,face,t,reduce.matches,W,H,activeBreath);return;}
 faceCamera?.reset();
 if(bossWide&&activeBreath!==null){drawBreathTile(ctx,commandBreath.wide,activeBreath,0,0,W,H);return;}
 if(bossWide){paintBossWide(ctx,bossWide,state,t,p,W,H,reduce.matches);return;}
 background();
 const strength=reduce.matches||grassView?0: ['spell','heroCast','paper','whiteGuard'].includes(m)?ease(p/.19)*(1-ease((p-.78)/.22)):.72*(m==='attack')*Math.sin(p*Math.PI);
 const zx=['spell','paper','whiteGuard'].includes(m)?880:570,zy=m==='spell'?445:410,zoom=1+.123*strength;
 ctx.save();
 if(zoom>1){
  ctx.translate(zx,zy);ctx.scale(zoom,zoom);ctx.translate(-zx,-zy);
  background();
 }
 const authoredStep=m==='attack'?ease((p-.24)/.20)*(1-ease((p-.74)/.24)):0;
 const elapsed=t-state.phaseAt, whiteHit=whiteIsTarget(state), victoryTime=state.victoryAt===null?null:t-state.victoryAt;
 const enemyPhase=m==='enemy'?(whiteHit?clamp(elapsed/740):p):m==='guard'?clamp((p-.36)/.47):m==='whiteGuard'?clamp((elapsed-760)/750):0;
 const shake=Math.sin(enemyPhase*36)*12*(1-enemyPhase);
 const reaction=actions[m]?elapsed-actions[m].impact:-1000;
 const enemyHit=actions[m]?ease((reaction+8)/54)*(1-ease((reaction-46)/238)):m==='attack'?ease((p-hitProgress)/.036)*(1-ease((p-hitProgress-.032)/.09)):m==='spell'?ease((p-.68)/.11)*(1-ease((p-.79)/.18)):0;
 const v=grassView?.pose, scale=5/3;
 const hK=v?v.hero.h*scale/286:346/310,wSize=v?v.white.h*scale*310/277:328;
 const enemySize=v?v.enemy.h*scale*assets.enemy.height/660:301;
 const gx=(v?v.enemy.x*scale:640)+shake+8*enemyHit,gy=(v?v.enemy.y*scale:432)+24*Math.sin(enemyPhase*Math.PI),ga=victoryTime!==null?1-ease(victoryTime/500)*.75:1;
 shadow(gx+18,gy-3,123*enemySize/301,17,.42*ga);
 actor('enemy',gx,gy,enemySize-12*enemyHit,0,1,ga);
 const rankTime=state.rankUpAt===null?null:t-state.rankUpAt;
 const heroRank=rankTime!==null&&state.rankActor==='hizuki';
 const whiteRank=rankTime!==null&&state.rankActor==='white';
 const hop=heroRank&&!reduce.matches?rankHopAt(rankTime):0;
 const hurt=m==='enemy'?Math.sin(p*Math.PI)**2*8:0;
 const hx=(v?v.hero.x*scale:421)-(state.enemyTarget==='hizuki'?hurt:0),hy=v?v.hero.y*scale:596;
 shadow(hx+10+13*authoredStep,hy-4-4*authoredStep,(87+12*hop)*hK/(346/310),15+2*hop,.39-.15*hop);
 if(heroRank){
  const a=reduce.matches?1:ease(rankTime/220);
  clipActor('rankUp',rankUpTile,rankUpFrameAt(rankTime,reduce.matches),hx,hy,hK,a);
  if(a<1)drawHizuki(hx,hy,0,'win',victoryTime,1-a,hK);
  if(!reduce.matches&&rankTime>90&&rankTime<1760){
   const glow=ease((rankTime-90)/280)*(1-ease((rankTime-1320)/440));
   for(let i=0;i<8;i++){
    const ang=i*2.39996,x=hx+Math.cos(ang)*(53+i%3*14),y=hy-187+Math.sin(ang)*58-rankTime*.025;
    aura(x,y,3+i%3,glow*.55);
   }
  }
 }else if(m==='heroCast'){
  const a=motionFade(elapsed);
  if(a<1)drawHizuki(hx,hy,0,'ready',null,1-a,hK);
  clipActor(m,hz,frameAt(hz,elapsed),hx,hy,hK,a);
 }else drawHizuki(hx,hy,['attack','guard'].includes(m)?p:0,m,victoryTime,1,hK);
 const wx=v?v.white.x*scale:964,wy=v?v.white.y*scale:646;
 shadow(wx+12,wy-4,91*wSize/328,15,.44);
 if(m==='whiteGuard'&&!reduce.matches&&elapsed>=790&&elapsed<whiteGuardHitAt){
  const f=clamp((elapsed-790)/(whiteGuardHitAt-790));
  const {w,palm,sole}=whiteGuardTile,k=wSize/310;
  const ex=wx+(palm[0]-w/2)*k,ey=wy+(palm[1]-sole)*k;
  for(let j=4;j>=0;j--){
   const z=clamp(f-j*.044),x=gx+27+(ex-gx-27)*z,y=gy-105+(ey-gy+105)*z-22*Math.sin(z*Math.PI);
   aura(x,y,25-j*3,ease(f*4)*(.64-j*.099));
  }
 }
 if(whiteRank){
  const a=reduce.matches?1:ease(rankTime/175),i=whiteRankFrameAt(rankTime,reduce.matches),k=.9074*wSize/328;
  if(a<1)actor('white',wx,wy,wSize,0,1,1-a);
  clipActor('whiteRank',whiteRankTile,i,wx,wy,k,a);
  if(!reduce.matches)drawWhiteRankPapers(ctx,rankTime,i,wx,wy,k);
 }else if(m==='spell'){
  if(p<.07){actor('white',wx,wy,wSize);actor('cast',wx,wy,wSize,0,19,p/.07);}
  else if(p>.91){actor('cast',wx,wy,wSize,18,19,1-(p-.91)/.09);actor('white',wx,wy,wSize);}
  else actor('cast',wx,wy,wSize,Math.min(18,Math.round((p-.07)*18/.84)),19);
  if(v)spell(p,t,wx-12,wy-wSize*.54,gx,gy-enemySize*.50);else spell(p,t);
 }else if(m==='paper'){
  const a=motionFade(elapsed);
  if(a<1)actor('white',wx,wy,wSize,0,1,1-a);
  clipActor(m,white,frameAt(white,elapsed),wx,wy,wSize/310,a);
 }else if(m==='whiteGuard'){
  const a=Math.min(ease(elapsed/120),ease((whiteGuardLength-elapsed)/140));
  if(a<1)actor('white',wx,wy,wSize,0,1,1-a);
  clipActor(m,whiteGuardTile,whiteGuardFrameAt(elapsed,reduce.matches),wx,wy,wSize/310,a);
 }else if(whiteHit&&elapsed>=whiteHitStart){
  const {w,h,cols}=whiteHitTile,i=whiteHitFrameAt(elapsed),k=wSize/h;
  ctx.drawImage(assets.whiteHit,i%cols*w,Math.floor(i/cols)*h,w,h,wx-w*k/2,wy-288*k,w*k,h*k);
 }else actor('white',wx,wy,wSize);
 if(m==='useItem'){
  const isH=state.queueIndex===0,bx=isH?hx:wx,by=(isH?hy:wy)-(isH?100*hK:100*wSize/328);
  const glow=ease((elapsed-240)/200)*(1-ease((elapsed-440)/300));
  if(glow>0){
   const g=ctx.createRadialGradient(bx,by,0,bx,by,62);
   g.addColorStop(0,'rgba(218,255,207,'+(.55*glow)+')');g.addColorStop(1,'rgba(151,234,149,0)');
   ctx.fillStyle=g;ctx.fillRect(bx-62,by-62,124,124);
  }
 }
 if(m==='heroCast'||m==='paper'){
  const hero=m==='heroCast',clip=hero?hz:white,release=hero?castAt:releaseAt;
  const palm=palmXY(clip,frameAt(clip,Math.min(elapsed,release)),hero?hx:wx,hero?hy:wy,hero?hK:wSize/310);
  drawMotionEffect(ctx,m,elapsed,palm,v?[gx,gy-enemySize*.37]:[640,323],reduce.matches);
 }
 if(m==='attack'&&enemyHit>0)aura(gx-71,gy-128,36,.26*enemyHit);
 if(m==='enemy'||m==='guard'){
  const ep=enemyPhase,w=ep<.7?Math.sin(ep*Math.PI/.7):0;
  if(w>0){ctx.strokeStyle='rgba(244,204,151,'+(1-ep)*.38+')';ctx.lineWidth=7*w;ctx.beginPath();ctx.ellipse(v?gx:640,gy,30+245*ep,10+75*ep,0,0,Math.PI*2);ctx.stroke();}
  if(m==='guard'){const pulse=ease((p-.545)/.018)*(1-ease((p-.563)/.055));aura(hx+45,hy-169,57,.50*pulse);}
 }
 ctx.restore();
 const dim=ctx.createLinearGradient(0,0,0,H);dim.addColorStop(0,'#0c141c2c');dim.addColorStop(.22,'#10202400');dim.addColorStop(.79,'#15252b00');dim.addColorStop(1,'#11191d25');ctx.fillStyle=dim;ctx.fillRect(0,0,W,H);
}
function frame(real){
 const dt=lastT===undefined?0:(real-lastT)/1000;lastT=real;
 if(state.mode==='field'&&!bossReview){
  let [dx,dy]=padVector;
  if(keys.size){let x=0,y=0;for(const code of keys){x+=dirs[code][0];y+=dirs[code][1];}[dx,dy]=snap8(x,y);}
  const where=locationByBiome[state.biome];
  walked+=move(nav[state.biome],where,dx,dy,dt);
  if(walked>1.23){where.moving=false;send({type:'encounter',atPosition:true});}
 }
 const t=clock(real,clockMode());
 if(!cinematic?.active){
  const was=state.mode;
  state=dispatch(state,{type:'tick'},t);
  if(cinematic&&['enemy','guard','whiteGuard'].includes(state.mode)&&was!==state.mode&&bossCutTurn!==state.turn){
   bossCutTurn=state.turn;
   cinematic.play('enemy');
  }
 }
 sync();
 if(cinematic?.active){requestAnimationFrame(frame);return;}
 const m=state.mode,p=phase(state,t),faceCamera=faceCameras[state.biome],face=commandPortraitActor(faceCamera,state.biome,m,state.picker);
 if(face)game.dataset.shot=face;else if(bossWide)game.dataset.shot='wide3d';else delete game.dataset.shot;
 const idleShot=face||(bossWide?'wide':'');
 activeBreath=sampleCommandBreath(commandBreath,idleShot,m,t,reduce.matches);
 if(activeBreath===null){delete game.dataset.idleFrame;delete game.dataset.idleShot;}
 else{game.dataset.idleFrame=String(activeBreath);game.dataset.idleShot=idleShot;}

 if(!face)faceCamera?.reset();
 const venue=m==='field'&&bossReview?extraArenas.grass:activeArena;
 grassView=venue&&(bossReview||m!=='field')?venue.frame(m,dt,reduce.matches||Boolean(face),state.picker):null;
 if(grassView){game.dataset.cameraFrame=String(grassView.i);game.dataset.cameraPath=grassView.key;}
 else{delete game.dataset.cameraFrame;delete game.dataset.cameraPath;}
 if(!bossReview&&(m==='field'||m==='approach'||(m==='enter'&&p<.50)||(m==='leave'&&p>.50))){
  const z=m==='enter'&&!reduce.matches?1+.28*ease(p/.5):1;field(z);
 }else battle(p,t);
 const a=(m==='enter'||m==='leave')?Math.sin(Math.PI*ease(p)):0;
 if(a>0){ctx.fillStyle='rgba(17,25,30,'+Math.min(1,a*1.25)+')';ctx.fillRect(0,0,W,H);}
 requestAnimationFrame(frame);
}
sync();requestAnimationFrame(frame);
