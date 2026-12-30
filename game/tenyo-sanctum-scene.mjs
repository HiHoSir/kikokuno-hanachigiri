import {mountKyubi} from './tenyo-kyubi.mjs?v=kyubiReunion1';
import {naturalBedrock} from './natural-bedrock.mjs?v=cliffPass1';
import {createForegroundClearance} from './foreground-clearance.mjs?v=cameraClear1';
import {mountDaylightSky} from './daylight-sky.mjs?v=waterSky1';
import {mountDenseForest,mountForestUnderstory,canopyFinishMaterial,WOODLAND_LIMITS,ease,forestSurface} from './natural-forest.mjs?v=cameraClear1';
import {furiganaEnabled} from './furigana.mjs?v=kyubiReunion1';
import {mountShirotae} from './tenyo-shirotae.mjs?v=kyubiReunion1';
import {mountShallowRipples,makeSubmergedPebbles} from './tenyo-shallows.mjs?v=kyubiReunion1';
import {mountGateRope,sacredTreePlacements,addSacredCedars,addSacredIwakura,placeRavineRocks,addSideCascades,addSacredHaze,addSpringBedrock,tenyoLightAt,addSacredLight,groundedRockY} from './tenyo-sacred.mjs?v=kyubiReunion1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData,inkRockLibrary,placeLibrary} from './ink-props.mjs?v=rockPaint1';
import {inkTreeLibrary} from './ink-world.mjs?v=cameraClear1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=cameraClear1';
import {addRegionalUnderstory,addRegionalForestDepth} from './sawane-regional-planting.mjs?v=cameraClear1';
import {groundFinishMaterial,paintPatch} from './sawane-ground-finish.mjs?v=lakeInteriorFix1';
import {createRegionalWater,updateRegionalWater,paintRegionalDepth} from './sawane-water-surface.mjs?v=waterPresence2';
import {regionalWaterQuad} from './sawane-regional-water.mjs?v=waterSky1';
import {canopyShade} from './nature-polish.mjs?v=waterSky1';
import {celMaterial} from './toon.mjs';
import {buildObstacleIndex} from './walk-obstacles.mjs?v=walkAssist1';
import {SHRINE_GATES,SHRINE_LIGHTS,SHRINE_FALLS,SHRINE_BOUNDS,SHRINE_GRID,SHRINE_WATER,shrineHeight,shrineTerrain,shrinePathWidth} from './tenyo-sanctum.mjs?v=kyubiReunion1';

