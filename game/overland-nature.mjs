import {marinePlantAllowed} from './marine-coast.mjs?v=regionalRock1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {geography} from './overland.mjs?v=fieldAudit1';
import {markerNear,markedReach,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';

export const NATURE_HINT=Object.freeze({x:-10.62,z:2.68,r:1.24});
// The vista is an ordinary inspectable landmark, not hidden loot. Use the
// same proximity cue and facing cone as the foothill overlook.
export const fieldNatureMarker=p=>markerNear(p,NATURE_HINT,MARK_REACH.foothill);
export const fieldNatureAction=(p,face,clear)=>markedReach(p,NATURE_HINT,MARK_REACH.foothill,face,undefined,undefined,clear)?
 {id:'wind-stone',label:'調べる'}:null;
const sites=[
 [8.85,12.75,1.18,.83,0], [5.31,8.4,.76,1.23,1], [3.24,4.96,1.03,.8,0],
 [1.82,1.85,.93,.75,1],[-3.7,1.32,1.18,.9,1], [2.8,-5.65,.67,1.12,0],
 [-1.9,-11.55,.98,1.15,1], [.04,-13.81,.61,.86,0],
 [NATURE_HINT.x,NATURE_HINT.z-.58,1.48,.56,2],
];
const palette=[
 {leaf:[0x75814d,0x687845,0x8e9960], petal:[0xe3dbac,0xd7c998], key:0xbca45c},
 {leaf:[0x737f4e,0x879452,0x657c51], petal:[0xc3a0a0,0xd0adac], key:0xd9bf79},
 {leaf:[0x79894f,0x96a364,0x647744], petal:[0xfff0d1,0xe2d5ae], key:0xd4a651},
];
const rand=(i,j)=>{const a=Math.sin((i+1)*16.317+(j+1)*79.19)*43758.545;return a-Math.floor(a);};
const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
const c=x=>new T.Color(x);
const quad=(g,a,b,d,e,t)=>{face(g,a,b,d,t);face(g,a,d,e,t);};

function flowers(spec,site,height,soft){
 const [x,z,rx,rz,k]=spec, clue=k===2,g=meshData(),tiles=[],p=palette[k];
 for(let i=0;i<(clue?(soft?27:37):(soft?16:22));i++){
  const q=i+.8, ang=q*2.39996+site*2.12,s=Math.sqrt((i+.5)/(clue?(soft?27:37):(soft?16:22)));
  const X=x+Math.cos(ang)*s*rx*(.78+.25*rand(i,site)), Z=z+Math.sin(ang)*s*rz*(.83+.21*rand(i,site+9));
  const geo=geography(X,Z);if(!marinePlantAllowed(X+WEST_REGION_OFFSET.x,Z+WEST_REGION_OFFSET.z,geo.s)||geo.s<2||geo.l<.96||Math.min(geo.road,geo.side,geo.east)<.82)continue;
  const Y=height(X,Z)-.021,H=.24+.38*rand(i,site+19),lx=.074*(rand(i,site+33)-.48),lz=.085*(rand(i,site+43)-.52);
  const bx=X+lx,bz=Z+lz, h=Y+H,t=p.leaf.map(c),phase=X*.95+Z*.47;
  const start=g.p.length;
  for(let j=0;j<2;j++){
   const a=ang+j*Math.PI/2,u=Math.cos(a)*.018,v=Math.sin(a)*.018;
   quad(g,[X-u,Y,Z-v],[X+u,Y,Z+v],[bx+u*.54,h,bz+v*.54],[bx-u*.54,h,bz-v*.54],t[j]);
  }
  for(let j=0;j<2;j++){
   const A=ang+j*3.38,a=Math.cos(A),b=Math.sin(A),w=.064+.031*rand(i,j),L=.10+.13*rand(i,j+12),y=Y+H*(.21+j*.19);
   const root=[X,y,Z],tip=[X+a*L,y+.11+j*.024,Z+b*L],mid=[X+a*L*.53,y+.05,Z+b*L*.53];
   face(g,root,[mid[0]-b*w,mid[1]-.015,mid[2]+a*w],tip,t[2]);face(g,root,tip,[mid[0]+b*w,mid[1]+.015,mid[2]-a*w],t[j]);
  }
  if(clue||i%5!==0){
   const rad=(clue?.11:.095)+.055*rand(i+2,site+29), n=k===1?4:5;
   for(let j=0;j<n;j++){
    const A=ang+j*Math.PI*2/n,u=Math.cos(A),v=Math.sin(A),y=h+(u*.35+v*.15)*rad;
    const a=[bx+u*rad*.48-v*rad*.35,y+.01,bz+v*rad*.48+u*rad*.35],b=[bx+u*rad*1.12,y+.025,bz+v*rad*1.12],d=[bx+u*rad*.48+v*rad*.35,y-.02,bz+v*rad*.48-u*rad*.35];
    const root=[bx,h,bz];face(g,root,a,b,c(p.petal[j%2]));face(g,root,b,d,c(p.petal[0]));
   }
   face(g,[bx-rad*.26,h+.024,bz-rad*.20],[bx+rad*.30,h+.022,bz-rad*.17],[bx,h+.030,bz+rad*.32],c(p.key));
  }
  if(clue)tiles.push({start,end:g.p.length,base:Y,H,phase});
 }
 const m=new T.Mesh(geometryFor(g),mat);
 m.visible=false;m.name=clue?'wind-stone-flowers':'nearby-wildflowers';
 m.userData.clue=clue;
 const attr=m.geometry.attributes.position;
 if(clue){attr.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;}
 return {m,x,z,r:clue?7.2:5.45,attr,rest:clue?attr.array.slice():null,tiles};
}
function standingStone(height){
 const {x,z}=NATURE_HINT,X=x,Z=z,Y=height(X,Z)-.04,g=meshData();
 const bottom=[[-.38,-.18],[.24,-.21],[.36,.11],[.17,.31],[-.29,.25]];
 const low=bottom.map(([a,b])=>[X+a,Y,Z+b]);
 const lip=bottom.map(([a,b],i)=>[X+a*.86+.065,Y+[.36,.51,.41,.29,.34][i],Z+b*.83]);
 const crown=[X+.095,Y+.425,Z+.033];
 for(let i=0;i<5;i++){
  const j=(i+1)%5;quad(g,low[i],low[j],lip[j],lip[i],c([0x75785d,0x626c55,0x677256,0x5d6551,0x7b7e62][i]));
  face(g,lip[i],lip[j],crown,c([0x929169,0x858963,0x80845c,0x76845c,0x899267][i]));
 }
 const stone=new T.Mesh(geometryFor(g),mat);stone.name='wind-stone';
 return stone;
}
export function buildOverlandNature(scene,height,soft,enabled){
 const group=new T.Group();group.name='overland-nature';scene.add(group,standingStone(height));
 if(!enabled)return ()=>{};
 const patches=sites.map((s,i)=>flowers(s,i,height,soft));group.add(...patches.map(p=>p.m));
 const g=meshData(),count=soft?6:8, {x,z}=NATURE_HINT,y=height(x,z);
 for(let i=0;i<count;i++){
  const tint=c(i%2?0xe4d6af:0xffefd0);
  quad(g,[0,0,0],[0,0,0],[0,0,0],[0,0,0],tint);
 }
 const petals=new T.Mesh(geometryFor(g),mat),attribute=petals.geometry.attributes.position;
 attribute.setUsage(T.DynamicDrawUsage);
 petals.name='clue-petals';petals.userData.clue=true;petals.frustumCulled=false;petals.visible=false;group.add(petals);
 let last=-1;
 return (t,hero)=>{
  for(const p of patches)p.m.visible=!!hero&&Math.hypot(hero.x-p.x,hero.z-p.z)<=p.r;
  const hint=patches.at(-1);
  petals.visible=hint.m.visible&&t>0&&Math.hypot(hero.x-x,hero.z-z)<=4.9;
  if(!hint.m.visible){last=-1;return;}
  if(last>=0&&Math.abs(last-t)<.071&&!(t===0&&last!==0))return;
  last=t;
  const src=hint.rest,a=hint.attr.array;
  for(const plant of hint.tiles){
   const wind=t===0?0:.45*Math.sin(t*1.75-plant.phase)+.55*Math.sin(t*.94-plant.phase*.52);
   for(let i=plant.start;i<plant.end;i+=3){
    const u=Math.max(0,(src[i+1]-plant.base)/plant.H)**1.6;
    a[i]=src[i]+(.052+.091*wind)*u;a[i+2]=src[i+2]-.088*wind*u;
   }
  }
  hint.attr.needsUpdate=true;
  if(!petals.visible)return;
  for(let i=0;i<count;i++){
   const u=(i/count+t*(.21+.055*rand(i,91)))%1,v=rand(i,101), ang=t*2.65+i*2.4;
   const X=x+1.03-2.3*u+.20*Math.sin(6*u+i),Z=z-.33+.68*u+.44*(v-.5);
   const Y=y+.33+Math.sin(u*Math.PI*.91)*(.35+v*.82),s=(.055+.065*v)*Math.sin(Math.PI*u)**.65;
   const a=[X-s*Math.cos(ang),Y-s*.30,Z-s*Math.sin(ang)], b=[X,Y+s*.73,Z+.28*s],d=[X+s*Math.cos(ang),Y+s*.11,Z+s*Math.sin(ang)],e=[X-.31*s,Y-s*.56,Z-.42*s];
   for(const [j,v] of [a,b,d,a,d,e].entries())attribute.setXYZ(i*6+j,...v);
  }
  attribute.needsUpdate=true;
 };
}
