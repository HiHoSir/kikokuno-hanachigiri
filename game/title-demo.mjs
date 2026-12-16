// A non-interactive landscape reel in world space; no hero, story, or save mutations.
const shots=[
 {id:'brook',zone:'valley',from:0,to:9,eye:[11.4,3.7,6.5],pan:[.58,.36,-1.65],focus:[14.25,2.45,-5.6],listen:[13.1,.1]},
 {id:'terraces',zone:'valley',from:9,to:19,eye:[-1.5,7.5,12.4],pan:[-.95,-.38,-1.35],focus:[-7.3,1.85,-5.7],listen:[-6.8,8.5]},
 {id:'lake',zone:'lake',from:19,to:29,eye:[7.0,6.7,-15.4],pan:[1.5,-.48,-1.5],focus:[12.2,.95,-31.8],listen:[1.6,-27]},
];
export const TITLE_DEMO_DURATION=shots.at(-1).to;
const clamp=n=>Math.max(0,Math.min(1,n)),smooth=n=>{const x=clamp(n);return x*x*(3-2*x);};
export function sampleTitleDemo(sec,aspect,still=false){
 const t=still?4:((sec%TITLE_DEMO_DURATION)+TITLE_DEMO_DURATION)%TITLE_DEMO_DURATION;
 const shot=shots.find(s=>t<s.to);
 const u=smooth((t-shot.from)/(shot.to-shot.from)),portrait=clamp((1-aspect)/.55);
 const eye=shot.eye.map((n,i)=>n+shot.pan[i]*u+(i===2?portrait*.70:0));
 const focus=shot.focus.slice();
 const fade=still?0:Math.max(1-smooth((t-shot.from)/.9),1-smooth((shot.to-t)/.9));
 const [x,z]=shot.listen;
 return {id:shot.id,zone:shot.zone,eye,focus,fade,fov:48+portrait*17,listen:{x,z},yaw:Math.atan2(focus[0]-eye[0],eye[2]-focus[2])};
}
