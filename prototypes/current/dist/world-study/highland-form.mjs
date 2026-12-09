import * as cape from './cape-form.mjs?v=cape-walk1';

const sea=-.085,clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=clamp(x),x*x*(3-2*x));
const lerp=(a,b,t)=>a+(b-a)*t, rgb=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
const oval=(x,z,a,b,w,h)=>Math.hypot((x-a)/w,(z-b)/h);
const hill=(x,z,a,b,w,h)=>Math.exp(-(oval(x,z,a,b,w,h)**2));
const noise=(x,z)=>.53*Math.sin(x*2.13+z*3.16)+.27*Math.cos(x*5.31-z*1.72)+.20*Math.sin(x*8.89+z*7.25);
const rand=i=>{const n=Math.sin(i*25.671+7.13)*32714.786;return n-Math.floor(n);};
export const region=[89,115,30,56],exclusive=true,camera='islandHighland',size='highland';
const heights={capeGrass:.265,capeGlen:.172,capeLake:.148,capeRamp:.363,capeHigh:.714,capeHead:.403,capeInlet:.126};
export const marks={...cape.marks,
 capeGlen:[102.20,41.80,'風抜けの谷','field'],
 capeLake:[99.36,40.73,'葦鏡の湿原','pool'],
 capeRamp:[96.41,39.76,'岩棚の坂','field'],
 capeHigh:[97.63,36.92,'風見の高台','lookout'],
 capeHead:[101.30,35.62,'北の海食崖','lookout'],
 capeInlet:[105.10,40.04,'白波の入り江','beach'],
};
const paths=[
 ['capeGrass','capeGlen',[[105.62,47.24,.254],[104.62,46.64,.230],[103.96,45.81,.210],[103.39,44.84,.201],[103.3,43.8,.189],[102.79,42.85,.18]]],
 ['capeGlen','capeLake',[[101.59,41.21,.161],[100.63,41.10,.161],[99.98,40.95,.147]]],
 ['capeLake','capeRamp',[[98.28,40.72,.166],[97.45,40.49,.237],[96.74,40.24,.302]]],
 ['capeRamp','capeHigh',[[96.14,39.26,.413],[96.23,38.81,.474],[96.71,38.67,.519],[97.12,38.31,.578],[96.79,37.79,.631],[97.03,37.32,.679]]],
 ['capeHigh','capeHead',[[98.34,36.80,.702],[99.12,36.66,.621],[99.47,36.32,.544],[100.36,35.92,.482]]],
 ['capeHead','capeInlet',[[102.25,35.99,.328],[103.32,36.55,.271],[104.31,37.49,.203],[104.81,38.51,.143]]],
 ['capeInlet','capeGlen',[[104.52,40.61,.139],[103.80,41.19,.162],[103.06,41.61,.172]]],
];
const end=k=>[...marks[k].slice(0,2),heights[k]];
const trails=paths.map(([a,b,c])=>[end(a),...c,end(b)]);
export const roads=[...cape.roads,...paths.map(([a,b,c])=>[a,b,c.map(v=>v.slice(0,2))])];

