import {emitBamboo} from './springs-bamboo-art.mjs?v=bamboo1';
import {emitSpringPlant} from './springs-art.mjs?v=springs1';
import {emitCitadel} from './citadel-art.mjs?v=citadel1';
import {REED_SHAPE,REED_COLORS} from './cape-reuse.mjs?v=cape-reuse1';
import {curveIslandHeight,globePoint,globeHorizon,addCurvedSea} from './globe.mjs?v=cape-lens1';
import {cameras} from '../webgl/camera.mjs?v=cape-highland1';
import {studyProfile} from './study-profile.mjs?v=bamboo1';
import {ridgeChisel,valleyVeil} from './ridge-vista.mjs?v=ridge-vista1';
import {RIDGE_TRIAL,ridgeExtent} from './ridge-form.mjs?v=ridge-rebuild1';
import {inSurfaceStudy,createLandRead} from './land-reading.mjs?v=ridge-rebuild1';
import {mountainScarp,inPassTread,passTread,passToeStops,passToe} from './pass-route-ink.mjs?v=pass-route1';
import {routeCue} from './bridge-route-ink.mjs?v=bridge-route1';
import {CEL_LIGHT,CEL_TINT,celBand} from './cel-light.mjs?v=field-cel1';
import {isFlowerBridge,bridgeSection,emitBridgeDetails,bridgeContact,riverFinish} from './bridge-diorama.mjs?v=field-ink1';
import {fieldForm} from './field-form.mjs?v=fieldparity1';
import {treeHeight,rockScale,cargoScale,harborScale,houseScale,roadProfiles} from './field-scale.mjs?v=fieldparity1';
import {placeBiota,decorationBlocks} from './biota.mjs?v=ground-reading1';
import {continentalShape} from './continental-relief.mjs?v=continental1';
import {STEP,X0,Z0,fineCell,landSample,actorGround} from './landform.mjs?v=bamboo1';
import {surfaceInk,snowCover,iceAt,detailPoints} from './terrain-detail.mjs?v=detail1';
import {deck,deckAt,deckHeight,fallsLine,basinAt,ringRoad,poolY,shelfAlcove} from './skybasin.mjs?v=basin1';
import {data as island,inIsland,toAtlas,center as canonCenter,hCell,tile as canonTile,HI,dry as canonDry,targets as canonTargets,shoreDry} from './hanamusubi.mjs?v=canon1';
import {scarAt,clawWalls,EAST_EDGE,cuts} from './claw.mjs?v=canon1';
import {compounds,buildingBlocks,drawHouse} from './settlements.mjs?v=scale3';
import {marks,landmarks,quays} from './world-data.mjs?v=fieldparity1';
import {X,Z,SEA,clamp,mix,sm,wave,coast,terrain,waters,pathInfo,bridges,support,fromWorld,walkable,bridgeZone,canTraverse} from './model.mjs?v=bamboo1';
import {unprojectSample} from '../corner/render.mjs?v=cape-highland1';
const STUDY=studyProfile();
const mint=[38,142,137], blue=[12,67,111], gold=[233,204,139], sand=[217,164,91];
const mc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const tint=(c,k)=>c.map(v=>Math.min(255,v*k));
const fract=x=>x-Math.floor(x), u=(x,z)=>fract(Math.sin(x*127.1+z*311.7)*43758.5453);
const roadEntrances=['autumn','westPort','eastPort','eastShore','mossPort','southPort','islandPort'].map(k=>marks[k]);
function paintTrack(col,x,z,r,scar,stone,n){
 if(r>.78)return col;
 let nearest=1.55**2;
 for(const [u,v] of roadEntrances)nearest=Math.min(nearest,(x-u)**2+(z-v)**2);
 const cut=scar?.zone>.4, fade=cut?0:sm((1.55-Math.sqrt(nearest))/.49);
 const {half,edge,ink}=roadProfiles[cut?'pass':'field'], ap=roadProfiles.approach;
 const rim=mix(half,ap.half,fade)+.044*Math.sin(x*5.1+z*6.2)+.031*Math.sin(x*11.4-z*7.9);
 const alpha=(1-sm((r-rim+edge*.55)/edge))*mix(ink,ap.ink,fade);
 const worn=cut?mc([133,108,97],[182,149,123],.42+n*.49):
   mc(mc(col,[178,152,92],.74),mc([186,154,95],[217,183,124],stone),fade);
 return mc(col,worn,alpha);
}
function material(x,z,h,c=coast(x,z)){
 const {d,id}=c, n=wave(x*1.5,z*1.5), f=wave(x*.7+40,z*.8);
 if(id==='study'&&d>0)return STUDY.pigment(x,z,h,d);
 const mainland=id==='east'||id==='main';
 if(d<=.015){
  const shoal=sm((d+(id==='islet'?.79:1.21))/(id==='islet'?.79:1.21)), reef=['reef','south'].includes(id);
  const swell=.50+.50*Math.sin(z*1.35+x*.37+wave(x*.29,z*.70)*1.7);
  const base=mc(blue,[20,91,124],sm(.38+f*.52+swell*.14));
  const near=mc(base,reef?[47,176,154]:mint,shoal*(reef?.91:id==='islet'?.56:.73));
  if(mainland&&d>-.62){
   // A short, legible shallow ledge instead of one diffuse blue halo.
   const shelf=sm((d+.61)/.16), wash=sm((d+.19)/.16);
   const shallow=mc(base,[54,134,138],shelf*.72);
   return mc(shallow,[183,204,163],wash*(.49+n*.15));
  }
  const seaTone=mc(near,[210,237,202],sm((d+.20)/.24)*(.36+n*.19));
  return id==='study'&&d> -1.55?mc(seaTone,STUDY.pigment(x,z,h,d),sm((d+1.55)/.76)):seaTone;
 }
 if(id==='skybasin'){
  const rim=basinAt(x,z),road=ringRoad(x,z).d,water=rim<.72;
  if(water){
   const teal=mc([9,56,84],[67,172,164],sm(rim/.76));
   return mc(teal,[156,221,205],sm((rim-.64)/.11)*.35*sm(.4+n*.7));
  }
  const stone=mc([75,93,93],[141,149,135],sm(.38+n*.73));
  const stripe=mc([93,108,101],[166,157,124],sm(.49+.43*Math.sin(h*91+z*.32+x*.61)));
  const lower=mc([113,121,119],[167,159,136],.42+n*.45);
  const pine=mc([39,91,79],[124,152,85],sm(.42+n*.70+f*.37));
  const high=sm((rim-1.10)/.37)*sm((h-.23)/.34);
  const material=mc(mc(lower,mc(stone,stripe,.42),sm((h-.10)/.57)),pine,high*.94);
  const shore=sm((.7-d)/.56);
  return mc(mc(material,[143,133,108],shore*.52),mc([151,144,123],[211,193,143],.6+n*.45),(1-sm((road-.21)/.41))*.92);
 }
 const w=waters(x,z),r=pathInfo(x,z).d,scar=x>99?scarAt(x,z):null;
 const beach=(['south','reef','islet'].includes(id)?.94:.41)*sm((.68-d)/.64), rock=sm((h-.34)/.9);
 const snowy=id==='main'?snowCover(x,z,h)*.89+sm((h-.34-.07*n)/.45)*sm((x-17)/6)*sm((44+2*n-x)/9)*sm((15-z)/5.0)+sm((h-.82)/.41)*sm((47-x)/9)*sm((11.8-z)/5.0):0;
 const dry=id==='main'?sm((x-47+n*3)/8.3)*(1-sm((x-65+n*2)/4.2))*sm((z-10)/5)*(1-sm((z-28+.9*n)/5)):0;
 const rust=id==='main'?sm((x-42.5)/3.2)*(1-sm((x-56-n*2)/5.5))*sm((25-z+f*.55)/6.7)*sm((z-10)/2.8)*(.45+.55*sm((h-.22)/.52)):0;
 const aut=id==='main'?sm((x-32)/4)*(1-sm((x-46)/3))*sm((z-11)/4)*(1-sm((z-23)/5)):0;
 const green=id==='moss'?mc([37,75,58],[121,148,74],clamp(.48+f*.67+n*.39)):id==='east'?mc([40,93,80],[95,147,91],clamp(.52+f*.67+n*.4)):mc([67,108,59],[151,165,83],clamp(.53+f*.63+n*.37));
 let col=mc(green,[107,111,105],rock*.93);
 const ledge=sm((.86-d)/.69)*(1-sm((.15-d)/.13))*(1-beach*.7)*(1-dry*.38);
 col=mc(col,mc([109,121,121],[163,148,111],clamp(.63+n*.50)),ledge*.88);
 col=mc(col,mc([155,98,61],[195,147,64],clamp(.58+n*.55)),aut*.80);
 const duneF=clamp(.49+.42*Math.sin(x*1.21+z*1.40+Math.sin(z*.69)*.92)+n*.07+.076*Math.cos(x*9.4+z*6.3+Math.sin(z*1.1)*.88));
 col=mc(col,mc(sand,[242,200,114],duneF),dry*.98);
 const layer=.5+.5*Math.sin(h*86+x*.71+z*.43);
 col=mc(col,mc([145,77,56],[207,117,72],layer),rust);
 col=mc(col,mc([155,190,197],[238,237,221],clamp(.64+n*.61)),clamp(snowy));
 if(scar?.zone>.002&&id==='east'){
  const l=.46+.54*sm(h/.71),layer=.5+.5*Math.sin(h*90+z*.68+x*.34);
  const ridge=mc([117,105,98],[174,131,116],clamp(.47+n*.53));
  const wall=mc([95,72,72],[183,131,107],clamp(layer*.77+n*.27));
  const gravel=mc([73,66,69],[137,115,109],clamp(.38+n*.82));
  const rimInk=scar.wall*.65;
  col=mc(col,mc(mc(ridge,wall,rimInk),gravel,scar.floor*.94),scar.zone*(.73+.24*l));
 }
 if(id==='volcano'){
   col=mc([75,71,70],[117,82,67],sm(h*1.4+n*.57));
   if(Math.hypot((x-63.5)/.73,(z-42.48)/.55)<1)col=mc([125,43,38],[252,124,45],.55+wave(x*6,z*6)*.48);
 }
 if(id==='main'&&x>34&&x<45&&z>14&&z<20&&r>.55){
   const tx=x-39.2,tz=(z-17.5)*1.46,t=Math.hypot(tx,tz), terraces=fract((t+wave(x,z)*.29)*1.48);
   col=mc(col,mc([86,92,54],[205,166,70],sm(terraces/.31)),.78*sm(1-t/6));
 }
 // Distinguish the actual cut faces from vegetated tops, and wet rock
 // from dry turf. Local colors trace the same surfaces as the mesh.
 if(mainland&&d>.055){
  const f=continentalShape(x,z,id,d);
  const t=f.grain, verge=sm((r-.26)/.54);
  if(f.stone>0){
   const rock=f.kind==='red'?mc([105,72,62],[188,131,99],t):
    f.kind==='dunes'?mc([154,116,70],[211,169,108],t):
    f.kind==='moraine'?mc([139,156,152],[212,224,213],t):
    f.kind==='marine'?mc([91,105,101],[166,163,130],t):
    mc([72,101,98],[148,152,129],t);
   col=mc(col,rock,Math.min(.93,f.stone*1.61)*verge*sm((d-.055)/.34));
  }
  const step=fieldForm(x,z,id), bank=sm((r-.29)/.33)*sm((d-.08)/.38);
  if(step.face||step.lip){
   const warm=x>43&&x<53, stone=warm?[170,111,81]:[139,150,122], lower=warm?[116,77,70]:[86,113,103];
   col=mc(col,mc(lower,stone,clamp(step.lip+n*.22)),bank*step.face*.82);
  }
  if(step.worn)col=mc(col,x>43&&x<53?[126,100,83]:[90,116,102],step.worn*bank*.52);
  if(f.cut>0)col=mc(col,id==='east'?[65,103,93]:[125,116,91],sm(f.cut/.118)*verge*.48);
  if(id==='east'&&x>91.7&&x<100&&z>17&&z<24){
    const shelf=.21+.065*Math.sin(z*3.9+x*3.1)+.048*Math.cos(x*7.5);
    const edge=sm((z-17)/.60)*sm((24-z)/.88)*sm((x-91.7)/.65)*sm((100-x)/.76);
    const waveCut=(1-sm((d-shelf)/.28))*sm((d-.01)/.17);
    col=mc(col,mc([116,128,116],[198,181,131],sm((shelf+.19-d)/.26)),edge*waveCut*.89*verge);
  }
 }
 col=mc(col,gold,beach);
 const shoreSand=id==='south'?sm(1-Math.hypot((x-46.7)/2.23,(z-49.5)/1.8)):0;
 col=mc(col,mc(gold,[222,178,102],clamp(.43+n*.69)),shoreSand*.93);
 const cape=id==='home'?sm(1-Math.hypot((x-6.1)/1.38,(z-36.5)/1.27)):0;
 col=mc(col,[156,151,116],cape*.61);

 if(mainland&&d<.68){
  // Resolve coastal ground into exposed rock, sand and a narrow damp
  // edge instead of one pale gradient. Keep the outline and elevation.
  const seam=.27+.066*Math.sin(x*4.6-z*3.2)+.042*Math.sin(z*8.3+x*6.7);
  const sandBand=(1-sm((d-seam)/.16))*(1-rock*.80);
  const damp=1-sm((d-.075)/.145), grains=.5+.5*Math.sin(x*20.2+z*18.5);
  const sandFace=mc(mc([151,134,103],[204,177,123],.40+n*.39+grains*.19),
                   [119,124,106],damp*.43);
  col=mc(col,sandFace,sandBand*.79);
 }
 if(!['volcano','islet'].includes(id))col=paintTrack(col,x,z,r,scar,duneF,n);
 if(id==='east'&&w.brook<.19){
  if(w.brook<0){
   const foam=sm(1-Math.min(Math.abs(z-19.43),Math.abs(z-21.44))/.19);
   col=mc(mc([37,92,99],[88,163,143],sm(.55+n*.52-w.brook*.65)),[184,220,192],foam*.58);
  }else{
   const wet=1-sm(w.brook/.19);
   col=mc(col,mc([84,103,93],[153,161,111],sm(w.brook/.21+n*.17)),wet*.68);
  }
 }else if(w.lake<0){
  if(id==='east'){
   const lag=sm((w.lake+.41)/.40), current=.48+n*.28+.16*Math.sin(x*7.4-z*4.25);
   col=mc(mc([24,86,91],[52,119,112],current),mc([75,153,133],[145,187,150],current),lag);
  }else col=id==='moss'?mc([53,120,112],[127,171,143],.57+n*.45):mc([72,155,189],[171,218,231],.53+n*.55);
 }else if(id==='east'&&w.lake<.24&&r>.28){
  col=mc(col,mc([99,133,109],[164,167,116],sm(.55+n*.65)),(1-sm(w.lake/.24))*sm((r-.28)/.24)*.78);
 }else if(w.river<.013)col=w.part==='moss'?mc([41,103,106],[101,165,144],.56+n*.48):mc([46,132,168],[119,194,198],.58+n*.45);
 return col;
}
export function build(withBiota=true,battleBuildings=null,diorama=false,outline=false,passTrial=false,surfaceTrial=false,horizonTrial=false,fieldLens=false){
 const g=[],outlineRanges=outline?[]:null;let seed=5227;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 if(battleBuildings)battleBuildings.trees=[];
 const markInk=(from,kind)=>{if(outlineRanges&&g.length>from)outlineRanges.push([from,g.length,kind]);};
 const markTree=(from,x,y,z,h,broad=false,style='mixed')=>{
  markInk(from,1);
  if(battleBuildings&&g.length>from)battleBuildings.trees.push({
   from,to:g.length,x:X(x),y,z:Z(z),h,broad,style,sx:1.52,sy:Math.min(7,Math.max(3.1,(.60+h*1.25)/h))
  });
 };
 const P=(x,y,z)=>[X(x),y,Z(z)];
 const T=(a,b,c,col)=>{for(const p of [a,b,c])g.push(...p,...col);};
 const Q=(a,b,c,d,col)=>{T(a,b,c,col);T(a,c,d,col);};
 const box=(x,y,z,w,h,b,col)=>{const a=x-w/2,c=x+w/2,d=z-b/2,e=z+b/2,v=y+h;
  Q(P(a,v,d),P(a,v,e),P(c,v,e),P(c,v,d),tint(col,1.16));
  Q(P(a,y,e),P(c,y,e),P(c,v,e),P(a,v,e),col);
  Q(P(a,y,d),P(a,v,d),P(c,v,d),P(c,y,d),tint(col,.80));
  Q(P(a,y,d),P(a,y,e),P(a,v,e),P(a,v,d),tint(col,.90));
  Q(P(c,y,d),P(c,v,d),P(c,v,e),P(c,y,e),tint(col,.75));
 };
 // Shared node colors eliminate triangle-edge stair bands in close-up without blurring the sprite.
 const step=STEP,x0=X0,z0=Z0,nx=Math.ceil((EAST_EDGE+13)/step),nz=286,ww=nx+1;
 const h=new Float32Array(ww*(nz+1)),colors=new Uint8Array(h.length*3);
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=x0+i*step,z=z0+j*step,c=coast(x,z),k=j*ww+i;
  h[k]=landSample(x,z,c);
  colors.set(tint(material(x,z,h[k],inIsland(x,z)?{id:"sea",d:-3}:c),.977+rand()*.047),k*3);
 }
 const cache=new Map();
 function node(i,j){
  const x=x0+i*step/2,z=z0+j*step/2;
  if(!(i%2||j%2)){
   const k=(j/2)*ww+i/2,c=k*3;
   return [X(x),h[k],Z(z),colors[c],colors[c+1],colors[c+2]];
  }
  const key=j*(2*ww)+i;
  if(cache.has(key))return cache.get(key);
  const c=coast(x,z),y=landSample(x,z,c);
  const v=[X(x),y,Z(z),...tint(material(x,z,y,c),.985+u(x,z)*.029)];
  cache.set(key,v);return v;
 }
 const triangle=(a,b,c)=>g.push(...a,...b,...c);
 function refined(i,j){return fineCell(x0+i*step,z0+j*step);}
 function plot(i,j,m,split){
  const a=i*2,b=j*2,n=m*2;
  // Split neighboring edges too, so the fine patches join the old mesh
  // at exactly the same 3D edge vertices rather than forming cracks.
  const le=m===1&&refined(i-1,j),be=m===1&&refined(i,j+1),
        ri=m===1&&refined(i+1,j),to=m===1&&refined(i,j-1);
  const A=node(a,b),B=node(a,b+n),C=node(a+n,b+n),D=node(a+n,b);
  if(split){
   const L=node(a,b+1),F=node(a+1,b+2),R=node(a+2,b+1),N=node(a+1,b),M=node(a+1,b+1);
   triangle(A,L,M);triangle(A,M,N);triangle(L,B,F);triangle(L,F,M);
   triangle(M,F,C);triangle(M,C,R);triangle(N,M,R);triangle(N,R,D);
  }else if(le||be||ri||to){
   const border=[A];if(le)border.push(node(a,b+1));border.push(B);
   if(be)border.push(node(a+1,b+2));border.push(C);
   if(ri)border.push(node(a+2,b+1));border.push(D);
   if(to)border.push(node(a+1,b));
   const mid=node(a+1,b+1);
   for(let k=0;k<border.length;k++)triangle(mid,border[k],border[(k+1)%border.length]);
  }else{triangle(A,B,C);triangle(A,C,D);}
 }
 for(let j=0;j<nz;j+=2)for(let i=0;i<nx;i+=2){
  const k=j*ww+i;
  const touched=[-1,0,1,2].some(v=>[-1,0,1,2].some(u=>refined(i+u,j+v)));
  const open=!touched&&i+2<=nx&&j+2<=nz&&[0,1,2,ww,ww+1,ww+2,2*ww,2*ww+1,2*ww+2].every(a=>h[k+a]<=SEA+.00001);
  if(open){plot(i,j,2,false);continue;}
  for(let v=j;v<Math.min(j+2,nz);v++)for(let u=i;u<Math.min(i+2,nx);u++)plot(u,v,1,refined(u,v));
 }

 const groundEnd=g.length;
 function lump(x,y,z,r,high,col,kind=0){
  const from=g.length,cnt=kind===1?5:6,t=rand()*6.28,m=[],a=[],b=[];
  for(let k=0;k<cnt;k++){
   const w=t+k*6.283185/cnt,rr=r*(.80+rand()*.27),dx=Math.cos(w)*rr,dz=Math.sin(w)*rr*.78;
   a.push(P(x+dx*.62,y,z+dz*.62));m.push(P(x+dx,y+high*(.50+rand()*.16),z+dz));b.push(P(x+dx*.51+r*.08,y+high*(.83+rand()*.16),z+dz*.51));
  }
  for(let k=0;k<cnt;k++){
   const j=(k+1)%cnt, c=tint(col,.86+rand()*.27);
   Q(a[k],a[j],m[j],m[k],tint(c,.82));Q(m[k],m[j],b[j],b[k],c);T(b[k],b[j],P(x+.09*r,y+high,z),tint(c,1.09));
  }
  if(high>=.075)markInk(from,3);
 }
 function cedar(x,y,z,h,c,broad=false){
  const canon=inIsland(x,z);
  if(!canon)h=treeHeight(h);
  if(h<(canon?.09:.044))return;
  const from=g.length;
  box(x,y,z,h*1.15,h*.45,h*.82,[85,68,46]);
  if(broad){
   for(let i=0;i<6;i++){const angle=i*2.399,r=h*(.60+rand()*.68),px=x+Math.cos(angle)*r,pz=z+Math.sin(angle)*r*.76;
    lump(px,y+h*(.26+rand()*.22),pz,h*(.82+rand()*.46),h*(.43+rand()*.37),tint(c,.87+rand()*.21));}
  }else{
   for(let i=0;i<3;i++){
    const r=h*(1.19-i*.22),yy=y+h*(.15+i*.235),p=P(x+.14*r,yy+h*.55,z-.1*r);
    const a=[];for(let k=0;k<7;k++)a.push(P(x+Math.cos(k*6.283/7)*r,yy,z+Math.sin(k*6.283/7)*r*.74));
    for(let k=0;k<7;k++)T(a[k],a[(k+1)%7],p,tint(c,.78+rand()*.29+i*.092));
   }
  }
  if(!canon)markTree(from,x,y,z,h,broad);else markInk(from,1);
 }
 // Separate objects have a deterministic seed and are placed by foot, independent of the concept image.
 for(let i=0;i<9300;i++){
  const x=rand()*EAST_EDGE,z=rand()*55;const l=coast(x,z);
  if(l.d<.16||l.id==='study'||l.id==='home'||l.id==='skybasin'||l.id==='volcano'||l.id==='islet')continue;
  const dir=l.id==='main',n=wave(x,z),h=landSample(x,z,l),w=waters(x,z),r=pathInfo(x,z).d;
  if(buildingBlocks(x,z,.31)||w.river<.28||w.lake<.16||w.brook<.16||r<.59||landmarks.some(([id])=>Math.hypot(x-marks[id][0],z-marks[id][1])<.77))continue;
  const scar=x>99?scarAt(x,z):null;
  const dry=scar?.zone>.59&&rand()>.08||dir&&x>48&&x<65&&z>12&&z<29,snow=dir&&z<10.5&&x>20&&x<44&&h>.57;
  const maple=dir&&x>32&&x<46&&z>11.8&&z<22.8,pink=l.id==='home'&&Math.hypot((x-11.2)*.74,z-36.37)<2.55;
  const clump=.45+.51*wave(x*.92,z*.88)+.32*wave(x*1.5+15,z*1.2);
  const strongForest=x<23||l.id==='moss'||l.id==='east'||l.id==='home'||l.id==='reef'||l.id==='south';
  if(!dry&&rand()<clamp((clump-.17)*(strongForest?1.98:maple?1.74:.76))&&(!snow||rand()<.25)){
   const col=l.id==='moss'?mc([30,78,60],[107,141,79],rand()):pink?mc([175,89,127],[248,163,181],rand()):maple?mc([148,56,42],[237,151,57],rand()):
      snow?mc([44,95,93],[163,191,185],rand()):mc([29,72,60],[104,139,64],rand());
   cedar(x,h-.014,z,(strongForest?.19:.16)*(rand()*.78+.65),col,pink||maple||i%4===0&&(!snow));
  }else if(rand()<.25||l.d<.52&&rand()<.88){
   const c=scar?.zone>.5?[131,100,93]:l.id==='moss'?[96,116,91]:dry?[172,120,84]:snow?[165,188,190]:l.d<.65?[106,115,111]:[130,139,92];
   lump(x,h-.015,z,rockScale*(.13+rand()*(l.d<.60?.34:.25)),rockScale*(.04+rand()*.105),c,1);
  }else if(rand()<.32&&l.id==='main'&&x<46&&z>18){
   const s=.055+rand()*.13,c=rand()>.7?[208,187,110]:[123,151,72];
   T(P(x-s,h+.005,z),P(x+s,h+.005,z),P(x+(rand()-.5)*s,h+.046,z-.028),c);
  }
 }
 // Broken stone ribs follow the landform, not the path. Some lie flat where the slopes taper.
 for(const [x,z,r] of clawWalls)for(let i=0;i<11;i++){
  const a=i*2.399,d=rand()*r*1.3,xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d*.98,dist=pathInfo(xx,zz).d;
  if(dist<.60||coast(xx,zz).d<.5)continue;
  const y=landSample(xx,zz),w=rockScale*(.11+rand()*.38),h=rockScale*(.11+rand()*.34);
  lump(xx,y-.031,zz,w,h,mc([101,77,76],[170,123,110],rand()),1);
 }
 for(const line of cuts)for(const [i,[a,b]] of line.entries()){
   if(!i||i===line.length-1)continue;
   for(let j=0;j<13;j++){
    const x=a+(rand()-.5)*2.3,z=b+(rand()-.5)*2.1;
    if(pathInfo(x,z).d<.64||coast(x,z).d<.31)continue;
    lump(x,landSample(x,z)-.022,z,rockScale*(.09+rand()*.18),rockScale*(.024+rand()*.16),mc([137,110,96],[110,82,76],rand()),1);
   }
 }
 // Core of the island stays open and smooth; old pine clusters frame three different traversable shelves.
 for(let i=0;i<430;i++){
  const x=109.6+rand()*17,z=35.3+rand()*11.25,c=coast(x,z);
  if(c.id!=='skybasin'||c.d<.24||ringRoad(x,z).d<.67)continue;
  const r=basinAt(x,z),y=terrain(x,z),[fx,fz]=fallsLine[0];
  if(r<.80||Math.abs(x-fx)<.74&&z>fz-.44&&z<fallsLine.at(-1)[1]+.41)continue;
  if(r>1.29&&rand()<.74){
   const col=mc([39,84,76],[94,139,90],rand());
   cedar(x,y-.017,z,.124+rand()*.227,col,i%6===0);
  }else if(rand()<.73){
   lump(x,y-.035,z,.12+rand()*.38,.075+rand()*.21,mc([77,100,97],[137,147,126],rand()),1);
  }
 }
 function beam(a,b,w,h,c){
  const [x,y,z]=a,[u,v,t]=b,dx=u-x,dz=t-z,n=Math.hypot(dx,dz)||1,rx=-dz/n*w,rz=dx/n*w;
  const p=[P(x-rx,y,z-rz),P(x+rx,y,z+rz),P(u+rx,v,t+rz),P(u-rx,v,t-rz)];
  const q=[P(x-rx,y+h,z-rz),P(x+rx,y+h,z+rz),P(u+rx,v+h,t+rz),P(u-rx,v+h,t-rz)];
  Q(...q,tint(c,1.14));
  for(let i=0;i<4;i++){const j=(i+1)%4;Q(p[i],p[j],q[j],q[i],tint(c,i%2?.88:1));}
 }
 function drapeBridge(){
  const cedar=[131,88,53],rope=[179,153,106],anchor=[103,126,113];
  const D=(t,v,up=0)=>{const [x,z]=deckAt(t,v);return [x,deckHeight(t)+up,z];};
  for(const t of [0,1]){
   for(const v of [-deck.half-.06,deck.half+.06]){
    const [x,y,z]=D(t,v),h=terrain(x,z);
    box(x,Math.min(y-.048,h),z,.33,.108,.29,anchor);
    box(x,y-.05,z,.192,.47,.160,cedar);box(x,y+.390,z,.24,.05,.21,[173,136,85]);
   }
   beam(D(t,-deck.half-.10,.385),D(t,deck.half+.10,.385),.072,.048,cedar);
   const d=t===0?.095:-.095;
   for(const v of [-deck.half-.045,deck.half+.045])beam(D(t,v,.28),D(t+d,v,.018),.024,.024,[142,114,79]);
  }
  for(let i=0;i<49;i++){
   const t=i/49,u=(i+.88)/49,b=(i+1)/49,wide=deck.half;
   const p=(t,v,dy=0)=>P(...D(t,v,dy));
   Q(p(t,-wide),p(t,wide),p(u,wide),p(u,-wide),tint([171,130,82],.84+rand()*.28));
   Q(p(t,wide,-.029),p(u,wide,-.029),p(u,wide),p(t,wide),tint(cedar,.85));
   Q(p(t,-wide,-.029),p(u,-wide,-.029),p(u,-wide),p(t,-wide),tint(cedar,.79));
   const high=t=>.16+.195*(1-4*t*(1-t));
   for(const side of [-1,1]){
    const v=side*(wide+.018);
    beam(D(t,v,high(t)),D(b,v,high(b)),.019,.017,rope);
    beam(D(t,v,.082),D(b,v,.082),.012,.010,tint(rope,.82));
    if(i%4===1){const [x,y,z]=D(t,v);box(x,y-.04,z,.038,high(t)+.041,.034,[121,89,61]);}
   }
  }
 }
 drapeBridge();
 // Water panels follow the same curve as the animation anchor points.
 for(let i=1;i<fallsLine.length;i++){
  const [a,b,c]=fallsLine[i-1],[x,z,y]=fallsLine[i];
  for(let j=0;j<13;j++){
   const w=.34+Math.max(0,i-2)*.071,u=-w+2*w*j/13,v=-w+2*w*(j+1)/13;
   const d=.012*Math.cos(j*2.2+i);
   Q(P(a+u,c,b+d),P(a+v,c,b+d),P(x+v,y,z+d),P(x+u,y,z+d),
     tint(mc([60,155,164],[229,245,222],.62),.82+rand()*.28));
  }
 }
 // Small, terrain-specific accents. Keep firm surfaces and roads exactly as before.
 const sites=detailPoints((kind,x,z)=>{
  const c=coast(x,z),w=waters(x,z),y=landSample(x,z,c);
  const target=kind==='swamp'?'moss':kind==='shell'?'south':kind==='shale'?'east':'main';
  if(c.id!==target||c.d<.20||w.river<.10||w.lake<.05||buildingBlocks(x,z,.08))return null;
  const road=pathInfo(x,z).d;
  if(kind==='snow'&&(iceAt(x,z)<1.09||snowCover(x,z,y)<.18))return null;
  if(kind==='shale'&&(scarAt(x,z).zone<.5||Math.abs(terrain(x+.09,z)-terrain(x-.09,z))>.14))return null;
  if(kind==='swamp'&&(road<.40||y>.38))return null;
  if(kind==='shell'&&(road<.30||c.d>1.2))return null;
  return y;
 });
 for(const {kind,x,z,y,turn,u} of sites){
  const dx=Math.cos(turn),dz=Math.sin(turn),near=pathInfo(x,z).d<.56;
  const mark=(a,b,w,c)=>{const f=(x,z)=>P(x,terrain(x,z)+.005,z);
   T(f(x+a,z+b),f(x+a+dx*w+dz*w*.53,z+b+dz*w-dx*w*.53),f(x+a+dx*w-dz*w*.47,z+b+dz*w+dx*w*.47),c);
  };
  if(kind==='snow'){
   mark(0,0,.14+u*.15,u>.55?[217,228,216]:[183,205,202]);
   if(u>.73&&!near)lump(x,y-.012,z,.066+u*.091,.050,[170,191,190],1);
   if(u<.35&&!near)T(P(x-.016,y,z),P(x+.026,y,z),P(x+.048,y+.076+u*.11,z-.03),[128,127,94]);
  }else if(kind==='sand'){
   mark(0,0,.085+u*.18,u>.53?[232,196,128]:[180,131,77]);
   if(u>.69&&!near){
    for(let q=0;q<3;q++){const a=q*2.39,k=.014+u*.017;
     T(P(x-k,y,z),P(x+k,y,z),P(x+Math.cos(a)*.087,y+.052+u*.068,z+Math.sin(a)*.068),q===2?[172,151,91]:[130,114,72]);}
   }
  }else if(kind==='shale'){
   mark(0,0,.12+u*.13,u>.57?[188,151,131]:[119,100,99]);
   if(u>.57&&!near)lump(x,y-.016,z,.043+u*.077,.032+u*.050,[152,118,104],1);
  }else if(kind==='autumn'){
   mark(0,0,.047+u*.075,u>.55?[215,136,62]:[162,91,47]);mark(dx*.05,dz*.107,.071,[178,117,58]);
  }else if(kind==='swamp'){
   T(P(x-.020,y,z),P(x+.023,y,z),P(x+dx*.086,y+.088+u*.085,z+dz*.083),[115,148,86]);
   mark(dx*.05,dz*.06,.10,[101,132,77]);
  }else if(kind==='shell'){
   mark(0,0,.044+u*.069,u>.54?[241,220,177]:[164,150,131]);
   if(u>.67)mark(.035,.013,.056,[235,213,175]);
  }
 }
 const houseTools={P,T,Q,terrain};
 function inkHouse(params,tools){
  const from=g.length;
  drawHouse(params,tools);
  markInk(from,2);
 }
 function house(x,z,k,roof=[89,74,64],y){
  if(!inIsland(x,z)&&y==null)k=houseScale(k,roof[0]>130?'hut':'farmhouse');

  inkHouse({x,z,scale:k,yaw:0,style:y==null?(roof[0]>130?'hut':'farmhouse'):'watch',base:y},houseTools);
 }
 function compound(id){
  for(const b of compounds[id]??[]){
   // Overview markers stay at their existing sizes and retain collision.
   // Battle uses the same building geometry, location and ground reference,
   // with doors scaled to a standing character rather than a map emblem.
   if(battleBuildings){
    const begin=g.length;
    const target=b.style==='hut'?1.43:b.style==='watch'?1.48:1.32;
    drawHouse({...b,scale:target,xzScale:target*.96,battle:true},houseTools);
    const vertices=new Float32Array(g.splice(begin));
    inkHouse(b,houseTools);
    battleBuildings.push({from:begin,to:g.length,vertices});
   }else inkHouse(b,houseTools);
  }
  if(id==='home')for(const [x,z,h] of [[10.76,36.46,.31],[8.90,37.98,.33],[12.47,35.54,.28],[13.05,39.57,.31],[13.82,38.73,.24],[11.14,38.05,.21],[9.8,38.41,.22],[11.94,39.59,.20]]){
   cedar(x,terrain(x,z),z,h,mc([182,81,128],[234,145,169],rand()),true);
  }
  if(id==='autumn')for(const [x,z,h] of [[37.03,17.48,.27],[38.55,15.48,.30],[39.94,17.59,.31],[40.34,18.52,.28],[36.7,19.13,.23]])cedar(x,terrain(x,z),z,h,mc([171,65,51],[236,129,70],rand()),true);
 }
 function torii(x,z,k){
  const from=g.length,h=terrain(x,z),red=[182,66,46],wood=[144,73,58];
  for(const a of [-.34,.34])box(x+a*k,h,z,.102*k,.31*k,.102*k,red);
  box(x,h+.211*k,z,1.03*k,.038*k,.09*k,red);
  box(x,h+.31*k,z,1.22*k,.048*k,.11*k,[205,90,55]);
  box(x,h+.348*k,z,1.31*k,.026*k,.135*k,[121,60,44]);
  box(x,h-.011,z,1.0*k,.017*k,.53*k,[155,142,100]);
  markInk(from,2);
  if(inIsland(x,z))house(x+.13*k,z-.64*k,.79*k,wood);
  else inkHouse({x:x+.13*k,z:z-.64*k,style:'hut',scale:.79*k,yaw:0},houseTools);
 }
 function walkway(a,b,w,rail=false){
  const from=g.length,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ux=-dz/len,uz=dx/len;
  const sides=t=>[a[0]+dx*t,a[1]+dz*t];
  const h0=terrain(...a)+.029,h1=Math.max(SEA+.060,terrain(...b)+.029);
  const N=Math.ceil(len/.17);
  for(let i=0;i<N;i++){
   const o=i/N,t=(i+1)/N,[x,z]=sides(o),[xx,zz]=sides(t),y=mix(h0,h1,o),yy=mix(h0,h1,t);
   for(const side of [-1,1]){
    Q(P(x+ux*w*side,y-.02,z+uz*w*side),P(xx+ux*w*side,yy-.02,zz+uz*w*side),P(xx+ux*w*side,yy,zz+uz*w*side),P(x+ux*w*side,y,z+uz*w*side),[102,75,49]);
    if(rail){
     const lift=.086;Q(P(x+ux*w*side,y+lift,z+uz*w*side),P(xx+ux*w*side,yy+lift,zz+uz*w*side),P(xx+ux*w*side,yy+lift+.02,zz+uz*w*side),P(x+ux*w*side,y+lift+.02,z+uz*w*side),[179,69,44]);
     if(i%3===0)box(x+ux*w*side,y,z+uz*w*side,.065,.11,.058,[160,67,43]);
    }else if(i%4===1)box(x+ux*w*.81*side,SEA-.035,z+uz*w*.81*side,.095,y-SEA+.035,.08,[97,73,52]);
   }
   Q(P(x+ux*w,y,z+uz*w),P(xx+ux*w,yy,zz+uz*w),P(xx-ux*w,yy,zz-uz*w),P(x-ux*w,y,z-uz*w),tint([171,128,84],.83+rand()*.35));
  }
  markInk(from,2);
 }
 for(const [a,b,w] of bridges){
  walkway(a,b,w*.90,true);
  if(diorama&&isFlowerBridge(a,b)){
   const quad=(a,b,c,d,col)=>Q(P(...a),P(...b),P(...c),P(...d),col);
   const tri=(a,b,c,col)=>T(P(...a),P(...b),P(...c),col);
   const from=g.length;
   emitBridgeDetails({quad,tri,terrain,walkable,pathInfo,waters},bridgeSection(a,b,w*.90,terrain),diorama===2?2:1,()=>markInk(from,2));
  }
 }
 for(const [id,kind,nominal] of landmarks){
  const k=['harbor','tower','torii'].includes(kind)?nominal*harborScale:nominal;
  const [x,z]=marks[id];
  if(kind==='bridge')continue;
  if(kind==='arrivalstone'){
   const gx=x+.04,gz=z+.47,y=terrain(gx,gz);
   // Weathered site of arrival, not another usable portal.
   for(const [offset,size,cap] of [[-.38,.31,.29],[.39,.39,.37]]){
    const px=gx+offset;
    lump(px,y-.014,gz,.22*rockScale,size*rockScale,[108,130,120],1);
    box(px-cap*.30,y+size*.33,gz+.060,cap*rockScale,.031,.034,[154,175,150]);
   }
   for(let i=0;i<9;i++){
    const f=i/8,a=Math.PI*f,px=gx+.50*Math.cos(a),pz=gz-.14-.42*Math.sin(a);
    const yy=terrain(px,pz);
    lump(px,yy-.010,pz,.10*rockScale,.018,[151,170,145],1);
   }
   continue;
  }
  if(kind==='skylook'||kind==='skyrear'){
   // Short stone lookout wall wraps around the edge, without seizing the route.
   const y=terrain(x,z);
   for(let j=0;j<9;j++){
    const t=j/8,xx=x+(t-.47)*1.38,zz=z+.51+.18*Math.sin(t*Math.PI),h=terrain(xx,zz);
    box(xx,h-.045,zz,.139,.099,.18,mc([124,128,112],[158,156,128],rand()));
   }
   for(const dx of [-.87,.89]){
    const xx=x+dx,zz=z+.43,h=terrain(xx,zz);box(xx,h-.035,zz,.20,.178,.198,[131,140,121]);
   }
   continue;
  }
  if(kind==='skypool'){
   for(let j=0;j<12;j++){
    const t=j/11,xx=x-.44+Math.cos(t*Math.PI)*.49,zz=z+.47+Math.sin(t*Math.PI)*.62,h=terrain(xx,zz);
    if(ringRoad(xx,zz).d>.36)lump(xx,h-.008,zz,.09+rand()*.14,.042+rand()*.07,[146,151,131],1);
   }
   continue;
  }
  if(kind==='skyledge'){
   // Set the alcove on the uphill edge, not in front of the only walkable shelf.
   const [xx,zz]=shelfAlcove([x,z]),h=terrain(xx,zz);
   for(const d of [-.37,.37])box(xx+d,h-.038,zz,.26,.25,.23,[104,123,113]);
   box(xx,h+.195,zz,.93,.085,.31,[99,113,104]);box(xx,h-.024,zz-.06,.70,.025,.49,[154,145,117]);
   box(xx,h+.008,zz+.20,.49,.137,.031,[38,58,57]);
   continue;
  }
  if(kind==='brokenpass'){
   const ash=[127,117,111],brick=[146,130,119];
   for(const side of [-1,1]){
    const xx=x+.25+side*.67,zz=z+.20, y=terrain(xx,zz);
    box(xx,y,zz,.34,.026,.31,ash);
    const stack=side<0?6:3;
    for(let i=0;i<stack;i++){
     const j=i*.037;
     box(xx+(rand()-.5)*i*.025,y+j+.022,zz+(rand()-.5)*.06,.25-i*.014,.034,.236-i*.011,tint(brick,.79+rand()*.35));
    }
    if(side<0)box(xx-.017,y+stack*.037+.021,zz,.32,.034,.26,[99,93,92]);
   }
   for(let i=0;i<14;i++){
    const a=i*2.399,xx=x+.79+Math.cos(a)*(.43+rand()*.72),zz=z+.23+Math.sin(a)*1.10;
    if(pathInfo(xx,zz).d<.40)continue;
    lump(xx,terrain(xx,zz)-.01,zz,rockScale*(.12+rand()*.17),rockScale*(.05+rand()*.13),[141,123,116],1);
   }
   continue;
  }
  if(kind==='clawoverlook'){
   for(let i=0;i<11;i++){
    const xx=x-.73+i*.15,zz=z+.36+Math.sin(i*.31)*.25,y=terrain(xx,zz);
    lump(xx,y-.018,zz,.101,.050+rand()*.047,mc([151,134,118],[120,99,101],rand()),1);
   }
   continue;
  }
  if(kind==='truce'){
   const xx=x+.02,zz=z-.71,h=terrain(xx,zz),blue=[107,128,125],warm=[154,130,115];
   box(xx,h-.017,zz,.66,.029,.43,[124,118,110]);
   for(const [off,tilt,col] of [[-.23,.040,blue],[.23,-.033,warm]]){
    box(xx+off,h+.02,zz,.30,.068,.35,tint(col,.78));
    const a=P(xx+off-.11,h+.087,zz+.11),b=P(xx+off+.11,h+.087,zz+.11),c=P(xx+off+.094+tilt,h+.33,zz+.09),d=P(xx+off-.084+tilt,h+.348,zz+.09);
    Q(a,b,c,d,col);Q(P(xx+off+.11,h+.087,zz-.11),P(xx+off-.11,h+.087,zz-.11),P(xx+off-.084+tilt,h+.348,zz-.09),P(xx+off+.094+tilt,h+.33,zz-.09),tint(col,.73));
    Q(a,d,P(xx+off-.084+tilt,h+.348,zz-.09),P(xx+off-.11,h+.087,zz-.11),tint(col,.82));
    Q(b,P(xx+off+.11,h+.087,zz-.11),P(xx+off+.094+tilt,h+.33,zz-.09),c,tint(col,.87));
    Q(d,c,P(xx+off+.094+tilt,h+.33,zz-.09),P(xx+off-.084+tilt,h+.348,zz-.09),tint(col,1.22));
    for(let j=0;j<4;j++)box(xx+off+j*.012,h+.125+j*.039,zz+.11,.06,.007,.008,tint(col,.52));
   }
   for(let i=0;i<11;i++){
    const a=i*2.399,xx=x+.5+Math.cos(a)*.45,zz=z-.73+Math.sin(a)*.39;
    if(pathInfo(xx,zz).d<.39)continue;
    const y=terrain(xx,zz);T(P(xx-.034,y,zz),P(xx+.037,y,zz),P(xx+.05,y+.081,zz+.027),i%3?[157,173,102]:[231,223,170]);
   }
   continue;
  }
  if(kind==='clawcove'){
   for(let i=0;i<17;i++){
    const a=i*2.399,px=x-.71+Math.cos(a)*(.30+rand()*.58),pz=z+Math.sin(a)*.91;
    if(coast(px,pz).d>.25&&pathInfo(px,pz).d>.49)lump(px,terrain(px,pz)-.034,pz,rockScale*(.17+rand()*.29),rockScale*(.12+rand()*.15),[120,118,109]);
   }
   continue;
  }
  if(kind==='tower'){
   // A compact timber lookout on the ridge: define the platform and roof as separate volumes.
   const xx=x-.12,zz=z-.72,y=terrain(xx,zz),h=.28*k;
   for(const dx of [-.43,.43])for(const dz of [-.30,.30])box(xx+dx*k,y,zz+dz*k,.09*k,h,.08*k,[114,85,56]);
   box(xx,y+h*.46,zz,1.01*k,.036*k,.76*k,[184,151,93]);
   box(xx,y+h*.6,zz+.34*k,.95*k,.047*k,.055*k,[127,92,65]);
   house(xx,zz,1.38*k,[93,74,60],y+h-.135);
   for(let i=0;i<6;i++)box(xx+.11*k,y+i*.012,zz+.91-i*.075,.35,.021,.081,[160,134,93]);
   for(const [u,v] of [[1.33,.14],[.97,.89],[-.85,.63],[.22,-1.3]])cedar(x+u,terrain(x+u,z+v),z+v,.28,[48,100,68]);
   continue;
  }
  if(kind==='waystation'){
   house(x-.78,z-.60,1.28,[91,71,56]);
   box(x-.51,terrain(x-.51,z+.22),z+.22,.38,.036,.18,[132,97,67]);
   for(let i=0;i<18;i++){
    const a=i*2.399,px=x+Math.cos(a)*(1.0+rand()*.72),pz=z+Math.sin(a)*(1.0+rand()*.57);
    if(pathInfo(px,pz).d>.65)cedar(px,terrain(px,pz),pz,.21+rand()*.18,mc([37,93,68],[95,132,78],rand()));
   }
   continue;
  }
  if(kind==='marsh'){
   // Stand the reeds just above the wet margin; open water stays a separate plane.
   for(let i=0;i<68;i++){
    const t=i*2.399,px=11.6+Math.cos(t)*(1.36+rand()*.24),pz=52.3+Math.sin(t)*(.87+rand()*.22),y=terrain(px,pz);
    if(pathInfo(px,pz).d<.39)continue;
    const c=mc([62,119,80],[164,175,91],rand());
    for(let j=0;j<4;j++){const dx=(rand()-.5)*.17,h=.055+rand()*.09;T(P(px+dx-.018,y,pz),P(px+dx+.018,y,pz),P(px+dx+.037,y+h,pz-.03),c);}
   }
   for(let i=0;i<7;i++){
    const x0=x-.33+i*.09,z0=z+.27,y=terrain(x0,z0);
    box(x0,y-.014,z0,.077,.028,.24,[159,137,93]);
   }
   continue;
  }
  if(kind==='cape'){
   // Irregular rocks and two wind-bent pine silhouettes frame empty sea on the west.
   for(let i=0;i<17;i++){
    const a=i*2.399,px=x-1.04+Math.cos(a)*(.24+rand()*.73),pz=z+Math.sin(a)*.92;
    if(coast(px,pz).d>.23)lump(px,terrain(px,pz)-.014,pz,.17+rand()*.25,.06+rand()*.19,mc([91,106,105],[141,155,123],rand()));
   }
   for(const [dx,dz] of [[-.66,-.75],[.28,-.86],[.51,-1.04]])cedar(x+dx,terrain(x+dx,z+dz),z+dz,.26,[54,103,71]);
   continue;
  }
  if(kind==='hill'){
   const cs=[[153,192,115],[205,188,101],[249,224,145],[200,166,96]];
   for(let i=0;i<134;i++){
    const a=i*2.399,r=Math.sqrt(rand())*2.0,px=x+Math.cos(a)*r,pz=z-.48+Math.sin(a)*r*.81,y=terrain(px,pz);
    if(pathInfo(px,pz).d<.37)continue;
    const c=cs[i%cs.length],w=.057+rand()*.039,h=.018+rand()*.052;
    for(const u of [-1,1])T(P(px-w*u,y,pz),P(px+w*.35*u,y,pz+.03),P(px+w*1.35*u,y+h,pz-w*.24),c);
   }
   for(const [dx,dz] of [[-.85,-.77],[-1.14,-1.39],[-1.42,-.60]])cedar(x+dx,terrain(x+dx,z+dz),z+dz,.30,[132,155,72],true);
   continue;
  }
  if(kind==='ruin'){
   const rock=[172,138,96];
   for(const [dx,dz,h] of [[-.83,-.40,.27],[.72,-.40,.27],[-.86,-1.29,.12],[.75,-1.33,.21],[-.42,-1.52,.086]]){
    const xx=x+dx,zz=z+dz,y=terrain(xx,zz);
    box(xx,y,zz,.43,.042,.40,tint(rock,.88));
    for(let b=0;b<h-.03;b+=.043)box(xx,y+b+.034,zz,.29,.041,.28,tint(rock,.83+rand()*.23));
    box(xx,y+h,zz,.39,.037,.33,tint(rock,1.12));
   }
   const xx=x-.055,zz=z-.40,y=Math.max(terrain(x-.83,zz),terrain(x+.72,zz))+.286;
   box(xx,y,zz,1.85,.064,.34,[190,152,104]);
   for(let i=0;i<24;i++){
     const xx=x+((i%7)*.24-.72),zz=z-.52-Math.floor(i/7)*.20,y=terrain(xx,zz);
     box(xx,y-.015,zz,.225,.024,.18,tint(rock,.78+rand()*.43));
   }
   continue;
  }
  if(kind==='beach'){
   for(let i=0;i<26;i++){
    const a=i*2.399,r=Math.sqrt(rand())*.81,px=x-.3+Math.cos(a)*r,pz=z+.45+Math.sin(a)*r*.62;
    if(coast(px,pz).d>.23)lump(px,terrain(px,pz)-.008,pz,.038+rand()*.069,.014+rand()*.049,i%3?[216,193,152]:[177,154,115]);
   }
   for(const [dx,dz] of [[-.76,-.60],[-1.15,-.47],[.15,-.9]])cedar(x+dx,terrain(x+dx,z+dz),z+dz,.23,[57,121,79],true);
   continue;
  }
  if(kind==='torii'){torii(x-.4*k,z-.35*k,k);continue;}
  if(kind==='harbor'){
   walkway([x,z],quays[id],.31*k);
   compound(id);
   // Nets and boxes mark the fishing side of the route, off the walking anchor.
   const [u,v]=quays[id],l=Math.hypot(u-x,v-z);
   const fx=(v-z)/l,fz=(x-u)/l;
   for(const [side,d] of [[-1,.57],[1,.62]]){
    const px=x+fx*d*side,pz=z+fz*d*side,h=terrain(px,pz);
    if(coast(px,pz).d<.34||pathInfo(px,pz).d<.30||buildingBlocks(px,pz,.07))continue;
    box(px,h,pz,.23*nominal*cargoScale,.068*nominal*cargoScale,.19*nominal*cargoScale,[178,127,75]);
    box(px+.09*k,h+.043*k,pz-.042*k,.112*k,.051*k,.103*k,[132,106,71]);
   }
   continue;
  }
  compound(id);
 }
 // Preserve the published look of the first-game island regardless of
 // how many mainland meshes consume the shared sequence above.
 seed=3061225297;
 // First-game island: all 6,400 tile samples use the same exact source grid as navigation.
 const canonicalColors={g:[111,148,80],f:[68,115,75],d:[211,182,122],s:[20,76,116],r:[34,116,145],m:[111,121,100],b:[166,119,71],n:[195,218,215],x:[151,122,89]};
 const corner=(i,j,u,v,y)=>{const [x,z]=toAtlas(i+u,j+v);return P(x,y,z);};
 const damp=(i,j)=>[[0,-1],[1,0],[0,1],[-1,0]].filter(([x,z])=>!canonDry(i+x,j+z)).length;
 for(let j=0;j<80;j++)for(let i=0;i<80;i++){
  const tile=canonTile(i,j),land=canonDry(i,j),wet=damp(i,j),sine=wave(i*.22,j*.22);
  const z=[hCell(i,j,0,0),hCell(i,j,0,1),hCell(i,j,1,1),hCell(i,j,1,0)];
  const ys=land?z:[SEA,SEA,SEA,SEA];
  const c=tint(mc(canonicalColors[tile],!land&&tile==='r'&&wet===4?[23,86,121]:
    tile==='g'&&wet>0&&z[0]<.071?[166,166,100]:canonicalColors[tile],.29),.93+rand()*.09+sine*.11);
  const a=(u,v,h)=>corner(i,j,u,v,h);
  const p=[a(0,0,ys[0]),a(0,1,ys[1]),a(1,1,ys[2]),a(1,0,ys[3])];
  let shore=false;
  if(tile!=='b'){
   for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++)if(canonDry(i+u,j+v)!==land)shore=true;
  }
  if(shore&&tile!=='m'&&Math.max(...ys)<.099){
   if(tile==='r')Q(...p,mc(c,canonicalColors.s,.32));
   for(let vv=0;vv<4;vv++)for(let uu=0;uu<4;uu++){
    const u=uu*.25,v=vv*.25;
    if(!shoreDry(i+u+.125,j+v+.125))continue;
    const stepHeight=(u,v)=>land?hCell(i,j,u,v):.010;
    Q(a(u,v,stepHeight(u,v)),a(u,v+.25,stepHeight(u,v+.25)),a(u+.25,v+.25,stepHeight(u+.25,v+.25)),a(u+.25,v,stepHeight(u+.25,v)),
      land?mc(c,canonicalColors.d,tile==='g'?.15:0):[178,159,106]);
   }
  }else if(tile!=='s')Q(...p,c);
  if(land){
   for(const [u,v,s,t,k,l,di,dj] of [[0,0,0,1,0,1,-1,0],[0,1,1,1,1,2,0,1],[1,1,1,0,2,3,1,0],[1,0,0,0,3,0,0,-1]]){
    const dry=canonDry(i+di,j+dj),y1=dry?hCell(i+di,j+dj,u-di,v-dj):SEA,y2=dry?hCell(i+di,j+dj,s-di,t-dj):SEA;
    if((!shore||tile==='m'||Math.max(...ys)>=.099||dry)&&(y1+.004<ys[k]||y2+.004<ys[l])){
     Q(p[k],p[l],a(s,t,Math.min(y2,ys[l])),a(u,v,Math.min(y1,ys[k])),tint(mc(c,[133,119,99],dry?.62:.33),dry?.72:.79));
    }
   }
   if(tile==='b'){
    for(let n=0;n<5;n++){
     const v=n/5,b=(n+.86)/5;
     Q(a(0,v,ys[0]+.012),a(0,b,ys[0]+.012),a(1,b,ys[0]+.012),a(1,v,ys[0]+.012),tint([165,118,77],.85+rand()*.37));
    }
    if(i===48)for(const u of [.04,.96]){
     const [x,z]=toAtlas(i+u,j+.5);box(x,ys[0]+.012,z,.016,.044,.020,[152,72,54]);
    }
   }
  }
  if(tile==='m'&&rand()<.35){
   const [x,z]=canonCenter([i,j]),r=.14+rand()*.09;
   lump(x,hCell(i,j)-.015,z,r,.065+rand()*.21,mc([112,127,109],[140,132,117],rand()),1);
  }
 }
 for(const [kind,contacts,,dest] of island.objects){
  if(!contacts.length||dest)continue;
  const [i,j]=contacts[0],t=canonTile(i,j);
  if(kind==='newTrees'&&canonDry(i,j)&&i%3!==1){
    const [x,z]=canonCenter([i,j]);
    cedar(x,hCell(i,j)-.006,z,.070+rand()*.068,mc([42,97,66],[106,142,69],rand()),i%7===0);
  }else if(kind==='jizo'&&canonDry(i,j)){
   const [x,z]=canonCenter([i,j]);lump(x,hCell(i,j),z,.046,.064,[140,138,123],1);
  }
 }
 for(const [key,mark] of Object.entries(canonTargets)){
  const [i,j]=mark.cell,[x,z]=mark.at,h=hCell(i,j);
  if(key==='falls')continue;
  if(key==='home'||key==='shiomachi'||key==='kozuene'){
   const style=key==='home'?'thatch':key==='shiomachi'?'ferry':'farmhouse';
   inkHouse({x,z:z-.16,style,scale:.47,yaw:0,base:h},houseTools);
   if(key==='home')for(const [u,v] of [[i-1,j-1],[i+2,j-1],[i+1,j+1]]){
    const [x,z]=canonCenter([u,v]);if(canonDry(u,v))cedar(x,hCell(u,v)-.01,z,.106+rand()*.036,[217,123,155],true);
   }
  }else if(key==='shrine'||key==='fox'||key==='originalForest'){
   torii(x,z-.09,.35);
  }else if(['cave','tunnelEast','tunnelWest'].includes(key)){
   lump(x,h+.02,z-.12,.145,.135,[106,111,101],1);
   box(x,h,z-.050,.091,.078,.036,[34,41,42]);
  }else{
   inkHouse({x:x-.06,z:z-.12,style:key==='homePort'?'ferry':'hut',scale:.34,yaw:0,base:h},houseTools);
  }
 }
 for(const [label,[i,j]] of island.restStops){
  const [x,z]=canonCenter([i,j]);inkHouse({x,z:z-.086,style:'hut',scale:.33,yaw:0,base:hCell(i,j)},houseTools);
 }
 // The authentically located four-wide waterfall footprint, redrawn in 3D
 // rather than imported as a sprite from the first-game perspective.
 const cols=[...new Set(island.falls.map(a=>a[0]))].sort((a,b)=>a-b),rs=[...new Set(island.falls.map(a=>a[1]))].sort((a,b)=>a-b);
 if(cols.length&&rs.length){
  const j=rs[1],lo=SEA+.015,hi=.23;
  for(const i of cols){
   const [x,z]=toAtlas(i,j),[rx,ez]=toAtlas(i+1,j+.63);
   Q(P(x,hi,z),P(rx,hi,z),P(rx,lo,ez),P(x,lo,ez),tint([155,213,213],.8+rand()*.24));
   for(let k=0;k<5;k++){
    const u=x+(rx-x)*(k+.28)/5,ww=(rx-x)*.08;
    Q(P(u,hi+.008,z+.009),P(u+ww,hi+.008,z+.009),P(u+ww,lo+.02,ez+.023),P(u,lo+.02,ez+.023),tint([215,239,224],.8+rand()*.17));
   }
  }
 }
 // Only this pier and its open-sea route are sequel-specific; they do not replace an old landmark.
 const [portX,portZ]=canonTargets.homePort.at,[pierX,pierZ]=quays.homePort;
 walkway([portX,portZ],[pierX,pierZ],.086);
 if(withBiota)placeBiota({T,Q,P,box,blockerLook:surfaceTrial?inSurfaceStudy:null,ground:(x,z)=>actorGround(x,z,terrain(x,z))},(battleBuildings||outlineRanges)?(item,emit)=>{
  const [x,z,h,,type,style,radius]=item,from=g.length;
  const close=type==='tree'&&style==='pine'&&x>=93.7&&x<=98.25&&z>=14.0&&z<=19.4;
  if(close&&battleBuildings){
   emit(true);
   const vertices=new Float32Array(g.splice(from));emit(false);
   battleBuildings.push({from,to:g.length,vertices,coast:true,material:3});
  }else emit(false);
  if(type==='tree')markTree(from,x,actorGround(x,z,terrain(x,z)),z,h,['alder','maple','mixed'].includes(style),style);
  else if(surfaceTrial&&radius>0&&inSurfaceStudy(x,z))markInk(from,3);
 }:null);
 if(passTrial){
  const from=g.length;
  for(const face of mountainScarp(walkable,landSample))T(...face.points.map(q=>P(...q)),face.color);
  markInk(from,3);
 }
 const studyPropsFrom=g.length,reedSources=new Map();
 if(STUDY)for(const p of STUDY.props){
  const {x,z,type,size}=p,y=landSample(x,z);
  if(type==='bamboo'){
   const from=g.length;emitBamboo(p,{P,T,Q,ground:landSample});markInk(from,1);
  }else if(STUDY.id==='springs'&&(type==='fern'||type==='flower')){
   emitSpringPlant(p,y,{P,T,Q});
  }else if(STUDY.id==='springs'&&type==='springBroad'){
   const from=g.length,h=.10+size*.27,c=p.color;
   box(x,y-.02,z,size*.14,h*.73,size*.115,[92,72,50]);
   for(const [u,v,w,a,b] of [[-.26,.45,.16,.65,.38],[.22,.53,-.27,.72,.41],[.38,.49,.30,.62,.40],[-.11,.67,-.02,.78,.48],[.03,.83,.04,.66,.39]]){
    lump(x+size*u,y+h*v,z+size*w,size*a,h*b,tint(c,.79+v*.37));
   }
   markInk(from,1);
  }else if(STUDY.id==='springs'&&type==='ancient'){
   const from=g.length;
   // The twisted base shares the broadleaf crown material with nearby trees.
   for(const [ux,uz,s] of [[.28,.24,.30],[-.42,.17,.29],[.16,-.34,.28],[-.11,-.30,.21]]){
    const base=landSample(x+ux,z+uz);
    lump(x+ux,base-.028,z+uz,s,.061,[87,115,74],1);
   }
   box(x,y-.055,z,.32,.205,.27,[96,72,53]);cedar(x-.10,y+.08,z+.025,size,[101,156,67],true);
   markInk(from,1);
  }else if(STUDY.id==='springs'&&type==='mossRock'){
   const from=g.length;
   lump(x,y-.049,z,size*.80,size*.37,[111,125,117],1);
   lump(x-.06,y+size*.18,z-.056,size*.63,size*.18,[115,147,73],1);
   markInk(from,3);
  }else if(STUDY.id==='citadel'&&type!=='rock'){
   const from=g.length;emitCitadel(p,y,{T,Q,P,box});markInk(from,3);
  }else if(type==='tree'){
   const crown=p.color??(x<104.10?[73,115,72]:[100,137,80]);
   if(p.wind){
    // Wind-shaped pine: a bent trunk and low, offset pads of foliage,
    // with the same trunk anchor used by the collision footprint.
    const from=g.length,h=treeHeight(size)*.82;
    const ring=(xx,yy,zz,r)=>Array.from({length:6},(_,i)=>P(xx+Math.cos(i*Math.PI/3)*r,yy,zz+Math.sin(i*Math.PI/3)*r*.77));
    const base=ring(x,y-.017,z,h*.23),fork=ring(x+h*.31,y+h*.40,z-.09*h,h*.17),top=ring(x+h*.76,y+h*.74,z-.19*h,h*.075);
    for(let i=0;i<6;i++){
     const j=(i+1)%6,wood=tint([105,83,59],.82+i*.055);
     Q(base[i],base[j],fork[j],fork[i],wood);Q(fork[i],fork[j],top[j],top[i],wood);
    }
    lump(x+h*.57,y+h*.32,z+h*.39,h*.68,h*.29,tint(crown,.83),1);
    lump(x+h*.22,y+h*.46,z-h*.33,h*.62,h*.31,tint(crown,.92),1);
    lump(x+h*.94,y+h*.66,z-h*.13,h*.67,h*.33,tint(crown,1.13),1);
    markTree(from,x,y,z,h,true,'wind');
   }else cedar(x,y-.013,z,size,crown,p.broad??x<104.55);
  }else if(type==='waystone'){
   const from=g.length;
   lump(x,y-.02,z,.28,.065,[113,127,125],1);
   lump(x-.015,y+.022,z+.018,.14,size,[145,151,136],1);
   box(x+.012,y+.102,z+.089,.025,.083,.010,[80,98,95]);
   markInk(from,3);
  }else if(type==='reed'){
   for(let i=0;i<3;i++){
    const bx=x+(i-1)*.046,bz=z-.022+i*.021,base=landSample(bx,bz);
    if(fieldLens)reedSources.set(g.length,[X(bx),base,Z(bz),size]);
    const vertices=REED_SHAPE.map(([u,v,w])=>P(bx+u,base+size*v,bz+w));
    T(...vertices.slice(0,3),REED_COLORS[0]);T(...vertices.slice(3),REED_COLORS[1]);
   }
  }else{
   const from=g.length;
   lump(x,y-.025,z,size*(STUDY.id==='cape'?.69:.57),size*(STUDY.id==='cape'?.32:.55),p.color??[132,137,123],1);
   markInk(from,3);
  }
 }
 if(horizonTrial){
  // Only this island and its water belong to the study. Keep the surrounding
  // trial continents out of the camera atlas, without changing world data.
  const camera=cameras[horizonTrial],globe=camera.curvedSea,part=[],ranges=[];let r=0;
  const wide=STUDY.exclusive,[x0,x1,z0,z1]=wide?STUDY.region:[96,116,39,55];
  if(globe)addCurvedSea(part,camera,fieldLens);
  const oceanFloats=part.length,reedMeshes=[];let reedFirst=-1;
  for(let i=0;i<g.length;i+=18){
   const [x,z]=fromWorld((g[i]+g[i+6]+g[i+12])/3,(g[i+2]+g[i+8]+g[i+14])/3);
   if(x<x0||x>x1||z<z0||z>z1||wide&&i>=groundEnd&&i<studyPropsFrom)continue;
   if(Math.max(g[i+1],g[i+7],g[i+13])>SEA+.014&&STUDY.coast(x,z)<-.17)continue;
   while(outlineRanges&&r<outlineRanges.length&&outlineRanges[r][1]<=i)r++;
   const blade=reedSources.get(i-18);
   if(blade&&reedFirst===i-18)reedMeshes.push([part.length-18,...blade]);
   if(reedSources.has(i))reedFirst=i;
   const tag=outlineRanges?.[r],prior=ranges.at(-1);
   if(tag&&tag[0]<=i){
    if(prior?.[1]===part.length&&prior[2]===tag[2])prior[1]+=18;
    else ranges.push([part.length,part.length+18,tag[2]]);
   }
   for(let j=0;j<18;j+=6){
    const x=g[i+j],z=g[i+j+2],drop=globe&&!fieldLens?curveIslandHeight(camera,x,z):0;
    part.push(x,g[i+j+1]+drop,z,g[i+j+3],g[i+j+4],g[i+j+5]);
   }
  }
  // Two quiet land silhouettes sit across open water. No labels or paths
  // imply that these distant, non-playable places are destinations.
  const c=Math.cos(32*Math.PI/180),s=Math.sin(32*Math.PI/180);
  for(const [x,z,w,h] of globe?(wide?[[-3.75,-7.6,2.3,.82],[4.15,-8.3,3.05,1.05]]:[[-3.15,-4.85,2.1,.55],[3.6,-6.12,2.95,.89]]):[[-3.4,-18,4.6,1.19],[3.6,-23,6.1,1.50]]){
   const ridges=[0,.30,.40,.61,.55,.64,.78,.71,1,.91,.86,.57,.42,.39,.23,.13,0];
   const pts=(u,y)=>{
    if(!globe)return [X(106.18)+c*u-s*z,y,Z(47.48)+s*u+c*z];
    const [wx,wz]=globePoint(camera,u,-z);
    return [wx,y+(fieldLens?0:curveIslandHeight(camera,wx,wz)),wz];
   };
   for(let j=0;j<ridges.length-1;j++){
    const a=x-w/2+w*j/(ridges.length-1),b=a+w/(ridges.length-1);
    const dry=[125+j%3*5,154+j%3*4,153+j%3*4];
    const verts=[pts(a,SEA),pts(b,SEA),pts(b,SEA+h*ridges[j+1]),pts(a,SEA+h*ridges[j])];
    for(const k of [0,1,2,0,2,3])part.push(...verts[k],...dry);
   }
  }
  const mesh=new Float32Array(part);mesh.oceanFloats=oceanFloats;mesh.fieldLens=fieldLens;mesh.reeds=reedMeshes;mesh.citadel=STUDY.id==='citadel';mesh.springs=STUDY.id==='springs';if(outlineRanges)mesh.outlineRanges=ranges;
  return mesh;
 }
 const mesh=new Float32Array(g);
 if(outlineRanges)mesh.outlineRanges=outlineRanges;
 return mesh;
}
// Baked into the depth-graded atlas: the sky is behind the scene, never
// layered over rocks, trees or actors. The horizon is the sea plane's vanishing line.
const horizonClouds=[[257,7,31,3],[313,11,30,5],[388,5,49,4],[450,11,32,4],[357,15,24,4]];
function openSky(x,y){
 const t=sm(-y/25),a=.92+.08*Math.sin(x*.009-.7);
 if(y>=0){
  const swell=.5+.5*Math.sin(y*.86+x*.017+Math.sin(x*.035)*.6);
  return mc([155,195,198],[25,93,135],sm(y/42)).map((v,g)=>v+swell*sm(y/21)*[2,3,3][g]);
 }
 let cloud=0;
 for(const [cx,h,rx,ry] of horizonClouds){
  const u=(x-cx)/rx,v=(-y-h+Math.sin(x*.064)*1.4)/ry;
  const f=Math.max(0,1-u*u-v*v*(v>0?1.3:2.6));
  cloud=Math.max(cloud,sm((f-.13)*1.87)*(.37+.32*sm((v+.32)*2)));
 }
 return mc(mc([212,223,213],[106,168,196],t*a),[251,245,226],cloud);
}
export function grade(src,depth,w,h,camera,faces,sun,diorama=false,celTags=null,routeTags=null,passTags=null,surfaceTags=null,vista=false){
 const landRead=surfaceTags?createLandRead(terrain,pathInfo,(x,z)=>decorationBlocks(x,z)||buildingBlocks(x,z),RIDGE_TRIAL?ridgeExtent:null):null;
 const stops=passTags?passToeStops(canTraverse):null;
 const bridge=diorama?bridgeSection(bridges[1][0],bridges[1][1],bridges[1][2]*.90,terrain):null;
 const output=new Uint8Array(src.length),{s,ox,oy}=camera,neighbours=[-2,2,-2*w,2*w,-w-1,w+1];
 const globe=camera.curvedSea;
 const horizon=globe?globeHorizon(cameras[camera.key??'islandGlobe'])*s/44.2-(camera.region?.top??0):
  camera.origin?camera.lens.centerY-s*camera.lens.distance*camera.lens.zoom*Math.tan(camera.pitch*Math.PI/180):null;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const k=j*w+i,p=k*4,t=k*3;
  const skyY=horizon===null?0:(j+.5-horizon)/(s/44.2);
  if(!Number.isFinite(depth[k])){output.set(horizon===null?[17,66,101,255]:[...openSky((i+(camera.region?.left??0))/(s/44.2),globe?Math.min(-.001,skyY):skyY),255],p);continue;}
  const [x,hy,z]=unprojectSample(camera,i+.50,j+.50,depth[k],s,ox,oy);
  const y=globe?hy-curveIslandHeight(camera,x,z):hy;
  const [wx,wz]=fromWorld(x,z),face=faces[t];
  const study=STUDY&&wx>STUDY.region[0]-.6&&wx<STUDY.region[1]+.6&&wz>STUDY.region[2]-.6&&wz<STUDY.region[3]+.6;
  const studyD=study?STUDY.coast(wx,wz):2;
  const studyWet=studyD>0&&study?STUDY.waters(wx,wz):null;
  const stream=studyWet&&Math.min(studyWet.river,studyWet.lake)<.018&&y<.17&&!(celTags?.[k]);
  const water=y<SEA+.009||stream;
  const celObject=celTags?.[k];
  let inc=face;
  // Smooth triangular lighting within continuous soil/rock only. No blur is
  // applied to color, depth, foliage, silhouettes, or the character.
  if(!celObject&&!water&&i>2&&i<w-3&&j>2&&j<h-3&&(
       wx>19&&wx<43&&wz>4&&wz<14&&y>.20||wx>49&&wx<65&&wz>15&&wz<28||wx>100&&wz<30&&y>.22)){
   let light=face*4,weight=4;
   for(const k1 of neighbours){
    const q=k+k1,qp=q*4,delta=Math.abs(depth[q]-depth[k]);
    const match=Math.abs(src[qp]-src[p])+Math.abs(src[qp+1]-src[p+1])+Math.abs(src[qp+2]-src[p+2]);
    if(delta>.049||match>20||!Number.isFinite(delta))continue;
    const f=1-delta/.058;light+=faces[q*3]*f;weight+=f;
   }
   inc=light/weight;
  }
  const diff=inc>.008?inc*sun(x,y,z,face||inc,faces[t+1],faces[t+2]):0;
  const cel=celObject?celBand(diff):-1;
  const l=cel>=0?CEL_LIGHT[cel]:water?.93:.57+.54*diff;
  const detail=cel>=0?0:surfaceInk(wx,wz,y,src[p],src[p+1],src[p+2],inc);
  const tex=Math.sin(x*43+z*35+y*38)*(water?.65:1.34)+Math.cos(x*27-z*48+y*32)*(water?.48:.93)+detail;
  const u=(i+(camera.region?.left??0))/(camera.fullW??w),v=(j+(camera.region?.top??0))/(camera.fullH??h);
  const edge=1-.11*sm(((u-.50)**2+(v-.47)**2)*2.1);
  const local=bridge&&wx>30.35&&wx<36.65&&wz>21.5&&wz<27;
  let shade=0,bank=0,finish=null,route=null;
  if(local){
   shade=bridgeContact(bridge,wx,y,wz);
   const river=waters(wx,wz).river;
   if(routeTags&&!routeTags[k]&&river<2.05){
    // Only evaluate movement eligibility in the narrow painted region.
    const pass=walkable(wx,wz);
    route=routeCue(bridge,wx,wz,river,pathInfo(wx,wz).d,pass,bridgeZone(wx,wz));
   }
   const width=sm((2.50-Math.hypot((wx-33.46)*.85,wz-24.24))/1.3);
   // A crisp wet edge and a warm exposed ledge on the banks, without touching terrain height.
   bank=width*sm((.23-Math.abs(river-.077))/.16)*sm((.165+Math.max(0,river)*.12-y)/.041);
   if(diorama===2&&river<.38&&y<.31){
    const blue=src[p+2]>src[p]+14&&src[p+1]>src[p]+24;
    finish=riverFinish(bridge,wx,y,wz,river,blue?0:pathInfo(wx,wz).d,blue);
    bank*=.38;
   }
  }
  const ridgeMix=RIDGE_TRIAL?ridgeExtent(wx,wz):0;
  const mineral=RIDGE_TRIAL&&ridgeMix>.001?.5+.5*Math.sin(y*49.5+wx*3.84+wz*1.91+Math.sin(wx*4.1-wz*4.6)*.61):0;
  const land=landRead&&!surfaceTags[k]&&!water?landRead(wx,wz):null;
  const chisel=vista&&land?.rock>.035?ridgeChisel(wx,y,wz):null;
  const haze=vista?valleyVeil(wx,wz,y):0;
  const remoteness=horizon===null?0:Math.max(0,camera.origin[2]-z);
  const open=water&&!stream&&horizon!==null?sm((-(STUDY?.coast(wx,wz)??-99)-.72)/1.13):0;
  const air=horizon===null?0:water?open:sm((remoteness-2.35)/(globe?4.6:12));
  const distant=air?water?openSky((i+(camera.region?.left??0))/(s/44.2),Math.max(0,skyY)):[151,190,195]:null;
  if(globe&&distant&&water&&y<SEA+.009){
   const {right:[rx,,rz],origin:[cx,,cz]}=camera;
   const forward=(x-cx)*rz-(z-cz)*rx;
   const mist=sm((forward-1.65)/2.7)*.68;
   for(let k=0;k<3;k++)distant[k]=mix(distant[k],[204,219,213][k],mist);
  }
  const inkedPass=passTags??surfaceTags;
  const tread=inkedPass&&!inkedPass[k]&&inPassTread(wx,wz)?passTread(wx,wz,pathInfo(wx,wz).d,walkable(wx,wz)):0;
  const toe=stops&&!passTags[k]?passToe(wx,wz,stops):0;
  for(let g=0;g<3;g++){
   const raw=(src[p+g]*l+(cel>=0?CEL_TINT[cel][g]+tex*.18:[6,12,18][g]+diff*[10,8,1][g]+tex))*edge;
   let color=raw;
   if(finish){
    const {water,bank,glint,seam}=finish;
    color+=water*([-.17,-.055,-.12][g]*raw+[0,1,-1][g])+glint*[46,57,41][g];
    color+=bank*([.22,-.035,-.19][g]*raw+[4,2,1][g])-seam*[24,22,15][g];
   }
   if(route){
    const {trail,cut,lip,stone}=route;
    const rock=.5+.5*Math.sin(wx*21+wz*15+y*40);
    color=mix(color,[190,157,105][g]+tex*.55,trail*.64);
    color=mix(color,[216,188,135][g],stone*.28);
    color=mix(color,[62,86,77][g]+rock*[21,16,14][g],cut*.65);
    color=mix(color,[189,170,114][g]+rock*7,lip*.62);
   }
   if(land){
    const {rock,rim,high,foot}=land;
    // Color the original sloping facets, not a wall placed over the slope.
    // The underlying contours and existing caster shadows still read.
    const grit=.5+.5*Math.sin(y*74+wx*6.5+wz*2.8);
    color+=high*[2,7,3][g];
    if(ridgeMix>.001){
     const warm=[176,153,97][g]+diff*[14,16,11][g]+grit*4;
     const grass=[124,157,99][g]+diff*[12,14,9][g]+grit*5;
     const summer=mix(warm,grass,sm((y-.36)/.49));
     color=mix(color,summer,ridgeMix*land.fade*(1-rock)*.56);
    }
    const layer=celBand(diff);
    const slate=RIDGE_TRIAL
      ?[84,96,103][g]+layer*[23,20,18][g]+sm((mineral-.18)/.64)*[17,14,11][g]+Math.min(8,Math.max(-8,tex))*.64
      :[84,103,114][g]+layer*[19,17,15][g]+grit*6;
    color=mix(color,slate,rock*(RIDGE_TRIAL?.77:.86));
    color-=rim*rock*[22,19,13][g];
    if(chisel)color+=rock*(chisel.shoulder*[16,14,10][g]-chisel.seam*[23,21,17][g]);
    color*=1-foot*.28;
   }
   if(tread){
    const worn=.5+.5*Math.sin(wx*31+wz*18);
    const stoneTrail=vista?sm((15.45-wz)/1.72):0;
    const chips=vista?sm((Math.sin(wx*47+wz*31)*Math.sin(wz*40-wx*29)-.50)/.42):0;
    color=mix(color,mix([213,183,124][g],[193,183,147][g],stoneTrail)+worn*7+chips*stoneTrail*13,tread*.78);
   }
   if(study&&water){
    const ripple=.5+.5*Math.sin(wx*19-wz*31+Math.sin(wx*11)*.6);
    const lace=(studyD<.03&&studyD>-.22?sm(1-Math.abs(studyD+.073)/.17):stream?.38:0);
    color+=sm((ripple-.68)/.26)*lace*[29,38,39][g];
   }
   if(air)color=mix(color,distant[g],air*(water?1:.81));
   if(haze)color=mix(color,[183,204,200][g],haze);
   if(toe)color=mix(color,[124,122,111][g]+(tex%9),toe*.72);
   output[p+g]=clamp(color*(1-shade*[1,.82,.66][g])+(raw*[.17,.05,-.20][g]+[4,2,-1][g])*bank,0,255);
  }
  output[p+3]=255;
 }
 return output;
}
