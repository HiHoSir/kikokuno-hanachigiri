import {SAWANE_PARTITION,SAWANE_TREADS,SAWANE_RAISED,sawaneDomaDatum,sawaneSupportLevel} from './sawane-house-layout.mjs?v=sawaneQuality1';
import {terrain,house,shrine,base,sluiceDeckTop} from './world.mjs?v=sawaneQuality1';
import {onSluiceDeck} from './sluice.mjs';
export function foundation(b,id){
 const isHouse=id==='house',front=b.z+b.d*.5, ex=b.w*.5+(isHouse?.14:.19),ez=b.d*.5+(isHouse?.17:.21);
 const outline=[[-ex,-ez],[ex,-ez],[ex,ez],[-ex,ez]],raw=[];
 for(let a=0;a<4;a++){
  const v=outline[a],w=outline[(a+1)%4],n=Math.ceil(Math.hypot(w[0]-v[0],w[1]-v[1])/(isHouse?.38:.26));
  for(let k=0;k<n;k++){const t=k/n;raw.push({x:b.x+v[0]+(w[0]-v[0])*t,z:b.z+v[1]+(w[1]-v[1])*t});}
 }
 const shrineTop=base(b.x,b.z)+.105;
 const doma=isHouse?sawaneDomaDatum(terrain):shrineTop;
 // The veranda and living floor are the same 35cm level in both scenes.
 const top=isHouse?doma+SAWANE_RAISED*.01-.105:shrineTop;
 const ring=raw.map(p=>{const high=isHouse&&p.x<SAWANE_PARTITION?doma:top;return {...p,low:Math.min(terrain(p.x,p.z).y,high-.065)-.19,high};});
 const porch=top+.105,treads=isHouse?SAWANE_TREADS.map(({near,far,heightCM,rise})=>({near,far,y:doma+heightCM*.01,rise})):[];
 return {id,b,front,ex,ez,ring,top,porch,treads,doma};
}
export const foundations={house:foundation(house,'house'),shrine:foundation(shrine,'shrine')};
export function seatedTerrain(x,z){
 const t=terrain(x,z);let y=t.y;
 for(const f of Object.values(foundations)){
  const u=Math.max(Math.abs(x-f.b.x)-f.ex,Math.abs(z-f.b.z)-f.ez);
  if(u>=.53)continue;
  const k=1-Math.max(0,u)/.53,lowest=Math.min(y,(f.id==='house'&&x<SAWANE_PARTITION?f.doma:f.top)-.065);
  y+=(lowest-y)*k*k*(3-2*k);
 }
 return y===t.y?t:{...t,y};
}
export const terrainGrid=soft=>soft?.57:.21;
export function meshGroundHeight(x,z,cell){
 const X=Math.floor((x+27)/cell),Z=Math.floor((z+24)/cell),xx=X*cell-27,zz=Z*cell-24;
 const u=(x-xx)/cell,v=(z-zz)/cell,a=seatedTerrain(xx,zz).y,c=seatedTerrain(xx+cell,zz+cell).y;
 return u>=v?a*(1-u)+seatedTerrain(xx+cell,zz).y*(u-v)+c*v:a*(1-v)+seatedTerrain(xx,zz+cell).y*(v-u)+c*u;
}
export function surfaceHeight(x,z,cell){
 const t=cell?meshGroundHeight(x,z,cell):seatedTerrain(x,z).y,f=foundations.house;
 if(onSluiceDeck(x,z))return Math.max(t,sluiceDeckTop);
 const level=sawaneSupportLevel(x,z);
 return level===null?t:Math.max(t,level===SAWANE_RAISED?f.porch-.001:f.doma+level*.01);
}
