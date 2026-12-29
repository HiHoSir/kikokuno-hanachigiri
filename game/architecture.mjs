import {SAWANE_LEFT,SAWANE_PARTITION,SAWANE_PORCH,SAWANE_OPENINGS,SAWANE_PRIMARY_APRON,SAWANE_SIDE_WINDOWS,SAWANE_REAR} from './sawane-house-layout.mjs?v=sawaneEngawa1';
import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
const C=s=>new T.Color(s);
const v=a=>new T.Vector3(...a);
const wood=Object.freeze({deep:0x483426,rail:0x624638,old:0x795641,mid:0x916947,lit:0xb48554,flax:0xb39a63,darkflax:0x7e6744,paper:0xf0dbab,plaster:0xd9c798,inside:0x4e3c2f});
const V=(x,y,z)=>[x,y,z];
function collection(name){return {name,p:[],c:[]};}
function face(m,a,b,c,color){m.p.push(...a,...b,...c);const co=color?.isColor?color:C(color);for(let i=0;i<3;i++)m.c.push(co.r,co.g,co.b);}
function quad(m,a,b,c,d,color){face(m,a,b,c,color);face(m,a,c,d,color);}
function cube(m,x,y,z,w,h,d,c){
 if(Math.min(w,h,d)<=.001)return;
 const a=V(x-w/2,y-h/2,z-d/2),b=V(x+w/2,y-h/2,z-d/2),ct=V(x+w/2,y-h/2,z+d/2),e=V(x-w/2,y-h/2,z+d/2);
 const A=V(a[0],y+h/2,a[2]),B=V(b[0],y+h/2,b[2]),D=V(ct[0],y+h/2,ct[2]),E=V(e[0],y+h/2,e[2]);
 quad(m,a,b,ct,e,C(c).multiplyScalar(.67));quad(m,A,E,D,B,C(c).multiplyScalar(1.11));
 quad(m,e,ct,D,E,c);quad(m,b,a,A,B,C(c).multiplyScalar(.79));
 quad(m,a,e,E,A,C(c).multiplyScalar(.91));quad(m,ct,b,B,D,C(c).multiplyScalar(.84));
}
function beam(m,a,b,w,d,c){
 const axis=v(b).sub(v(a)),len=axis.length(),up=axis.clone().normalize(),ref=Math.abs(up.z)>.91?new T.Vector3(0,1,0):new T.Vector3(0,0,1);
 const ux=new T.Vector3().crossVectors(up,ref).normalize().multiplyScalar(w/2),uz=new T.Vector3().crossVectors(up,ux).normalize().multiplyScalar(d/2);
 if(!len)return;
 const ring=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>v(p).addScaledVector(ux,i).addScaledVector(uz,j).toArray());
 const A=ring(a),B=ring(b);
 for(let k=0;k<4;k++){const l=(k+1)%4;quad(m,A[k],A[l],B[l],B[k],C(c).multiplyScalar([1.04,.85,.78,.95][k]));}
 quad(m,...A,c);quad(m,...B,c);
}
function drum(m,center,layers,n,caps=true,axis='y'){
 const [x,y,z]=center, rings=layers.map(([h,r])=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return axis==='y'?[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]:[x+Math.cos(a)*r,y+Math.sin(a)*r,z+h];}));
 for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const k=(i+1)%n,col=C(layers[j][2]).multiplyScalar((i%3===0?1.02:.95)+.012*(i%5));quad(m,rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i],col);}
 if(caps)for(const j of [0,rings.length-1]){
  const p=axis==='y'?[x,y+layers[j][0],z]:[x,y,z+layers[j][0]];
  for(let i=0;i<n;i++)face(m,p,rings[j][i],rings[j][(i+1)%n],layers[j][2]);
 }
}
function pane(m,kind,x,y,z,w,h){
 const frame=kind==='shoji'?wood.rail:wood.deep,half=w*.5;
 cube(m,x,y,z,w,h,.055,kind==='shoji'?wood.paper:wood.old);
 for(const k of [-1,1]){
  cube(m,x+k*(half-.027),y,z+.042,.058,h,.075,frame);
  cube(m,x,y+k*(h*.5-.026),z+.042,w,.064,.075,frame);
 }
 const cols=kind==='shoji'?5:6;
 for(let i=1;i<cols;i++)cube(m,x-half+w*i/cols,y,z+.038,kind==='shoji'?.027:.019,h-.089,.043,kind==='shoji'?wood.old:0x684c36);
 if(kind==='shoji'){
  for(let i=1;i<5;i++)cube(m,x,y-h*.5+h*i/5,z+.040,w-.08,.025,.038,wood.old);
  cube(m,x,y-h*.34,z+.038,w-.062,h*.25,.050,0x9f7953);
  cube(m,x-half+.129,y-h*.08,z+.074,.065,.107,.025,wood.deep);
 }else{
  for(const k of [-.27,.29])cube(m,x,y+h*k,z+.059,w-.11,.055,.035,wood.mid);
  cube(m,x+half-.135,y,z+.083,.045,.103,.044,0xb38a58);
 }
}
function cottageRoof(b,j,c,x,y,z,w,d,h){
 const M=w*.5+.50,L=d*.5+.68,levels=[0,.10,.24,.40,.56,.71,.84,.94,1];
 const core=[0x887242,0x967b49,0x9d8250,0xa48a56,0xab915e,0xb19a66,0xb9a36d,0xc0a771];
 const trims=[0x8d7443,0xa0834b,0xa68a51,0xae9259,0xb39b61,0xb9a266,0xc3a879,0xcab180];
 const factory=(u,t,sg,de=0)=>{
  const half=M*(1-.385*t); const short=L*(1-t);
  const bump=.033*Math.sin(u*13+t*8)+.022*Math.cos(u*27-t*16);
  const height=h*(.64*t+.36*t**1.55)+.07*(1-t)*u**8+bump*(1-t*.63);
  return [x+u*half,y+height+de,z+sg*short];
 };
 for(const side of [-1,1]){
  for(let r=0;r<levels.length-1;r++){
   const t=levels[r],t1=levels[r+1],seg=24;
   for(let k=0;k<seg;k++){
    const a=k*2/seg-1,e=(k+1)*2/seg-1;
    const color=C(core[r]).multiplyScalar((side<0?.85:1)*(.97+.032*Math.cos(k*1.3+r*.7)));
    quad(b,factory(a,t,side),factory(e,t,side),factory(e,t1,side),factory(a,t1,side),color);
    // Overlapping thatch courses are real small wedges, not painted lines.
    const foot=t+.010+.009*Math.sin(k*4.3+r),top=Math.min(t1-.007,t+.061);
    const lowA=factory(a,foot,side,.022),lowB=factory(e,foot,side,.024),highA=factory(a,top,side,.009),highB=factory(e,top,side,.012);
    quad(c,lowA,lowB,highB,highA,C(trims[r]).multiplyScalar((side<0?.87:1)*(.91+.10*Math.cos(k*1.963+r*.57))));
    quad(c,factory(a,foot,side,-.012),factory(e,foot,side,-.012),lowB,lowA,0x705733);
    if(r%2===0&&side===1&&k%3===1){
     const s=a+.016*Math.sin(k*.31);
     const n=factory(s,foot,side,.025),p=factory(s+.028,foot,side,.024),q=factory(s+.018,top+.029,side,.026);
     face(c,n,p,q,C(0xc8af75).multiplyScalar(.91+.09*Math.cos(k*3.1)));
    }
   }
  }
  for(let i=0;i<25;i++){
   const a=i/12.5-1,b0=(i+1)/12.5-1, A=factory(a,0,side,.012),B=factory(b0,0,side,.012);
   const A2=[A[0],A[1]-.143-.035*Math.sin(i),A[2]+side*.045], B2=[B[0],B[1]-.143+.02*Math.cos(i),B[2]+side*.045];
   quad(c,A2,B2,B,A,[0x75603b,0x826844,0x8b7146,0x795e3a][i%4]);
   quad(b,A2,B2,[B[0],y-.12,z+side*(L-.39)],[A[0],y-.12,z+side*(L-.39)],0x51432d);
   if(i%2===0){
    beam(j,[A[0]*.95+x*.05,y-.188,z+side*(d*.5-.02)],[A[0],A[1]-.153,A[2]+side*.059],.092,.11,wood.deep);
   }
  }
 }
 for(const hip of [-1,1])for(let r=0;r<levels.length-1;r++){
  const a=levels[r],b0=levels[r+1],left=factory(hip,a,-1),right=factory(hip,a,1),front=factory(hip,b0,1),back=factory(hip,b0,-1);
  if(r===levels.length-2){face(b,left,right,front,C(core[r]).multiplyScalar(.82));}
  else quad(b,left,right,front,back,C(core[r]).multiplyScalar(.83));
  {const lo=left.slice(),hi=right.slice();lo[0]+=hip*.052;hi[0]+=hip*.052;beam(c,lo,hi,.056,.102,C(trims[r]).multiplyScalar(.84).getHex());}
 }
 // Raised moss on the damp roof shoulder, restricted to connected irregular patches.
 for(const [side,px,py,mass] of [[1,-.64,.70,.15],[1,.49,.34,.12],[1,.69,.45,.10],[-1,-.34,.51,.13]]){
  for(let j=0;j<37;j++){
   const a=j*2.39996,r=Math.sqrt(j/37),u=px+Math.cos(a)*mass*r,t=py+Math.sin(a)*mass*.63*r,v0=.014+.017*Math.sin(j*2.1)**2;
   const a0=factory(u-v0,t,side,.019),a1=factory(u+v0,t-.012,side,.023),a2=factory(u+v0*.62,t+.022,side,.026),a3=factory(u-v0*.55,t+.016,side,.02);
   if(Math.sin(j*2.641)>-.8)quad(c,a0,a1,a2,a3,[0x798252,0x848754,0x919455,0x697848][j%4]);
  }
 }
 const crown=M*.617;
 beam(c,[x-crown-.12,y+h+.064,z],[x+crown+.12,y+h+.064,z],.17,.26,0x6f5833);
 beam(j,[x-crown-.10,y+h+.162,z-.071],[x+crown+.10,y+h+.162,z-.071],.078,.088,0x87724d);
 beam(j,[x-crown-.10,y+h+.162,z+.071],[x+crown+.10,y+h+.162,z+.071],.078,.088,0x876a43);
 for(let i=0;i<8;i++){
  const xx=x-crown*.91+i*crown*1.82/7;
  beam(j,[xx,y+h+.053,z-.31],[xx,y+h+.234,z+.21],.080,.077,0x9a8053);
  beam(j,[xx+.043,y+h+.069,z+.30],[xx+.043,y+h+.225,z-.18],.074,.082,0xaa8b58);
 }
}
function group(lists){
 const g=new T.Group();
 for(const l of lists){
  if(!l.p.length)continue;
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(l.p,3));geo.setAttribute('color',new T.Float32BufferAttribute(l.c,3));geo.computeVertexNormals();
  const m=new T.Mesh(geo,celMaterial({vertexColors:true,side:T.DoubleSide}));m.name=l.name;m.userData.architecture=true;m.castShadow=true;m.receiveShadow=true;g.add(m);
 }
 return g;
}
export function buildFarmhouse(f){
 const roof=collection('thatch-body'),courses=collection('thatch-courses'),join=collection('rafters-and-joinery'),joinery=collection('shoji-and-boards'),frame=collection('porch-and-timber'),props=collection('farm-implements');
 const {b:{x,z,w,d},top:y,front:fz,porch}=f, H=2.31, X=w/2;
 cottageRoof(roof,join,courses,x,y+H,z,w,d,1.96);
 // Timbers are structural: the eave passes through posts, and outer fascia projects beyond the opening.
 for(const sg of [-1,1]){
  if(sg<0)cube(frame,x,y+.13,z+sg*(d*.5),w+.06,.20,.16,wood.deep);cube(frame,x,y+H-.08,z+sg*(d*.5),w+.28,.21,.2,wood.rail);
  if(sg<0)for(const u of [-.485,-.282,-.117,.117,.315,.485])cube(frame,x+w*u,y+H*.5,z+sg*d*.5,.14,H,.145,wood.rail);
  cube(frame,x+sg*X,y+H-.105,z,.154,.18,d+.12,wood.rail);
  // Two real east openings are the approved room's windows. Split each
  // sheet of plaster/weatherboards at their shared z and y bounds rather
  // than pasting decorative shutters over solid walls on both sides.
  const windows=(sg>0?SAWANE_SIDE_WINDOWS:[]).map(w=>({...w,
   a:SAWANE_REAR+w.startCM*.01,b:SAWANE_REAR+w.endCM*.01,
   lo:f.doma+w.sillCM*.01,hi:f.doma+w.topCM*.01
  }));
  const sidePanel=(xc,yc,w0,h0,d0,color)=>{
   const bot=yc-h0/2,top=yc+h0/2,za=z-d0/2,zb=z+d0/2;
   const cuts=[bot,top,...windows.flatMap(w=>[w.lo,w.hi]).filter(v=>v>bot&&v<top)].sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i],mid=(a+b)/2;
    if(b-a<.00001)continue;
    let spans=[[za,zb]];
    for(const w of windows)if(mid>w.lo&&mid<w.hi){
     spans=spans.flatMap(([l,r])=>w.a>=r||w.b<=l?[[l,r]]:[...(w.a>l?[[l,w.a]]:[]),...(w.b<r?[[w.b,r]]:[])]);
    }
    for(const [l,r] of spans)if(r-l>.00001)cube(frame,xc,mid,(l+r)/2,w0,b-a,r-l,color);
   }
  };
  sidePanel(x+sg*X,y+.95,.10,.08,d,wood.rail);
  sidePanel(x+sg*(X-.043),y+1.53,.086,1.22,d-.13,wood.plaster);
  for(let j=0;j<9;j++){
   const h0=y+.16+j*.126;
   const color=[0x987653,0x8f6d50,0x9e7b56,0x98734f,0x856449][j%5];
   sidePanel(x+sg*X,h0,.129,.138,d-.107,color);
  }
  // End supports plus a pier between windows; no full-height post is
  // placed across a paper aperture.
  const posts=windows.length?[z-d*.485,...windows.slice(1).map((w,i)=>(windows[i].b+w.a)/2),z+d*.485]:[-.485,-.162,.195,.485].map(v=>z+d*v);
  for(const zz of posts)cube(frame,x+sg*X,y+1.14,zz,.145,2.23,.15,wood.rail);
  for(const w of windows){
   const xx=x+X,span=w.b-w.a,height=w.hi-w.lo,mid=(w.lo+w.hi)/2,center=(w.a+w.b)/2;
   cube(joinery,xx-.014,mid,center,.045,height,span,0xcab78b);
   for(let i=0;i<=w.columns;i++)cube(joinery,xx+.07,mid,w.a+span*i/w.columns,.086,height,i===0||i===w.columns?.09:.042,wood.mid);
   for(let i=0;i<=w.rows;i++)cube(joinery,xx+.084,w.lo+height*i/w.rows,center,.11,i===0||i===w.rows?.084:.036,span+.09,wood.mid);
   cube(joinery,xx+.108,w.lo,center,.258,.074,span+.14,wood.old);
  }
 }
 // Rear wall and a smaller shutter that remains legible if the player looks around the house.
 for(let j=0;j<9;j++)cube(frame,x,y+.22+j*.206,z-d*.5+.058,w-.09,.212,.084,[wood.old,wood.mid,wood.old,wood.rail][j%4]);
 // Approved plan: left entrance is a ground-level wooden sliding doorway;
 // right living room opens directly through shoji onto the veranda.
 const left=SAWANE_LEFT, right=x+X, ground=f.doma, upper=porch, frontTop=y+H;
 if(y>ground){cube(frame,left,(y+ground)/2,z,.13,y-ground,d,wood.old);cube(frame,(left+SAWANE_PARTITION)/2,(y+ground)/2,z-d*.5,SAWANE_PARTITION-left,y-ground,.13,wood.old);}
 const frontPanel=(a,b,bottom,style='plaster')=>{
  const mid=(a+b)/2,width=b-a;if(width<=0)return;
  if(style==='shoji'){
   const h=1.83;
   pane(joinery,'shoji',mid,upper+h*.5,fz-.035,width,h);
   cube(frame,mid,(frontTop+upper+h)/2,fz-.06,width,Math.max(.04,frontTop-upper-h),.13,wood.plaster);
  }else{
   const h=frontTop-bottom;
   cube(frame,mid,bottom+.38,fz-.04,width,.76,.145,wood.rail);
   cube(frame,mid,bottom+.76+(h-.76)/2,fz-.045,width,h-.76,.13,wood.plaster);
   cube(frame,mid,bottom+.76,fz+.02,width,.078,.13,wood.old);
  }
 };
 const post=(xx,bottom)=>cube(frame,xx,(bottom+frontTop)/2,fz,.135,frontTop-bottom,.15,wood.rail);
 const doorL=left+SAWANE_OPENINGS.primary.left*.01,doorR=left+SAWANE_OPENINGS.primary.right*.01,shojiL=left+SAWANE_OPENINGS.veranda.left*.01,shojiR=left+SAWANE_OPENINGS.veranda.right*.01;
 frontPanel(left,doorL,ground);frontPanel(doorR,SAWANE_PARTITION,ground);frontPanel(SAWANE_PARTITION,shojiL,y);
 frontPanel(shojiR,left+4.84,y);frontPanel(left+4.84,left+6.08,y,'shoji');
 frontPanel(left+6.08,left+6.18,y);frontPanel(left+6.18,left+7.48,y,'shoji');frontPanel(left+7.48,right,y);
 for(const xx of [left,doorL,doorR,SAWANE_PARTITION,shojiL,shojiR,left+4.84,left+6.08,left+6.18,left+7.48,right])post(xx,xx<SAWANE_PARTITION?ground:y);
 // A timber sliding-door track extends over the stowed wooden leaf.
 // The doorway itself remains the full 118 cm; the compact-earth floor
 // continues into a recessed, lit-by-the-doorway section of the doma.
 const doorHeight=2.04;
 const railL=left+.06,railR=doorR+.065,railMid=(railL+railR)/2,railSpan=railR-railL;
 cube(joinery,railMid,ground+doorHeight+.035,fz+.006,railSpan,.125,.22,wood.deep);
 cube(joinery,railMid,ground+doorHeight-.018,fz+.084,railSpan,.046,.045,wood.lit);
 cube(joinery,railMid,ground+.019,fz+.054,railSpan,.038,.20,wood.mid);
 for(const offset of [.016,.095])cube(joinery,railMid,ground+.039,fz+offset,railSpan,.014,.024,wood.deep);
 pane(joinery,'board',left+.39,ground+1.01,fz+.082,.56,1.92);
 // The visible recess follows the actual width and depth of the doma,
 // rather than introducing a narrow tunnel or a flat false backing.
 const earthL=left+.12,earthR=SAWANE_PARTITION,back=SAWANE_REAR+.12,depth=fz-back,earthMid=(earthL+earthR)/2,earthW=earthR-earthL;
 cube(frame,earthMid,ground-.029,(fz+back)/2,earthW,.058,depth,0x92836b);
 // The exterior side/rear timber already forms two walls. Fill the
 // remaining inner partition on its real plan spans, leaving the opening
 // between the kitchen and living room at 278–396cm from the rear.
 for(const [a,b] of [[SAWANE_REAR+.12,SAWANE_REAR+2.78],[SAWANE_REAR+3.96,fz-.12]]){
  cube(frame,earthR,ground+1.12,(a+b)/2,.10,2.24,b-a,0xb4a184);
  cube(joinery,earthR-.06,ground+.42,(a+b)/2,.075,.78,b-a,0x896c4e);
  for(const zz of [a+.07,b-.07])cube(joinery,earthR-.07,ground+1.1,zz,.12,2.20,.12,wood.rail);
 }
 // Inside-facing lower rear timber is aligned with the real rear wall.
 for(let i=0;i<5;i++)cube(joinery,earthMid,ground+.10+i*.161,back+.035,earthW,.153,.055,[wood.old,wood.mid,wood.old][i%3]);
 cube(joinery,earthMid,ground+.83,back+.06,earthW,.07,.09,wood.mid);
 // A dark ceiling under the lintel gives depth without a black facade.
 cube(frame,earthMid,ground+doorHeight+.18,(fz+back)/2,earthW,.12,depth,0x726048);
 cube(joinery,(shojiL+shojiR)/2,upper+1.90,fz-.06,shojiR-shojiL,.12,.22,wood.deep);
 cube(joinery,(shojiL+shojiR)/2,upper+.02,fz-.012,shojiR-shojiL,.04,.16,wood.lit);
 // Independent veranda only on the raised living-room side.
 const vx=(SAWANE_PORCH.left+SAWANE_PORCH.right)/2,vw=SAWANE_PORCH.right-SAWANE_PORCH.left;
 const plankDepth=(SAWANE_PORCH.near-SAWANE_PORCH.far)/13;
 for(let i=0;i<13;i++)cube(frame,vx,porch-.053,SAWANE_PORCH.far+(i+.5)*plankDepth,vw,.104,plankDepth-.001,[wood.mid,wood.lit,wood.old,wood.mid][i%4]);
 cube(frame,vx,porch-.093,SAWANE_PORCH.near-.055,vw,.165,.11,wood.rail);
 for(const xx of [SAWANE_PARTITION+.09,8.99,10.45,right-.12]){
  cube(frame,xx,porch-.241,fz+.73,.139,.31,.145,wood.deep);
  cube(frame,xx,porch-.375,fz+.73,.248,.115,.239,0x7c7c68);
 }
 // Continuous overhang across the facade, with the extended veranda
 // under its own deeper timber awning. No new background geometry.
 for(let i=0;i<6;i++){
  const a=fz-.05+i*.165,b0=a+.175,yA=y+1.945-i*.054,yB=yA-.061;
  quad(join,[SAWANE_PARTITION-.10,yA,a],[right+.14,yA,a],[right+.14,yB,b0],[SAWANE_PARTITION-.10,yB,b0],[0x7b694b,0x6b5b42,0x7e6849,0x6c5b42][i%4]);
  quad(join,[SAWANE_PARTITION-.10,yB-.055,b0],[right+.14,yB-.055,b0],[right+.14,yB,b0],[SAWANE_PARTITION-.10,yB,b0],wood.deep);
 }
 for(const xx of [SAWANE_PARTITION+.02,8.90,10.45,right-.04])beam(join,[xx,y+1.93,fz-.048],[xx,y+1.68,fz+.92],.09,.13,wood.rail);
 // Modest stone doorstep at the lower dirt-floor entrance.
 const apron=SAWANE_PRIMARY_APRON;
 const exposedFar=Math.min(apron.near,Math.max(apron.far,f.b.z+f.ez+.02));
 if(apron.near>exposedFar)cube(frame,(apron.left+apron.right)/2,ground-.035,(exposedFar+apron.near)/2,apron.right-apron.left,.07,apron.near-exposedFar,0x867d66);
 // Three-dimensional bucket, woven harvest bowl, a few leaves, and a rake leaning against the post.
 const potX=x-3.54,potZ=fz+.308,potY=ground;
 drum(props,[potX,potY,potZ],[[0,.142,0x7f592f],[.052,.17,0xb18d56],[.25,.185,0xb38a50],[.27,.18,0xd0aa69],[.27,.14,0x8d682e],[.05,.125,0x67512f]],12,false);
 for(const h of [.077,.213])drum(props,[potX,potY+h,potZ],[[0,.185,0x8a734e],[.023,.186,0x977e56]],12,false);
 const bowlX=x+2.12;
 drum(props,[bowlX,porch,fz+.64],[[0,.15,0x8c693e],[.10,.196,0xac8951],[.18,.253,0xb89455],[.219,.260,0xccab64],[.219,.217,0x8f743d],[.05,.14,0x7f693c]],15,false);
 for(let j=0;j<12;j++){const a=j*2.399,r=.056+.142*(j%5)/4,xx=bowlX+r*Math.cos(a),zz=fz+.64+r*Math.sin(a),yy=porch+.202+.024*(j%4);face(props,[xx-.051,yy,zz],[xx+.046,yy+.024,zz+.027],[xx+.012,yy+.083,zz-.028],[0x728042,0x8a9b53,0x9ba963][j%3]);}
 beam(props,[x+3.18,porch+.01,fz+.70],[x+3.40,y+1.540,fz-.018],.040,.040,0xb2905b);
 beam(props,[x+3.01,porch+.127,fz+.74],[x+3.36,porch+.127,fz+.74],.067,.095,0x957748);
 for(let j=0;j<7;j++)beam(props,[x+3.02+j*.051,porch+.12,fz+.76],[x+3.02+j*.051,porch+.025,fz+.83],.022,.025,0x785d3a);
 return group([roof,courses,join,joinery,frame,props]);
}
export function buildMirrorShrine(f){
 const roof=collection('shrine-roof'),frame=collection('shrine-carpentry'),altar=collection('mirror-and-stand'),ties=collection('shimenawa-and-shide');
 const {b:{x,z,w,d},top:y,front:fz}=f,H=1.28,W=w*.5+.275,L=d*.5+.27;
 for(const side of [-1,1]){
  cube(frame,x+side*w*.437,y+H*.5,fz-.064,.135,H,.144,wood.old);
  cube(frame,x+side*w*.420,y+H*.5,z-d*.40,.105,H,.106,wood.rail);
  cube(frame,x+side*w*.396,y+.607,z-.07,.088,1.03,d-.195,0x785946);
  for(let j=0;j<7;j++)cube(frame,x+side*w*.427,y+.14+j*.146,z-.062,.061,.139,d-.18,[0x987758,0x8d6c4c,0x7b5b44][j%3]);
  cube(frame,x+side*w*.42,y+.315,fz-.149,.161,.107,.355,wood.mid);
 }
 cube(frame,x,y+.62,z-d*.415,w*.85,1.06,.10,0x543f32);
 cube(frame,x,y+.105,z,w*.87,.114,d*.81,wood.rail);
 cube(frame,x,y+.14,fz,w*.945,.117,.20,wood.old);
 cube(frame,x,y+1.121,fz,w*.935,.162,.194,wood.mid);
 cube(frame,x,y+1.254,fz,w*1.01,.104,.251,wood.rail);
 for(const side of [-1,1]){
  const xf=x+side*w*.39;cube(frame,xf,y+1.19,fz+.071,.194,.076,.246,wood.lit);
  cube(frame,xf,y+1.066,fz+.036,.153,.063,.153,wood.old);
  // Tiered gabled board roof, front and rear with genuine thickness.
  const frontZ=z+side*L;
  beam(frame,[x-W,y+H,frontZ],[x,y+H+.64,frontZ],.087,.112,wood.deep);
  beam(frame,[x,y+H+.64,frontZ],[x+W,y+H,frontZ],.087,.112,wood.deep);
  for(const k of [-1,1])for(let i=0;i<9;i++){
   const a=i/9,b0=(i+1)/9,xa=x+k*W*(1-a),xb=x+k*W*(1-b0),ya=y+H+.615*a,yb=y+H+.615*b0;
   const co=[0x635d46,0x6d6e53,0x757252,0x6d684d,0x777757,0x7d7758,0x787359,0x888869,0x7a7c62][i];
   quad(roof,[xa,ya,z],[xa,ya,frontZ+.068*side],[xb,yb,frontZ+.068*side],[xb,yb,z],co);
   beam(roof,[xa,ya+.014,z],[xa,ya+.014,frontZ+.076*side],.023,.044,C(co).multiplyScalar(.86).getHex());
  }
  quad(frame,[x-W*.84,y+H,frontZ-.052*side],[x+W*.84,y+H,frontZ-.052*side],[x,y+H+.552,frontZ-.052*side],[x,y+H+.548,frontZ-.052*side],wood.rail);
 }
 beam(roof,[x,y+H+.64,z-L-.17],[x,y+H+.64,z+L+.17],.119,.143,0x69573e);
 // Bronze mirror: separate raised border, bronze face, reflected sky mark and red stand.
 const mz=fz-.23, my=y+.713;
 cube(altar,x,y+.232,mz,.727,.11,.36,0x7e4b35);
 for(const side of [-1,1])cube(altar,x+side*.18,y+.396,mz+.01,.087,.35,.13,0x986642);
 drum(altar,[x,my,mz],[[-.062,.237,0x806135],[.023,.269,0xb69c5c],[.063,.264,0xd0b277],[.071,.226,0x95865a],[.073,.212,0xb0aaa0]],24,true,'z');
 const gleam=[x-.086,my+.085,mz+.076];
 quad(altar,[gleam[0]-.09,gleam[1]-.015,gleam[2]],[gleam[0]+.117,gleam[1]+.022,gleam[2]],[gleam[0]+.060,gleam[1]+.093,gleam[2]],[gleam[0]-.076,gleam[1]+.056,gleam[2]],0xe8dcb7);
 const ropeY=u=>y+1.111-.114*(1-u*u);
 for(let j=0;j<14;j++){
  const a=j/7-1,b0=(j+1)/7-1;
  beam(ties,[x+a*w*.336,ropeY(a),fz+.107],[x+b0*w*.336,ropeY(b0),fz+.107],.049,.053,[0xb89b68,0xcab17c,0xa99161][j%3]);
 }
 for(const u of [-.66,-.16,.47]){
  const px=x+u*w*.336,py=ropeY(u),zz=fz+.128;
  quad(ties,[px-.018,py-.013,zz],[px+.081,py-.076,zz+.014],[px+.039,py-.134,zz+.015],[px-.067,py-.069,zz],0xefe4c7);
  quad(ties,[px+.038,py-.105,zz+.017],[px+.100,py-.177,zz+.036],[px+.034,py-.218,zz+.043],[px-.033,py-.154,zz+.022],0xe2d6b8);
 }
 return group([roof,frame,altar,ties]);
}

