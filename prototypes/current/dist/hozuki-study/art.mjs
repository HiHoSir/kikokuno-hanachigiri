import {map,at,X,Z,TILE,WATER,DECK} from './model.mjs?v=remake1';
import {houseForm,southFence,restBench} from './remake-layout.mjs?v=remake1';
const TAU=2*Math.PI,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),tone=(a,k)=>a.map(x=>x*k);
const frac=n=>n-Math.floor(n),rand=(x,z=0)=>frac(Math.sin(x*127.1+z*311.7+71.5)*43758.5453);
const smooth=x=>x*x*(3-2*x);
function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(frac(x)),v=smooth(frac(z));return (rand(a,b)*(1-u)+rand(a+1,b)*u)*(1-v)+(rand(a,b+1)*(1-u)+rand(a+1,b+1)*u)*v;}
const turf=[143,153,96],pale=[170,168,111],trail=[201,183,137],rock=[111,112,100],soil=[108,86,61];
const creek=[52,124,133],rim=[96,158,136],wetrock=[65,85,72];
const wood=[112,75,45],boards=[161,115,68],woodDark=[73,51,35],ivory=[220,192,152];
const clay=[126,100,61],blackblue=[68,80,88];
const [riv,Hr]=map.river,[bx,bz,bw,bd]=map.bridge,bankEnd=riv+Hr;
const built=map.buildings.filter(h=>h.type!=='bell');
const allTrees=[...map.placements.broadleaf,...map.placements.sakura];
const segs=map.roads.flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i],p,r.width/2]));
const range=(x,a,b)=>Math.max(a-x,0,x-b);
const nearby=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v));return Math.hypot(x-a[0]-u*t,z-a[1]-v*t);};
function path(x,z){
 let gap=Infinity;
 for(const [a,b,w] of segs)gap=Math.min(gap,nearby(a,b,x,z)-w);
 return clamp((.03-gap+(noise(x*8,z*8)-.5)*.11)/.22);
}
function shade(x,z){
 let d=0;
 for(const [u,v] of allTrees){
  const a=x-u-.31,b=z-v+.16;
  if(Math.abs(a)>1.12||Math.abs(b)>.66)continue;
  d=Math.max(d,clamp(1-(a/1.16)**2-(b/.67)**2)*.39);
 }
 for(const h of built){
  const [a,b,n,s]=houseForm(h).box;
  const dx=range(x,a+.27,b+.44),dz=range(z,n+.28,s+.23);
  if(dx<.42&&dz<.55)d=Math.max(d,clamp(1-(dx/.43)**2-(dz/.55)**2)*.36);
 }
 return 1-d;
}
export function mesh(){
 const out=[];
 const T=(a,b,c,p,q=p,r=p)=>{out.push(...a,...p,...b,...q,...c,...r);};
 const Q=(a,b,c,d,k)=>{T(a,b,c,k);T(a,c,d,k);};
 const p=(x,y,z)=>at(x,z,y);
 const F=(x,y,z,a,b,k)=>Q(p(x,y,z),p(a,y,z),p(a,y,b),p(x,y,b),k);
 function box(x,y,z,a,h,b,k){
   F(x,h,z,a,b,tone(k,1.11));
   Q(p(x,y,b),p(a,y,b),p(a,h,b),p(x,h,b),tone(k,.94));
   Q(p(x,y,z),p(a,y,z),p(a,h,z),p(x,h,z),tone(k,.72));
   Q(p(x,y,z),p(x,y,b),p(x,h,b),p(x,h,z),tone(k,.89));
   Q(p(a,y,z),p(a,y,b),p(a,h,b),p(a,h,z),tone(k,.69));
 }
 function round(x,y,z,rx,rz,h,c,n=7,jitter=0){
  const c0=[],c1=[],c2=[];
  for(let i=0;i<n;i++){const a=i*TAU/n+jitter,k=.85+rand(x+i,z)*.24;
   c0.push(p(x+rx*Math.cos(a)*k,y,z+rz*Math.sin(a)*k));
   c1.push(p(x+rx*Math.cos(a)*k,y+h*.63,z+rz*Math.sin(a)*k));
   c2.push(p(x+rx*.62*Math.cos(a)*k,y+h,z+rz*.62*Math.sin(a)*k));
  }
  for(let i=0;i<n;i++){const j=(i+1)%n,k=.80+.31*(1+Math.sin(i*TAU/n+1))/2;
   Q(c0[i],c0[j],c1[j],c1[i],tone(c,k));Q(c1[i],c1[j],c2[j],c2[i],tone(c,k+.08));T(c2[i],c2[j],p(x+.04,y+h*1.02,z),tone(c,k+.16));}
 }
 function stem(a,b,w,c){
   const A=(d)=>p(a[0]+d,a[1],a[2]),B=(d)=>p(b[0]+d*.55,b[1],b[2]);
   Q(A(-w),A(w),B(w),B(-w),c);
   Q(p(a[0],a[1],a[2]-w),p(a[0],a[1],a[2]+w),p(b[0],b[1],b[2]+w*.55),p(b[0],b[1],b[2]-w*.55),tone(c,.72));
 }
 const sub=5, xMin=-3,xMax=27,zMin=-3,zMax=26;
 const ground=(x,z)=>{
  const bank=Math.min(z-riv,bankEnd-z),s=clamp(bank/.20),g=noise(x*1.65,z*1.65);
  const land=mix(turf,pale,clamp(.12+.61*noise(x*.35,z*.35)+(g-.5)*.32));
  let color=mix(land,mix(trail,[148,134,94],.24*g),path(x,z));
  const wash=noise(x*.18+9,z*.21); color=mix(color,[212,190,144],.11*wash);
  color=tone(color,shade(x,z)*(.89+.20*g));
  if(bank>0)color=mix(color,mix(rock,wetrock,.23+.26*g),s);
  if(x<0||z<0||x>24||z>22.4)color=mix(color,[76,112,85],.25+.33*g);
  return {v:p(x,-.29*s,z),color};
 };
 for(let j=zMin*sub;j<zMax*sub;j++)for(let i=xMin*sub;i<xMax*sub;i++){
  const x=i/sub,z=j/sub,a=ground(x,z),b=ground(x+1/sub,z),c=ground(x+1/sub,z+1/sub),d=ground(x,z+1/sub);
  T(a.v,b.v,c.v,a.color,b.color,c.color);T(a.v,c.v,d.v,a.color,c.color,d.color);
 }
 for(let i=0;i<123;i++)for(let j=0;j<6;j++){
   const x=-.3+i/5,z=riv+j*(Hr/6);
   const v=noise(x*.85,z*1.8),edge=.5*(1-Math.sin((j+.5)*Math.PI/6));
   F(x,WATER,z,x+.202,z+Hr/6,mix(creek,rim,clamp(edge+.27*v)));
 }
 for(let i=0;i<105;i++)for(const [z,d] of [[riv,1],[bankEnd,-1]]){
   const x=(i+.5)*24/105;
   if(x>bx-.05&&x<bx+bw+.05||rand(i,z)<.38)continue;
   const pz=z+d*(.02+rand(i+11,z)*.095);
   round(x,-.045,pz,.09+rand(i,z)*.09,.081,.072+rand(i+8,z)*.05,mix(rock,[109,124,103],rand(i,z)),6,i);
 }
 function roof(x0,x1,z0,z1,base,rise,col){
  const mid=(z0+z1)/2,Y=[base+.02,base+.01,base+.12,base+rise*.68,base+rise];
  const slope=[1,.86,.65,.33,0],sample=(side,i)=>mid+(side===1?z1-mid:mid-z0)*side*slope[i];
  for(const side of [-1,1])for(let k=0;k<4;k++){
   const z=sample(side,k),zn=sample(side,k+1);
   const strips=Math.ceil((x1-x0)/.115);
   for(let i=0;i<strips;i++){
    const a=x0+i/strips*(x1-x0),b=x0+(i+1)/strips*(x1-x0),v=rand(i,k+side*9);
    const band=tone(col,(side>0?1:.76)+.14*v+(k%2)*.045);
    Q(p(a,Y[k],z),p(b,Y[k],z),p(b,Y[k+1],zn),p(a,Y[k+1],zn),band);
    if(i%2===0){
      const t=(b-a)*.34;
      Q(p(a,Y[k]+.012,z),p(a+t,Y[k]+.015,z),p(a+t,Y[k+1]+.013,zn),p(a,Y[k+1]+.012,zn),tone(band,1.17));
    }
   }
   for(const x of [x0,x1]){
    const d=x===x0?.052:-.052;
    Q(p(x,Y[k]-.015,z),p(x+d,Y[k]-.018,z),p(x+d,Y[k+1]-.018,zn),p(x,Y[k+1]-.015,zn),tone(col,.61));
   }
  }
  box(x0-.035,base+rise-.028,mid-.064,x1+.035,base+rise+.046,mid+.064,tone(col,1.06));
  for(const z of [z0,z1])box(x0,base-.045,z-.052,x1,base+.029,z+.052,tone(col,.59));
 }
 function house(h,idx){
  const form=houseForm(h),[a,b,n,s]=form.box,[door,front]=h.door,x0=a+.10,x1=b-.10,z0=n+.07,z1=front-.055;
  const c=h.type==='thatch'?clay:h.type==='inn'?[113,81,66]:h.type==='tea'?[109,75,63]:blackblue;
  const wall=h.type==='inn'?[224,200,161]:ivory,base=.075,high=h.type==='inn'?.98:.79,arch=.65,w=(h.entrance?.[2]??.50)*.79,l=door-w/2,r=door+w/2;
  box(x0,0,z0,x1,base,z1,rock);
  box(x0,base,z0,x1,high,z0+.09,wall);
  box(x0,base,z0,x0+.096,high,z1,wall);box(x1-.096,base,z0,x1,high,z1,wall);
  box(x0,base,z1-.045,l,high,z1,wall);box(r,base,z1-.045,x1,high,z1,wall);
  box(l,arch,z1-.045,r,high,z1,wood);box(l,base,z1-.16,r,arch,z1-.11,[52,48,39]);
  box(l-.078,.009,z1-.03,r+.078,.052,z1+.20,rock);
  for(const u of [x0-.018,l-.038,r,x1-.039])box(u,.055,z1-.038,u+.065,high+.019,z1+.035,wood);
  for(const [u0,u1] of [[x0,l],[r,x1]]){
   box(u0,base,z1+.003,u1,.299,z1+.032,boards);
   for(let x=u0+.083;x<u1-.042;x+=.145)box(x,base,z1+.034,x+.020,.29,z1+.046,woodDark);
   if(u1-u0>.56){
    const u=(u0+u1)/2,w=Math.min(.47,(u1-u0)*.38);
    box(u-w,.387,z1+.009,u+w,.69,z1+.059,woodDark);
    box(u-w+.038,.424,z1+.059,u+w-.043,.652,z1+.068,[214,171,115]);
    for(let j=-1;j<=1;j++)box(u+j*w*.49-.012,.42,z1+.075,u+j*w*.49+.013,.653,z1+.091,wood);
    box(u-w+.034,.54,z1+.071,u+w-.034,.559,z1+.092,wood);
   }
  }
  if(['tea','inn'].includes(h.type)||h.name==='兵具屋'){
   const dyed=h.type==='tea'?[151,56,53]:h.type==='inn'?[61,102,100]:[89,83,78];
   if(h.type==='tea')for(let i=0;i<3;i++){const x=l+.021+i*w/3;box(x,.59-i%2*.013,z1+.053,x+w/3-.041,.743,z1+.077,dyed);}
   const markX=door+.48+(h.type==='inn'?.18:0);
   box(markX-.18,.625,z1+.065,markX+.18,.87,z1+.115,woodDark);
   box(markX-.141,.647,z1+.115,markX+.141,.847,z1+.129,tone(dyed,1.18));
   box(markX-.096,.724,z1+.129,markX+.097,.749,z1+.133,ivory);
   box(markX-.023,.686,z1+.13,markX+.021,.797,z1+.133,ivory);
  }
  const rH=h.type==='thatch'?.53:h.type==='inn'?.51:.42,mid=(z0+z1)/2;
  for(const x of [x0+.022,x1-.022]){
   T(p(x,high,z0),p(x,high,z1),p(x,high+rH*.9,mid),tone(wall,.71));
   Q(p(x,high,mid-.068),p(x,high,mid+.064),p(x,high+rH*.86,mid+.047),p(x,high+rH*.86,mid-.043),wood);
  }
  roof(x0-.14,x1+.14,z0-form.backEave,z1+form.frontEave,high+.037,rH,c);
 }
 for(const [i,h] of built.entries())house(h,i);
 // Source square geometry: bell on the raised court, pedestrian opening centred on x=11.40.
 box(9.34,0,3.87,13.46,.216,5.357,rock);
 for(let i=0;i<5;i++){const Z=5.357+i*.06;box(10.78,0,Z,12.02,.22*(1-i/5),Z+.06,rock);}
 for(let x=9.42;x<13.36;x+=.35)for(let z=3.95;z<5.32;z+=.22)F(x,.221,z,x+.31,z+.185,mix(rock,ivory,.31*rand(x,z)));
 for(const x of [9.91,12.89])for(const z of [2.1,4.04]){
  box(x-.067,.025,z-.065,x+.205,.27,z+.212,rock);
  box(x,.267,z,x+.13,1.13,z+.14,wood);
 }
 for(const z of [2.11,4.05])box(9.68,1.01,z,13.21,1.17,z+.13,woodDark);
 box(11.36,.855,3.15,11.49,1.12,3.26,woodDark);
 round(11.43,.429,3.21,.44,.39,.49,[90,109,84],10,.2);
 round(11.43,.399,3.21,.51,.44,.085,[69,88,66],10,.2);
 roof(9.44,13.37,1.84,4.34,1.18,.56,[112,76,60]);
 // Sheltered spot just past the bridge, off the main street.
 const {x:rx,z:rz,halfX:hx,halfZ:hz}=restBench;
 box(rx-hx,.168,rz-hz,rx+hx,.213,rz+hz,boards);
 for(const x of [rx-hx+.064,rx+hx-.114])box(x,.003,rz-hz+.03,x+.052,.17,rz+hz-.03,woodDark);
 for(let i=0;i<6;i++){
  const x=rx-.28+i*.127,z=rz+.30+.095*Math.sin(i*.6);
  round(x,.006,z,.085+.019*rand(i,z),.074,.027,tone(rock,1.06+.13*rand(i,2)),6,i);
 }
 // The only river crossing is the source bridge centred on the main north-south road.
 for(let i=0;i<15;i++){
   const z=bz+i*bd/15;box(bx,.002,z,bx+bw,DECK,z+bd/15-.011,mix(wood,boards,.37+rand(i*3,4)*.53));
 }
 for(const x of [bx+.048,bx+bw-.056]){
  for(const z of [bz+.034,bz+bd*.5,bz+bd-.040])box(x-.045,-.105,z-.044,x+.045,.24,z+.047,woodDark);
  box(x-.030,.128,bz,x+.031,.165,bz+bd,wood);box(x-.035,.218,bz-.035,x+.037,.255,bz+bd+.035,boards);
 }
 function tree(u,v,index,type){
  const x=u,z=v,r=rand(u,v),byRoad=path(u,v+.52)>.23,trim=byRoad?.78:1,s=(type===2?.73+r*.22:type===1?.68+r*.25:.71+r*.27)*trim;
  const height=(type===1?1.32+r*.42:type===2?.99+r*.42:1.16+r*.39)*(byRoad?.86:1);
  const g=type===2?[[118,81,96],[220,153,172],[255,216,222]]:type===1?[[42,78,67],[88,122,83],[141,156,97]]:[[56,93,64],[110,147,79],[174,178,102]];
  const end=[x+.055,height*.86,z-.08];stem([x-.06,.015,z+.06],end,.095,type===2?[90,64,67]:wood);
  for(let k=0;k<5;k++){
   const a=k*TAU/5+r,spread=s*(type===1?.41:type===2?.64:.55);
   const ex=x+Math.cos(a)*spread,ez=z+Math.sin(a)*spread*.83,ey=height*(.65+.12*rand(k,index));
   stem([x,.43,z],[ex,ey,ez],.035,wood);
   for(let j=0;j<5;j++){
    const t=j*TAU/5+r*3,n=rand(k+j*9,index),radius=s*(.18+n*.12);
    const u=ex+Math.cos(t)*s*.21,v=ez+Math.sin(t)*s*.189;
    round(u,ey-.078+j*.018,v,radius,radius*.80,s*(.15+n*.17),mix(g[0],g[1],.32+n*.58),6,t);
    round(u+.025,ey+.086+j*.025,v-.035,radius*.63,radius*.53,s*(.09+n*.12),mix(g[1],g[2],.28+n*.66),5,t);
   }
  }
  round(x,height*.86,z-.09,s*.39,s*.35,s*(type===2?.24:.36),g[1],7,r);
  round(x-.075,height*1.02,z-.112,s*.28,s*.25,s*(type===2?.14:.22),mix(g[1],g[2],.58),6,r);
  if(type===2)for(let i=0;i<12;i++){
   const a=i*2.4,rr=.36+rand(u+i,v)*.48;
   F(x+Math.cos(a)*rr,.006,z+Math.sin(a)*rr,x+Math.cos(a)*rr+.034,z+Math.sin(a)*rr+.022,mix(g[1],g[2],rand(i,index)));
  }
 }
 function tuft(x,z,size,c,n=5){
  for(let i=0;i<n;i++){const a=i*2.4+rand(x,z),d=rand(x+i,z)*size,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
   T(p(px-.03,.004,pz),p(px+.033,.004,pz),p(px+Math.cos(a)*size*.27,size*(.32+.45*rand(i,x)),pz+Math.sin(a)*size*.35),tone(c,.69+rand(i,z)*.57));
  }
 }
 map.placements.broadleaf.forEach(([x,z],i)=>tree(x,z,i,0));
 map.placements.sakura.forEach(([x,z],i)=>tree(x,z,i,2));
 for(const [x,z] of map.placements.shrub)for(let i=0;i<4;i++)
   round(x+Math.cos(i*1.6)*.19,.01,z+Math.sin(i*1.6)*.13,.27,.21,.23+.105*rand(i,x),mix([52,100,63],[122,150,77],rand(i,z)),5,i);
 for(const [a,n,b,s] of map.beds){
  for(let z=n;z<s-.05;z+=.16){
   box(a,.005,z,b,.047,z+.103,soil);
   for(let x=a+.1;x<b-.06;x+=.15){
    tuft(x,z+.032,.134,[92,143,71],5);
    round(x+.035,.088,z+.037,.040,.036,.058,[211,89+rand(x,z)*37,48],5,x+z);
   }
  }
 }
 for(const [x,z] of map.placements.physalis){
  tuft(x,z,.215,[97,146,67],7);
  for(let i=0;i<3;i++){
   const a=i*2.4+rand(x,z),u=x+Math.cos(a)*.12,v=z+Math.sin(a)*.105;
   stem([x,0,z],[u,.14+i*.027,v],.012,[83,125,54]);
   round(u,.146+i*.025,v,.061,.052,.059,mix([181,66,42],[231,135,56],rand(x+i,z)),6,a);
  }
 }
 for(const [x,z] of map.placements.fence){
  box(x-.03,.002,z-.034,x+.032,.19,z+.038,wood);
  box(x-.166,.087,z-.023,x+.166,.129,z+.022,boards);
  box(x-.166,.149,z-.027,x+.166,.168,z+.026,wood);
 }
 const borders=[[.15,.15,23.85,.15],[.15,.15,.15,riv],[23.85,.15,23.85,riv],[.15,bankEnd,.15,southFence.y],[23.85,bankEnd,23.85,southFence.y],[.15,southFence.y,10.82,southFence.y],[11.98,southFence.y,23.85,southFence.y]];
 for(const [x,z,u,v] of borders){
  const low=z===southFence.y&&v===southFence.y;
  const n=Math.ceil(Math.hypot(u-x,v-z)/.57);
  for(let i=0;i<=n;i++){
   const a=i/n,c=x+(u-x)*a,d=z+(v-z)*a;
   box(c-.047,.002,d-.048,c+.045,low?southFence.post:.33,d+.046,woodDark);
  }
  for(const h of low?southFence.rails:[.118,.237]){
   box(Math.min(x,u)-.035,h,Math.min(z,v)-.036,Math.max(x,u)+.035,h+.038,Math.max(z,v)+.036,boards);
  }
 }
 for(let i=0;i<750;i++){
  const x=rand(i,38)*24,z=rand(i,93)*22.4;
  if(z>riv-.04&&z<bankEnd+.11||path(x,z)>.17||map.buildings.some(h=>x>h.box[0]&&x<h.box[1]&&z>h.box[2]&&z<h.box[3]))continue;
  if(rand(x,z)>.38)tuft(x,z,.075+rand(i,3)*.14,mix([113,135,77],[164,166,100],rand(i,73)),3);
  else F(x,.006,z,x+.026,z+.018,[190,173,115]);
 }
 return new Float32Array(out);
}
