import {houseScale} from './field-scale.mjs?v=fieldparity1';
// Each record is an authored building, with one transform for all roof/wall parts and collision.
// X,Z use atlas units, yaw is a whole quarter-turn (never screen-space skew).
const palette={
 thatch:{roof:[152,108,60],stripe:[213,165,95],walls:[198,166,114],wood:[83,57,40],rise:.153,hip:.27,width:1.16,depth:.84,wall:.207},
 farmhouse:{roof:[107,99,74],stripe:[166,145,104],walls:[215,184,132],wood:[93,63,49],rise:.124,hip:.02,width:1.05,depth:.80,wall:.248},
 store:{roof:[77,101,113],stripe:[135,157,159],walls:[226,214,177],wood:[79,70,58],rise:.105,hip:.018,width:.83,depth:.72,wall:.270},
 ferry:{roof:[82,115,117],stripe:[148,173,151],walls:[192,159,113],wood:[79,66,52],rise:.124,hip:.04,width:1.04,depth:.70,wall:.218},
 hut:{roof:[125,105,79],stripe:[183,151,108],walls:[172,139,102],wood:[81,59,46],rise:.101,hip:.025,width:.79,depth:.61,wall:.191},
 watch:{roof:[89,101,99],stripe:[154,169,154],walls:[163,131,89],wood:[74,55,39],rise:.124,hip:.17,width:.93,depth:.78,wall:.165}
};
export const styleFor=k=>palette[k];
const groups={
 autumn:[[37.10,18.20,'thatch',.96,1],[38.58,16.11,'farmhouse',.94,0],[39.68,18.75,'thatch',1.10,0],[36.55,17.14,'store',.90,0],[40.38,16.79,'hut',.82,1],[37.55,15.99,'hut',.75,0]],
 westPort:[[28.78,30.18,'store',.99,0],[29.78,30.20,'ferry',1.06,0],[31.62,29.74,'ferry',1.0,1],[32.71,29.54,'hut',.92,0]],
 eastPort:[[71.47,24.81,'hut',.69,1],[71.52,23.45,'ferry',1.01,1],[72.05,22.87,'store',1,0],[73.02,22.19,'hut',.82,0]],
 mossPort:[[18.03,46.73,'hut',.90,1],[15.16,45.96,'ferry',.95,0],[14.21,45.75,'hut',.81,1]],
 eastShore:[[90.94,13.32,'hut',.83,1],[93.28,15.00,'ferry',.81,0],[94.19,15.65,'hut',.77,0]],
 southPort:[[44.45,48.02,'hut',.78,0],[44.12,47.14,'ferry',.82,1],[43.42,46.65,'hut',.75,0]],
 islandPort:[[70.44,48.29,'hut',.77,0],[71.42,49.15,'ferry',.86,1],[73.6,51.27,'hut',.7,0]]
};
export const compounds=Object.fromEntries(Object.entries(groups).map(([id,a])=>[id,a.map(([x,z,style,scale,yaw])=>Object.freeze({x,z,style,scale:houseScale(scale,style),yaw}))]));
export const buildings=Object.values(compounds).flat();
export function houseTransform({x,z,scale=1,yaw=0,xzScale=scale},u,v){
 return yaw%2?[x+v*xzScale,z-u*xzScale]:[x+u*xzScale,z+v*xzScale];
}
export function buildingBlocks(x,z,r=.085){
 for(const b of buildings){
  if(Math.abs(x-b.x)>1||Math.abs(z-b.z)>1)continue;
  const s=palette[b.style],dx=x-b.x,dz=z-b.z,u=b.yaw%2?-dz:dx,v=b.yaw%2?dx:dz;
  if(Math.abs(u)<s.width*b.scale*.5+r&&Math.abs(v)<s.depth*b.scale*.5+r)return true;
 }
 return false;
}

