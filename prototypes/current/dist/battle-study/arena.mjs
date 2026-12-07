import {makeSoftware,project,unprojectSample} from '../corner/render.mjs?v=pathguard1';
import {cell,poseFor} from '../webgl/hizuki.mjs?v=c2field';
const KEY='shrineFront', W=660,H=420;
const pix=(v)=>Math.round(v);
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), mix=(a,b,t)=>a.map((q,i)=>lerp(q,b[i],t));
const tint=(a,k)=>a.map(v=>v*k), frac=a=>a-Math.floor(a);
const hash=(x,z)=>frac(Math.sin(x*77.92+z*131.13)*43758.5453);
const height=(x,z)=>{
 const a=Math.hypot(x/6.55,(z-.82)/3.8);
 return .10+.038*Math.cos(x*1.39+z*.91)+clamp(a-.68)*(.20+.14*Math.sin(x*.8-z*.91));
};
const creek=z=>-6.9+.47*Math.sin(z*.83)+.22*Math.sin(z*1.9);
const focal=[-2.83,1.19], foe=[2.56,.36];
export function buildArena(){
 const g=[], P=(x,y,z,c)=>[x,y,z,...c], T=(...v)=>g.push(...v.flat()), Q=(a,b,c,d)=>{T(a,b,c);T(a,c,d);};
 function stone(x,z,sx,sz,y,hy,c,angle=0){
  const outline=[[-.79,-.53],[-.13,-.99],[.67,-.78],[1,-.14],[.64,.67],[-.32,1],[-.91,.43]];
  const ring=(r,h)=>outline.map(([a,b],i)=>{
   const u=(Math.cos(angle)*a-Math.sin(angle)*b)*sx*r,v=(Math.sin(angle)*a+Math.cos(angle)*b)*sz*r;
   return [x+u,y+h*(.78+hash(i+x,i+z)*.27),z+v];
  });
  const lo=ring(1,0), hi=ring(.87,hy*.68), cap=ring(.64,hy);
  for(let i=0;i<lo.length;i++){
   const j=(i+1)%lo.length,f=.74+hash(i,x)*.25;
   Q(P(...lo[i],tint(c,f*.70)),P(...lo[j],tint(c,f*.73)),P(...hi[j],tint(c,f)),P(...hi[i],tint(c,f)));
   Q(P(...hi[i],tint(c,f)),P(...hi[j],tint(c,f)),P(...cap[j],tint(c,f*1.08)),P(...cap[i],tint(c,f*1.14)));
   T(P(...cap[i],tint(c,f*1.14)),P(...cap[j],tint(c,f*1.08)),P(x,y+hy*.95,z,tint(c,1.06)));
  }
 }
 function box(x,z,wx,wz,y,h,c){
  const a=[[-wx,-wz],[wx,-wz],[wx,wz],[-wx,wz]];
  let p=(i,v,k)=>P(x+a[i][0],y+h*v,z+a[i][1],tint(c,k));
  for(let i=0;i<4;i++){const j=(i+1)%4;Q(p(i,0,.66),p(j,0,.71),p(j,1,.93),p(i,1,.90));}
  Q(p(0,1,1.10),p(1,1,1.03),p(2,1,.99),p(3,1,1.08));
 }
 function cedar(x,z,h){
  const y=height(x,z)-.02;
  box(x,z,h*.037,h*.037,y,h*.64,[73,73,65]);
  for(let i=0;i<4;i++){
   const scale=1-i*.15, t=y+h*(.28+i*.125), r=h*.295*scale;
   const c=mix([24,65,63],[112,147,115],.08+i*.16+hash(x,z)*.11);
   for(let j=0;j<7;j++){
    const a=j*Math.PI*2/7,b=(j+1)*Math.PI*2/7;
    const p=(v,k)=>P(x+Math.cos(v)*r,t+hash(v,x)*h*.055,z+Math.sin(v)*r*.84,tint(c,k));
    T(p(a,.66+hash(j,x)*.43),p(b,.68+hash(j+1,x)*.39),P(x+h*.03,t+h*.29,z-h*.07,tint(c,1.32)));
   }
  }
 }
 function blossom(x,z,h){
  const y=height(x,z);
  box(x,z,.10,.10,y,h*.77,[87,75,68]);
  for(let i=0;i<15;i++){
   const a=i*2.399, r=(i%5)*h*.105, u=x+Math.cos(a)*r, v=z+Math.sin(a)*r*.64;
   const c=mix([97,70,91],[220,155,151],.29+hash(i,x)*.56);
   stone(u,v,h*(.13+hash(i,1)*.13),h*.18,y+h*(.65+hash(i,2)*.31),h*.22,c,i);
  }
 }
 const ground=(x,z)=>{
  const d=Math.abs(x-creek(z));
  const y=height(x,z), bare=clamp((.82-Math.hypot((x-.2)/9,(z-.55)/6))*2.9);
  const n=hash(Math.round(x*8),Math.round(z*8));
  const green=mix([46,81,71],[93,112,84],.28+n*.57);
  const dirt=mix([113,107,88],[172,149,106],.26+n*.48);
  return d<.64?P(x,-.35,z,mix([17,60,77],[69,127,128],n*.52)):
   P(x,y,z,d<.93?mix([64,88,81],[109,126,105],n*.65):mix(green,dirt,bare*.86));
 };
 const n=.18;
 for(let z=-13;z<7;z+=n)for(let x=-10;x<10;x+=n)Q(ground(x,z),ground(x,z+n),ground(x+n,z+n),ground(x+n,z));
 // Tiered slabs and overhangs, with the court tapering into a pass beyond them.
 for(let j=0;j<3;j++)for(let i=0;i<21;i++){
  const x=-10+i*1.05, z=-5.9-j*2+hash(i,j)*.88;
  if(Math.abs(x-.75)<2.1-j*.27||Math.abs(x-creek(z))<.73)continue;
  const h=.62+hash(i+1,j)*1.28+j*.48;
  const c=mix([41,72,77],[98,115,100],.25+hash(i,j+1)*.62);
  stone(x,z,.57+hash(i,1)*.55,.78+hash(i,2)*.48,height(x,z)-.04,h,c,i*.25);
  stone(x-.15,z+.29,.61,.65,height(x,z)+h*.27,h*.30,mix(c,[99,127,103],.38),i*.71);
 }
 for(let i=0;i<58;i++){
  const x=-9.5+hash(i,31)*19,z=-10.7+hash(i,42)*14.8;
  if(Math.hypot(x/6.4,(z-.45)/3.6)<1||Math.abs(x-creek(z))<.9||z>3.4&&Math.abs(x)<6.5)continue;
  cedar(x,z,.86+hash(i,9)*1.95);
 }
 blossom(-6.35,-3.9,2.75);blossom(5.72,-2.35,2.73);blossom(7.79,.77,2.9);
 // Slim lanterns along the old stone way. Pawns stand in a clear central lane.
 for(const [x,z] of [[-3.8,-2.2],[3.95,-2.5],[-5.58,1.36],[5.4,2.05],[-1.48,-4.6]]){
  const y=height(x,z);
  box(x,z,.21,.19,y,.10,[88,98,88]);box(x,z,.105,.10,y+.1,.49,[113,115,96]);
  box(x,z,.166,.164,y+.50,.18,[220,165,89]);
  stone(x,z,.28,.24,y+.69,.12,[111,118,102],.21);
 }
 for(let i=0;i<48;i++){
  const s=(i%24)/23,sign=i<24?-1:1,z=s*7.4-4.3,x=(4.95+.7*Math.sin(s*5.8)+hash(i,5)*.48)*sign;
  if(Math.abs(x-creek(z))<.70)continue;
  const c=mix([84,93,79],[132,126,93],hash(i,4));
  stone(x,z,.15+hash(i,2)*.28,.12+hash(i,3)*.27,height(x,z)-.008,.048+hash(i,6)*.18,c,hash(i,7)*3);
 }
 for(let i=0;i<22;i++){
  const x=-.9+hash(i,17)*2.0,z=-4.95+hash(i,18)*4.64,s=.12+hash(i,19)*.25;
  if(z>-.8&&i%2===0)continue;
  stone(x,z,s,s*.56,height(x,z)-.012,.024,mix([112,117,99],[160,143,115],hash(i,15)),i*.43);
 }
 return new Float32Array(g);
}
function dusk(src,depth,w,h,c,faces){
 const out=new Uint8ClampedArray(src.length);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const j=x+y*w,p=j*4,d=depth[j];
  if(!Number.isFinite(d)){
   const q=clamp(y/190);out.set([...mix([42,67,83],[139,156,143],q),255],p);continue;
  }
  const [u,alt,z]=unprojectSample(c,x+.5,y+.5,d,c.s,c.ox,c.oy);
  const face=faces[j*3], far=clamp((-z-1)/16);
  const light=alt<-.2?.85:face<.31?.73:face<.70?.86:1.03;
  const lamp=Math.exp(-((u-1.0)**2*.029+(z+.4)**2*.080))*.16;
  const edge=1-clamp((Math.abs(x/w-.5)*.21+(y/h-.56)**2*.20));
  const fog=tint([99,130,127],.88+far*.32);
  for(let k=0;k<3;k++)out[p+k]=pix(lerp(src[p+k]*(light+lamp)*edge+[2,8,14][k],fog[k],far*.72)+((x*51+y*37)%9-4)*.34);
  out[p+3]=255;
 }
 return out;
}
export function createScene(canvas,hero,enemy,reduced){
 const ctx=canvas.getContext('2d',{alpha:false}), surface=document.createElement('canvas');
 surface.width=W;surface.height=H;
 const cc=surface.getContext('2d'), raster=makeSoftware(cc,null,1,true), data=cc.createImageData(W,H);
 data.data.set(raster.raster(buildArena(),KEY,[],null,dusk));cc.putImageData(data,0,0);
 const at=([x,z])=>project(KEY,x,height(x,z),z).slice(0,2);
 const [hx,hy]=at(focal),[ex,ey]=at(foe);
 const petals=Array.from({length:29},(_,i)=>[hash(i,21)*W,hash(i,11)*H,7+hash(i,87)*13]);
 const shadow=(x,y,w,h)=>{ctx.fillStyle='#0b2027a4';ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fill();ctx.fillStyle='#091c2280';ctx.beginPath();ctx.ellipse(x,y,w*.69,h*.67,0,0,7);ctx.fill();};
 let effect=null, anim=0, state={foe:132,hp:84,exposed:false,turn:1};
 const now=performance.now();
 function frame(t){
  const time=reduced.matches?0:(t-now)*.001;
  const f=effect?clamp((t-effect.start)/effect.ms):1, name=f<1?effect.fx:'';
  const move=f<.58?Math.sin(f/.58*Math.PI):0, strike=name==='attack', spell=name==='bloom', mend=name==='mend', slam=name==='slam', swipe=name==='swipe', block=name==='block', charge=name==='charge';
  const dx=reduced.matches?0:strike?move*(ex-hx-66):0, edx=reduced.matches?0:swipe||slam?-move*56:0;
  const shake=reduced.matches?0:slam&&f>.38&&f<.73?Math.round(Math.sin(f*95)*(1-f)*6):0;
  ctx.imageSmoothingEnabled=false;ctx.drawImage(surface,0,0);
  if(shake){ctx.save();ctx.translate(shake,0);}
  for(let i=0;i<petals.length;i++){
   const [a,b,s]=petals[i], x=(a+time*s)%W, y=(b+time*(3+i%4)+Math.sin(time*1.3+i)*7)%H;
   ctx.fillStyle=i%4===0?'#f6d1afc2':'#dab6aa6b';ctx.fillRect(pix(x),pix(y),i%4===0?3:2,1+i%2);
  }
  const zz=pix(ex+edx),heroX=pix(hx+dx);
  if(state.foe>0||name)shadow(zz,ey+2,40,10);
  shadow(heroX,hy+1,21,5);
  if(state.foe>0||name){
   const hit=(strike||spell)&&f>.24&&f<.57, bob=reduced.matches?0:Math.round(Math.sin(time*3.2));
   ctx.save();ctx.globalAlpha=state.foe===0?Math.max(0,1-f):1;
   ctx.filter=hit?'brightness(1.8)':(state.exposed?'saturate(.73) brightness(1.15)':'none');
   ctx.drawImage(enemy,zz-66,pix(ey)-106+bob,132,110);ctx.restore();
  }
  ctx.save();if(state.hp===0&&!name)ctx.globalAlpha=.48;
  if((swipe||slam)&&f>.38&&f<.78)ctx.filter='brightness(1.7) saturate(.66)';
  const p=poseFor(2,Boolean(strike&&f<.55),f*.96);
  const unit=1.5*cell.scale;
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(hero,p.col*cell.w,p.row*cell.h,cell.w,cell.h,heroX-cell.ax*unit,pix(hy)-cell.ay*unit,cell.w*unit,cell.h*unit);
  ctx.restore();
  if(name){
   const progress=clamp((f-.19)/.73), show=(f>.19), xx=strike||spell?ex:hx, yy=strike||spell?ey-49:hy-40;
   if(strike&&show&&f<.68){
    ctx.strokeStyle='#ffe6b7';ctx.lineWidth=3;ctx.beginPath();ctx.arc(ex-17,ey-41,30,-2.18,-.1+progress*1.1);ctx.stroke();
   }
   if((spell||mend||block||charge||slam||swipe)&&show){
    const color=spell?'#ffdba1':mend?'#a9eccb':block?'#b7e7eb':charge||slam?'#f5ad83':'#d3c2ac', rad=10+progress*(slam?85:42);
    const cx=charge?ex:xx,cy=charge?ey-30:yy;
    ctx.strokeStyle=color;ctx.lineWidth=2;ctx.globalAlpha=(1-progress)*.9;
    ctx.beginPath();ctx.ellipse(cx,cy,rad,rad*(slam?.33:.66),0,0,7);ctx.stroke();
    for(let i=0;i<17;i++){
     const theta=i*2.399, rr=rad*(.56+hash(i,3)*.66);
     ctx.fillStyle=color;ctx.fillRect(pix(cx+Math.cos(theta)*rr),pix(cy+Math.sin(theta)*rr*.64),2+i%2,2);
    }
    ctx.globalAlpha=1;
   }
   if(show&&effect.n){
    ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.fillStyle=mend?'#a8ffda':'#fff1d4';ctx.strokeStyle='#242d32';ctx.lineWidth=4;
    const y=yy-28-progress*21,label=(mend?'+':'−')+effect.n;ctx.strokeText(label,xx,y);ctx.fillText(label,xx,y);
   }
  }
  if(shake)ctx.restore();
  anim=requestAnimationFrame(frame);
 }
 anim=requestAnimationFrame(frame);
 return {update(s){state=s;},play(event,ms){effect={...event,start:performance.now(),ms};},reset(){effect=null;},stop(){cancelAnimationFrame(anim);}};
}
