import {createWorldFramePacer} from './world-frame-pacing.mjs?v=worldAtlasPace1';
import * as T from './assets/three.mjs';
import {makePaint3D} from './paint3d.mjs?v=cameraClear1';
import {makeInkPass} from './ink-pass.mjs';
import {renderPixelRatio} from './ink-style.mjs';
import {loadMaterials} from './materials.mjs';
import {loadValleyTreeAtlas} from './sawane-valley-style.mjs?v=walkAssist1';
import {loadComposedCrowns} from './sawane-composed.mjs?v=walkAssist1';
import {loadHizuki3D} from './hizuki-3d.mjs?v=oldRoadHint1';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
import {lookOverland,OVERLAND_YAW} from './overland.mjs?v=lakeInteriorFix1';
import {applyWalkingLens,portraitCenterShift} from './walking-camera.mjs?v=lakeInteriorFix1';
import {relativeMotion} from './view.mjs?v=walkAssist1';
import {readStick,movementIntent,NEUTRAL_STICK} from './stick-input.mjs';
import {COASTS} from './world-expedition-geography.mjs?v=worldAtlas2';
import * as M from './world-expedition-model.mjs?v=worldAtlasMain1';
import {makeExpeditionScene,makeWorldBoat,makeSpiritBird} from './world-expedition-scene.mjs?v=lakeInteriorFix1';
const $=id=>document.getElementById(id),canvas=$('expedition-view'),main=$('expedition'),query=new URLSearchParams(location.search);
let renderer;try{const context=canvas.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(context)renderer=new T.WebGLRenderer({canvas,context});}catch{}
if(!renderer)renderer=makePaint3D(canvas);
const soft=!!renderer.isSoftware,draw=soft?(scene,cam)=>renderer.render(scene,cam):makeInkPass(renderer);
const pacer=createWorldFramePacer(soft?null:renderer.getContext());
renderer.outputColorSpace=T.SRGBColorSpace;renderer.setPixelRatio(renderPixelRatio(devicePixelRatio||1,'balanced'));
const world=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.09,160);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stage=0,p={...M.START},mode='foot',shipPos={...M.DOCKS.fireShip},ferry=null,facing=[.3,-.954],flightY=6,phase=0,lastArea='',messageTimer,areaTimer,paused=false,ready=false;
const stageQ=Number(query.get('stage'));if(query.has('stage')&&Number.isInteger(stageQ)&&stageQ>=0&&stageQ<=8){stage=stageQ;p=M.checkpoint(stage);}
const stageSel=$('stage-select'),spotSel=$('spot-select');M.STAGES.forEach((name,i)=>stageSel.add(new Option(i+'　'+name,String(i))));stageSel.value=String(stage);
M.LANDMARKS.forEach(q=>spotSel.add(new Option(q.name,q.id)));
function announce(str,ms=1900){const n=$('notice');n.textContent=str;n.hidden=false;clearTimeout(messageTimer);messageTimer=setTimeout(()=>n.hidden=true,ms);}
function area(str){const n=$('area');n.textContent=str;n.hidden=false;clearTimeout(areaTimer);areaTimer=setTimeout(()=>n.hidden=true,1800);}
function panel(id,open){$(id).hidden=!open;paused=!$('atlas-panel').hidden||!$('debug-panel').hidden;clearInput();if(id==='atlas-panel'&&open)drawAtlas();}
$('map-btn').onclick=()=>panel('atlas-panel',$('atlas-panel').hidden);$('map-close').onclick=()=>panel('atlas-panel',false);
$('debug-btn').onclick=()=>panel('debug-panel',$('debug-panel').hidden);$('debug-close').onclick=()=>panel('debug-panel',false);
let field,hero;try{
 const [middle,cedar,,actor]=await Promise.all([loadValleyTreeAtlas().catch(()=>null),loadComposedCrowns(true).catch(()=>null),loadMaterials(),loadHizuki3D(soft)]);
 hero=actor;world.add(hero.root);field=await makeExpeditionScene(world,{soft,stage,atlas:middle&&cedar?{middle,cedar}:null});
}catch(e){$('loading').textContent='素材を読み込めません。再読み込みしてください。';console.error(e);throw e;}
const boat=makeWorldBoat(),bird=makeSpiritBird(),shadow=makeContactShadow(.34,.24,soft);world.add(boat,bird.root,shadow);
let touch=NEUTRAL_STICK,keys=new Set(),pointer=null,travelBlocked=false;
function clearInput(){touch=NEUTRAL_STICK;keys.clear();pointer=null;}
canvas.addEventListener('pointerdown',e=>{if(paused||ferry||pointer||!ready)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dz=e.clientY-pointer.y;if(Math.hypot(dx,dz)>7)pointer.moved=true;touch=readStick(dx,dz,58,touch.fast);});
canvas.addEventListener('pointerup',e=>{if(pointer?.id!==e.pointerId)return;const tap=!pointer.moved;clearInput();if(tap&&!paused)interact();});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,clearInput);
window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput();});
window.addEventListener('keydown',e=>{if(paused)return;const k=e.key.toLowerCase();if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){e.preventDefault();keys.add(k);}else if(!e.repeat&&['e','enter',' '].includes(k)){e.preventDefault();interact();}else if(k==='m'&&!e.repeat)panel('atlas-panel',true);});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let contextLost=false;canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;clearInput();$('loading').hidden=false;$('loading').textContent='描画の回復を待っています…';});canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;pacer.reset();$('loading').hidden=true;});
function setStage(value){if(ferry){p={...ferry.from};ferry=null;mode='foot';}stage=Math.max(0,Math.min(8,Number(value)||0));field.setStage(stage);stageSel.value=String(stage);main.dataset.stage=String(stage);if(mode==='air'&&stage<7||mode==='ship'&&stage<5||!M.canOccupy(mode,p,stage)&&mode!=='ferry'){mode='foot';p=M.checkpoint(stage);ferry=null;}if(stage<5)shipPos={...M.DOCKS.fireShip};refreshControls();}
stageSel.onchange=()=>{setStage(Number(stageSel.value));announce('検査用の進捗を変更しました');};
$('stage-advance').onclick=()=>{if(stage<8)setStage(stage+1);};
$('jump-btn').onclick=()=>{const q=M.LANDMARKS.find(q=>q.id===spotSel.value);if(!q)return;if(q.id==='castle'&&stage<8){announce('中央の孤島は八つの楽器の後に解放');return;}const pos={x:q.x,z:q.z};if(!M.canOccupy('foot',pos,stage)){announce('現段階で歩行できない地点です');return;}mode='foot';p=pos;ferry=null;phase=0;panel('debug-panel',false);area(q.name);refreshControls();};
function embarkFerry(route){
 clearInput();const from=M.DOCKS[route.from],to=M.DOCKS[route.to];ferry={from,to,elapsed:0,duration:Math.max(2,M.distance(from,to)/8),toName:route.to,lake:route.from.startsWith('lake')};p={...from};mode='ferry';facing=[(to.x-from.x)/M.distance(from,to),(to.z-from.z)/M.distance(from,to)];announce('渡し舟で移動');refreshControls();
}
function board(){
 if(stage<5||mode!=='foot')return false;
 const near=M.distance(p,shipPos)<6.5,initial=M.distance(shipPos,M.DOCKS.fireShip)<1&&M.distance(p,M.DOCKS.fireLand)<3.6;
 if(!near&&!initial)return false;
 if(!M.canOccupy('ship',shipPos,stage)){announce('船を出せる場所ではありません');return false;}
 clearInput();p={...shipPos};mode='ship';announce('船で自由に航行できます');refreshControls();return true;
}
function disembark(){
 if(mode!=='ship')return;const land=M.nearestSafeLand(p,stage,5.2);
 if(!land){announce('上陸できる浅い岸へ近づいてください');return;}
 shipPos={...p};p=land;mode='foot';clearInput();announce('上陸');refreshControls();
}
function toggleAir(){
 if(stage<7||ferry)return;
 if(mode==='foot'){if(!M.canLand(p,stage)){announce('開けた平地で霊鳥を呼びましょう');return;}mode='air';flightY=Math.max(7,M.floor(p,stage)+5.5);clearInput();announce('霊鳥（試作）で空へ');}
 else if(mode==='air'){if(!M.canLand(p,stage)){announce('平らな陸地に降りてください');return;}mode='foot';clearInput();announce('着地');}
 refreshControls();
}
function interact(){
 if(paused||ferry||!ready)return;
 if(mode==='ship'){disembark();return;}if(mode==='air'){toggleAir();return;}
 const q=M.landmarkAt(p,3.2);
 if(q&&q.next===stage+1){
  setStage(q.next);announce(q.name+'：検査用フラグ更新「'+M.STAGES[stage]+'」',2800);return;
 }
 if(board())return;
 const route=M.ferryAt(p,stage);if(route){embarkFerry(route);return;}
 if(q?.id==='sawane'&&stage>=1){const q=M.LANDMARKS.find(v=>v.id==='homeShrine');p={x:q.x,z:q.z};area('天妖の社');clearInput();return;}
 if(q?.id==='homeShrine'&&stage>=1){p={...M.START};area('沢音の家');clearInput();return;}
 if(q){announce(q.name+'（地形試作・室内未接続）');return;}
}
$('travel-btn').onclick=()=>mode==='ship'?disembark():interact();$('air-btn').onclick=toggleAir;
$('ship-test').onclick=()=>{setStage(Math.max(stage,5));shipPos={...M.DOCKS.fireShip};p={...shipPos};mode='ship';ferry=null;panel('debug-panel',false);announce('船の自由航行を検査できます');refreshControls();};
$('bird-test').onclick=()=>{setStage(Math.max(stage,7));p=M.checkpoint(7);mode='foot';panel('debug-panel',false);toggleAir();};

