const directions=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
export function snap8(x,y,dead=.16){
 const m=Math.hypot(x,y);if(m<=dead)return [0,0];
 const i=Math.round(Math.atan2(y,x)/(Math.PI/4));
 return [Math.round(Math.cos(i*Math.PI/4)*1e5)/1e5,Math.round(Math.sin(i*Math.PI/4)*1e5)/1e5];
}
export function toWorld(nav,dx,dy){
 const [a,b,c,d]=nav.basis,det=a*d-b*c;if(Math.abs(det)<.001)return [0,0];
 const x=(d*dx-b*dy)/det,z=(a*dy-c*dx)/det;
 const s=Math.hypot(x,z)||1;return [x/s,z/s];
}
export function initial(nav){return {x:nav.start[0],z:nav.start[1],dir:4,dist:0,moving:false};}
function cell(n,x,z){const i=Math.round((x-n.minx)/n.step), j=Math.round((z-n.minz)/n.step);return [i,j];}
function link(n,x,z,xx,zz){
 const [i,j]=cell(n,x,z),[u,v]=cell(n,xx,zz),w=n.size;
 if(Math.min(i,j,u,v)<0||Math.max(i,j,u,v)>=w)return false;
 const c=n.nodes[i+j*w],next=n.nodes[u+v*w];if(!c[2]||!next[2])return false;
 if(u===i&&v===j)return true;
 const k=directions.findIndex(([a,b])=>a===u-i&&b===v-j);
 return k>=0&&Boolean(c[3]&(1<<k));
}
export function move(n,p,sx,sy,dt){
 const [x,z]=toWorld(n,sx,sy),length=Math.min(dt,.06)*.94;
 p.moving=false;
 if(!(x||z)||length<=0)return 0;
 p.dir=(Math.round(Math.atan2(x,z)*4/Math.PI)+8)%8;
 const count=Math.max(1,Math.ceil(length/(n.step*.22)));let distance=0;
 function go(dx,dz){
  if(!(dx||dz)||!link(n,p.x,p.z,p.x+dx,p.z+dz))return false;
  p.x+=dx;p.z+=dz;distance+=Math.hypot(dx,dz);return true;
 }
 for(let i=0;i<count;i++){
  const dx=x*length/count,dz=z*length/count;
  if(!go(dx,dz)&&dx&&dz){go(dx,0);go(0,dz);}
 }
 p.dist+=distance;p.moving=distance>1e-6;
 return distance;
}
export function projected(n,p){
 const w=n.size,a=(p.x-n.minx)/n.step,b=(p.z-n.minz)/n.step,i=Math.min(w-2,Math.max(0,Math.floor(a))),j=Math.min(w-2,Math.max(0,Math.floor(b)));
 const u=a-i,v=b-j, idx=i+j*w;
 return [0,1].map(k=>(n.nodes[idx][k]*(1-u)*(1-v)+n.nodes[idx+1][k]*u*(1-v)+n.nodes[idx+w][k]*(1-u)*v+n.nodes[idx+w+1][k]*u*v)/10);
}
