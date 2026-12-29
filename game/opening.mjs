import {fixedPose,compass} from './fixed-view.mjs?v=walkAssist1';
import {spawn,shrine} from './world.mjs?v=walkAssist1';
import {foundations} from './foundation.mjs?v=walkAssist1';
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
const ease=x=>x*x*(3-2*x);
export const mirrorFace=Object.freeze([shrine.x,foundations.shrine.top+.713,foundations.shrine.front-.153]);
export const openingDuration=22;
const mark=[shrine.x,16.77], bend=[-8.69,16.73], finish=[spawn.x,spawn.z];
function cubic(points,u){
 const v=1-u;
 return points[0].map((_,i)=>v*v*v*points[0][i]+3*v*v*u*points[1][i]+3*v*u*u*points[2][i]+u*u*u*points[3][i]);
}
// Give the plinth a wide berth, then turn onto the playable path at its real angle.
const segments=[
 [mark,[-9.95,16.77],[-8.88,16.90],bend],
 [bend,[-8.50,16.56],[finish[0]-Math.sin(compass)*.82,finish[1]+Math.cos(compass)*.82],finish],
];
let length=0;
const track=[{distance:0,p:mark}];
for(const points of segments)for(let k=1;k<=48;k++){
 const p=cubic(points,k/48),prev=track.at(-1).p;
 length+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);track.push({distance:length,p});
}
const walkStart=16.05;
function arrivalAt(t){
 const ramp=.25, clock=Math.max(0,t-walkStart);
 const elapsed=clock>=ramp?clock-ramp/2:clock*clock/(2*ramp);
 const remaining=(length/1.15)-elapsed,dist=remaining>=ramp*.5?elapsed*1.15:
  length-Math.max(0,remaining+ramp*.5)**2/(2*ramp)*1.15;
 const d=Math.min(length,Math.max(0,dist));
 const heading=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
 const reveal=ease(clamp((t-14.36)/.97));
 if(d===length)return {x:spawn.x,z:spawn.z,d,reveal,walking:false,bearing:compass};
 if(d<=0)return {x:mark[0],z:mark[1],d:0,reveal,walking:false,bearing:.88};
 const i=track.findIndex(k=>k.distance>=d),a=track[i-1],b=track[i];
 const [x,z]=blend(a.p,b.p,(d-a.distance)/(b.distance-a.distance));
 const tangent=heading(track[Math.max(0,i-2)].p,track[Math.min(i+2,track.length-1)].p);
 return {x,z,d,reveal,walking:true,bearing:mix(.88,tangent,ease(clamp(d/.30)))};
}
const shots=[
 {id:'brook',from:0,to:5.2,eye:[11.4,3.7,6.5],pan:[.53,.36,-1.43],focus:[14.25,2.4,-5.6],line:'天妖の社の水上門をくぐった、その先で。'},
 {id:'fields',from:5.2,to:10.8,eye:[-1.5,7.5,12.4],pan:[-.82,-.38,-1.28],focus:[-7.3,1.85,-5.7],line:''},
 {id:'mirror',from:10.8,to:14.2,eye:[-8.32,1.34,19.82],pan:[-.11,-.10,-.19],focus:mirrorFace,line:''},
 {id:'arrival',from:14.2,to:22,eye:[-8.43,1.24,19.63],focus:mirrorFace,line:'緋月「……水の音。こっちから聞こえる」'},
];
export function sampleOpening(t,aspect){
 const shot=shots.find(s=>t<s.to)??shots.at(-1);
 const u=clamp((t-shot.from)/(shot.to-shot.from)), last=shot.id==='arrival',play=fixedPose(spawn,aspect);
 const narrow=aspect<.76?.47:0;
 const cam=shot.eye.map((n,i)=>n+(shot.pan?.[i]??0)*ease(u)+(i===2?narrow:0));
 const arrival=last?arrivalAt(t):null;
 const follow=last?ease(clamp((t-17.2)/4.48)):0;
 const focusOnArrival=last?ease(clamp((t-13.98)/1.35)):0;
 const target=last?blend(shot.focus,[arrival.x,.62,arrival.z],focusOnArrival):shot.focus;
 const eye=follow===1?play.eye:blend(cam,play.eye,follow),focus=follow===1?play.focus:blend(target,play.focus,follow);
 // Keep the camera continuous through the transfer, not hidden by a cut or a flash.
 const fade=Math.max(0,last?0:1-(t-shot.from)/.77,t<10.8?1-(shot.to-t)/.54:0);
 const portal=ease(clamp((t-11.56)/2.25))*(1-ease(clamp((t-15.12)/2.04)));
 return {id:shot.id,showHero:last&&arrival.reveal>0,arrival,portal,eye,focus,fade:clamp(fade),finished:t>=openingDuration,
  line:(last?(t>15.38&&t<18.1):(u>.24&&u<.96))?shot.line:'',title:shot.id==='fields'&&u>.20&&u<.87};
}

// A title button can become available before all model assets finish loading.
// Keep exactly one chosen action and execute it when the engine is ready.
export function createOpeningLaunchGate(isReady,onPending=()=>{}){
 let next=null;
 return {
  request(action){
   if(next)return 'pending';
   if(!isReady()){next=action;onPending();return 'queued';}
   action();return 'launched';
  },
  flush(){if(!next||!isReady())return false;const action=next;next=null;action();return true;}
 };
}
