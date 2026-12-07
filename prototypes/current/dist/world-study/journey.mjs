import {poolY,fallsLine,basinAt} from './skybasin.mjs?v=basin1';
import {lands,marks} from './world-data.mjs?v=fieldparity1';
import {coast,SEA,clamp} from './model.mjs?v=fieldparity1';
export const discoveries={
 windbridge:{title:'風鳴き橋',line:'板の下は海。橋の向こうに、島の輪郭が見えてくる。'},
 skylook:{title:'空鏡の淵',line:'崖の輪の内側に滝と碧い水。淵の西へ回ると水際まで降りられる。'},
 skyledge:{title:'潮洞の棚',line:'滝音が遠くなる南の棚。尾根へ戻る細道が続いている。'},
 clawRim:{title:'鬼の爪痕',line:'鬼と人が争った地。見晴らしからは、台地を裂く三筋の谷が見える。'},
 clawStone:{title:'鬼と人の鎮め碑',line:'谷底に色の違う二つの石が並ぶ。どちらの前にも小さな草花が生えている。'},
 mossTop:{title:'潮見の櫓',line:'雫森の島の高台。杉の間から、渡ってきた海が見える。'},
 mossLake:{title:'鏡苔の沼',line:'苔川から枝道を曲がると、風の静かな湿地に出る。'},
 windHill:{title:'風渡りの丘',line:'大陸の風が草を渡り、遠くに雪の山並みが見える。'},
 desertRuins:{title:'風紋の遺跡',line:'砂丘を回り込むと、砂に埋もれかけた石門がある。'},
 tideBeach:{title:'碧潮の浜',line:'南の群島。浅瀬の色が沖へ向かって変わっていく。'}
};
export function discoverAt(p,dist=1.06){
 let near='',d=dist;
 for(const id of Object.keys(discoveries)){
  const [x,z]=marks[id],a=Math.hypot(p.x-x,p.z-z);
  if(a<d){d=a;near=id;}
 }
 return near;
}
const fract=x=>x-Math.floor(x);
const coastZones=['main','moss','south','reef','east','skybasin'];
// Surf breaks follow the coastline's local tangent. Skip pebbles and overlapping shore pieces.
export function swash(){
 const a=[];
 for(const id of coastZones){
  const b=lands[id];
  for(let i=0;i<b.length;i++){
   const [x,z]=b[i],[u,v]=b[(i+1)%b.length],dx=u-x,dz=v-z,l=Math.hypot(dx,dz);
   if(l<.7)continue;
   const k=Math.ceil(l/1.2);
   for(let j=0;j<k;j++){
    const t=(j+.45)/k,x0=x+dx*t,z0=z+dz*t,nx=-dz/l,nz=dx/l;
    const s=coast(x0+nx*.48,z0+nz*.48).d<coast(x0-nx*.48,z0-nz*.48).d?1:-1;
    const [a0,b0]=[nx*s,nz*s],near=coast(x0+a0*.46,z0+b0*.46).d;
    if(near>-.12)continue;
    a.push({x:x0,z:z0,nx:a0,nz:b0,tx:dx/l,tz:dz/l,phase:fract(Math.sin(i*18.12+j*39.16)*7119),len:.24+(i%5)*.08});
   }
  }
 }
 return a;
}
const foam=swash();
const swamp=[];
for(let i=0;i<19;i++){
 const a=i*2.399,r=Math.sqrt(i/19)*.78;
 swamp.push([11.6+Math.cos(a)*r,52.3+Math.sin(a)*r*.83]);
}
const hash=(i,j)=>fract(Math.sin(i*67.81+j*329.67)*16657.42);
// Animated spray is anchored to the fall's real bottom, not drawn over the character.
export function basinEffects(g,at,focus,time,visible){
 if(Math.hypot(focus.x-117.5,focus.z-40.9)>17)return;
 const tail=fallsLine.at(-1),x0=tail[0],z0=tail[1];
 for(let i=0;i<32;i++){
  const f=fract(time*(.69+hash(i,5)*.46)+hash(i,4)),k=f*(fallsLine.length-1),j=Math.min(fallsLine.length-2,Math.floor(k)),t=k-j;
  const [a,b,y]=fallsLine[j],[u,v,h]=fallsLine[j+1],x=a+(u-a)*t+(hash(i,2)-.5)*.63,z=b+(v-b)*t,y0=y+(h-y)*t+.018;
  if(!visible(x,z,y0))continue;
  const p=at(x,z,y0);g.fillStyle='rgba(232,249,234,'+(.19+.48*hash(i,7))+')';
  g.fillRect(p[0],p[1],.8+hash(i,1)*1.17,1.0+hash(i,8)*2.6);
 }
 for(let i=0;i<36;i++){
  const f=fract(time*(.42+hash(i,3)*.63)+hash(i,7)),angle=hash(i,10)*6.283;
  const ring=(.07+.64*f)*(1.0+hash(i,2)*.30);
  const x=x0+Math.cos(angle)*ring,z=z0+Math.sin(angle)*ring*.70,y=poolY+.029+.135*Math.sin(f*Math.PI)*(hash(i,6)*.6+.5);
  if(basinAt(x,z)>.735||!visible(x,z,y))continue;
  const p=at(x,z,y);
  g.fillStyle='rgba(222,243,231,'+((1-f)*(.20+hash(i,8)*.55))+')';
  g.fillRect(p[0],p[1],1.0+hash(i,3)*2.2,1.0+hash(i,6)*1.8);
 }
 for(let i=0;i<7;i++){
  const u=fract(i/7+time*.26),r=.11+u*.79;g.beginPath();let started=false;
  for(let j=0;j<16;j++){
   const a=.38+j*.267,x=x0+Math.cos(a)*r,z=z0+.16+Math.sin(a)*r*.75,y=poolY+.016;
   if(basinAt(x,z)>.718||!visible(x,z,y)){started=false;continue;}
   const p=at(x,z,y);if(!started){g.moveTo(...p.slice(0,2));started=true;}else g.lineTo(...p.slice(0,2));
  }
  g.strokeStyle='rgba(187,232,215,'+(.36*(1-u)**1.65)+')';g.lineWidth=.92;g.stroke();
 }
}

