// Reusable carved twin road guardians. Actual stone contours and shallow,
// continuous sculpted relief use the common weathered-rock paper material.
// All geometry is world-grounded and the approved guardian shapes are not
// camera billboards. No new terrain, shadow passes, or frame buffers.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,appendWeatheredStone} from './ink-props.mjs?v=rockPaint1';
import {rockPaintMaterial} from './rock-paint.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {createForegroundClearance} from './foreground-clearance.mjs?v=foregroundUnity1';
import {WIND_DOSOJIN} from './wind-road-stops.mjs?v=bridgeVillageSeparate1';
import {windFloor} from './wind-field-model.mjs?v=bridgeVillageSeparate1';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const color=x=>new T.Color(x);
const dark=color(0x605b51),grey=color(0x939485),light=color(0xcac3ad),green=color(0x687c34);
const lerp=(a,b,t)=>a+(b-a)*t;
const oval=(x,y,cx,cy,rx,ry)=>1-ramp(.83,1.16,Math.hypot((x-cx)/rx,(y-cy)/ry));
function stroke(x,y,ax,ay,bx,by,r){
 const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1));
 return 1-ramp(r*.45,r,Math.hypot(x-ax-t*dx,y-ay-t*dy));
}
function polygon(x,y,ps){
 let inside=false,d=1e3;
 for(let i=0,j=ps.length-1;i<ps.length;j=i++){
  const [a,b]=[ps[j],ps[i]],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1));
  d=Math.min(d,Math.hypot(x-a[0]-t*u,y-a[1]-t*v));
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return ramp(-.045,.045,inside?d:-d);
}
// Height stamps in the original face plane: hat brim, head, long robe,
// hands, folds, prayer posture and staff form one softly eroded carving.
// x is relative to each figure width, y is actual normalized slab height.
function traveler(x,y,standing,left){
 let raised=0,ink=0,mask=0;
 const carve=(v,depth=.035)=>{raised=Math.max(raised,v*depth);mask=Math.max(mask,v);};
 const cut=(v,n=.7)=>{ink=Math.max(ink,v*n);};
 const ell=(cx,cy,rx,ry)=>oval(x,y,cx,cy,rx,ry);
 const line=(ax,ay,bx,by,r)=>stroke(x,y,ax,ay,bx,by,r);
 const head=standing?.52:.48,body=standing?.26:.25;
 // Long kimono silhouette for standing travelers, seated folded legs for
 // the second variant. The hands and distinct overlapping sleeves emerge
 // from one softly rounded stone face, not articulated separate people.
 if(standing){
  carve(polygon(x,y,[[-.43,body+.16],[.42,body+.16],[.55,.15],[.48,.014],[-.48,.014],[-.55,.15]]),.034);
  carve(ell(-.30,.015,.24,.032),.037);carve(ell(.29,.015,.24,.032),.037);
 }else{
  carve(ell(-.28,.12,.38,.075),.039);carve(ell(.28,.12,.38,.075),.039);
  carve(ell(0,.235,.55,.13),.042);
  cut(line(-.45,.155,.35,.09,.028),.28);cut(line(.43,.17,-.24,.09,.026),.25);
 }
 carve(ell(-.36,body+.075,.23,.11),.045);carve(ell(.36,body+.075,.23,.11),.045);
 carve(ell(0,head,.495,.085),.050);carve(ell(0,head-.045,.35,.041),.049);
 // Two differently shaped hoods; the larger guardian's broad kasa has
 // a small crown while the partner has a close rounded travelling hood.
 if(left){
  carve(polygon(x,y,[[-.70,head+.035],[-.56,head+.09],[-.29,head+.154],[-.03,head+.171],[.27,head+.146],[.58,head+.09],[.68,head+.035]]),.050);
  cut(line(-.58,head+.044,.57,head+.044,.023),.68);
  cut(line(-.34,head+.106,-.06,head+.159,.016),.21);
 }else{
  carve(ell(0,head+.028,.555,.116),.046);
  cut(line(-.43,head+.035,-.20,head+.103,.022),.43);
  cut(line(-.20,head+.103,.17,head+.103,.022),.43);
  cut(line(.17,head+.103,.44,head+.033,.022),.43);
 }
 // Small smiles, recessed eyes and robe seams are geometry/color grooves.
 // These are broad, hand-carved shapes sized for the real game scale.
 for(const sign of [-1,1]){
  cut(line(sign*.12,head+.005,sign*.31,head+.009,.041),.96);
  cut(line(sign*.37,head-.02,sign*.45,head-.04,.021),.38);
 }
 carve(ell(0,head-.019,.10,.026),.061);
 cut(line(-.12,head-.044,0,head-.052,.028),.85);cut(line(0,head-.052,.13,head-.041,.028),.85);
 cut(line(-.36,body+.16,.27,body+.03,.027),.58);
 cut(line(.28,body+.15,-.07,body+.015,.031),.55);
 cut(line(-.47,body+.05,-.29,body-.06,.030),.48);
 cut(line(.47,body+.06,.30,body-.06,.030),.48);
 if(standing&&left){
  carve(line(-.48,.06,-.48,.40,.035),.047);carve(ell(-.48,.424,.10,.029),.045);
  carve(ell(-.42,.33,.13,.023),.057);carve(ell(.04,.29,.19,.031),.052);
  cut(line(.14,.30,.28,.29,.017),.35);
 }else{
  carve(ell(-.12,body+.06,.135,.061),.064);carve(ell(.12,body+.06,.135,.061),.064);
  cut(line(0,body+.025,0,body+.112,.025),.66);
 }
 if(standing){
  cut(line(-.18,body-.08,-.21,.044,.030),.38);cut(line(.19,body-.075,.26,.043,.032),.34);
  cut(line(-.34,.05,.37,.05,.021),.25);
 }
 return {raise:Math.max(0,raised-ink*.007),ink:ink*mask,mask};
}
function engraving(x,y,standing){
 const people=[{center:-.43,scale:standing?1:.83,left:true},{center:.414,scale:standing?.88:.83,left:false}];
 let raise=0,ink=0,mask=0;
 for(const p of people){
  const g=traveler((x-p.center)/.435,(y-(standing?.15:.16))/p.scale,standing,p.left);
  if(g.raise>raise)({raise,ink,mask}=g);
 }
 return {raise,ink,mask};
}
const profiles=[[0,.80],[.10,.96],[.30,1],[.58,.985],[.77,.94],[.9,.72],[.97,.45],[1,.065]];
function width(v){for(let j=1;j<profiles.length;j++){const [a,b]=profiles[j-1],[c,d]=profiles[j];if(v<=c)return lerp(b,d,(v-a)/(c-a));}return .065;}
function rockVertex(x,y,z,c,art=[0,0,0]){return {p:[x,y,z],c,uv:[x*.78+z*.24,y*.82+z*.30],art};}
let artAtlas=null;
const artReady={value:0};
// The approved art sheet is used as a shared 1200x400 material atlas. UV
// projection selects just the two actual carved stone surfaces; the concept
// surroundings and wooden plaque never appear on the 3D mesh. It adds no
// meshes or passes. If image loading fails, real relief and vertex paint are
// still present; no missing/white billboard.
function guardianMaterial(){
 const m=rockPaintMaterial();m.userData.dosojinRelief=true;
 if(typeof Image==='undefined')return m;
 if(!artAtlas){
  artAtlas=new T.TextureLoader().load(new URL('./assets/dosojin-relief.webp',import.meta.url).href,
   ()=>{artReady.value=1;},undefined,()=>{artReady.value=0;});
  artAtlas.colorSpace=T.SRGBColorSpace;artAtlas.anisotropy=2;
 }
 const prev=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+':dosojin-sculpted-art-v1';
 m.onBeforeCompile=function(shader,renderer){
  prev.call(this,shader,renderer);
  shader.uniforms.dosojinAtlas={value:artAtlas};shader.uniforms.dosojinReady=artReady;
  shader.vertexShader='attribute vec3 dosojinReliefUV; varying vec3 vDosojinReliefUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDosojinReliefUV=dosojinReliefUV;');
  shader.fragmentShader='uniform sampler2D dosojinAtlas; uniform float dosojinReady; varying vec3 vDosojinReliefUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float reliefArt=clamp(vDosojinReliefUV.z*dosojinReady,0.,1.);
   if(reliefArt>.001){
    vec3 stonePrint=texture2D(dosojinAtlas,vDosojinReliefUV.xy).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,stonePrint*1.04,reliefArt);
   }
  `);
 };
 return m;
}
function artCoordinates(standing,u,v,X){
 const srcX=(standing?251:846)+X*(standing?125:128);
 const srcY=standing?570-425*v:552-365*v;
 const mask=(1-ramp(.78,.98,Math.abs(u)))*ramp(.045,.135,v)*(1-ramp(.85,.97,v))*.96;
 return [srcX/2172,1-srcY/724,mask];
}
function tri(g,a,b,c){
 for(const v of [a,b,c]){g.p.push(...v.p);g.c.push(v.c.r,v.c.g,v.c.b);g.uv.push(...v.uv);g.art.push(...v.art);}
}
function quad(g,a,b,c,d){tri(g,a,b,c);tri(g,a,c,d);}
function slabGeometry(standing,soft,y0){
 const h=standing?.98:.87,half=standing?.345:.342,nx=soft?18:30,ny=soft?24:42;
 const point=(u,v)=>{
  const wobble=1+.022*Math.sin(v*23+u*3)+.012*Math.cos(v*43-u*8),x=u*width(v)*half*wobble+.012*Math.sin(v*5.1),X=x/half;
  const e=engraving(X,v,standing);
  // Front rocks are convex at the edges, shallowly recessed behind the
  // figures. The outer stone is irregular and the face cannot be flat.
  const recess=oval(X,v,0,.46,.92,.43)*.012;
  const z=.155-.050*u*u+e.raise*(1-ramp(.77,1.0,Math.abs(u)))-recess+
   .004*Math.sin(v*35+u*12)*Math.sin(u*19-v*43)*(1-e.mask*.76);
  const y=y0+h*v+.010*Math.sin(v*18+u*5)*(1-v)*Math.abs(u);
  return {x,y,z,X,e};
 };
 const front=[],back=[],geo={p:[],c:[],uv:[],art:[]};
 const paint=(P,u,v,side=false)=>{
  const weather=.50+.23*Math.sin(u*14+v*43)+.18*Math.cos(u*19-v*13)+.09*Math.sin(u*51+v*63);
  const mossShape=.48+.28*Math.sin(u*4.8+v*21.3)+.19*Math.cos(u*13-v*17.6)+.08*Math.sin(u*28+v*35);
  const mossPatch=Math.max((1-ramp(.065,.31,v))*ramp(.18,.78,mossShape),ramp(.67,.88,v)*ramp(.25,.83,mossShape)*ramp(.02,.61,-u));
  const edge=(1-ramp(.48,.98,P.e.mask))*ramp(.03,.45,P.e.mask);
  // Dark carved grooves around each silhouette, then a brighter worn
  // face. The outline follows the actual raised relief mask and disappears
  // in the outside rock: no floating graphic or post effect.
  const base=grey.clone().lerp(dark,ramp(.52,.98,Math.abs(u))*.49).lerp(light,P.e.mask*.83)
   .lerp(dark,edge*.87).lerp(green,clamp(mossPatch)*(.86-.55*P.e.mask));
  // Relief light is baked in the surface paint as a stone-carving edge,
  // not a separate dynamic light. Finite-difference slope keeps eyelids,
  // hands, faces and hats readable in the same shared sun from game camera.
  const q=point(clamp(u-.012,-1,1),clamp(v+.008));
  const slope=(P.z-q.z)*44;
  return base.multiplyScalar(clamp(.90+.18*weather+clamp(slope,-.32,.22)-.46*P.e.ink,side?.69:.58,1.24));
 };
 for(let j=0;j<=ny;j++){
  const v=j/ny,row=[],rear=[];
  for(let i=0;i<=nx;i++){
   const u=2*i/nx-1,P=point(u,v),frontPaint=paint(P,u,v);
   row.push(rockVertex(P.x,P.y,P.z,frontPaint,artCoordinates(standing,u,v,P.X)));
   const k=1-.06*Math.sin(v*13+u*5),z=-.17*(.50+.50*Math.sqrt(Math.max(0,1-u*u)))*k;
   rear.push(rockVertex(P.x*.90,P.y,z,paint(P,u,v,true).multiplyScalar(.83)));
  }
  front.push(row);back.push(rear);
 }
 // Reverse winding on rear; sides and small shoulders are actual surfaces.
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  quad(geo,front[j][i],front[j][i+1],front[j+1][i+1],front[j+1][i]);
  // The back uses a quarter grid to keep the art object compact.
  if(j%4===0&&i%4===0){
   const a=Math.min(ny,j+4),b=Math.min(nx,i+4);quad(geo,back[j][i],back[a][i],back[a][b],back[j][b]);
  }
 }
 for(let i=0;i<nx;i++){
  quad(geo,front[0][i],back[0][i],back[0][i+1],front[0][i+1]);
  quad(geo,front[ny][i],front[ny][i+1],back[ny][i+1],back[ny][i]);
 }
 for(let j=0;j<ny;j++){
  quad(geo,front[j][0],front[j+1][0],back[j+1][0],back[j][0]);
  quad(geo,front[j][nx],back[j][nx],back[j+1][nx],front[j+1][nx]);
 }
 const geometry=geometryFor(geo);geometry.setAttribute('dosojinReliefUV',new T.Float32BufferAttribute(geo.art,3));return geometry;
}
function timber(g,a,b,c,d,k){face(g,a,b,c,k);face(g,a,c,d,k);}
function makeSign(site){
 const g=meshData(),w=.046;
 const p=[[-w,-.08,-w],[w,-.08,-w],[w,-.08,w],[-w,-.08,w]],q=p.map(([x,,z])=>[x*.87,.94,z*.87]);
 for(let i=0;i<4;i++)timber(g,p[i],p[(i+1)%4],q[(i+1)%4],q[i],color([0x98724b,0xa28154,0x76563b,0x886641][i]));
 timber(g,q[0],q[1],q[2],q[3],color(0xc29d6b));
 for(let side=0;side<site.sign.arrows.length;side++){
  const [dx,dz]=site.sign.arrows[side],y=.77-side*.24,normal=[-dz,dx],n=.035;
  const outline=[[-.24,-.075],[.13,-.075],[.32,0],[.13,.075],[-.24,.075]];
  const v=(u,h,f)=>[dx*u+normal[0]*f,y+h,dz*u+normal[1]*f],front=outline.map(([u,h])=>v(u,h,n)),back=outline.map(([u,h])=>v(u,h,-n));
  for(let i=1;i<4;i++){face(g,front[0],front[i],front[i+1],color(0xaa8250));face(g,back[0],back[i+1],back[i],color(0x89613c));}
  for(let i=0;i<5;i++){const j=(i+1)%5;timber(g,front[i],back[i],back[j],front[j],color(i%2?0x664931:0xc19b64));}
  for(const sign of [-1,1]){
   const f=sign*(n+.0015);
   for(const h of [-.041,.035])timber(g,v(-.215,h,f),v(.115,h+.003,f),v(.115,h+.008,f),v(-.215,h+.005,f),color(0x775638));
   // Two understated real iron pegs pin the arrow to the support.
   for(const h of [-.031,.031]){
    const a=v(0,h-.015,f),b=v(.014,h,f),c=v(0,h+.015,f),d=v(-.014,h,f);timber(g,a,b,c,d,color(0x514638));
   }
  }
 }
 // Geometry shares a generic UV projection with other meshes (the ink wood
 // material uses vertex paint here). No sign text texture or UI is needed.
 g.uv=[];for(let i=0;i<g.p.length;i+=3)g.uv.push(g.p[i]*.7+g.p[i+2]*.31,g.p[i+1]*.8);
 const mesh=new T.Mesh(geometryFor(g),celMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.name=site.id+'-sign';return mesh;
}
export function makeRoadsideDosojin(site,soft,floor=windFloor){
 const root=new T.Group();root.name=site.id;const base=floor(site);
 root.position.set(site.x,base,site.z);root.rotation.y=site.yaw;
 let low=base,high=base;
 for(const x of [-.42,.42])for(const z of [-.28,.28]){
  const y=floor({x:site.x+x*Math.cos(site.yaw)+z*Math.sin(site.yaw),z:site.z-x*Math.sin(site.yaw)+z*Math.cos(site.yaw)});
  low=Math.min(low,y);high=Math.max(high,y);
 }
 const top=high-base+.11,bottom=low-base-.035,foundation=meshData(),standing=site.variant==='standing';
 appendWeatheredStone(foundation,{x:0,y:bottom,z:0,rx:.42,height:top-bottom+.025,rz:.25,angle:.08,color:color(0x9b998c)});
 // Seat variation adds a little offering stone at the base, fixed to the
 // common footing and entirely within the physical footprint.
 if(!standing)appendWeatheredStone(foundation,{x:.09,y:bottom+.07,z:.225,rx:.18,height:.10,rz:.077,angle:.4,color:color(0x9a998b),micro:true});
 const plinth=new T.Mesh(geometryFor(foundation),rockPaintMaterial());plinth.name=site.id+'-plinth';root.add(plinth);
 const relief=new T.Mesh(slabGeometry(standing,soft,top-.02),guardianMaterial());relief.name=site.id+'-relief';root.add(relief);
 if(site.sign){
  const sign=makeSign(site),dx=site.sign.x-site.x,dz=site.sign.z-site.z;
  sign.position.set(dx*Math.cos(site.yaw)-dz*Math.sin(site.yaw),floor(site.sign)-base,dx*Math.sin(site.yaw)+dz*Math.cos(site.yaw));
  sign.rotation.y=-site.yaw;root.add(sign);
 }
 return root;
}
export function mountRoadsideDosojin(scene,soft,{ox=0,oz=0}={}){
 const parent=new T.Group();parent.name='roadside-dosojin';parent.position.set(ox,0,oz);scene.add(parent);
 const rows=WIND_DOSOJIN.map(s=>{const root=makeRoadsideDosojin(s,soft);parent.add(root);
  const fade=createForegroundClearance([root],{soft});return {s,root,fade};});
 function update(t,hero,cam,height){
  if(!hero)return;
  for(const {s,root,fade} of rows){root.visible=Math.hypot(hero.x-s.x-ox,hero.z-s.z-oz)<53;
   if(root.visible)fade(t,cam,[hero,scene.userData.foregroundTargets?.[1]],height);
  }
 }
 return {update};
}
