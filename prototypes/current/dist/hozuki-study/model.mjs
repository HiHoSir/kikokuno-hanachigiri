import {map} from './map-data.mjs?v=canon2';
import {rows,rowAt} from './collision-data.mjs?v=canon2';
import {releasedYard,houseForm,restBench} from './remake-layout.mjs?v=remake1';
export {map};
export const CAM='hozuki', TILE=.58, DECK=.035, WATER=-.15, SPEED=1.15, RADIUS=.080;
export const X=x=>(x-12)*TILE,Z=z=>(z-11.2)*TILE;
export const at=(x,z,y)=>[X(x),y,Z(z)];
const [width,height]=map.size,[waterY,waterDepth]=map.river,[bx,bz,bw,bd]=map.bridge;
export const bell=map.buildings.find(x=>x.type==='bell');
export const rowSamples=Array.from({length:16},(_,i)=>[RADIUS*Math.cos(i*Math.PI/8),RADIUS*Math.sin(i*Math.PI/8)]);
const freed=map.buildings.filter(h=>houseForm(h).rear);
function blocked(x,z){
 if(x<.15||z<.13||x>=width-.15||z>=height-.13&&!(x>=map.fieldExit[0]+.07&&x<=map.fieldExit[0]+map.fieldExit[2]-.07)||z>=height)return true;
 const {x:bx1,z:bz1,halfX:hx,halfZ:hz}=restBench;
 if(Math.abs(x-bx1)<hx&&Math.abs(z-bz1)<hz)return true;
 if(freed.some(h=>releasedYard(h,x,z)))return false;
 const a=Math.floor(x*100+1e-8),b=Math.floor(z*100+1e-8),spans=rows[rowAt[b]];
 let l=0,r=spans.length;while(l<r){const m=(l+r)>>1;if(spans[m]<=a)l=m+1;else r=m;}
 return (l&1)!==0;
}
export function canStand(x,z){return !blocked(x,z)&&rowSamples.every(([u,v])=>!blocked(x+u,z+v));}
export function floor(x,z){
 if(x>=bx&&x<=bx+bw&&z>=bz&&z<=bz+bd)return DECK;
 if(x>=9.37&&x<=13.43&&z>=3.90&&z<5.36)return .22;
 if(x>=10.78&&x<=12.02&&z>=5.36&&z<5.66)return .22*(1-(z-5.36)/.30);
 return 0;
}
export function player([u,v]=map.spawn){
 return {u,v,x:X(u),z:Z(v),foot:floor(u,v),moving:false,dist:0,dir:0};
}
export function step(p,du,dv,slide=true){
 const n=Math.max(1,Math.ceil(Math.hypot(du,dv)/.024));du/=n;dv/=n;
 const [u0,v0]=[p.u,p.v];
 for(let i=0;i<n;i++){
  const x=p.u+du,z=p.v+dv;
  if(canStand(x,z)){p.u=x;p.v=z;continue;}
  if(slide&&canStand(x,p.v))p.u=x;
  if(slide&&canStand(p.u,z))p.v=z;
 }
 const x=p.u-u0,z=p.v-v0,d=Math.hypot(x,z);
 if(d<1e-7)return false;
 p.x=X(p.u);p.z=Z(p.v);p.foot=floor(p.u,p.v);p.dir=(Math.round(Math.atan2(x,z)*4/Math.PI)+8)%8;p.dist+=d*TILE;
 return true;
}
const GRID=.16,C=Math.ceil(width/GRID),R=Math.ceil(height/GRID),id=(x,z)=>z*C+x;
const grid=(x,z)=>[(x+.5)*GRID,(z+.5)*GRID],marks=map.buildings.map(h=>[h.name,h.approach]);
export const line=(a,b)=>{
 const x=b[0]-a[0],z=b[1]-a[1],n=Math.ceil(Math.hypot(x,z)/.008);
 if(!n)return canStand(...a);
 for(let i=0;i<=n;i++)if(!canStand(a[0]+i*x/n,a[1]+i*z/n))return false;
 return true;
};
function gridNear(a){
 const i=Math.floor(a[0]/GRID),j=Math.floor(a[1]/GRID);
 let found=null,dist=Infinity;
 for(let z=Math.max(0,j-3);z<Math.min(R,j+4);z++)for(let x=Math.max(0,i-3);x<Math.min(C,i+4);x++){
  const k=grid(x,z),d=Math.hypot(a[0]-k[0],a[1]-k[1]);
  if(d<dist&&line(a,k)){dist=d;found=id(x,z);}
 }
 return found;
}
export function route(a,b){
 if(line(a,b))return [b];
 const f=gridNear(a),t=gridNear(b);if(f===null||t===null)return [];
 const parent=new Int32Array(C*R).fill(-1),q=[f];parent[f]=f;
 for(let i=0;i<q.length&&parent[t]<0;i++){
  const v=q[i],x=v%C,z=(v/C)|0;
  for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){
   const nx=x+dx,nz=z+dz;if(nx<0||nx>=C||nz<0||nz>=R)continue;
   const u=id(nx,nz);if(parent[u]!==-1||!line(grid(x,z),grid(nx,nz)))continue;
   parent[u]=v;q.push(u);
  }
 }
 if(parent[t]<0)return [];
 const rev=[b];
 for(let k=t;;k=parent[k]){rev.push(grid(k%C,(k/C)|0));if(k===f)break;}
 const raw=rev.reverse(),out=[];let now=a;
 for(let i=0;i<raw.length;){
  let j=i;while(j+1<raw.length&&line(now,raw[j+1]))j++;
  out.push(raw[j]);now=raw[j];i=j+1;
 }
 return out;
}
export const routes=[
 ['鐘撞堂',bell.approach],['中央の木橋',[11.4,9.44]],['里長のいる辻',[10.75,7.10]],['旅人の宿',map.buildings.find(h=>h.type==='inn').approach],
 ['花見茶屋',map.buildings.find(h=>h.type==='tea').approach],['兵具屋',map.buildings.find(h=>h.name==='兵具屋').approach],
 ...[['漬け物のある民家','house-southwest-tile'],['種籾の家','house-southwest-thatch'],['木工の家','house-southeast-thatch']].map(([title,id])=>[title,map.buildings.find(h=>h.id===id).approach]),
 ['南西の畑',map.farmMarkers['farm-southwest-middle']],['南口',map.exitPoint],
];
export function place(x,z){
 const named=marks.find(([,p])=>Math.hypot(p[0]-x,p[1]-z)<.61)?.[0];if(named)return named;
 if(z>=waterY&&z<=waterY+waterDepth)return '中央の木橋';
 if(z>21.30&&Math.abs(x-11.4)<.69)return '南口';
 if(z<5.5)return '鐘撞堂の庭';
 if(x<4.5&&z>11.3&&z<19)return '南西の畑';
 return z<waterY?'北の通り':'南の通り';
}
