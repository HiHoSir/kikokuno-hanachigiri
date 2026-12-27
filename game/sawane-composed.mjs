import {bindCanopyPivots,installCanopyFacing} from './canopy-facing.mjs?v=treeFacing1';
import * as T from './assets/three.mjs';
import {canopyV} from './sawane-valley-style.mjs?v=sawaneStyle1';
import {meshGroundHeight,terrainGrid} from './foundation.mjs?v=sawaneQuality1';
import {streamX,streamWidth} from './world.mjs?v=sawaneQuality1';

export const groveBudget=Object.freeze({treeTriangles:400,treeTextureBytes:150000,bankPlants:100});
const saturation=(x)=>Math.max(0,Math.min(1,x));
const soft=(x)=>{const t=saturation(x);return t*t*(3-2*t);};
const roll=(i,j)=>{const q=Math.sin(37.131*i+66.928*j)*36241.383;return q-Math.floor(q);};
export const sawaneYardWeight=(x,z)=>soft((x+5)/6)*soft((22-x)/5)*soft((z+17)/7)*soft((7-z)/5);
export function uprightCedarFoot(){
 const x=14.40,z=-4.65;
 return {x,z,y:meshGroundHeight(x,z,terrainGrid(false))-.016};
}
export function composedRootShade(x,z,upright=false,tree=null){
 const oval=(cx,cz,rx,rz)=>1-soft(Math.hypot((x-cx)/rx,(z-cz)/rz));
 return 1-.27*oval(tree?.x??1.07,tree?.z??-11.56,.97,.74)-.30*(upright?oval(14.40,-4.65,1.22,.81):oval(16.83,-6.53,1.22,.81));
}
export function composedTreeProfile(p,upright=false){
 if(Math.hypot(p.x-1.05,p.z+11.6)<.03)return {tile:0,w:4.12,h:4.08,pivot:.61,bend:.64};
 if(Math.hypot(p.x-16.9,p.z+6.6)<.03)return upright?{tile:0,w:5.54,h:4.87,pivot:.50,bend:.29,standalone:true}:{tile:1,w:5.01,h:5.48,pivot:.56,bend:.88};
 return null;
}
const cedarFiles={base:'sawane-tree-profiles.webp?v=sawaneShape2',upright:'sawane-upright-cedar.webp?v=sawaneCedar3'};
export function loadComposedCrowns(cedar=false){
 return new T.TextureLoader().loadAsync(new URL('./assets/'+cedarFiles[cedar?'upright':'base'],import.meta.url).href).then(map=>{
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;return map;
 });
}
// Give the individually painted profiles curved depth, rather than stacking
// symmetrical copies. The sides recede into the hill; the root stays planted.
export function crownSurface({x,y,z},profile){
 const {tile,w,h,pivot,bend,standalone}=profile, p=[],uv=[],indices=[];
 const columns=profile.columns??10,rows=profile.rows??9;
 for(let iy=0;iy<=rows;iy++){
  const v=iy/rows, crown=soft((v-.10)/.23)*(1-.34*soft((v-.76)/.24));
  for(let ix=0;ix<=columns;ix++){
   const u=ix/columns,d=u-pivot, side=(u-.5)*2;
   const depth=bend*crown*(.44-Math.abs(side)**1.55)+(standalone?0:.22)*Math.sin(v*2.36)*side-.075*(v-.4);
   p.push(x+d*w,y+canopyV(v,profile.lift)*h,z+depth+d*(standalone?.10:.32));
   const pad=2/(standalone?512:1024),padY=2/512,col=standalone?1:.5;
   uv.push(tile*col+pad+(profile.reversed?1-u:u)*(col-pad*2),padY+v*(1-padY*2));
   if(iy<rows&&ix<columns){const i=iy*(columns+1)+ix;indices.push(i,i+1,i+columns+2,i,i+columns+2,i+columns+1);}
  }
 }
 return {p,uv,indices,pivotXZ:[x,z,0],anchor:[x,y,z,h]};
}
export function safeCrown(surface,clearance){
 const b=new T.Box3(),q=new T.Vector3();
 for(let i=0;i<surface.p.length;i+=3)b.expandByPoint(q.fromArray(surface.p,i));
 return !clearance.some(e=>e.clone().expandByScalar(.31).intersectsBox(b));
}
export function displayComposedTrees(trees,map,name='sawane-shaped-trees'){
 if(!trees.length)return null;
 const p=[],uv=[],indices=[],pivots=[];
 for(const q of trees){
  const i=p.length/3;indices.push(...q.indices.map(k=>k+i));p.push(...q.p);uv.push(...q.uv);
  for(let j=0;j<q.p.length;j+=3)pivots.push(...(q.pivotXZ??[0,0,0]));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
 const out=new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.46,side:T.DoubleSide}));
 bindCanopyPivots(geo,pivots);out.userData.canopyCameraFacing=installCanopyFacing(out.material);
 out.name=name;out.userData.inkForm=1;
 return out;
}
const species=['fern','susuki','shrub','sorrel','shrub','shrub'];
export function streamsideComposition(height,canGrow){
 // The broad faces of ferns sit inland of a strip of narrower reeds.
 // Intentional gaps remain at the sluice and where the path touches the water.
 const patches=[
  [-12.6,1,.72,10],[-10.8,1,.89,11],[-9.1,1,.70,10],[-9.74,-1,.95,7],
  [-5.5,1,1.17,12],[-4.1,1,1.25,11],[-3.1,-1,.72,12],[-1.6,1,.68,11],[-.5,-1,.47,10],[1.2,1,.66,10]
 ];
 const result=[];
 function seedPatch(cx,cz,rx,rz,size,n,salt){
  for(let i=0;i<n;i++){
   const u=(i*.618033+roll(salt,1))%1*Math.PI*2,r=Math.sqrt((i+.25)/n);
   const x=cx+rx*r*Math.cos(u),z=cz+rz*r*Math.sin(u);
   if(!canGrow(x,z))continue;
   const tile=i===0?'fern':species[Math.floor(roll(salt,i+4)*species.length)];
   const h=size*(i===0?.94:.38+roll(i,salt)*.57);
   result.push({x,z,y:height(x,z)-.027,kind:tile,h,seed:roll(i,salt)*6.282});
  }
 }
 patches.forEach(([z,side,offset,n],i)=>{
  const x=streamX(z)+side*(streamWidth(z)+offset);
  seedPatch(x,z,.62,1.12,i<3?.71:.79,n,i+.3);
 });
 // Low, localized pockets against the lane, not a spray over its walking area.
 for(const [i,x,z,q] of [[1,-.01,-.75,.58],[2,1.75,-2.7,.52],[3,8.88,-2.83,.61],[4,6.75,.37,.70],[5,6.72,2.20,.57],[6,.15,2.43,.71],[7,8.34,-4.72,.65],[8,9.64,-5.20,.70]]){
  seedPatch(x,z,.65,.94,q,9,42.3+i);
 }
 return result.slice(0,groveBudget.bankPlants);
}