// Lakeside uses the farmhouse's carpentry primitives and colors, with a roof
// and frontage shaped for each use. All four facades can share one draw call.
const lakeProfiles=Object.freeze({
 'cedar-home':{roof:[0x64513d,0x7c654e,0x8e7558],wall:0xb9a178,board:0x796049,kind:'board',awning:.24,lean:.045,pitch:.31,depth:.36,sweep:.11},
 'plaster-home':{roof:[0x555b46,0x6c7051,0x818064],wall:0xcaba91,board:0x987455,kind:'shoji',awning:.30,lean:.045,pitch:.28,depth:.37,sweep:.14},
 mill:{roof:[0x685f48,0x827559,0x928063],wall:0xbaaa83,board:0x886b4d,kind:'board',awning:.35,lean:.06,pitch:.334,depth:.36,sweep:.15},
 inn:{roof:[0x4c5655,0x64665c,0x747468],wall:0xd6c495,board:0x96724e,kind:'shoji',awning:.42,lean:.01,pitch:.37,depth:.49,sweep:.26},
 gear:{roof:[0x50534e,0x68665b,0x787468],wall:0xc6b28b,board:0x80674f,kind:'board',awning:.36,lean:.04,pitch:.30,depth:.38,sweep:.15},
 tea:{roof:[0x655848,0x796a54,0x8c795d],wall:0xd9c596,board:0xa2815b,kind:'shoji',awning:.46,lean:.04,pitch:.276,depth:.43,sweep:.18},
 fisher:{roof:[0x55615b,0x6b7461,0x7f8268],wall:0xb7ad89,board:0x7e6851,kind:'board',awning:.26,lean:.09,pitch:.243,depth:.34,sweep:.12}
});

