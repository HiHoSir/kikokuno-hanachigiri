import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,appendWeatheredStone} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {rockPaintMaterial} from './rock-paint.mjs?v=rockPaint1';
import {mountGateRope} from './tenyo-sacred.mjs?v=fieldAudit1';
import {createRegionalWater,updateRegionalWater} from './sawane-water-surface.mjs?v=fieldAudit1';
import {clayTerrain,clayLight,CLAY_TORCHES,CLAY_SPRING,springRadius} from './clay-layout.mjs?v=caveNetwork1';
const textures={};
// Same loaded clay detail, vertex-painted lighting and bounded pigment
// variation. Fired clay is not faceted stone and does not use a new texture.
export function firedClayTint(angle,depth,seed=0){
 const d=.5+.21*Math.sin(depth*4.7+seed*.9)+.13*Math.cos(angle*2.4-depth*2.8+seed);
 const shade=.84+.15*Math.sin(angle)+.09*Math.cos(angle+.42)+.066*Math.sin(depth*6.2+seed);
 return new T.Color(0x955b3c).lerp(new T.Color(0xb97b53),Math.max(0,Math.min(1,d))).multiplyScalar(shade);
}
export function firedClayMaterial(){
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 material.name='painted-fired-clay';const texture=textures['clay-floor-paint'];
 if(texture){
  material.customProgramCacheKey=()=> 'fired-clay-paint-v1';
  material.onBeforeCompile=s=>{
   s.uniforms.firedClayDetail={value:texture};
   s.vertexShader='varying vec2 vFiredClay;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFiredClay=uv;');
   s.fragmentShader='uniform sampler2D firedClayDetail; varying vec2 vFiredClay;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grain=dot(texture2D(firedClayDetail,vFiredClay).rgb,vec3(.28,.56,.16)); diffuseColor.rgb*=clamp(1.+(grain-.30)*.66,.84,1.13);');
  };
 }
 return material;
}

