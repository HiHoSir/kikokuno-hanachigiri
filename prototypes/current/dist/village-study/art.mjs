import {WATER,LOW,HIGH,bridge,stair,stepLength,rise,river,houses,houseHit,planter,treePositions,route,eastPath,distance,clamp,mix,rows,terrace,bankHeight,fromGrid,toGrid} from './layout.mjs?v=akane2';
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),tone=(a,k)=>a.map(v=>v*k);
const moss=[107,122,58],grass=[115,134,61],road=[181,145,82],stone=[106,103,89],brick=[111,113,94],sand=[167,143,103],plank=[138,91,55],ember=[166,59,36],roofBlue=[61,77,104];
const smooth=t=>{const v=clamp(t);return v*v*(3-2*v);};
export function build(){
 const out=[];let seed=67514;
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
 let geometryFrame=null;
 const tri=(a,b,c,col)=>{for(const p of [a,b,c]){
  if(!geometryFrame)out.push(...p,...col);
  else{const [x,z]=geometryFrame(p[0],p[2]);out.push(x,p[1],z,...col);}
 }};
 const q=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col);};
 const plane=(x0,x1,z0,z1,y,c)=>q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);
 function box(x0,x1,y0,y1,z0,z1,c){
  plane(x0,x1,z0,z1,y1,tone(c,1.095));
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],tone(c,.91));
  q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],tone(c,.77));
  q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tone(c,.81));
  q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],tone(c,.75));
 }
 function rock(x,y,z,sz,height,col,n=7){
  const a=rnd()*6.283,rings=[[],[],[]],base=(.82+rnd()*.3)*sz;
  for(let i=0;i<n;i++){
   const t=a+i/n*6.283,d=base*(.75+rnd()*.28),c=Math.cos(t)*d,s=Math.sin(t)*d;
   rings[0].push([x+c*.85,y-.02,z+s*.89]);
   rings[1].push([x+c,y+height*(.24+rnd()*.32),z+s]);
   rings[2].push([x+c*.63+sz*.08,y+height*(.79+rnd()*.19),z+s*.64]);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,k=tone(col,.84+rnd()*.26);
   q(rings[0][i],rings[0][j],rings[1][j],rings[1][i],tone(k,.69));
   q(rings[1][i],rings[1][j],rings[2][j],rings[2][i],k);
   tri(rings[2][i],rings[2][j],[x+.065*sz,y+height,z-.065*sz],tone(k,1.13));
  }
 }
 function speck(x,y,z,k,col){
  q([x-k,y,z],[x-k*.16,y,z-k*.45],[x+k,y,z-k*.04],[x+k*.16,y,z+k*.39],col);
 }
 const bank=(side,z)=>side<0?river(z).l:river(z).r;
 const stops=rows.map(p=>p[0]);
 for(let z=-18;z<=24;z+=.29)stops.push(z);
 stops.sort((a,b)=>a-b);
 const lanes=(x,z)=>Math.min(distance(route,x,z),distance(eastPath,x,z),distance([[-4.46,.16],[-4.46,2.26]],x,z));
 const {lip,returnX,returnZ}=terrace;
 // These bands partition the same upper-bank footprint used by collision.
 const regions=[
  [HIGH,[[1,returnZ,-1]]],[HIGH,[[1,returnZ,1],[1,lip,-1],[0,returnX,-1]]],
  [LOW,[[1,lip,1]]],[LOW,[[1,returnZ,1],[1,lip,-1],[0,returnX,1]]]
 ];
 function clip(poly,axis,line,sign){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],u=sign*(a[axis]-line),v=sign*(b[axis]-line);
   if(u>=0)out.push(a);
   if(u*v<0)out.push([mix(a[0],b[0],u/(u-v)),mix(a[1],b[1],u/(u-v))]);
  }
  return out;
 }
 function ground(poly,c,side){
  const g=side===1?poly.map(p=>toGrid(...p)):null;
  const hh=g?poly.map(p=>bankHeight(side,...p)):[LOW];
  const cross=(axis,line)=>g.some(p=>p[axis]<line)&&g.some(p=>p[axis]>line);
  if(!g||(hh.every(h=>h===hh[0])&&!(cross(0,returnX)&&(cross(1,returnZ)||cross(1,lip))))){
   const lift=([x,z])=>[x,hh[0],z];q(...poly.map(lift),c);return;
  }
  for(const [h,parts] of regions){
   let t=g;
   for(const part of parts)t=clip(t,...part);
   const lift=([u,v])=>{const [x,z]=fromGrid(u,v);return [x,h,z];};
   for(let i=2;i<t.length;i++)tri(lift(t[0]),lift(t[i-1]),lift(t[i]),c);
  }
 }
 for(const side of [-1,1]){
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i];if(b-a<.000001)continue;
   const l=bank(side,a),r=bank(side,b);
   for(let k=0;k<72;k++){
    const off=k*.29,o2=off+.29;
    const x=(l+r)*.5+side*(off+.145),z=(a+b)*.5,d=lanes(x,z);
    const f=1-smooth((d-.31+.11*Math.sin(x*6+z*4)+.055*Math.sin(x*13.0-z*7.3))/.60);
    const bed=blend(blend(moss,grass,.25+rnd()*.46),road,f*.92);
    ground([[l+side*off,a],[l+side*o2,a],[r+side*o2,b],[r+side*off,b]],tone(bed,.956+rnd()*.095),side);
    if(k<27&&rnd()<.44){
     const dx=x+(rnd()-.5)*.28,dz=a+rnd()*(b-a),sz=.026+rnd()*.103,col=tone(blend(bed,sand,.27),.79+rnd()*.39),h=bankHeight(side,dx,dz);
     if([[-sz,0],[sz,0],[0,-sz],[0,sz]].every(([u,v])=>bankHeight(side,dx+u,dz+v)===h))speck(dx,h+.009,dz,sz,col);
    }
   }
   // Split the exposed soil backing exactly where the terrace meets the river.
   const p=(t,h,k)=>[mix(l,r,t)-side*k,h,mix(a,b,t)],g0=toGrid(l,a),g1=toGrid(r,b);
   const cuts=[0,1];
   if(side>0)for(const [d,f] of [[0,returnX],[1,lip],[1,returnZ]]){
    const t=(f-g0[d])/(g1[d]-g0[d]);if(t>0&&t<1)cuts.push(t);
   }
   cuts.sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++){
    const u=cuts[j-1],v=cuts[j],mid=p((u+v)*.5,0,0),h=bankHeight(side,mid[0],mid[2]);
    q(p(u,h,0),p(v,h,0),p(v,WATER-.17,.50),p(u,WATER-.17,.50),tone(stone,.68));
   }
  }
  for(let z=-13.65;z<13.6;){
   const next=z+.28+rnd()*.32,m=(z+next)*.5,x=bank(side,m),y=bankHeight(side,x,m);
   for(let j=0,dy=.27;j<(y===HIGH?8:5);j++){
    const zz=m+.081*Math.sin(z*4+j*1.7),d=(j+.55)/(y===HIGH?8:5),w=.12+rnd()*.13;
    const rx=bank(side,zz)-side*(.031+d*.52),h=y-j*dy-.204;
    rock(rx,h,zz,w,.28+rnd()*.093,blend(brick,moss,rnd()*(j===0?.62:.23)),5);
   }
   if(rnd()<.68)rock(x-side*(.33+rnd()*.30),WATER-.08,m,.25+rnd()*.29,.19+rnd()*.36,blend(brick,moss,rnd()*.55));
   if(rnd()<.67)rock(x+side*.155,y-.007,m,.068+rnd()*.184,.06+rnd()*.10,moss,5);
   z=next;
  }
 }
 // Wall courses, treads, and dressed stone cheeks share the east-bank grid.
 // The east house sits in a lower recess, not inside the upper platform.
 geometryFrame=fromGrid;
 const loEdge=stair.u-stair.half-stair.curb,hiEdge=stair.u+stair.half+stair.curb;
 function retaining(a,b){
  const [u1,v1]=a,[u2,v2]=b,span=Math.hypot(u2-u1,v2-v1),vertical=u1===u2;
  const on=t=>[mix(u1,u2,t),mix(v1,v2,t)];
  const p=(t,h)=>{const [u,v]=on(t);return [u,h,v];};
  const valid=t=>{const [x,z]=fromGrid(...on(t));return x>=river(z).r;};
  for(let t=0;t<1;t+=.045){
   const e=Math.min(1,t+.045);if(valid((t+e)*.5))q(p(t,LOW),p(e,LOW),p(e,HIGH),p(t,HIGH),tone(stone,.70));
  }
  for(let j=0;j<4;j++){
   const cy=LOW+j*.275;
   for(let k=-(j%2)*.22;k<span;){
    const w=.29+rnd()*.26,t0=Math.max(0,k/span),t1=Math.min(1,(k+w-.022)/span),center=(t0+t1)*.5;k+=w;
    if(t1<=t0||!valid(center))continue;
    const [u,v]=on(t0),[uu,vv]=on(t1),c=blend(brick,moss,rnd()*(j===3?.52:.20)),d=.051+rnd()*.055;
    const top=cy+.251;
    box(Math.min(u,uu)-(vertical?.015:0),Math.max(u,uu)+(vertical?d:0),cy,top,Math.min(v,vv)-(vertical?0:.015),Math.max(v,vv)+(vertical?0:d),c);
   }
  }
 }
 retaining([-12,lip],[loEdge,lip]);
 retaining([hiEdge,lip],[returnX,lip]);
 retaining([returnX,returnZ],[returnX,lip]);
 retaining([returnX,returnZ],[14,returnZ]);
 for(let j=0;j<stair.n;j++){
  const a=stair.front-j*stepLength,b=a-stepLength,y=LOW+j*rise,u=stair.u,hw=stair.half;
  const pt=(f,v,h)=>[u+mix(-hw,hw,f),h,mix(a,b,v)];
  const c=blend(brick,sand,.61+rnd()*.21);
  q(pt(0,0,y),pt(1,0,y),pt(1,1,y),pt(0,1,y),c);
  q(pt(0,1,y),pt(1,1,y),pt(1,1,y+rise),pt(0,1,y+rise),tone(c,.73));
  for(let i=0;i<5;i++){
   const f=(i+.031+rnd()*.10)/5,v=(i+.955)/5;
   q(pt(f,.025,y+.005),pt(v,.025,y+.005),pt(v,.95,y+.005),pt(f,.95,y+.005),tone(c,.92+rnd()*.16));
  }
  for(const side of [-1,1]){
   const c=blend(brick,sand,.30+rnd()*.21),x=u+side*hw,xx=x+side*stair.curb;
   box(Math.min(x,xx),Math.max(x,xx),LOW-.005,y+.17,b+.005,a-.005,c);
  }
 }
 geometryFrame=null;
 // Water remains editable 3D geometry, never sampled from the composition image.
 plane(-17,19,-21,27,WATER,[23,94,113]);
 for(let i=0;i<180;i++){
  const z=-12+rnd()*24,r=river(z),x=r.x+(rnd()-.5)*r.w*1.43;
  if(i%8===0)rock(x,WATER-.19,z,.14+rnd()*.26,.16+rnd()*.30,blend(stone,moss,rnd()*.42));
 }
 const {x0,x1,z0,z1}=bridge;
 box(x0,x1,LOW-.24,LOW-.055,z0,z1,tone(ember,.67));
 for(let x=x0;x<x1-.003;x+=.135)box(x,Math.min(x1,x+.129),LOW-.074,LOW,z0-.008,z1+.008,tone(plank,.85+rnd()*.40));
 for(const z of [z0+.026,z1-.026]){
  for(let n=0;n<4;n++){
   const x=mix(x0+.064,x1-.064,n/3);
   box(x-.052,x+.052,LOW-.25,LOW+.58,z-.059,z+.059,tone(ember,1.04));
   box(x-.073,x+.073,LOW+.55,LOW+.621,z-.078,z+.078,[64,66,68]);
  }
  for(const h of [.18,.395])box(x0+.018,x1-.018,LOW+h,LOW+h+.07,z-.042,z+.042,tone(ember,.91+2*h*.23));
  for(const x of [x0+.24,x1-.30])box(x-.067,x+.067,WATER-.10,LOW-.09,z-.08,z+.08,tone(plank,.56));
 }
 function house(h,index){
  geometryFrame=h.map;
  const {u:x,v1:z1,v0:z0,y,w,u0:x0,u1:x1}=h,base=y+.12,lo=y+(index===0?1.70:index===1?1.38:1.44),hi=lo+(index===0?.97:index===1?.63:.65);
  const pattern=[178,153,118],fawn=[213,181,132],oak=[107,76,48],dark=[70,52,38];
  box(x0-.073,x1+.075,y-.035,base,z0-.062,z1+.094,[114,109,92]);
  box(x0,x1,base,lo,z0,z1,pattern);
  for(const t of [0,.24,.72,1])box(x0+w*t-.025,x0+w*t+.029,base,lo,z1,z1+.043,oak);
  for(const yy of [base,base+.41,lo-.082])box(x0,x1,yy,yy+.075,z1,z1+.055,dark);
  for(let j=0;j<25;j++){
   const v=x0+w*j/25;box(v,v+.011,base+.065,base+.42,z1+.008,z1+.024,tone(oak,.79+rnd()*.27));
  }
  for(const t of [.21,.78]){
   const x=x0+w*t,ww=w*.166,g=0.43;
   box(x-ww*.54,x+ww*.54,base+.47,base+.55+g,z1+.025,z1+.054,dark);
   box(x-ww*.49,x+ww*.49,base+.526,base+.48+g,z1+.052,z1+.066,fawn);
   for(let k=1;k<6;k++){const a=x-ww*.49+k*ww*.163;box(a,a+.012,base+.527,base+.48+g,z1+.066,z1+.076,oak);}
   for(const g of [.61,.75])box(x-ww*.49,x+ww*.49,base+g,base+g+.018,z1+.073,z1+.083,oak);
  }
  box(x-.345,x+.345,base-.01,base+1.24,z1+.024,z1+.067,dark);
  for(let i=0;i<8;i++){const d=x-.31+i*.078;box(d,d+.069,base,base+1.17,z1+.067,z1+.081,tone(oak,.89+rnd()*.26));}
  box(x-.441,x+.444,y-.022,y+.065,z1,z1+.225,stone);
  for(const v of [x-.045,x+.066])box(v,v+.014,base+.42,base+.49,z1+.078,z1+.096,[151,111,62]);
  const endGable=index===1,cz=(z0+z1)*.5;
  // A quarter turn for the lower house's gable, not a different camera.
  if(endGable)geometryFrame=(u,v)=>h.map(x+v,cz-u);
  const [u0,u1,v0,v1]=endGable?[-h.l*.5,h.l*.5,-w*.5,w*.5]:[x0,x1,z0,z1];
  const a=v0-(endGable?.20:.24),b=v1+(endGable?.20:.29),r=(v0+v1)*.5,xa=u0-.25,xb=u1+.27;
  const ry=z=>z<r?mix(lo,hi,(z-a)/(r-a)):mix(hi,lo,(z-r)/(b-r));
  for(const xx of [u0,u1]){
   const side=xx===u0?-1:1,X=xx+side*.017;
   const p=(v,h)=>[X,h,v];
   const l0=ry(v0)-.035,l1=ry(v1)-.035,peak=hi-.035;
   // The gable perimeter is the intersection of the vertical wall with
   // the two actual tile planes, not a second, independent triangle.
   q(p(v0,lo),p(r,lo),p(r,peak),p(v0,l0),pattern);
   q(p(r,lo),p(v1,lo),p(v1,l1),p(r,peak),tone(pattern,.94));
   for(const v of [v0,r,v1])box(X-.014,X+.015,lo-.03,ry(v)-.050,v-.028,v+.027,oak);
   q(p(v0,l0),p(r,peak),p(r,peak-.070),p(v0,l0-.070),dark);
   q(p(r,peak),p(v1,l1),p(v1,l1-.070),p(r,peak-.070),dark);
  }
  for(const [zA,zB,k] of [[a,r,.83],[r,b,1.0]]){
   const cols=Math.ceil((xb-xa)/.156),rows=Math.ceil((zB-zA)/.157),wi=(xb-xa)/cols,di=(zB-zA)/rows;
   q([xa,ry(zA)-.043,zA],[xb,ry(zA)-.043,zA],[xb,ry(zB)-.043,zB],[xa,ry(zB)-.043,zB],tone(roofBlue,.64));
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const x=xa+i*wi,z=zA+j*di,zz=z+.96*di,d=.020+.014*rnd(),c=tone(roofBlue,k*(.85+rnd()*.27));
    const pt=(f,z,y)=>[x+f*wi,ry(z)+y,z];
    q(pt(.02,z,0),pt(.49,z,d),pt(.49,zz,d+.006),pt(.02,zz,0),tone(c,1.09));
    q(pt(.49,z,d),pt(.98,z,0),pt(.98,zz,0),pt(.49,zz,d+.006),tone(c,.92));
    q(pt(.02,zz,-.014),pt(.98,zz,-.014),pt(.98,zz,0),pt(.02,zz,.017),tone(c,.70));
   }
  }
  for(const z of [a,b])box(xa-.032,xb+.039,lo-.064,lo+.02,z-.037,z+.039,tone(roofBlue,.82));
  for(let v=xa;v<xb;v+=.145)box(v,Math.min(v+.137,xb),hi-.031,hi+.058,r-.059,r+.058,tone(roofBlue,.78+rnd()*.28));
  for(const v of [xa,xb])rock(v,hi-.020,r,.096,.114,tone(roofBlue,.92),8);
  geometryFrame=null;
 }
 houses.forEach(house);
 // Stone border and clustered blossoms produce readable silhouettes with shared collision.
 box(planter.x0,planter.x1,HIGH-.006,HIGH+.078,planter.z0,planter.z1,[93,79,53]);
 for(let i=0;i<7;i++){
  const x=mix(planter.x0,planter.x1,i/7);
  for(const z of [planter.z0,planter.z1])rock(x,HIGH-.014,z,.112,.184,tone(brick,.86+rnd()*.30),6);
 }
 for(let i=0;i<37;i++){
  const x=mix(planter.x0+.04,planter.x1-.03,rnd()),z=mix(planter.z0+.06,planter.z1-.06,rnd()),d=.09+rnd()*.34;
  tri([x-.027,HIGH+.035,z],[x+.023,HIGH+.035,z],[x+.021,HIGH+d,z+.024],grass);
  rock(x+.01,HIGH+d-.072,z,.041+rnd()*.039,.121,blend([171,75,105],[248,186,169],rnd()*.81),5);
 }
 function fork(a,b,r,col){
  const dx=b[0]-a[0],dz=b[2]-a[2],theta=Math.atan2(dz,dx);
  for(let i=0;i<6;i++){
   const p=theta+i*Math.PI/3,q2=theta+(i+1)*Math.PI/3;
   const pt=(v,f,c)=>[c[0]+Math.cos(v)*r*f,c[1],c[2]+Math.sin(v)*r*f];
   q(pt(p,1,a),pt(q2,1,a),pt(q2,.56,b),pt(p,.56,b),tone(col,.76+rnd()*.30));
  }
 }
 for(const tr of treePositions){
  const {x,z,y,sz,sakura}=tr,c=[83,62,42],p0=[x,y,z],p1=[x-.20*sz,y+.52*sz,z-.065*sz],p2=[x+.068*sz,y+.78*sz,z-.085*sz];
  fork(p0,p1,sz*.076,c);fork(p1,p2,sz*.044,c);
  for(let i=0;i<(sakura?12:8);i++){
   const a=i*2.4,p=.14+.31*rnd(),q2=[x+Math.cos(a)*sz*p,y+sz*(.49+.32*rnd()),z+Math.sin(a)*sz*p];
   fork(i%2?p1:p2,q2,sz*.022,c);
   for(let j=0;j<(sakura?8:6);j++){
    const xx=q2[0]+(rnd()-.5)*sz*.37,zz=q2[2]+(rnd()-.5)*sz*.33,h=q2[1]-.04+rnd()*sz*.095;
    const col=sakura?blend([176,96,115],[242,168,174],.38+rnd()*.63):blend([63,91,44],[116,143,64],.33+rnd()*.52);
    rock(xx,h,zz,sz*(.067+rnd()*(sakura?.115:.093)),sz*(.062+rnd()*.057),col,7);
   }
  }
 }
 // Low leaves at the rock seams silhouette the terrace without clogging the path.
 for(const side of [-1,1])for(let i=0;i<147;i++){
  const z=-7.2+rnd()*15.8,edge=bank(side,z),x=edge+side*(.12+rnd()*.63);
  const h=bankHeight(side,x,z),k=.065+rnd()*.138;
  if(lanes(x,z)<.82||houses.some(v=>houseHit(v,x,z,.26)))continue;
  for(let j=0;j<6;j++){
   const a=j*1.08+rnd()*.43,g=k*(.44+rnd()*.71),u=Math.cos(a),v=Math.sin(a);
   tri([x-v*k*.18,h+.009,z+u*k*.18],[x+v*k*.18,h+.009,z-u*k*.18],[x+u*g,h+g*.77,z+v*g],tone(blend(moss,grass,rnd()),.77+rnd()*.54));
  }
 }
 // Large boulders behind the village edge, not at authored waypoints.
 for(let i=0;i<97;i++){
  const side=i%2?-1:1,z=-10.9+rnd()*3.9,x=bank(side,z)+side*(.41+rnd()*4.1);
  const y=bankHeight(side,x,z);
  rock(x,y-.069,z,.28+rnd()*.73,.39+rnd()*(z<-9?2.01:1.24),blend(brick,moss,.20+rnd()*.56),7);
 }
 for(const [x,z,y,s] of [[-7.0,5.86,LOW,.82],[-5.73,5.68,LOW,.71],[-4.9,5.77,LOW,.57],[6.74,5.05,LOW,.83],[5.80,5.04,LOW,.49],[-8.4,.89,LOW,.44]]){
  rock(x,y,z,s,s*.72,blend(brick,moss,.30),8);
 }
 return new Float32Array(out);
}

