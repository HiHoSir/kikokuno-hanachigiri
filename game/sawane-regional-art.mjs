import {marineCoastPaint} from './marine-coast.mjs?v=regionalRock1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=eastHarborShell1';
import {contactShadeIndex} from './contact-light.mjs';
import * as T from './assets/three.mjs';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=lakeInteriorFix1';
import {naturalBedrock} from './natural-bedrock.mjs?v=cliffPass1';
import {regionalGroundNoise,regionalSlope,regionalRockInputs} from './regional-bedrock.mjs?v=regionalRock1';
import {fieldTerrain,SHORE_LEVEL,BROOK_SURFACE_REACH} from './northeast-field.mjs?v=lakeInteriorFix1';
import {foothillSeepDistance} from './foothill-spring-layout.mjs?v=lakeInteriorFix1';
import {geography,SEA,RETURN_FARM} from './overland.mjs?v=eastHarborShell1';
import {forestSurface} from './natural-forest.mjs?v=cameraClear1';
import {terrain as villageTerrain,WATER,LAKE_ROOM_PLOTS} from './lakeside.mjs?v=lakeInteriorFix1';

const ramp=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const mask=(value,lo,hi,noise)=>1-ramp(lo,hi,value+noise);
const mix=(a,b,t)=>a+(b-a)*t;
// At terrain vertices t.y is the actual rendered bank height. Darken the
// narrow exposed wet band above the sloping brook surface, not the path at
// higher elevations or an unrelated strip at the nominal channel width.
function foothillBankMoisture(t){
 const b=t.brook;if(!b.active||t.shore<.2)return 0;
 const height=t.y-b.y;
 return ramp(-.08,.025,height)*(1-ramp(.09,.43,height))*(1-ramp(b.width*BROOK_SURFACE_REACH,b.width*BROOK_SURFACE_REACH+.38,b.distance));
}
const profiles={
 field:{read:fieldTerrain,water:SHORE_LEVEL,colors:[0x84974e,0xa0a55a,0x6a8054,0x67827a,0xc4a46f,0xd1b180,0x8f835f,0x777969],width:1},
 world:{read:(x,z)=>geography(x,z,false,true),water:SEA,colors:[0x82954f,0x9aa865,0x6a8156,0x678278,0xc4a66f,0xd2b47e,0x9b8b67,0x7a7d6d],width:2.1},
 lake:{read:villageTerrain,water:WATER,colors:[0x82924f,0x9ea75d,0x6a8055,0x698478,0xbf9e69,0xd4bb86,0x92835e,0x77816b],width:1.3}
};
for(const p of Object.values(profiles))p.colors=p.colors.map(c=>new T.Color(c));

function weights(area,p,noise){
 if(area==='field')return {
  path:Math.max((1-p.pass.taper)*mask(p.road,.64,1.34,noise),mask(p.lookout,.39,.85,noise)*.86,p.pass.dust*.78),
  wet:mask(p.shore,.17,1.56,noise*.41),brook:mask(p.brook.distance-p.brook.width,.13,.84,noise*.45)*(p.brook.active?1:0),
  rock:ramp(.05,2.4,p.pass.lift)*.72
 };
 if(area==='world')return {
  path:Math.max((1-p.pass.taper)*mask(p.road,.87,1.94,noise),mask(p.east,.49,1.43,noise)*.84,mask(p.side,.41,1.11,noise)*.72,p.pass.dust*.82),
  wet:mask(Math.min(p.s,p.l),.16,2.26,noise*.45),brook:0,rock:Math.max(ramp(.06,2.6,p.pass.lift)*.77,ramp(1.5,4.9,Math.max(p.ridge,p.mineRise??0)+noise*1.6)*.89*(1-mask(p.l,.6,2.6,noise)))
 };
 return {
  path:Math.max(mask(p.road,.63,1.36,noise),mask(p.access,.30,.82,noise)*.88,mask(p.detour,.39,1.07,noise)*.79,mask(p.oldTrail,.72,1.53,noise)*.98),
  wet:mask(p.edge,.20,1.60,noise*.50),brook:mask(p.stream-p.width,.08,.76,noise*.55),rock:p.poolRock??0
 };
}