function newCoast(x,z){
 if(x<88||x>111.3||z<29.5||z>50.1)return -99;
 const a=(x-100.10)/8.52,b=(z-39.03)/7.56,t=Math.atan2(b,a);
 const notch=.12*Math.exp(-((Math.atan2(Math.sin(t-.31),Math.cos(t-.31))/.32)**2));
 return (1+.079*Math.cos(t*3+.18)+.048*Math.sin(t*6)+.029*Math.cos(t*11)-notch-Math.hypot(a,b))*6.65;
}
export function coast(x,z){
 const a=cape.coast(x,z),b=newCoast(x,z), s=Math.max(0,.98-Math.abs(a-b))/.98;
 return Math.max(a,b)+s*s*.245;
}
// Preserve the exact painted width, but blend overlapping grade profiles.
// A nearest-segment winner can change abruptly between two switchbacks.
const pathSegments=[...cape.trails,...trails].flatMap(route=>route.slice(1).map(([c,d,j],i)=>{
 const [a,b,h]=route[i],u=c-a,v=d-b;
 return [a,b,h,u,v,j,1/(u*u+v*v)];
}));
export function track(x,z){
 let d2=100,nearest=0;
 const hits=[];
 for(const [a,b,h,u,v,j,inv] of pathSegments){
  const dx=x-a,dz=z-b;
  if(Math.abs(dx)>Math.abs(u)+1.4||Math.abs(dz)>Math.abs(v)+1.4)continue;
  const t=clamp((dx*u+dz*v)*inv),q=(dx-t*u)**2+(dz-t*v)**2;
  const y=lerp(h,j,t);
  if(q<d2){d2=q;nearest=y;}
  hits.push(q,y);
 }
 const d=Math.sqrt(d2);
 let y=0,total=0;
 for(let i=0;i<hits.length;i+=2){
  const q=1-sm((Math.sqrt(hits[i])-d)/.34);
  const w=q*q;y+=w*hits[i+1];total+=w;
 }
 return {d,height:total?y/total:nearest};
}
export function waters(x,z,road=track(x,z).d){
 const base=z>45.4?cape.waters(x,z):{
  river:99,part:'study',brook:99,
  lake:(oval(x,z,99.21,39.45,1.97,.98)-1)*1.03+.09*Math.sin(z*4.4+x*3.8)+.036*Math.cos(x*11-z*8)
 };
 // Carve a dry, visible shoulder out of the lake mask itself, not just
 // out of collision. The road stays on the bank and the lake remains solid.
 return {...base,lake:Math.max(base.lake,(.54-road)*.84)};
}
const southHeight=(x,z,d=cape.coast(x,z))=>cape.heightAt(x,z,d,track,waters,true);
const southPigment=(x,z,y,d)=>cape.pigment(x,z,y,d,track,waters,southHeight);
const blend=(x,z)=>sm((newCoast(x,z)-cape.coast(x,z)+.32)/1.54)*sm((49-z)/3.55);
export function heightAt(x,z,d=coast(x,z)){
 const section=blend(x,z),rd=track(x,z);
 if(d<=0)return sea;
 if(section<.001)return southHeight(x,z);
 const base=.10+noise(x,z)*.019+.14*hill(x,z,100.4,35.9,3.3,3.1)+.073*hill(x,z,103.1,42.2,3.7,2.4);
 const top=oval(x,z,97.39,36.72,2.9,2.23);
 const rock=.18*(1-sm((top-.59)/.57))+.38*(1-sm((top-.49)/.39));
 let y=base+rock;
 const wet=waters(x,z,rd.d).lake;
 y=lerp(.105+noise(x,z)*.010,y,sm((wet+.12)/.46));
 // The switchbacks cross physical slopes. No collision-only ridge barriers.
 y=lerp(y,rd.height,sm((1.02-rd.d)/.59)*sm(d/.61));
 y=lerp(sea,y,sm(d/lerp(.61,.95,sm((x-102.4)/1.2)*sm((z-36.95)/1.1))));
 return lerp(southHeight(x,z),y,section);
}
export function pigment(x,z,y,d){
 const section=blend(x,z);if(section<.001)return southPigment(x,z,y,d);
 const n=.50+.50*noise(x,z),t=track(x,z),wet=waters(x,z).lake;
 if(d<=0)return southPigment(x,z,y,d);
 if(wet<.017)return rgb([34,101,120],[125,177,162],sm((wet+.51)/.57)*.81+n*.10);
 const wetBand=sm((.75-wet)/.76)*sm((y-.08)/.088);
 const turf=rgb([85,127,84],[161,165,103],n*.68+hill(x,z,102.3,40.6,2.33,2.14)*.26);
 let c=rgb(turf,[106,147,112],wetBand*.88);
 const vx=heightAt(x-.13,z)-heightAt(x+.13,z),vz=heightAt(x,z-.13)-heightAt(x,z+.13);
 const rock=sm((Math.hypot(vx,vz)-.041)/.071)*sm((y-.16)/.14)*sm((t.d-.30)/.37);
 const layers=.5+.5*Math.sin(y*64+x*1.05+z*.98+n*.44);
 c=rgb(c,rgb([123,133,133],[192,174,145],layers*.69+n*.22),rock*.97);
 const grit=sm((y-.54)/.21)*(1-sm((t.d-.52)/.6));
 c=rgb(c,[185,166,117],grit*.29);
 c=rgb(c,rgb([141,169,147],[225,199,146],sm((d-.10)/.38)),sm((.88-d)/.72)*(1-sm((y-.125)/.21)));
 c=rgb(c,rgb([163,144,106],[223,192,139],n),sm((.43+.025*n-t.d)/.18)*sm((d-.10)/.32)*.92);
 return rgb(southPigment(x,z,y,d),c,section);
}
function canPlace(x,z,type){
 return coast(x,z)>.35&&waters(x,z).lake>(type==='reed'?.028:.14)&&track(x,z).d>(type==='reed'?.26:.52);
}
const scatter=(x,z,i,type)=>({
 x,z,type,size:type==='waystone'?.30:type==='reed'?.07+rand(i)*.055:type==='tree'?.28+rand(i)*.34:.20+rand(i)*.30,
 radius:type==='reed'?0:type==='waystone'?.17:type==='tree'?.11:.12,wind:type==='tree'&&i%4!==1,broad:i%4===1,
 color:type==='rock'?rgb([107,122,128],[165,146,128],rand(i)):rgb([43,92,73],[117,143,84],rand(i))
});
const authored=[
 [97.40,36.23,'waystone'],[95.89,38.57,'rock'],[97.43,38.31,'rock'],[98.00,38.11,'rock'],
 [98.70,36.98,'rock'],[96.85,37.11,'rock'],[102.6,43.68,'tree'],[104.53,45.08,'tree'],
 [101.93,40.78,'tree'],[99.75,40.58,'rock'],[95.44,40.62,'tree'],[104.57,39.50,'tree'],
];
const objects=[];
for(const [i,[x,z,type]] of authored.entries())if(canPlace(x,z,type))objects.push(scatter(x,z,i,type));
for(let i=0;i<210;i++){
 const a=i*2.399,r=Math.sqrt(rand(i+170));
 const x=99.22+Math.cos(a)*r*3.1,z=39.48+Math.sin(a)*r*1.95;
 if(canPlace(x,z,'reed')&&waters(x,z).lake<.57)objects.push(scatter(x,z,i,'reed'));
}
for(const [a,b,rx,rz,count] of [[103.11,43.74,2.3,2.17,26],[103.12,38.47,3.2,2.72,29],[95.8,41.07,2.45,2.50,26],[95.88,37.91,2.0,1.91,21],[101.89,33.89,2.45,1.3,18]]){
 for(let i=0;i<count;i++){
  const a1=i*2.399,r=Math.sqrt(rand(i+Math.round(a*31))),x=a+Math.cos(a1)*r*rx,z=b+Math.sin(a1)*r*rz;
  const type=i%3===0?'rock':'tree';
  if(canPlace(x,z,type)&&(type!=='tree'||oval(x,z,97.63,36.92,.93,.70)>1)&&!objects.some(o=>o.radius>0&&(x-o.x)**2+(z-o.z)**2<.22**2))objects.push(scatter(x,z,i,type));
 }
}
// Reserve the visible shoulder plus the actor and scenery footprints.
export const WALK_SHOULDER=.32;
const signedClearance=p=>WALK_SHOULDER+.16+p.radius;
const placed=[];
for(const p of [...cape.props,...objects]){
 const valid=(x,z)=>canPlace(x,z,p.type)&&track(x,z).d>signedClearance(p)&&
  !placed.some(o=>o.radius>0&&Math.hypot(x-o.x,z-o.z)<o.radius+p.radius+.10);
 if(!p.radius){
  if(track(p.x,p.z).d>.27)placed.push(p);
  continue;
 }
 if(valid(p.x,p.z)){placed.push(p);continue;}
 // Move the same trunk/stone and its collider together; drop only when
 // no dry spot nearby can hold it without pinching the corridor.
 let fitted=false;
 for(const distance of [.13,.26,.39,.52]){
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=p.x+distance*Math.cos(a),z=p.z+distance*Math.sin(a);
   if(valid(x,z)){placed.push({...p,x,z});fitted=true;break;}
  }
  if(fitted)break;
 }
}
export const props=placed;
export const obstacle=(x,z)=>props.some(p=>p.radius>0&&(x-p.x)**2+(z-p.z)**2<p.radius**2);