// Two genuinely different roof plans share the same board/rafter pieces.
// The inn has lower hips with inset end gables; the tea shop has the
// long eave and main facade on the same side, spanning the counter.
function transverseRoof(m,{x,z,w,d,e,rise,hip,p,overhang=null,openGable=false}){
 const X=w*.5+(overhang?.x??(hip?.36:.32)),Z=d*.5+(overhang?.z??(hip?.49:.43)),H=.53;
 const hull=(u,t,s,dy=0)=>{
  const hipInset=hip?1-.365*Math.min(1,t/H):1;
  return [x+u*X*hipInset,e+rise*(.72*t+.28*t*t)-.08+.079*(1-t)*u**6+dy,z+s*Z*(1-t)];
 };
 const levels=[0,.11,.24,.38,H,.68,.84,1];
 for(const side of [-1,1]){
  for(let k=0;k<levels.length-1;k++)for(let j=0;j<10;j++){
   const t=levels[k],n=levels[k+1],u=-1+j*.2,v=u+.2;
   const lo=hull(u,t,side,.021),lr=hull(v,t,side,.021);
   quad(m,lo,lr,hull(v,n,side,.004),hull(u,n,side,.004),C(p.roof[1]).multiplyScalar(.92+.10*Math.sin(j*14.3+k*2.7)**2));
   quad(m,lo,lr,hull(v,t,side,-.021),hull(u,t,side,-.021),p.roof[0]);
   if(hip&&j%2===0)quad(m,hull(u+.078,t,side,.028),hull(u+.095,t,side,.028),hull(u+.095,n,side,.009),hull(u+.078,n,side,.009),p.roof[2]);
  }
  for(let i=0;i<10;i++){
   const u=-.92+i*.20;
   const a=hull(u,0,side,-.044),b=hull(u,0,side,-.134),c=hull(u+.20,0,side,-.134),d0=hull(u+.20,0,side,-.044);
   quad(m,a,b,c,d0,C(p.roof[0]).multiplyScalar(.90+.065*(i%3)));
   quad(m,b,c,hull(u+.20,.18,side,-.19),hull(u,.18,side,-.19),wood.deep);
   beam(m,hull(u,.20,side,-.115),hull(u,.0,side,-.125),.071,.095,wood.mid);
  }
 }
 for(const end of [-1,1]){
  if(hip){
   for(let j=0;j<4;j++){
    const a=levels[j],b=levels[j+1];
    quad(m,hull(end,a,-1),hull(end,a,1),hull(end,b,1),hull(end,b,-1),p.roof[(j+1)%3]);
    beam(m,hull(end,a,-1,-.024),hull(end,a,1,-.024),.069,.091,p.roof[0]);
   }
  }
  const t=hip?H:0,xx=hip?hull(end,t,1)[0]:x+end*w*.50;
  const low=hull(end,t,1)[1];
  if(!openGable)face(m,[xx,low,z-Z*(1-t)],[xx,low,z+Z*(1-t)],[xx,e+rise-.104,z],p.wall);
  for(const s of [-1,1]){
   const a=hull(end,t,s,-.04),b=hull(end,1,s,-.04);
   beam(m,a,b,.112,.128,wood.rail);
  }
 }
 const R=X*(hip?.635:1);
 beam(m,[x-R-.065,e+rise-.015,z],[x+R+.065,e+rise-.015,z],hip?.177:.118,.182,p.roof[0]);
 if(hip){
  for(const s of [-1,1])drum(m,[x+s*(R+.055),e+rise+.024,z],[[-.041,.067,p.roof[0]],[.063,.108,p.roof[1]]],8,true,'z');
 }
}

