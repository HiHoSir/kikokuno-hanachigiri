import {bambooBattle,bambooView,bambooFacing,CLEARING,FOE,encounterNear,loadSusuki} from './springs-encounter.mjs?v=bamboo-battle1';
import {pondView,revealAt,revealWeight,totalRevealTime} from './springs-reveal.mjs?v=waterfall-look1';
import {capeView,capeInput,projectCape} from './cape-view.mjs?v=waterfall-look1';
import {studyProfile} from './study-profile.mjs?v=bamboo1';
import {ridgeVistaAt} from './ridge-vista.mjs?v=ridge-vista1';
import {RIDGE_TRIAL,RIDGE_ENTRY} from './ridge-form.mjs?v=ridge-rebuild1';
import {PASS_APPROACH} from './pass-route-ink.mjs?v=pass-route1';
import {checks,testLeg,createEncounterClock,chooseEncounter,onBridge} from './random-encounter.mjs?v=ridge-rebuild1';
import {encounterAt, nearestZone, demoLeg, cleared,zones,skyZones} from './encounter-plan.mjs?v=ridge-rebuild1';
import {createEncounter} from './encounter-view.mjs?v=sky1';
import {dockMapPad} from '../map-pad.mjs?v=landscape1';
import {threshold} from './threshold.mjs?v=gate1';
import {inIsland,targets as originalTargets,cellAt,islandTrip} from './hanamusubi.mjs?v=canon1';
import {CAM,X,Z,SEA,player,avatar,moveInput,followWaypoints,WALK_RATE,point,support,landRoutes,ferryRoutes,trip,nearby,docks,lineWalk,coast,walkable,pathInfo,groundDistance,clamp,mix} from './model.mjs?v=bamboo1';
import {marks as baseMarks,quays,EAST_EDGE} from './world-data.mjs?v=fieldparity1';
import {build,grade} from './art.mjs?v=bamboo1';
import {actorGround} from './landform.mjs?v=bamboo1';
import {W,H} from '../corner/render.mjs?v=pathguard1';
import {centerFocus,follow,focusBoat,lookoutFocus,inView,horizonInput,createAtlasRenderer} from './camera.mjs?v=bamboo1';
import {discoveries,discoverAt,paintJourney,basinEffects} from './journey.mjs?v=fieldparity1';
import {createCloudLayer} from '../field-study/clouds.mjs?v=cloud2';
import {createPartyTrail} from './party-trail.mjs?v=bamboo1';
import {bindPad,screenMove} from '../movement.mjs?v=atlas2';
const study=studyProfile(),studyIsland=Boolean(study),citadel=study?.id==='citadel',springs=study?.id==='springs',cape=study?.id==='cape'||citadel||springs,marks=study?{...baseMarks,...study.marks}:baseMarks;
const $=i=>document.getElementById(i),reduce=matchMedia('(prefers-reduced-motion: reduce)'),g=$('sea').getContext('2d'),sky=createCloudLayer($('wind'));
const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]},keys=new Set();
const at=(x,z,y=SEA+.009)=>dolly?projectCape(camera,X(x),y,Z(z)):inView(camera,x,z,y);
let p=player(),renderer,camera,dolly=false,view='game',pad=[0,0],release=()=>{},prev=0,wind=0,fxAt=-Infinity,cloudOn=true,dirty=true,cloudDirty=true,plan=[],leg=null,way=0,boat=null,tunnel=0,place='home',dest='',portKey='';
const recover=$('return-to-path');
let trailAnchor=null,stalled=0,hiddenBody=false;
let fight, pending=null, cooldown=null, combat=false,lastFightUI=0;
const stage=$('scene').closest('.stage'),battle=$('battle-walk');
const params=new URLSearchParams(location.search),qa=params.has('qa'),random=params.get('encounter')==='random';
const globe=cape||studyIsland&&params.get('view')==='globe',lowCamera=globe||studyIsland&&params.get('view')==='horizon',fieldCamera=globe?(study?.camera??'islandGlobe'):lowCamera?'islandHorizon':CAM;
if(lowCamera){cloudOn=false;$('clouds').hidden=true;}
const fieldLens=citadel||springs||params.get('tracking')==='lens';
const groveEnabled=springs&&study.bamboo&&params.get('encounter')==='bamboo';
const revealEnabled=springs&&!groveEnabled&&params.get('reveal')==='falls';
const groveUI=$('grove-battle'),groveBanner=$('grove-banner'),groveHit=$('grove-hit'),groveLeave=$('grove-leave');
let grove=null,foeArt=null,groveSeen=false;
const grounded=(x,z)=>actorGround(x,z,support(x,z));
function finishGrove(){
 grove=null;groveUI.hidden=true;delete stage.dataset.groveBattle;
 $('play-controls').inert=false;$('toolbar').inert=false;
 inputClear();dirty=true;fxAt=-Infinity;
 if(qa)$('scene').dataset.grove='walk';
}
function enterGrove(t){
 cancelWalk();inputClear();p.moving=false;
 const foe={id:'susuki',x:X(FOE[0]),z:Z(FOE[1]),foot:grounded(...FOE),art:foeArt};
 const hero=avatar(p);
 const cast=members.map(a=>({...avatar(a),id:a.id,moving:false,foot:grounded(a.x,a.z)}));
 const shot={...hero,foot:grounded(p.x,p.z),moving:false};
 grove={battle:bambooBattle(t),hero:shot,foe,cast};
 groveSeen=true;groveUI.hidden=false;battle.hidden=true;
 stage.dataset.groveBattle='on';
 $('play-controls').inert=true;$('toolbar').inert=true;recover.hidden=true;
 if(qa)$('scene').dataset.lock=JSON.stringify([p.x,p.z,p.dir,p.dist]);
}
function paintGrove(t,dt){
 const {battle:run,hero,foe,cast}=grove, frame=run.frame(t,reduce.matches);
 if(frame.done){finishGrove();status('竹林の同じ場所から探索を再開');return;}
 camera=bambooView(rideView(hero),hero,foe,frame.zoom);
 if(!reduce.matches)wind+=dt;
 const lineup=frame.foe>0?[...cast,{...foe,opacity:frame.foe,flash:frame.flash}]:cast;
 const facing=frame.zoom>.34?bambooFacing(camera,hero,foe):p.dir;
 renderer.paint(camera,{...hero,dir:facing},lineup,wind);
 positionLabels();
 if(qa){$('scene').dataset.eye=JSON.stringify(camera.eye);$('scene').dataset.grove=frame.phase;
  $('scene').dataset.enemy=JSON.stringify(projectCape(camera,foe.x,foe.foot,foe.z));}
 const title={reveal:'接敵',ready:'すすきかぶりが現れた！',strike:'緋月が術を放った！',win:'すすきかぶりを退けた',return:'探索へ'}[frame.phase];
 if(groveBanner.textContent!==title)groveBanner.textContent=title;
 groveHit.hidden=frame.phase!=='ready';
 groveLeave.hidden=!['ready','win'].includes(frame.phase);
}
groveHit.onclick=()=>grove?.battle.act(performance.now());
groveLeave.onclick=()=>grove?.battle.leave(performance.now());
const revealButton=$('waterfall-reveal');
const revealAim={x:X(104.41),z:Z(41.38),foot:.418};
let revealStart=null,revealExit=null,revealExitWeight=0,seenReveal=false,revealReadyAt=0;
function startReveal(t){
 seenReveal=true;revealStart=t;revealExit=null;dirty=true;
}
function revealAmount(t){
 if(revealStart===null)return 0;
 if(revealExit!==null)return revealExitWeight*(1-clamp((t-revealExit)/260)**2);
 return reduce.matches?(t-revealStart<totalRevealTime?1:0):revealWeight(t-revealStart);
}
function clearReveal(){
 if(revealStart!==null)dirty=true;
 revealStart=null;revealExit=null;
}
function cancelReveal(t){
 if(revealStart===null||revealExit!==null)return;
 if(reduce.matches){clearReveal();return;}
 revealExitWeight=revealAmount(t);revealExit=t;dirty=true;
}
revealButton.onclick=()=>{
 const t=performance.now();
 if(revealStart!==null)cancelReveal(t);
 else if(revealEnabled&&dolly&&revealAt(p,marks.springVista))startReveal(t);
};
const partyMode=params.get('party')==='three',party=partyMode?createPartyTrail():null;
let members=[];
const seedParty=()=>{if(party)members=party.reset(p);};
if(partyMode){$('party-roster').hidden=false;document.title='三人で散策 | 鬼哭の花契り';}
const vistaTrial=RIDGE_TRIAL&&params.get('finish')==='vista';
const readable=params.get('route')==='1',passTrial=params.get('route')==='pass',surfaceTrial=RIDGE_TRIAL||params.get('route')==='surface';
const variant=params.get('diorama'),cel=params.get('look')==='cel',ink=cel||readable||passTrial||surfaceTrial||params.get('ink')==='1';
const diorama=variant==='bridge2'?2:variant==='bridge'?1:0;
const legacy=params.has('classic'),curated=legacy?zones:skyZones;
const encounterClock=createEncounterClock();
let testId='',testRun=false,deferrals=0,pausedDemo=null;
const testMessage=$('encounter-check');
if(random)testMessage.hidden=false;
function fightUI(){
 const picked=!boat&&!tunnel&&!leg&&!pending&&nearestZone(p,legacy?3.5:5.2,curated);
 let route=null;
 if(random){if(!boat&&!tunnel&&!leg&&!pending&&!testRun)route=testLeg(p,testId);}
 else if(picked&&cleared(p,cooldown))route=demoLeg(p,picked[0],curated);
 battle.textContent=random?(checks[testId]?.button??'街道を少し進む'):'街道を少し進む';
 battle.hidden=!route;
 $('pad').setAttribute('aria-disabled',String(Boolean(pending)));
 return route;
}
function endFight(err=false,obstructed=false){
 if(!pending)return;
 if(!random)cooldown=pending;else if(err||obstructed)encounterClock.arm(.13);
 pending=null;fight.stop();inputClear();p.moving=false;
 if(obstructed&&pausedDemo){({leg,plan,way,dest}=pausedDemo);testRun=true;}
 pausedDemo=null;
 $('play-controls').inert=false;$('toolbar').inert=false;$('battle-exit').hidden=true;
 if(obstructed)testMessage.textContent='遮蔽が強いため接敵を保留。このまま歩くと判定を続けます。';
 else if(random)testMessage.textContent='探索を再開。歩くと接敵判定が進みます。';
 status(obstructed?'見通しのよい地点を探しています':err?'戦闘を表示できなかったため、探索に戻りました':'接敵した場所から探索を再開');
 dirty=true;fxAt=-Infinity;cloudDirty=true;fightUI();
}
function beginFight(e,t){
 pausedDemo=testRun&&leg?{leg,plan,way,dest}:null;
 pending=e;cancelWalk();inputClear();p.moving=false;
 $('play-controls').inert=true;$('toolbar').inert=true;$('battle-exit').hidden=true;
 $('return-to-path').hidden=true;status(e.zone.name+'で接敵');
 if(random){testRun=false;testMessage.textContent='いま歩いていた場所で接敵';}
 const rect=stage.getBoundingClientRect();if(rect.top<0||rect.bottom>innerHeight)stage.scrollIntoView({block:'center',behavior:'instant'});
 if(qa)$('combat-view').dataset.lock=JSON.stringify([p.x,p.z,p.dir,p.dist]);
 fight.start(e,t,at(p.x,p.z,e.hero.foot));
}
battle.onclick=()=>{
 const r=fightUI();if(!r)return;
 if(random){testRun=true;deferrals=0;encounterClock.arm(checks[testId].armed);testMessage.textContent='接敵の判定を試しています';battle.hidden=true;}
 begin([r],r.to);
};
$('battle-exit').onclick=()=>endFight();
function noteTrail(){
 if(boat||tunnel||inIsland(p.x,p.z)||pathInfo(p.x,p.z).d>.13)return;
 trailAnchor={x:p.x,z:p.z};stalled=0;
}
function recoveryPrompt(){
 const open=trailAnchor&&!boat&&!tunnel&&!leg&&!inIsland(p.x,p.z)&&
  groundDistance(trailAnchor.x-p.x,trailAnchor.z-p.z)>.085&&(stalled>.64||hiddenBody||pathInfo(p.x,p.z).d>.58);
 recover.hidden=!open;
}
recover.onclick=()=>{
 if(!trailAnchor||recover.hidden||boat||tunnel||leg)return;
 inputClear();
 Object.assign(p,trailAnchor,{moving:false});seedParty();stalled=0;hiddenBody=false;
 camera=resetView();place=nearby(p)||'';
 if(combat)fightUI();
 status(place?marks[place][2]+'の道に戻りました':'通ってきた道に戻りました');
 dirty=true;fxAt=-Infinity;updatePorts();recoveryPrompt();
};
const status=m=>{if($('status').textContent!==m)$('status').textContent=m;};
$('notes-count').textContent='0 / '+Object.keys(discoveries).length;
const found=new Set();
function findSight(){
 if(cape)return;
 const id=discoverAt(p);
 if(!id||found.has(id))return;
 found.add(id);
 const {title,line}=discoveries[id],d=document.createElement('li');
 d.textContent=title+'：'+line;$('notes').append(d);$('notes-empty').hidden=true;
 $('notes-count').textContent=String(found.size)+' / '+Object.keys(discoveries).length;
 $('new-place').textContent='発見　'+title;
 $('new-place').classList.add('show');clearTimeout(findSight.timer);
 findSight.timer=setTimeout(()=>$('new-place').classList.remove('show'),3100);
}

