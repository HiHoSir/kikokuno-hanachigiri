import {regionalRockMetrics,dryRegionalBeach} from './regional-bedrock.mjs?v=regionalRock1';
import {markedReach,MARK_REACH} from './interaction-range.mjs?v=fieldAudit1';
import {mountainPass} from './mountain-pass.mjs?v=rockpass1';
import {enterLake,returnFromLake} from './lakeside.mjs?v=fieldAudit1';
export const FOOTHILL_PASS=mountainPass(enterLake,returnFromLake);
export const FIELD_BOUNDS=Object.freeze({w:-17,e:24,n:-16,s:16});
export const FIELD_ROAD=Object.freeze([[-17,4],[-14,3.4],[-10,2.0],[-5,.8],[-1,2.1],[4,1.5],[8,-1.6],[13,-4.4],[17,-6.7],[18.8,-10.1]].map(Object.freeze));
export const LOOKOUT=Object.freeze([[-5,.8],[-4.2,4.3],[-2.4,7.65],[1.5,8.35],[5.2,6.45],[6.2,3.7],[4,1.5]].map(Object.freeze));
export const FIELD_SPAWN=Object.freeze({x:-13.92,z:3.40});
export const FIELD_RETURN=Object.freeze({x:-15.05,z:3.80,r:1.2});
export const VALLEY_RETURN=Object.freeze({x:-4.92,z:17.43});
export const FIELD_OVERLOOK=Object.freeze({x:1.15,z:8.65,r:1.15});
export const fieldGrid=soft=>soft?.58:.34;
const unit=v=>Math.max(0,Math.min(1,v));
const fade=(a,b,v)=>{const t=unit((v-a)/(b-a));return t*t*(3-2*t);};
const gauss=(x,z,u,v,a,b)=>Math.exp(-(((x-u)/a)**2+((z-v)/b)**2));
export const SHORE_LEVEL=-1.22;
export const fieldShore=x=>13.1+1.28*Math.sin(x*.16)+.50*Math.sin(x*.41);
const brookCenter=z=>-8.6+1.10*Math.sin(z*.31)+.23*Math.sin(z*.73);
export const BROOK_FORD=Object.freeze({x:brookCenter(1.58),z:1.58});
export function fieldBrook(x,z){
 const center=brookCenter(z),distance=Math.abs(x-center);
 const width=.68+.16*(.5+.5*Math.sin(z*.81))+.15*fade(7.5,12.5,z);
 const y=Math.max(SHORE_LEVEL+.009,1.04-.18*z);
 const active=z>=-14.5&&z<=fieldShore(center)+.4;
 const ford=1-fade(.78,1.86,Math.abs(z-BROOK_FORD.z));
 return {active,center,distance,width,y,wet:active&&distance<width,shallow:active&&distance<width&&ford>.53,ford};
}
function distanceTo(x,z,points){
 let nearest=Infinity;
 for(let i=1;i<points.length;i++){
  const [x0,z0]=points[i-1],[x1,z1]=points[i],dx=x1-x0,dz=z1-z0;
  const k=unit(((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz));
  nearest=Math.min(nearest,Math.hypot(x-x0-dx*k,z-z0-dz*k));
 }
 return nearest;
}
export function fieldLanes(x,z){return [distanceTo(x,z,FIELD_ROAD),distanceTo(x,z,LOOKOUT)];}
export function fieldTerrain(x,z){
 const [road,lookout]=fieldLanes(x,z),lane=Math.min(road,lookout),shore=fieldShore(x)-z;
 const hill=5.6*gauss(x,z,-17,-7.5,6,8)+7.4*gauss(x,z,5,-15,12,7)
  +4.8*gauss(x,z,22,-10,6.8,8)+4.9*gauss(x,z,24,2,5,8);
 const ripples=.29*Math.sin(x*.36+z*.28)+.22*Math.cos(z*.49-x*.28)+.13*Math.sin(z*.83+x*.57);
 const plateau=.68+(.034*(x+12))+hill*(.42+.58*fade(.8,6.5,lane))+ripples*(.36+.64*fade(.9,2.8,lane));
 const shelf=fade(-1.1,3.35,shore), underwater=SHORE_LEVEL+.48*shore;
 let y=underwater*(1-shelf)+plateau*shelf;
 const brook=fieldBrook(x,z);
 if(brook.active&&shore>-.15){
  const bank=1-fade(brook.width*.65,brook.width+1.13,brook.distance);
  const section=fade(brook.width*.52,brook.width+.52,brook.distance);
  const bed=brook.y-(.52-.38*brook.ford)+section*(.72-.38*brook.ford);
  y=y+(bed-y)*bank;
 }
 const pass=FOOTHILL_PASS.sample(x,z);
 y+=pass.lift;
 const type=shore<-.1?'sea':shore<1.9?'shore':(hill>3.15&&lane>2.48)?'slope':road<1.23||lookout<.76?'path':'grass';
 return {y,type,hill,road,lookout,shore,brook,pass};
}
function fieldGroundSample(x,z,cell,grade=false){
 const xx=-34+Math.floor((x+34)/cell)*cell,zz=-28+Math.floor((z+28)/cell)*cell;
 const u=(x-xx)/cell,v=(z-zz)/cell;
 const a=fieldTerrain(xx,zz).y,c=fieldTerrain(xx+cell,zz+cell).y;
 if(u>=v){
  const b=fieldTerrain(xx+cell,zz).y;
  return grade?Math.hypot(b-a,c-b)/cell:a*(1-u)+b*(u-v)+c*v;
 }
 const d=fieldTerrain(xx,zz+cell).y;
 return grade?Math.hypot(c-d,d-a)/cell:a*(1-v)+d*(v-u)+c*u;
}
export function fieldGround(x,z,cell=.58){return fieldGroundSample(x,z,cell);}
// Rendered water is clipped by the actual riverbed. The widened surface
// follows the irregular dry bank rather than stopping at the nominal width.
export const BROOK_SURFACE_REACH=1.6;
export function fieldBrookSurface(x,z,cell=fieldGrid(false)){
 const brook=fieldBrook(x,z);
 const depth=brook.active&&brook.distance<=brook.width*BROOK_SURFACE_REACH&&z<=fieldShore(brook.center)+.27
  ? Math.max(0,brook.y-fieldGround(x,z,cell)):0;
 return {...brook,depth,present:depth>0};
}
// Grass or road texture does not make a near-vertical mountain slope walkable.
const MAX_FOOTHILL_GRADE=1.0,MAX_FOOTHILL_TRIANGLE_GRADE=1.15;
export function fieldWalkable(x,z,r=.16,withBrook=true,beforeRock=false){
 const b=FIELD_BOUNDS;
 if(x<b.w+r||x>b.e-r||z<b.n+r||z>b.s-r)return false;
 for(const [a,k] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
  const X=x+a,Z=z+k,t=fieldTerrain(X,Z),{type,brook}=t;if(withBrook&&brook.wet&&!brook.shallow)return false;
  if(type==='sea'||type==='slope')return false;
  if(beforeRock){if(type==='shore')return false;continue;}
  // The old nominal deep channel and the newly visible water surface
  // must both stay off limits. Use both shipped mesh resolutions so the
  // same route is safe on the high-detail and fallback renderers.
  if(withBrook&&!brook.shallow&&brook.active&&brook.distance<=brook.width*BROOK_SURFACE_REACH){
   const depth=Math.max(fieldBrookSurface(X,Z,fieldGrid(false)).depth,fieldBrookSurface(X,Z,fieldGrid(true)).depth);
   if(depth>(brook.ford>.53?.24:.055))return false;
  }
  if(brook.shallow)continue;
  const q=regionalRockMetrics('field',fieldTerrain,X,Z,t);
  // Keep the shared slope clearance over the full player footprint.
  // The canonical fine triangle directly beneath the feet also catches
  // a narrow face hidden by averaging. Do not sample triangle normals
  // at the outer footprint or from the coarser fallback mesh: either
  // triangle may straddle a sidewall while the actual path is flat.
  if(q.slope>MAX_FOOTHILL_GRADE)return false;
  const steepOrPass=q.slope>.65||t.pass.taper>0&&t.road<3.2;
  if(a===0&&k===0&&steepOrPass&&fieldGroundSample(X,Z,fieldGrid(false),true)>MAX_FOOTHILL_TRIANGLE_GRADE)return false;
  if(type!=='shore'&&Math.min(t.road,t.lookout)<=1.05)continue;
  if(q.blocked||type==='shore'&&!dryRegionalBeach(t.shore,t.y,SHORE_LEVEL,q.slope))return false;
 }
 return true;
}
export function stepField(p,dx,dz,distance,obstacles){
 const n=Math.max(1,Math.ceil(distance/.05)),u=dx*distance/n,v=dz*distance/n;
 const valid=(x,z)=>fieldWalkable(x,z)&&!obstacles?.blocks(p.x,p.z,x,z);
 let sum=0;
 for(let i=0;i<n;i++){
  let x=p.x+u,z=p.z+v;
  if(!valid(x,z)){
   if(Math.abs(u)>.00001&&valid(x,p.z))z=p.z;
   else if(Math.abs(v)>.00001&&valid(p.x,z))x=p.x;
   else break;
  }
  sum+=Math.hypot(x-p.x,z-p.z);p.x=x;p.z=z;
 }
 return sum;
}
export function canEnterField(p){return Math.abs(p.x+4.56)<.86&&p.z>=18.55&&p.z<18.96;}
export function trailCrossing(area,p){
 return area==='field'?p.x<=FIELD_RETURN.x&&p.x>-17&&Math.abs(p.z-FIELD_RETURN.z)<.97:canEnterField(p);
}
export function mapConnection(area){
 return area==='field'
  ?{map:'valley',position:VALLEY_RETURN,forward:[-.56,-.828]}
  :{map:'field',position:FIELD_SPAWN,forward:[.945,-.327]};
}
export function trailTravelOptions(zone){
 if(zone==='valley')return [{...mapConnection(zone),id:'valley-exit',at:{x:-4.65,z:18.25},through:[.5,.8660254],halfWidth:1.0}];
 if(zone==='field')return [{...mapConnection(zone),id:'return-valley',at:FIELD_RETURN,through:[-1,0],halfWidth:.97}];
 return [];
}
export function fieldInteraction(p,face,clear){
 if(markedReach(p,FIELD_OVERLOOK,MARK_REACH.foothill,face,undefined,undefined,clear))return {id:'overlook',label:'海を見渡す'};
}
