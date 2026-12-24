import {streamZ as lakeStream,lakeEdge,MIZUCHI_POOL} from './lakeside.mjs?v=contactLine1';
import {deepLake,shore as coastEdge} from './overland.mjs?v=fieldSkyView1';
import {fieldShore} from './northeast-field.mjs?v=contactLine1';
import {streamX} from './world.mjs';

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

// Small groups of stridulations separated by irregular pauses rather than a steady tonal loop.
export function chirpSamples(rate,variation=0){
 const buffer=new Float32Array(rate*17);
 const calls=variation?[.72,3.27,5.8,9.06,13.1,14.56]:[.18,2.31,4.82,7.14,7.92,11.45,15.2];
 for(const [i,start] of calls.entries()){
  const count=2+(i+variation)%3;
  for(let j=0;j<count;j++){
   const startAt=Math.floor((start+j*(.060+.003*i))*rate);
   const dur=.035+.004*((i+j)%3);
   const speed=(variation?3370:2620)+(i%3)*130+j*32;
   for(let n=0;n<dur*rate;n++){
    const t=n/rate,u=t/dur,env=(Math.sin(Math.PI*u)**2)*(.76+.24*Math.sin(2*Math.PI*(70+j*6)*t));
    const phase=2*Math.PI*(speed*t+770*t*t);
    buffer[startAt+n]=env*(.71*Math.sin(phase)+.15*Math.sin(phase*1.14)+.08*Math.sin(phase*1.72));
   }
  }
 }
 return buffer;
}

export function ambience(withInsects=true){
 let ctx,flow,side,low,chorus=[],enabled=false;
 function silence(){
  if(!ctx)return;
  for(const node of [flow,...chorus.map(x=>x.gain)])node.gain.setTargetAtTime(0,ctx.currentTime,.075);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
 function loop(samples,hpHz,lpHz){
  const buf=ctx.createBuffer(1,samples.length,ctx.sampleRate);buf.getChannelData(0).set(samples);
  const source=ctx.createBufferSource();source.buffer=buf;source.loop=true;
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=hpHz;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=lpHz;
  const gain=ctx.createGain();gain.gain.value=0;const pan=ctx.createStereoPanner?.();
  source.connect(hp);hp.connect(lp);lp.connect(gain);
  if(pan){gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
  source.start();return {source,lp,gain,pan};
 }
 async function toggle(){
  if(enabled){enabled=false;silence();return false;}
  const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
  if(!Audio)return false;
  try{
   if(!ctx){
    ctx=new Audio();
    const n=ctx.sampleRate*5,a=new Float32Array(n);let r=0,seed=971,prev=0;
    for(let i=0;i<n;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;r=(seed/2147483648)-1;prev=.892*prev+.108*r;
     a[i]=(prev*.55+r*.27)*(.77+.105*Math.sin(i/n*4*Math.PI)+.08*Math.cos(i/n*6*Math.PI));
    }
    // Taper the loop to a common zero crossing.
    for(let i=0;i<300;i++){const t=i/300;a[i]*=t;a[n-1-i]*=t;}
    const water=loop(a,170,1550);flow=water.gain;low=water.lp;side=water.pan;
    if(withInsects)chorus=[loop(chirpSamples(ctx.sampleRate),1700,5900),loop(chirpSamples(ctx.sampleRate,1),2100,6400)];
   }
   await ctx.resume();enabled=ctx.state==='running';
  }catch{enabled=false;}
  return enabled;
 }
 function update(p,yaw,opened,t,zone,volume=1){
  if(!enabled||!ctx||document.hidden)return;
  const shore=clamp(1-Math.abs(fieldShore(p.x)-p.z)/14,0,1);
  const water=zone==='lake'?clamp(1-Math.min(Math.abs(lakeEdge(p.x,p.z)),Math.abs(lakeStream(p.x)-p.z))/10,0,1):zone==='world'?clamp(1-Math.min(Math.abs(coastEdge(p.x,p.z)),Math.abs(deepLake(p.x,p.z)))/11,0,1):null;
  const mix=zone==='clay'?{water:0,insects:0,cut:550,waterPan:0,forestPan:0}:(zone==='earth'||zone==='earthland')?{water:0,insects:.024,cut:600,waterPan:0,forestPan:.14}:zone==='tenyo'?{water:.036+.077*clamp((4-p.z)/15,0,1),insects:.021,cut:1270,waterPan:0,forestPan:.15}:water!==null?{water:.008+water**2*.078,insects:.026,cut:680+620*water,waterPan:.12,forestPan:-.15}:zone==='field'?{water:.008+shore*shore*.058,insects:.026,cut:610+450*shore,waterPan:.24,forestPan:-.14}:acousticMix(p,yaw),now=ctx.currentTime;
  if(zone==='lake'){const spring=clamp(1-Math.hypot(p.x-MIZUCHI_POOL.x+2.15,p.z-MIZUCHI_POOL.z)/10,0,1);mix.water+=spring*.026;mix.cut+=spring*320;mix.insects*=1-.35*spring;}
  flow.gain.setTargetAtTime(mix.water*volume*(1+.08*Math.sin(t*.9)),now,.19);
  low.frequency.setTargetAtTime(mix.cut+(opened?100:0),now,.32);
  side?.pan.setTargetAtTime(mix.waterPan,now,.23);
  for(const [i,node] of chorus.entries()){
   node.gain.gain.setTargetAtTime((i?.56:.92)*mix.insects*volume*(.91+.09*Math.cos(t*.4+i)),now,.23);
   node.pan?.pan.setTargetAtTime(clamp(mix.forestPan+(i?.17:-.19),-1,1),now,.23);
  }
 }
 return {toggle,update};
}
