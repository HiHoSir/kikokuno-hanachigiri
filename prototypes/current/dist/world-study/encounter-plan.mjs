import {X,Z,fromWorld,walkable,lineWalk,support} from './model.mjs?v=ridge-rebuild1';
import {actorGround} from './landform.mjs?v=ridge-rebuild1';
export const zones={
 gateArrival:{at:[95.38,17.00],foe:[95.412,15.623],name:'海風の高台',camera:[25,.67,.18,.64,-.36],sky:[[105,157,189],[201,215,201]],mist:[171,191,177]},
 field:{at:[29.85,25.55],foe:[31.136,24.835],name:'花渡り野',camera:[15,.67,.18,.54,-.59],sky:[[111,155,179],[210,217,185]],mist:[168,190,158]},
 ice:{at:[31.39,12.21],foe:[32.512,12.117],name:'雪原と凍湖',camera:[20,.67,.18,.39,-.59],sky:[[113,155,182],[216,227,221]],mist:[186,207,212]},
 dunes:{at:[58.52,22.70],foe:[60.015,21.734],name:'風紋の砂漠',camera:[24,.67,.18,.61,-.52],sky:[[123,161,173],[240,217,173]],mist:[205,176,133]},
};
const dist=(p,q)=>Math.hypot(p.x-q[0],p.z-q[1]);
export function nearestZone(p,radius=3.5,table=zones){
 return Object.entries(table).find(([,q])=>dist(p,q.at)<radius)??null;
}
export function encounterAt(p,table=zones){
 const picked=nearestZone(p,table===zones ? .20 : .00001,table);if(!picked)return null;
 const [id,zone]=picked;
 if(!walkable(p.x,p.z)||!walkable(...zone.foe))return null;
 const toPoint=(x,z)=>({x:X(x),z:Z(z),foot:actorGround(x,z,support(x,z))});
 return {id,zone,hero:toPoint(p.x,p.z),foe:toPoint(...zone.foe)};
}
export function demoLeg(p,id,table=zones){
 const q=table[id]?.at;
 if(!q||dist(p,q)>(table===skyZones&&id==='gateArrival'?5.2:3.5)||!lineWalk([p.x,p.z],q))return null;
 return {mode:'walk',from:id,to:id,points:[[p.x,p.z],q]};
}
export function cleared(p,event){return !event||dist(p,event.zone.at)>.45;}
// Measured in the same world units as terrain elevations, not screen pixels.
export const SUBJECTS=Object.freeze({
 hero:Object.freeze({height:.218,shadow:.046}),
 foe:Object.freeze({height:.221,shadow:.082}),
});
export const SKY_CAMERAS=[
 [5,1.06,.24,.205,-.48,true],[6,1.02,-.28,.228,.48,true],
 [1,1.13,.27,.30,-.53,true],[1,1.13,-.27,.30,.53,true],
 [-2,1.16,.40,.38,-.63,true],[-2,1.16,-.40,.38,.63,true],
 [-4,1.08,.36,.40,-.70,true],[-4,1.08,-.36,.40,.70,true],
 [-4,1.35,.37,.44,-.81,true],[-4,1.35,-.37,.44,.81,true],
 [0,.90,.39,.36,-.79,true],[0,.90,-.39,.36,.79,true],
 [3,.82,.45,.44,-.89,true],[3,.82,-.45,.44,.89,true],
];
export const skyZones={
 gateArrival:{...zones.gateArrival,at:[95.28,13.65],foe:[94.013,14.050],camera:SKY_CAMERAS[10]},
 field:{...zones.field,foe:[31.089,26.429],camera:SKY_CAMERAS[3]},
 ice:{...zones.ice,foe:[32.018,11.050],camera:SKY_CAMERAS[1]},
 dunes:{...zones.dunes,camera:SKY_CAMERAS[0]},
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function cameraFor(event,w=660,h=420,tune=event.zone.camera??[]){
 const [pitch=19,r=.69,lateral=.18,rise=.37,offset=.09,openSky=false,wide=1.0]=tune;
 const p=event.hero,a=Math.PI*pitch/180, yaw=Math.atan2(event.foe.x-p.x,-(event.foe.z-p.z))+offset;
 const s=Math.sin(yaw),c=Math.cos(yaw),ca=Math.cos(a),sa=Math.sin(a);
 const side=[c,0,s],up=[s*sa,ca,-c*sa],forward=[s*ca,-sa,-c*ca];
 const ex=p.x-s*r+c*lateral,ez=p.z+c*r+s*lateral;
 const [x,z]=fromWorld(ex,ez);
 const ground=actorGround(x,z,support(x,z));
 const ey=Math.max(p.foot+rise,ground+(openSky?.145:.23)),eye=[ex,ey,ez],near=.16,groundLift=.003;
 function local(x,y,z){const d=[x-ex,y-ey,z-ez];return [dot(d,side),dot(d,up),dot(d,forward)];}
 const target=Object.keys(SUBJECTS).map(k=>{
  const p=event[k];
  const lo=local(p.x,p.foot+groundLift,p.z),hi=local(p.x,p.foot+SUBJECTS[k].height,p.z);
  return {x:lo[0]/lo[2],foot:-lo[1]/lo[2],top:-hi[1]/hi[2]};
 });
 const lower=Math.max(...target.map(q=>q.foot)),upper=Math.min(...target.map(q=>q.top));
 const f=Math.min(w*(openSky?wide:1.30),(h*(openSky?.59:.74))/(lower-upper));
 const center=[w*.485-f*(target[0].x+target[1].x)*.5,h*(openSky?.89:.874)-f*lower];
 function lens([x,y,z]){return [center[0]+f*x/z,center[1]-f*y/z,1/z];}
 return {eye,f,center,near,groundLift,openSky,forward,side,up,local,lens,project:(...q)=>lens(local(...q))};
}
