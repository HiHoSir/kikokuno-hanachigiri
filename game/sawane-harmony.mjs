import {meshGroundHeight,terrainGrid,seatedTerrain} from './foundation.mjs?v=sawaneQuality1';
import {pathDistance,streamX,streamWidth} from './world.mjs?v=sawaneQuality1';
import {onSluiceDeck} from './sluice.mjs';

const softGrid=terrainGrid(false);
const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
export const sawaneGround=(x,z)=>meshGroundHeight(x,z,softGrid);
const copy=(p,dx,dz)=>({...p,x:p.x+dx,z:p.z+dz});
const around=[[0,0],[.42,0],[-.42,0],[0,.42],[0,-.42],[.28,.28],[-.28,.28],[.28,-.28],[-.28,-.28],
 [.80,0],[-.80,0],[0,.80],[0,-.80],[.54,.54],[-.54,.54],[.54,-.54],[-.54,-.54]];
export function sceneryPoint(p,[x,y,z]){
 const co=Math.cos(p.angle??0),si=Math.sin(p.angle??0);
 return [p.x+x*p.sx*co+z*p.sz*si,p.y+y*p.sy,p.z-x*p.sx*si+z*p.sz*co];
}
export function isDryWoodlandSite(p){
 const featured=Math.hypot(p.x-1.05,p.z+11.6)<.02;
 const t=seatedTerrain(p.x,p.z);
 if(!['hillside','grass'].includes(t.type)&&!(featured&&t.type==='garden'))return false;
 if(pathDistance(p.x,p.z)<1.44||onSluiceDeck(p.x,p.z))return false;
 return Math.abs(p.x-streamX(p.z))>streamWidth(p.z)+.28;
}
export function fitSceneryRoot(p,leaves,{ground=sawaneGround,accept=isDryWoodlandSite,margin=.04}={}){
 const choices=around.map(([dx,dz])=>copy(p,dx,dz));
 const centerY=ground(p.x,p.z);
 const fitted=[];
 for(const base of choices){
  if(!accept(base))continue;
  base.y=ground(base.x,base.z)-.044;
  // Do not let a search move a planted tree across a bank lip into a new terrace.
  if(Math.abs(base.y+.044-centerY)>.75)continue;
  const distance=Math.hypot(base.x-p.x,base.z-p.z);
  for(const scale of [1,.89,.77]){
   const q={...base,sx:base.sx*scale,sz:base.sz*scale};
   if(leaves.every(v=>{const [x,y,z]=sceneryPoint(q,v);return y>ground(x,z)+margin;})){
    const cost=distance+(1-scale)*2.3;
    if(cost<.001)return q;
    fitted.push([cost,q]);
    break;
   }
  }
 }
 return fitted.sort((a,b)=>a[0]-b[0])[0]?.[1]??null;
}
export function embedDryStone(p,ground=sawaneGround,wet=false){
 if(wet)return p;
 const h=ground(p.x,p.z), co=Math.cos(p.angle??0), si=Math.sin(p.angle??0);
 let low=h;
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4, x=Math.cos(a)*p.sx*.62,z=Math.sin(a)*p.sz*.62;
  low=Math.min(low,ground(p.x+co*x+si*z,p.z-si*x+co*z));
 }
 const drop=Math.min(p.sy*.65,Math.max(0,h-low-p.sy*.15));
 return {...p,y:p.y-drop};
}
// Existing vegetation remains single-batch. Pick only landscape-facing clumps
// by distinct bands, so the center lane reads as open rather than scattered grass.
export const sceneStrata=Object.freeze([
 [-10.4,14.9,1.5,1.38,9,'fern'],[-6.3,12.45,1.25,1.35,6,'shrub'],
 [-4.5,9.75,1.1,1.24,8,'shrub'],[.7,6.0,1.04,1.30,8,'sorrel'],
 [-8.36,19.52,1.1,1.02,7,'fern'],[2.96,14.22,1.17,1.40,7,'susuki']
]);
export function offPathGrovePlants(height,allow){
 const a=[];
 for(const [i,[cx,cz,rx,rz,n,primary]] of sceneStrata.entries())for(let j=0;j<n;j++){
  const d=Math.sqrt((j+.4)/n),k=2.39996*j+i*.87,x=cx+Math.cos(k)*rx*d,z=cz+Math.sin(k)*rz*d;
  if(allow(x,z))a.push({x,z,y:height(x,z)-.028,h:j===0?.72:.36+.21*(1+Math.sin(j*1.87+i))*.5,kind:j%4===3?'sorrel':primary,seed:j*.9+i});
 }
 return a;
}

// Leave a quiet band of middle-distance crowns around each landmark profile.
// Size only the competing hillside silhouettes, not the two authored trees.
export function hierarchyHeight(p){
 const eye={x:2.49,z:3.26}, az=(q)=>(q.x-eye.x)/Math.max(.01,eye.z-q.z);
 if(p.z>-.5||p.kind.endsWith('-far')||seatedTerrain(p.x,p.z).type!=='hillside')return p.sy;
 let weight=0;
 for(const root of [{x:1.05,z:-11.6},{x:14.40,z:-4.65}]){
  if(p.z>=root.z-1.35)continue;
  const offset=Math.abs(az(p)-az(root));
  weight=Math.max(weight,1-smooth((offset-.055)/.28));
 }
 return p.sy*(1-.32*weight);
}