const C=n=>new T.Color(n),clamp=v=>Math.max(0,Math.min(1,v));
const rnd=(i,j)=>{const a=Math.sin(i*36.17+j*79.73)*43758.545;return a-Math.floor(a);};
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q);};
const quad=(m,a,b,c,d,t)=>{face(m,a,b,c,t);face(m,a,c,d,t);};
const cel=celMaterial({vertexColors:true,side:T.DoubleSide});
const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function mesh(g,name,mat=cel){const m=new T.Mesh(geometryFor(g),mat);m.name=name;return m;}
function box(m,x,y,z,w,h,d,n){
 const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,f=y+h;
 const A=[a,y,c],B=[b,y,c],D=[a,y,e],E=[b,y,e],F=[a,f,c],G=[b,f,c],H=[a,f,e],I=[b,f,e],t=C(n);
 for(const [p,q,r,s,k] of [[A,D,H,F,.87],[B,G,I,E,.79],[D,E,I,H,1],[A,F,G,B,.89],[F,H,I,G,1.13],[A,B,E,D,.74]])
  quad(m,p,q,r,s,t.clone().multiplyScalar(k));
}
function post(m,x,y,z,r0,r1,h,n,segments=12){
 const t=C(n);
 for(let i=0;i<segments;i++){
  const a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments;
  const A=[x+r0*Math.cos(a),y,z+r0*Math.sin(a)],B=[x+r0*Math.cos(b),y,z+r0*Math.sin(b)],D=[x+r1*Math.cos(a),y+h,z+r1*Math.sin(a)],E=[x+r1*Math.cos(b),y+h,z+r1*Math.sin(b)];
  quad(m,A,D,E,B,t.clone().multiplyScalar(.83+.18*Math.cos(a+.66)**2+.08*Math.sin(a)));
  face(m,D,[x,y+h,z],E,t.clone().multiplyScalar(1.11));
 }
}
function beam(m,x,y,z,w,h,d,color,curve=0){
 // A continuous lintel with modest upward sweep at the ends, no intersecting cubes.
 const n=18;
 const sample=(i,top,front)=>{const q=i/n*2-1;return [x+q*w/2,y+(top?h:0)+curve*Math.abs(q)**4,z+(front?d/2:-d/2)];};
 const t=C(color);
 for(let i=0;i<n;i++){
  quad(m,sample(i,0,1),sample(i+1,0,1),sample(i+1,1,1),sample(i,1,1),t);
  quad(m,sample(i,0,0),sample(i,1,0),sample(i+1,1,0),sample(i+1,0,0),t.clone().multiplyScalar(.83));
  quad(m,sample(i,1,0),sample(i,1,1),sample(i+1,1,1),sample(i+1,1,0),t.clone().multiplyScalar(1.16));
  quad(m,sample(i,0,0),sample(i+1,0,0),sample(i+1,0,1),sample(i,0,1),t.clone().multiplyScalar(.68));
 }
 for(const i of [0,n])quad(m,sample(i,0,0),sample(i,0,1),sample(i,1,1),sample(i,1,0),t.clone().multiplyScalar(.8));
}
function torii(scene,g,solids){
 const m=meshData(),s=g.height/4.13,red=g.id==='water'?0x9b4935:0x865142,dark=0x293a36,gold=0xbda36f,z=g.z;
 const base=g.id==='water'?.15:.35,top=base+g.height;
 for(const sign of [-1,1]){
  const x=sign*g.post,bed=Math.min(-.3,shrineHeight(x,z));
  post(m,x,bed,z,g.r*1.63,g.r*1.48,base-bed+.05,0x838578);
  post(m,x,base,z,g.r*1.21,g.r*1.18,.36*s,dark);
  post(m,x,base+.29*s,z,g.r,g.r*.83,g.height-.42*s,red);
  // Mortised dark cuffs and shoulder caps, rather than painted strips alone.
  post(m,x,top-.63*s,z,g.r*.94,g.r*.94,.075*s,0x754632);
  post(m,x,base+.37*s,z,g.r*1.04,g.r*1.04,.05*s,0xc2754b);
  solids.push({x,z,rx:g.r*1.48,rz:g.r*1.48});
 }
 const w=g.post*2+1.26*s;
 beam(m,0,top-.96*s,z,w+.12*s,.19*s,.25*s,red);
 beam(m,0,top-.39*s,z,w+.22*s,.22*s,.50*s,g.id==='water'?0xa6533c:0x945a43,.22*s);
 beam(m,0,top-.15*s,z,w+.56*s,.17*s,.64*s,dark,.25*s);
 beam(m,0,top+.02*s,z,w+.74*s,.095*s,.78*s,0x303f3b,.27*s);
 box(m,0,top-.93*s,z,.48*s,.59*s,.22*s,0x694b35);
 box(m,0,top-.87*s,z+.125*s,.37*s,.45*s,.035*s,0x3c5145);
 for(const side of [-1,1])box(m,side*.205*s,top-.91*s,z+.145*s,.035*s,.53*s,.045*s,gold);
 // Gold plaque, visible from both approaches (actual text is optional in Node QA).
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=96;canvas.height=160;
  const c=canvas.getContext('2d');c.fillStyle='#35483d';c.fillRect(0,0,96,160);c.strokeStyle='#ceb077';c.lineWidth=5;c.strokeRect(5,5,86,150);c.fillStyle='#f2dca9';c.font='bold 37px serif';c.textAlign='center';
  (g.id==='water'?['水','上','門']:['天','妖','社']).forEach((v,i)=>c.fillText(v,48,46+i*43));
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const readingCanvas=document.createElement('canvas');readingCanvas.width=48;readingCanvas.height=160;
  const rc=readingCanvas.getContext('2d');rc.fillStyle='#f2dca9';rc.font='bold 13px serif';rc.textAlign='center';
  const readings=g.id==='water'?['すい','じょう','もん']:['てん','よう','やしろ'];
  readings.forEach((reading,i)=>Array.from(reading).forEach((ch,j)=>rc.fillText(ch,24,[28,65,110][i]+j*12)));
  const readingMap=new T.CanvasTexture(readingCanvas);readingMap.colorSpace=T.SRGBColorSpace;
  for(const sign of [-1,1]){
   const plaque=new T.Mesh(new T.PlaneGeometry(.37*s,.53*s),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
   plaque.position.set(0,top-.618*s,z+sign*.164*s);if(sign<0)plaque.rotation.y=Math.PI;scene.add(plaque);
   const ruby=new T.Mesh(new T.PlaneGeometry(.142*s,.53*s),new T.MeshBasicMaterial({map:readingMap,alphaTest:.35,side:T.DoubleSide}));
   ruby.position.set(sign*.105*s,top-.618*s,z+sign*.166*s);if(sign<0)ruby.rotation.y=Math.PI;
   ruby.userData.signRuby=true;ruby.visible=furiganaEnabled();scene.add(ruby);
  }
 }
 const object=mesh(m,'tenyo-torii-'+g.id);scene.add(object);
}
// The two actual torii, including plaques and paper, fade only when a camera
// ray hits them on the way to 緋月. This handles both directions and both
// landscape and portrait without moving the camera or hiding the gate.
export function makeToriiVisibility(group,gate,soft=false){
 const update=createForegroundClearance([group],{soft,opacity:.16});
 return (cam,targets,t=performance.now()/1000)=>update(t,cam,Array.isArray(targets)?targets:targets?[targets]:[],shrineHeight);
}