const labelPins=[];
const rideView=a=>{
 const near=clamp((38.1-p.z)/2.75),lens=citadel?mix(820,1110,near*near*(3-2*near)):springs?1050:undefined;
 return capeView(a,actorGround(p.x,p.z,a.foot),fieldLens,lens);
};
function resetView(){const a=avatar(p);return dolly?rideView(a):follow(null,fieldFocus(a),0,true,1,fieldCamera);}
function fieldFocus(a){
 if(!cape)return a;
 if(study.exclusive)return centerFocus(a,actorGround(p.x,p.z,a.foot));
 const vistas=['capeView'];
 const d=Math.min(...vistas.map(k=>{const [x,z]=marks[k];return Math.hypot(a.x-X(x),a.z-Z(z));}));
 const r=clamp((.39-d)/.33),pan=r*r*(3-2*r);
 return {...a,screenAnchor:[.50-.13*pan,.56]};
}
function labels(){
 const svg=$('mapLabels'),ns='http://www.w3.org/2000/svg';
 const configs=(citadel||springs)?Object.fromEntries(Object.keys(study.marks).map(id=>[id,[8,-14]])):cape?{capeStart:[-25,-12],capePines:[-36,-17],capeGrass:[-33,-14],capeView:[10,-17],capePool:[-52,17],capeCove:[10,15],...(study.exclusive?{capeGlen:[10,10],capeLake:[-64,-19],capeRamp:[-63,10],capeHigh:[8,-14],capeHead:[9,-12],capeInlet:[10,-8]}:{})}:{gateArrival:[-12,-16],windbridge:[-21,21],skylook:[-32,-18],skypool:[-42,18],skyledge:[-34,18],skyrear:[-23,-13],clawGate:[-18,-14],clawRim:[-20,-16],clawStone:[-25,14],clawCove:[-8,14],mossPort:[-21,-10],mossTop:[-15,-15],mossLake:[-16,15],shiomachi:[12,18],kozuene:[-17,15],originalForest:[10,-8],cave:[-43,12],tunnelEast:[-88,-12],tunnelWest:[-105,-13],hotspring:[-10,11],fox:[-13,-8],windHill:[-30,-10],desertRuins:[5,-11],tideBeach:[-38,14],home:[10,14],shrine:[-53,-7],homePort:[-11,-11],falls:[-5,-17],westPort:[-12,13],field:[-42,-13],autumn:[10,-4],ice:[-69,-8],canyon:[14,-5],dunes:[1,14],eastPort:[-22,14],eastLake:[-95,-7],southShrine:[-56,21],reefShrine:[-100,12]};
 for(const [id,[dx,dy]] of Object.entries(configs)){
  const [x,z,name]=marks[id];
  const pin=document.createElementNS(ns,'g'),d=document.createElementNS(ns,'circle'),l=document.createElementNS(ns,'text');
  d.setAttribute('r','2.6');l.setAttribute('x',dx);l.setAttribute('y',dy);l.textContent=name;pin.append(d,l);svg.append(pin);
  labelPins.push({pin,x,z,y:support(x,z)+.034});
 }
}
labels();
function positionLabels(){
 if($('mapLabels').hasAttribute('hidden'))return;
 for(const {pin,x,z,y} of labelPins){
  const [a,b,d]=at(x,z,y),show=(!camera.scenic||d>.13)&&a>=4&&a<=W-4&&b>=4&&b<=H-4;
  pin.toggleAttribute('hidden',!show);
  if(show)pin.setAttribute('transform','translate('+a+' '+b+')');
 }
}
function updatePorts(){
 const nearTunnel=!leg&&!boat&&['tunnelEast','tunnelWest'].find(id=>Math.hypot(p.x-originalTargets[id].at[0],p.z-originalTargets[id].at[1])<.20);
 const shrine=!boat&&!leg&&!tunnel&&Math.hypot(p.x-marks.shrine[0],p.z-marks.shrine[1])<.24;
 const port=boat||leg?null:docks(p)[0],k=shrine?'shrine-gate':port??(nearTunnel||'');
 if(k===portKey)return;portKey=k;
 const box=$('portActions');box.replaceChildren();box.hidden=!port&&!nearTunnel&&!shrine;
 if(shrine){
  const b=document.createElement('button');b.type='button';b.textContent='天妖の社の水上門へ';b.onclick=()=>location.assign(threshold.shrineHref);box.append(b);return;
 }
 if(nearTunnel){
  const target=nearTunnel==='tunnelEast'?'tunnelWest':'tunnelEast',b=document.createElement('button');b.type='button';
  b.textContent='山越えの洞窟を抜ける';b.onclick=()=>{const r=trip(p,target);if(r)begin(r,target);};box.append(b);
 }
 if(!port)return;
 for(const r of ferryRoutes){
  if(r.a!==port&&r.b!==port)continue;
  const next=r.a===port?r.b:r.a,b=document.createElement('button');b.type='button';b.textContent=marks[next][2]+'行きの船に乗る';
  b.onclick=()=>{
   const legs=trip(port,next);
   if(!legs?.length)return;
   const d=point(port); const walk=Math.hypot(p.x-d[0],p.z-d[1])>.06;
   if(walk&&!lineWalk([p.x,p.z],d)){status('船着き場の道に近づいてください');return;}
   begin(walk?[{mode:'walk',from:port,to:port,points:[[p.x,p.z],d]},...legs]:legs,next);
  };box.append(b);
 }
}
function inputClear(){keys.clear();release();pad=[0,0];}
function cancelWalk(){
 if(boat||tunnel){plan=[];dest=leg.to;return;}
 if(leg||plan.length){leg=null;plan=[];way=0;dest='';updatePorts();}
}
function reset(where='home',spawn=null){
 if(grove)finishGrove();groveSeen=false;
 clearReveal();seenReveal=false;revealReadyAt=performance.now()+480;
 if(pending)endFight();cooldown=null;encounterClock.reset();testRun=false;deferrals=0;
 if(random)testMessage.textContent='ランダム接敵の試験中。村・港・橋の上では戦闘を始めません。';
 inputClear();boat=null;tunnel=0;$('tunnelCurtain').classList.remove('show');leg=null;plan=[];dest='';way=0;
 p=player(where);if(spawn){[p.x,p.z]=spawn;}seedParty();trailAnchor=null;stalled=0;hiddenBody=false;noteTrail();recoveryPrompt();camera=resetView();place=where;status(marks[where][2]);dirty=true;fxAt=-Infinity;updatePorts();
}
function begin(legs,target){
 if(boat||tunnel)return;
 clearReveal();
 inputClear();plan=legs.slice();dest=target;leg=null;getLeg();updatePorts();
}
function getLeg(){
 leg=plan.shift()??null;way=1;
 if(!leg){if(testRun){testRun=false;testMessage.textContent='見通しのよい地点を探しています。このまま歩くと判定を続けます。';}boat=null;status(dest?marks[dest][2]+'に到着':'散策中');dest='';$('tour').disabled=false;updatePorts();if(combat)fightUI();return;}
 if(leg.mode==='ship'){
  boat=[...leg.points[0]];p.moving=false;
  $('tour').disabled=true;status(marks[leg.to][2]+'へ航行中');
 }else if(leg.mode==='tunnel'){
  tunnel=.72;$('tunnelCurtain').classList.add('show');$('tour').disabled=true;status('山越えの洞窟を通過中');
 }else status(marks[leg.to][2]+'へ歩いています');
 updatePorts();dirty=true;fxAt=-Infinity;
}
function reachableStart(){
 const options=[];
 // Permit a join partway along any road; this works when exploring beyond the named pins.
 for(const r of landRoutes)for(let i=0;i<r.points.length;i++){
  const q=r.points[i],d=Math.hypot(q[0]-p.x,q[1]-p.z);
  if(d<5.3)options.push({r,i,q,d});
 }
 options.sort((a,b)=>a.d-b.d);
 return options.find(o=>lineWalk([p.x,p.z],o.q));
}
function demo(target){
 if(boat||tunnel)return;
 if(inIsland(p.x,p.z)){
  const legs=trip(p,target);
  if(legs?.length)begin(legs,target);else status('この地点からつながる道はありません');
  return;
 }
 const src=reachableStart();
 if(!src){status('街道に近づいてから移動デモを選んでください');return;}
 const {r,i}=src,rank=[];
 for(const [end,trail] of [[r.a,r.points.slice(0,i+1).reverse()],[r.b,r.points.slice(i)]]){
  const legs=trip(end,target);if(!legs)continue;
  const init={mode:'walk',from:end,to:end,points:[[p.x,p.z],...trail]};
  const total=[init,...legs].reduce((v,l)=>v+l.points.reduce((d,a,j)=>j?d+Math.hypot(a[0]-l.points[j-1][0],a[1]-l.points[j-1][1])*(l.mode==='ship'?.60:1):d,0),0);
  rank.push({total,legs:[init,...legs]});
 }
 rank.sort((a,b)=>a.total-b.total);
 if(rank.length)begin(rank[0].legs,target);else status('ここから向かう道がありません');
}

