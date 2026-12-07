import {CAM,LOW,MIDDLE,UPPER,WATER,stairs,townEdges,frontEdge,valleyEdge,stream,stairCoords,stairRun,baseHeight,houses,maple,route,storeSpur,distance,smooth,clamp,mix} from './layout.mjs';
import {cameras} from '../webgl/camera.mjs?v=lens1';
import {W,H,S,OX,OY,unprojectSample} from '../corner/render.mjs?v=lens1';
const blend=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t)),tone=(a,k)=>a.map(x=>x*k);
const rock=[103,108,108],boulder=[107,104,96],moss=[117,117,57],grass=[145,138,63],sand=[192,146,78],mortar=[96,88,76],stone=[128,122,103],roofBlue=[59,66,80],cedar=[127,83,50],grain=[94,62,44],paper=[216,172,101];
const water=[26,83,100],pine=[[28,57,49],[72,105,63]],maples=[[154,42,24],[239,90,26],[251,147,42]];
export function build(){
 const buf=[];let seed=39412;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const T=(a,b,c,col)=>{for(const p of [a,b,c])buf.push(...p,...col);};
 const Q=(a,b,c,d,col)=>{T(a,b,c,col);T(a,c,d,col);};
 const P=(x0,x1,z0,z1,y,c)=>Q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);
 function box(x0,x1,y0,y1,z0,z1,c){
  P(x0,x1,z0,z1,y1,tone(c,1.105));
  Q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c);
  Q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],tone(c,.78));
  Q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tone(c,.84));
  Q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],tone(c,.76));
 }
 function lump(x,y,z,s,h,col,n=7,ratio=1){
  const a=rnd()*6.28,v=[[],[],[]];
  for(let i=0;i<n;i++){
   const t=a+i/n*6.2831853,f=s*(.77+rnd()*.36),dx=Math.cos(t)*f,dz=Math.sin(t)*f*ratio;
   v[0].push([x+dx*.81,y,z+dz*.81]);v[1].push([x+dx,y+h*(.36+rnd()*.23),z+dz]);
   v[2].push([x+dx*.66+.08*s,y+h*(.76+rnd()*.24),z+dz*.68]);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,c=tone(col,.82+rnd()*.28);
   Q(v[0][i],v[0][j],v[1][j],v[1][i],tone(c,.71));Q(v[1][i],v[1][j],v[2][j],v[2][i],c);T(v[2][i],v[2][j],[x+.08*s,y+h,z],tone(c,1.15));
  }
 }
 function trunk(a,b,r,rr,c){
  for(let i=0;i<7;i++){
   const t=i*6.283/7,u=(i+1)*6.283/7,v=(p,t,r)=>[p[0]+r*Math.cos(t),p[1],p[2]+r*Math.sin(t)];
   Q(v(a,t,r),v(a,u,r),v(b,u,rr),v(b,t,rr),tone(c,.75+rnd()*.39));
  }
 }
 function tree(x,y,z,s,red=false){
  const wood=[85,64,46],a=[x,y,z],b=[x+(red?.09:.013)*s,y+.53*s,z-.067*s],c=[x-(red?.075:.015)*s,y+.94*s,z-.076*s];
  trunk(a,b,s*(red?.071:.050),s*.034,wood);trunk(b,c,s*.034,s*.009,wood);
  for(let j=0;j<(red?13:15);j++){
   const t=j*2.39,level=red?.47+rnd()*.37:.30+.66*(j/15),
    r=s*(red?.23+rnd()*.27:(1-level)*.56+.04),e=[x+Math.cos(t)*r,y+level*s,z+Math.sin(t)*r];
   trunk(j<8?a:b,e,s*.017,s*.006,wood);
   for(let k=0;k<(red?8:5);k++){
    const dx=(rnd()-.5)*s*(red?.41:.25),dz=(rnd()-.5)*s*.28,dy=(rnd()-.47)*s*.12;
    const col=red?blend(maples[0],blend(maples[1],maples[2],rnd()),.52+rnd()*.46):blend(...pine,.22+rnd()*.59);
    lump(e[0]+dx,e[1]+dy,e[2]+dz,s*(.052+rnd()*(red?.090:.073)),s*(.042+rnd()*.057),col,6);
   }
  }
 }
 function tuft(x,y,z,s,c){
  for(let i=0;i<5;i++){
   const t=rnd()*6.28,dx=Math.cos(t)*s,dz=Math.sin(t)*s,k=.5+rnd()*.60;
   T([x-dz*.14,y,z+dx*.14],[x+dz*.14,y,z-dx*.14],[x+dx*.62,y+s*k,z+dz*.62],tone(c,.85+rnd()*.27));
  }
 }
 // Distant silhouettes are an independently drawn backdrop, not the source painting.
 const cam=cameras[CAM],ox=OX+cam.offset[0],oy=OY+cam.offset[1];
 const at=(x,y,d)=>unprojectSample(cam,x,y,d,S,ox,oy);
 const skyA=[120,167,207],skyB=[192,194,151];
 for(let i=0;i<28;i++){
  const y=i*16,c=blend(skyA,skyB,smooth(i/15)*.90);
  Q(at(-4,y,-30),at(W+4,y,-30),at(W+4,y+16,-30),at(-4,y+16,-30),c);
 }
 for(let k=0;k<4;k++){
  const y0=[40,72,111,169][k],d=-29+k*2.45,palette=[[94,134,177],[78,115,153],[60,93,117],[49,77,88]],c=palette[k],pts=[];
  for(let x=-20;x<=W+25;x+=7){
   const ys=(Math.sin(x*.012+k*.69)*.55+Math.sin(x*.029-k*2.1)*.25+Math.sin(x*.071+k*4.3)*.13);
   pts.push([x,y0+ys*(k===3?67:38)+(rnd()-.51)*(k===3?18:8)]);
  }
  for(let i=1;i<pts.length;i++){
   const [a,b]=pts[i-1],[q,r]=pts[i],m=(a+q)*.5;
   Q(at(a,b,d),at(q,r,d),at(q,H+3,d),at(a,H+3,d),tone(c,.98+.055*Math.sin(m*.016+k)));
   if(i%3===0){
    const z=y0+33+rnd()*34;
    T(at(a,b,d+.004),at(m+26,Math.max(z,b+12,r+12),d+.004),at(q,r,d+.004),tone(c,.91+rnd()*.17));
   }
  }
 }
 // The stream is at the valley floor, under the walkable terraces.
 for(let z=-18;z<16;z+=.29){
  const b=z+.29,[x,w]=stream(z),[X,W]=stream(b);
  Q([x-w,WATER,z],[x+w,WATER,z],[X+W,WATER,b],[X-W,WATER,b],water);
  Q([x-w,WATER-.02,z],[x-2.7,WATER+.20,z],[X-2.7,WATER+.20,b],[X-W,WATER-.02,b],tone(rock,.61));
  Q([x+w,WATER-.02,z],[x+3.8,WATER+.35,z],[X+3.8,WATER+.35,b],[X+W,WATER-.02,b],tone(rock,.58));
 }
 function cliff(a,b,topA,topB,drop,ox,oz,natural){
  const [x,z]=a,[X,Z]=b;
  const A=[x,topA,z],B=[X,topB,Z],C=[X+ox,topB-drop,Z+oz],D=[x+ox,topA-drop,z+oz];
  Q(A,B,C,D,tone(natural?rock:mortar,.79));
  const len=Math.hypot(X-x,Z-z),count=Math.max(1,Math.ceil(len/.47));
  for(let j=0;j<Math.ceil(drop/(natural?.52:.25));j++){
   const pitch=natural?.52:.25,k=(j+.52)*pitch/drop;
   for(let i=0;i<count;i++){
    const t=(i+.30+rnd()*.40)/count,k2=k+(rnd()-.5)*.07;
    const xx=mix(x,X,t)+ox*k+(rnd()-.5)*.06,zz=mix(z,Z,t)+oz*k+(rnd()-.5)*.06;
    const yy=mix(topA,topB,t)-k2*drop-pitch*.46;
    if(natural)lump(xx,yy,zz,(.27+rnd()*.19)*Math.min(1,1.2*len),pitch*(.83+rnd()*.57),blend(rock,moss,Math.max(0,.36-j*.079)*rnd()),6,.88);
    else{
     const col=tone(blend(stone,moss,rnd()*(j===0?.60:.25)),.89+rnd()*.24);
     const w=Math.min(.23,len/count*.47),height=pitch*(.79+rnd()*.16);
     if(Math.abs(X-x)>Math.abs(Z-z))box(xx-w,xx+w,yy,yy+height,zz-.062,zz+.096,col);
     else box(xx-.096,xx+.10,yy,yy+height,zz-w,zz+w,col);
    }
   }
  }
 }
 // Place terrace top faces on the same axis-aligned elevation bands used by collision.
 const e=townEdges,xc=[e.insideX,e.upperRight,e.cornerX,stairs[1].back,stairs[0].cross-stairs[0].half,stairs[0].cross+stairs[0].half],zc=[e.backZ,e.upperRear,e.middleLip,e.midApron,stairs[1].cross-stairs[1].half,stairs[1].cross+stairs[1].half];
 for(let x=e.insideX;x<4.61;x+=.24)xc.push(x);
 for(let z=e.backZ;z<8.91;z+=.24)zc.push(z);
 xc.sort((a,b)=>a-b);zc.sort((a,b)=>a-b);
 const porch=[[-1.79,4.47],[-1.16,5.45]],bellWalk=[[-2.95,.61],[-2.56,.87],[-1.89,.72]],paths=(x,z)=>Math.min(distance(route,x,z),distance(storeSpur,x,z),distance(porch,x,z),distance(bellWalk,x,z));
 for(let i=1;i<xc.length;i++)for(let j=1;j<zc.length;j++){
  const x=xc[i-1],X=xc[i],z=zc[j-1],Z=zc[j],cx=(x+X)*.5,cz=(z+Z)*.5,h=baseHeight(cx,cz);
  if(h===null||X-x<1e-5||Z-z<1e-5)continue;
  const d=paths(cx,cz),k=1-smooth((d-.37+.08*Math.sin(cx*11+cz*9))/.51);
  const col0=blend(moss,grass,.33+rnd()*.49),col=tone(blend(col0,sand,k*.92),.91+rnd()*.19);
  P(x,X,z,Z,h,col);
  if(rnd()<.47&&X-x>.09&&Z-z>.09){
   const s=.037+rnd()*.065,px=cx+(rnd()-.5)*.09,pz=cz+(rnd()-.5)*.10;
   Q([px-s,h+.007,pz],[px+.060,h+.007,pz-.035],[px+s,h+.007,pz+.009],[px-.061,h+.007,pz+.041],tone(col,.76+rnd()*.44));
  }
  if(d>.96&&rnd()<.15&&!houses.some(a=>cx>a.x0-.20&&cx<a.x1+.20&&cz>a.z0-.20&&cz<a.z1+.20))
   tuft(cx,h,cz,.089+rnd()*.19,blend(grass,sand,rnd()*.42));
 }
 // Straight retaining courses, cut back exactly where there are stair openings.
 function retainingX(x,z0,z1,high,low){
  if(z1<=z0)return;
  cliff([x,z0],[x,z1],high,high,high-low,.026,0,false);
 }
 function retainingZ(z,x0,x1,high,low){
  if(x1<=x0)return;
  cliff([x0,z],[x1,z],high,high,high-low,0,.026,false);
 }
 const [a,b]=stairs;
 retainingZ(e.middleLip,e.cornerX,a.cross-a.half-.10,MIDDLE,LOW);
 retainingZ(e.middleLip,a.cross+a.half+.10,valleyEdge(e.middleLip),MIDDLE,LOW);
 retainingZ(e.midApron,e.insideX,b.back,UPPER,LOW);retainingZ(e.midApron,b.back,e.cornerX,MIDDLE,LOW);
 retainingX(e.cornerX,e.middleLip,e.midApron,MIDDLE,LOW);
 retainingX(b.back,e.upperRear,b.cross-b.half-.10,UPPER,MIDDLE);
 retainingX(b.back,b.cross+b.half+.10,e.midApron,UPPER,MIDDLE);
 retainingZ(e.upperRear,b.back,e.upperRight,UPPER,MIDDLE);
 retainingX(e.upperRight,e.backZ,e.upperRear,UPPER,MIDDLE);
 // Outer escarpment connects low, mid, and upper shelves to the valley floor.
 for(let x=e.insideX;x<4.3;x+=.31){
  const z=frontEdge(x),X=x+.31,Z=frontEdge(X);
  if(x>valleyEdge(z))continue;
  cliff([x,z],[X,Z],LOW,LOW,3.67,.13,.84,true);
  if(x>-.81&&x<2.95)for(let j=0;j<2;j++)box(x-.009,X-.025,LOW-(j+1)*.23,LOW-j*.23,z-.025,z+.13,tone(blend(stone,moss,rnd()*.35),.83+rnd()*.28));
 }
 for(let z=e.backZ;z<8.56;z+=.29){
  const x=valleyEdge(z),Z=z+.29,X=valleyEdge(Z);
  if(z<=frontEdge(x)){
   const h=baseHeight(x-.035,z)??LOW,j=baseHeight(X-.035,Z)??LOW;
   cliff([x,z],[X,Z],h,j,h-WATER+.1,.69,0,true);
  }
  const yl=baseHeight(e.insideX+.01,z)??LOW;
  lump(e.insideX-.18,yl-.43,z,.46+rnd()*.65,.93+rnd()*1.66,blend(rock,moss,rnd()*.40),7);
 }
 for(let i=0;i<160;i++){
  const z=-13+rnd()*22,[r,w]=stream(z),s=rnd()<.52?-1:1;
  const x=r+s*(w+.34+rnd()*1.79);
  lump(x,WATER-.13,z,.22+rnd()*.29,.35+rnd()*(s>0?1.50:.73),blend(rock,moss,rnd()*.28),6);
 }
 // Stone stair runs, with the front tread and both side walls derived from the exact walk data.
 for(const a of stairs){
  const g=stairRun(a),dy=(a.top-a.y)/a.n;
  for(let i=0;i<a.n;i++){
   const f=a.front-i*g,b=f-g,y=a.y+i*dy;
   const pt=(u,v,h)=>{const [x,z]=stairCoords(a,u,v);return [x,h,z];};
   const u=a.cross-a.half,v=a.cross+a.half,c=blend(stone,sand,.29+rnd()*.23);
   Q(pt(u,f,y),pt(v,f,y),pt(v,b,y),pt(u,b,y),c);
   Q(pt(u,b,y),pt(v,b,y),pt(v,b,y+dy),pt(u,b,y+dy),tone(c,.74));
   for(let j=0;j<5;j++){
    const e=mix(u,v,(j+.04+rnd()*.08)/5),l=mix(u,v,(j+.96)/5);
    Q(pt(e,f-.006,y+.004),pt(l,f-.010,y+.004),pt(l,b+.013,y+.004),pt(e,b+.009,y+.004),tone(c,.93+rnd()*.17));
   }
   for(const s of [-1,1]){
    const u=a.cross+s*a.half,v=u+s*.159;
    const [x,z]=stairCoords(a,u,f-.005),[X,Z]=stairCoords(a,v,b+.004);
    box(Math.min(x,X),Math.max(x,X),a.y-.023,y+.205,Math.min(z,Z),Math.max(z,Z),tone(stone,.86+rnd()*.26));
   }
  }
 }
 function roof(x0,x1,z0,z1,y0,rise,rot=false,wood=false){
  const cx=(x0+x1)/2,cz=(z0+z1)/2,ww=rot?(z1-z0)/2:(x1-x0)/2,dd=rot?(x1-x0)/2:(z1-z0)/2;
  const map=(u,v,y)=>rot?[cx+v,y,cz-u]:[cx+u,y,cz+v],p=(u,v,dy=0)=>map(u,v,y0+rise*(1-Math.abs(v)/dd)**1.20+.082*(Math.abs(u)/ww)**6+dy);
  const color=wood?[122,93,58]:roofBlue;
  for(const side of [-1,1]){
   const a=side*dd;

   for(let i=0,n=Math.ceil(ww*2/.185);i<n;i++){
    const u=-ww+i*2*ww/n,V=-ww+(i+.96)*2*ww/n,m=mix(u,V,.52);
    for(let j=0,k=Math.ceil(dd/.16);j<k;j++){
     const z=side*j*dd/k,Z=side*(j+.94)*dd/k,c=tone(color,.84+rnd()*.29);
     const next=side*(j+1)*dd/k;
     Q(p(u,z,-.041),p(-ww+(i+1)*2*ww/n,z,-.041),p(-ww+(i+1)*2*ww/n,next,-.041),p(u,next,-.041),tone(color,.73));
     Q(p(u,z),p(m,z,.012),p(m,Z,.025),p(u,Z,.004),tone(c,1.10));
     Q(p(m,z,.012),p(V,z),p(V,Z,.004),p(m,Z,.025),tone(c,.89));
    }
   }
   Q(p(-ww,a,.016),p(ww,a,.016),p(ww,a,-.093),p(-ww,a,-.093),tone(color,.76));
   for(const s of [-1,1])Q(p(s*ww,0,-.031),p(s*ww,a,-.025),p(s*ww,a,-.12),p(s*ww,0,-.13),wood?cedar:tone(grain,.93));
  }
  for(let i=-ww;i<ww;i+=.147){
   const a=p(i,0,.045),b=p(Math.min(i+.139,ww),0,.045);
   Q([a[0],a[1],a[2]-.043],[b[0],b[1],b[2]-.043],[b[0],b[1],b[2]+.043],[a[0],a[1],a[2]+.043],tone(color,1.15));
  }
 }
 function façade(h,inn){
  const {x,y,z1,z0,x0,x1,w}=h,base=y+.12,wall=inn?2.16:1.51,top=base+wall;
  const wallCol=inn?[163,114,70]:[143,111,80];
  box(x0-.10,x1+.10,y-.035,base,z0-.07,z1+.15,stone);
  box(x0,x1,base,top,z0,z1,wallCol);
  for(let u=x0;u<x1;u+=.085)
   box(u,u+.077,base+.021,top-.03,z1+.006,z1+.022,tone(wallCol,.84+rnd()*.32));
  for(const xx of [x0,x-.46,x+.46,x1])box(xx-.040,xx+.039,base,top,z1-.021,z1+.066,grain);
  for(const yy of [base+.018,base+.38,top-.09,...(inn?[base+1.34]:[])])box(x0,x1,yy,yy+.066,z1+.028,z1+.074,grain);
  for(const l of [0,...(inn?[1]:[])]){
   const wy=base+.40+l*1.08;
   for(const u of (l?[x0+w*.20,x0+w*.41,x0+w*.67,x0+w*.85]:[x0+w*.20,x0+w*.80])){
    const d=inn?.232:.168;
    box(u-d-.049,u+d+.049,wy-.055,wy+.46,z1+.024,z1+.079,grain);
    box(u-d,u+d,wy,wy+.412,z1+.075,z1+.089,paper);
    for(let j=1;j<5;j++)box(mix(u-d,u+d,j/5)-.010,mix(u-d,u+d,j/5)+.010,wy,wy+.412,z1+.086,z1+.105,grain);
    for(let j=1;j<3;j++)box(u-d,u+d,wy+j*.132,wy+j*.132+.017,z1+.101,z1+.115,cedar);
   }
  }
  box(x-.406,x+.406,base-.007,base+1.09,z1+.030,z1+.075,[72,48,37]);
  for(let i=0;i<8;i++){
   const u=x-.38+i*.095;box(u,u+.084,base+.016,base+1.03,z1+.073,z1+.088,tone(cedar,.91+rnd()*.22));
  }
  box(x-.46,x+.46,y,y+.042,z1+.09,z1+.32,stone);
  if(inn){
   roof(x0-.14,x1+.16,z1-.16,z1+.41,base+1.14,.24,false,false);
   for(let i=0;i<3;i++){
    const u=x-.46+i*.314,c=tone([62,78,101],1+i*.07),v=z1+.214;
    Q([u,base+1.25,v],[u+.29,base+1.25,v],[u+.29,base+.94,v+.012],[u,base+.92,v+.012],c);
    const p=u+.145,h=base+1.083;
    for(let j=0;j<10;j++){
     const a=j*6.283/10,k=(j+1)*6.283/10,d=.052;
     Q([p+d*Math.cos(a),h+d*Math.sin(a),v+.016],[p+d*Math.cos(k),h+d*Math.sin(k),v+.016],[p+d*.76*Math.cos(k),h+d*.76*Math.sin(k),v+.018],[p+d*.76*Math.cos(a),h+d*.76*Math.sin(a),v+.018],[188,144,64]);
    }
   }
   for(const u of [x0+.36,x0+.71]){
    const yy=y+.051,zz=z1+.20;trunk([u,yy,zz],[u,yy+.31,zz],.102,.119,cedar);
    for(const j of [.065,.218])trunk([u,yy+j,zz],[u,yy+j+.027,zz],.123,.124,[143,115,82]);
   }
  }else{
   box(x0+.04,x1-.04,top-.28,top-.076,z1+.025,z1+.052,[188,166,129]);
  }
  const l=z1-z0,hh=inn?.81:.67,r=(z0+z1)/2;
  for(const u of [x0,x1])T([u,top,z0],[u,top,z1],[u,top+hh*.87,r],tone(wallCol,.82));
  roof(x0-.22,x1+.24,z0-.22,z1+.25,top+.007,hh);
 }
 function pavilion(h,isBell){
  const {x,y,z1,z0,x0,x1}=h,base=y+.12,top=base+(isBell?1.56:1.36);
  box(x0-.08,x1+.08,y-.028,base,z0-.083,z1+.096,stone);
  if(isBell)for(let j=0;j<2;j++)box(x-.53,x+.53,y-.011,y+.048+j*.034,z1+.085-j*.06,z1+.27-j*.075,stone);
  for(const a of [x0+.08,x1-.085])for(const b of [z0+.074,z1-.066]){
   box(a-.063,a+.062,base,top,b-.071,b+.069,cedar);
   box(a-.090,a+.090,top-.18,top-.06,b-.095,b+.095,grain);
   const s=a<x?-1:1;
   Q([a-.026,top-.34,b+.065],[a+.031,top-.34,b+.065],[a-s*.25+.04,top-.12,b+.074],[a-s*.25-.044,top-.12,b+.074],tone(cedar,1.17));
  }
  for(const z of [z0+.08,z1-.08])box(x0-.03,x1+.03,top-.118,top+.032,z-.061,z+.061,grain);
  for(const z of [z0+.065,z1-.076])for(const yy of [base+.27,base+.48]){
   if(isBell&&z>z0+.20)continue;
   box(x0+.09,x1-.09,yy,yy+.05,z-.039,z+.039,cedar);
  }
  if(isBell){
   const zz=(z0+z1)*.5+.17,col=[156,135,72];
   trunk([x,base+.38,zz],[x,base+.53,zz],.308,.278,col);
   trunk([x,base+.53,zz],[x,base+1.25,zz],.278,.169,col);
   for(const [y,r] of [[base+.396,.308],[base+.53,.278],[base+.926,.220],[base+1.14,.185]])trunk([x,y,zz],[x,y+.032,zz],r*1.04,r*1.03,tone(col,1.11));
   trunk([x,base+1.24,zz],[x,top-.13,zz],.052,.023,grain);
  }
  roof(x0-.26,x1+.26,z0-.24,z1+.29,top,isBell?.77:.34,isBell,!isBell);
 }
 houses.forEach(h=>h.id==='bell'||h.id==='lookout'?pavilion(h,h.id==='bell'):façade(h,h.id==='inn'));
 for(const [x,z,y,s] of maple)tree(x,y,z,s,true);
 const ridgeRight=z=>.53+.55*(z+4.34)+.33*Math.sin(z*.68);
 const hill=(x,z)=>{
  const f=smooth((ridgeRight(z)-x)/3.78);
  return (UPPER+.21)*f+(Math.max(0,-4.33-z)*.17+Math.sin(x*.78+z*.42)*.54+.28)*f-2.35*(1-f)**2;
 };
 for(let x=-12;x<4.3;x+=.43)for(let z=-14;z<-4.34;z+=.40){
  const Z=Math.min(z+.40,-4.34);if(x>Math.max(ridgeRight(z),ridgeRight(Z))-.34)continue;
  const pt=(x,z)=>[Math.min(x,ridgeRight(z)),hill(x,z),z],c=blend(rock,moss,.26+rnd()*.35);
  Q(pt(x,z),pt(x+.43,z),pt(x+.43,Z),pt(x,Z),tone(c,.80+rnd()*.20));
 }
 for(let x=-9;x<.72;x+=.33){
  const y=hill(x,-4.34);
  lump(x,Math.min(y,UPPER)-.64,-4.34,.29+rnd()*.40,.64+rnd()*.97,blend(rock,moss,rnd()*.23),6);
 }
 for(let i=0;i<86;i++){
  const z=-13+rnd()*21,sel=i%3;
  const [cx,w]=stream(z),x=sel===0?-6.52-rnd()*3.4:sel===1?cx+w+.50+rnd()*3.1:-6.1+rnd()*10.1;
  const y=sel===0?UPPER+(rnd()-.3)*.92:sel===1?WATER+.14+rnd()*1.03:hill(x,z);
  if(sel===2&&(z>-4.55||x>ridgeRight(z)-1.09)||sel===1&&z< -8&&i%2===0)continue;
  if(i%7===0)lump(x,y-.88,z,.56+rnd()*1.01,.86+rnd()*1.97,tone(rock,.88+rnd()*.19),6);
  tree(x,y,z,1.06+rnd()*1.70,i%8===0);
 }
 // Make the rear hillside visible as a wooded slope and the foreground slope rocky.
 for(let j=0;j<48;j++){
  const z=-4.40-rnd()*6.55,x=mix(-10.30,ridgeRight(z)-.55,rnd()),y=hill(x,z);
  lump(x,y-.31,z,.32+rnd()*.53,.36+rnd()*.88,blend(rock,moss,rnd()*.23),6);
 }
 for(let i=0;i<46;i++){
  const x=-4.8+rnd()*8.43,z=frontEdge(x)+.21+rnd()*1.45;
  lump(x,LOW-.73-rnd()*.55,z,.23+rnd()*.35,.47+rnd()*.77,blend(rock,moss,rnd()*.30),6);
  if(i%4===0)tuft(x,LOW-.29,z,.22+rnd()*.18,grass);
 }
 for(let i=0;i<91;i++){
  const x=-5.7+rnd()*9.9,z=-3.5+rnd()*9.9,h=baseHeight(x,z);
  if(h==null||paths(x,z)<.90||houses.some(a=>x>a.x0-.15&&x<a.x1+.16&&z>a.z0-.16&&z<a.z1+.25))continue;
  const t=maple.reduce((a,[xx,zz])=>Math.min(a,Math.hypot(x-xx,z-zz)),99);
  if(t<1.8)for(let j=0;j<4;j++){const u=x+(rnd()-.5)*.32,v=z+(rnd()-.5)*.28,s=.028+rnd()*.043;
   T([u-s,h+.012,v],[u+s,h+.013,v-.024],[u,h+.014,v+s],blend(maples[1],maples[2],rnd()));}
 }
 return new Float32Array(buf);
}
export function color(src,depth,w,h,camera,faces,sun){
 const out=new Uint8Array(src.length),{s,ox,oy}=camera;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x,k=i*4,q=i*3,d=depth[i],R=src[k],G=src[k+1],B=src[k+2];
  if(d<-21.6){out.set([R,G,B,255],k);continue;}
  const [xx,yy,zz]=unprojectSample(camera,x+.5,y+.5,d,s,ox,oy),nz=faces[q];
  const noise=Math.sin(xx*61+yy*39-zz*45)*1.5+Math.sin(xx*29+zz*33)*1.16;
  let c;
  if(Math.abs(yy-WATER)<.018&&R<42&&G>65&&B>85){
   const wave=Math.sin(zz*19+Math.sin(xx*29)*1.3)*Math.sin(xx*12-zz*29),spark=smooth((wave-.53)*2.72);
   c=blend([24,73,92],[123,170,167],.21+spark*.38);
  }else{
   const a=nz>.05?smooth((nz-.05)/.83)*sun(xx,yy,zz,nz,faces[q+1],faces[q+2]):0;
   c=[R*(.61+a*.63)+13+a*16,G*(.61+a*.54)+12+a*12,B*(.65+a*.38)+16+a*4];
   const mist=smooth((-zz-2.9)/11.4)*.27+smooth((-d-5)/15.0)*.15;
   c=blend(c,[105,136,153],Math.min(.51,mist));
  }
  const vig=1-.18*smooth(((x/w-.46)**2+(y/h-.47)**2)*2.4);
  for(let j=0;j<3;j++)out[k+j]=255*clamp((c[j]+noise)*vig/255);
  out[k+3]=255;
 }
 return out;
}
