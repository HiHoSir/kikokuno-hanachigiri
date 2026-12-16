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
 const y=underwater*(1-shelf)+plateau*shelf;
 const type=shore<-.1?'sea':shore<1.9?'shore':(hill>3.15&&lane>2.48)?'slope':road<1.23||lookout<.76?'path':'grass';
 return {y,type,hill,road,lookout,shore};
}
export function fieldGround(x,z,cell=.58){
 const xx=-34+Math.floor((x+34)/cell)*cell,zz=-28+Math.floor((z+28)/cell)*cell;
 const u=(x-xx)/cell,v=(z-zz)/cell;
 const a=fieldTerrain(xx,zz).y,c=fieldTerrain(xx+cell,zz+cell).y;
 return u>=v?a*(1-u)+fieldTerrain(xx+cell,zz).y*(u-v)+c*v:a*(1-v)+fieldTerrain(xx,zz+cell).y*(v-u)+c*u;
}
export function fieldWalkable(x,z,r=.16){
 const b=FIELD_BOUNDS;
 if(x<b.w+r||x>b.e-r||z<b.n+r||z>b.s-r)return false;
 for(const [a,k] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
  const type=fieldTerrain(x+a,z+k).type;if(type==='sea'||type==='shore'||type==='slope')return false;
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
export function fieldInteraction(p){
 if(Math.hypot(p.x-FIELD_RETURN.x,p.z-FIELD_RETURN.z)<FIELD_RETURN.r)return {id:'return-valley',label:'谷へ戻る'};
 if(Math.hypot(p.x-FIELD_OVERLOOK.x,p.z-FIELD_OVERLOOK.z)<FIELD_OVERLOOK.r)return {id:'overlook',label:'海を見渡す'};
}
