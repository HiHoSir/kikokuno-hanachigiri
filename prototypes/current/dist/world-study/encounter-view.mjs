import {paintSky} from './battle-sky.mjs';
import {createBattleSound} from './battle-sound.mjs';
import {cameraFor,SUBJECTS} from './encounter-plan.mjs?v=sky1';
import {rasterRear,makeRearLayer,footShadow} from '../encounter-study/rear.mjs?v=sky1';
import {smooth,entrance,strike,STRIKE_HIT,STRIKE_END} from './battle-beats.mjs';
import {keyBattle,colors,drifting,footBurst,flowerStrike,lensEdges} from './battle-look.mjs?v=sky1';
import {battleLight,applyBattleDetail} from './battle-detail.mjs';
const W=660,H=420;
const make=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
function load(path){
 const image=new Image();image.src=new URL(path,import.meta.url);
 return image.decode().then(()=>image);
}
function lineText(node,line){if(node.textContent!==line)node.textContent=line;}
export function createEncounter(stage,background,buildings,parts,onReady,onError,reduce,onObstructed=onError){
 const sound=createBattleSound();
 const assets=Promise.all([
  load('../encounter-study/assets/hizuki-shoulder.png'),load('../encounter-study/assets/river-guardian.png'),
  load('./battle-assets/hizuki-cast.png'),fetch(new URL('./battle-assets/cast.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Cast anchors unavailable');return r.json();})
 ]).catch(()=>null);
 const $=s=>stage.querySelector(s),canvas=$('#combat-view'),ctx=canvas.getContext('2d',{alpha:false}),card=$('#world-contact'),hud=$('#battle-hud');
 const action=$('#battle-strike'),label=$('#battle-line'),region=$('#battle-region');
 const snapshot=make(),rear=make(),snap=snapshot.getContext('2d',{alpha:false}),back=rear.getContext('2d',{alpha:false});
 let event=null,began=0,state=null,anchor=[W/2,H*.56],hitAt=null,lastDraw=-Infinity,ready=false,needsDraw=true;
 action.addEventListener('click',()=>{
  if(!event||!state||!ready||hitAt!==null)return;
  action.disabled=true;hitAt=performance.now();needsDraw=true;sound.play(STRIKE_HIT/1000);
  stage.dataset.action='casting';lineText(label,'緋月が掌に光を集める。');
 });
 function actionFinish(){
  hitAt=null;action.disabled=false;action.textContent='もう一度試す';needsDraw=true;
  stage.dataset.action='settled';lineText(label,'守り手が踏みとどまった。');
 }
 function paintBattle(frame,elapsed,t){
  const {hero,foe,cast,hands,out,col}=state,moving=!reduce.matches,live=t*.001;
  const a=hitAt===null?null:strike(t-hitAt,!moving);
  const [fx,fy]=state.impact;
  const arrive=frame.appear;
  // A tiny beat of lens movement, followed by stillness. Positions
  // and sizes of the actual actors on the map are never changed.
  const settle=moving?Math.max(0,1-(elapsed-280)/400):0;
  const shove=moving&&a?Math.min(1,a.charge*.8+Math.max(0,a.spring)*.8):0;
  const scale=1+settle*.021+shove*.032; const sx=a?1.9*a.spring:0;
  ctx.save();
  ctx.translate(fx,fy);ctx.scale(scale,scale);ctx.translate(-fx+sx,-fy);
  ctx.drawImage(rear,0,0);
  if(frame.land>=0&&moving)footBurst(ctx,out,event.foe,frame.land,col);
  // Rubble rises into the sentinel's silhouette. Its footing stays planted.
  const bend=(moving?1+(Math.sin(live*2.5)*.011*(ready?1:0))-(1-arrive)*.10+(a?.spring??0)*.045:1);
  ctx.save();ctx.globalAlpha=arrive;ctx.translate(foe.foot[0],foe.foot[1]);ctx.scale(1/bend,bend);
  ctx.drawImage(foe.s,foe.left-foe.foot[0],foe.top-foe.foot[1]);ctx.restore();
  const p=a&&moving?cast[a.pose]:hero;
  ctx.drawImage(p.s,p.left,p.top);
  if(a){
   if(a.impact>=0&&stage.dataset.action==='casting'){stage.dataset.action='impact';lineText(label,'火花が散り、守り手がよろめく。');}
   const hand=hands[a.pose],from=moving?[p.left+hand[0]*p.s.width,p.top+hand[1]*p.s.height]:[hero.foot[0]+14,hero.top+hero.height*.45];
   flowerStrike(ctx,fx,fy,from,[fx,fy],a,!moving);
  }
  ctx.restore();
  if(moving)drifting(ctx,live,col);
  lensEdges(ctx);
 }
 return {
  async start(e,t,focus){
   anchor=focus;event=e;began=t;state=null;hitAt=null;lastDraw=-Infinity;ready=false;needsDraw=true;
   stage.dataset.encounter='zoom';delete stage.dataset.action;canvas.hidden=false;hud.hidden=true;
   action.disabled=false;action.textContent='一撃を試す';
   region.textContent=e.zone.name;lineText(label,'岩の守り手が行く手をふさぐ。');
   for(const p of parts)snap.drawImage(p,0,0);
   ctx.drawImage(snapshot,0,0);
   try{
    const pair=await assets;if(event!==e)return;
    if(!pair)throw Error('Could not load encounter art');
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    if(event!==e)return;
    const stamp=performance.now(),cam=cameraFor(e);
    const local=e.id==='gateArrival'&&!new URLSearchParams(location.search).has('plain');
    const sun=local?battleLight(cam,e):null;
    const out=rasterRear(background,e,back,{camera:cam,scene:e.zone,buildings,materials:local,coastGeometry:local,lifeTrees:cam.openSky,sun}),col=colors(e.id);
    const opening=cam.openSky?paintSky(out,e.zone):null;
    const detail=local?applyBattleDetail(out,e,sun):null;
    keyBattle(out,e.foe,e.hero,col);back.putImageData(out.img,0,0);
    if(location.search.includes('qa'))canvas.dataset.paint=JSON.stringify({ms:Math.round(performance.now()-stamp),detail,opening});
    footShadow(back,out,e.hero,SUBJECTS.hero.shadow);footShadow(back,out,e.foe,SUBJECTS.foe.shadow);
    const hero=makeRearLayer(back,out,pair[0],e.hero,SUBJECTS.hero.height),foe=makeRearLayer(back,out,pair[1],e.foe,SUBJECTS.foe.height),meta=pair[3];
    // Use the final sprite masks as a second guard against geometry missed by sparse rays.
    if(e.random&&(hero.visible<hero.solid*.82||foe.visible<foe.solid*.74||!hero.solid||!foe.solid)){onObstructed();return;}
    const [w,h]=meta.size;
    const cast=meta.hands.map((_,i)=>makeRearLayer(back,out,pair[2],e.hero,SUBJECTS.hero.height,[i*w,0,w,h]));
    const impact=out.cam.project(e.foe.x,e.foe.foot+.130,e.foe.z).slice(0,2);
    state={hero,foe,cast,hands:meta.hands,out:{cam,depth:out.depth},impact,col};
    if(location.search.includes('qa'))canvas.dataset.silhouettes=JSON.stringify([hero,foe].map(v=>({ratio:v.solid?v.visible/v.solid:0,feet:v.foot,height:v.height})));
   }catch(err){if(event===e){console.error(err);onError();}}
  },
  paint(t){
   if(!event)return;
   if(hitAt!==null&&t-hitAt>=STRIKE_END)actionFinish();
   if(ready&&!needsDraw&&hitAt===null&&(reduce.matches||t-lastDraw<48))return;
   lastDraw=t;needsDraw=false;
   const elapsed=t-began,f=entrance(elapsed,reduce.matches);
   if(elapsed<f.cut||!state){
    const u=f.zoom,k=1+u*.56;
    ctx.save();ctx.translate(anchor[0]*(1-u)+W*.375*u,anchor[1]*(1-u)+H*.67*u);ctx.scale(k,k);ctx.translate(-anchor[0],-anchor[1]);
    ctx.drawImage(snapshot,0,0);ctx.restore();
   }else{
    paintBattle(f,elapsed,t);
    if(f.ready&&!ready){
     ready=true;stage.dataset.encounter='battle';hud.hidden=false;stage.dataset.action='ready';
     onReady(event);
    }
   }
   card.style.opacity=!ready&&!reduce.matches?String(smooth((elapsed-74)/140)*(1-smooth((elapsed-340)/270))):'0';
  },
  stop(){sound.cancel();event=null;state=null;hitAt=null;ready=false;delete stage.dataset.encounter;delete stage.dataset.action;canvas.hidden=true;hud.hidden=true;card.style.opacity='0';}
 };
}
