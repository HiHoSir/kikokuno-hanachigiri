// Dry roadside gusts and tumbling leaves in the actual wind region. The
// emitters are fixed world-space paths derived from the existing road and
// tree placement data (not from the camera or arbitrary background planes).
// A path is sampled and checked once, then only two small vertex batches
// move. No new texture, shader, shadow, screen effect or terrain change.
import * as T from './assets/three.mjs';
import {COASTAL_WIND_DIR} from './coastal-wind.mjs?v=windWeather1';
import {WIND_ROADS,WIND_STOPS,WIND_TREE_SPACING,windTerrain,windFloor,windWalkable,windBridgeAt,windPierAt,windTreeSite} from './wind-field-model.mjs?v=coastShoulder1';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t;
const hash=(a,b=0)=>{const v=Math.sin(a*71.169+b*37.411+.719)*43758.545;return v-Math.floor(v);};
const phase=(a,b)=>a-Math.floor(a/b)*b;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const [wx,wz]=COASTAL_WIND_DIR,wn=Math.hypot(wx,wz),ux=wx/wn,uz=wz/wn;
const sx=-uz,sz=ux; // across the same onshore wind
const AIR_REGIONS=new Set(['corridor','wind']);
const RADIUS=15.5;
const STEP=.26, DUST_HALF=.20;
const GROUND_TINTS=[new T.Color(0xd4bda0),new T.Color(0xe3cba7),new T.Color(0xc6ae89)];
const LEAF_TINTS=[new T.Color(0xb79750),new T.Color(0x8f854c),new T.Color(0x9e743d),new T.Color(0x89934e)];
const insideWind=t=>t.kind==='land'&&AIR_REGIONS.has(t.region);
const defaultAirModel={terrain:windTerrain,floor:windFloor,walkable:windWalkable,treeSite:windTreeSite,routes:[...WIND_ROADS,...WIND_STOPS.map(s=>s.path)],bridgeAt:windBridgeAt,pierAt:windPierAt};
function terrainSlope(x,z,model){
 const s=.33;
 return Math.hypot((model.terrain(x+s,z).y-model.terrain(x-s,z).y)/(2*s),
  (model.terrain(x,z+s).y-model.terrain(x,z-s).y)/(2*s));
}
// Actual surface semantics. Path widths and collision come from the same
// field model; steep exposed slopes, pier/bridge, wet shores, western land
// and any structure footprint can never be chosen as a particle origin.
export function windAirPointEligible(kind,p,model=defaultAirModel){
 const {x,z}=p;if(!Number.isFinite(x)||!Number.isFinite(z)||x<151.5)return false;
 const t=model.terrain(x,z);
 if(!insideWind(t)||t.shore<1.30||model.bridgeAt(p,-.24)||model.pierAt(p,-.24))return false;
 if(kind==='dust'&&(t.road>1.30||t.forest>.25))return false;
 if(terrainSlope(x,z,model)>(kind==='dust'?.57:.72))return false;
 return model.walkable(x,z,kind==='dust'?.10:.15);
}
function crossFloor(x,z,d,model){
 const p={x:x+sx*d,z:z+sz*d};return model.floor(p);
}
// Each path has a monotonically downwind component, bounded irregular
// crosswind motion and certified dry ground on both sides of the dust
// strip. Sampled heights use the real triangle interpolation (windFloor).
export function windAirPath(kind,origin,seed=0,model=defaultAirModel){
 const dust=kind==='dust',step=dust?STEP:.34,max=dust?lerp(2.1,3.35,hash(seed,1)):lerp(3.6,5.7,hash(seed,2));
 const points=[];
 let last=null,total=0;
 for(let d=0;d<=max+.001;d+=step){
  const side=(Math.sin(d*(dust?1.6:1.9)+seed)-Math.sin(seed))*(dust?.075:.17);
  const p={x:origin.x+ux*d+sx*side,z:origin.z+uz*d+sz*side};
  if(!windAirPointEligible(kind,p,model))break;
  if(dust&&[-DUST_HALF,DUST_HALF].some(w=>!windAirPointEligible(kind,{x:p.x+sx*w,z:p.z+sz*w},model)))break;
  const y=model.floor(p);
  if(last&&Math.abs(y-last.y)>(dust?.15:.24))break;
  if(last)total+=dist(p,last);
  const t=model.terrain(p.x,p.z);points.push({...p,y,d:total,shore:t.shore,
   leftY:dust?crossFloor(p.x,p.z,-DUST_HALF,model):y,
   rightY:dust?crossFloor(p.x,p.z,DUST_HALF,model):y});
  last=points.at(-1);
 }
 if(total<(dust?.77:1.18))return null;
 return {points,length:total,seed,kind};
}
export function windAirPose(path,f){
 const q=clamp(f)*path.length,a=path.points;
 let i=1;while(i<a.length-1&&a[i].d<q)i++;
 const t=(q-a[i-1].d)/(a[i].d-a[i-1].d||1),p=a[i-1],r=a[i];
 return {x:lerp(p.x,r.x,t),y:lerp(p.y,r.y,t),z:lerp(p.z,r.z,t),
  leftY:lerp(p.leftY,r.leftY,t),rightY:lerp(p.rightY,r.rightY,t)};
}
function gust(t,p){
 // Exact common tree/grass clock envelope, sampled in the same world
 // metres after translation: time and direction are never independent FX.
 const f=p.x*.091+p.z*.073;
 return .54+.31*Math.sin(t*2-f)+.15*Math.sin(t*4.8+f*2);
}
function rawRoadEmitters(routes=defaultAirModel.routes){
 const rows=[],seen=new Set();
 for(let j=0;j<routes.length;j++)for(let k=1;k<routes[j].length;k++){
  const a=routes[j][k-1],b=routes[j][k],len=dist(a,b),n=Math.ceil(len/1.72);
  for(let i=0;i<n;i++){
   const t=(i+.3+hash(j*17+k,i)*.36)/n,seed=j*47.13+k*9.77+i*.835;
   // Start just upwind of the road centre, not arbitrary dust beneath the
   // player; a curving road may expose a longer or shorter checked drift.
   for(const side of [-1,1]){
    const d=.44+hash(seed,side)*.32,c=(hash(seed+side,6)-.5)*.44;
    const p={x:lerp(a.x,b.x,t)-ux*d+sx*c,z:lerp(a.z,b.z,t)-uz*d+sz*c,seed:seed+side*.361};
    const key=Math.floor(p.x*1.8)+':'+Math.floor(p.z*1.8);
    if(seen.has(key))continue;seen.add(key);rows.push({...p,key});
   }
  }
 }
 return rows;
}
function makeBatch(name,capacity,soft,dust){
 const geometry=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(capacity*3),3),
  colors=new T.BufferAttribute(new Float32Array(capacity*4),4);
 positions.setUsage(T.DynamicDrawUsage);colors.setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',positions);geometry.setAttribute('color',colors);
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),RADIUS+8);geometry.setDrawRange(0,0);
 const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthTest:true,depthWrite:false,
  opacity:dust?(soft?.15:.43):1,forceSinglePass:true});
 const o=new T.Mesh(geometry,material);o.name=name;o.visible=false;o.castShadow=o.receiveShadow=false;
 o.renderOrder=dust?10:11;
 // Clear trailing positions as well as drawRange; the CPU renderer need
 // not understand the GPU draw range to avoid drawing old wisps.
 let count=0,oldCount=0;
 function vertex(p,c,alpha){
  if(count>=capacity)return;positions.setXYZ(count,p[0],p[1],p[2]);colors.setXYZW(count,c.r,c.g,c.b,alpha);count++;
 }
 function tri(a,b,c,t,aa,ab,ac){vertex(a,t,aa);vertex(b,t,ab);vertex(c,t,ac);}
 function finish(hero){
  for(let i=count;i<oldCount;i++){positions.setXYZ(i,0,-999,0);colors.setXYZW(i,0,0,0,0);}
  oldCount=count;geometry.setDrawRange(0,count);o.visible=count>0;
  if(hero)geometry.boundingSphere.center.set(hero.x,hero.y,hero.z);
  positions.needsUpdate=colors.needsUpdate=true;count=0;
 }
 return {o,tri,finish};
}
function life(path,t){
 const seed=path.seed,dust=path.kind==='dust',speed=lerp(dust?1.5:1.45,dust?2.2:2.4,hash(seed,3));
 const active=path.length/speed+(dust?.53:.24),period=active+lerp(.62,2.4,hash(seed,4)),a=phase(t+hash(seed,5)*period,period)/active;
 if(a>=1)return null;
 const fade=smooth(0,.19,a)*(1-smooth(.72,1,a));
 // Positive forward velocity throughout an active gust; no jump-back
 // except after the effect has already faded to zero.
 const progress=clamp(a*(.87+.13*a)+.018*Math.sin(a*Math.PI*2));
 return {age:a,fade,progress};
}
function dustRibbon(batch,path,t,life,soft,opacity){
 const {progress,age,fade}=life;
 const seed=path.seed,g=clamp(gust(t,path.points[0])),length=Math.min(path.length,.58+.64*hash(seed,8))+g*.22;
 const front=progress*path.length,back=Math.max(0,front-length),end=Math.min(path.length,front+.14);
 if(end-back<.18||fade<.03)return false;
 const tint=GROUND_TINTS[Math.floor(hash(seed,7)*GROUND_TINTS.length)],N=soft?4:6,rows=[];
 const lift=.04+.075*Math.sin(Math.PI*age)+.045*g;
 for(let i=0;i<=N;i++){
  const u=i/N,p=windAirPose(path,lerp(back,end,u)/path.length);
  const body=Math.sin(Math.PI*u),edgeOffset=(Math.sin(u*7+t*1.6+seed)*.021)*body;
  const width=(DUST_HALF-Math.abs(edgeOffset))*(.32+.68*body)*(.68+.32*hash(seed,i+12));
  const v=.42+.58*body;
  const a=p.y+lift*(.44+.56*body)+.010*Math.sin(u*13+seed+t*2),l=lerp(p.y,p.leftY,width/DUST_HALF),r=lerp(p.y,p.rightY,width/DUST_HALF);
  // a low, gently ridged, feathered strip over the certified road
  // footprint; no upright rectangular smoke cards or high fog plane.
  rows.push([
   [p.x-sx*width+sx*edgeOffset,l+.018+lift*.24,p.z-sz*width+sz*edgeOffset],
   [p.x+sx*edgeOffset,a,p.z+sz*edgeOffset],
   [p.x+sx*width+sx*edgeOffset,r+.018+lift*.24,p.z+sz*width+sz*edgeOffset]
  ]);
  rows[i].alpha=clamp(fade*body*v*(.44+.56*g)*opacity);
 }
 for(let i=0;i<N;i++)for(let j=0;j<2;j++){
  const a=rows[i],b=rows[i+1],A=j===0?0:a.alpha,B=j===1?0:a.alpha,C=j===0?0:b.alpha,D=j===1?0:b.alpha;
  batch.tri(a[j],b[j],b[j+1],tint,A,C,D);
  batch.tri(a[j],b[j+1],a[j+1],tint,A,D,B);
 }
 return true;
}
function leafFacet(batch,path,t,life,soft,opacity){
 const {age,progress,fade}=life,seed=path.seed,p=windAirPose(path,progress),g=clamp(gust(t,path.points[0]));
 if(fade<.08)return false;
 const flutter=age*(3.5+hash(seed,21)*2.2)*Math.PI*2+seed,arc=Math.sin(Math.PI*age);
 // Fallen leaves launch low from actual plant roots, tumble in brief
 // gusts, and settle again. Maximum 0.46m above the real local ground.
 const lift=.035+arc*(.10+.22*g)+Math.abs(Math.sin(flutter*.63))*.085*arc;
 const y=p.y+lift,h=lerp(.155,.24,hash(seed,23))*(.5+.5*Math.min(1,fade*1.8));
 const w=h*(.22+.15*hash(seed,24)),turn=seed+flutter*.35;
 const c=Math.cos(turn),s=Math.sin(turn),roll=Math.cos(flutter)*.78;
 // One asymmetric leaf profile folded along its midrib; partial roll
 // means its narrow edge shows during tumble, and shade is painted.
 const v=(f,k,rise=0)=>[p.x+c*h*f-s*w*k*Math.cos(roll),y+h*f*Math.sin(flutter*.6)*.40+w*k*Math.sin(roll)+rise,p.z+s*h*f+c*w*k*Math.cos(roll)];
 const a=v(-.51,0),b=v(-.12,-.88),d=v(.27,-.56),tip=v(.54,.08),e=v(.16,.73),f=v(-.15,1.0),rib=v(0,0,.017);
 const shade=LEAF_TINTS[Math.floor(hash(seed,25)*LEAF_TINTS.length)],dark=shade.clone().multiplyScalar(.72),light=shade.clone().multiplyScalar(1.13);
 const alpha=clamp(fade*opacity*(.82+.18*g));
 for(const [u,v0,k] of [[a,b,dark],[b,d,dark],[d,tip,shade],[tip,e,light],[e,f,light],[f,a,shade]])batch.tri(rib,u,v0,k,alpha,alpha,alpha);
 return true;
}
export function mountWindAirEffects(scene,soft=false,{ox=0,oz=0,wind=null,reducedMotion=false,model=defaultAirModel}={}){
 const root=new T.Group();root.name='wind-air-effects';root.position.set(ox,0,oz);scene.add(root);
 const dustLimit=soft?7:14,leafLimit=soft?9:16;
 const dust=makeBatch('wind-air-dust',dustLimit*(soft?48:72),soft,true),leaves=makeBatch('wind-air-leaves',leafLimit*18,soft,false);
 root.add(dust.o,leaves.o);
 const roads=rawRoadEmitters(model.routes),dustCache=new Map(),treeCache=new Map();
 const motionQuery=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
 let dustPaths=[],leafPaths=[],lastHero=null,last=-Infinity,result={dust:0,leaves:0};
 function select(p){
  // Refresh only every few metres, with fixed seed IDs and paths. Adjacent
  // areas share these immutable cached paths, so walking cannot re-seed a
  // leaf halfway through its flight.
  if(lastHero&&dist(lastHero,p)<2.1)return;lastHero={...p};
  dustPaths=[];
  const near=roads.filter(q=>dist(q,p)<RADIUS+3).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,44);
  for(const q of near){if(!dustCache.has(q.key))dustCache.set(q.key,windAirPath('dust',q,q.seed,model));
   const path=dustCache.get(q.key);if(path)dustPaths.push(path);}
  const treeRows=[],grid=WIND_TREE_SPACING,rad=RADIUS+4;
  for(let i=Math.floor((p.x-rad)/grid);i<=Math.floor((p.x+rad)/grid);i++)for(let j=Math.floor((p.z-rad)/grid);j<=Math.floor((p.z+rad)/grid);j++){
   if(Math.hypot((i+.5)*grid-p.x,(j+.5)*grid-p.z)>rad+grid*.5)continue;
   const key=i+':'+j;
   if(!treeCache.has(key)){
    const tree=model.treeSite(i,j);
    treeCache.set(key,tree?{...tree,key,seed:i*11.19+j*7.73}:null);
   }
   const tree=treeCache.get(key);if(tree&&dist(tree,p)<rad)treeRows.push(tree);
  }
  treeRows.sort((a,b)=>dist(a,p)-dist(b,p));
  leafPaths=[];
  // Only a few nearby real tree/understory positions need leaf origins.
  // Emit from the DOWNWIND ground beside the actual rooted foliage, not
  // from canopy height, with two different drifting paths per source.
  for(const tree of treeRows.slice(0,16)){
   if(!tree.paths)tree.paths=[];
   if(!tree.built){
    tree.built=true;
    for(const side of [-1,1]){
     const d=.63+hash(tree.seed,side)*.45,s=side*(.20+hash(tree.seed,6)*.20);
     const anchor={x:tree.x+ux*d+sx*s,z:tree.z+uz*d+sz*s};
     const path=windAirPath('leaf',anchor,tree.seed+side*.82,model);
     if(path)tree.paths.push(path);
    }
   }
   leafPaths.push(...tree.paths);
  }
  // Meaningful bounded CPU memory when walking across the entire region.
  if(treeCache.size>260)for(const [key,row] of treeCache){
   const [i,j]=key.split(':').map(Number);
   if(Math.hypot((i+.5)*grid-p.x,(j+.5)*grid-p.z)>rad+9)treeCache.delete(key);
  }
 }
 function clear(){
  result={dust:0,leaves:0};root.visible=false;dust.finish(null);leaves.finish(null);
 }
 function update(t,hero){
  const time=wind?.time?.value??t;
  // The main app passes a constant zero when motion is reduced. Hide
  // moving atmosphere immediately rather than freeze a cloud on a road.
  if(!hero||!Number.isFinite(time)||time===0||t===0||reducedMotion||
   motionQuery?.matches){
   if(root.visible)clear();return;
  }
  const p={x:hero.x-ox,z:hero.z-oz},region=model.terrain(p.x,p.z);
  if(!insideWind(region)&&!model.bridgeAt(p)&&!model.pierAt(p)){if(root.visible)clear();lastHero=null;return;}
  if(Math.abs(time-last)<(soft?.083:.031)&&lastHero&&dist(lastHero,p)<2.1)return;
  last=time;root.visible=true;select(p);p.y=model.floor(p);
  let countDust=0,countLeaf=0;
  for(const path of dustPaths){
   if(countDust>=dustLimit)break;
   const life0=life(path,time);if(!life0)continue;
   const pose=windAirPose(path,life0.progress),opacity=1-smooth(RADIUS-4,RADIUS,dist(p,pose));
   if(opacity<.04)continue;if(dustRibbon(dust,path,time,life0,soft,opacity))countDust++;
  }
  for(const path of leafPaths){
   if(countLeaf>=leafLimit)break;
   const life0=life(path,time);if(!life0)continue;
   const pose=windAirPose(path,life0.progress),opacity=1-smooth(RADIUS-4,RADIUS,dist(p,pose));
   if(opacity<.06)continue;if(leafFacet(leaves,path,time,life0,soft,opacity))countLeaf++;
  }
  dust.finish(p);leaves.finish(p);result={dust:countDust,leaves:countLeaf};
 }
 function dispose(){scene.remove(root);for(const o of root.children){o.geometry.dispose();o.material.dispose();}dustCache.clear();treeCache.clear();}
 return {update,dispose,counts:()=>({...result})};
}
