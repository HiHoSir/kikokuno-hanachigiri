import {roomResidentLine} from '../../npc-narrative.mjs?v=firstAwakening1';
import {bindPortraitSwipe} from '../../portrait-swipe.mjs?v=tapAction1';
import {createDialogue,advanceDialogue,dialogueHint,placeDialogue,bindDialogueTap} from '../../dialogue-ui.mjs?v=thumbUI1';
import {renderPixelRatio} from '../../ink-style.mjs?v=inkScale1';
import {roomLootTarget,LOOT} from '../../exploration-loot.mjs?v=firstAwakening1';
import * as T from '../../assets/three.mjs';
import {loadHizuki3D} from '../../hizuki-3d.mjs?v=firstAwakening1';
import {LAKE_ROOM_PLOTS,stepLake,crossedLakeRoom} from '../../lakeside.mjs?v=fieldAudit1';
import {buildLakeside} from '../../lakeside-scene.mjs?v=firstAwakening1';
import {readStick,movementIntent,NEUTRAL_STICK} from '../../stick-input.mjs?v=valley37';
import {makePlans,toWorld,toPlan,relativeArea,roomExitKey} from './plans.mjs?v=fieldAudit1';
import {addStaff,buildInterior,contactShadow,lightRoom} from './scene.mjs?v=firstAwakening1';
import {loadInteriorPineTexture} from '../../interior-garden.mjs?v=fieldAudit1';
import {interiorWalkingPose,interiorWalkingInput,interiorWalkingYaw,useSharedInteriorView} from '../../interior-view.mjs?v=villageLife1';
import {portraitCenterShift,applyWalkingLens} from '../../walking-camera.mjs?v=villageLife1';
import {roomSession,roomArrival,roomArrivalHeading,roomService} from './live-room.mjs?v=firstAwakening1';
import {mountRoomResidents,roomTarget,blocksResident} from './residents.mjs?v=firstAwakening1';
import {mountInteriorParty} from './party.mjs?v=firstAwakening1';
import {installFurigana,setRubyText} from '../../furigana.mjs?v=firstAwakening1';
const $=s=>document.querySelector(s),view=$('#view'),canvas=$('#screen'),caption=$('#caption'),speech=$('#speech'),pad=$('#pad');
const params=new URLSearchParams(location.search),qa=params.has('qa'),reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const live=params.get('live')==='lake'?roomSession(location.search,window.frameElement?.lakeRoomBridge):null;
if(live)document.documentElement.dataset.live=live.room;
// Hosted rooms share the parent document registry and settings; the standalone
// comparison uses exactly the same decorator and stored preference.
if(!live)installFurigana(document);
// Hosted rooms all use the approved common exploration rig.
const sharedView=useSharedInteriorView(Boolean(live),params);
const seed=new URL('../home-study/plans.json?v=interiorStructure1',import.meta.url);
async function boot(){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 let drawDpr=renderPixelRatio(devicePixelRatio??1,params.get('graphics'));r.setPixelRatio(drawDpr);r.outputColorSpace=T.SRGBColorSpace;
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.06;
 const data=await fetch(seed).then(r=>{if(!r.ok)throw Error('間取りを読み込めませんでした');return r.json();});
 const plans=makePlans(data.fish,data),rooms=new Map(),outside=live?null:new T.Scene();
 const exactRoomTitles=new Set(live?Object.values(LOOT).filter(l=>l.zone===live.bridge.zone&&l.room===live.bridge.instanceId).map(l=>l.title):[]);
 if(outside)outside.background=new T.Color(0x55664c);
 const stage=outside?buildLakeside(outside,true,true,true):null;
 const player=await loadHizuki3D(false,false),shadow=contactShadow();shadow.scale.set(.86,.65,1);
 const cam=sharedView?new T.PerspectiveCamera(52,1,.05,85):new T.OrthographicCamera(-1,1,1,-1,.05,85),ray=new T.Raycaster();
 const mouse=new T.Vector2(),ground=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
 const yaw=sharedView?-interiorWalkingYaw:.245,horizon=18,rise=16,elevation=sharedView?Math.atan2(2.46,9.5):Math.atan2(rise,horizon),sin=Math.sin(yaw),cos=Math.cos(yaw);
 let current='outside',wide=false,p={x:-1.65,z:-28.1},heading=Math.PI,phase=0;
 let portraitSwipe=null;
 let pressed=new Set(),stick=NEUTRAL_STICK,pid=null,last=performance.now(),route=[],talk=null,talkSubject=null,speechClosedAt=-Infinity,usesTap=false;
 let focus=new T.Vector3(),snap=true,state=outside,ready=false,captionId='',presented=false,exitPending=false;
 const compareTitle={'sawane-home':'土間・居間・寝室',gear:'鉄灯の兵具屋',inn:'客間と庭を廊下でつなぐ宿',tea:'注文台と小上がりのある一間',home:'土間・板の間・縁側','cedar-home':'土間とかまど、板の間の囲炉裏','plaster-home':'畳の居間と窓辺の機場'};
 const helpers={
  inn:'受付に近づくと話せます。右の廊下から三つの客間へ。',
  tea:'注文台と茶席。店員は茶店試作と同じです。',
  home:'漁具を置く土間から、上がり框を越えて板の間や縁側へ。',
  outside:'戸口まで歩くと入れます。上のボタンでも各室内を比較できます。'
 };
 const go=id=>{
  if(live&&id!==live.room)return;
  if(id===current&&ready)return;
  if(id!=='outside'&&!rooms.has(id))return;
  const prevId=current;
  if(id==='outside'){
   const door=LAKE_ROOM_PLOTS.find(x=>x.id===prevId)?.door;
   p=door?{x:door.x,z:door.z+.075}:{x:-1.65,z:-28.1};
   state=outside;heading=0;
  }else{
   const [x,z]=roomArrival(plans[id],live);p={x,z};state=rooms.get(id).scene;
   heading=roomArrivalHeading(plans[id],live,x,z);
  }
  current=id;exitPending=false;rooms.get(id)?.staff.reset();rooms.get(id)?.party.reset(p,heading);phase=0;route=[];pressed.clear();resetPad();snap=true;closeSpeech();captionId='';
  state.add(player.root,shadow);view.dataset.place=current;
  for(const e of document.querySelectorAll('nav [data-place]'))e.setAttribute('aria-pressed',String(e.dataset.place===id));
  $('#exit').hidden=!!live||id==='outside';
 };
 function resize(){const ratio=renderPixelRatio(devicePixelRatio??1,params.get('graphics'));if(ratio!==drawDpr){drawDpr=ratio;r.setPixelRatio(ratio);}canvas.dataset.drawDpr=String(drawDpr);const b=view.getBoundingClientRect();r.setSize(Math.round(b.width),Math.round(b.height),false);}
 new ResizeObserver(resize).observe(view);resize();
 function resetPad(){portraitSwipe?.reset();pid=null;stick=NEUTRAL_STICK;pad.querySelector('i').style.transform='';}
 const onPad=e=>{
  const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,rad=b.width*.32;
  stick=readStick(x,z,rad,stick.fast);pad.querySelector('i').style.transform=`translate(${stick.x*rad}px,${stick.z*rad}px)`;
 };
 pad.onpointerdown=e=>{if(pid!==null||talk||morning||menuPaused||serviceDialog.open)return;e.preventDefault();portraitSwipe?.reset();pid=e.pointerId;pad.setPointerCapture(pid);route=[];onPad(e);};
 pad.onpointermove=e=>{if(e.pointerId===pid)onPad(e);};for(const type of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(type,e=>{if(e.pointerId===pid)resetPad();});
 const clearInput=()=>{pressed.clear();resetPad();route=[];};window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput();});
 function closeSpeech(){if(talk)speechClosedAt=performance.now();talk=null;talkSubject=null;speech.hidden=true;delete view.dataset.dialogue;clearInput();}
 function paintSpeech(){speech.scrollTop=0;const [who,line]=talk.pages[talk.i];setRubyText($('#speech-speaker'),who);setRubyText($('#speech-line'),line);setRubyText($('#speech-hint'),'タップで　'+dialogueHint(talk));speech.hidden=false;view.dataset.dialogue='';}
 function openPages(pages,subject=null,onEnd=null){clearInput();talkSubject=subject;talk=createDialogue(pages,onEnd);paintSpeech();}
 function openSpeech(who,line,subject=null){openPages([[who,line]],subject);}
 function nextSpeech(){if(!talk)return;if(advanceDialogue(talk))paintSpeech();else{const done=talk.onEnd;closeSpeech();done?.();}}
 const serviceDialog=$('#room-service'),roomMenuButton=$('#room-menu');let morning=false,menuPaused=false;
 roomMenuButton.hidden=!live;roomMenuButton.onclick=()=>live?.bridge.requestMenu?.();
 const portraitMode=window.matchMedia('(orientation: portrait)');
 portraitSwipe=bindPortraitSwipe(canvas,{portrait:()=>portraitMode.matches,canStart:()=>ready&&!talk&&!morning&&!menuPaused&&!serviceDialog.open&&!exitPending&&pid===null,canTap:()=>ready&&!morning&&!menuPaused&&!serviceDialog.open&&!exitPending&&pid===null,onTap:e=>{if(live||talk||target())roomAction();else tapToWalk(e);},onInput:state=>{stick=state;if(state.strength>0)route=[];if(qa)view.dataset.swipeStrength=String(state.strength);}});
 bindDialogueTap(speech,()=>{if(talk&&!menuPaused&&!morning&&!serviceDialog.open)nextSpeech();});
 window.matchMedia('(orientation: portrait)').addEventListener('change',clearInput);
 window.addEventListener('keydown',e=>{
  if(serviceDialog.open||morning||menuPaused)return;
  if(talk){if(e.key==='Escape'&&!e.repeat){e.preventDefault();nextSpeech();return;}if(['Space','KeyE','Enter'].includes(e.code)&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();roomAction();}return;}
  if(live&&e.code==='KeyM'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();live.bridge.requestMenu?.();return;}
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','shift'].includes(e.key.toLowerCase())){e.preventDefault();pressed.add(e.key.toLowerCase());route=[];}
  if((e.code==='Space'||(live&&e.code==='KeyE'))&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)roomAction();}
 });
 window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));
 for(const e of document.querySelectorAll('nav [data-place]'))e.onclick=()=>go(e.dataset.place);
 $('#exit').onclick=()=>go('outside');
 const wideButton=$('#wide');
 function syncCameraMode(){
  view.dataset.camera=wide?'overview':'follow';
  wideButton.setAttribute('aria-pressed',String(wide));
  setRubyText(wideButton,wide?'全景':'追従');
 }
 syncCameraMode();
 wideButton.onclick=()=>{wide=!wide;snap=true;syncCameraMode();};
 function target(){
  if(current==='outside')return null;
  const existing=roomTarget(plans[current],p,rooms.get(current).residents.cast,heading,exactRoomTitles);
  if(existing?.resident||atService(existing))return existing;
  return (live?roomLootTarget(plans[current],p,heading,live.bridge.zone,live.bridge.instanceId):null)??existing;
 }
 const snapshot=()=>({x:p.x,z:p.z,heading});
 live?.bridge.connectMenu?.(()=>{
  if(!ready||!presented||exitPending||talk||serviceDialog.open||morning||menuPaused)return null;
  menuPaused=true;pressed.clear();resetPad();route=[];
  return {snapshot:snapshot(),release:()=>{menuPaused=false;}};
 });
 async function showMorning(rest,closeService){
  morning=true;pressed.clear();resetPad();route=[];
  try{
   return await rest(()=>{
    const bed=plans.inn.targets.find(([label])=>label==='桐の間');
    if(bed&&plans.inn.clear(bed[1],bed[2]))p={x:bed[1],z:bed[2]};
    phase=0;snap=true;heading=Math.PI;rooms.get(current)?.party.reset(p,heading);
    closeService();
    openSpeech(live?.bridge.serviceIdentity?.name??'宿の仲居','おはようございます。よくお休みになれましたか？');
   });
  }finally{morning=false;}
 }
 const service=live&&(live.room==='tea'||live.room==='inn'||live.room==='gear')?roomService(serviceDialog,live,()=>{pressed.clear();route=[];resetPad();closeSpeech();},snapshot,showMorning):null;
 const atService=t=>t?.title===(current==='inn'?'受付':current==='tea'?'注文台':current==='gear'?'兵具の受付':null);
 function roomAction(){if(menuPaused||morning||serviceDialog.open||exitPending)return;if(talk){nextSpeech();return;}if(performance.now()-speechClosedAt<180)return;const t=target();if(!t)return;
  if(atService(t)){rooms.get(current).staff.greet(p,performance.now()/1000);if(service){service();return;}}
  if(t.resident?.id==='fuujin-hermit'&&live?.bridge.hermitPages){
   const pages=live.bridge.hermitPages();if(pages)openPages(pages,t,()=>live.bridge.hermitComplete?.());return;
  }
  if(t.lootId&&live?.bridge.inspectLoot){openSpeech('緋月',live.bridge.inspectLoot(t.lootId));return;}
  const notes={受付:'お泊まりは一泊12両です。この試遊ではお代はいただきません。',注文台:'お茶と団子はいかがですか。試遊では品物の売買は行いません。',兵具の受付:'旅の装備は揃えておくといいぞ。',胴の見本:'藍緒で綴じた胴が並んでいる。',刀の見本:'鞘に納めた太刀が並んでいる。',籠手の見本:'革を重ねた籠手が置かれている。'};
  openSpeech(t.resident?t.title:'緋月',t.resident?roomResidentLine(t.resident,live?.bridge.readNarrative?.()??{}):notes[t.title]??t.detail??(t.title+'。'+(current==='home'?'暮らしの道具が置かれている。':live?(current==='inn'?'静かに休めそうだ。':'暮らしの道具が置かれている。'):'試作の間取りを3Dで再現した一角。')),t);
 };
 function tapToWalk(e){
  if(live||current==='outside'||pid!==null||talk||morning||menuPaused||serviceDialog.open||exitPending)return;
  const b=canvas.getBoundingClientRect();mouse.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));
  ray.setFromCamera(mouse,cam);const plan=plans[current];let dest=null;
  for(const h of plan.pickLevels){
   ground.constant=-h*plan.scale;if(!ray.ray.intersectPlane(ground,hit))continue;
   const [x,z]=toPlan(plan,hit.x,hit.z);
   if(plan.clear(x,z)&&Math.abs(plan.level(x,z)-h)<1.2){dest=[x,z];break;}
  }
  if(dest){route=plan.path(p.x,p.z,...dest);usesTap=true;}
 }
 function leaveRoom(portal='primary'){
  if(exitPending)return;
  exitPending=true;pressed.clear();resetPad();route=[];
  if(live){live.bridge.leave(portal);}else go('outside');
 }
 function walkRoom(plan,dx,dz){
  const cast=rooms.get(current).residents.cast,from={...p};
  for(const [mx,mz] of [[dx,dz],[dx,0],[0,dz]]){
   const q={x:from.x,y:from.z};plan.move(q,mx,mz);
   if((q.x!==from.x||q.y!==from.z)&&!blocksResident(plan,cast,from,{x:q.x,z:q.y})){
    p.x=q.x;p.z=q.y;return true;
   }
  }
  return false;
 }
 function camera(X,Z,Y,dt){
  const ar=Math.max(.25,canvas.clientWidth/canvas.clientHeight),P=plans[current],inRoom=!!P;
  if(sharedView&&P){
   const pose=interiorWalkingPose({x:X,z:Z},()=>Y,ar),ease=snap?1:1-Math.exp(-dt*8);
   cam.position.lerp(new T.Vector3(...pose.eye),ease);focus.lerp(new T.Vector3(...pose.focus),ease);
   cam.aspect=ar;cam.fov=pose.fov;cam.updateProjectionMatrix();cam.lookAt(focus);
   applyWalkingLens(cam,portraitCenterShift(cam,pose,{x:X,z:Z},Y+.7,true));
   snap=false;view.dataset.roomCamera='shared-local';return;
  }
  view.dataset.roomCamera='legacy';
  const [a,b,w,d]=P?.bounds??[-11,-38,11,17],cx=inRoom?(a+w/2-P.origin[0])*P.scale:-4.25,cz=inRoom?(b+d/2-P.origin[1])*P.scale:-29.9;
  const reference=plans.inn,[,,rW,rD]=reference.bounds;
  const baseW=inRoom?(rW*cos+rD*sin)*reference.scale:10.9,baseH=inRoom?(rD*cos+rW*sin)*reference.scale*.68+1.68:12.2;
  const size=wide?Math.max(baseH*.59,(baseW*.58)/ar):Math.max(3.65,2.8/ar);
  const look=wide?[cx,.32,cz]:[X,Y+.42,Z-.4];
  if(snap)focus.set(...look);else focus.lerp(new T.Vector3(...look),1-Math.exp(-dt*8));snap=false;
  cam.left=-size*ar;cam.right=size*ar;cam.top=size;cam.bottom=-size;cam.updateProjectionMatrix();
  cam.position.set(focus.x+sin*horizon,focus.y+rise,focus.z+cos*horizon);cam.lookAt(focus);
 }
 function tick(now){
  const dt=Math.min(.045,Math.max(0,(now-last)/1000));last=now;
  const P=plans[current],input=talk||morning||menuPaused||serviceDialog.open?null:movementIntent(stick,pressed),from={...p};
  if(exitPending){requestAnimationFrame(tick);return;}
  if(input){
   route=[];const [dx,dz]=sharedView?interiorWalkingInput(input.x,input.z):[cos*input.x+sin*input.z,-sin*input.x+cos*input.z],distance=dt*input.speed*(live?.bridge.readRunMultiplier?.(input.fast)??1);
   if(P){walkRoom(P,dx*distance/P.scale,dz*distance/P.scale);}else stepLake(p,dx,dz,distance,stage.obstacles);
  }else if(P&&route.length&&!talk&&!morning&&!menuPaused&&!serviceDialog.open){
   const [x,z]=route[0],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz),d=Math.min(len,dt*1.35/P.scale);
   if(len>.005&&!walkRoom(P,dx*d/len,dz*d/len))route=[];
   else if(len<.8)route.shift();
  }
  const entry=!P&&crossedLakeRoom(from,p);
  if(entry){go(entry.id);requestAnimationFrame(tick);return;}
  const portal=P?roomExitKey(P,from,p):null;if(portal){leaveRoom(portal);requestAnimationFrame(tick);return;}
  const dx=p.x-from.x,dz=p.z-from.z,moved=Math.hypot(dx,dz)*(P?.scale??1);
  if(moved>.0005)heading=Math.atan2(dx,dz);
  phase+=moved/(input?.fast?1.04:.55);
  const [X,Z]=P?toWorld(P,p.x,p.z):[p.x,p.z],Y=P?P.level(p.x,p.z)*P.scale:stage.height(p.x,p.z);
  player.root.position.set(X,Y,Z);player.update(moved>.0005?(input?.fast?'run':'walk'):'stand',moved>.0005?phase:now/3000,heading,dt,now);
  shadow.position.set(X,Y+.028,Z);
  camera(X,Z,Y,dt);const t=target();
  const blockedByInteraction=Boolean(talk||morning||serviceDialog.open||exitPending);
  roomMenuButton.disabled=!live||!ready||!presented||blockedByInteraction||menuPaused;
  if(captionId!==current){captionId=current;const title=document.createElement('span'),small=document.createElement('small');setRubyText(title,P?.title??'湖畔の村');setRubyText(small,P?compareTitle[current]:helpers.outside);caption.replaceChildren(title,small);}
  if(talk){const subjects=[{x:X,y:Y,z:Z}];if(P&&talkSubject?.resident){const n=talkSubject.resident,[x,z]=toWorld(P,n.x,n.z);subjects.push({x,y:P.level(n.x,n.z)*P.scale,z});}placeDialogue(speech,view,cam,subjects,hit);}
  const marker=$('#target-marker');marker.hidden=true;if(P&&!talk&&!morning&&!menuPaused&&!serviceDialog.open&&t&&Number.isFinite(t.x)){const [x,z]=toWorld(P,t.x,t.z);cam.updateMatrixWorld();hit.set(x,P.level(t.x,t.z)*P.scale+(t.resident?1.7:.65),z).project(cam);if(hit.z>=-1&&hit.z<=1&&Math.abs(hit.x)<.96&&Math.abs(hit.y)<.96){marker.hidden=false;marker.style.left=((hit.x+1)*50)+'%';marker.style.top=((1-hit.y)*50)+'%';}}
  let staffPose=null,partyPose=[],hermitIdle=[];
  if(P){
   const {room,staff,residents,party}=rooms.get(current);
   partyPose=party.update(p,heading,dt,now/1000,qa);
   hermitIdle=residents.update(p,dt,talk?talkSubject:null,reducedMotion.matches)??[];
   staffPose=staff.update(p,now/1000,dt,atService(t));
   room.update(now/1000,player.root.position,cam,party.occlusionTargets());
  }else stage.update(now/1000,false,cam,p);
  if(qa)Object.assign(view.dataset,{x:p.x.toFixed(2),z:p.z.toFixed(2),area:P?relativeArea(P).toFixed(1):'',heading:String(heading),height:Y.toFixed(2),focusX:focus.x.toFixed(3),focusZ:focus.z.toFixed(3),tap:usesTap,staffPose:JSON.stringify(staffPose),partyPose:JSON.stringify(partyPose),hermitIdle:JSON.stringify(hermitIdle)});
  r.render(state,cam);
  if(!presented){presented=true;live?.bridge.presented?.();}
  if(qa)view.dataset.roomRender=JSON.stringify({calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures,finish:P?rooms.get(current).room.stats:null});
  requestAnimationFrame(tick);
 }
 await Promise.all((live?[plans[live.room]]:Object.values(plans)).map(async plan=>{
  plan.pickLevels=[...new Set(plan.floors.map(row=>Math.floor(row[5])))].sort((a,b)=>b-a);
  const scene=new T.Scene();scene.background=new T.Color(0x303832);lightRoom(scene);
  const treeAtlas=plan.tree?await loadInteriorPineTexture().catch(()=>null):null;
  const room=buildInterior(scene,plan,treeAtlas,{zone:live?.bridge?.zone??'lake',instanceId:live?.bridge?.instanceId??null});
  const [staff,residents]=await Promise.all([addStaff(scene,plan,yaw,elevation,{zone:live?.bridge?.zone??'lake',instanceId:live?.bridge?.instanceId??null}),mountRoomResidents(scene,plan,contactShadow,Boolean(live?.bridge?.travellerDeparted),live?.bridge?.zone,live?.bridge?.instanceId,live?.bridge.readNarrative?.()??{})]);
  const party=mountInteriorParty(scene,plan,residents.cast,live?.bridge.readParty?.()??[],contactShadow);
  rooms.set(plan.id,{scene,room,staff,residents,party});
 }));
 go(live?.room??'outside');
 if(live?.rescued){
  openSpeech(live.bridge.serviceIdentity?.name??'宿の仲居',(live.bridge.rescueBy==='companion'?'あなたが倒れたので、仲間が担いで来てくれました。':'道で倒れていたところを、旅人が運んでくださったんです。')+'体力はまだ十分ではありません。'+(live.bridge.rescueLoss?' '+live.bridge.rescueLoss+'両を失った。':'')+(live.bridge.saveNotice?' '+live.bridge.saveNotice:''));
 }
 ready=true;view.dataset.ready='true';requestAnimationFrame(tick);
}
boot().catch(e=>{console.error(e);setRubyText(caption,'試遊版を開けませんでした。'+e.message);caption.dataset.error='true';view.dataset.error=e.message;live?.bridge.presented?.(true);});

