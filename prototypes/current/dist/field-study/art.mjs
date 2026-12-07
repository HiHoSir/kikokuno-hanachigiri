import {WATER,BANK,river,rows,waterLevel,shelf,bridge,rail,marks,houses,trees,obstacles,nearestRoad,mix,smooth,clamp} from './layout.mjs';
import {unprojectSample} from '../corner/render.mjs?v=field1';
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),tone=(a,k)=>a.map(x=>x*k);
const slate=[107,122,126],lichen=[112,140,57],earth=[171,142,76],sand=[214,177,108],wood=[96,75,49],light=[210,181,108],pine=[[20,63,49],[73,123,56]],pink=[[175,83,123],[239,162,170]],deciduous=[[45,102,53],[140,172,58]];
const WATER_MAT=[13,52,93];
export function build(){
 const buf=[];let seed=72359;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const T=(a,b,c,col)=>{for(const p of [a,b,c])buf.push(...p,...col);};
 const Q=(a,b,c,d,col)=>{T(a,b,c,col);T(a,c,d,col);};
 function box(x0,x1,y0,y1,z0,z1,c){
  Q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],tone(c,1.12));
  Q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c);
  Q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],tone(c,.78));
  Q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tone(c,.80));
  Q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],tone(c,.74));
 }
 function rock(x,y,z,s,h,c,n=7,stretch=1){
  const a=rnd()*6.283,v=[[],[],[]],tw=(rnd()-.5)*s*.44;
  for(let i=0;i<n;i++){
   const b=a+i*6.2831853/n,d=s*(.76+rnd()*.32),u=Math.cos(b)*d,w=Math.sin(b)*d*stretch;
   v[0].push([x+u*.92,y,z+w*.91]);v[1].push([x+u,y+h*(.48+rnd()*.24),z+w]);
   v[2].push([x+u*.78+tw,y+h*(.80+rnd()*.20),z+w*.69]);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,k=tone(c,.84+rnd()*.31);
   Q(v[0][i],v[0][j],v[1][j],v[1][i],tone(k,.77));Q(v[1][i],v[1][j],v[2][j],v[2][i],k);
   T(v[2][i],v[2][j],[x+tw,y+h,z],tone(k,1.11));
  }
 }
 function bark(a,b,r,rr,c,n=7){
  for(let i=0;i<n;i++){
   const t=i*6.2831853/n,u=(i+1)*6.2831853/n,p=(v,t,r)=>[v[0]+Math.cos(t)*r,v[1],v[2]+Math.sin(t)*r];
   Q(p(a,t,r),p(a,u,r),p(b,u,rr),p(b,t,rr),tone(c,.76+rnd()*.34));
  }
 }
 function tree({x,z,h,r,lean},y,palette=pine){
  const a=[x,y,z],b=[x+(lean?.24:.06)*h,y+.50*h,z-.06*h],c=[x+(lean?.37:.015)*h,y+.87*h,z-.14*h];
  bark(a,b,r,r*.61,wood);bark(b,c,r*.61,r*.18,wood);
  for(let i=0;i<11;i++){
   const t=i*2.40,p=.29+.67*(i/13),v=(1.05-p)*h*(lean?.69:.56),xx=x+Math.cos(t)*v+(lean?.32*p:.04)*h,zz=z+Math.sin(t)*v-.07*h,yy=y+h*p;
   bark(i<6?b:c,[xx,yy,zz],r*.27,r*.065,wood,6);
   for(let j=0;j<5;j++){
    const u=xx+(rnd()-.5)*h*.30,w=zz+(rnd()-.5)*h*.21,v=yy+(rnd()-.45)*h*.094;
    rock(u,v,w,h*(.062+rnd()*(lean?.105:.094)),h*(.030+rnd()*.042),blend(...palette,.26+rnd()*.70),6,.98);
   }
  }
 }
 function tuft(x,y,z,s,col,seedhead=false){
  for(let i=0;i<6;i++){
   const t=rnd()*6.283,dx=Math.cos(t)*s,dz=Math.sin(t)*s,k=.57+rnd()*.78;
   const a=[x-dz*.108,y,z+dx*.108],b=[x+dz*.108,y,z-dx*.108],v=[x+dx*.59,y+s*k*.73,z+dz*.59],w=[x+dx*.77,y+s*k,z+dz*.83];
   T(a,b,v,tone(col,.83+rnd()*.31));T(v,[v[0]+dz*.14,v[1]-.029,v[2]-dx*.14],w,col);
   if(seedhead){
    T(w,[w[0]+dx*.35-dz*.10,w[1]+s*.11,w[2]+dz*.35+dx*.10],[w[0]+dx*.24,w[1]+s*.045,w[2]+dz*.25],tone([223,185,113],.93+rnd()*.24));
   }
  }
 }
 const P=(x0,x1,z0,z1,y,col)=>Q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col);
 // River banks and walking ground come from the same river and shelf functions.
 const zcuts=rows.map(r=>r[0]);for(let z=-12;z<=15;z+=.22)zcuts.push(z);zcuts.sort((a,b)=>a-b);
 const edge=(z,side)=>side<0?river(z).l:river(z).r;
 for(let k=1;k<zcuts.length;k++){
  const a=zcuts[k-1],b=zcuts[k],z=(a+b)*.5;
  if(b-a<.00001)continue;
  const L=river(a),R=river(b);
  const wa=waterLevel(a),wb=waterLevel(b);
  Q([L.l-.25,wa,a],[L.r+.25,wa,a],[R.r+.25,wb,b],[R.l-.25,wb,b],WATER_MAT);
  for(const side of [-1,1]){
   const la=edge(a,side),lb=edge(b,side),pt=(d,z)=>{const x=edge(z,side)+side*d;return [x,shelf(x,z),z];};
   for(let j=0;j<80;j++){
    const d=j*.205,q=d+.205,x=(la+lb)*.5+side*(d+.103),t=nearestRoad(x,z);
    const f=1-smooth((t-.188+.061*Math.sin(x*10.6+z*9.7))/.34);
    const shore=side>0?smooth((x-4.73)/.80)*(1-smooth((d-.72)/.83))*smooth((z-.46)/.63):0;
    const c0=blend(lichen,[157,168,68],.19+rnd()*.19+.16*smooth((-z-2.7)/4)+.17*(.5+.5*Math.sin(x*.81+z*.75)));
    const col=tone(blend(blend(c0,sand,shore*.76),sand,f*.97),.94+rnd()*.104);
    Q(pt(d,a),pt(q,a),pt(q,b),pt(d,b),col);
    if(j>0&&j<52&&rnd()<.56&&(b-a)>.058){
     const px=x+(rnd()-.5)*.17,pz=a+rnd()*(b-a),py=shelf(px,pz)+.007,u=.016+rnd()*.059;
     Q([px-u,py,pz],[px+.01,py,pz-u*.58],[px+u,py,pz+.006],[px-.03,py,pz+u*.45],tone(col,.70+rnd()*.48));
    }
    if(j<46&&j>1&&f<.34&&shore<.22&&rnd()<.18&&(b-a)>.067){
     const py=shelf(x,z)+.01,u=.035+rnd()*.086,c=blend([154,167,70],[246,214,111],rnd()*.64);
     for(let i=0;i<4;i++){
      const t=rnd()*6.283,v=u*(.31+rnd()*.69),dx=Math.cos(t)*v,dz=Math.sin(t)*v;
      T([x-dz*.32,py,z+dx*.32],[x+dz*.32,py,z-dx*.32],[x+dx,py+.034+rnd()*.08,z+dz],c);
      if(rnd()<.37)T([x+dx-.015,py+.08,z+dz],[x+dx+.015,py+.081,z+dz],[x+dx+.004,py+.107,z+dz+.023],[229,220,168]);
     }
    }
   }
   const ya=shelf(la,a),yb=shelf(lb,b);
   Q([la,ya,a],[lb,yb,b],[lb-side*.24,wb-.09,b],[la-side*.24,wa-.09,a],tone(slate,.71));
  }
 }
 for(const side of [-1,1])for(let z=-10.2;z<9.0;z+=.22+rnd()*.18){
  const x=edge(z,side),h=shelf(x,z),water=waterLevel(z),ref=Math.abs(z-.30)<.47&&Math.abs(x-3.04)<1.37;
  for(let j=0;j<Math.ceil((h-water)/.43);j++){
   const u=(h-water)*j/Math.ceil((h-water)/.43);
   const r=.13+rnd()*.14+(z< -2?.07:0),p=x-side*(.03+.19*u/Math.max(.46,h-WATER));
   rock(p,h-u-.27,z+.04*Math.sin(j*2+z),r,.28+rnd()*.22,blend(slate,lichen,rnd()*(j===0?.49:.18)),6);
  }
  if(!ref&&rnd()<.68){
   const px=x-side*(.10+rnd()*.30),r=.12+rnd()*.25;
   rock(px,water-.14,z,r,.13+rnd()*.16,blend(slate,lichen,rnd()*.38),6);
  }
  if(!ref&&rnd()<.51&&nearestRoad(x+side*.23,z)>.66)tuft(x+side*.15,h-.03,z,.09+rnd()*.115,lichen);
 }
 const {x0,x1,z0,z1,y}=bridge;
 for(const x of [x0,x1])box(x-.146,x+.15,WATER-.115,y-.062,z0-.085,z1+.086,slate);
 box(x0,x1,y-.124,y-.035,z0,z1,tone(wood,.82));
 for(let x=x0;x<x1-.001;x+=.094){
  box(x,Math.min(x1,x+.087),y-.045,y,z0-.012,z1+.012,tone([156,105,61],.84+rnd()*.39));
 }
 for(const z of rail.map(a=>(a.z0+a.z1)*.5)){
  for(const x of [x0+.053,x0+.80,x1-.80,x1-.054]){
   box(x-.037,x+.037,y-.073,y+.364,z-.038,z+.038,wood);
   box(x-.047,x+.047,y+.346,y+.377,z-.050,z+.05,tone(wood,1.28));
  }
  for(const h of [.115,.242])box(x0+.023,x1-.025,y+h,y+h+.053,z-.024,z+.024,tone(wood,1.15));
 }
 // Hills should read as actual side slopes, not obstruction cones on the road.
 for(const b of obstacles)rock(b.x,shelf(b.x,b.z)-.065,b.z,b.r*1.13,b.h,blend(slate,lichen,.13+rnd()*.27),8,1.16);
 for(const [X,Z,w,d,h,n] of [[-3.22,-3.12,1.35,1.86,1.73,32],[1.87,-3.88,1.21,1.38,1.28,31],[-5.20,-2.17,1.05,1.67,1.01,23],[5.96,-4.22,1.48,1.43,1.13,26],[-2.54,-5.05,2.37,1.61,.78,28]]){
  for(let i=0;i<n;i++){
   const t=rnd()*6.28,r=Math.sqrt(rnd()),x=X+Math.cos(t)*w*r,z=Z+Math.sin(t)*d*r;
   if(nearestRoad(x,z)<.91||x>river(z).l&&x<river(z).r)continue;
   const H=h*(1-r*.56),s=.15+rnd()*.33;
   rock(x,shelf(x,z)-.08,z,s,H*(.55+rnd()*.53),blend(slate,lichen,.08+rnd()*.31),6,1.21);
  }
 }
 // Layered banks and a low, dry hillside enclose the village while keeping its entry open.
 for(let i=0;i<35;i++){
  const x=-6.13+(i%11)*.224,z=-1.65-Math.floor(i/11)*.19,b=shelf(x,z);
  if(i%3!==1)rock(x,b-.12,z,.19+rnd()*.15,.40+rnd()*.36,blend(slate,lichen,rnd()*.57),6);
 }
 for(let i=0;i<95;i++){
  const x=-9+rnd()*17,z=-7.66+rnd()*13.37,r=river(z);
  if(nearestRoad(x,z)<.64||x>r.l-.13&&x<r.r+.13||houses.some(h=>x>h.x0-.34&&x<h.x1+.34&&z>h.z0-.27&&z<h.z1+.34))continue;
  if(i%6===0)rock(x,shelf(x,z)-.037,z,.12+rnd()*.24,.15+rnd()*.24,blend(slate,lichen,rnd()*.40),7);
 }
 for(const [i,t] of trees.entries())tree({...t,lean:false},t.y,t.pink?pink:i%3===0?deciduous:pine);
 for(let i=0;i<88;i++){
  const x=-11+rnd()*22,z=-10+rnd()*17.6,r=river(z);
  if(x>r.l-.38&&x<r.r+.35||nearestRoad(x,z)<1.10)continue;
  if(x> -6.28&&x<7.0&&z>-3.76&&z<5.94)continue;
  const h=.62+rnd()*.92;
  tree({x,z,h,r:.065+rnd()*.052,lean:i%7===0},shelf(x,z)-.03,i%3===1?deciduous:pine);
 }
 for(const h of houses){
  const {x,z,y,w,x0,x1,z0,z1}=h,lo=y+.61,hi=lo+.39,c=[171,139,86],a=z0-.12,b=z1+.13,r=(a+b)*.5;
  box(x0-.037,x1+.042,y-.04,y+.057,z0-.044,z1+.066,[125,129,114]);
  box(x0,x1,y+.052,lo,z0,z1,c);
  for(const u of [x0,x-.16,x+.16,x1])box(u-.026,u+.025,y+.053,lo,z1-.014,z1+.029,wood);
  for(const yy of [y+.065,y+.25,lo-.04])box(x0,x1,yy,yy+.033,z1+.029,z1+.047,wood);
  box(x-.144,x+.143,y+.063,lo-.13,z1+.031,z1+.061,[84,64,44]);
  for(const u of [x-w*.30,x+w*.30]){
   box(u-.09,u+.09,y+.30,y+.46,z1+.028,z1+.054,[211,175,108]);
   for(const d of [-.058,.01,.055])box(u+d-.008,u+d+.008,y+.30,y+.46,z1+.052,z1+.065,wood);
  }
  const ry=v=>v<r?mix(lo,hi,(v-a)/(r-a)):mix(hi,lo,(v-r)/(b-r));
  for(const u of [x0,x1])T([u,lo,z0],[u,lo,z1],[u,hi-.018,r],c);
  const l=x0-.115,hx=x1+.123;
  for(const [p,q] of [[a,r],[r,b]]){
   const nt=Math.ceil((hx-l)/.098),nv=Math.ceil((q-p)/.106);
   Q([l,ry(p)-.020,p],[hx,ry(p)-.020,p],[hx,ry(q)-.020,q],[l,ry(q)-.020,q],[49,65,95]);
   for(let j=0;j<nt;j++)for(let i=0;i<nv;i++){
    const u=mix(l,hx,j/nt),v=mix(l,hx,(j+.94)/nt),Z=mix(p,q,i/nv),F=mix(p,q,(i+.94)/nv),m=(u+v)*.5;
    const pt=(x,z,h)=>[x,ry(z)+h,z],c=tone([58,82,124],.88+rnd()*.30);
    Q(pt(u,Z,0),pt(m,Z,.011),pt(m,F,.017),pt(u,F,0),tone(c,1.12));
    Q(pt(m,Z,.011),pt(v,Z,0),pt(v,F,0),pt(m,F,.017),tone(c,.88));
   }
  }
  box(l-.012,hx+.014,hi-.018,hi+.033,r-.025,r+.026,[63,79,105]);
  for(const z2 of [a,b])box(l,hx,lo-.053,lo+.014,z2-.026,z2+.024,[50,61,84]);
  box(x-.20,x+.20,y+.012,y+.039,z1+.03,z1+.147,[137,123,86]);
 }
 return new Float32Array(buf);
}
const hash=(a,b)=>{const t=Math.sin(a*137.19+b*61.39)*41417.554;return t-Math.floor(t);};
export function color(src,depth,w,h,camera,faces,sun){
 const out=new Uint8Array(src.length),{s,ox,oy}=camera;
 for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
  const i=iy*w+ix,k=i*4,j=i*3,d=depth[i];
  if(!Number.isFinite(d)){out.set([116,166,194,255],k);continue;}
  const [x,y,z]=unprojectSample(camera,ix+.5,iy+.5,d,s,ox,oy),n=faces[j],R=src[k],G=src[k+1],B=src[k+2];
  const noise=Math.sin(x*47+z*38+y*31)*1.62+Math.sin(x*32-z*29)*1.51;
  let c;
  if(Math.abs(y-waterLevel(z))<.060&&R<20&&G>44&&G<63&&B>83){
   const r=river(z),e=Math.abs(x-r.x)/r.w,v=smooth((e-.33)/.66),pool=.30+.16*Math.sin(z*1.51+x*3.54);
   c=blend(blend([13,59,90],[22,111,137],pool),[53,137,124],v*.81);
   const cascades=[-1.63,-2.675,-3.945].reduce((a,v)=>Math.max(a,Math.exp(-((z-v)**2)*20)),0);
   const ripple=Math.sin(z*32+x*14+2.3*Math.sin(x*7-z*4))*Math.sin(x*20-z*14);
   const veins=smooth((ripple-.27)/.62),foam=smooth((e-.80)/.21)*smooth((Math.sin(z*28+x*11)-.62)/.40);
   const small=hash(Math.floor(x*21),Math.floor(z*21));
   c=blend(c,[138,203,188],veins*(.14+v*.17+cascades*.42)+foam*.32+small*.04);
  }else{
   const a=n>.06?smooth((n-.029)/.86)*sun(x,y,z,n,faces[j+1],faces[j+2]):0;
   let material=[R,G,B];
   if(R>77&&G>96&&B<129&&Math.abs(y-shelf(x,z))<.030){
    const r=river(z),d=nearestRoad(x,z),sc=.049*Math.sin(x*10+z*7)+.027*Math.sin(x*25-z*12);
    const f=1-smooth((d-.19+sc)/.33),patch=.53+.30*Math.sin(x*.81+z*.75);
    const bank=x>r.r+.017?smooth((x-4.73)/.80)*(1-smooth((x-r.r-.72)/.83))*smooth((z-.46)/.63):0;
    const lit=blend(blend(lichen,[163,173,69],patch),sand,Math.max(f,bank*.78));
    material=blend(material,lit,.77);
   }
   c=[material[0]*(.56+a*.64)+12+a*17,material[1]*(.60+a*.58)+14+a*14,material[2]*(.65+a*.41)+17+a*5];
   const fog=smooth((-z-2.26)/8.9)*.44;
   c=blend(c,[101,155,170],fog);
  }
  const v=1-.15*smooth(((ix/w-.49)**2+(iy/h-.47)**2)*2.7);
  for(let j=0;j<3;j++)out[k+j]=255*clamp((c[j]+noise)*v/255);
  out[k+3]=255;
 }
 return out;
}
