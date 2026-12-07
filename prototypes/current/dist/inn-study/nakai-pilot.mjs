// Short, authored reception route for the opt-in review.
import {staffSpot,blocks,areas} from './layout.mjs';
import {xy} from './space.mjs';
export const waypoints=[[staffSpot.x,staffSpot.y],[164,278],[201,278],[210,301],[207,318],[183,322]];
const mix=([x,y],[u,v],t)=>[x+(u-x)*t,y+(v-y)*t];
const length=([x,y],[u,v])=>Math.hypot(x-u,y-v);
function fillet(points){
 const out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  const [a,b,c]=[points[i-1],points[i],points[i+1]];
  const u=mix(b,a,Math.min(.25,4/length(b,a))),v=mix(b,c,Math.min(.25,4/length(b,c)));
  for(let j=0;j<=6;j++){const q=j/6;out.push(mix(mix(u,b,q),mix(b,v,q),q));}
 }
 out.push(points.at(-1));return out;
}
const trail=fillet(waypoints);
export const routePoints=[...trail,...trail.slice(0,-1).reverse()];
const ds=[0];for(let i=1;i<routePoints.length;i++)ds.push(ds.at(-1)+length(routePoints[i-1],routePoints[i]));
export const routeLength=ds.at(-1);
export const staffSpeed=28; // slower controlled steps on the indoor floor
const DIRS=['N','NE','E','SE','S','SW','W','NW'];
export function staffWalkAt(d){
 d=Math.max(0,Math.min(d,routeLength));
 const k=ds.findIndex(t=>t>d);
 if(k<1)return {...staffSpot,direction:'S',stopped:true};
 const a=routePoints[k-1],b=routePoints[k],t=(d-ds[k-1])/(ds[k]-ds[k-1]),[u,v]=xy(b[0]-a[0],b[1]-a[1]);
 const [x,y]=mix(a,b,t);
 return {x,y,direction:DIRS[(8+Math.round(Math.atan2(u,-v)/(Math.PI/4)))%8],stopped:false};
}
export function staffPathClear(x,y){
 const margin=5.5;
 return areas.some(([a,b,w,h])=>x>=a+margin&&x<=a+w-margin&&y>=b+margin&&y<=b+h-margin)&&
 blocks.every(([a,b,w,h],i)=>i===1||Math.hypot(Math.max(a-x,0,x-(a+w)),Math.max(b-y,0,y-(b+h)))>=margin);
}