export async function loadClayTextures(){
 if(typeof Image==='undefined')return;
 await Promise.all(['clay-rock-paint','clay-floor-paint'].map(async name=>{
  try{
   const tx=await new T.TextureLoader().loadAsync(new URL('./assets/'+name+'.webp',import.meta.url).href);
   tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;tx.needsUpdate=true;textures[name]=tx;
  }catch{}
 }));
}
const C=v=>new T.Color(v),clamp=v=>Math.max(0,Math.min(1,v));
const hash=(i,j)=>{const f=Math.sin(i*73.62+j*39.83)*43758.545;return f-Math.floor(f);};
const smooth=(a,b,t)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k);};
const blend=(a,b,k)=>a.clone().lerp(b,clamp(k));
const paintColors={
 slate:C(0x414b59),shale:C(0x666b70),ochre:C(0x8b7260),rust:C(0x9b6045),
 floor:C(0x8a7360),wet:C(0x485f61),amber:C(0xe3a35e)
};
// Soft, localized illumination is stored in terrain vertex colors so the cave
// does not require dozens of per-pixel point lights on a phone.
export function cavePaint(x,z,t){
 const n=.5+.29*Math.sin(x*.69+z*.43)+.17*Math.cos(x*1.18-z*.62);
 const face=smooth(.28,3.1,t.wall),cold=smooth(.45,.87,.5+.5*Math.sin(z*.27+x*.18));
 // The bedding extends across faces in actual world coordinates. The
 // broad bands are irregular, with finer edges rather than stripes on each
 // polygon. The same mineral field is represented on low-end vertex colors.
 const bedding=t.y*1.85+x*.47+z*.29+.48*Math.sin(z*.71+x*.34)+.22*Math.cos(x*.83-t.y*.57);
 const seam=.5+.5*Math.sin(bedding*2.1);
 const mineral=.5+.5*Math.sin(bedding*.78+Math.sin(x*.33-z*.49));
 const layered=blend(paintColors.slate,paintColors.shale,n*.85).lerp(paintColors.ochre,(1-cold)*.60);
 layered.lerp(paintColors.rust,smooth(.56,.94,mineral)*(.20+.26*(1-cold)));
 layered.lerp(paintColors.ochre,smooth(.86,.99,seam)*.21);
 const dirt=blend(paintColors.floor,paintColors.ochre,n*.42);
 const c=dirt.lerp(layered,face);
 // Capillary dampness belongs to the actual waterline and low rock
 // foot; on the ceiling and high walls the stone retains its dry color.
 const wet=(1-smooth(.68,1.49,t.pool))*(1-smooth(CLAY_SPRING.y+.16,CLAY_SPRING.y+.83,t.y));
 c.lerp(paintColors.wet,wet*.84).multiplyScalar(1-.12*wet);
 const lamp=clayLight(x,z);
 c.lerp(C(0x394a56),(1-lamp)*(.16+.26*face));
 c.multiplyScalar(.48+.45*lamp+.12*n).lerp(paintColors.amber,lamp*(face>.1?.36:.45));
 // Ground-level stone bases are darker where the solid cave meets the floor.
 c.multiplyScalar(1-.24*Math.exp(-(((t.rim-.95)/.38)**2)));
 return c;
}
// A small triplanar painterly mineral shader. It samples world coordinates,
// rather than stretching flat UVs up a near-vertical wall.
export function caveGroundMaterial(){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 m.name='clay-natural-ground';
 m.customProgramCacheKey=()=> 'clay-paint-natureAir1-'+Boolean(textures['clay-rock-paint']&&textures['clay-floor-paint']);
 m.onBeforeCompile=s=>{
  const mapsReady=Boolean(textures['clay-rock-paint']&&textures['clay-floor-paint']);
  if(mapsReady){s.uniforms.clayRockTex={value:textures['clay-rock-paint']};s.uniforms.clayFloorTex={value:textures['clay-floor-paint']};}
  s.vertexShader='varying vec3 vClayRock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvClayRock=position;');
  s.fragmentShader=(mapsReady?'uniform sampler2D clayRockTex,clayFloorTex;\n':'')+`
 varying vec3 vClayRock;
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 p=vClayRock;
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float wall=1.-smoothstep(.35,.83,abs(n.y));
  // Geological planes and cracks cross triangle and occlusion-section
  // boundaries. This inexpensive analytic field also works without maps.
  float mineralBedding=p.y*1.85+p.x*.47+p.z*.29+.48*sin(p.z*.71+p.x*.34)+.22*cos(p.x*.83-p.y*.57);
  float broad=.5+.28*sin(mineralBedding*.78+sin(p.x*.33-p.z*.49))+.15*cos(p.z*.81-p.x*.57);
  float ragged=.5+.5*sin(p.x*2.7+p.y*3.1+p.z*1.5+.65*cos(p.x*1.12+p.z*.46));
  float rockFracture=abs(sin(mineralBedding*2.1+ragged*.33));
  float segment=smoothstep(.45,.78,.5+.27*sin(p.x*.83+p.z*.56+mineralBedding*.82)+.21*cos(p.x*.43-p.z*.97));
  float seam=(1.-smoothstep(.025,.13,rockFracture))*smoothstep(.18,.69,ragged)*wall*segment;
  float edge=(1.-smoothstep(.03,.13,abs(sin(mineralBedding*2.1+ragged*.33+.17))))*wall;
  float joint=1.-smoothstep(.025,.095,abs(sin(p.x*1.71-p.z*1.18+p.y*.71+.19*sin(mineralBedding*1.4))));
  float shade=.92+.18*broad+.105*(ragged-.5)-.12*seam+.065*edge*segment-.042*joint*wall*segment;
  // Only a subtle response to geometric normal: coarse triangles must not
  // each appear to have their own source of light. Existing baked torches
  // remain the source of color and illumination, no new light or pass.
  float lit=.985+.055*abs(dot(n,normalize(vec3(-.5,.82,.22))));
  diffuseColor.rgb*=shade*lit;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.98,.88),edge*.30);
  ${mapsReady?`
  // Three already loaded projections, with broader transition weights.
  // The painted mineral texture visibly carries the rock relief while
  // normalizing the hue against the baked local light (no emissive color).
  vec3 w=pow(abs(n),vec3(3.6));w/=max(.001,w.x+w.y+w.z);
  vec2 warp=vec2(.055*sin(p.x*.8+p.y*.6+p.z*.4),.07*cos(p.x*.41-p.z*.63+p.y*.3));
  vec3 rockX=texture2D(clayRockTex,vec2(p.z*.35+p.x*.08,p.y*.37+p.z*.04)+warp).rgb;
  vec3 rockZ=texture2D(clayRockTex,vec2(p.x*.35+p.z*.08,p.y*.37+p.x*.04)+warp+vec2(.43,.51)).rgb;
  vec3 floorTex=texture2D(clayFloorTex,p.xz*.48+warp*.45).rgb;
  vec3 tex=rockX*w.x+rockZ*w.z+floorTex*w.y;
  float texL=max(.075,dot(tex,vec3(.28,.56,.16)));
  diffuseColor.rgb*=clamp(.40+texL*2.95,.49,1.51);
  diffuseColor.rgb*=mix(vec3(1.),clamp(tex/texL,vec3(.68),vec3(1.4)),.26);
  `:''}
 `);
 };
 return m;
}
function calciteMaterial(){
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 m.name='clay-calcite-painted';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vDeposit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDeposit=position;');
  s.fragmentShader='varying vec3 vDeposit;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=vDeposit,n=normalize(cross(dFdx(p),dFdy(p)));
    float l=.96+.08*abs(dot(n,normalize(vec3(-.3,.78,.49))));
    // Streaks follow the vertical growth of mineral deposits, not their
    // triangular mesh. Warm iron streaks are concentrated on a few faces,
    // and small overlapping layers mark repeated water flow.
    float flow=.5+.5*sin(p.x*15.+p.z*12.+1.4*sin(p.y*2.1));
    float lamina=.5+.5*sin(p.y*18.+sin(p.x*4.+p.z*3.)*2.1);
    float iron=smoothstep(.65,.91,.5+.29*sin(p.x*5.2+p.z*4.7+.32*sin(p.y*2.))+.19*cos(p.z*7.1-p.x*3.2));
    diffuseColor.rgb*=l*(.81+.21*flow+.10*lamina);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.88,.79,.62),iron*.36);
  `);
 };
 m.customProgramCacheKey=()=> 'clay-calcite-painted-natureAir1';
 return m;
}
function mesh(group,data,name,material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})){
 if(!data.p.length)return null;const o=new T.Mesh(geometryFor(data),material);o.name=name;group.add(o);return o;
}
const tri=(g,a,b,c,col)=>face(g,a,b,c,col);
function rockForm(g,x,y,z,rx,h,rz,seed,base,drip=false){
 const n=10,levels=[0,.15,.33,.51,.66,.81,.91,.98,1.0],radii=[1,.89,.79,.71,.60,.46,.32,.17,.02],sgn=drip?-1:1;
 const centers=levels.map((t,j)=>[x+(hash(seed,7)-.5)*rx*.56*t,y+sgn*h*t,z+(hash(seed,11)-.5)*rz*.65*t]);
 const rings=levels.map((t,j)=>Array.from({length:n},(_,k)=>{
  const a=k*2*Math.PI/n+seed*.68+j*.11,s=radii[j]*(.80+.37*hash(seed+k,13));
  return [centers[j][0]+rx*s*Math.cos(a),centers[j][1]+sgn*h*.025*Math.sin(k*2.3+j),centers[j][2]+rz*s*Math.sin(a)];
 }));
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){
  const a=rings[j][i],b=rings[j][(i+1)%n],c=rings[j+1][(i+1)%n],d=rings[j+1][i];
  const a0=(i+.5)*Math.PI*2/n+seed*.68;const col=base.clone().multiplyScalar(.69+.21*(.5+.5*Math.cos(a0-.8))+.11*hash(seed+i,6)+.11*j/(rings.length-1));
  tri(g,a,c,b,col);tri(g,a,d,c,col);
 }
}
// Sculpted forms grow from the wall foot, not floating along its slope. The
// wall-band meshes are registered for the existing camera occlusion process.
// Subtle iron-rich russet variation within the existing calcite and river
// stone palette. No emissive marker, new collision, or extra mineral target.
export function clayMineralTint(base,index,strong=false){
 if(index%3!==0)return base.clone();
 return base.clone().lerp(C(strong?0xad6848:0x9f624a),strong?.63:.50);
}
export function claySpringIronStones(height){
 const stones=[];
  for(const [i,theta] of [1.0,1.54,2.33,2.70,3.52,3.94,4.42].entries()){
  const x=CLAY_SPRING.x+Math.cos(theta)*CLAY_SPRING.rx*1.01,z=CLAY_SPRING.z+Math.sin(theta)*CLAY_SPRING.rz*1.01,t=clayTerrain(x,z);
  if(t.wall>.10||t.pool<.87||t.pool>1.13)continue;
  const r=.17+.11*hash(i,94),y=height(x,z)-.045;
  stones.push({x,y,z,rx:r,height:.12+r*.23,rz:r*.78,angle:i*.68,color:C([0xad684e,0x955845,0xb87a55][i%3])});
 }
 return stones;
}
export function mountClayDetails(scene,{height,solids,soft,addWall}){
 const stones=meshData(),calcite=meshData(),wallGroups=new Map(),safe=[];
 const isNear=(x,z,p,r)=>Math.hypot(p.x-x,p.z-z)<r;
 const targets=[...CLAY_TORCHES,{x:0,z:-21},{x:0,z:-14.55},{x:-10.35,z:-.75},{x:8,z:-9},{x:9.25,z:13.15},{x:-7.9,z:13.1}];
 const reject=(x,z,r)=>targets.some(p=>isNear(x,z,p,r))||safe.some(p=>isNear(x,z,p,r*.55));
 // A painted gravel/stone surface made of shallow, irregular rounded prisms;
 // low details stay out of the collision model.
 for(let i=0;i<(soft?460:920);i++){
  const x=-17+34*hash(i,20),z=-25.9+51.5*hash(i,22),t=clayTerrain(x,z);
  if(t.wall>.34||t.pool<.25||reject(x,z,.55))continue;
  const r=.055+hash(i,23)**2*.24,sz=r*(.62+.42*hash(i,9)),y=height(x,z)-.018,h=.025+r*.20;
  const natural=cavePaint(x,z,t).lerp(C(t.pool<1?0x647c7e:0xa0917c),.25+.30*hash(i,26));
  const col=t.pool<1.45?clayMineralTint(natural,i):natural;
  appendWeatheredStone(stones,{x,y,z,rx:r,height:h+.018,rz:sz,angle:i*.73,color:col});
 }
 mesh(scene,stones,'clay-painted-floor-stones',rockPaintMaterial());
 // Curving edges: concentrated calcite and banks at the spring, lower
 // formations on dry paths. Uneven layered colours express the real rock.
 for(let i=0;i<(soft?120:215);i++){
  const x=-17.2+34.4*hash(i,30),z=-26+51.5*hash(i,31),t=clayTerrain(x,z);
  if(t.rim<1.14||t.rim>2.5||t.wall>.08||t.pool<.86||reject(x,z,1.3)||t.path<1.6)continue;
  safe.push({x,z});
  const nearPool=Math.hypot(x-CLAY_SPRING.x,z-CLAY_SPRING.z)<5.5;
  const rx=(nearPool?.23:.18)+hash(i,33)*.26,h=(nearPool?.54:.23)+hash(i,37)*(nearPool?.86:.55),y=height(x,z)-.19;
  if([[-rx,0],[rx,0],[0,rx],[0,-rx]].some(([a,b])=>Math.abs(height(x+a,z+b)-y-.19)>.18))continue;
  const tint=C(nearPool?0xd2c0a1:0xa69980).multiplyScalar(.61+.39*clayLight(x,z));
  // The bottom is embedded in the actual mesh; clusters remain individually varied.
  rockForm(calcite,x,y,z,rx,h,rx*.84,i,tint);
  if(i%3===0){
   rockForm(calcite,x+rx*.77,y,z-rx*.31,rx*.58,h*.61,rx*.51,i+330,tint.clone().multiplyScalar(.93));
   if(h*.61>.30)solids.push({x:x+rx*.77,z:z-rx*.31,rx:rx*.58,rz:rx*.51});
  }
  solids.push({x,z,rx:rx*.82,rz:rx*.74});
 }
 // Intentional formations around the spring's far bank, positioned on
 // genuine rock and wet stone, not random features on the main route.
 const mineralBanks=[[12.15,4.5],[13.6,4.25],[14.9,4.65],[15.6,5.6],[15.7,7.5],[14.95,9.15],[12.6,9.6]];
 for(let i=0;i<mineralBanks.length;i++){
  const [x,z]=mineralBanks[i],t=clayTerrain(x,z);
  if(t.wall>.12)continue;
  const y=height(x,z)-.10;
  const base=C(0xc6b89c).lerp(C(0x8b9d92),.22).multiplyScalar(.73+.20*clayLight(x,z));
  for(let k=0;k<4;k++){const a=k*2.3+i*.88,offset=.24+hash(i,k)*.13,X=x+Math.cos(a)*offset,Z=z+Math.sin(a)*offset;
   const r=.19+.15*hash(i,k+12),Y=height(X,Z);
   if(clayTerrain(X,Z).wall>.10||[[-r,0],[r,0],[0,r],[0,-r]].some(([a,b])=>Math.abs(height(X+a,Z+b)-Y)>.18))continue;
   rockForm(calcite,X,Y-.17,Z,r,.46+.89*hash(i,k+20),.22,i*9+k,clayMineralTint(base,i*4+k,true));
   // Register the real growth only when it exists; no invisible aggregate at
   // the bank centre and no walk-through on its exposed outer side.
   solids.push({x:X,z:Z,rx:r,rz:.22});
  }
 }
 // Sinter shelves: uneven low pale terraces under the dripstone. Their
 // base follows the basin bed; the visible upper surfaces are softly layered.
 for(const [i,x,z,rx,rz,H] of [[0,12.95,4.15,1.04,.48,.47],[1,14.10,4.28,1.20,.65,.38],[2,15.2,4.72,1.02,.56,.53],[3,15.7,5.65,.78,.60,.32]]){
  const Y=height(x,z)-.17;if(clayTerrain(x,z).wall>.18)continue;
  // The raised stone shelf has a broad rock footprint, distinct from the
  // liquid shore. Register its root instead of relying on the pool boundary.
  solids.push({x,z,rx,rz});
  const n=16,levels=[0,.17,.34,.64,.86,1],radius=[1,1,.94,.90,.78,.70];
  const base=C(0xa69e88).lerp(C(0x859a8b),.16);
  const q=(j,k)=>{const a=k/n*Math.PI*2+i*.77,f=radius[j]*(1+.10*Math.sin(a*3+i)+.06*Math.cos(a*5));const X=x+rx*Math.cos(a)*f,Z=z+rz*Math.sin(a)*f;return [X,j===0?Math.min(Y,height(X,Z)-.10):Y+H*levels[j]+.028*Math.sin(a*4+j),Z];};
  for(let j=0;j<levels.length-1;j++)for(let k=0;k<n;k++){const a=q(j,k),b=q(j,k+1),c=q(j+1,k+1),d=q(j+1,k),col=base.clone().multiplyScalar(.78+.12*Math.sin(j*2.1+i)+.10*hash(k,i));tri(calcite,a,b,c,col);tri(calcite,a,c,d,col);}
  for(let k=0;k<n;k++)tri(calcite,q(5,k),q(5,k+1),[x,Y+H+.025,z],base.clone().multiplyScalar(.94));
 }
 // Smooth submerged stones remain visible through the clear shallows.
 const bed=meshData();
 for(let i=0;i<70;i++){
  const a=hash(i,67)*Math.PI*2,r=.40+.58*hash(i,76),x=CLAY_SPRING.x+Math.cos(a)*CLAY_SPRING.rx*r,z=CLAY_SPRING.z+Math.sin(a)*CLAY_SPRING.rz*r,Y=height(x,z);
  if(Y>CLAY_SPRING.y-.075)continue;
  const size=.10+.16*hash(i,87);
  appendWeatheredStone(bed,{x,y:Y-.05,z,rx:size,height:.10+size*.30,rz:size*.72,angle:i*.68,color:clayMineralTint(C([0x78786d,0x8d8b78,0x9b9986,0x62665f][i%4]),i)});
 }
 // Small, rounded iron-stained stones at the actual wet edge, visibly
 // distinct from calcite spires and the unique golden mineral clue.
 // Pebbles are low enough to step across and don't change collision.
 for(const stone of claySpringIronStones(height))appendWeatheredStone(bed,stone);
 mesh(scene,bed,'clay-spring-submerged-stones',rockPaintMaterial());
 mesh(scene,calcite,'cave-calcite-formations',calciteMaterial());
 // Solid layered buttresses project from the wall into its forbidden
 // shoulder, with a broad anchored base and overlapping polygonal strata.
 // Sample the actual rim on a grid, rather than adding disconnected boulders.
 const ribCells=new Set();
 for(let z=-25.8;z<25;z+=.63)for(let x=-16.9;x<17;x+=.63){
  const q=clayTerrain(x,z);if(q.rim<.22||q.rim>.59||q.wall<1.5)continue;
  const key2=Math.floor(x*1.25)+':'+Math.floor(z*1.25);if(ribCells.has(key2))continue;ribCells.add(key2);
  const dx=clayTerrain(x+.10,z).rim-clayTerrain(x-.10,z).rim,dz=clayTerrain(x,z+.10).rim-clayTerrain(x,z-.10).rim,len=Math.hypot(dx,dz);
  if(len<.03)continue;const nx=dx/len,nz=dz/len,tx=-nz,tz=nx,seed=ribCells.size;
  // The rock face is never closer to the path than its true solid shoulder.
  // Its foot begins on the underlying grade rather than halfway up a wall.
  const Y=Math.min(height(x+nx*.58,z+nz*.58),.8)-.10;
  const reach=.66+.34*hash(seed,5),H=3.15+1.75*hash(seed,9),rings=[];
  for(let j=0;j<6;j++){
   const u=j/5,off=-.07-.86*u+.27*Math.sin(j*2.6+seed)*Math.sin(u*Math.PI);
   const width=reach*(.80+.18*Math.sin(j*1.7+seed)+.16*Math.sin(u*Math.PI));
   const yy=Y+H*u;
   rings.push(Array.from({length:4},(_,k)=>{
    const side=(k-1.5)/1.5,lean=off-(Math.abs(side)*.25)+.09*Math.sin(k*3.4+j);
    return [x+nx*lean+tx*side*width,yy+.17*Math.sin(k*2.2+j*.84+seed)*Math.sin(u*Math.PI),z+nz*lean+tz*side*width];
   }));
  }
  const key=Math.floor(x/4)+':'+Math.floor(z/5);if(!wallGroups.has(key))wallGroups.set(key,meshData());const g=wallGroups.get(key);
  for(let j=0;j<5;j++)for(let k=0;k<3;k++){
   const a=rings[j][k],b=rings[j][k+1],c=rings[j+1][k+1],d=rings[j+1][k];
   const color=cavePaint(x,z,{...q,y:(a[1]+c[1])*.5,wall:3}).multiplyScalar(.96+.075*Math.sin(seed+j*.68+k*.47));
   tri(g,a,b,c,color);tri(g,a,c,d,color);
  }
 }
 for(const [key,g] of wallGroups){const o=mesh(scene,g,'clay-rock-shelf-'+key,caveGroundMaterial());if(o)addWall(key,o);}
 // Solid continuous lower bedrock extends underneath the connected
 // heightfield. When a near foreground wall becomes translucent, its
 // revealed interior is still stone; it cannot expose black gaps between
 // separate wall sections or the back of a clipped overhang.
 const substrate=meshData(),footStep=soft?1.1:.76;
 for(let z=-28.6;z<27.5;z+=footStep)for(let x=-19;x<19;x+=footStep){
  const v=(X,Z)=>{const q=clayTerrain(X,Z);return [X,q.y-q.wall-.075,Z];};
  const q=clayTerrain(x,z),c=cavePaint(x,z,{...q,y:q.y-q.wall,wall:0}).lerp(C(0x45525b),.38).multiplyScalar(.69);
  const a=v(x,z),b=v(x+footStep,z),cc=v(x+footStep,z+footStep),d=v(x,z+footStep);
  tri(substrate,a,cc,b,c);tri(substrate,a,d,cc,c);
 }
 mesh(scene,substrate,'clay-continuous-bedrock',caveGroundMaterial());
 // Actual low continuous underside joins the solid walls into a cave.
 // It is above the fixed common camera, no scene-specific zoom or angle.
 const vault=meshData(),pendants=meshData();
 const ceiling=(x,z)=>6.08+.45*Math.sin(x*.58+z*.31)+.35*Math.sin(z*.89-x*.71)+.23*Math.cos(x*1.9+z*1.3);
 const step=soft?1.3:.84;
 for(let z=-28.8;z<28;z+=step)for(let x=-19;x<19;x+=step){
  const v=(X,Z)=>[X,ceiling(X,Z),Z],a=v(x,z),b=v(x+step,z),c=v(x+step,z+step),d=v(x,z+step);
  const q=clayTerrain(x,z),col=cavePaint(x,z,{...q,y:a[1],wall:4}).lerp(C(0x35434a),.70).multiplyScalar(.52+.26*clayLight(x,z));
  tri(vault,a,c,b,col);tri(vault,a,d,c,col);
 }
 const roofMaterial=caveGroundMaterial();roofMaterial.side=T.BackSide;
 mesh(scene,vault,'cave-connected-rock-vault',roofMaterial);
 for(let i=0;i<170;i++){
  const x=-16.8+33.6*hash(i,111),z=-26.2+51.8*hash(i,112),t=clayTerrain(x,z);
  if(t.rim<.10||t.rim>1.9||t.pool<.78)continue;
  const y=ceiling(x,z)+.03,r=.13+hash(i,114)*.23,h=.28+hash(i,116)*1.18;
  rockForm(pendants,x,y,z,r,h,r*.82,i+770,C(0xb1a58b).multiplyScalar(.47+.31*clayLight(x,z)),true);
 }
 const hanging=mesh(scene,pendants,'clay-ceiling-dripstone',calciteMaterial());
 // Spring at the end of the east branch. The pool geometry is clipped by
 // the same interpolated floor: visible shallow stones and a lower bed.
 const {x:cx,z:cz,y:waterY,rx,rz}=CLAY_SPRING,water=meshData(),depths=[];
 const pos=(a,r)=>[cx+Math.cos(a)*rx*r,waterY+.02,cz+Math.sin(a)*rz*r];
 const edge=a=>{let lo=.4,hi=1.35;for(let i=0;i<12;i++){const j=(lo+hi)/2,[x,,z]=pos(a,j);if(height(x,z)<waterY)lo=j;else hi=j;}return lo;};
 const N=soft?36:56,M=6;
 const grid=Array.from({length:M+1},(_,j)=>Array.from({length:N+1},(_,i)=>{const a=i/N*Math.PI*2;return pos(a,edge(a)*j/M);}));
 const addWater=(ps)=>{for(const p of ps){const [x,y,z]=p,dep=Math.max(0,y-height(x,z)),c=C(0x365e63).lerp(C(0x8cab9e),1-smooth(.07,.70,dep));water.p.push(...p);water.c.push(c.r,c.g,c.b);depths.push(dep);}};
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const [a,b,c,d]=[grid[j][i],grid[j][i+1],grid[j+1][i+1],grid[j+1][i]];if(j===0)addWater([a,c,d]);else{addWater([a,b,c]);addWater([a,c,d]);}}
 const material=soft?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.72,depthWrite:false}):createRegionalWater('pool',new T.Vector3(-.25,1,.22),{clearShallows:true,caveStill:true});
 if(!soft)material.uniforms.reflection.value=0;
 const pond=mesh(scene,water,'cave-spring-water',material);pond.geometry.setAttribute('waterDepth',new T.Float32BufferAttribute(depths,1));
 // Tiny naturally placed drips and widening ripple rings, not a second water shader.
 const rings=[];
 for(let i=0;i<3;i++){
  const r=new T.Mesh(new T.RingGeometry(.91,1,32),new T.MeshBasicMaterial({color:0xc7e4d5,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
  r.rotation.x=-Math.PI/2;r.position.set(cx+.45,waterY+.026+i*.001,cz-.7);scene.add(r);rings.push(r);
 }
 return (t,cam)=>{if(hanging&&cam)hanging.visible=cam.position.y<5.75;if(!soft)updateRegionalWater(material,t);for(let i=0;i<rings.length;i++){const u=(t*.43+i/3)%1;rings[i].scale.setScalar(.06+u*.64);rings[i].material.opacity=.34*Math.sin(Math.PI*u);}};
}
// Small brazier torches and actual shaped flames, with a fixed-size pool of
// nearby lights. Warm painted light is also visible on the ground/walls.
function glowTexture(){
 const n=32,rgba=new Uint8Array(n*n*4);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=Math.max(0,1-Math.hypot((i-15.5)/15.5,(j-15.5)/15.5));
  const k=(j*n+i)*4;rgba[k]=255;rgba[k+1]=174;rgba[k+2]=71;rgba[k+3]=Math.round(155*a*a*a);
 }
 const t=new T.DataTexture(rgba,n,n);t.needsUpdate=true;return t;
}
export function mountClayTorches(scene,{height,solids,soft}){
 const flames=new T.Group();flames.name='cave-torch-flames';scene.add(flames);
 const fixtures=new T.Group();fixtures.name='clay-torch-fixtures';scene.add(fixtures);
 const wood=celMaterial({color:0x694b34}),metal=celMaterial({color:0x584133}),bronze=celMaterial({color:0xa48252});
 const flameGeo=new T.LatheGeometry([[0,0],[.09,.025],[.13,.09],[.12,.19],[.07,.30],[.014,.46],[0,.53]].map(([x,y])=>new T.Vector2(x,y)),9);
 const fg=flameGeo.getAttribute('position'),fcol=[];
 for(let i=0;i<fg.count;i++){
  const y=fg.getY(i),u=y/.53,a=Math.atan2(fg.getZ(i),fg.getX(i)),k=1+.17*Math.sin(a*3+u*8);
  fg.setXYZ(i,fg.getX(i)*k+.058*u*u, y, fg.getZ(i)*k+.035*Math.sin(u*4)*u);
  const c=C(0xfff1b9).lerp(C(0xffb62b),smooth(.05,.30,y)).lerp(C(0xf17920),smooth(.31,.53,y));fcol.push(c.r,c.g,c.b);
 }
 flameGeo.setAttribute('color',new T.Float32BufferAttribute(fcol,3));flameGeo.computeVertexNormals();
 const outer=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const poleGeo=new T.CylinderGeometry(.075,.10,1.23,8),cupGeo=new T.CylinderGeometry(.24,.135,.18,12,1,true),braceGeo=new T.CylinderGeometry(.032,.032,.38,6);
 const glow=soft?null:glowTexture(),points=[];
 const put=(g,m,at,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);at.add(o);return o;};
 for(const [i,p] of CLAY_TORCHES.entries()){
  const y=height(p.x,p.z),g=new T.Group();g.position.set(p.x,y,p.z);fixtures.add(g);
  put(poleGeo,wood,g,0,.59,0);put(cupGeo,metal,g,0,1.32,0);
  put(new T.CylinderGeometry(.18,.23,.095,8),wood,g,0,.025,0);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+i*.37,o=put(braceGeo,bronze,g,.153*Math.cos(a),1.18,.153*Math.sin(a));o.rotation.set(.28*Math.sin(a),0,-.28*Math.cos(a));}
  const f=new T.Group();f.position.set(p.x,y+1.35,p.z);flames.add(f);
  put(flameGeo,outer,f,0,0,0);
  const tongue=put(flameGeo,outer,f,-.06,.025,.027);tongue.scale.set(.52,.73,.58);tongue.rotation.z=.27;
  if(glow){const s=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffcf87,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(0,.23,0);s.scale.set(2.2,2.2,1);f.add(s);}
  points.push({p,y:y+1.66,f});
  solids.push({x:p.x,z:p.z,rx:.21,rz:.21});
 }
 const lights=Array.from({length:soft?1:3},()=>{const l=new T.PointLight(0xffbd72,3.2,5.7,1.8);scene.add(l);return l;});
 return (t,hero)=>{
  points.forEach(({f},i)=>{const k=Math.sin(t*9+i*2.17),l=Math.sin(t*14.1+i*.75);f.scale.set(1+.065*l,1+.12*k+.065*l,1+.065*l);f.rotation.z=.10*Math.sin(t*7+i*2.1);});
  if(hero){const order=points.map((p,i)=>({p,i,d:(p.p.x-hero.x)**2+(p.p.z-hero.z)**2})).sort((a,b)=>a.d-b.d);lights.forEach((l,i)=>{const {p,i:k}=order[i];l.position.set(p.p.x,p.y,p.p.z);l.intensity=3.4+.32*Math.sin(t*10+k*2);});}
 };
}

export function mountClaySanctuary(scene,{height,solids,soft}){
 const z=-24.15,half=3.55,group=new T.Group();group.name='clay-sanctuary-arch';scene.add(group);
 const curve=new T.CatmullRomCurve3([
  [-half,height(-half,z)-.31,z],[-half,.95,z],[-half+.15,2.82,z],[-2.75,4.0,z],[-1.45,4.68,z],
  [.05,4.86,z-.18],[1.6,4.48,z],[2.8,3.68,z+.12],[half-.05,2.05,z],[half,height(half,z)-.31,z]
 ].map(p=>new T.Vector3(...p)));
 const geo=new T.TubeGeometry(curve,soft?40:74,.66,soft?7:10,false),p=geo.getAttribute('position'),col=[];
 for(let i=0;i<p.count;i++){
  const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),u=.09*Math.sin(X*6.8+Y*5.1)+.06*Math.cos(Z*8.0-Y*5);
  p.setXYZ(i,X+u*.41,Y+u,Z+u*.66);
  const c=cavePaint(X,Z,{...clayTerrain(X,Z),y:Y,wall:3}).lerp(C(0xa28d73),.23);col.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();
 const arch=new T.Mesh(geo,caveGroundMaterial());arch.name='cave-natural-sacred-arch';group.add(arch);
 for(const x of [-half,half])solids.push({x,z,rx:.62,rz:.65});
 const wave=mountGateRope(group,{id:'water',post:half,z:z+.37});
 const bell=new T.Mesh(new T.LatheGeometry([[.04,0],[.21,.04],[.30,.10],[.31,.17],[.23,.20],[.21,.37],[.14,.48],[.07,.55]].map(([x,y])=>new T.Vector2(x,y)),12),celMaterial({color:0xa38b58}));
 bell.position.set(0,2.65,z+.37);group.add(bell);
 return wave;
}
