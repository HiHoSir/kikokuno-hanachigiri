import {clamp01,smooth} from './battle-beats.mjs';
const W=660,H=420;
const palette={
 gateArrival:{dust:'#eac784',soft:'#f9d99d',particles:'#e7d08c',shadow:[21,39,42]},
 field:{dust:'#efd3a9',soft:'#ffe8b7',particles:'#f3cfad',shadow:[26,42,37]},
 ice:{dust:'#d9edf0',soft:'#e1f7f7',particles:'#edf7f5',shadow:[28,43,61]},
 dunes:{dust:'#e6ae76',soft:'#ffcc91',particles:'#fdce8c',shadow:[48,36,33]},
};
export const colors=id=>palette[id]??palette.field;
const mix=(a,b,t)=>a+(b-a)*t;
const rand=(i,s=0)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v);};
export function keyBattle(out,foe,hero,col){
 const data=out.img.data;
 const [fx,fy]=out.cam.project(foe.x,foe.foot+.13,foe.z),[hx,hy]=out.cam.project(hero.x,hero.foot+.10,hero.z);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x,k=i*4,q=out.depth[i],f=q?1/q:20;
  if(!q&&out.cam.openSky)continue;
  const face=1-clamp01(Math.hypot((x-fx)/230,(y-fy-32)/186));
  const path=1-clamp01(Math.hypot((x-(hx+fx)*.5)/208,(y-(hy+fy)*.5)/187));
  const shade=(1-Math.max(face,path*.88))*.46;
  const atmo=smooth((f-1.7)/4)*.22;
  const gold=face*.11+path*.06;
  const [r,g,b]=[data[k],data[k+1],data[k+2]],l=r*.26+g*.51+b*.23;
  data[k]=mix(mix(r,l,shade*.29),col.shadow[0]+24,shade)+gold*69+atmo*20;
  data[k+1]=mix(mix(g,l,shade*.21),col.shadow[1]+20,shade)+gold*40+atmo*17;
  data[k+2]=mix(mix(b,l,shade*.18),col.shadow[2]+19,shade)+gold*10+atmo*13;
 }
}
export function glare(g,x,y,r,color,strength){
 if(strength<=.001)return;
 g.save();g.globalAlpha=strength;
 const l=g.createRadialGradient(x,y,0,x,y,r);
 l.addColorStop(0,color);l.addColorStop(.22,color+'af');l.addColorStop(1,color+'00');
 g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
export function drifting(g,t,col){
 g.save();g.fillStyle=col.particles;
 for(let i=0;i<28;i++){
  const speed=9+rand(i,8)*21,x=((rand(i,9)*W+t*speed)%W+W)%W,y=H*rand(i,14)+Math.sin(i+t*.9)*9;
  const a=(.12+rand(i,22)*.4)*(.56+Math.sin(i+t*1.4)*.40);
  g.globalAlpha=a;g.translate(x,y);g.rotate(t*.21+i);
  if(i%4===0)g.fillRect(-2,-.65,4,1.3);else g.fillRect(-.85,-.85,1.7,1.7);
  g.setTransform(1,0,0,1,0,0);
 }
 g.restore();
}
function inFront(view,x,y,q){
 return x>=0&&y>=0&&x<W&&y<H&&view.depth[Math.floor(y)*W+Math.floor(x)]<=q+.013;
}
export function footBurst(g,view,foe,t,col){
 if(t<0||t>820)return;
 const u=t/820, fly=1-(1-u)**2.8;
 g.save();g.fillStyle=col.dust;
 for(let i=0;i<41;i++){
  const a=i*2.399963,d=(.11+.22*rand(i,10))*fly;
  const [x,y,q]=view.cam.project(foe.x+Math.cos(a)*d,foe.foot+.018+Math.sin(u*Math.PI)*.084*rand(i,2),foe.z+Math.sin(a)*d);
  if(!inFront(view,x,y,q))continue;
  const size=(.7+rand(i,5)*3.5)*(1+u*.6);
  g.globalAlpha=(1-u)**1.8*(.25+rand(i,4)*.4);
  g.fillRect(x,y,size,size*.65);
 }
 g.restore();
}
const curve=(a,b,u)=>{
 const s=1-u;return [mix(a[0],b[0],u)+Math.sin(Math.PI*u)*36,mix(a[1],b[1],u)-s*u*80];
};
export function flowerStrike(g,fx,fy,from,to,state,reduced){
 const [x,y]=from;
 if(state.charge>0){
  glare(g,x,y,45,'#f29e6e',state.charge*.55);
  g.save();g.translate(x,y);g.strokeStyle='#ffe4ac';g.lineWidth=1.4;g.globalAlpha=state.charge*.78;
  const a=reduced?0:state.charge*.8;
  for(let i=0;i<5;i++){g.rotate(2*Math.PI/5);g.beginPath();g.ellipse(0,10+a*3,3.2,6.2,0,0,6.29);g.stroke();}
  g.restore();
 }
 const arc=state.arc,t=state.impact;
 if(arc>0&&t<410&&state.trail>.015&&!reduced){
  const tip=curve(from,to,arc);g.save();g.globalAlpha=state.trail;
  for(const [color,n] of [['#ac482e',8],['#fa995b',4],['#fff1b8',1.35]]){
   g.strokeStyle=color;g.lineWidth=n;g.lineCap='round';g.beginPath();
   for(let i=0;i<17;i++){const p=curve(from,to,Math.max(0,arc-.47)+Math.min(.47,arc)*i/16);i?g.lineTo(...p):g.moveTo(...p);}
   g.stroke();
  }
  g.restore();glare(g,...tip,24,'#ffd899',state.trail*.72);
 }
 if(t<0||t>700)return;
 const u=t/700,power=(1-u)**2.5;
 glare(g,fx,fy,105,'#ffc782',power*(reduced?.20:.74));
 g.save();g.translate(fx,fy);g.strokeStyle='#ffce82';g.lineWidth=1.05;g.globalAlpha=power*.82;
 const ring=reduced?18:12+51*Math.sqrt(u);
 g.beginPath();g.ellipse(0,3,ring,ring*.74,-.30,0,6.29);g.stroke();
 if(!reduced)for(let i=0;i<26;i++){
  const angle=i*2.39996,d=(16+rand(i,81)*102)*(1-(1-u)**2.7);
  const xx=Math.cos(angle)*d,yy=Math.sin(angle)*d*.66+u*u*26;
  g.lineWidth=.7+rand(i,18);g.strokeStyle=i%3===0?'#ffedb5':'#ef9e69';
  g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+Math.cos(angle)*17*power,yy+Math.sin(angle)*15*power);g.stroke();
 }
 g.restore();
}
export function lensEdges(g){
 const top=g.createLinearGradient(0,0,0,163);
 top.addColorStop(0,'#101821c9');top.addColorStop(.50,'#13202237');top.addColorStop(1,'#10182000');g.fillStyle=top;g.fillRect(0,0,W,163);
 const bottom=g.createLinearGradient(0,H-123,0,H);
 bottom.addColorStop(0,'#191c1900');bottom.addColorStop(1,'#0b1419e0');g.fillStyle=bottom;g.fillRect(0,H-123,W,123);
}