export function paintJourney(g,at,focus,time,still){
 const t=still?0:time;
 for(const r of foam){
  if(Math.abs(r.x-focus.x)>31||Math.abs(r.z-focus.z)>19)continue;
  const k=fract(r.phase+t*.25),wave=.60-k*.29;
  const x=r.x+r.nx*wave,z=r.z+r.nz*wave;
  if(coast(x,z).d>-.10)continue;
  const p=at(x-r.tx*r.len,z-r.tz*r.len,SEA+.009),q=at(x+r.tx*r.len,z+r.tz*r.len,SEA+.009);
  g.strokeStyle='rgba(214,242,222,'+(.34*Math.sin(k*Math.PI)**1.5)+')';g.lineWidth=.95;
  g.beginPath();g.moveTo(p[0],p[1]);g.quadraticCurveTo((p[0]+q[0])*.5,(p[1]+q[1])*.5+.65,q[0],q[1]);g.stroke();
 }
 // Screen-space weather only when looking at the corresponding part of the 3D world.
 if(Math.hypot(focus.x-11.8,focus.z-52.2)<17){
  for(const [i,[x,z]] of swamp.entries()){
   const k=.5+.5*Math.sin(t*.92+i*2.61);
   const [a,b]=at(x+Math.sin(t*.52+i)*.08,z,.092);
   g.fillStyle='rgba(189,215,172,'+(.10+.32*k*k)+')';g.fillRect(a,b,1.4+k*2,.72);
  }
 }
 const snow=clamp((15.2-focus.z)/5.2)*clamp((39.4-focus.x)/9)*clamp((focus.x-20.5)/8);
 const sand=clamp((focus.x-49.4)/5.0)*clamp((65.1-focus.x)/4.2)*clamp((focus.z-14.3)/3.4)*clamp((28.7-focus.z)/4.5);
 if(snow>.06)for(let i=0;i<49;i++){
  const speed=16+hash(i,4)*23,x=fract(hash(i,3)+t*speed/660)*660,y=fract(hash(i,6)+t*(17+hash(i,9)*22)/420)*420;
  g.fillStyle='rgba(240,250,246,'+(snow*(.28+hash(i,7)*.46))+')';g.fillRect(x,y,.7+hash(i,1)*1.4,.75+hash(i,2)*1.3);
 }
 if(sand>.06)for(let i=0;i<57;i++){
  const x=fract(hash(i,7)+t*(.050+hash(i,4)*.09))*660,y=fract(hash(i,6)+t*.016)*420;
  const a=(.14+.18*Math.sin(i+t)**2)*sand;
  g.fillStyle='rgba(254,217,139,'+a+')';g.fillRect(x,y,2+hash(i,2)*5,.65);
 }
 if(focus.ship&&!still){
  // Two distant seabirds move independently of the boat's wake.
  for(let i=0;i<3;i++){
   const x=fract(.2+i*.11+t*.07)*660,z=98+i*13+Math.sin(t+i)*9,flap=.8+Math.sin(t*7+i*.8)*2;
   g.strokeStyle='#dfebdc9c';g.lineWidth=.85;g.beginPath();
   g.moveTo(x-4,z-flap);g.quadraticCurveTo(x-2,z-1.5,x,z+1);g.quadraticCurveTo(x+2,z-1.5,x+4,z-flap);g.stroke();
  }
 }
}