export function regionalGroundSample(area,x,z,shade=1){
 const {read,water,colors,width}=profiles[area],t=read(x,z);
 const {dx,dz,slope:grade}=regionalSlope(area,read,x,z);
 const hills=ramp(.05,1.26,grade)*.44+ramp(1.6*width,10.5*width,t.y-water)*.43;
 const {wash,fine,noise}=regionalGroundNoise(area,x,z);
 let {path,wet,brook,rock}=weights(area,t,noise);const damp=Math.max(wet,brook*.92);
 let ground,protectedLand=0,roadDist=Infinity,shoreDist=Infinity,dampBank=0;
 if(area==='field'){
  dampBank=Math.max(foothillBankMoisture(t),1-ramp(.03,.27,foothillSeepDistance(x,z)));
  const road=Math.max((1-t.pass.taper)*mask(t.road,.64,1.34,noise),t.pass.dust*.78);
  const track=mask(t.lookout,.33,.83,noise);
  path=Math.max(road,track*.64);
  const geo=regionalRockInputs(area,t,grade,noise);roadDist=geo.road;shoreDist=geo.shore;protectedLand=geo.protectedLand;
  ground=forestSurface({density:.72+.28*ramp(1.0,4.2,t.hill),road,track,protectedLand:t.brook.wet||t.shore<=1.15?1:0,moisture:t.brook.active?1-ramp(.35,3.3,t.brook.distance-t.brook.width):0});
 }else if(area==='world'){
  const farm=[RETURN_FARM.house,...RETURN_FARM.paddies].some(q=>Math.abs(x-q.x)<q.w*.5+.45&&Math.abs(z-q.z)<q.d*.5+.45);
  const geo=regionalRockInputs(area,t,grade,noise,farm);roadDist=geo.road;shoreDist=geo.shore;protectedLand=geo.protectedLand;
  ground=forestSurface({density:.24+.76*ramp(1.6,4.3,Math.max(t.hills,t.ridge,t.foothill)),road:path,protectedLand:farm||t.s<1.6||t.l<1.25||t.crack>.12||t.mineRise>1.8?1:rock*.35,moisture:1-ramp(1.5,5.0,Math.min(t.s,t.l))});
 }else{
  roadDist=Math.min(t.road,t.detour,t.access,t.oldTrail);shoreDist=t.edge;
  protectedLand=t.stream<t.width||t.edge<0||LAKE_ROOM_PLOTS.some(q=>Math.abs(x-q.x)<q.w*.5+.42&&Math.abs(z-q.z)<q.d*.5+.42)?1:0;
  ground=forestSurface({density:.20+.80*ramp(.9,3.8,t.rise),road:path,protectedLand:t.edge<1.0||t.stream<t.width||t.poolRock>.64?1:0,moisture:Math.max(1-ramp(.5,3,t.stream-t.width),1-ramp(1,4,t.edge))});
 }
 const [grass,warm,slope,distance,road,pathLight,shore,stone]=colors;
 const out=grass.clone().lerp(warm,ramp(.12,.89,wash)*.65).lerp(slope,hills)
  .lerp(distance,ramp(8.5*width,24*width,t.y-water)*.55)
  .lerp(shore,damp*.72).lerp(stone,damp*.26)
  .lerp(road.clone().lerp(pathLight,ramp(.16,.85,wash)*.57),path*(1-damp*.65))
  .lerp(stone,rock);
 if(area==='world'&&t.mineRise>0)out.lerp(new T.Color(0xa68b6e),ramp(.45,3.8,t.mineRise)*.86);
 if(area==='lake'&&t.poolRock>0)out.lerp(new T.Color(0x626e72),t.poolRock*.74);
 out.lerp(new T.Color(0x647d4e),ground.moss*.36);
 const facing=.99+.15*Math.tanh(dx*.49-dz*.74);
 out.multiplyScalar(facing*(.96+.14*(wash-.5)+.055*(fine-.5))*mix(shade,1,path*.25));
 const finish=naturalBedrock({x,z,y:t.y,dx,dz,road:roadDist,shore:shoreDist,forest:ground.forest,soil:Math.max(path,damp*.60),protectedLand,moisture:Math.max(damp*.65,ground.moss*.50),color:out});
 if(dampBank>0){
  // Wet earth is a darker, less grassy pigment on the original ground;
  // retain geological paint, no floating overlay or extra material pass.
  finish.color.lerp(new T.Color(0x565747),dampBank*.30).multiplyScalar(1-.16*dampBank);
  finish.forest*=1-.48*dampBank;finish.soil=Math.max(finish.soil,dampBank*.48);
 }
 const painted=area==='world'&&t.l>.15?marineCoastPaint({x:x+WEST_REGION_OFFSET.x,z:z+WEST_REGION_OFFSET.z,shore:t.s,y:t.y,kind:t.s>0?'land':'sea',reefFeature:t.reefFeature,road:roadDist},dx,dz,{...finish,cover:finish.forest}):{...finish,cover:finish.forest};
 return {rgb:[painted.color.r,painted.color.g,painted.color.b],mix:painted.soil,forest:painted.cover,rock:painted.rock,dampBank};
}

