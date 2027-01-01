import {forestLocalStream} from './forest-dungeon-layout.mjs?v=coastShoulder1';
import {windTerrain,windBridgeAt,bridgeCoordinates,WIND_BRIDGE,WIND_ENTRY,WIND_VILLAGE,WIND_STOPS} from './wind-field-model.mjs?v=coastShoulder1';
import {streamZ as lakeStream,lakeEdge,MIZUCHI_POOL} from './lakeside.mjs?v=lakeInteriorFix1';
import {deepLake,shore as coastEdge} from './overland.mjs?v=boatCameraClear1';
import {fieldShore,fieldBrook} from './northeast-field.mjs?v=lakeInteriorFix1';
import {streamX,bands,paddyGauge} from './world.mjs?v=walkAssist1';
import {CLAY_SPRING} from './clay-layout.mjs?v=caveNetwork1';
import {islandSample} from './hanagasumino-return.mjs?v=inspectReach1';

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const woodland=[[-8,13.3],[-3.7,10.8],[6,-4],[10,-6.7]];
export function acousticMix(p,yaw){
 const dx=streamX(p.z)-p.x,d=Math.abs(dx),wet=Math.max(0,1-d/22);
 let nearest=Infinity,pan=0;
 for(const [x,z] of woodland){
  const dist=Math.hypot(x-p.x,z-p.z);
  if(dist<nearest){nearest=dist;pan=(x-p.x)*Math.cos(yaw)+(z-p.z)*Math.sin(yaw);}
 }
 return {water:.012+.119*wet*wet,insects:.010+.042*Math.max(0,1-nearest/10)**1.55,
         cut:700+1150*wet,waterPan:Math.tanh(dx/7)*Math.cos(yaw)*.74,forestPan:Math.tanh(pan/5)*.51};
}

// Baseline geographical acoustic profile (also used for the recorded mix).
export function acousticZoneMix(zone,p,yaw){
 const near=(distance,r)=>clamp(1-distance/r,0,1);
 const pan=dx=>Math.tanh(dx/7)*Math.cos(yaw)*.72;
 switch(zone){
  case 'valley':return acousticMix(p,yaw);
  case 'field':{
   const b=fieldBrook(p.x,p.z),brook=b.active?near(b.distance,9):0,sea=near(Math.abs(fieldShore(p.x)-p.z),12);
   return {water:.105*brook**2+.038*sea**2,insects:.036*(1-.63*sea),cut:690+850*brook+160*sea,waterPan:brook>sea?pan(b.center-p.x):.24,forestPan:-.21};
  }
  case 'world':{
   const coast=near(Math.abs(coastEdge(p.x,p.z)),10),lake=near(Math.abs(deepLake(p.x,p.z)),8);
   return {water:.048*coast**2+.025*lake**2,insects:.010*(1-.6*coast),cut:600+280*Math.max(coast,lake),waterPan:.12,forestPan:-.10};
  }
  case 'lake':{
   const edge=near(Math.abs(lakeEdge(p.x,p.z)),10),stream=near(Math.abs(lakeStream(p.x)-p.z),9);
   const spring=near(Math.hypot(p.x-MIZUCHI_POOL.x+2.15,p.z-MIZUCHI_POOL.z),10);
   return {water:.048*edge**2+.093*stream**2+.036*spring**2,insects:.018*(1-.6*Math.max(stream,spring)),cut:820+680*stream+320*spring,waterPan:.12,forestPan:-.15};
  }
  case 'woodwork-village':case 'forest-sanctum':return {water:0,insects:.028,cut:810,waterPan:0,forestPan:-.12};
  case 'forest-dungeon':{const d=forestLocalStream(p.x,p.z).d,stream=near(d,9);return {water:.088*stream**2,insects:.026*(1-.4*stream),cut:810+370*stream,waterPan:0,forestPan:-.12};}
  case 'east-port':case 'bridge-village':case 'windfield':{const t=windTerrain(p.x,p.z),sea=windBridgeAt(p)?1:near(Math.abs(t.shore),12);return {water:.055*sea**2,insects:.015*t.forest,cut:740+180*sea,waterPan:.20,forestPan:-.12};}
  case 'earth':case 'earthland':return {water:0,insects:.018,cut:600,waterPan:0,forestPan:.14};
  case 'clay':{
   const spring=near(Math.hypot(p.x-CLAY_SPRING.x,p.z-CLAY_SPRING.z),8);
   return {water:.047*spring**2,insects:0,cut:560+190*spring,waterPan:pan(CLAY_SPRING.x-p.x),forestPan:0};
  }
  case 'tenyo':{
   const water=near(Math.abs(p.x),8);
   return {water:.024+.073*water**2,insects:.005,cut:1180+280*water,waterPan:pan(-p.x),forestPan:.15};
  }
  case 'island':{
   const island=islandSample(p.x,p.z),shore=1-clamp(island.land,0,1),forest=clamp(island.forest,0,1);
   return {water:.055*shore**2,insects:.008+.032*forest,cut:780+220*shore,waterPan:.12,forestPan:-.18};
  }
  default:return {water:0,insects:0,cut:600,waterPan:0,forestPan:0};
 }
}

