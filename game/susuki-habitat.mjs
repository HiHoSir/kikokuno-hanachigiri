// Silvergrass is scenery, never an additional obstacle or an encounter condition.
// The original painted clump is reused at its native aspect, including its white plumes.
import * as T from './assets/three.mjs';
import {crownSurface,displayComposedTrees} from './sawane-composed.mjs?v=walkAssist1';
import {geography,overlandWalkable,OVERLAND_ROAD,PROMONTORY,EAST_ROAD,NEXT_ROAD,worldCrackDist} from './overland.mjs?v=fieldAudit1';
import {WEST_FIELD_SETTLEMENT_SITES,fieldSettlementContains} from './field-settlement.mjs?v=fieldAudit1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
import {marinePlantAllowed} from './marine-coast.mjs?v=regionalRock1';
const hash=(i,j)=>{const n=Math.sin((i+1)*97.13+(j+1)*67.79)*43758.5453;return n-Math.floor(n);};
let map;
function silvergrassTexture(){
 if(!map){
  map=typeof document==='undefined'?new T.Texture():new T.TextureLoader().load(new URL('./assets/susuki.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 }
 return map;
}
export function mountSusukiSprites(scene,plants,name='silvergrass',{wind=null}={}){
 const group=new T.Group();group.name=name;
 const surfaces=plants.map(p=>{
  const reversed=wind?false:hash(p.x,p.z)>.5;
  const s=crownSurface(p,{tile:0,standalone:true,w:p.h*406/400,h:p.h,pivot:reversed?.52:.48,reversed,bend:.10,lift:0,columns:3,rows:3});
  s.anchor=[p.x,p.y,p.z,p.h];return s;
 });
 const mesh=surfaces.length?displayComposedTrees(surfaces,silvergrassTexture(),name+'-plumes'):null;
 if(mesh){
  mesh.material.alphaTest=.30;mesh.userData.canopyCameraFacing.value=1;group.add(mesh);
  // Reuse the existing mild root-anchored canopy gust, not a new wind pass.
  if(wind){
   const anchors=surfaces.flatMap(s=>Array.from({length:s.p.length/3},()=>s.anchor).flat());
   mesh.geometry.setAttribute('treeAnchor',new T.Float32BufferAttribute(anchors,4));wind.canopy(group);
  }
 }
 scene.add(group);return group;
}
function overlandGrassPlanting(height,soft,blocked,kind){
 const sasa=kind==='sasa';
 const plants=[];
 let serial=0;
 function plantPatch(cx,cz,seed){
  for(let j=0;j<(soft?3:5);j++){
     const angle=j*2.39996+seed*1.7,r=.25+.9*Math.sqrt(j/5),x=cx+Math.cos(angle)*r,z=cz+Math.sin(angle)*r,t=geography(x,z);
     if(t.s<=1.8||t.l<=1||t.pass.taper>.20||Math.min(t.road,t.east,t.side)<=1.35||
      worldCrackDist(x,z)<2||!marinePlantAllowed(x+WEST_REGION_OFFSET.x,z+WEST_REGION_OFFSET.z,t.s)||
      WEST_FIELD_SETTLEMENT_SITES.some(s=>fieldSettlementContains(s,{x,z},.55))||!overlandWalkable(x,z,.16,false,false)||
      blocked(x,z)||plants.some(p=>Math.hypot(p.x-x,p.z-z)<.48))continue;
     const y=height(x,z);
     if(!Number.isFinite(y)||Math.abs(height(x+.4,z)-height(x-.4,z))>.30||Math.abs(height(x,z+.4)-height(x,z-.4))>.30)continue;
     plants.push({kind:sasa?'sasa-'+(seed+j)%3:'susuki',x,y:y-.018,z,h:sasa?.40+.26*hash(j,seed):1.16+.58*hash(j,seed)});
    }
 }
 // Scattered distinct patches beside the existing routes, not a continuous
 // edge or wall. The same ground and settlement rules determine suitability.
 for(const road of [OVERLAND_ROAD,PROMONTORY,EAST_ROAD,NEXT_ROAD]){
  for(let i=1;i<road.length;i++){
   const a=road[i-1],b=road[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   for(let d=1;d<len;d+=3.4){
    const seed=serial++,sign=(seed%2?1:-1)*(sasa?-1:1);
    if(sasa&&seed%3!==1)continue;
    const off=(sasa?3.0:2.2)+hash(seed,7)*1.9,cx=a[0]+dx*d/len-dz/len*off*sign,cz=a[1]+dz*d/len+dx/len*off*sign;
    plantPatch(cx,cz,seed);
   }
  }
 }
 if(sasa)for(const [x,z] of [[-2.5,-9],[-3.6,-13]])plantPatch(x,z,serial++);
 return plants;
}

export const overlandSusukiPlanting=(height,soft,blocked=()=>false)=>overlandGrassPlanting(height,soft,blocked,'susuki');
export const overlandSasaPlanting=(height,soft,blocked=()=>false)=>overlandGrassPlanting(height,soft,blocked,'sasa');

// Promote only some existing inland dry-grass cards within the existing
// foliage budget. This leaves coastal grass, forest and villages unchanged.
export function windSilvergrassPartition(plants,terrainAt,local=false,limit=150){
 const visible=plants.slice(0,limit);
 const silver=local?[]:visible.filter(p=>{
  if(p.kind!=='susuki')return false;
  const t=terrainAt(p.x,p.z);
  return ['corridor','wind'].includes(t.region)&&t.kind==='land'&&t.shore>1.8&&t.forest<.45&&hash(Math.floor(p.x/2.5),Math.floor(p.z/2.5))>.62;
 });
 const selected=new Set(silver);
 return {silver:silver.map(p=>({...p,h:1.04+p.h*.70})),other:visible.filter(p=>!selected.has(p))};
}