export function color(src,depth,w,h,{right:r,up:u,depth:d,s,ox,oy},faces,sun){
 const out=new Uint8Array(src.length);
 for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
  const i=iy*w+ix,k=i*4,q=i*3,dp=depth[i],du=(oy-iy-.5)/s,dr=(ix+.5-ox)/s;
  if(!Number.isFinite(dp)){out.set([60,87,69,255],k);continue;}
  const x=dr*r[0]+du*u[0]+dp*d[0],y=du*u[1]+dp*d[1],z=dr*r[2]+du*u[2]+dp*d[2];
  const a=faces[q],lit=smooth((a-.048)/.81)*(a>.05?sun(x,y,z,a,faces[q+1],faces[q+2]):0);
  const R=src[k],G=src[k+1],B=src[k+2],noise=Math.sin(x*47+y*39-z*46)*1.9+Math.sin(z*31+x*27+y*13)*1.4;
  let v;
  if(R<42&&G>R+33&&B>G+12&&Math.abs(y-WATER)<.04){
   const b=river(z),edge=clamp((Math.abs(x-b.x)/b.w-.24)/.74),bump=Math.sin(z*14+x*17+Math.cos(x*6.5-z*8))*Math.sin(x*15-z*24);
   const fleck=smooth((bump-.48)/.44)*(.42+edge*.45);
   v=blend(blend([17,57,69],[54,121,104],edge*.72),[131,180,150],fleck*(.26+.29*lit));
  }else{
   const m=.56+.09*a,air=smooth((-z-3.9)/13)*.29;
   v=blend([R*(m+lit*.65)+5+lit*18,G*(m+lit*.60)+8+lit*13,B*(m+lit*.45)+13+lit*8],[124,143,116],air);
  }
  const vignette=1-.17*smooth(((ix/w-.5)**2+(iy/h-.54)**2)*2.5);
  for(let c=0;c<3;c++)out[k+c]=255*clamp((v[c]+noise)*vignette/255);
  out[k+3]=255;
 }
 return out;
}