// Separate recorded loops let the sound follow the physical water and vegetation.
// Values are gain coefficients for the already-quiet Sound files, not generated sound.
export const AMBIENCE_SOURCES=Object.freeze({
 stream:'stream',lake:'lake',surf:'surf',wind:'wind',forest:'forest',paddy:'paddy',cave:'drips',ridgeWind:'ridge-wind',bridgeWind:'bridge-wind'
});
// Wind areas share geography rather than map-specific sound triggers. The
// actual bridge deck and sheltered precincts determine the crossfade weights.
const smooth=(a,b,x)=>{const f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f);};
const bridgeLength=Math.hypot(WIND_BRIDGE.b.x-WIND_BRIDGE.a.x,WIND_BRIDGE.b.z-WIND_BRIDGE.a.z);

export function windAmbienceProfile(p,t){
 const {along,side}=bridgeCoordinates(p);
 const deckDistance=Math.hypot(Math.max(0,-along-WIND_BRIDGE.extend,along-bridgeLength-WIND_BRIDGE.extend),Math.max(0,Math.abs(side)-WIND_BRIDGE.width));
 const bridge=1-smooth(.6,10,deckDistance);
 // Ramp in at the restored-field connection; fade while taking shelter near
 // the teahouse and village. Indoor ambience is already silenced by app.mjs.
 const entry=t.region==='corridor'?smooth(WIND_ENTRY.x-3,WIND_ENTRY.x+12,p.x):t.region==='wind'?1:0;
 const teaCover=1-smooth(2,10,Math.hypot(p.x-186,p.z-118.1));
 const villageCover=1-smooth(2,10,Math.hypot(p.x-WIND_VILLAGE.x,p.z-WIND_VILLAGE.z));
 const shelter=Math.max(teaCover*.57,villageCover*.65);
 return {base:.28*(1-smooth(0,.6,entry))*smooth(10,13,deckDistance),ridge:.68*entry*(1-shelter)*(1-bridge),bridge:.89*bridge,forest:smooth(10,13,deckDistance)};
}
export function recordedAmbienceMix(zone,p,yaw){
 const result=Object.fromEntries(Object.keys(AMBIENCE_SOURCES).map(key=>[key,{gain:0,pan:0}]));
 const near=(distance,r)=>clamp(1-distance/r,0,1),pan=dx=>Math.tanh(dx/7)*Math.cos(yaw)*.72;
 const put=(key,gain,position=0)=>{result[key]={gain:clamp(gain,0,1),pan:clamp(position,-1,1)};};
 switch(zone){
  case 'valley':{
   const base=acousticMix(p,yaw);
   const paddy=Math.max(0,...bands.map(b=>near(Math.max(0,paddyGauge(b,p.x,p.z)-1)*Math.min(b.w,b.h),3)));
   const closest=bands.reduce((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)<Math.hypot(a.x-p.x,a.z-p.z)?b:a);
   put('stream',base.water*6,base.waterPan);put('forest',base.insects*9,base.forestPan);
   put('paddy',.48*paddy*paddy,pan(closest.x-p.x));put('wind',.16);
   break;
  }
  case 'field':{
   const b=fieldBrook(p.x,p.z),brook=b.active?near(b.distance,9):0,sea=near(Math.abs(fieldShore(p.x)-p.z),12);
   put('stream',.82*brook**2,pan(b.center-p.x));put('surf',.73*sea**2,.24);
   put('forest',.27*(1-.68*sea),-.21);put('wind',.28*(1-.3*sea));break;
  }
  case 'world':{
   const coast=near(Math.abs(coastEdge(p.x,p.z)),10),lake=near(Math.abs(deepLake(p.x,p.z)),8);
   put('surf',.72*coast**2,.12);put('lake',.51*lake**2,.12);
   put('wind',.28);put('forest',.14*(1-.6*coast),-.1);break;
  }
  case 'lake':{
   const edge=near(Math.abs(lakeEdge(p.x,p.z)),10),stream=near(Math.abs(lakeStream(p.x)-p.z),9),spring=near(Math.hypot(p.x-MIZUCHI_POOL.x+2.15,p.z-MIZUCHI_POOL.z),10);
   put('lake',.66*edge**2,.12);put('stream',.68*stream**2+.29*spring**2,.12);
   put('forest',.22*(1-.6*Math.max(stream,spring)),-.15);put('wind',.17);break;
  }
  case 'woodwork-village':return {water:0,insects:.028,cut:810,waterPan:0,forestPan:-.12};
  case 'forest-sanctum':put('forest',.25,-.12);put('wind',.12);break;
  case 'forest-dungeon':{const stream=near(forestLocalStream(p.x,p.z).d,9);put('stream',.68*stream**2,.12);put('forest',.25*(1-.4*stream),-.12);put('wind',.12);break;}
  case 'east-port':case 'bridge-village':case 'windfield':{
   const t=windTerrain(p.x,p.z),w=windAmbienceProfile(p,t),sea=Math.max(w.bridge/.89,near(Math.abs(t.shore),12));
   // The wind direction matches the coastal tree motion. Mix a broad stereo
   // field with only a slight bias, never a hard left/right gust in headphones.
   const windPan=clamp((.94*Math.cos(yaw)-.342*Math.sin(yaw))*.16,-.16,.16);
   put('surf',.72*sea**2,.20);put('wind',w.base);
   put('ridgeWind',w.ridge,windPan);put('bridgeWind',w.bridge,windPan);
   put('forest',.20*t.forest*w.forest,-.12);break;
  }
  case 'earth':case 'earthland':put('wind',.23);put('forest',.15,.14);break;
  case 'clay':{
   const spring=near(Math.hypot(p.x-CLAY_SPRING.x,p.z-CLAY_SPRING.z),8);
   put('cave',.12+.76*spring**2,pan(CLAY_SPRING.x-p.x));break;
  }
  case 'tenyo':{
   const water=near(Math.abs(p.x),8);put('lake',.18+.43*water**2,pan(-p.x));put('wind',.08);put('forest',.045,.15);break;
  }
  case 'island':{
   const island=islandSample(p.x,p.z),shore=1-clamp(island.land,0,1),forest=clamp(island.forest,0,1);
   put('surf',.70*shore**2,.12);put('wind',.23);put('forest',.09+.37*forest,-.18);break;
  }
 }
 // Keep the three strongest sources only, with a common gain budget.
 // Sources entering/leaving this set fade rather than jumping, even on a map boundary.
 const ranked=Object.entries(result).sort((a,b)=>b[1].gain-a[1].gain);
 for(const [,layer] of ranked.slice(3))layer.gain=0;
 const total=ranked.reduce((sum,[,l])=>sum+l.gain,0),scale=total>1.3?1.3/total:1;
 for(const layer of Object.values(result))layer.gain*=scale;
 return result;
}

