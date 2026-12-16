import {sampleTitleDemo} from './title-demo.mjs?v=valley36';
import {loadSuspend,writeSuspend} from './suspend.mjs?v=valley35';
import {hanagasuminoPose,hanagasuminoShot,hanagasuminoView} from './hanagasumino.mjs?v=valley28';
import {fieldNatureAction} from './overland-nature.mjs?v=valley27';
import {lakesidePose} from './lakeside-view.mjs?v=valley33';
import {buildLakeside} from './lakeside-scene.mjs?v=valley34';
import {HAMLET,STONE,OBSERVE,enterLake,lakeAction,stepLake} from './lakeside.mjs?v=valley34';
import {buildOverland} from './overland-scene.mjs?v=valley28';
import {OVERLAND_YAW,OVERLAND_START,PASS_GATE,VILLAGE_GATE,LOCAL_START,LOCAL_GATE,travelAt,walkOverland,lookOverland} from './overland.mjs?v=valley26';
import {buildNorthEastField} from './northeast-field-scene.mjs?v=valley28';
import {FIELD_SPAWN,FIELD_RETURN,FIELD_OVERLOOK,stepField,fieldInteraction,mapConnection,trailCrossing} from './northeast-field.mjs?v=valley24';
import {TEA_TIMING} from './hizuki-tea-motion.mjs?v=valley21';
import {sampleOpening} from './opening.mjs?v=valley16';
import {mirrorTransfer} from './mirror-transfer.mjs?v=valley16';
import {sluiceBeat,SLUICE} from './sluice.mjs?v=valley17';
import {nearestTalk,resolveValleyInteraction,valleyMarkers} from './valley-interaction.mjs?v=valley24';
import {interactionFlags} from './valley-marker-visual.mjs?v=valley24';
import {teaBeat,TEA,TRAIL_STONE,TEA_SEAT} from './valley-tea.mjs?v=valley20';
import * as T from './assets/three.mjs';
import {build} from './scene.mjs?v=valley32';
import {makePaint3D} from './paint3d.mjs?v=valley28';
import {relativeMotion,compassDir} from './view.mjs';
import {makeInkPass} from './ink-pass.mjs?v=valley14';
import {fixedPose,compass as initialYaw} from './fixed-view.mjs';
import {loadMaterials} from './materials.mjs?v=terrace3';
import {surfaceHeight,terrainGrid,foundations} from './foundation.mjs?v=valley14';
import {C2_FILES,selectMotion,sampleMotion} from './hizuki-motion.mjs?v=foot4';
import {loadValleyCast} from './valley-cast.mjs?v=valley14';
import {ambience} from './ambience.mjs?v=valley36';
import {spawn,step} from './world.mjs?v=valley20';
import {loadHizuki3D} from './hizuki-3d.mjs?v=valley23';
import {celSprite} from './character-cel.mjs?v=valley16';
const $=id=>document.getElementById(id), screen=$('view'), game=$('game');
let renderer;
try{const context=screen.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}); if(context)renderer=new T.WebGLRenderer({canvas:screen,context});}catch{}
if(!renderer)renderer=makePaint3D(screen);game.dataset.renderer=renderer.isSoftware?'cpu3d':'webgl2';
if(!renderer.isSoftware){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;}
renderer.setPixelRatio(Math.min(devicePixelRatio??1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;const inkPass=renderer.isSoftware?null:makeInkPass(renderer);
const openingPick=true,openingStory=true;
game.dataset.storyControls='field';
const atmosphere=true,elderVersion='astra';
const frameProbe=new URLSearchParams(location.search).get('qa')==='1'?[]:null;
const heroDefault='3d',keepLegacyEyes=false;
let initial3d=heroDefault==='3d'?loadHizuki3D(renderer.isSoftware,keepLegacyEyes).catch(()=>null):null;
const [elderGeometry]=await Promise.all([loadValleyCast(elderVersion),loadMaterials()]).catch(e=>{
 $('status').textContent='ゲームデータを読み込めませんでした。再読み込みしてください。';throw e;
});
const cellSize=terrainGrid(renderer.isSoftware);
const variant='ink';let zone='valley',scene,stage;
const cam=new T.PerspectiveCamera(44,1,.09,160),scenes=new Map();
function sceneFor(area,style){
 const key=area+':'+style;
 if(!scenes.has(key)){
  const world=new T.Scene(),soft=renderer.isSoftware,ink=style==='ink';
  const region=area==='field'?buildNorthEastField(world,soft,ink,atmosphere):area==='world'?buildOverland(world,soft,ink,atmosphere):area==='lake'?buildLakeside(world,soft,ink,atmosphere,elderGeometry):build(world,soft,ink,elderGeometry,atmosphere,openingStory);
  scenes.set(key,{scene:world,stage:region});
 }
 return scenes.get(key);
}
({scene,stage}=sceneFor(zone,variant));
const hero={...spawn},eye=new T.Vector3(),look=new T.Vector3(), targetEye=new T.Vector3(), targetLook=new T.Vector3();
const spriteCanvas=document.createElement('canvas');spriteCanvas.width=96;spriteCanvas.height=144;
const brush=spriteCanvas.getContext('2d'), atlas=new T.CanvasTexture(spriteCanvas);atlas.colorSpace=T.SRGBColorSpace;
const actor=new T.Sprite(celSprite(atlas));actor.userData.inkForm=2;actor.center.set(.5,12/144);actor.scale.set(1.28,1.92,1);scene.add(actor);
const flags=interactionFlags(cellSize),fieldFlags=interactionFlags(cellSize,[
 ['return',FIELD_RETURN.x,0+.78,FIELD_RETURN.z,'return-valley'],
 ['coast',FIELD_OVERLOOK.x,0+.65,FIELD_OVERLOOK.z,'overlook'],
 ]);
const lakeFlags=interactionFlags(cellSize,[
 ['pass',LOCAL_GATE.x,0,LOCAL_GATE.z,'village-exit'],
 ['flow',OBSERVE.x,0,OBSERVE.z,'upstream'],
 ]);
const ridgeFlag=interactionFlags(cellSize,[['ridge',enterLake.x,0,enterLake.z,'ridge-enter']]);
const worldFlags=interactionFlags(cellSize,[
 ['field-pass',PASS_GATE.x,0,PASS_GATE.z,'overland-return'],
 ['field-village',VILLAGE_GATE.x,0,VILLAGE_GATE.z,'village-enter'],
]);
scene.add(flags.root,fieldFlags.root,lakeFlags.root,ridgeFlag.root,worldFlags.root);
const shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x263420,transparent:true,opacity:.28,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;shadow.scale.set(.31,.195,1);scene.add(shadow);
const sound=ambience(atmosphere);
const inputs=new Set();let touch=[0,0],pid=null,phase=0,face=[Math.sin(initialYaw),-Math.cos(initialYaw)],dash=false,opened=false,talk=null,prev=performance.now(),start=prev,first=true,arrived=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const opening=$('opening'), transfer=openingPick?mirrorTransfer():null;
if(transfer)scene.add(transfer.group);
let teaAction=null,islandShot=false,lookMill=false,stoneSeen=false,connection=null,zoneCaptionUntil=0;
let gateStory='unmet',gateCutUntil=0,thanked=false,teaState='ready';
const nearby=(p,r)=>Math.hypot(hero.x-p.x,hero.z-p.z)<r;
const actionTarget=()=>travelAt(zone,hero)??(zone==='lake'?lakeAction(hero):zone==='world'?fieldNatureAction(hero):zone==='field'?fieldInteraction(hero):
 resolveValleyInteraction(hero,{cast:stage.castPositions,story:openingStory,state:gateStory,tea:teaState}));
const areaNames={valley:'鏡の祠の谷',field:'北東の大陸　山裾',world:'北東の大陸　広域フィールド',lake:'湖畔の村'};
const routeFade=$('route-fade'),routeLabel=$('route-label');
function loadRegion(){
 ({scene,stage}=sceneFor(zone,variant));
 scene.add(actor,shadow,flags.root,fieldFlags.root,lakeFlags.root,ridgeFlag.root,worldFlags.root);
 if(transfer&&zone==='valley')scene.add(transfer.group);
 if(hero3d)scene.add(hero3d.root);
 flags.root.visible=zone==='valley';fieldFlags.root.visible=ridgeFlag.root.visible=zone==='field';lakeFlags.root.visible=zone==='lake';worldFlags.root.visible=zone==='world';
 if(zone==='field'){
  const [a,b]=fieldFlags.root.children;
  a.position.y=stage.height(FIELD_RETURN.x,FIELD_RETURN.z)+.78;
  b.position.y=stage.height(FIELD_OVERLOOK.x,FIELD_OVERLOOK.z)+.65;
  ridgeFlag.root.children[0].position.y=stage.height(enterLake.x,enterLake.z)+.74;
 }
 if(zone==='lake'||zone==='world')for(const s of (zone==='lake'?lakeFlags:worldFlags).root.children)s.position.y=stage.height(s.position.x,s.position.z)+(zone==='world'?1.36:.68);
 const region=zone==='world'?'北東の大陸・フィールド':zone==='lake'?'湖畔の村':zone==='field'?'北東の大陸・山裾':'鏡の祠';
 $('region-name').firstChild.nodeValue=region+' ';
 screen.setAttribute('aria-label',region+'の3Dマップ');
 first=true;game.dataset.zone=zone;
}
function travelOldRoad(route=mapConnection(zone)){
 if(connection||cinema!=='off'||talk||teaAction)return;
 connection={route,elapsed:0,crossed:false};
 clear();
}
function updateConnection(now,dt){
 if(!connection)return;
 const c=connection,t=c.elapsed+=dt,duration=reduce?.25:.62,half=duration*.5;
 routeFade.style.opacity=String(Math.max(0,1-Math.abs(t-half)/half));
 if(!c.crossed&&t>=half){
  c.crossed=true;zone=c.route.map;Object.assign(hero,c.route.position);face=[...c.route.forward];
  loadRegion();routeLabel.textContent=c.route.caption??areaNames[zone];zoneCaptionUntil=now+2350;
 }
 if(t>=duration){connection=null;routeFade.style.opacity='0';clear();}
}
let cinema=openingPick?'waiting':'off', cinemaClock=0,cinemaDistance=0,titleClock=0,titleFrame=-Infinity;
const suspendButton=$('suspend'),resumeButton=$('opening-resume');
const browserStorage=()=>{try{return window.localStorage;}catch{return null;}};
const canSuspend=()=>game.dataset.ready==='true'&&cinema==='off'&&!talk&&!teaAction&&!connection;
function refreshResume(){
 const slot=loadSuspend(browserStorage());
 resumeButton.disabled=!slot;
 return slot;
}
function applyCheckpoint(slot){
 zone=slot?.zone??'valley';
 hero.x=slot?.x??spawn.x;hero.z=slot?.z??spawn.z;
 face=slot?.face??[Math.sin(initialYaw),-Math.cos(initialYaw)];
 gateStory=slot?.gateStory??'unmet';opened=gateStory==='helped';thanked=slot?.thanked??false;
 teaState=slot?.teaState??'ready';stoneSeen=slot?.stoneSeen??false;
 game.dataset.gateStory=gateStory;game.dataset.teaStory=teaState;
 game.dataset.sluice=opened?'open':'closed';game.dataset.petal=stoneSeen?'found':'';
 phase=0;arrived=false;gateCutUntil=zoneCaptionUntil=0;routeLabel.hidden=true;
 routeFade.style.opacity='0';clear();
 loadRegion();
}
suspendButton.onclick=()=>{
 if(!canSuspend())return;
 if(!writeSuspend(browserStorage(),{zone,...hero,face,gateStory,thanked,teaState,stoneSeen})){
  const status=$('status');status.textContent='中断データを保存できませんでした。このまま遊べます。';
  status.hidden=false;clearTimeout(suspendButton.notice);
  suspendButton.notice=setTimeout(()=>{status.hidden=true;},4500);return;
 }
 clearTimeout(suspendButton.notice);$('status').hidden=true;
 applyCheckpoint(null);cinemaClock=cinemaDistance=titleClock=0;titleFrame=-Infinity;
 cinema='waiting';game.dataset.cinema='waiting';opening.dataset.state='waiting';
 opening.hidden=false;refreshResume();resumeButton.focus({preventScroll:true});
};
resumeButton.onclick=()=>{
 if(cinema!=='waiting'||game.dataset.ready!=='true')return;
 const slot=refreshResume();if(!slot)return;
 applyCheckpoint(slot);endOpening();
};
window.addEventListener('storage',e=>{if(cinema==='waiting')refreshResume();});
function startOpening(){
 if(cinema!=='waiting'||game.dataset.ready!=='true')return;
 cinema='playing';cinemaClock=0;cinemaDistance=0;game.dataset.cinema='playing';
 opening.dataset.state='playing';loadRegion();clear();$('opening-skip').focus({preventScroll:true});
}
function endOpening(){
 cinema='off';game.dataset.cinema='done';opening.hidden=true;game.focus({preventScroll:true});
 clear();first=true;shadow.visible=true;actor.visible=!use3D;if(hero3d)hero3d.root.visible=use3D;transfer?.update(0,0,reduce);
}
$('opening-start').onclick=startOpening;
$('opening-skip').onclick=endOpening;
if(openingPick){game.dataset.cinema='waiting';opening.hidden=false;opening.dataset.state='waiting';refreshResume();}

function renderTitle(now,dt){
 if(document.hidden)return;
 titleClock+=dt;
 if(now-titleFrame<(reduce?110:1000/24))return;
 titleFrame=now;
 const shot=sampleTitleDemo(titleClock,cam.aspect,reduce);
 const demo=sceneFor(shot.zone,variant);
 actor.visible=shadow.visible=false;if(hero3d)hero3d.root.visible=false;
 for(const flag of [flags,fieldFlags,lakeFlags,ridgeFlag,worldFlags])flag.root.visible=false;
 transfer?.update(0,0,reduce);
 if(cam.fov!==shot.fov){cam.fov=shot.fov;cam.updateProjectionMatrix();}
 cam.position.fromArray(shot.eye);cam.lookAt(...shot.focus);
 const t=reduce?0:titleClock;
 demo.stage.update(t,false,cam,shot.listen,'unmet',t);
 $('opening-fade').style.opacity=shot.fade.toFixed(3);
 sound.update(shot.listen,shot.yaw,false,titleClock,shot.zone,.55);
 if(frameProbe)game.dataset.titleShot=shot.id;
 if(inkPass)inkPass(demo.scene,cam);else renderer.render(demo.scene,cam);
}
const playLens=()=>cam.aspect<1?Math.min(66,53+(1-cam.aspect)*17):52;
function resize(){const w=Math.max(1,game.clientWidth),h=Math.max(1,game.clientHeight);cam.aspect=w/h;cam.fov=playLens();cam.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(game);resize();
const pad=$('pad'), knob=pad.querySelector('span');
function joystick(e){
 const b=pad.getBoundingClientRect(), x=e.clientX-b.x-b.width*.5,z=e.clientY-b.y-b.height*.5;
 const s=b.width*.32, k=Math.max(s,Math.hypot(x,z)); touch=[x/k,z/k];knob.style.transform=`translate(${touch[0]*s}px,${touch[1]*s}px)`;
}
pad.addEventListener('pointerdown',e=>{if(pid!==null)return;pid=e.pointerId;pad.setPointerCapture(pid);joystick(e);});
pad.addEventListener('pointermove',e=>{if(pid===e.pointerId)joystick(e);});
function untouch(){pid=null;touch=[0,0];knob.style.transform='';}for(const e of ['pointercancel','pointerup','lostpointercapture'])pad.addEventListener(e,ev=>{if(pid===ev.pointerId)untouch();});
function clear(){inputs.clear();untouch();}window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
const move=new Set(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d','shift']);
let soundChanging=false;
async function toggleSound(){
 if(soundChanging)return;
 soundChanging=true;
 try{
  const on=await sound.toggle();
  for(const [button,label] of [[$('sound'),'環境音'],[$('title-sound'),'自然音']]){
   button.setAttribute('aria-pressed',String(on));button.textContent=label+(on?' 入':' 切');
  }
 }finally{soundChanging=false;}
}
$('sound').onclick=$('title-sound').onclick=toggleSound;
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(cinema!=='off'){if(k==='escape'&&cinema==='playing')endOpening();return;}
 if(move.has(k)){e.preventDefault();inputs.add(k);}
 if((k==='e'||k==='enter'||k===' ')&&!e.repeat&&(k==='e'||talk||!e.target.closest('button'))){e.preventDefault();action();}
 if(k==='escape'&&talk)closeDialog();
});
window.addEventListener('keyup',e=>inputs.delete(e.key.toLowerCase()));
$('dash').onclick=()=>{dash=!dash;$('dash').setAttribute('aria-pressed',String(dash));$('dash').textContent=dash?'歩く':'走る';};
$('next').onclick=action;$('action').onclick=action;
function dialogue(pages){clear();talk={pages,i:0};$('story').hidden=false;show();}
function dialog(who,lines){dialogue(lines.map(line=>[who,line]));}
function closeDialog(){lookMill=false;talk=null;$('story').hidden=true;clear();}
function show(){
 const [who,line]=talk.pages[talk.i];$('speaker').textContent=who;$('line').textContent=line;$('next').textContent=talk.i===talk.pages.length-1?'閉じる':'次へ';
}
async function startTea(beat){
 const shot={from:{...hero},t:0,ready:false,beat,was3D:use3D};teaAction=shot;
 clear();
 game.dataset.teaMotion='loading';modeButton.disabled=true;
 try{
  if(!use3D)await useDisplay(true);
  if(!use3D)throw Error('No 3D character');
  modeButton.disabled=true;
  await hero3d.prepareTea();
  shot.ready=true;
 }catch{
  teaAction=null;modeButton.disabled=false;game.dataset.teaMotion='unavailable';
  if(!shot.was3D&&use3D)void useDisplay(false);
  finishTea(beat);
 }
}
function finishTea(beat){teaState=beat.next;game.dataset.teaStory=teaState;dialogue(beat.dialogue);}
function action(){
 if(teaAction||connection)return;
 if(talk){if(++talk.i<talk.pages.length)show();else closeDialog();return;}
 const s=actionTarget();
 if(cinema!=='off')return;
 const tea=openingStory&&gateStory==='helped'&&teaBeat(s?.id,teaState);
 if(tea){
  if(s.id==='tea'){void startTea(tea);return;}
  teaState=tea.next;game.dataset.teaStory=teaState;
  const prop=s.id==='tea'?TEA:s.id==='trail-stone'?TRAIL_STONE:null;
  if(prop){const d=Math.hypot(prop.x-hero.x,prop.z-hero.z)||1;face=[(prop.x-hero.x)/d,(prop.z-hero.z)/d];}
  dialogue(tea.dialogue);return;
 }
 if(s?.id==='farmer'){
  if(!openingStory){dialog('おじいさん',[opened?'水が通ったな。ありがとよ。':'沢の水を下の田にも回しとるんだ。']);return;}
  if(gateStory==='helped'){
   if(!thanked){thanked=true;const beat=sluiceBeat('asked');dialog(beat.who,beat.lines);}
   else dialog('おじいさん',['そこの縁側で休んでいくといい。']);
   return;
  }
  if(gateStory==='asked'){dialog('おじいさん',['板はそっちだ。持ち上げてくれるかい。']);return;}
  const beat=sluiceBeat('unmet');gateStory=beat.next;game.dataset.gateStory=gateStory;
  dialog(beat.who,beat.lines);return;
 }
 if(s?.id==='help-gate'){
  const dx=SLUICE.x+.55-hero.x,dz=SLUICE.z-hero.z,dist=Math.hypot(dx,dz)||1;face=[dx/dist,dz/dist];
  opened=true;gateStory='helped';game.dataset.gateStory=gateStory;game.dataset.sluice='open';
  if(openingStory&&dist<2.15)gateCutUntil=performance.now()+2100;
  if(openingStory&&nearestTalk(hero,stage.castPositions)?.id==='farmer'){
   thanked=true;const beat=sluiceBeat('asked');dialog(beat.who,beat.lines);
  }else dialog('緋月',['板が上がった。下の田へ水が流れていく。']);
  return;
 }
 if(s?.map){travelOldRoad(s);return;}
 if(s?.id==='wind-stone'||s?.id==='overlook'){dialogue(hanagasuminoShot(zone));return;}
 if(s?.id==='petal-stone'){stoneSeen=true;game.dataset.petal='found';dialog('緋月',(teaState==='examined'?['花びらが二枚……谷で見た印と同じだ。','小さな方だけ、先が欠けてる。偶然じゃなさそう。']:['花びらが二枚……自然についた傷には見えない。','小さな方だけ、先が欠けてる。覚えておこう。']));return;}
 if(s?.id==='hamlet'){
  dialog('湖畔の里人',[
   '沢の向こうの家から来たんか。昔も二人連れがあの谷から来てな。人と鬼がひとりずつ。よく覚えとるよ。',
   '橋を直し終えた二人は、沢沿いの古い道を通った。道端の石に、小さな花を刻んでいったそうだ。',
   stoneSeen?'……もう見つけたんかい。あの印は二枚でひとつだ、とよく笑っとったよ。':'それより水車が変でな。壊れたんじゃない。葉っぱだけ、あそこを通ると流れに逆らうんだ。'
  ]);return;
 }
 if(s?.id==='upstream'){lookMill=true;dialog('緋月',['橋の方では下っていた葉が、水車の前だけ沢をのぼっていく。','……流れが途切れてるんじゃない。ここだけ逆なんだ。']);return;}
 if(s?.id==='valley-exit'||s?.id==='return-valley'){travelOldRoad();return;}
 if(s?.id==='water'){dialog('緋月',['沢の水が、下の田へ流れていく。']);return;}
 if(s?.id==='mirror')dialog('緋月',openingPick?['さっきの光は、もう消えてる。','……沢の方から水の音がする。']:['……ここは、どこ？','水の音がする。']);
 else if(s?.id==='host')dialog('おばあさん',opened?['水が通ったね。手伝ってくれたんかい。','ちょうどお茶を淹れたところだよ。そこの縁側にお掛け。'] : ['おや、見ない顔だね。沢の方にうちの人がいるはずだけど、会わなかったかい？']);
}
let last='',hero3d=null,use3D=false,data=null,loading=false;
const modeButton=$('hero-display');
const loadSprites=async()=>Object.fromEntries(await Promise.all(Object.entries(C2_FILES).map(async ([k,file])=>{
 const im=new Image();im.src=`./assets/${file}`;await im.decode();
 if(im.naturalHeight!==1152||im.naturalWidth!==(k==='stand'?96:768))throw Error('C2 atlas dimensions');return [k,im];
})));
async function useDisplay(want3d){
 if(loading)return;
 loading=true;modeButton.disabled=true;
 try{
  if(want3d&&!hero3d){
   const promise=initial3d??loadHizuki3D(renderer.isSoftware,keepLegacyEyes);
   initial3d=null;hero3d=await promise;
   if(!hero3d)throw Error('No C2 field mesh');
   hero3d.root.rotation.y=Math.atan2(...face);
   scene.add(hero3d.root);
  }
  if(!want3d&&!data)data=await loadSprites();
  use3D=want3d;
 } catch(error){
  if(!data)data=await loadSprites();
  use3D=false;
  modeButton.title='緋月の3Dを読み込めなかったため、画像に戻しました';
 }finally{
  loading=false;modeButton.disabled=false;
 }
 actor.visible=!use3D;
 if(hero3d)hero3d.root.visible=use3D;
 modeButton.textContent=use3D?'緋月 3D':'緋月 2D';
 modeButton.setAttribute('aria-pressed',String(use3D));
 modeButton.setAttribute('aria-label',use3D?'緋月を画像表示に切り替え':'緋月を3D表示に切り替え');
 game.dataset.hero=use3D?'3d':'2d';
 if(frameProbe)game.dataset.eyePaint=use3D&&hero3d.root.userData.eyePaint?'source':'baked';
 if(frameProbe){frameProbe.length=0;delete game.dataset.medianFrame;delete game.dataset.p90Frame;}
}
await useDisplay(heroDefault==='3d').catch(e=>{$('status').textContent='緋月の素材を読み込めませんでした。再読み込みしてください。';throw e;});
screen.dataset.camera='fixed';game.dataset.variant='ink';loadRegion();
$('status').hidden=true;game.dataset.ready='true';game.dataset.elders=elderVersion;game.dataset.atmosphere=atmosphere?'on':'off';
function frame(now){
 const elapsed=now-prev,dt=Math.min(.133,elapsed/1000);prev=now;
 if(cinema==='waiting'){renderTitle(now,dt);requestAnimationFrame(frame);return;}
 updateConnection(now,dt);
 routeLabel.hidden=now>=zoneCaptionUntil;
 suspendButton.disabled=!canSuspend();
 if(frameProbe){
  frameProbe.push(elapsed);
  if(frameProbe.length>=48){
   const sorted=frameProbe.slice(4).sort((a,b)=>a-b);
   game.dataset.medianFrame=sorted[Math.floor(sorted.length/2)].toFixed(1);
   game.dataset.p90Frame=sorted[Math.floor(sorted.length*.90)].toFixed(1);
   frameProbe.length=0;
  }
 }

 let x=touch[0]+(inputs.has('d')||inputs.has('arrowright')?1:0)-(inputs.has('a')||inputs.has('arrowleft')?1:0);
 let z=touch[1]+(inputs.has('s')||inputs.has('arrowdown')?1:0)-(inputs.has('w')||inputs.has('arrowup')?1:0);
 const d=Math.hypot(x,z), fast=dash||inputs.has('shift');let speed=0;
 if(d>.13&&!talk&&!teaAction&&!connection&&cinema==='off'){
   const [wx,wz]=relativeMotion(x/d,z/d,zone==='world'?OVERLAND_YAW:initialYaw);
   const length=dt*(fast?2.8:1.15)*Math.min(1,d);
   speed=zone==='world'?walkOverland(hero,wx,wz,length,stage.obstacles):zone==='lake'?stepLake(hero,wx,wz,length,stage.obstacles):zone==='field'?stepField(hero,wx,wz,length,stage.obstacles):step(hero,wx,wz,length,variant,stage.obstacles,stage.castPositions);face=[wx,wz];
   if(openingStory&&speed>0){
    const travel=travelAt(zone,hero,true);
    if(travel)travelOldRoad(travel);
    else if((zone==='valley'||zone==='field')&&trailCrossing(zone,hero))travelOldRoad();
   }
 }
 let teaPose=null,heldTea=null;
 if(teaAction?.ready){
  const shot=teaAction;
  shot.t+=document.hidden?0:dt;
  const approach=TEA_TIMING.approach;
  if(shot.t<approach){
   const u=shot.t/approach,a=u*u*(3-2*u);
   const x=shot.from.x+(TEA_SEAT.x-shot.from.x)*a,z=shot.from.z+(TEA_SEAT.z-shot.from.z)*a;
   const dx=x-hero.x,dz=z-hero.z;speed=Math.hypot(dx,dz);
   if(speed>.002){step(hero,dx/speed,dz/speed,speed,variant,stage.obstacles,stage.castPositions);face=[dx/speed,dz/speed];}
  }else if(shot.t<approach+TEA_TIMING.duration){
   // The interaction is reachable from the open stair side; keep the narrow
   // planks and the tray out of the approach path.
   if(Math.hypot(hero.x-TEA_SEAT.x,hero.z-TEA_SEAT.z)<.29){hero.x=TEA_SEAT.x;hero.z=TEA_SEAT.z;}
   teaPose=shot.t-approach;face=[0,1];game.dataset.teaMotion=teaPose.toFixed(2);
  }else{
   teaAction=null;game.dataset.teaMotion='done';modeButton.disabled=false;
   if(!shot.was3D)void useDisplay(false);
   finishTea(shot.beat);
  }
 }
 const ground=zone!=='valley'?stage.height(hero.x,hero.z):surfaceHeight(hero.x,hero.z,cellSize);
 let pose=fixedPose(hero,cam.aspect),hardLook=false,listen=hero,shot=null;
 if(zone==='field'){
  const dist=cam.aspect<.75?5.38:4.68,fx=Math.sin(initialYaw),fz=-Math.cos(initialYaw);
  const x=hero.x-fx*dist+1.13,z=hero.z-fz*dist+.39;
  const y=Math.max(ground+2.47,stage.height(x,z)+.92);
  pose={eye:[x,y,z],focus:[x+fx*9,y-1.44,z+fz*9]};
 }
 if(zone==='world')pose=lookOverland(hero,ground,cam.aspect);
 if(zone==='lake')pose=lakesidePose(hero,stage.height,cam.aspect,playLens());
 if(lookMill&&!reduce)pose={eye:[-4.18,3.24,-13.0],focus:[.14,1.47,-16.26]};
 if(cinema!=='off'){
  if(cinema==='playing'&&!document.hidden)cinemaClock+=Math.min(.3,elapsed/1000);
  shot=sampleOpening(cinemaClock,cam.aspect);
  if(shot.finished){endOpening();shot=null;}
  else{
   pose=shot;hardLook=true;
   listen=reduce?hero:{x:pose.eye[0],z:pose.eye[2]};
   shadow.visible=shot.showHero;
   actor.visible=!use3D&&shot.showHero;if(hero3d)hero3d.root.visible=use3D&&shot.showHero;
   transfer.update(cinemaClock,shot.portal,reduce);
   $('opening-fade').style.opacity=reduce?0:shot.fade;
   $('opening-line').textContent=shot.line;
   $('opening-title').hidden=!shot.title;
   if(frameProbe){game.dataset.shot=shot.id;game.dataset.transfer=shot.portal.toFixed(2);game.dataset.reveal=(shot.arrival?.reveal??0).toFixed(2);}
  }
 }
 const showIsland=hanagasuminoView(zone,talk);
 if(showIsland){
  pose=hanagasuminoPose(zone,hero,ground,cam.aspect);
  if(!islandShot)face=pose.face;
 }
 stage.showHanagasumino?.(showIsland);
 if(showIsland!==islandShot){hardLook=true;islandShot=showIsland;}
 const lens=pose.fov??playLens(),range=showIsland?pose.far:160;
 if(cam.fov!==lens||cam.far!==range){cam.fov=lens;cam.far=range;cam.updateProjectionMatrix();}
 if(frameProbe)game.dataset.vista=showIsland?'hanagasumino':'off';
 if(teaPose!==null&&!reduce){
  const y=foundations.house.porch;
  pose={eye:[TEA_SEAT.x+1.82,y+1.52,TEA_SEAT.z+2.6],focus:[TEA_SEAT.x+.17,y+.53,TEA_SEAT.z]};
 }
 if(zone==='valley'&&!reduce&&cinema==='off'&&now<gateCutUntil&&talk){
  const bank=surfaceHeight(9.57,-3.06,cellSize);
  pose={eye:[7.21,bank+1.95,-.82+(cam.aspect<.85?.70:0)],focus:[9.91,bank+.69,-3.35]};
 }
 const transit=shot?.arrival,display=transit??hero;
 const floor=transit?surfaceHeight(display.x,display.z,cellSize):ground;
 const reveal=transit?.reveal??1;
 const bearing=transit?.bearing??Math.atan2(...face);
 const travel=transit?Math.max(0,transit.d-cinemaDistance):speed;
 if(transit)cinemaDistance=transit.d;
 const mode=selectMotion(transit?transit.walking:travel>.0001,fast&&!transit);
 const cell=sampleMotion(mode,compassDir(...(transit?[Math.sin(bearing),Math.cos(bearing)]:face),zone==='world'?OVERLAND_YAW:initialYaw),phase,travel);phase=cell.phase;
 const tag=[mode,cell.row,cell.frame].join(':');
 if(!use3D&&data&&tag!==last){brush.clearRect(0,0,96,144);brush.drawImage(data[mode],cell.frame*96,cell.row*144,96,144,0,0,96,144);atlas.needsUpdate=true;last=tag;}
 game.dataset.motion=mode;game.dataset.motionFrame=String(cell.frame);
 actor.position.set(display.x,floor+.045,display.z);
 actor.userData.reveal=reveal;actor.material.userData.revealUniform.value=reveal;
 shadow.position.set(display.x,floor+.05,display.z);shadow.material.opacity=.28*reveal;
 if(use3D){
  hero3d.root.children[0].userData.reveal=reveal;
  hero3d.root.position.set(display.x,floor+.026,display.z);
  const standPhase=reduce?0:(now-start)/4100;
  if(teaPose!==null){
   hero3d.root.position.y=foundations.house.porch+.003;
   const c=hero3d.tea(teaPose,TEA_SEAT.angle,now);
   heldTea=[display.x+c[0],hero3d.root.position.y+c[1],display.z+c[2],c[3],c[4]];
  }else hero3d.update(mode,mode==='stand'?standPhase:phase,bearing,dt,now);
 }
 if(frameProbe){
  game.dataset.visualX=display.x.toFixed(2);game.dataset.visualZ=display.z.toFixed(2);
 }
 targetEye.fromArray(pose.eye);targetLook.fromArray(pose.focus);
 const ease=first||hardLook?1:1-Math.pow(.0005,dt);eye.lerp(targetEye,ease);look.lerp(targetLook,ease);cam.position.copy(eye);cam.lookAt(look);first=false;
 const sceneClock=(now-start)/1000;
 stage.update(reduce?0:sceneClock,opened,cam,display,gateStory,reduce?(gateStory==='unmet'?.65:sceneClock):sceneClock,heldTea);
 sound.update(listen,initialYaw,opened,sceneClock,zone);
 const s=teaAction||connection?null:actionTarget();
 const visible=cinema==='off'&&!talk&&!teaAction&&!connection;
 const flagIds=zone==='valley'?valleyMarkers(hero,{story:openingStory,state:gateStory,tea:teaState,visible}):[];
 flags.update(flagIds,s?.id);
 const fieldIds=[];
 if(zone==='field'&&visible){
  if(Math.hypot(hero.x-FIELD_RETURN.x,hero.z-FIELD_RETURN.z)<2.5)fieldIds.push('return');
  if(Math.hypot(hero.x-FIELD_OVERLOOK.x,hero.z-FIELD_OVERLOOK.z)<2.5)fieldIds.push('coast');
 }
 fieldFlags.update(fieldIds,s?.id);
 ridgeFlag.update(zone==='field'&&visible&&nearby(enterLake,2.6)?['ridge']:[],s?.id);
 lakeFlags.update(zone==='lake'&&visible?[[LOCAL_GATE,'pass'],[OBSERVE,'flow']].filter(([p])=>nearby(p,2.35)).map(([,id])=>id):[],s?.id);
 worldFlags.update(zone==='world'&&visible?[[PASS_GATE,'field-pass'],[VILLAGE_GATE,'field-village']].filter(([p])=>nearby(p,7.8)).map(([,id])=>id):[],s?.id);
 if(frameProbe)game.dataset.markers=flagIds.join(',');
 $('nearby-call').hidden=!(openingStory&&cinema==='off'&&!talk&&gateStory==='unmet'&&s?.id==='farmer');
 const action=$('action');
 const label=openingStory&&talk?(talk.i===talk.pages.length-1?'閉じる':'次へ'):(s?.label??'調べる');
 if(action.textContent!==label)action.textContent=label;
 action.disabled=!talk&&!s;
 if(frameProbe)game.dataset.footY=ground.toFixed(3);
 if(s?.id==='host')arrived=true;
 game.dataset.yaw=(zone==='world'?OVERLAND_YAW:initialYaw).toFixed(3);game.dataset.x=hero.x.toFixed(2);game.dataset.z=hero.z.toFixed(2);game.dataset.at=s?.id??'';game.dataset.arrived=arrived?'true':'false';
 if(variant==='ink'&&inkPass)inkPass(scene,cam);else renderer.render(scene,cam);requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
