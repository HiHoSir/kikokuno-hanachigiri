import {createCloudLayer} from '../field-study/clouds.mjs?v=cloud2';
import {project,W,H} from '../corner/render.mjs?v=biomes1';
import {CAM,clamp,ease} from './model.mjs';
const frac=x=>x-Math.floor(x),hash=i=>frac(Math.sin(i*73.218+64.958)*41758.3963),pick=(x,z,n)=>frac(Math.sin(x*85.61+z*143.78+n*5.97)*41758.37);
export function effects(atmosphere,surface){
 const ctx=surface.getContext('2d'),clouds=createCloudLayer(atmosphere);
 let trail=[],lastDist=0,lastPos=null,alternating=1,nextGrains=0;
 function clear(){
  trail=[];lastDist=0;lastPos=null;nextGrains=0;clouds.clear();ctx.clearRect(0,0,W,H);
 }
 function markFrame(id,p,t,moved){
  if(!lastPos){lastPos=[p.x,p.z];return;}
  if(moved&&id==='snow'&&p.dist-lastDist>=.219){
   const dx=p.x-lastPos[0],dz=p.z-lastPos[1],l=Math.hypot(dx,dz);
   if(l>.01){
    alternating*=-1;trail.push({x:p.x-dx*.35+dz/l*.081*alternating,z:p.z-dz*.35-dx/l*.081*alternating,t,a:dx/l,b:dz/l});
    lastDist=p.dist;lastPos=[p.x,p.z];
   }
  }
  if(moved&&id==='desert'&&t>=nextGrains){
   trail.push({x:p.x,z:p.z,t});nextGrains=t+.095;lastPos=[p.x,p.z];
  }
 }
 function paint(id,renderer,desc,p,t,staticMode,effectOn){
  ctx.clearRect(0,0,W,H);
  if(!effectOn){clouds.clear();return;}
  if(id==='grass')clouds.paint(staticMode?0:t);
  const wind=staticMode?0:t;
  if(id==='snow'){
   trail=trail.filter(a=>t-a.t<10.8).slice(-53);
   for(const a of trail){
    const y=desc.height(a.x,a.z)+.015;if(!renderer.visible(CAM,a.x,y,a.z))continue;
    const P=project(CAM,a.x,y,a.z),Q=project(CAM,a.x+a.a*.11,y,a.z+a.b*.11),n=clamp(1-(t-a.t)/10.8);
    ctx.save();ctx.translate(P[0],P[1]);ctx.rotate(Math.atan2(Q[1]-P[1],Q[0]-P[0]));
    ctx.fillStyle='rgba(103,139,168,'+(.50*n)+')';ctx.fillRect(-3.5,-2,7.1,4);
    ctx.fillStyle='rgba(147,179,196,'+(.39*n)+')';ctx.fillRect(-2.3,-2.8,4.7,1.3);
    ctx.fillStyle='rgba(254,254,247,'+(.62*n)+')';ctx.fillRect(-3.3,2,6.6,1.1);ctx.restore();
   }
   for(let i=0;i<87;i++){
    const f=hash(i*5+2),x=frac(hash(i*19+6)+wind*(.019+.018*f))*W,y=frac(hash(i*23+14)+wind*(.023+.021*f))*H;
    ctx.fillStyle='rgba(255,255,255,'+(.18+f*.55)+')';
    ctx.fillRect(x,y,1+2.1*f,1.0+2.0*f);
   }
  }else if(id==='desert'||id==='badlands'){
   const isSand=id==='desert';
   for(let i=0;i<(isSand?32:14);i++){
    const k=hash(i*11+87),u=frac(hash(i*7+31)+wind*(.07+.074*k)),x=-46+u*(W+92),y=77+hash(i*3+43)*318+5*Math.sin(wind*.37+i*.61),w=11+34*k;
    const p0=ease(.02,.13,u)*(1-ease(.85,.99,u)),fade=.10+p0*(isSand?.22:.10);
    ctx.fillStyle=isSand?'rgba(249,219,151,'+fade+')':'rgba(208,157,123,'+fade+')';
    ctx.beginPath();ctx.moveTo(x-w*.65,y+1.2);ctx.quadraticCurveTo(x,y-.9,x+w*.56,y-1.4);ctx.quadraticCurveTo(x+w*.31,y+.22,x-w*.65,y+1.2);ctx.fill();
   }
   if(isSand){
    trail=trail.filter(a=>t-a.t<.64).slice(-16);
    for(const a of trail){
     const u=clamp((t-a.t)/.64);
     for(let j=0;j<6;j++){
      const x=a.x+(pick(a.x,a.z,j)-.24)*u*.61,z=a.z+(pick(a.z,a.x,j)-.4)*.48*u,y=desc.height(x,z)+Math.sin(u*Math.PI)*.20;
      if(!renderer.visible(CAM,x,y,z))continue;
      const q=project(CAM,x,y,z);
      ctx.fillStyle='rgba(244,201,130,'+((1-u)*.57)+')';ctx.fillRect(q[0],q[1],2.1,1.2);
     }
    }
   }
  }else{
   for(let i=0;i<23;i++){
    const f=hash(i*17+6),x=frac(hash(i*19+33)+wind*(.032+.013*f))*W,y=46+hash(i+6)*338+3.1*Math.sin(wind*.80+i*.59);
    ctx.fillStyle='rgba(255,243,193,'+(.23+f*.23)+')';ctx.fillRect(x,y,1+1.30*f,.8+.40*f);
   }
  }
 }
 return {clear,markFrame,paint};
}