function lantern(m,l,solids,light){
 const {x,z,k}=l,y=Math.max(.06,shrineHeight(x,z)),foot=Math.min(-.1,shrineHeight(x,z));
 const grey=0x828b80,stone=0x5d6a62;
 box(m,x,foot,z,.62*k,y-foot+.13*k,.59*k,stone);
 box(m,x,y+.11*k,z,.50*k,.11*k,.48*k,grey);
 post(m,x,y+.21*k,z,.155*k,.105*k,.46*k,stone,8);
 box(m,x,y+.64*k,z,.34*k,.13*k,.34*k,grey);
 box(m,x,y+.77*k,z,.42*k,.10*k,.40*k,stone);
 const bottom=y+.86*k,h=.36*k;
 for(const i of [-1,1])for(const j of [-1,1])box(m,x+i*.158*k,bottom,z+j*.15*k,.082*k,h,.082*k,grey);
 box(m,x,bottom+.04*k,z,.27*k,.24*k,.26*k,0x8b7750);
 box(light,x,bottom+.07*k,z,.276*k,.18*k,.266*k,0xf5d89b);
 box(m,x,bottom+h,z,.50*k,.085*k,.49*k,grey);
 const A=[x-.29*k,bottom+h+.07*k,z-.28*k],B=[x+.29*k,bottom+h+.07*k,z-.28*k],D=[x-.29*k,bottom+h+.07*k,z+.28*k],E=[x+.29*k,bottom+h+.07*k,z+.28*k],top=[x,bottom+h+.30*k,z];
 face(m,A,top,B,C(stone));face(m,B,top,E,C(0x697468));face(m,E,top,D,C(grey));face(m,D,top,A,C(0x7b8273));
 post(m,x,top[1]-.02*k,z,.08*k,.03*k,.14*k,grey,8);
 solids.push({x,z,rx:.31*k,rz:.30*k});
}
function buildGround(scene,trees,sun){
 const g={p:[],c:[],mix:[],forest:[],rock:[]},step=SHRINE_GRID,{x0,x1,z0,z1}=SHRINE_BOUNDS;
 const shade=canopyShade(trees,sun.position);
 const sample=(x,z)=>{
  const t=shrineTerrain(x,z),grain=.5+.22*Math.sin(x*2.0+z*.92)+.18*Math.sin(z*3.26-x*.83);
  const rock=C(0x64756f).lerp(C(0x405950),t.cliff*.64).multiplyScalar(.85+grain*.19);
  const dx=(shrineTerrain(x+.18,z).y-shrineTerrain(x-.18,z).y)/.36,dz=(shrineTerrain(x,z+.18).y-shrineTerrain(x,z-.18).y)/.36,slope=Math.hypot(dx,dz);
  const moss=C(0x6e8152).lerp(C(0x3f6150),t.bank*.73)
   .lerp(rock,t.cliff*smooth(.18,1.9,slope)*.93);
  const dirt=C(0xb3ac90).lerp(C(0x7d9e95),t.wet*.80);
  const river=C(0x79998e).lerp(C(0x3c665e),t.wet*.60);
  const tint=moss.lerp(river,t.wet*.8).lerp(dirt,t.path*.9).multiplyScalar((.92+grain*.14-shade(x,z)*.22)*tenyoLightAt(x,z));
  const vegetation=forestSurface({density:.3+.7*t.bank,road:t.path,protectedLand:t.wet>.15?1:t.cliff*.85,moisture:.85});
   const f=naturalBedrock({x,z,y:t.y,dx,dz,road:(1-t.path)*3.2,shore:t.wet>.15?0:3,forest:vegetation.forest,soil:Math.max(t.path,t.wet*.55),protectedLand:Math.max(t.wet>.15?1:0,1-t.cliff),moisture:.85,color:tint});
   return {rgb:[f.color.r,f.color.g,f.color.b],mix:f.soil,forest:f.forest,rock:f.rock};
 };
 for(let z=z0;z<z1;z+=step)for(let x=x0;x<x1;x+=step){
  const at=(a,b)=>[a,shrineTerrain(a,b).y,b],A=at(x,z),B=at(x+step,z),D=at(x,z+step),E=at(x+step,z+step);
  paintPatch(g,[A,D,E,A,E,B],sample);
 }
 const ground=mesh(g,'tenyo-continuous-ground',groundFinishMaterial({forest:true,bedrock:true}));
 ground.geometry.setAttribute('forestCover',new T.Float32BufferAttribute(g.forest,1));
 ground.geometry.setAttribute('bedrockPaint',new T.Float32BufferAttribute(g.rock,1));
 ground.geometry.setAttribute('soilPaint',new T.Float32BufferAttribute(g.mix,1));scene.add(ground);
}
function buildWater(scene){
 const g=meshData(),{x0,x1,z0,z1}=SHRINE_BOUNDS,step=.50,y=SHRINE_WATER;
 // The bottom is visible as simulated depth on exactly the same terrain.
 const depth=(x,z)=>Math.max(.02,y-shrineHeight(x,z));
 for(let z=z0;z<z1;z+=step)for(let x=x0;x<x1;x+=step){
  if([depth(x,z),depth(x,z+step),depth(x+step,z),depth(x+step,z+step)].every(d=>d<=.021))continue;
  regionalWaterQuad(g,[[x,y,z],[x,y,z+step],[x+step,y,z+step],[x+step,y,z]],'pool',(x,z)=>[depth(x,z),.76+.25*tenyoLightAt(x,z)]);
 }
 const mat=createRegionalWater('pool',new T.Vector3(-14,28,-3),{clearShallows:true}),water=mesh(g,'tenyo-pool-sawane-water',mat);
 water.userData.natureWater={kind:'pool',depth};paintRegionalDepth(water);water.renderOrder=1;scene.add(water);
 return t=>updateRegionalWater(mat,t,true);
}
function paving(scene){
 const m=meshData(),gravel=meshData();
 // Stone slabs only on dry ground beyond the actual shoreline. The shallow
 // approach has its own submerged stone bed, never a dry causeway.
 for(let i=0;i<40;i++){
  const z=-7.88+i*.49;
  if(shrineHeight(0,z)<.09||z>9.5&&i%2===0)continue;
  const widen=1+.37*Math.exp(-(((z+1.52)/1.55)**2));
  const seams=[-.91,-.28+(rnd(i,6)-.5)*.23,.32+(rnd(i,7)-.5)*.19,.91].map(x=>x*widen);
  for(let j=0;j<3;j++){
   const left=seams[j]+.025,right=seams[j+1]-.025,x=(left+right)*.5;
   const a=z-.211,b=z+.215,notch=.041+rnd(i,j)*.048;
   const bounds=[[left+notch,a],[right-notch*.65,a+.02],[right,a+notch],[right-.015,b-notch*.66],[right-notch,b],[left+notch*.62,b-.018],[left,b-notch],[left+.012,a+notch]];
   const p=bounds.map(([X,Z],k)=>{X+=(rnd(i*3+j,k)-.5)*.032;Z+=(rnd(k,i*3+j)-.5)*.036;return [X,shrineHeight(X,Z)+.022,Z];});
   if(p.some(v=>v[1]<.04))continue;
   const mid=[x,shrineHeight(x,z)+.034,z],base=C(z<4?0x96a59b:0xb0ab94).multiplyScalar((.85+.20*rnd(i,j+3))*tenyoLightAt(x,z));
   for(let k=0;k<8;k++){
    const q=p[(k+1)%8];face(m,p[k],mid,q,base.clone().multiplyScalar(.96+.07*rnd(k,i)));
    quad(m,p[k],[p[k][0],p[k][1]-.035,p[k][2]],[q[0],q[1]-.035,q[2]],q,base.clone().multiplyScalar(.68));
   }
   // Fine moss and surface flecks follow the stone, not a screen overlay.
   for(let k=0;k<4;k++){
    const X=mix(left+.07,right-.07,rnd(i*3+j,k+22)),Z=z+(rnd(k+56,i*3+j)-.5)*.26,Y=shrineHeight(X,Z)+.038;
    const r=.012+.028*rnd(k,i+j+8),col=base.clone().lerp(C(k%3===0?0x75865c:0xcac6ac),.30);
    face(gravel,[X-r,Y,Z],[X+r,Y,Z+.012],[X+.007,Y,Z+r],col);
   }
  }
 }
 for(let i=0;i<450;i++){
  const z=3.4+rnd(i,31)*13.7,x=(rnd(i,29)-.5)*4.1;
  if(shrineHeight(x,z)<.07||Math.abs(x)<.89&&z<9.8)continue;
  const y=shrineHeight(x,z)+.012,r=.025+rnd(i,11)*.055;
  const color=C(i%4===0?0x8c9381:i%4===1?0xb9b09a:0xa39e88).multiplyScalar(tenyoLightAt(x,z));
  face(gravel,[x-r,y,z],[x+r,y,z-r*.3],[x+r*.2,y+.021,z+r],color);
 }
 for(const side of [-1,1])for(let i=0;i<67;i++){
  const z=-7.7+i*.19+.055*(rnd(i,22)-.5),x=side*(.98*shrinePathWidth(z)+.075*Math.sin(z*.78)+.11*(rnd(i,side)-.5));
  if(i%7===3||i%11===5)continue;
  if(shrineHeight(x,z)<.09)continue;
  const y=shrineHeight(x,z)+.018,w=.10+.08*rnd(i,25),d=.072+.05*rnd(i,27);
  const color=C(i%4===0?0x7e8e62:0x8d9889).multiplyScalar(tenyoLightAt(x,z));
  const p=[[x-w,y,z-d],[x+w*.8,y,z-d*.7],[x+w,y,z+d*.7],[x-w*.6,y,z+d]];
  const mid=[x,y+.055,z];for(let j=0;j<4;j++)face(gravel,p[j],mid,p[(j+1)%4],color.clone().multiplyScalar(.89+.16*rnd(i,j)));
 }
 scene.add(mesh(m,'tenyo-stone-approach',flat),mesh(gravel,'tenyo-worn-stone-and-gravel',flat));
}
function forest(scene,soft){
 const trees=[],rocks=[];
 for(const s of [-1,1])for(let i=0;i<(soft?24:42);i++){
  let z=-20+i*39/(soft?23:41)+.48*(rnd(i,s)-.5);
  const width=(z>4.0?3.35:7.05)+rnd(i,s+5)*1.75;
  const x=s*width,h=4.7+3.6*rnd(i,s+16);
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.40))continue;
  trees.push({kind:i%8===1?'amber':i%5===2?'pine':'cedar',x,z,y:shrineHeight(x,z)-.05,sx:h*.93,sy:h,sz:h*.93,angle:rnd(i,3)*Math.PI*2,tone:.76+.17*rnd(i,9)});
 }
 for(const s of [-1,1])for(let i=0;i<32;i++){
  const z=-19+i*1.08,x=s*(5.35+1.3*rnd(i,s+7)),k=.53+.70*rnd(i,s+12);
  const y=groundedRockY(x,z,k*1.25,k);
  if(z>4.3&&i%2)continue;
  rocks.push({kind:i%3===0?'bank':'moss',x,z,y:y-.22*k,sx:k*1.25,sy:k*.85,sz:k,angle:rnd(i,6)*6.28,tone:.92+.16*rnd(i,7)});
 }
 // More distant enclosing ridge, not trees randomly placed in water.
 for(const s of [-1,1])for(let i=0;i<15;i++){
  const z=-22+i*2.93,x=s*(11.4+3.0*rnd(i,s)),h=5.6+3.2*rnd(i,s+9);
  trees.push({kind:i%5===0?'pine-far':'cedar-far',x,z,y:shrineHeight(x,z)-.10,sx:h,sy:h,sz:h,angle:rnd(i,18)*6.28,tone:.78+.13*rnd(i,29)});
 }
 for(const sign of [-1,1])for(let i=0;i<17;i++){
  const z=13.1+i*.93,x=sign*(2.75+2.5*rnd(i,sign+43))+(z-13)*.079,
   h=3.6+2.7*rnd(i,sign+46);
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<1.3))continue;
  trees.push({kind:i%5===0?'pine':'cedar',x,z,y:shrineHeight(x,z)-.04,sx:h*.90,sy:h,sz:h,angle:rnd(i,37)*6.28,tone:.85+.16*rnd(i,39)});
 }
 for(let i=0;i<9;i++){
  const x=-4.3+i*1.0,z=26.3+.6*rnd(i,21),h=4.1+1.7*rnd(i,53);
  trees.push({kind:'cedar-far',x,z,y:shrineHeight(x,z)-.05,sx:h,sy:h,sz:h,angle:rnd(i,52)*6.28,tone:.9});
 }
 return {trees,rocks};
}
function buildFalls(scene,soft,rocks){
 const mat=createRegionalWater('spring',new T.Vector3(-22,28,-14));
 const g=meshData(),uv=[];
 for(const [i,f] of SHRINE_FALLS.entries()){
  // Stone wall immediately behind each source, at the same top as the stream.
  for(let k=0;k<4;k++){
   const z=f.z-.50-.22*rnd(i,k),x=f.x+(k-1.5)*f.w*.53;
   rocks.push({kind:k===2?'moss':'bank',x,z,y:-.20,sx:.92+f.w*.40,sy:f.y/.85*(.85+.14*rnd(i,k+9)),sz:1.25,angle:.12,tone:.84+.11*rnd(k,i)});
  }
  const at=(u,t)=>[f.x+(u-.5)*f.w*(1+.26*t)+.021*Math.sin(t*4.0+u*2),mix(f.y,.04,t),f.z-.05+.48*t*t+.035*Math.cos(u*6.28)];
  const add=(a,b,c,d,u,v,t,w)=>{quad(g,a,b,c,d,C(0xa4c7bd));uv.push(u,t,v,t,v,w,u,t,v,w,u,w);};
  for(let k=0;k<12;k++)for(let j=0;j<5;j++){
   const u=j/5,v=(j+1)/5,t=k/12,w=(k+1)/12;
   add(at(u,t),at(v,t),at(v,w),at(u,w),u,v,t,w);
  }
 }
 const falls=mesh(g,'tenyo-falls-shared-sawane-spring',mat);
 falls.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));scene.add(falls);
 const count=soft?6:11,geometry=new T.BufferGeometry(),p=new Float32Array(SHRINE_FALLS.length*count*3);
 geometry.setAttribute('position',new T.BufferAttribute(p,3));
 const droplets=new T.Points(geometry,new T.PointsMaterial({color:0xe4f0de,size:.065,transparent:true,opacity:.8,depthWrite:false}));droplets.frustumCulled=false;scene.add(droplets);
 return t=>{
  updateRegionalWater(mat,t,true);
  for(const [i,f] of SHRINE_FALLS.entries())for(let j=0;j<count;j++){
   const a=rnd(i,j)*6.28,k=(t*(.8+.3*rnd(i,j+1))+rnd(j,i+4))%1,r=.15+k*.53;
   const n=(i*count+j)*3;p[n]=f.x+Math.cos(a)*r*f.w;p[n+1]=.05+Math.sin(k*Math.PI)*(.16+.28*rnd(i,j+5));p[n+2]=f.z+.43+Math.sin(a)*r;
  }
  geometry.attributes.position.needsUpdate=true;
 };
}
export function buildTenyoSanctum(scene,soft,ink,atmosphere=true){
 scene.background=C(0xd4e6df);scene.fog=new T.FogExp2(0xa5bfb6,.027);scene.userData.ink=ink;scene.userData.natureCraft=true;
 mountDaylightSky(scene,soft);
 const sky=new T.HemisphereLight(0xfff4dc,0x46665d,1.12),sun=new T.DirectionalLight(0xf8eac7,1.33);sun.position.set(-14,28,-3);scene.add(sky,sun);
 const solids=[],forestData=forest(scene,soft),ancients=sacredTreePlacements();
 const shirotae=mountShirotae(scene,shrineHeight,soft),kyubi=mountKyubi(scene,shrineHeight,soft);kyubi.setActive(false);
 const trees=forestData.trees.filter(t=>!ancients.some(a=>Math.hypot(t.x-a.x,t.z-a.z)<2.5)),rocks=forestData.rocks;
 placeRavineRocks(rocks);
 buildGround(scene,[...trees,...ancients],sun);const wave=buildWater(scene);
 const ropes=[],gateFades=[],signRuby=[];for(const g of SHRINE_GATES){const group=new T.Group();group.name='tenyo-gate-assembly-'+g.id;scene.add(group);torii(group,g,solids);group.traverse(o=>{if(o.userData.signRuby)signRuby.push(o);});ropes.push(mountGateRope(group,g));gateFades.push(makeToriiVisibility(group,g,soft));}
 const lamps=meshData(),glow=meshData();for(const [i,l] of SHRINE_LIGHTS.entries()){lantern(lamps,l,solids,glow);if(Math.abs(l.x)>1.8){const x=l.x+Math.sign(l.x)*.30,z=l.z+.16;rocks.push({kind:'moss',x,z,y:shrineHeight(x,z)-.07,sx:.18*l.k,sy:.16*l.k,sz:.22*l.k,angle:rnd(i,13)*6.28,tone:.98});}}scene.add(mesh(lamps,'tenyo-stone-lanterns'),mesh(glow,'tenyo-warm-lantern-light',flat));paving(scene);makeSubmergedPebbles(scene,soft);
 const falls=buildFalls(scene,soft,rocks),sideFalls=addSideCascades(scene,soft),haze=addSacredHaze(scene,soft),ripples=mountShallowRipples(scene);
 addSpringBedrock(scene);addSacredIwakura(scene,soft);addSacredCedars(scene,soft,ancients);addSacredLight(scene);
 const wood=regionalWoodland(trees,scene.userData.regionalTreeAtlas,'tenyo-sawane-woods',{height:shrineHeight,boughAtlas:scene.userData.regionalBoughAtlas})
  ??placeLibrary(inkTreeLibrary(soft,true),trees.map(t=>({...t,kind:t.kind.replace('-far','')})),soft,'tenyo-sawane-woods');
 wood.userData.natureCanopies=trees;scene.add(wood,placeLibrary(inkRockLibrary(),rocks,soft,'tenyo-moss-stone'));
 const pockets=[];for(const sign of [-1,1])for(let i=0;i<12;i++)pockets.push([sign*(i>5?3.0:6.7),-15+i*3.1,.82,1.10,17,i%3===0?'reed':'fern']);
 for(const q of ancients)pockets.push([q.x,q.z,1.0,.85,19,'fern']);
 addRegionalUnderstory(scene,pockets,(x,z)=>Math.abs(x)>2.8&&shrineHeight(x,z)>.21?shrineHeight(x,z):null,soft);
 addRegionalForestDepth(scene,[[13,5,2.6,12,40,4.5],[-13,5,2.6,12,40,4.5]],shrineHeight,trees,soft,38);
 let last=-1;
 function update(t,_opened,cam,hero){shirotae.update(hero,t);kyubi.update(hero,t);for(const ruby of signRuby)ruby.visible=furiganaEnabled();haze(t,cam);ripples(t,hero);for(const f of gateFades)f(cam,scene.userData.foregroundTargets??hero,scene.userData.foregroundClock??t);if(last>=0&&Math.abs(t-last)<.038)return;last=t;wave(t);falls(t);sideFalls(t);for(const r of ropes)r(t);}
 update(0);
 const baseObstacles=buildObstacleIndex(solids),withShirotae=buildObstacleIndex([...solids,{x:shirotae.x,z:shirotae.z,rx:shirotae.r,rz:shirotae.r}]);
 const withKyubi=buildObstacleIndex([{x:kyubi.x,z:kyubi.z,rx:kyubi.r,rz:kyubi.r}]);
 let shrineNpcActive=true,kyubiActive=false;
 const kyubiPresent=()=>kyubiActive&&kyubi.isReady();
 return {height:shrineHeight,obstacles:{blocks(...args){return (shrineNpcActive?withShirotae:baseObstacles).blocks(...args)||kyubiPresent()&&withKyubi.blocks(...args);}},castPositions:[],shirotae,kyubi,kyubiPresent,setKyubiActive(on){kyubiActive=Boolean(on);kyubi.setActive(kyubiActive);},setShirotaeActive(on){shrineNpcActive=Boolean(on);shirotae.setActive(on);},update};
}

