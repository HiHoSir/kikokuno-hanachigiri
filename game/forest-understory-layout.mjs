// Deterministic, localized woodland patches. Collidable bamboo replaces existing
// tree stems at their exact roots; low brush and sasa do not create walls.
const rand=(i,j)=>{const n=Math.sin(i*92.631+j*49.39)*43758.5453;return n-Math.floor(n);};
export const FOREST_BAMBOO_POCKETS=Object.freeze([[-10,-17,4.65,9],[-17,-8,3.65,6]]);
export const FOOTHILL_BAMBOO_POCKETS=Object.freeze([[-12.1,5.0,4.7,4],[9.8,-3.7,4.7,4]]);
export const FOREST_DUNGEON_BRUSH=Object.freeze([
 [-3.2,27.3,2.6,4.5,9,'sasa'],[3.5,24,3.1,4.0,10,'bush'],[-5.1,19.6,4,3.1,7,'bush'],[6.8,30,3.9,3,8,'sasa'],[-16,18,3.8,3.8,9,'bush'],[15.5,13,4,4,10,'sasa'],
 [4,8,4.2,4,10,'bush'],[11.4,-1,4,4,11,'sasa'],[-10,-7,5,4,12,'bush'],[-17,-12,4,3.4,10,'sasa'],[-11,-20,4.5,3.8,10,'sasa'],[-16,-26,3.7,3.7,9,'bush'],[0,-22,4.2,3.6,10,'bush'],[11,-23,4.0,3.4,11,'sasa'],[10.1,-29.0,2.8,2.9,10,'bush'],[17.8,-30.5,3.0,2.0,9,'sasa'],[19.3,-26.3,3.0,3.0,9,'bush'],[19,-23,4.2,3.5,10,'bush'],[15,-16,3.7,4.6,12,'bush'],[8,-9,5,4.2,12,'sasa'],[-17,0,4.5,3.8,8,'bush']
]);
export const FOREST_SANCTUM_BRUSH=Object.freeze([[-5,9,2.8,2.8,7,'sasa'],[5.6,7,3,2.7,8,'bush'],[-8,0,3.5,3,10,'bush'],[8,-4,3.6,2.8,9,'sasa'],[-9,-8,2.8,2.8,7,'bush']]);
export const FOOTHILL_BRUSH=Object.freeze([[-12,5.1,2.8,2.4,7,'sasa'],[-9.5,1.4,2.3,2.4,6,'bush'],[-4.2,7.2,2.9,2.4,8,'sasa'],[-2.8,-3.6,2.5,2.8,8,'bush'],[5,4.6,2.9,2.9,8,'sasa'],[9.1,-2,2.6,2.7,7,'bush'],[14,2.7,2.6,2.2,6,'sasa'],[-9,-7,2.7,2.9,7,'bush']]);
export function bambooTreeReplacements(trees,pockets){
 const used=new Set(),result=[];
 for(const [x,z,r,max] of pockets){
  const candidates=trees.filter(t=>!used.has(t)&&!t.outer&&!t.planted&&!t.young&&!t.kind.endsWith('-far')&&Math.hypot(t.x-x,t.z-z)<r).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
  for(const t of candidates.slice(0,max)){used.add(t);const k=Math.floor(rand(t.x,t.z)*3),radius=t.r??t.sy*.045;result.push({tree:t,kind:'bamboo-'+k,x:t.x,z:t.z,y:t.y,h:Math.max(3.5,Math.min(6.8,t.sy*.94)),radius});}
 }
 return {used,plants:result};
}
export function undergrowthPatches(patches,sample){
 const out=[];
 for(let p=0;p<patches.length;p++){
  const [cx,cz,rx,rz,n,kind]=patches[p];let count=0;
  for(let i=0;i<n*4&&count<n;i++){
   const angle=i*2.399963+p*.89,rad=Math.sqrt(rand(i+1,p+7)),x=cx+Math.cos(angle)*rx*rad,z=cz+Math.sin(angle)*rz*rad;
   const size=rand(i+3,p+53),h=kind==='sasa'?.42+size*.39:.54+size*.64;
   const y=sample(x,z,h,kind);
   if(!Number.isFinite(y)||out.some(t=>Math.hypot(t.x-x,t.z-z)<(kind==='sasa'?.48:.68)))continue;
   out.push({kind:kind+'-'+Math.floor(rand(i+1,p+17)*(kind==='sasa'?3:4)),x,y:y-.024,z,h});count++;
  }
 }
 return out;
}
