// Wind-pass landscape, atlas metres. The approved reference informs hillside
// planting and weathered verge details, not the camera or the walkable mesh.
import * as T from './assets/three.mjs';
import {windWalkable} from './wind-field-model.mjs?v=villageLife1';
import {WIND_NORTHWEST_TRAIL,WIND_DOSOJIN,stopClearance} from './wind-road-stops.mjs?v=villageLife1';
import {fieldSettlementClearance} from './field-settlement.mjs?v=fieldAudit1';
import {marinePlantAllowed} from './marine-coast.mjs?v=regionalRock1';
const rand=(i,j)=>{const n=Math.sin((i+1)*71.053+(j+1)*37.531)*43758.5453;return n-Math.floor(n);};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const PATCHES=[
 [187.7,146.5,2.8,3.6,17],[186.1,152.0,2.35,2.9,12],
 [189.1,140.8,2.7,3.55,20],[182.0,142.25,2.9,2.2,14],
 [180.0,135.4,3.3,2.6,19],[173.0,140.0,2.7,2.35,15],
 [172.1,132.4,2.45,3.2,15],[189.6,135.5,2.9,2.25,14],
 [184.0,127.1,3.1,2.3,12],
];
export function oldRoadMeadowWeight(x,z){
 let weight=0;
 for(const [cx,cz,rx,rz] of PATCHES){
  const d=Math.hypot((x-cx)/rx,(z-cz)/rz);
  weight=Math.max(weight,1-smooth(.62,1.10,d+.09*Math.sin(x*2.3+z*1.3)));
 }
 return weight;
}
function validGrass(x,z,terrain,floor){
 const t=terrain(x,z),p={x,z};
 if(t.region!=='corridor'||t.kind!=='land'||t.shore<=1.8||t.road<=1.72||t.forest>=.58||
    fieldSettlementClearance(p,.35)||stopClearance(p)||!marinePlantAllowed(x,z,t.shore)||!windWalkable(x,z,.10))return false;
 return Math.abs(floor({x:x+.3,z})-floor({x:x-.3,z}))<.37&&Math.abs(floor({x,z:z+.3})-floor({x,z:z-.3}))<.37;
}
// Static regional terrain; cache the common accepted roots once per sampler
// pair and quality, then apply chunk ownership. No repeated terrain scans or
// per-frame layout work on crossing a chunk boundary.
const plantCache=new WeakMap(),stoneCache=new WeakMap();
function cached(cache,terrain,floor,soft,build){
 if(!cache.has(terrain))cache.set(terrain,new WeakMap());
 const floors=cache.get(terrain);
 if(!floors.has(floor))floors.set(floor,new Map());
 const quality=floors.get(floor);
 if(!quality.has(soft))quality.set(soft,build());
 return quality.get(soft);
}
export function windOldRoadPlanting({terrain,floor,owns,soft=false}){
 return cached(plantCache,terrain,floor,soft,()=>buildPlanting(terrain,floor,soft)).filter(p=>owns(p.x,p.z));
}
function buildPlanting(terrain,floor,soft){
 const plants=[];
 for(const [i,[cx,cz,rx,rz,n]] of PATCHES.entries()){
  let count=0,limit=soft?Math.ceil(n*.66):n;
  for(let k=0;k<n*5&&count<limit;k++){
   const a=k*2.399963+i*.73,rad=Math.sqrt(rand(k,i));
   const x=cx+Math.cos(a)*rx*rad,z=cz+Math.sin(a)*rz*rad;
   if(!validGrass(x,z,terrain,floor)||plants.some(p=>Math.hypot(p.x-x,p.z-z)<.60))continue;
   const edge=Math.min(1,rad*.8),h=1.24+.46*rand(k+27,i)-.35*edge;
   plants.push({kind:'susuki',x,z,y:floor({x,z})-.018,h});count++;
  }
 }
 return plants;
}
export function windOldRoadStones({terrain,floor,owns,soft=false}){
 return cached(stoneCache,terrain,floor,soft,()=>buildStones(terrain,floor,soft)).filter(p=>owns(p.x,p.z));
}
function buildStones(terrain,floor,soft){
 const stones=[],valid=(x,z)=>{const p={x,z},t=terrain(x,z);return t.region==='corridor'&&t.kind==='land'&&t.shore>1.65&&t.road>.73&&t.road<3.9&&windWalkable(x,z,.08)&&!fieldSettlementClearance(p,.18)&&!stopClearance(p);};
 function place(x,z,i,j,moss=false){
  if(!valid(x,z)||stones.some(p=>Math.hypot(x-p.x,z-p.z)<.34))return;
  const r=.12+.15*rand(i,j+51);
  stones.push({kind:moss?'moss':'bank',x,z,y:floor({x,z})-.020,sx:r,sy:r*(.34+.18*rand(i,j)),sz:r*(.67+.23*rand(j,i+4)),angle:rand(j+3,i)*6.28,tone:.84+.13*rand(i,j+2)});
 }
 // Sparse clusters at worn trail margins. Never a row of curb stones.
 for(let i=1;i<WIND_NORTHWEST_TRAIL.length;i++){
  const a=WIND_NORTHWEST_TRAIL[i-1],b=WIND_NORTHWEST_TRAIL[i],dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);
  for(let j=0;j<(soft?3:6);j++){
   const t=.20+.66*rand(i,j),side=j%2?1:-1,w=.73+rand(j,i)*1.03;
   place(a.x+dx*t-dz/L*w*side,a.z+dz*t+dx/L*w*side,i,j,j%3===0);
  }
 }
 // The existing weathered guardian at the main roadside keeps its
 // original footprint, dialogue, sign and clearance. Only little stones
 // beyond the base make the object feel planted in the slope.
 const g=WIND_DOSOJIN[0];
 for(const [i,[dx,dz]] of [[-1.25,.18],[-1.42,-.26],[-.93,-.92],[-1.42,.52],[.18,-1.23]].entries())
  place(g.x+dx,g.z+dz,71,i,true);
 return stones;
}
export function oldRoadTint(t,x,z,base){
 if(t.kind!=='land'||t.region!=='corridor'||t.shore<1.5||t.forest>.65||x<167||x>195||z<124||z>159)return base;
 const meadow=oldRoadMeadowWeight(x,z),edge=smooth(.68,1.35,t.road)*(1-smooth(1.85,3.05,t.road));
 if(meadow<=0&&edge<=0)return base;
 const grain=.72+.28*Math.sin(x*1.4+z*.85),tint=new T.Color(0x928b55),soil=new T.Color(0xb5a17b);
 const color=base.color.clone().lerp(tint,meadow*.24*grain).lerp(soil,edge*.12*grain);
 return {...base,color,soil:Math.max(base.soil,edge*.20*grain)};
}
