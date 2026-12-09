import {islandStudyOn,STUDY_REGION} from './small-island-form.mjs?v=island-study1';
import {RIDGE_TRIAL,ridgeExtent} from './ridge-form.mjs?v=ridge-rebuild1';
import {coast,terrain,waters,pathInfo,sm,SEA,bridgeZone,support} from './model.mjs?v=island-study1';
import {inIsland} from './hanamusubi.mjs?v=canon1';
import {scarAt} from './claw.mjs?v=canon1';
import {buildingBlocks} from './settlements.mjs?v=fieldparity1';

const STUDY=islandStudyOn();
const [studyX,studyE,studyZ,studyS]=STUDY_REGION;
export const STEP=.25, X0=-6, Z0=-8;
// Only these patches have the finer mesh. No change to the original island,
// world extent, route graph, or walkable/support queries.
export const FORM_PATCHES=[
 ['main',23,7,38,14.5,'snow'],['main',34.5,14.5,45,22.5,'terrace'],
 ['main',49,14,66.5,29.5,'dune'],['east',103,11,126,31,'scar'],
 ['moss',8,48.75,15.5,55,'mire'],['south',43,47,51,54,'tide']
];
// Finer triangulation for the coast-to-foothills section and red mesas.
const CONTINENT_GRID=[[94.5,9.25,99.75,13.25],[93,15,100,22],[97.25,22,99,24.5],[47,17,50,20]];
const inGrid=(x,z)=>CONTINENT_GRID.some(([a,b,c,d])=>x>=a&&x<c&&z>=b&&z<d);
const patch=(x,z)=>FORM_PATCHES.find(([,a,b,c,d])=>x>a&&x<c&&z>b&&z<d);
export const fineCell=(x,z)=>(STUDY&&x>studyX&&x<studyE&&z>studyZ&&z<studyS)||!!patch(x+STEP/2,z+STEP/2)||inGrid(x+STEP/2,z+STEP/2)||(RIDGE_TRIAL&&ridgeExtent(x+STEP/2,z+STEP/2)>.15);
const sine=(x,z)=>Math.sin(x)+.46*Math.sin(z);
const shelf=v=>Math.exp(-v*v);
export function relief(x,z,c=coast(x,z)){
 const p=patch(x,z);
 if(!p||inIsland(x,z)||c.id!==p[0]||c.d<=.025)return 0;
 const [,a,b,d,e,kind]=p, edge=sm(Math.min(x-a,z-b,d-x,e-z)/.85);
 const road=sm((pathInfo(x,z).d-.35)/.57),w=waters(x,z);
 const dry=sm((Math.min(w.river,w.lake)-.10)/.27);
 if(!road||!dry||bridgeZone(x,z)||buildingBlocks(x,z,.18))return 0;
 let h=0;
 switch(kind){
 case 'dune':{
   // Crescent crests split and merge: broad windward ramp, soft but
   // shorter slip face, and a lower offset ripple between main crests.
   const ph=x*1.21+z*1.40+Math.sin(z*.69)*.92;
   const curl=Math.sin(z*1.16+x*.40)*.45;
   const crest=Math.sin(ph+curl+.38*Math.sin(ph+curl));
   const trough=Math.sin(ph*1.95+z*.42+.44*Math.sin(z*2.1));
   h=.067*(.5+.5*crest)**3.1-.041*(.5-.5*Math.sin(ph))**1.6+
      .016*trough*(1-(.5+.5*crest)**2);
   break;
 }
 case 'scar':{
   const s=scarAt(x,z);
   // Small parallel rock ribs, ledge scallops and side gullies. Keep
   // the three original cuts and their switchback grades intact.
   const flutes=sine(z*6.3+x*3.4,x*9.1-z*3.9);
   h=.72*s.zone*(s.wall*(.036*flutes-.053*shelf(Math.sin(z*2.46+x)*4.9))+
        (1-s.floor)*.026*Math.sin(s.d*11.2+x*.93+z*.41));
   break;
 }
 case 'snow':{
   const wind=z*3.15+x*1.58+.81*Math.sin(x*.87);
   const nose=(.5+.5*Math.sin(wind+.48*Math.sin(wind)))**3.2;
   h=.046*nose-.012+.008*Math.sin(z*10.3+x*6.9)*nose;
   break;
 }
 case 'terrace':{
   const r=Math.hypot(x-39.2,(z-17.5)*1.46), t=r*9.2+.48*Math.sin(x*2.2+z*1.25);
   h=.031*(sm((Math.sin(t)+.46)*1.8)-.56)*sm((6.4-r)/1.2);
   break;
 }
 case 'mire':{
   const shoulder=1-sm((w.lake-.48)/.95);
   h=-.042*shoulder*shelf(Math.sin(x*3.1+z*4.7+.6*Math.sin(z*3.0))*3.1)
     +.023*Math.sin(x*2.9+z*3.3)*Math.cos(z*2.85);
   break;
 }
 case 'tide':{
   const shore=.58+.17*Math.sin(z*1.8+x*1.3)+.10*Math.sin(z*5.5-x*2.8);
   h=.034*shelf((c.d-shore)/.19)-.010*shelf((c.d-shore-.24)/.19);
   break;
 }
 }
 const coastal=sm((c.d-.025)/(kind==='tide'?.35:.60));
 return h*edge*road*dry*coastal*(RIDGE_TRIAL?1-.93*ridgeExtent(x,z):1);
}
export function landSample(x,z,c=coast(x,z)){
 return inIsland(x,z)?SEA-.008:c.d<=0?SEA:terrain(x,z,c)+relief(x,z,c);
}

