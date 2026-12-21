import {Color} from './assets/three.mjs';

const jitter=(n,k)=>{const x=Math.sin(n*19.43+k*43.219)*36894.883;return x-Math.floor(x);};
function face(b,a,c,d,color){
 b.p.push(...a,...c,...d);
 const v=color.isColor?color:new Color(color);
 for(let i=0;i<3;i++)b.c.push(v.r,v.g,v.b);
}
// Irregular double-sided volume with a distinct edge, ridge and underside.
// The same basic treatment as the farmhouse eaves, without literal roof shapes.
function mass(mesh,base,ridge,under,palette){
 for(let i=0;i<base.length;i++){
  const a=base[i],b=base[(i+1)%base.length];
  face(mesh,ridge,a,b,palette[i<base.length*.56?2:1]);
  face(mesh,under,b,a,palette[i<base.length*.44?1:0]);
 }
}
const cedarLevels=[[.29,.277],[.40,.24],[.51,.207],[.625,.169],[.735,.126],[.83,.095],[.91,.052]];
const pineLevels=[[.49,.255],[.62,.217],[.76,.173],[.895,.117]];

export function sawaneCrown({type,leaves,timber,trunk,seed,thick,style,far,branch}){
 const cedar=type==='cedar', pine=type==='pine';
 if(cedar||pine){
  const levels=cedar?cedarLevels:pineLevels;
  for(let j=0;j<levels.length;j++){
   const [height,extent]=levels[j],stem=trunk(height+.037),count=far?(cedar?4:3):(cedar?6:3);
   for(let i=0;i<count;i++){
    const u=jitter(seed+i,j+.81),phi=seed*.21+j*(cedar?.62:1.63)+i*2*Math.PI/count+(u-.5)*.32;
    const cx=Math.cos(phi),cz=Math.sin(phi),radius=extent*(.83+.24*u);
    const baseH=height+(u-.5)*.055,tipY=baseH-(cedar?.047:-.027)*radius/.277;
    const wing=radius*(cedar?.51:.74),t=.027+(cedar?.14:.105)*radius;
    const p=(l,side,y)=>[stem[0]+radius*l*cx-wing*side*cz,y,stem[2]+radius*l*cz+wing*side*cx];
    const points=[[0,0,baseH+(cedar?.10:.043)],[.31,-.71,baseH+.036],[.47,-.89,baseH+.006],[.62,-.67,baseH-.006],
     [.76,-.59,tipY+.022],[1,-.08,tipY],[.83,.15,tipY+.011],[.92,.33,tipY+.021],[.49,.85,baseH+.009],[.31,.64,baseH+.032]];
    mass(leaves,points.map(v=>p(...v)),p(.44,0,baseH+t+(cedar?.04:.025)),p(.37,0,baseH-t*.35),style.pal);
    if(!far&&(pine||j<3)&&i%2===0)branch(timber,[[...trunk(baseH-.048),thick*.43],[...p(.44,0,baseH-.015),thick*.22],[...p(.83,0,tipY+.018),.0018]],5);
   }
  }
  return;
 }
 // Broadleaf crowns gather around real forks; avoid isolated round blobs.
 const tiers=far?4:7;
 for(let i=0;i<tiers;i++){
  const phi=seed*.49+i*2.399,u=i/(tiers-1),base=.52+.39*u;
  const [x,,z]=trunk(base),spread=(1-.40*u)*(.077+jitter(seed,i)*.088);
  const xx=x+Math.cos(phi)*spread,zz=z+Math.sin(phi)*spread;
  const r=(.162-.061*u)*(.80+jitter(i,seed)*.32);
  const edge=Array.from({length:far?7:10},(_,j)=>{
   const n=far?7:10,a=j/n*Math.PI*2+phi,adj=.84+.26*jitter(i+j+seed,37);
   return [xx+r*Math.cos(a)*adj,base+.027*Math.sin(a*2+phi)+.028*jitter(i+j,seed),zz+r*Math.sin(a)*adj*.91];
  });
  mass(leaves,edge,[xx+r*.15,base+.127,zz+r*.09],[xx-r*.17,base-.077,zz-r*.07],style.pal);
  if(!far&&i<5)branch(timber,[[...trunk(base-.22),thick*.60],[x+(xx-x)*.67,base-.104,z+(zz-z)*.67,thick*.24],[xx,base-.016,zz,.002]],5);
 }
}

const herbPal={
 fern:[0x435438,0x637849,0x788a54],
 susuki:[0x657241,0x7c8a4f,0x9da165],
 sorrel:[0x465a36,0x637b47,0x88965a],
 shrub:[0x435638,0x667b47,0x849156],
};
// Folded leaves have width and a ridge. They don't use camera-facing cards.
export function addSawanePlant(mesh,kind,x,y,z,h,seed){
 const palette=herbPal[kind];if(!palette)return;
 const count=kind==='susuki'?7:kind==='shrub'?6:5;
 for(let i=0;i<count;i++){
  const a=seed+i*2.399,c=Math.cos(a),s=Math.sin(a),u=jitter(i,seed);
  const r=h*(kind==='susuki'?.40:.67)*(.64+.38*u),w=h*(kind==='susuki'?.036:kind==='fern'?.133:.16);
  const top=h*(.57+.24*u);
  const p=(l,side,H)=>[x+r*l*c-side*w*s,y+H,z+r*l*s+side*w*c];
  const origin=p(0,0,0), tip=p(1,0,top*(kind==='fern'?.76:1)), ridge=p(.49,0,top*.89);
  const left=p(.47,-1,top*.72),right=p(.47,1,top*.72);
  face(mesh,origin,ridge,left,palette[1]);face(mesh,left,ridge,tip,palette[1]);
  face(mesh,origin,right,ridge,palette[0]);face(mesh,right,tip,ridge,palette[2]);
  if(kind==='fern')for(const t of [.47,.68])for(const sign of [-1,1]){
   face(mesh,p(t,0,top*.84),p(t+.13,sign*1.21,top*.62),p(t+.12,0,top*.81),palette[sign===1?2:1]);
  }
  if(kind==='susuki'&&i%2===0){
   const high=top+h*.14;
   face(mesh,tip,p(.92,-.95,high*.97),p(1.08,.32,high),0xb7a76b);
  }
 }
}