export function ambience(withInsects=true,buttons=[]){
 const preference='hanachigiri-ambience-enabled';
 let ctx,enabled=false;
 try{enabled=localStorage.getItem(preference)==='on';}catch{}
 const active=new Map(),pending=new Map(),retryAt=new Map();
 let wanted=new Map(),lastUpdate=-Infinity,lastZone,lastVolume;
 const maxLayers=3;
 function retire(key){
  const node=active.get(key);if(!node)return;
  active.delete(key);
  const now=ctx.currentTime;
  if(ctx.state!=='running'){node.source.stop(now);return;}
  node.gain.gain.cancelScheduledValues(now);
  node.gain.gain.setTargetAtTime(0,now,.075);
  node.source.stop(now+.38);
 }
 function silence(){
  lastUpdate=-Infinity;wanted.clear();
  for(const [key,request] of pending){request.abort();pending.delete(key);}
  for(const key of active.keys())retire(key);
 }

 function setMix(node,layer){
  const now=ctx.currentTime;
  node.gain.gain.setTargetAtTime(layer.gain,now,.19);
  node.pan?.pan.setTargetAtTime(layer.pan,now,.23);
 }
 async function makeLoop(key){
  if(pending.has(key)||active.has(key)||performance.now()<(retryAt.get(key)??0))return;
  const request=new AbortController();pending.set(key,request);
  try{
   const url=new URL('./assets/ambience/'+AMBIENCE_SOURCES[key]+'.mp3?v='+(['ridgeWind','bridgeWind'].includes(key)?'windSound1':'natureVictory1'),import.meta.url);
   const response=await fetch(url,{signal:request.signal});
   if(!response.ok)throw Error('Ambience HTTP '+response.status);
   const buffer=await ctx.decodeAudioData(await response.arrayBuffer());
   const layer=wanted.get(key);
   if(request.signal.aborted||!enabled||document.hidden||ctx.state!=='running'||!layer||active.size>=maxLayers)return;
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
   const gain=ctx.createGain();gain.gain.value=0;
   const pan=ctx.createStereoPanner?.();
   source.connect(gain);
   if(pan){gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
   source.onended=()=>{source.disconnect();gain.disconnect();pan?.disconnect();if(active.get(key)?.source===source)active.delete(key);};
   const node={source,gain,pan};active.set(key,node);
   source.start();setMix(node,layer);retryAt.delete(key);
  }catch(error){
   if(!request.signal.aborted){retryAt.set(key,performance.now()+10000);console.warn('Ambience:',key,error);}
  }finally{if(pending.get(key)===request)pending.delete(key);}
 }
 function unlock(){
  if(!enabled||document.hidden)return;
  const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
  if(!Audio)return;
  try{
   if(!ctx){
    ctx=new Audio();
    ctx.onstatechange=()=>{if(ctx.state!=='running')silence();};
   }
   // Call resume directly in the user gesture. A pending or rejected resume
   // must never block toggles or change the saved preference.
   if(ctx.state!=='running')void ctx.resume().catch(()=>{});
  }catch{}
 }
 function toggle(){
  enabled=!enabled;
  try{localStorage.setItem(preference,enabled?'on':'off');}catch{}
  if(enabled)unlock();
  else silence();
  return enabled;
 }
 function gesture(event){if(!buttons.some(button=>button.contains(event.target)))unlock();}
 document.addEventListener('click',gesture,true);
 document.addEventListener('keydown',gesture,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else unlock();});
 function update(p,yaw,opened,t,zone,volume=1){
  if(!enabled||!ctx||document.hidden||ctx.state!=='running')return;
  const now=ctx.currentTime;
  // Spatial mixing need not run at the rendering frame rate. Zone/volume changes are immediate.
  if(zone===lastZone&&volume===lastVolume&&now-lastUpdate<.085)return;
  lastUpdate=now;lastZone=zone;lastVolume=volume;
  const mix=recordedAmbienceMix(zone,p,yaw);
  wanted=new Map(Object.entries(mix).filter(([key,layer])=>(withInsects||!['forest','paddy'].includes(key))&&layer.gain>(active.has(key)?.004:.007)).map(([key,layer])=>[key,{...layer,gain:layer.gain*clamp(volume,0,1)}]));
  for(const [key,request] of pending)if(!wanted.has(key)){request.abort();pending.delete(key);}
  for(const [key,node] of active){if(!wanted.has(key))retire(key);else setMix(node,wanted.get(key));}
  for(const key of wanted.keys())if(!active.has(key)&&!pending.has(key))void makeLoop(key);
 }
 return {toggle,update,silence,get enabled(){return enabled;}};
}