// Match the drawn face at every walkable sample, including the triangle
// fans that stitch high-detail patches to the standard ground squares.
export function actorGround(x,z,foot){
 if(inIsland(x,z)||bridgeZone(x,z)||coast(x,z).id==='skybasin'||Math.abs(foot-terrain(x,z))>1e-6)return foot;
 const u=X0+STEP*Math.floor((x-X0)/STEP),v=Z0+STEP*Math.floor((z-Z0)/STEP);
 if(fineCell(u,v))return heightInSquare(x,z,STEP/2);
 const a=(x-u)/STEP,b=(z-v)/STEP;
 const ring=[[0,0]];
 if(fineCell(u-STEP,v))ring.push([0,.5]);
 ring.push([0,1]);
 if(fineCell(u,v+STEP))ring.push([.5,1]);
 ring.push([1,1]);
 if(fineCell(u+STEP,v))ring.push([1,.5]);
 ring.push([1,0]);
 if(fineCell(u,v-STEP))ring.push([.5,0]);
 if(ring.length===4)return heightInSquare(x,z,STEP);
 const C=[.5,.5], at=([x,z])=>landSample(u+STEP*x,v+STEP*z);
 for(let i=0;i<ring.length;i++){
  const p=ring[i],q=ring[(i+1)%ring.length];
  const d=(p[1]-q[1])*(C[0]-q[0])+(q[0]-p[0])*(C[1]-q[1]);
  const j=((p[1]-q[1])*(a-q[0])+(q[0]-p[0])*(b-q[1]))/d;
  const k=((q[1]-C[1])*(a-q[0])+(C[0]-q[0])*(b-q[1]))/d;
  const l=1-j-k;
  if(Math.min(j,k,l)>=-1e-7)return at(C)*j+at(p)*k+at(q)*l;
 }
 return foot;
}
function heightInSquare(x,z,step){
 const u=X0+step*Math.floor((x-X0)/step),v=Z0+step*Math.floor((z-Z0)/step);
 const a=(x-u)/step,b=(z-v)/step,h0=landSample(u,v),h1=landSample(u+step,v+step);
 return a<b?h0*(1-b)+landSample(u,v+step)*(b-a)+h1*a:
   h0*(1-a)+landSample(u+step,v)*(a-b)+h1*b;
}