let seed=5133;const R=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const waves=[];for(let i=0;i<310;i++){
 const x=R()*(EAST_EDGE+7)-3,z=R()*58;
 if(coast(x,z).d<-.38)waves.push({x,z,j:R(),tone:R()});
}
function surf(time){
 g.clearRect(0,0,W,H);
 for(const w of waves){
  if(globe&&(study.exclusive?study.coast(w.x,w.z)<-1.5:Math.hypot(w.x-106.18,w.z-47.48)>8))continue;
  const f=.5+.5*Math.sin(w.j*24+time*(.9+w.tone)), x=w.x+Math.sin(time*.76+w.j*48)*.11;
  if(!renderer.visible(fieldCamera,X(x),SEA+.008,Z(w.z),.013))continue;
  const [a,b]=at(x,w.z);
  g.fillStyle='rgba(165,228,226,'+(.042+.22*f*f*f)+')';
  g.fillRect(a,b,1.8+w.tone*4.1,f*.54+.40);
 }
 g.lineWidth=1;g.strokeStyle='rgba(254,239,193,.51)';g.setLineDash([2.6,3.8]);
 if(!lowCamera)for(const {points} of ferryRoutes){g.beginPath();for(const [i,p] of points.entries()){const [x,y]=at(...p);i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
 g.setLineDash([]);
 paintJourney(g,at,boat?{x:boat[0],z:boat[1],ship:true}:p,time,reduce.matches);
 if(!lowCamera)basinEffects(g,at,p,reduce.matches?0:time,(x,z,y)=>renderer.visible(fieldCamera,X(x),y,Z(z)));
 if(!boat)return;
 const [x,y]=at(...boat),to=at(...leg.points[way]??boat),d=to[0]<x?-1:1;
 g.save();g.translate(x,y);g.scale(d*1.75,1.75);
 g.strokeStyle='#b1dedaa9';g.lineWidth=.85;
 for(let i=0;i<3;i++){g.beginPath();g.moveTo(-5-i*3,1.1+i*.85);g.quadraticCurveTo(-8-i*2,-.1+i*.7,-11-i*3,2+i*.70);g.stroke();}
 g.fillStyle='#614435';g.beginPath();g.moveTo(-8,-2);g.lineTo(8,-2.5);g.lineTo(5,2);g.lineTo(-5,2);g.closePath();g.fill();
 g.fillStyle='#efd6a3';g.fillRect(-.5,-14,1.15,13);g.beginPath();g.moveTo(0,-13);g.quadraticCurveTo(6,-9,5,-4);g.lineTo(0,-5);g.closePath();g.fill();
 g.fillStyle='#ad8c64';g.fillRect(-7,-3,14,1);g.restore();
}
function tick(t){
 const dt=Math.min(.04,Math.max(0,t-prev)*.001);prev=t;
 if(qa)$('scene').dataset.player=JSON.stringify([p.x,p.z,p.dir,p.dist]);
 if(grove){if(!document.hidden)paintGrove(t,dt);requestAnimationFrame(tick);return;}
 if(pending){if(!document.hidden)fight.paint(t);requestAnimationFrame(tick);return;}
 if(view!=='ref'&&!document.hidden){
  let moved=false,manual=false,was=p.moving,before=p.dist;
  const trail=party?[]:null,record=trail?q=>trail.push({x:q.x,z:q.z}):undefined;
  if(tunnel){
   tunnel=Math.max(0,tunnel-dt);
   if(!tunnel){
    p=player(leg.to);seedParty();camera=resetView();$('tunnelCurtain').classList.remove('show');$('tour').disabled=false;
    getLeg();dirty=true;fxAt=-Infinity;
   }
  }else if(boat&&leg){
   const target=leg.points[way],dx=target[0]-boat[0],dz=target[1]-boat[1],d=Math.hypot(dx,dz);
   if(d<.035){
    way++;
    if(way>=leg.points.length){
     const atPort=leg.to;p=player(atPort);seedParty();boat=null;trailAnchor=null;noteTrail();place=atPort;$('tour').disabled=false;getLeg();
    }
   }else{
    const k=Math.min(d,dt*12.5)/d;
    boat[0]+=dx*k;boat[1]+=dz*k;
   }
  }else if(leg?.mode==='walk'){
   let budget=dt*WALK_RATE;
   while(leg?.mode==='walk'){
    const r=followWaypoints(p,leg.points,way,budget,record);
    way=r.index;budget=r.budget;moved ||= r.moved;
    if(r.blocked){cancelWalk();status('道が途切れました');break;}
    if(!r.arrived)break;
    getLeg();
   }
  }else if(pad.some(Boolean)||keys.size){
   let x=0,y=0;for(const k of keys){x+=dirs[k][0];y+=dirs[k][1];}
   const input=pad.some(Boolean)?pad:[x,y];
   const [a,b]=dolly?capeInput(revealStart!==null?rideView(avatar(p)):camera,avatar(p),...input):lowCamera?horizonInput(avatar(p),...input,fieldCamera):screenMove(CAM,...input);
   manual=moved=moveInput(p,a,b,dt);if(moved)record?.(p);
  }
  p.moving=moved;
  const followersWereMoving=members.some(m=>m.moving);
  if(party&&!boat&&!tunnel){if(moved&&!trail.length)record(p);members=party.advance(trail,dt);}
  if(qa&&party)$('scene').dataset.party=JSON.stringify(members.map(m=>[m.x,m.z,m.dir,m.dist,m.moving,m.opacity,m.id]));
  if(!boat&&moved)findSight();
  if(moved&&!boat)noteTrail();
  if(!boat&&!leg&&(pad.some(Boolean)||keys.size)){
   if(moved)stalled=0;else stalled=Math.min(1.1,stalled+dt);
  }
  if(manual){
   const k=nearby(p);
   if(k&&k!==place){place=k;status(marks[k][2]);}
   else if(!k&&place){place='';status('散策中');}
   updatePorts();
  }
  const model=avatar(p);
  // At the lookout only, frame the standing hero and the plunge pool together.
  // Only the lookout widens the view; foot anchors and walking speed do not change.
  const overlook=!boat&&Math.hypot(p.x-marks.skylook[0],p.z-marks.skylook[1])<.44;
  const vista=vistaTrial&&!boat?ridgeVistaAt(p.x,p.z,marks.pass):undefined;
  const focus=boat?focusBoat(boat):study?.exclusive?fieldFocus(model):overlook?lookoutFocus(model):vista?{...model,screenAnchor:vista}:fieldFocus(model);
  const canReveal=revealEnabled&&dolly&&!boat&&!tunnel&&revealAt(p,marks.springVista);
  const inputActive=pad.some(Boolean)||keys.size>0||Boolean(leg);
  if(!seenReveal&&canReveal&&t>=revealReadyAt&&!inputActive&&!moved&&!reduce.matches)startReveal(t);
  if(revealStart!==null&&(!canReveal||inputActive))cancelReveal(t);
  const amount=revealAmount(t);
  if(revealStart!==null&&((revealExit!==null&&t-revealExit>=260)||(revealExit===null&&t-revealStart>=totalRevealTime)))clearReveal();
  revealButton.hidden=!canReveal&&revealStart===null;
  const buttonText=revealStart!==null?'追従視点に戻る':'滝を見上げる';
  if(revealButton.textContent!==buttonText)revealButton.textContent=buttonText;
  const next=dolly?pondView(rideView(model),{...model,foot:actorGround(p.x,p.z,model.foot)},revealAim,amount):follow(camera.xy,focus,dt,reduce.matches,camera.viewScale,fieldCamera);
  const shifted=dolly?next.scenic!==camera.scenic||next.focal!==camera.focal||next.eye.some((value,i)=>value!==camera.eye[i]):camera.left!==next.left||camera.top!==next.top||camera.viewScale!==next.viewScale;
  camera=next;
  if(qa){$('scene').dataset.viewScale=camera.viewScale.toFixed(2);if(dolly)$('scene').dataset.eye=JSON.stringify(camera.eye);if(revealEnabled)$('scene').dataset.reveal=revealStart===null?'follow':amount>.96?'shoulder':'transition';}
  if(dirty||shifted||moved||was!==moved||followersWereMoving||members.some(m=>m.moving)||dolly&&!reduce.matches&&t-fxAt>=47){
   const companions=boat||tunnel?[]:members.map(a=>{const q=avatar(a);return {...q,id:a.id,opacity:a.opacity,foot:actorGround(a.x,a.z,q.foot)};});
   const shown=renderer.paint(camera,boat?null:{...model,foot:actorGround(p.x,p.z,model.foot)},companions,wind);
   if(qa)$('scene').dataset.pose=shown?.pose?.join(':')??'';
   hiddenBody=Boolean(shown&&shown.blocked>0&&shown.drawn<=shown.blocked*.10);
   positionLabels();dirty=false;
  }
  recoveryPrompt();
  if(!reduce.matches)wind+=dt;
  if(cloudOn&&(cloudDirty||!reduce.matches&&t-fxAt>=47)){sky.paint(wind*.76);cloudDirty=false;}
  if(shifted||boat||t-fxAt>=47&&(!reduce.matches||!Number.isFinite(fxAt))){if(!dolly)surf(wind);if(t-fxAt>=47)fxAt=t;}
  if(groveEnabled&&foeArt&&!groveSeen&&moved&&encounterNear(p))enterGrove(t);
  if(combat&&!boat&&!tunnel){
   if(random){
    const k=nearby(p,.50);
    const settlement=k&&['village','port','gateArrival'].includes(marks[k][3]);
    if(moved&&encounterClock.advance(p.dist-before,!inIsland(p.x,p.z)&&!settlement)){
     const e=chooseEncounter(p,renderer.mesh,renderer.battleBuildings,{plain:params.has('plain'),legacy});
     if(e){
      if(qa)$('combat-view').dataset.random=JSON.stringify({deferrals,angle:e.angle,cameraIndex:e.cameraIndex});
      encounterClock.reset();deferrals=0;beginFight(e,t);
     }else{
      deferrals++;
      if(testRun)testMessage.textContent=onBridge(p.x,p.z)?'橋の上では接敵を保留。渡るまで探索を続けます。':'敵の足場とカメラが確保できるまで接敵を保留。';
     }
    }
   }else{
    if(cleared(p,cooldown))cooldown=null;
    if(moved&&!cooldown){const e=encounterAt(p,curated);if(e)beginFight(e,t);}
   }
   if((moved||was!==moved)&&t-lastFightUI>130){lastFightUI=t;fightUI();}
  }
 }
 requestAnimationFrame(tick);
}
for(const b of document.querySelectorAll('[data-mode][aria-pressed]'))b.onclick=()=>{
 view=b.dataset.mode;clearReveal();inputClear();$('frames').dataset.mode=view;
 $('game').hidden=view==='ref';$('concept').hidden=view==='game';$('play-controls').hidden=view==='ref';
 for(const a of document.querySelectorAll('[data-mode][aria-pressed]'))a.setAttribute('aria-pressed',String(a===b));
 cloudDirty=true;fxAt=-Infinity;dirty=true;
};
$('labels').onclick=()=>{const show=$('mapLabels').hasAttribute('hidden');$('mapLabels').toggleAttribute('hidden',!show);positionLabels();$('labels').setAttribute('aria-pressed',String(show));};
$('clouds').onclick=()=>{cloudOn=!cloudOn;$('clouds').setAttribute('aria-pressed',String(cloudOn));if(!cloudOn)sky.clear();else cloudDirty=true;};
reduce.addEventListener?.('change',()=>{fxAt=-Infinity;cloudDirty=true;});
try{
 const requested=params.get('start');
 combat=!studyIsland&&!partyMode&&params.get('encounter')!=='off';
 if(partyMode||studyIsland){battle.hidden=true;$('encounter-links').hidden=true;}
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 if(study?.exclusive&&params.get('tracking')!=='pan'){
  try{
   const {createCapeRenderer}=await import('./cape-render.mjs?v=bamboo-battle1');
   renderer=await createCapeRenderer($('scene'),()=>build(true,null,false,ink,false,false,fieldCamera,fieldLens),partyMode,cel,params.get('mesh')!=='expanded');
   dolly=true;$('scene').dataset.camera=fieldLens?'lens':'dolly';
   if(qa)$('scene').dataset.resources=JSON.stringify(renderer.resourceStats);
  }catch(error){
   console.warn('Moving cape camera unavailable; using the fixed projection.',error);
   $('scene').dataset.camera='pan-fallback';
  }
 }
 if(!dolly)renderer=await createAtlasRenderer($('scene'),(f,b)=>build(f,b,diorama,ink,passTrial,surfaceTrial,lowCamera?fieldCamera:false),(src,depth,w,h,camera,faces,sun,tags)=>grade(src,depth,w,h,camera,faces,sun,diorama,cel?tags:null,readable?tags:null,passTrial?tags:null,surfaceTrial?tags:null,vistaTrial),combat,partyMode,diorama,ink,cel,fieldCamera);
 release=bindPad($('pad'),(x,y)=>{if(pending||grove)return;if(x||y)cancelWalk();pad=[x,y];});
 dockMapPad($('pad'),$('scene').closest('.stage'),release);
 $('pad').setAttribute('aria-disabled','false');$('target').disabled=false;$('reset').disabled=false;$('tour').disabled=false;
 $('reset').onclick=()=>{reset(studyIsland?study.start:'home');if(combat)fightUI();};$('tour').onclick=()=>demo($('target').value);
 addEventListener('keydown',e=>{if(!pending&&!grove&&view!=='ref'&&dirs[e.code]&&e.target.tagName!=='SELECT'){e.preventDefault();if(!e.repeat)cancelWalk();keys.add(e.code);}});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',inputClear);document.addEventListener('visibilitychange',()=>{if(document.hidden)inputClear();else{dirty=true;cloudDirty=true;}});
 if(combat){
  fight=createEncounter(stage,renderer.mesh,renderer.battleBuildings,[$('scene'),$('sea'),$('wind')],e=>{
   pausedDemo=null;
   $('battle-exit').hidden=false;
   $('battle-strike').focus({preventScroll:true});
   status(e.zone.name+'：岩根の守り手');
  },()=>endFight(true),reduce,()=>endFight(false,true));
 }
 const allowed=new Set([threshold.shrine,threshold.arrival,'eastPort','eastShore','shiomachi','clawCove','ice','dunes','clawRim','autumn','mossLake','mossPass','mossBridge','tideBeach','field','bridge','skylook','skyledge']);
 const passFoot=requested==='passFoot'||requested==='ridgeLow';
 const start=studyIsland?(Object.hasOwn(study.marks,requested)?requested:groveEnabled?'springVista':study.start):passFoot?'pass':allowed.has(requested)?requested:partyMode?'field':'home';
 if(studyIsland){
  const target=$('target');target.replaceChildren(...Object.entries(study.marks).map(([id,m])=>new Option(m[2]+'へ',id)));
  target.value=study.goal;$('reset').textContent=study.reset;
  if(springs){
   document.title='雲透の泉郷（フィールド試作） | 鬼哭の花契り';
   const set=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
   set('header h1','雲透の泉郷');
   set('header p',study.bamboo?'青竹の小径を抜けると青鏡の淵へ。花の水縁と苔段を回って、二段滝の源まで。':'木漏れ日の森から青鏡の淵へ。花の水縁を回り、苔段を登ると、二段滝の源まで歩けます。');
  }else if(citadel){
   document.title='黒燼の居城（フィールド試作） | 鬼哭の花契り';
   const set=(selector,value)=>{const node=document.querySelector(selector);if(node)node.textContent=value;};
   set('header h1','黒燼の居城');
   set('header p','赤い輪の月の下、灰哭の尾根から黒い居城へ。裂け谷は、崩れ鳥居の先に残った石道で渡れます。');
  }else  if(cape){
   document.title='潮風の岬（地形試作） | 鬼哭の花契り';
   const set=(selector,text)=>{document.querySelector(selector).textContent=text;};
   set('header .kicker','鬼哭の花契り　｜　フィールド試作');
   set('header h1','潮風の岬');
   set('header p',study.exclusive?'岬から谷を抜け、湿原を回って風見の高台へ。帰りは北の海沿いを歩けます。':'松の小径を抜け、石標の見晴らしへ。帰りは入り江と潮だまりを回れます。');
   set('#game figcaption','遠くの海が丸く沈む、球面風のフィールド');
   set('.pad-guide p','矢印・WASDにも対応。移動デモ中はパッドで操作を引き継げます。');
   $('scene').setAttribute('aria-label','潮風の岬を緋月たちで歩く');
   document.querySelectorAll('nav + p, [data-mode="both"], details, footer').forEach(node=>node.hidden=true);
  }
 }else if(passFoot){
  const target=$('target');target.add(new Option('雲見峠へ','pass'));target.value='pass';
 }else if(start==='clawCove')$('target').value='skylook';
 testId=start;reset(start,studyIsland?null:requested==='ridgeLow'?RIDGE_ENTRY:passFoot?PASS_APPROACH:null);
 if(combat)fightUI();
 if(groveEnabled){
  document.title='青竹の小径・接敵試作 | 鬼哭の花契り';
  document.querySelector('header h1').textContent='青竹の小径';
  document.querySelector('header p').textContent='竹林を少し進むと、その場で接敵。背景を切り替えずにカメラが緋月の肩越しに寄ります。';
  document.querySelector('#game figcaption').textContent='探索から戦闘へ。同じ3D地形のカメラだけを動かす試作';
  document.querySelectorAll('nav + p, [data-mode="both"], details, footer').forEach(node=>node.hidden=true);
  if(!dolly)status('接敵試作には3D表示が必要です');
  else try{
   foeArt=await loadSusuki();
   battle.textContent='竹林を少し進む';battle.classList.add('grove-start');stage.append(battle);battle.hidden=false;
   const route=study.roads.find(([a,b])=>a==='springGrove'&&b==='springVista');
   battle.onclick=()=>{
    if(groveSeen||!foeArt||grove)return;
    if(encounterNear(p)){enterGrove(performance.now());return;}
    const here=[p.x,p.z],path=[...route[2],marks.springVista.slice(0,2),CLEARING];
    const direct=lineWalk(here,CLEARING),index=path.findIndex((q,i)=>lineWalk(here,q)&&path.slice(i+1).every((v,j)=>lineWalk(path[i+j],v)));
    if(!direct&&index<0){status('小径の入口から試してください');return;}
    begin([{mode:'walk',from:'springGrove',to:'springVista',points:[here,...(direct?[CLEARING]:path.slice(index))]}],'springVista');
   };
   $('reset').textContent='青鏡の淵から';
   $('reset').onclick=()=>{reset('springVista');battle.hidden=false;};
   status('「竹林を少し進む」か、スティックで小径の奥へ');
  }catch(error){console.warn(error);status('敵の画像を読み込めませんでした。');}
 }
 if(start===threshold.arrival){
  $('target').value='eastLake';
  if(new URL(location.href).searchParams.get('via')==='gate'){
   status('新大陸・海風の高台に到着');
   if(!reduce.matches){const veil=$('gateCurtain');veil.classList.add('arriving');requestAnimationFrame(()=>requestAnimationFrame(()=>veil.classList.remove('arriving')));}
  }
 }
 requestAnimationFrame(t=>{prev=t;tick(t);});
}catch(e){console.error(e);status('地図を表示できませんでした。ページを開き直してください。');}