// Open craft shed shares the accepted tiled/board roof construction, but
// retains its own post layout, open frontage and roof axis. No house walls.
export function appendWorkshopRoof(m,{x,y,z,w,d,h}){
 const part={p:[],c:[]},e=y+h,rise=w*.20;
 transverseRoof(part,{x:0,z:0,w:d,d:w,e,rise,hip:false,openGable:true,p:lakeProfiles.gear,overhang:{x:.36,z:.32}});
 for(let i=0;i<part.p.length;i+=3)m.p.push(x+part.p[i+2],part.p[i+1],z-part.p[i]);
 m.c.push(...part.c);
 const L=x-w*.5+.11,R=x+w*.5-.11,B=z-d*.5+.12,F=z+d*.5-.12;
 for(const Z of [B,F]){
  beam(m,[L,e-.11,Z],[R,e-.11,Z],.13,.17,wood.rail);
  for(const X of [L,R])beam(m,[X,e-.48,Z],[X+(X===L?.52:-.52),e-.10,Z],.085,.112,wood.old);
 }
 for(const X of [L,R])beam(m,[X,e-.10,B],[X,e-.10,F],.13,.15,wood.deep);
}
// Shared timber rails are true sloped beams between consecutive grounded
// posts. A gap from an authored cliff or entrance must not be bridged.
export function settlementFenceSpans(points,height,maxGap=.90){
 const out=[];for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];
  if(Math.hypot(a.x-b.x,a.z-b.z)>maxGap)continue;
  out.push({a:[a.x,height(a.x,a.z)+.42,a.z],b:[b.x,height(b.x,b.z)+.42,b.z]});
 }
 return out;
}
export function appendSettlementFence(m,points,height,{anchor=null,heightScale=1}={}){
 for(const p of points)cube(m,p.x,height(p.x,p.z)+.515*heightScale,p.z,.14,1.03*heightScale,.14,0x745038);
 for(const {a,b} of settlementFenceSpans(anchor?[anchor,...points]:points,(x,z)=>height(x,z)-.42*(1-heightScale))){
  beam(m,a,b,.12,.18,0x9c7650);
  beam(m,[a[0],a[1]+.40*heightScale,a[2]],[b[0],b[1]+.40*heightScale,b[2]],.12,.14,0x8e6849);
 }
}
export function appendSettlementBasket(m,{x,y,z,variant=0}){
 const p=variant===0?[0x83643c,0xa58954,0xc0a46a]:[0x69513b,0x90744b,0xb49b66];
 const n=12;drum(m,[x,y,z],[[0,.093,p[0]],[.07,.126,p[1]],[.225,.14,p[1]],[.247,.142,p[2]],[.247,.112,p[0]],[.06,.082,p[0]]],n,false);
 for(const [h,r] of [[.075,.128],[.145,.136],[.22,.142]])drum(m,[x,y+h,z],[[0,r,p[0]],[.013,r+.003,p[2]]],n,false);
}
export function lakeCarpentry(m,{x,y,z,w,d,h,id='mill',detailed=false,exterior=false}){
 if(id==='home')id='fisher';
 const across=exterior&&(id==='tea'||id==='inn'||id==='gear');
 const p=lakeProfiles[id]??lakeProfiles.mill,L=x-w/2,R=x+w/2,F=z+d/2,B=z-d/2,E=y+h;
 const entry=x+w*.20, dw=.76, LH=entry-dw/2,RH=entry+dw/2, rise=w*(detailed?p.pitch:.31),crown=E+rise;
 const head=y+Math.min(h-.10,1.62), wL=L+.22,wR=LH-.20, wBottom=y+h*.42,wTop=y+h*.79;
 const wall=(a,b,c,f)=>cube(m,(a+b)/2,(c+f)/2,F-.075,b-a,f-c,.13,p.wall);
 const boards=(a,b,z,levels,offset=0)=>{
  for(let k=0;k<levels;k++){
   const s=y+.18+k*.104-offset;
   cube(m,(a+b)/2,s,z,b-a,.111,.065,C(p.board).multiplyScalar(.84+.075*((k+2)%4)).getHex());
  }
 };
 // Real glazing and doorway voids: the face stops at the posts and starts again over the lintel.
 wall(L,wL,y,E);wall(wR,LH,y,E);wall(LH,RH,head,E);wall(RH,R,y,E);
 wall(wL,wR,y,wBottom);wall(wL,wR,wTop,E);
 cube(m,(wL+wR)/2,(wBottom+wTop)/2,F-.117,wR-wL,wTop-wBottom,.13,wood.inside);
 const ww=wR-wL;
 if(id==='mill'){
  const wy=(wBottom+wTop)/2;
  for(let i=0;i<7;i++)cube(m,wL+ww*(i+.5)/7,wy,F-.020,.051,wTop-wBottom,.145,wood.mid);
  cube(m,(wL+wR)/2,wy,F+.015,ww,.067,.11,wood.rail);
 }else if(p.kind==='board'){
  pane(m,'board',(wL+wR)/2,(wBottom+wTop)/2,F-.054,ww,wTop-wBottom);
 }else{
  for(const side of [-1,1])pane(m,'shoji',(wL+wR)/2+side*ww*.248,(wBottom+wTop)/2,F-.038-side*.032,ww*.49,wTop-wBottom);
 }
 cube(m,(wL+wR)/2,wBottom,F+.022,ww+.13,.095,.24,wood.old);
 for(const [a,b] of [[L+.05,LH-.046],[RH+.048,R-.05]])boards(a,b,F-.012,5);
 for(const xx of [L+.036,wL,LH,RH,R-.036])cube(m,xx,y+h*.49,F+.018,.101,h*.98,.153,wood.rail);
 beam(m,[L-.046,E-.123,F+.015],[R+.046,E-.123,F+.015],.18,.19,wood.rail);
 for(const xx of [LH,RH])cube(m,xx,(head+y)/2,F-.148,.082,head-y,.36,wood.old);
 cube(m,entry,head-.028,F-.127,dw+.12,.115,.36,wood.deep);
 cube(m,entry,y+.047,F-.116,dw+.12,.083,.38,wood.lit);
 pane(m,'board',entry,(head+y)/2,F-.321,dw+.018,head-y-.108);
 // The side and back use overlapping boards below fitted plaster and corner posts.
 for(const side of [-1,1]){
  const xx=x+side*w/2;
  cube(m,xx-side*.044,y+h*.71,z,.11,h*.58,d-.09,p.wall);
  for(let k=0;k<7;k++)cube(m,xx,y+.158+k*.11,z,.097,.118,d-.09,C(p.board).multiplyScalar(.83+.082*((k+side+4)%4)).getHex());
  for(const u of [-.48,-.15,.22,.48])cube(m,xx,y+h*.48,z+d*u,.144,h*.95,.127,wood.rail);
  cube(m,xx,E-.13,z,.196,.21,d+.20,wood.rail);
 }
 cube(m,x,y+h*.73,B+.065,w-.13,h*.54,.14,p.wall);
 boards(L+.04,R-.04,B+.024,8);
 for(const xx of [L+.03,x,R-.03])cube(m,xx,y+h/2,B,.136,h,.145,wood.deep);

 // Actual roof shell, underside, overlapping courses, rake timbers and tie beam.
 const D=d/2+(detailed?p.depth:.39),W=w/2+.30;
 const shift=exterior&&id==='fisher'?-.36:0;
 const q=(s,t,u,dy=0)=>[x+shift*(1-t)+s*W*t,crown-(crown-E+.13)*t+(detailed?p.sweep:.17)*t**5+.052*t*u**6+.022*u*p.lean*t+dy,z+D*u];
 const roof=(index,variation=1)=>C(p.roof[index]).multiplyScalar(variation);
 if(across)transverseRoof(m,{x,z,w,d,e:E,rise,hip:id==='inn',p});
 else{
 for(const s of [-1,1]){
  for(let k=0;k<7;k++){
   const a=k/7,b=(k+1)/7;
   for(let i=0;i<6;i++){
    const u=-1+i/3,n=u+1/3, variation=.94+.085*Math.sin(i*1.96+k*.815)**2;
    const a0=q(s,a,u,.020),a1=q(s,a,n,.020),b0=q(s,b,u,.051),b1=q(s,b,n,.051);
    quad(m,a0,b0,b1,a1,roof(1,variation*(s<0?.94:1)));
    quad(m,q(s,b,u,.001),b0,b1,q(s,b,n,.001),roof(0,.94));
    const seam=u+(k%2)*.10;
    if(i>0)quad(m,q(s,a+.027,seam,.040),q(s,b,seam,.056),q(s,b,seam+.014,.056),q(s,a+.027,seam+.014,.040),roof(2,.93));
   }
  }
  quad(m,q(s,.78,-1,-.092),q(s,1,-1,-.12),q(s,1,1,-.12),q(s,.78,1,-.092),wood.deep);
  for(let k=0;k<8;k++){
   const u=-.91+k*.26,a=q(s,.76,u,-.095),b=q(s,1,u,-.104);
   beam(m,a,b,.075,.105,k%3===0?wood.mid:wood.old);
  }
  for(const tilt of [-1,1]){
   const uu=tilt*.997, wallZ=tilt>0?F:B;
   face(m,[x,E,wallZ],[x+shift,crown-.10,wallZ],[x+s*w/2,E,wallZ],p.wall);
   for(let k=0;k<3;k++){
    const a=k/3,b=(k+1)/3,pa=q(s,a,uu,-.063),pb=q(s,b,uu,-.063);
    beam(m,pa,pb,.127,.112,k<2?wood.rail:wood.old);
   }
   beam(m,[x+shift,crown-.146,wallZ],[x+s*w*.5,E-.025,wallZ],.107,.121,wood.rail);
   const barX=x+s*w*.152,len=(crown-E)*.52;
   cube(m,barX,E+len*.51,wallZ,.068,len,.091,wood.rail);
  }
 }
 beam(m,[x+shift,crown+.065,z-D-.04],[x+shift,crown+.065,z+D+.04],.161,.134,p.roof[0]);
 beam(m,[x+shift,crown+.123,z-D+.04],[x+shift,crown+.123,z+D-.035],.071,.063,p.roof[2]);
 for(const s of [-1,1])cube(m,x+shift,crown+.058,z+s*(D-.026),.189,.137,.109,wood.rail);
 }
 if(detailed){
  // Express the type of roof at its exposed end: individual tile rolls on
  // the inn, worn split-board ends and ridge bindings on the waterside homes.
  if(!across)for(const s of [-1,1]){
   for(let i=0;i<9;i++){
    const u=2*(i+.5)/9-1,a=q(s,1,u,-.005);
    if(id==='inn'){
     beam(m,[a[0]-s*.105,a[1]+.033,a[2]],[a[0]+s*.033,a[1]+.012,a[2]],.082,.075,p.roof[2]);
     const z0=a[2]-.043,z1=a[2]+.043,xx=a[0]+s*.043;
     quad(m,[xx,a[1]-.05,z0],[xx,a[1]-.05,z1],[xx,a[1]-.006,z1],[xx,a[1]-.006,z0],p.roof[0]);
    }else{
     const b=q(s,.96,u,-.027);
     beam(m,b,[a[0]+s*(.021+.012*(i%3)),a[1]-.033,a[2]+.008*(i%2)],.101,.065,p.roof[i%3]);
    }
   }
  }
  if(!across&&id==='inn'){
   for(const s of [-1,1]){
    const zz=z+s*(D+.018);
    drum(m,[x,crown+.066,zz],[[-.043,.087,p.roof[0]],[.014,.107,p.roof[1]],[.064,.076,p.roof[2]]],9,true,'z');
   }
  }else if(!across){
   for(const u of [-.86,-.55,.42,.80]){
    const zz=z+D*u;
    beam(m,[x+shift-.11,crown+.022,zz],[x+shift+.10,crown+.114,zz+.022],.044,.052,wood.old);
   }
  }
  // Post tenons and lintel end grain, individually located at real joins.
  for(const xx of [L+.036,LH,RH,R-.036]){
   cube(m,xx,E-.129,F+.112,.091,.088,.060,wood.lit);
   cube(m,xx,E-.130,F+.147,.033,.034,.010,wood.deep);
  }
  for(const side of [-1,1]){
   const xx=x+side*(w*.5+.014);
   for(const zz of [z-d*.33,z+d*.26]){
    const y0=y+h*(id==='mill'?.76:.69);
    const sw=d*(id==='mill'?.245:.212);
    cube(m,xx,y0,zz,.101,.35,sw,wood.deep);
    cube(m,xx+side*.066,y0-.18,zz,.189,.066,sw+.088,wood.mid);
    cube(m,xx+side*.066,y0+.189,zz,.166,.077,sw+.097,wood.rail);
    for(const i of [-1.5,-.5,.5,1.5])cube(m,xx+side*.040,y0,zz+i*sw/4,.117,.283,.033,wood.old);
    if(id==='mill')break;
   }
  }
  if(id==='mill'||id==='fisher'){
   const dx=id==='mill'?.20:.17, vy=E+rise*.40;
   cube(m,x,vy,F+.021,dx*2+.12,.265,.10,wood.deep);
   for(let k=-2;k<=2;k++)cube(m,x+k*dx*.37,vy,F+.078,.034,.199,.057,wood.lit);
   cube(m,x,vy-.139,F+.067,dx*2+.18,.068,.154,wood.old);
  }
 }

 if(exterior&&id==='mill'){
  // A timber lantern over the wheelhouse's drive machinery vents under its
  // own little ridge. It straddles the existing structural rafters.
  const zz=F-.62,h0=crown-.185,ww=w*.22,dd=.76,top=crown+.36;
  cube(m,x,h0+.223,zz,ww,.44,dd,wood.rail);
  for(const s of [-1,1]){
   const oz=zz+s*(dd*.5+.021);
   cube(m,x,h0+.265,oz,ww*.82,.25,.034,wood.deep);
   for(let i=-2;i<=2;i++)cube(m,x+i*ww*.142,h0+.265,oz+s*.027,.047,.237,.056,wood.lit);
   face(m,[x-ww/2,h0+.428,oz],[x+ww/2,h0+.428,oz],[x,top-.040,oz],p.wall);
   quad(m,[x,top,zz-.48],[x+s*(ww/2+.095),h0+.421,zz-.48],[x+s*(ww/2+.095),h0+.421,zz+.48],[x,top,zz+.48],p.roof[1]);
   beam(m,[x+s*(ww/2+.095),h0+.409,zz-.48],[x+s*(ww/2+.095),h0+.409,zz+.48],.064,.073,wood.rail);
  }
  beam(m,[x,top+.026,zz-.50],[x,top+.026,zz+.50],.091,.088,wood.deep);
 }
 if(exterior&&id==='fisher'){
  // Drying lean-to is a low silhouette against the larger, uneven main roof.
  const a=L+.075,b=LH-.15,front=F+.34,high=E-.30,low=high-.31;
  quad(m,[a,high,F],[b,high,F],[b,low,front],[a,low,front],p.roof[1]);
  beam(m,[a,low-.03,front],[b,low-.03,front],.073,.089,wood.deep);
  for(const xx of [a+.057,b-.065]){
   cube(m,xx,y+(low-y)/2,front-.035,.086,low-y,.09,wood.old);
   beam(m,[xx,low-.16,front],[xx,high-.09,F],.063,.072,wood.rail);
  }
 }
 // Narrow frontage awning is supported, not taped to the door;
 // its projection ends before the standing/interaction point.
 const awningW=id==='mill'?1.28:id==='fisher'?1.08:1.52;
 const a0=Math.max(L+.08,entry-awningW/2), b0=Math.min(R-.05,entry+awningW/2);
 const awningY=head+.118;
 for(let i=0;i<6;i++){
  const a=a0+(b0-a0)*i/6,b=a0+(b0-a0)*(i+1)/6;
  quad(m,[a,awningY,F-.03],[b,awningY,F-.03],[b,awningY-.13,F+p.awning],[a,awningY-.13,F+p.awning],roof(i%4===0?2:1,.98));
 }
 beam(m,[a0,awningY-.14,F+p.awning],[b0,awningY-.14,F+p.awning],.074,.075,wood.old);
 for(const xx of [a0+.08,b0-.08])beam(m,[xx,head-.22,F+.026],[xx,awningY-.154,F+p.awning-.05],.056,.063,wood.mid);
 if(detailed){
  if(id==='tea'||id==='inn'){
   // The tea counter has a broad single lean-to; the inn has a step and a
   // shutter below its window. Neither projects into the doorway.
   const left=L+.09,right=LH-.16;
   const length=right-left;
   const front=F+(id==='tea'?.385:.255);
   for(let j=0;j<6;j++){
    const a=left+length*j/6,b=left+length*(j+1)/6;
    if(id==='tea'){
     const top=E-.155;
     quad(m,[a,top,F+.033],[b,top,F+.033],[b,top-.15,front],[a,top-.15,front],p.roof[(j+1)%3]);
     beam(m,[a,top-.049,F+.058],[a,top-.17,front+.028],.057,.094,wood.rail);
    }else{
     cube(m,(a+b)/2,y+.25,F+.120,b-a+.014,.093,.216,wood.mid);
     cube(m,a+.035,y+.117,F+.090,.072,.17,.126,wood.deep);
    }
   }
   if(id==='tea'){
    beam(m,[left,E-.319,front],[right,E-.319,front],.083,.092,wood.old);
    cube(m,(left+right)*.5,wBottom-.039,F+.137,length,.082,.29,wood.mid);
    for(const [u,dish] of [[.29,0x84916a],[.49,0xc0aa78],[.62,0xad9163]]){
     drum(m,[left+length*u,wBottom+.010,F+.207],[[0,.044,dish],[.045,.068,dish],[.078,.069,0xd4c39a]],7,true);
    }
   }else{
    for(const xx of [left+.12,right-.08])beam(m,[xx,wBottom-.08,F+.107],[xx+.035,wBottom+.32,F+.082],.052,.078,wood.lit);
   }
  }
  if(id==='mill'){
   // The wheel side has a braced loading hatch instead of another house window.
   const xx=R+.031,zz=z-.38,yy=y+h*.51;
   cube(m,xx,yy,zz,.144,.93,.68,wood.deep);
   for(let i=-2;i<=2;i++)cube(m,xx+.07,yy,zz+i*.114,.044,.85,.104,0x81664a);
   beam(m,[xx+.105,yy-.37,zz-.257],[xx+.105,yy+.37,zz+.257],.071,.065,wood.lit);
   cube(m,xx+.08,yy-.43,zz,.23,.075,.82,wood.old);
  }
  if(id==='fisher'){
   // Floats hang from the wall-side rack, leaving the lane clear.
   for(let i=0;i<5;i++){
    const u=L+.20+i*.114,v=y+.49-.024*(i%2);
    beam(m,[u,v+.22,F+.087],[u+.014,v,F+.163],.017,.017,0xa99461);
    drum(m,[u+.014,v,F+.163],[[0,.026,wood.lit],[.043,.050,0xbc8753],[.078,.028,wood.old]],6,true);
   }
  }
 }
 if(id==='inn'||id==='tea'||id==='gear'){
  const cloth=id==='inn'?0x4a6e61:id==='gear'?0x534d55:0x9c5541;
  beam(m,[entry-.48,head-.07,F+.082],[entry+.48,head-.07,F+.082],.045,.047,wood.deep);
  for(let i=-1;i<=1;i++){
   const u=entry+i*.292, bottom=head-.35+.018*i;
   quad(m,[u-.137,head-.07,F+.092],[u+.137,head-.07,F+.092],[u+.137,bottom+.01,F+.127],[u-.137,bottom,F+.112],C(cloth).multiplyScalar(1+i*.047));
   quad(m,[u-.137,bottom,F+.113],[u+.137,bottom+.01,F+.128],[u+.137,bottom+.040,F+.125],[u-.137,bottom+.031,F+.111],0xcdb189);
  }
  const u=wL+.23,yy=wBottom-.15;
  if(id==='tea'){
   drum(m,[u,yy-.02,F+.12],[[0,.105,0x595c43],[.13,.143,0x788569],[.29,.124,0xa1a888],[.32,.074,0x5a6f5c],[.30,.049,0x424634]],10,true);
   cube(m,u,yy-.078,F+.062,.39,.082,.35,wood.mid);
  }else{
   const lanternX=entry-.55,cy=head-.10;
   beam(m,[lanternX,cy+.22,F+.115],[lanternX,cy+.035,F+.245],.031,.038,wood.deep);
   drum(m,[lanternX,cy-.28,F+.244],[[0,.065,wood.rail],[.035,.109,0xd4a877],[.22,.114,0xebc68e],[.26,.072,wood.rail]],10,true);
  }
 }
 if(id==='mill'){
  const xx=L+.46,zz=F+.075;
  drum(m,[xx,y+.04,zz],[[0,.153,wood.deep],[.078,.18,wood.old],[.41,.176,wood.mid],[.43,.155,wood.deep]],10,true);
  for(const yy of [.13,.34])drum(m,[xx,y+yy,zz],[[0,.182,0x625943],[.035,.183,0x776849]],10,false);
 }
 if(id==='fisher'){
  const xx=L+.40,zz=F+.08, v=y+.28;
  beam(m,[xx-.20,v+.80,zz],[xx+.25,v+.65,zz],.040,.042,wood.lit);
  for(let k=0;k<6;k++){
   const u=xx-.18+k*.081;
   beam(m,[u,v+.75-k*.022,zz+.015],[u+.045,v+.17+Math.abs(k-2.5)*.08,zz+.085],.017,.019,0xb19a69);
  }
  for(let k=0;k<4;k++)beam(m,[xx-.16+k*.019,v+.62-k*.116,zz+.039],[xx+.27-k*.020,v+.58-k*.112,zz+.056],.013,.016,0xa18b5b);
 }
}
