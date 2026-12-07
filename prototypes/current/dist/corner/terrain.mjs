import {ranges,UPPER,TURN,tour} from './model.mjs?v=contact';
const rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
const tone=(c,k)=>c.map(v=>Math.min(255,Math.round(v*k)));
const C={grass:rgb('8c9364'),earth:rgb('b6a17b'),soil:rgb('655844'),mortar:rgb('4d544d'),stone:rgb('969383'),dark:rgb('614732'),wood:rgb('966a47'),wall:rgb('dfcda3'),roof:rgb('4c6662'),trim:rgb('6e8275'),ink:rgb('2e4643'),cloth:rgb('914b3c'),paper:rgb('f0d4a3')};
export function roofFor(h){
 const lo=h.y+(h.awning?1.76:1.57);
 const {x0,x1,z0,z1}=h.body;
 const ridge=h.z, high=lo+(h.awning?.86:.68);
 const za=z0-.26, zb=h.eaves?.z1??z1+.34, front=h.eaves?h.y+1.96:lo;
 const overhang=h.eaves ? .23 : .32;
 const yAt=z=>z<=ridge
  ? lo+(high-lo)*(z-za)/(ridge-za)
  : high+(front-high)*(z-ridge)/(zb-ridge);
 return {lo,x0:x0-overhang,x1:x1+overhang,za,zb,ridge,high,front,yAt};
}
export function canopyFor(h){
 if(!h.eaves)return null;
 const r=roofFor(h);
 // Only the portion beyond the walls is shown as the walk-under eave.
 const z0=h.body.z1,z1=r.zb, y0=r.yAt(z0),y1=r.front;
 return {x0:r.x0,x1:r.x1,z0,z1,y0,y1,lip:y1-.076};
}
export function geometry(world){
 let seed=54366;const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const vertices=[];
 const v=(p,c)=>vertices.push(...p,...c);
 const tri=(p,c)=>p.forEach(x=>v(x,c));
 const q=(p,c)=>{tri([p[0],p[1],p[2]],c);tri([p[0],p[2],p[3]],c);};
 const top=(x0,x1,z0,z1,y,col)=>q([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],col);
 function box(x0,x1,y0,y1,z0,z1,c){
   top(x0,x1,z0,z1,y1,tone(c,1.08));
   q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],tone(c,.90));
   q([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],tone(c,.73));
   q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],tone(c,.78));
   q([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],tone(c,.95));
 }
 function block(r,y0,y1,c){box(r.x0,r.x1,y0,y1,r.z0,r.z1,c);}
 // Staggered courses, with irregular sizes and two chiselled edges per block.
 function wall(axis,line,from,to,height){
   const rows=Math.ceil(height/.28),h=height/rows;
   for(let j=0;j<rows;j++)for(let a=from,b;a<to-.035;a=b){
     b=Math.min(to,a+(j%2&&a===from?.32:.44)+rnd()*.32);
     const c=tone(C.stone,.77+rnd()*.27),p=.029+rnd()*.03,y=j*h+.011,hi=(j+1)*h-.02;
     const rock=[c, tone(c,.99),tone(c,1.025),tone(c,.95)][(j+Math.floor(a*8)+64)%4];
     if(axis==='x')box(line-p,line+p,y,hi,a+.013,b-.013,rock);
     else box(a+.013,b-.013,y,hi,line-p,line+p,rock);
     const face=(u,yy,dd)=>axis==='x'?[line-p-dd,yy,u]:[u,yy,line+p+dd];
     if(b-a>.17){
       const x=a+.024,w=b-.023,jig=.022+(Math.floor(a*53+j*7)&3)*.006;
       q([face(x,hi-.013,.0007),face(w-jig,hi-.013,.0007),face(w-.01,hi-.032,.0007),face(x+.012,hi-.038,.0007)],tone(rock,axis==='x'?.91:1.00));
       q([face(x+.012,y+.013,.0007),face(w-.015,y+.02,.0007),face(w-jig,y+.043,.0007),face(x+.022,y+.038,.0007)],tone(rock,axis==='x'?.71:.80));
     }
   }
 }
 // Clay tile strips are a single shared roof mesh, not an overlay on the camera.
 function tiled(x0,x1,z0,z1,y0,y1,base,rows){
   const cols=Math.ceil((x1-x0)/.207),dx=(x1-x0)/cols;
   const p=(x,t,lift=0)=>[x,y0+(y1-y0)*t+lift,z0+(z1-z0)*t];
   q([p(x0,0),p(x1,0),p(x1,1),p(x0,1)],tone(base,.80));
   for(let j=0;j<rows;j++){
     const a=j/rows,b=(j+1)/rows;
     for(let i=0;i<=cols;i++){
       const left=x0+(i-(j%2)*.5)*dx,right=left+dx;
       const x=Math.max(x0,left+.007),u=Math.min(x1,right-.007);
       if(u-x<.028)continue;
       const v=x+(u-x)*.24, t=(i*19+j*37+i*j*3)%11;
       const c=tone(base,.96+(t-5)*.019);
       q([p(x,a+.001,.004),p(v,a+.001,.018),p(v,b-.009,.018),p(x,b-.009,.004)],tone(c,1.15));
       q([p(v,a+.001,.018),p(u,a+.001,.005),p(u,b-.009,.005),p(v,b-.009,.018)],c);
       const mid=(y1>y0?a:b),inner=mid+(y1>y0?.009:-.009);
       q([p(x,mid,.017),p(u,mid,.016),p(u,inner,.017),p(x,inner,.018)],tone(c,.71));
     }
   }
 }
 // The stair structure is the same masonry as the retaining wall.
 function stairMasonry(axis,line,from,to,height,faceSign){
  const c=tone(C.stone,axis==='x'?(faceSign<0?.78:.95):(faceSign<0?.73:.90));
  const f=(u,y)=>axis==='x'?[line+faceSign*.001,y,u]:[u,y,line+faceSign*.001];
  for(let j=0;j*.257<height-.075;j++){
   const y=j*.257+.012,top=Math.min(height-.036,(j+1)*.257-.007);
   if(top-y<.035)break;
   const phase=(j%2)*.229, len=.458;
   for(let n=Math.floor((from-phase)/len);n*len+phase<to;n++){
    const start=Math.max(from,n*len+phase),end=Math.min(to,(n+1)*len+phase);
    if(end-start<.026)continue;
    const hi=Math.min(to,end-.008);
    const col=tone(c,1.03+((n*13+j*7+128)%7-3)*.027);
    q([f(start+.008,y),f(hi,y),f(hi,top),f(start+.008,top)],col);
    q([f(start+.012,top-.024),f(hi,top-.024),f(hi,top),f(start+.012,top)],tone(col,1.11));
   }
  }
 }
 const g=ranges.ground,t=ranges.terrace,ap=ranges.apron,a=ranges.flightA,b=ranges.flightB,ld=ranges.landing;
 block(g,-.34,0,C.grass);top(-5.64,5.72,-3.5,4.97,.006,C.earth);
 for(const r of [t,ap]){
   block(r,-.01,UPPER,C.mortar);top(r.x0,r.x1,r.z0,r.z1,UPPER+.003,C.grass);
 }
 wall('z',t.z1,t.x0,-.84,UPPER);
 wall('x',t.x0,t.z0,t.z1,UPPER);
 wall('z',ap.z1,ap.x0,ap.x1,UPPER);
 wall('x',ap.x1,ap.z0,ap.z1,UPPER);
 wall('x',ap.x0,1.0,ap.z1,UPPER);
 top(-.829,5.87,.46,2.135,UPPER+.008,C.earth);
 top(-5.9,5.89,-4.61,-3.12,UPPER+.009,tone(C.earth,.94));
 top(world.alley.x0,world.alley.x1,-3.25,.56,UPPER+.012,tone(C.earth,.86));
 for(let i=0;i<7;i++){
   const z=a.z1-(a.z1-a.z0)*(i+1)/7,h=TURN*(i+1)/7,d=(a.z1-a.z0)/7,c=tone(C.stone,1.01+rnd()*.16);
   box(a.x0,a.x1,0,h,z,z+d-.003,tone(c,.86));
   stairMasonry('x',a.x0,z,z+d-.004,h,-1);
   stairMasonry('x',a.x1,z,z+d-.004,h,1);
   box(a.x0-.018,a.x1+.012,h-.042,h+.004,z+d-.043,z+d+.008,tone(c,1.12));
 }
 block(ld,0,TURN,tone(C.stone,.88));
 stairMasonry('x',ld.x0,ld.z0,ld.z1,TURN,-1);
 stairMasonry('z',ld.z1,ld.x0,ld.x1,TURN,1);
 top(ld.x0+.01,ld.x1-.01,ld.z0+.02,ld.z1-.01,TURN+.003,tone(C.stone,1.18));
 for(let i=0;i<10;i++){
   const d=(b.x1-b.x0)/10,x=b.x0+i*d,h=TURN+(UPPER-TURN)*(i+1)/10,c=tone(C.stone,1+rnd()*.14);
   box(x,x+d-.002,0,h,b.z0,b.z1,tone(c,.86));
   stairMasonry('z',b.z1,x,x+d-.003,h,1);
   stairMasonry('z',b.z0,x,x+d-.003,h,-1);
   box(x-.008,x+.045,h-.041,h+.004,b.z0-.012,b.z1+.014,tone(c,1.13));
 }
 // Stepping stones and low ground marks. They aren't obstacles.
 for(let i=0;i<27;i++){
   const x=-4.58+i*.36,z=3.42+(rnd()-.5)*.48;
   if(x<a.x1&&x>a.x0)continue;
   box(x,x+.25+rnd()*.10,.01,.022,z,z+.16+rnd()*.18,tone(C.stone,.97+rnd()*.19));
 }
 for(let i=0;i<15;i++){
   const x=-.64+i*.44,z=1.64+(rnd()-.5)*.21;
   box(x,x+.30,UPPER+.012,UPPER+.020,z,z+.27,tone(C.stone,1+rnd()*.2));
 }
 for(let i=0;i<9;i++){
   const x=world.aisle-.14+(rnd()-.5)*.14,z=-2.88+i*.38;
   box(x,x+.27,UPPER+.014,UPPER+.023,z,z+.27,tone(C.stone,.99+rnd()*.12));
 }
 function house(h){
  const {x0,x1,z0,z1}=h.body,{x,z,y,w}=h;
  const r=roofFor(h),{lo,high,za,zb,front}=r,xa=r.x0,xb=r.x1;
  const base=y+.11,paint=tone(C.wall,h.style?.89:1);
  box(x0,x1,y,base,z0,z1,tone(C.stone,.91));
  box(x0,x1,base,lo,z0,z1,paint);
  for(const px of [x0,x0+w*.25,x0+w*.75,x1])box(px-.035,px+.035,base,lo,z1,z1+.025,C.dark);
  for(const py of [base+.025,lo-.13])box(x0,x1,py,py+.06,z1,z1+.046,C.dark);
  for(const px of [x-w*.28,x+w*.27]){
   const ww=Math.min(.54,w*.25),yy=base+.64;
   box(px-ww/2,px+ww/2,yy,yy+.57,z1+.027,z1+.05,C.dark);
   box(px-ww*.43,px+ww*.43,yy+.065,yy+.505,z1+.051,z1+.058,C.paper);
   for(let k=1;k<5;k++){const xx=px-ww*.43+k*ww*.172;box(xx,xx+.019,yy+.065,yy+.506,z1+.059,z1+.066,C.wood);}
   box(px-ww*.45,px+ww*.45,yy+.257,yy+.284,z1+.06,z1+.068,C.wood);
  }
  box(x-.36,x+.35,base-.027,base+1.32,z1+.026,z1+.063,C.dark);
  box(x-.302,x+.296,base+.014,base+1.241,z1+.066,z1+.074,tone(C.wood,.87));
  for(let i=1;i<7;i++){const xx=x-.302+i*.084;box(xx,xx+.014,base+.02,base+1.23,z1+.075,z1+.082,tone(C.dark,.92));}
  box(x+.15,x+.194,base+.51,base+.555,z1+.083,z1+.109,rgb('c6a363'));
  // Each roof face has one gradient running from ridge all the way to fascia.
  // The former shop canopy crossed the main slope at a different angle.
  for(const [a,b,bottom,up,k] of [[za,z,lo,high,.81],[z,zb,high,front,1]]){
    tiled(xa,xb,a,b,bottom,up,tone(C.roof,(h.style?1.08:1)*k),Math.round((b-a)/.179));
    for(const [xx,c] of [[xa,tone(C.ink,.90)],[xb,C.ink]]){
     q([[xx,bottom-.056,a],[xx,up-.056,b],[xx,up+.006,b],[xx,bottom+.006,a]],c);
    }
  }
  for(const [edge,k] of [[z0,.83],[z1,1]]){
   const top=r.yAt(edge)-.045;
   q([[x0,lo,edge],[x1,lo,edge],[x1,top,edge],[x0,top,edge]],tone(paint,k));
   box(x0,x1,top-.06,top,edge-.022,edge+.022,C.dark);
  }
  // Side framing gives the turn around the shop some architectural depth.
  for(const xx of [x0,x1]){
    const side=xx===x0?-1:1, c=tone(C.dark,side<0?.85:.95);
    const sideBox=(a,b,yl,yh,col)=>box(Math.min(xx,xx+.018*side),Math.max(xx,xx+.018*side),yl,yh,a,b,col);
    for(const pt of [z0+.035,z0+h.l*.45,z1-.035])sideBox(pt-.028,pt+.028,base,lo,c);
    sideBox(z0,z1,lo-.15,lo-.067,c);
    sideBox(z0,z1,base,base+.145,tone(C.wood,.73));
    // The gable is at the wall, not a vertical curtain at the overhanging tile edge.
    const xg=xx+.010*side;
    for(const [a,b] of [[z0,z],[z,z1]]){
      q([[xg,lo,a],[xg,lo,b],[xg,r.yAt(b)-.05,b],[xg,r.yAt(a)-.05,a]],tone(paint,side<0?.72:.86));
      q([[xg+.001*side,r.yAt(a)-.102,a],[xg+.001*side,r.yAt(b)-.102,b],[xg+.001*side,r.yAt(b)-.042,b],[xg+.001*side,r.yAt(a)-.042,a]],c);
    }
    sideBox(z-.025,z+.025,lo,r.yAt(z)-.08,c);
    const wz=z0+h.l*.23;
    sideBox(wz-.20,wz+.20,base+.66,base+1.08,c);
    const xp=xx+.019*side;
    q([[xp,base+.696,wz-.16],[xp,base+1.041,wz-.16],[xp,base+1.041,wz+.16],[xp,base+.696,wz+.16]],tone(C.paper,side<0?.63:.76));
    for(let j=-1;j<=1;j++)q([[xp+.001*side,base+.695,wz+j*.078-.008],[xp+.001*side,base+1.043,wz+j*.078-.008],[xp+.001*side,base+1.043,wz+j*.078+.008],[xp+.001*side,base+.695,wz+j*.078+.008]],c);
  }
  box(xa-.024,xb+.028,high-.04,high+.032,z-.045,z+.049,C.ink);
  box(xa-.013,xb+.015,lo-.071,lo+.009,za-.008,za+.036,C.ink);
  box(xa-.013,xb+.015,front-.076,front+.014,zb-.034,zb+.019,h.eaves?C.dark:C.ink);
  if(h.eaves){
   const e=canopyFor(h),f1=e.y1;
   for(const post of h.posts){
    const postTop=r.yAt((post.z0+post.z1)*.5)-.038;
    block(post,y,postTop,tone(C.wood,.92));
    box(post.x0-.028,post.x1+.028,postTop-.056,postTop+.015,post.z0-.014,post.z1+.014,C.dark);
   }
   for(let i=0;i<3;i++){
    const a=x-.51+i*.35;
    q([[a,f1-.01,e.z1-.007],[a+.335,f1-.01,e.z1-.007],[a+.329,f1-.24-(i===1?.032:0),e.z1+.024],[a+.004,f1-.22,e.z1+.024]],tone(C.cloth,.95+i*.05));
    if(i===1){
     // Five-petal shop mark follows the hanging cloth, with no added collision.
     const mid=a+.165, y=f1-.116;
     for(let j=0;j<5;j++){
      const a=j*Math.PI*2/5,r=.031,u=mid+Math.sin(a)*r,v=y+Math.cos(a)*r, d=.016;
      const point=(x,y)=>[x,y,e.z1-.007+(f1-.01-y)*.119+.003];
      q([point(u-d,v),point(u,v+d),point(u+d,v),point(u,v-d)],tone(C.paper,.93));
     }
    }
   }
  }
 }
 world.houses.forEach(house);
 function lantern(x,z,y){
   box(x-.12,x+.12,y,y+.08,z-.11,z+.11,C.stone);
   box(x-.057,x+.057,y+.075,y+.53,z-.054,z+.054,tone(C.stone,.96));
   box(x-.143,x+.143,y+.52,y+.76,z-.135,z+.135,C.dark);
   box(x-.085,x+.085,y+.58,y+.71,z+.134,z+.150,C.paper);
   box(x-.19,x+.19,y+.75,y+.81,z-.17,z+.17,tone(C.stone,1.1));
 }
 for(const {x,z,y} of world.lamps)lantern(x,z,y);
 // Low planting is cosmetic. Stone lanterns use the same position records as their collision bases.
 for(const [x,z,y] of [[-5.8,4.83,0],[5.67,4.35,0],[5.61,-4.09,UPPER],[-5.61,-.69,UPPER],[-5.9,-4.09,UPPER],[3.35,4.45,0]]){
  for(let i=0;i<19;i++){
   const xx=x+(rnd()-.5)*.77,zz=z+(rnd()-.5)*.46,w=.025+rnd()*.074;
   const c=i%5===0?rgb('a87470'):i%7===0?rgb('cec48e'):rgb('6f8559');
   box(xx-w,xx+w,y,y+.049+rnd()*.085,zz-w,zz+w,tone(c,.78+rnd()*.5));
  }
  for(let i=0;i<8;i++){const xx=x+(rnd()-.5)*.84,zz=z+(rnd()-.5)*.56;box(xx-.029,xx+.029,y+.10,y+.15,zz-.029,zz+.029,i%2?rgb('dca59a'):rgb('ba827d'));}
 }
 return new Float32Array(vertices);
}
export function marks(world){
 const lines=[];
 const line=(a,b,col)=>lines.push({a,b,col});
 for(const s of world.solids){
   const pts=[[s.x0,s.y0+.032,s.z0],[s.x1,s.y0+.032,s.z0],[s.x1,s.y0+.032,s.z1],[s.x0,s.y0+.032,s.z1]];
   pts.forEach((p,i)=>line(p,pts[(i+1)%4],'#ffbd74'));
 }
 const e=canopyFor(world.shop);
 const roof=[[e.x0,e.y0+.01,e.z0],[e.x1,e.y0+.01,e.z0],[e.x1,e.y1+.01,e.z1],[e.x0,e.y1+.01,e.z1]];
 roof.forEach((p,i)=>line(p,roof[(i+1)%4],'#9ee2df'));
 const route=tour(world);
 for(let i=1;i<route.length;i++){
   const lift=(v,i)=>[v[0],([0,.94,2,2,2,2,2,2,2][i]),v[1]];
   line(lift(route[i-1],i-1),lift(route[i],i),'rgba(179,224,154,.68)');
 }
 return lines;
}