function refreshControls(){
 const t=$('travel-btn'),a=$('air-btn');const q=M.landmarkAt(p,3.2),canBoard=stage>=5&&mode==='foot'&&(M.distance(p,shipPos)<6.5||M.distance(shipPos,M.DOCKS.fireShip)<1&&M.distance(p,M.DOCKS.fireLand)<3.6),route=mode==='foot'&&M.ferryAt(p,stage);
 t.hidden=!(mode==='ship'||canBoard||route||mode==='foot'&&q&&q.next===stage+1);t.textContent=mode==='ship'?'上陸':q?.next===stage+1?'検査進行':canBoard?'乗船':'渡し舟';
 a.hidden=stage<7||mode==='ship'||mode==='ferry';a.textContent=mode==='air'?'着地':'霊鳥を呼ぶ';
 main.dataset.travel=mode;main.dataset.stage=String(stage);
}
const mapCanvas=$('atlas-map'),ctx=mapCanvas.getContext('2d'),sx=mapCanvas.width/(M.WORLD_WIDTH/M.UNIT),sz=mapCanvas.height/(M.WORLD_HEIGHT/M.UNIT);
function drawAtlas(){
 ctx.fillStyle='#7cb4c2';ctx.fillRect(0,0,mapCanvas.width,mapCanvas.height);
 const color={home:'#a5bc86',west:'#aab882',wind:'#93b3a1',forest:'#6d9b6d',fire:'#ae725e',east:'#b7b198',light:'#c8c189',center:'#686674',south:'#aab583',southsmall:'#aab583'};
 for(const [name,poly] of Object.entries(COASTS)){ctx.beginPath();poly.forEach(([x,z],i)=>i?ctx.lineTo(x*sx,z*sz):ctx.moveTo(x*sx,z*sz));ctx.closePath();ctx.fillStyle=color[name];ctx.fill();ctx.strokeStyle='#3f6059';ctx.stroke();}
 for(const l of M.LAKES){ctx.beginPath();ctx.ellipse(l.x*sx,l.z*sz,l.rx*sx,l.rz*sz,0,0,Math.PI*2);ctx.fillStyle=l.kind==='ice'?'#dce9e9':'#418da3';ctx.fill();}
 if(stage<8){ctx.beginPath();ctx.ellipse(M.STORM.x*sx,M.STORM.z*sz,M.STORM.rx*sx,M.STORM.rz*sz,0,0,Math.PI*2);ctx.strokeStyle='#9771ae';ctx.lineWidth=2;ctx.stroke();}
 for(const line of M.ROAD_LINES){ctx.beginPath();line.forEach((q,i)=>i?ctx.lineTo(q.x/M.UNIT*sx,q.z/M.UNIT*sz):ctx.moveTo(q.x/M.UNIT*sx,q.z/M.UNIT*sz));ctx.strokeStyle='#8c744b';ctx.lineWidth=1.5;ctx.stroke();}
 // The chart draws the exact waterways and trunk roads, not a differently
 // simplified illustration.
 for(const r of M.RIVERS){ctx.beginPath();r.points.forEach((q,i)=>i?ctx.lineTo(q.x/M.UNIT*sx,q.z/M.UNIT*sz):ctx.moveTo(q.x/M.UNIT*sx,q.z/M.UNIT*sz));ctx.strokeStyle='#3e91a9';ctx.lineWidth=1.35;ctx.stroke();}
 for(const q of M.LANDMARKS){const x=q.x/M.UNIT*sx,z=q.z/M.UNIT*sz;ctx.beginPath();ctx.arc(x,z,q.next?6:3,0,Math.PI*2);ctx.fillStyle=q.next&&q.next<=stage?'#f4e1a5':'#444f4a';ctx.fill();if(q.next){ctx.fillStyle=q.next<=stage?'#3a352d':'white';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.next,x,z);}}
 const x=p.x/M.UNIT*sx,z=p.z/M.UNIT*sz;ctx.beginPath();ctx.arc(x,z,6,0,Math.PI*2);ctx.fillStyle='#de4a45';ctx.fill();ctx.strokeStyle='#fff5df';ctx.lineWidth=2;ctx.stroke();$('map-location').textContent=locationName();$('map-mode').textContent=mode==='foot'?'徒歩':mode==='air'?'霊鳥':'舟';
}
const areas={home:'花霞野',west:'西の大地',wind:'空鏡島',forest:'雫森の島',fire:'火山島',east:'東の大地',light:'南の群島',center:'中央の孤島',sea:'外洋',south:'寄り道の島',southsmall:'小島'};
function locationName(){const q=M.landmarkAt(p,8),t=M.terrain(p.x,p.z,stage);return q?.name??areas[t.region]??'フィールド';}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(canvas);resize();
let prev=performance.now(),lastTick=0,readout=0;
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min(.065,Math.max(0,(now-prev)/1000));prev=now;if(contextLost)return;
 let moving=0,fast=false;
 if(ferry&&!paused){
  ferry.elapsed+=dt;const t=Math.min(1,ferry.elapsed/ferry.duration);p={x:ferry.from.x+(ferry.to.x-ferry.from.x)*t,z:ferry.from.z+(ferry.to.z-ferry.from.z)*t};
  if(t>=1){p={...ferry.to};mode='foot';ferry=null;area(locationName());refreshControls();}
 }else if(!paused){const intent=movementIntent(touch,keys);if(intent){
  let [x,z]=relativeMotion(intent.x,intent.z,OVERLAND_YAW);facing=[x,z];fast=intent.fast;
  const speed=mode==='ship'?8.6:mode==='air'?15.5:intent.speed;
  moving=M.move(p,x,z,dt*speed,mode,stage);if(mode==='ship')shipPos={...p};
  if((mode==='ship'||mode==='air')&&moving===0&&!travelBlocked){travelBlocked=true;if(stage<8&&M.stormAt(M.wrap({x:p.x+x*2,z:p.z+z*2})))announce(mode==='ship'?'荒れた潮流で近づけません':'強い風に押し戻された');}
  else if(moving>0)travelBlocked=false;
 }}
 field.update(p);const t=M.terrain(p.x,p.z,stage),ground=M.floor(p,stage),modeBoat=mode==='ship'||mode==='ferry';
 const waterY=mode==='ferry'&&ferry?.lake?M.LAKES[0].level:0;
 if(mode==='air')flightY+=(Math.max(8,ground+5.4)-flightY)*Math.min(1,dt*4);
 const y=mode==='air'?flightY:modeBoat?waterY:ground;let angle=Math.atan2(facing[0],facing[1]);
 const bpos=modeBoat?p:shipPos;boat.visible=modeBoat||stage>=5;
 boat.position.set(p.x+M.delta(bpos.x,p.x,M.WORLD_WIDTH),modeBoat?waterY+.045:0,p.z+M.delta(bpos.z,p.z,M.WORLD_HEIGHT));boat.rotation.y=angle;
 bird.root.visible=mode==='air';bird.root.position.set(p.x,y,p.z);bird.root.rotation.y=angle;bird.update(reduced?0:now/1000);
 hero.root.visible=mode==='foot'||modeBoat||mode==='air';hero.root.position.set(p.x,y+(modeBoat?.25:mode==='air'?.32:.025),p.z);
 phase=(phase+moving/(fast?.76:.56))%1;hero.update(mode==='foot'&&moving>.0001?(fast?'run':'walk'):'stand',mode==='foot'&&moving>.0001?phase:reduced?0:now/4100,angle,dt,now);
 shadow.visible=mode==='foot';if(shadow.visible)placeContactShadow(shadow,p.x,p.z,ground,(x,z)=>M.floor({x,z},stage),true);
 const pose=lookOverland(p,y,camera.aspect);camera.fov=pose.fov;camera.position.fromArray(pose.eye);camera.lookAt(...pose.focus);camera.updateProjectionMatrix();applyWalkingLens(camera,portraitCenterShift(camera,pose,p,y+.7,true));
 field.occlusion(mode==='foot'?new T.Vector3(p.x,y+.75,p.z):null,camera);
 if(now-readout>160){readout=now;const name=locationName();if(name!==lastArea){lastArea=name;area(name);}refreshControls();if(!$('atlas-panel').hidden)drawAtlas();main.dataset.x=p.x.toFixed(2);main.dataset.z=p.z.toFixed(2);main.dataset.chunks=String(field.chunkCount());$('debug-info').textContent='現在地：'+name+' / '+mode+' / 読み込み区画 '+field.chunkCount();}
 if(pacer.ready()){draw(world,camera);pacer.submitted();}
}
ready=true;$('loading').hidden=true;main.dataset.ready='true';main.dataset.renderer=soft?'cpu3d':'webgl2';refreshControls();requestAnimationFrame(frame);
