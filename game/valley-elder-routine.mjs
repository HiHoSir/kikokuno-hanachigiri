// Story-aware routines for the two approved Sawane residents. Every segment
// follows the existing ground; we never teleport an actor between work spots.
const point=(x,z,action='walk',wait=0,yaw=null)=>Object.freeze({x,z,action,wait,yaw});
function routine(speed,initialWait,route){return Object.freeze({speed,initialWait,route:Object.freeze(route)});}
export const ELDER_ROUTINES=Object.freeze({
 farmer:routine(.31,3.5,[
  point(8.95,-4,'rest',6,1.32),point(8.25,-4.3),point(8.05,-5.6),point(7.5,-6.2),point(5.2,-7),
  point(3.5,-8.35),point(1.8,-8.5),point(.18,-8.95,'inspect',9,Math.PI),
  point(-2.22,-8.94),point(-2.22,-9.35,'harvest',18,Math.PI),point(-2.22,-8.94),point(.18,-8.95),point(1.8,-8.5),
  point(3.5,-8.35),point(5.2,-7),point(7.5,-6.2),point(8.05,-5.6),point(8.25,-4.3)
 ]),
 host:routine(.25,13,[
  point(6.85,-7.4,'rest',15,-.18),point(6.55,-7.80),point(5.95,-7.88),
  point(5.70,-7.87,'rest',12,2.20),point(5.95,-7.88),point(6.55,-7.80)
 ])
});
export function createElderRoutine(id,[x,z,yaw]){
 const config=ELDER_ROUTINES[id];return {id,config,x,z,yaw,goal:1,wait:config.initialWait,travel:0,phase:0,action:'rest',workTime:0};
}
const angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const limit=(x,n)=>Math.max(-n,Math.min(n,x));
export const elderRoutineEnabled=(s,context={})=>context.gateStory==='helped'&&context.thanked===true&&
   (s.id==='farmer'?['heard','examined'].includes(context.teaState):context.teaState==='examined');
export function stepElderRoutine(s,seconds,hero,context={},canStep=()=>true){
 s.travel=0;
 if(!elderRoutineEnabled(s,context)||context.paused)return s;
 const dt=Math.max(0,Math.min(.085,seconds));if(!dt)return s;
 if(s.wait>0){s.wait=Math.max(0,s.wait-dt);s.workTime+=dt;return s;}
 if(hero&&Math.hypot(s.x-hero.x,s.z-hero.z)<.95){return s;}
 const q=s.config.route[s.goal],dx=q.x-s.x,dz=q.z-s.z,d=Math.hypot(dx,dz);
 if(d<.0001){
  if(q.yaw!==null){const a=angle(q.yaw,s.yaw);s.yaw+=limit(a,dt*3.5);if(Math.abs(a)>.06)return s;}
  s.goal=(s.goal+1)%s.config.route.length;s.wait=q.wait;s.action=q.action==='walk'?'rest':q.action;s.workTime=0;return s;
 }
 const desired=Math.atan2(dx,dz),turn=angle(desired,s.yaw);s.yaw+=limit(turn,dt*3.5);
 if(Math.abs(turn)>.02){s.action='rest';return s;}
 s.yaw=desired; // walking basis exactly matches the planted-foot clip
 const meters=Math.min(d,s.config.speed*dt),next={x:s.x+dx/d*meters,z:s.z+dz/d*meters};
 if((hero&&Math.hypot(next.x-hero.x,next.z-hero.z)<.90)||!canStep(s,next)){s.action='rest';return s;}
 Object.assign(s,next);s.action='walk';s.travel=meters;s.phase=(s.phase+meters/.46)%1;return s;
}