// Geometry artist units: plain x/z lengths, height in world units. All triangles are opaque.
export function drawHouse(b,geom){
 const {P,T,Q,terrain}=geom,s=palette[b.style],k=b.scale??1;
 const {roof,stripe,walls,wood}=s;
 const wx=s.width*.5,wz=s.depth*.5,rx=wx+.13,rz=wz+.20,h=s.wall,py=h-.016,ry=h+s.rise;
 const corners=[[-wx,-wz],[wx,-wz],[wx,wz],[-wx,wz]].map(([u,v])=>terrain(...houseTransform(b,u,v)));
 const centre=terrain(b.x,b.z);
 const levels=corners.slice().sort((a,c)=>a-c);
 const at=b.base??(b.battle?Math.max(centre,levels[2])-.012:Math.max(centre,...corners)-.014);
 const bottom=b.base==null?Math.min(-.048,(Math.min(...corners)-at)/k-.018):0;
 const point=(u,e,v)=>{const [a,c]=houseTransform(b,u,v);return P(a,at+e*k,c);};
 const tint=(c,f)=>c.map(v=>Math.min(255,v*f));
 const quad=(a,c,d,e,col)=>Q(point(...a),point(...c),point(...d),point(...e),col);
 const tri=(a,c,d,col)=>T(point(...a),point(...c),point(...d),col);
 const slab=(x0,x1,y0,y1,z0,z1,col)=>{
  quad([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],tint(col,1.13));
  quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
  quad([x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0],tint(col,.74));
  quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tint(col,.88));
  quad([x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1],tint(col,.83));
 };
 const store=b.style==='store',port=b.style==='ferry',thatched=b.style==='thatch',style=b.style;
 if(b.base==null&&!b.battle)slab(-wx-.018,wx+.018,bottom,.035,-wz-.024,wz+.021,store?[115,118,105]:[118,111,83]);
 if(b.battle){
  // A thin timber sill and posts follow the hillside; never fill down
  // to the lowest corner with one vertical box visible from below.
  slab(-wx-.018,wx+.018,.003,.036,-wz-.024,wz+.021,[96,75,56]);
  for(const u of [-wx*.82,wx*.82])for(const v of [-wz*.82,wz*.82]){
   const ground=terrain(...houseTransform(b,u,v)),base=Math.min(-.006,(ground-at)/k-.012),j=.042;
   slab(u-j,u+j,base,.028,v-j,v+j,[100,80,57]);
  }
 }
 slab(-wx,wx,.028,h+.014,-wz,wz,walls);
 // The doors, lintels and lattice sit on the facade instead of painted on the roof.
 slab(-wx-.012,wx+.012,.058,.078,wz,wz+.017,wood);
 slab(-wx-.012,wx+.012,h-.056,h-.035,wz,wz+.017,wood);
 for(const u of [-wx+.027,wx-.027, ...(store?[]:[-wx*.35,wx*.35])])slab(u-.024,u+.024,.035,h-.018,wz,wz+.024,wood);
 const d=port?-.11:0;
 slab(d-.12,d+.12,.021,h*.73,wz+.013,wz+.032,wood);
 slab(d-.082,d+.084,.039,h*.65,wz+.032,wz+.046,port?[44,79,79]:[58,50,42]);
 slab(d-.106,d+.106,h*.66,h*.72,wz+.040,wz+.059,tint(wood,1.18));
 slab(d-.17,d+.18,.011,.032,wz+.042,wz+.17,[170,145,102]);
 for(const e of [wx*.59,-wx*.59]){
  if(port&&e<0)continue;
  slab(e-.080,e+.080,.097,.167,wz+.019,wz+.030,wood);
  slab(e-.060,e+.060,.104,.159,wz+.029,wz+.042,store?[110,128,118]:[229,172,96]);
  slab(e-.010,e+.008,.108,.156,wz+.042,wz+.053,wood);
 }
 for(const side of [-1,1])for(const zz of [-wz*.71,wz*.68]){
   const u=side*wx;slab(Math.min(u,u+side*.03),Math.max(u,u+side*.03),.036,h-.024,zz-.026,zz+.026,wood);
 }
 if(port){
  slab(-wx-.039,wx+.039,.031,.055,wz+.012,wz+.24,[155,121,79]);
  for(const u of [-wx+.04,wx-.04])slab(u-.026,u+.026,.04,h*.71,wz+.19,wz+.237,wood);
  quad([-wx-.09,h*.76,wz-.021],[wx+.09,h*.76,wz-.021],[wx+.09,h*.63,wz+.28],[-wx-.09,h*.63,wz+.28],tint(roof,1.31));
 }
 const hip=s.hip,top=rx-hip;
 // Segmented roof planes with a lifted eave. Two slopes get deliberately different color families.
 function slope(side,t){
  const compound=t<.78?0:.022*((t-.78)/.22)**2;
  return [rz*side*t,ry-(ry-py)*t+compound,top+hip*t];
 }
 for(const side of [-1,1]){
  const steps=thatched?7:6;
  for(let j=0;j<steps;j++){
   const t=j/steps,u=(j+1)/steps,[za,ya,wa]=slope(side,t),[zb,yb,wb]=slope(side,u);
   const k0=(side===-1?1.10:1.04)+(j%2?.058:0)-(t*.12);
   quad([-wa,ya,za],[wa,ya,za],[wb,yb,zb],[-wb,yb,zb],tint(roof,k0));
   if(j>0){
    const [zc,yc,wc]=slope(side,Math.min(1,t+.027));
    quad([-wa,ya+.004,za],[wa,ya+.004,za],[wc,yc+.004,zc],[-wc,yc+.004,zc],tint(stripe,side===-1?.84:.68));
   }
  }
  const [ze,ye,we]=slope(side,1);
  slab(-we-.028,we+.028,ye-.028,ye+.015,ze-.033,ze+.033,thatched?[143,93,49]:tint(roof,1.31));
 }
 for(const side of [-1,1]){
  const x=rx*side,w=top*side,wallEdge=side*wx;
  tri([x,py+.021,-rz],[w,ry,0],[x,py+.021,rz],hip>.08?tint(roof,1.02):tint(walls,.77));
  if(!thatched&&hip<.1){
   tri([wallEdge,h-.017,-wz],[wallEdge,ry-.012,0],[wallEdge,h-.017,wz],tint(walls,.86));
   for(const t of [-.22,0,.22]){const a=wallEdge+side*.008;quad([a,h-.016,t-.014],[a,h-.016,t+.014],[a,ry-(ry-h)*Math.abs(t/wz)-.018,t+.014],[a,ry-(ry-h)*Math.abs(t/wz)-.018,t-.014],wood);}
  }
  for(const zz of [-1,1]){
   const c=zz*.029;
   quad([w,ry+.006,c],[w,ry-.016,c],[x,py-.010,zz*rz+c],[x,py+.019,zz*rz+c],tint(stripe,1.02));
  }
 }
 slab(-top-.030,top+.030,ry-.007,ry+.027,-.039,.039,thatched?[126,83,56]:tint(stripe,1.06));
}