function rootShade(scene){
 const cells=new Map(),s=4;
 scene.traverse(o=>{
  for(const p of o.userData.natureCanopies??[]){
   if(p.kind?.endsWith('-far')||!Number.isFinite(p.sx))continue;
   const i=Math.floor(p.x/s),j=Math.floor(p.z/s),key=i+','+j;
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(p);
  }
 });
 return (x,z)=>{
  let dark=0;
  const X=Math.floor(x/s),Z=Math.floor(z/s);
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   for(const p of cells.get((X+dx)+','+(Z+dz))??[]){
    const r=Math.max(.38,Math.min(1.38,p.sx*.20)),u=(x-p.x-.055)/r,v=(z-p.z+.10)/(r*.73);
    dark=Math.max(dark,(1-ramp(.13,1,Math.hypot(u,v)))*.24);
   }
  }
  return 1-dark;
 };
}
export function finishRegionalGround(scene,area){
 if(!profiles[area])return;
 const roots=rootShade(scene),contact=contactShadeIndex(scene.userData.groundContacts??[]);
 const shade=(x,z)=>Math.min(roots(x,z),contact(x,z)),cache=new Map(),material=groundFinishMaterial({forest:true,bedrock:true});
 material.name='sawane-regional-ground-'+area;
 scene.traverse(o=>{
  const g=o.geometry,a=g?.getAttribute('position');
  if(o.userData.surface!==true||!a)return;
  const rgb=new Float32Array(a.count*3),mix=new Float32Array(a.count),forest=new Float32Array(a.count),rock=new Float32Array(a.count);
  const accent=scene.userData.regionalGroundAccent;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),z=a.getZ(i),key=x+';'+z;
   let t=cache.get(key);
   if(!t){t=regionalGroundSample(area,x,z,shade(x,z));if(accent)t=accent(x,z,t);cache.set(key,t);}
   const sample=o.userData.regionalGroundAccent?.(x,z,t)??t;
   rgb.set(sample.rgb,i*3);mix[i]=sample.mix;forest[i]=sample.forest??0;rock[i]=sample.rock??0;
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3));
  g.setAttribute('soilPaint',new T.BufferAttribute(mix,1));
  g.setAttribute('forestCover',new T.BufferAttribute(forest,1));
  g.setAttribute('bedrockPaint',new T.BufferAttribute(rock,1));
  o.material=material;
 });
}
