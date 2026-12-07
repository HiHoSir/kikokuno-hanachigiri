import {map,waters,roads,gravels,at,X,Z,TILE,WATER,DECK} from './model.mjs';
const TAU=6.283185307,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k),tone=(a,k)=>a.map(x=>x*k);
const frac=n=>n-Math.floor(n),rand=(x,z=0)=>frac(Math.sin(x*127.1+z*311.7+71.5)*43758.5453);
const smooth=x=>x*x*(3-2*x);
function noise(x,z){const a=Math.floor(x),b=Math.floor(z),u=smooth(frac(x)),v=smooth(frac(z));return (rand(a,b)*(1-u)+rand(a+1,b)*u)*(1-v)+(rand(a,b+1)*(1-u)+rand(a+1,b+1)*u)*v;}
const K=(x,z)=>x+':'+z;
const wet=(x,z)=>waters.has(K(x,z));
function body(n,x,z){return n.has(K(Math.floor(x),Math.floor(z)));}
const turf=[141,146,85],pale=[165,164,109],trail=[189,161,117],rock=[121,116,101],soil=[104,83,58];
const creek=[49,111,114],rim=[90,140,126],wetrock=[53,79,69];
const wood=[111,75,45],boards=[155,112,65],woodDark=[73,51,35],ivory=[216,190,147];
const clay=[108,86,69],blackblue=[64,77,76];
const shadowSites=[...map.placements.tree_broadleaf,...map.placements.tree_conifer,...map.placements.tree_sakura_pale];
const shadeBuckets=new Map(shadowSites.map(([x,z])=>[K(x,z),[x+.5,z+.5]]));
function contact(x,z){
 let d=0;
 for(let v=Math.floor(z)-1;v<=Math.floor(z)+1;v++)for(let u=Math.floor(x)-1;u<=Math.floor(x)+1;u++){
  const c=shadeBuckets.get(K(u,v));if(!c)continue;
  const f=1-((x-c[0]-.25)/.8)**2-((z-c[1]+.02)/.62)**2;
  d=Math.max(d,clamp(f)*.42);
 }
 for(const b of map.buildings){
  const [a,c,n,s]=b.box;const dx=Math.max(0,a+.25-x,x-c-.34),dz=Math.max(0,n+.28-z,z-s-.04);
  d=Math.max(d,clamp(1-(dx/.52)**2-(dz/.36)**2)*.36);
 }
 return 1-d;
}
function bank(x,z){
 const u=Math.floor(x),v=Math.floor(z);
 if(!wet(u,v))return 0;
 const l=x-u,t=z-v;
 return Math.min(wet(u-1,v)?1:l,wet(u+1,v)?1:1-l,wet(u,v-1)?1:t,wet(u,v+1)?1:1-t);
}
function path(feat,x,z){
 const u=Math.floor(x),v=Math.floor(z);
 if(!feat.has(K(u,v)))return 0;
 const m=Math.min(feat.has(K(u-1,v))?1:x-u,feat.has(K(u+1,v))?1:u+1-x,feat.has(K(u,v-1))?1:z-v,feat.has(K(u,v+1))?1:v+1-z);
 return clamp((m-.018+(noise(x*6,z*6)-.5)*.092)/.18);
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
 // The river shapes are driven by the original editor cells. A narrow graded bank
 // meets the water continuously; there is no water under the centre road.
 const sub=5, xMin=-3,xMax=24,zMin=-4,zMax=21;
 const ground=(x,z)=>{
  const distance=bank(x,z),stone=clamp((distance-.015)/.18),g=noise(x*1.7,z*1.7);
  const land=mix(turf,pale,clamp(.14+.66*noise(x*.35,z*.35)+(g-.5)*.35));
  const road=path(roads,x,z),pad=path(gravels,x,z);
  let color=mix(mix(land,mix(trail,pale,.36*g),road*.98),mix(rock,ivory,.27+.19*g),pad);
  color=tone(color,contact(x,z)*(.91+.17*g));
  if(distance>0)color=mix(color,mix(rock,wetrock,.29+.25*g),stone*.91);
  const outside=x<0||x>21||z<0||z>18;
  if(outside)color=mix(color,[76,114,92],.22+.36*g);
  return {v:p(x,-.265*stone,z),color};
 };
 for(let j=zMin*sub;j<zMax*sub;j++)for(let i=xMin*sub;i<xMax*sub;i++){
  const x=i/sub,z=j/sub,a=ground(x,z),b=ground(x+1/sub,z),c=ground(x+1/sub,z+1/sub),d=ground(x,z+1/sub);
  T(a.v,b.v,c.v,a.color,b.color,c.color);T(a.v,c.v,d.v,a.color,c.color,d.color);
 }
 for(const [x,z] of map.water){
   for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const u=x+i/5,v=z+j/5,a=bank(u+.10,v+.10),n=noise(u*1.4,v*1.42);
    F(u,WATER,v,u+.20,v+.20,mix(rim,creek,clamp(a*2.8+n*.30)));
   }
 }
 // A bank of small stones, never a painted-on screen-space outline.
 for(const [x,z] of map.water)for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
  if(wet(x+dx,z+dz))continue;
  for(let i=0;i<4;i++){
   const f=(i+.35+rand(x+i,z)*.37)/4,off=.11+rand(z+i,x)*.065;
   const u=dx?x+.5+dx*(.5-off):x+f,v=dz?z+.5+dz*(.5-off):z+f;
   if(z===13&&x===7&&Math.abs(v-13.5)<.42)continue;
   if(rand(u,v)<.25)continue;
   round(u,-.055,v,.105+rand(u,v)*.08,.067,.07+rand(v,u)*.08,mix(rock,[99,117,100],rand(u,v)),5,i);
  }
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
  const [a,b,n,s]=h.box,[u,v]=h.door;
  const x0=a+.25,x1=b-.25,z0=n+.29,z1=v+.42,door=u+.5;
  const broad=b-a>3,k=broad?1:0,base=.095,height=1.10+k*.21,wall=mix(ivory,[168,165,137],idx%3*.2);
  const col=[clay,[104,75,64],blackblue,[120,83,76],[101,89,68],[70,82,76]][idx];
  box(x0-.08,.005,z0-.02,x1+.08,base,z1+.02,rock);
  box(x0,base,z0,x1,height,z0+.10,wall);
  box(x0,base,z0,x0+.105,height,z1,wall);box(x1-.105,base,z0,x1,height,z1,wall);
  const wide=broad?.58:.43,doorX0=door-wide*.5,doorX1=door+wide*.5;
  box(x0,base,z1-.083,doorX0,height,z1,wall);box(doorX1,base,z1-.083,x1,height,z1,wall);
  box(doorX0,.94,z1-.083,doorX1,height,z1,wood);
  box(doorX0,base,z1-.19,doorX1,.94,z1-.17,[51,52,45]);
  box(doorX0,.018,z1-.055,doorX1,.087,z1+.33,rock);
  for(const x of [x0,x1-.065,doorX0-.043,doorX1-.018])box(x,.034,z1-.026,x+.073,height+.036,z1+.04,wood);
  for(const [start,end] of [[x0,doorX0],[doorX1,x1]]){
   box(start,base,z1+.003,end,.36,z1+.038,boards);
   for(let x=start+.072;x<end-.06;x+=.108)box(x,base,z1+.033,x+.016,.36,z1+.051,woodDark);
   if(end-start>.59){
    const u=(start+end)/2;box(u-.27,.49,z1+.012,u+.27,.91,z1+.055,woodDark);
    box(u-.225,.53,z1+.056,u+.225,.87,z1+.068,[206,167,111]);
    for(const dx of [-.11,0,.11])box(u+dx-.009,.53,z1+.068,u+dx+.009,.87,z1+.085,woodDark);
    box(u-.225,.682,z1+.067,u+.225,.696,z1+.084,woodDark);
   }
  }
  box(x0-.04,height-.09,z1-.055,x1+.04,height-.035,z1+.065,woodDark);
  if([0,1,3].includes(idx)){
   const c=idx===3?[143,50,54]:idx===0?[67,95,94]:[83,74,62];
   for(let i=0;i<3;i++){const dx=(i-1)*wide*.32;box(door+dx-wide*.149,.71+.026*(i%2),z1+.102,door+dx+wide*.149,.987,z1+.121,c);}
  }
  // Infill the gables behind the ends of the roof.
  const ridge=(z0+z1)/2, hRoof=broad?.61:.49;
  for(const side of [x0+.045,x1-.045]){
   const c=tone(wall,side===x0+.045?.80:.66);
   T(p(side,height,z0),p(side,height,z1),p(side,height+hRoof*.92,ridge),c);
   const beam=side===x0+.045?side-.016:side+.016;
   Q(p(beam,height+.004,ridge-.06),p(beam,height+.004,ridge+.064),p(beam,height+hRoof*.86,ridge+.05),p(beam,height+hRoof*.86,ridge-.05),wood);
  }
  if(broad){
   const mark=idx===1?[128,83,63]:[153,136,83];
   box(door-.12,1.043,z1+.062,door+.12,1.29,z1+.126,woodDark);
   box(door-.09,1.071,z1+.126,door+.09,1.264,z1+.143,mark);
   box(door-.068,1.13,z1+.143,door+.068,1.161,z1+.148,ivory);
   box(door-.022,1.095,z1+.143,door+.021,1.234,z1+.148,ivory);
  }
  if(idx===3){
   const v=z1+.097,l=x1-.54;
   box(l-.31,.17,v-.046,l+.26,.213,v+.111,boards);
   for(const x of [l-.25,l+.17])box(x,0,v-.025,x+.04,.17,v+.082,wood);
  }
  roof(x0-.21,x1+.21,z0-.24,z1+.27,height+.03,broad?.61:.49,col);
 }
 // Raised stone court, open timber bell pavilion and the stairs in the same world axes.
 const bell=map.buildings.at(-1);
 box(8.17,0,.96,12.83,.319,3.071,rock);
 for(let x=8.2;x<12.82;x+=.47)box(x,.003,3.068,Math.min(x+.446,12.83),.157,3.082,tone(rock,.94+rand(x,3)*.14));
 for(let x=8.22;x<12.7;x+=.31)box(x,.159,3.068,x+.292,.31,3.082,tone(rock,.90+rand(x,4)*.17));
 for(let j=0;j<5;j++){
  const z=3.07+j*.126;box(10.12,0,z,10.88,.32*(1-j/5),z+.126,rock);
 }
 for(let x=8.38;x<12.72;x+=.27)for(let z=1.04;z<3.02;z+=.26){
  if(x>9.4&&x<11.62&&z<2.60)continue;
  const c=mix(rock,ivory,rand(x,z)*.38);F(x,.321,z,x+.231,Math.min(3.06,z+.22),c);
 }
 for(const x of [9.20,11.68])for(const z of [1.24,2.42]){
  box(x-.056,.32,z-.06,x+.133,.47,z+.133,rock);box(x,.462,z,x+.087,1.57,z+.087,wood);
 }
 for(const z of [1.24,2.42])box(9.15,1.42,z,11.85,1.58,z+.102,woodDark);
 box(10.47,1.20,1.87,10.53,1.47,1.94,woodDark);
 round(10.5,.68,1.95,.34,.31,.59,[94,105,79],10,.2);
 round(10.5,.63,1.95,.395,.366,.078,[77,84,62],10,.2);
 for(let y=.76;y<1.26;y+=.114)round(10.5,y,1.95,.355,.322,.017,[110,115,80],9,.2);
 roof(9.0,12.0,1.01,2.79,1.57,.52,[118,85,66]);
 map.buildings.slice(0,-1).forEach(house);
 // Original wooden crossing into the ringed field.
 for(let i=0;i<12;i++){
  const x=6.91+i*.104;box(x,-.01,13.145,x+.102,DECK,13.855,mix(wood,boards,.42+rand(i,13)*.44));
 }
 for(const z of [13.15,13.84]){
  box(6.91,.018,z-.018,8.156,.095,z+.025,wood);
  for(const x of [6.96,7.53,8.11])box(x-.036,-.08,z-.044,x+.036,.239,z+.044,woodDark);
  box(6.92,.181,z-.019,8.16,.226,z+.018,boards);
 }
 // Each tree has its own crown, branches, shadow and original base coordinate.
 function tree(u,v,index,type){
  const x=u+.5,z=v+.5,r=rand(u,v),s=type===2?.73+r*.22:type===1?.68+r*.25:.71+r*.27;
  const height=type===1?1.32+r*.42:type===2?.99+r*.46:1.24+r*.40;
  const g=type===2?[[126,79,94],[222,148,166],[255,207,211]]:type===1?[[42,78,67],[88,122,83],[141,156,97]]:[[56,93,64],[110,147,79],[174,178,102]];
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
 for(const [t,kind] of ['tree_broadleaf','tree_conifer','tree_sakura_pale'].entries())map.placements[kind].forEach(([x,z],i)=>tree(x,z,i,t));
 function tuft(x,z,size,c,n=5){
  for(let i=0;i<n;i++){const a=i*2.4+rand(x,z),d=rand(x+i,z)*size,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
   T(p(px-.03,.004,pz),p(px+.033,.004,pz),p(px+Math.cos(a)*size*.27,size*(.32+.45*rand(i,x)),pz+Math.sin(a)*size*.35),tone(c,.69+rand(i,z)*.57));
  }
 }
 function crop(x,z){
  for(let j=0;j<3;j++){
   const v=z+.18+j*.272;
   box(x+.10,.012,v-.05,x+.91,.066,v+.072,soil);
   for(let i=0;i<5;i++){const u=x+.16+i*.167;
    tuft(u,v,.137,[87,132,59],6);round(u+.028,.124,v-.02,.047,.039,.075,[191,84,48],5,i);
   }
  }
 }
 for(const [x,z] of map.placements.garden_crop)crop(x,z);
 for(const kind of ['flowers_orange','flowers_white','grass_tuft','shrub'])for(const [x,z] of map.placements[kind]){
  const u=x+.5,v=z+.5;
  if(kind==='shrub'){for(let i=0;i<4;i++)round(u+Math.cos(i*TAU/4)*.19,.01,v+Math.sin(i*TAU/4)*.13,.27,.21,.21+.12*rand(i,u),mix([59,109,67],[128,155,81],rand(i,v)),5,i);continue;}
  for(let i=0;i<5;i++){
   const a=i*2.39,f=rand(i,x+z)*.28,k=u+Math.cos(a)*f,j=v+Math.sin(a)*f;
   tuft(k,j,.19,[101,142,65],4);
   if(kind!=='grass_tuft')round(k,.11+rand(i,v)*.059,j,.066,.059,.055,kind==='flowers_orange'?[223,110+rand(i,x)*39,58]:[231,221,174],5,i);
  }
 }
 const fs=new Set(map.placements.auto_fence.map(p=>K(...p)));
 for(const [x,z] of map.placements.auto_fence){
  const u=x+.5,v=z+.5,y=(x>7&&x<13&&z<4)?.32:0;
  box(u-.057,y,v-.055,u+.057,y+.43,v+.055,wood);
  for(const [dx,dz] of [[1,0],[0,1]])if(fs.has(K(x+dx,z+dz)))for(const dy of [.15,.30]){
   box(u-.027,y+dy,v-.027,u+dx+.027,y+dy+.042,v+dz+.027,boards);
  }
 }
 for(const key of ['crate','well','basket','pot','rice_bale','barrel','rocks','decor_pebbles'])for(const [x,z] of map.placements[key]){
  const u=x+.5,v=z+.5,r=rand(x,z);
  if(key==='crate'){
   box(u-.265,.012,v-.22,u+.265,.32,v+.22,boards);
   for(let i=0;i<3;i++)box(u-.24+i*.16,.024,v+.221,u-.216+i*.16,.30,v+.234,woodDark);
   box(u-.275,.265,v+.19,u+.275,.305,v+.237,wood);
  }else if(key==='well'){
   for(let j=0;j<10;j++){const a=j*TAU/10;
    round(u+Math.cos(a)*.23,.01,v+Math.sin(a)*.22,.124,.106,.32,mix(rock,wetrock,rand(j,x)*.48),5,a);
   }
   F(u-.17,.075,v-.17,u+.17,v+.17,[45,76,69]);box(u-.27,.29,v+.038,u+.27,.318,v+.094,boards);
  }else{
   const c=key==='pot'?[140,89,62]:key==='rice_bale'?[167,138,73]:key==='rocks'||key==='decor_pebbles'?rock:boards;
   for(let j=0;j<(key==='rocks'?3:1);j++)round(u+j*.127-.04,.018,v-j*.10,.255-j*.045,.197-j*.025,key==='barrel'?.46:key==='pot'?.40:.16+r*.12,c,7,j+.7);
  }
 }
 // Scattered grass tufts and leaf-litter fragments only on land, clear of the paths.
 for(let i=0;i<610;i++){
  const x=rand(i,38)*22-.5,z=rand(i,93)*18.5-.25;
  if(body(waters,x,z)||body(roads,x,z)||body(gravels,x,z))continue;
  if(map.buildings.some(h=>x>h.box[0]&&x<h.box[1]&&z>h.box[2]&&z<h.box[3]))continue;
  if(rand(x,z)>.38)tuft(x,z,.07+rand(i,3)*.15,mix([118,137,72],[167,164,99],rand(i,73)),3);
  else F(x,.008,z,x+.035,z+.024,[193,177,116]);
 }
 return new Float32Array(out);
}
