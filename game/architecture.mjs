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
  cube(frame,x,y+.13,z+sg*(d*.5),w+.06,.20,.16,wood.deep);cube(frame,x,y+H-.08,z+sg*(d*.5),w+.28,.21,.2,wood.rail);
  for(const u of [-.485,-.282,-.117,.117,.315,.485])cube(frame,x+w*u,y+H*.5,z+sg*d*.5,.14,H,.145,wood.rail);
  cube(frame,x+sg*X,y+H-.105,z,.154,.18,d+.12,wood.rail);
  cube(frame,x+sg*X,y+.95,z,.10,.08,d,wood.rail);
  // Side walls: alternating honest plaster infill and overlapping weatherboards.
  cube(frame,x+sg*(X-.043),y+1.53,z,.086,1.22,d-.13,wood.plaster);
  for(let j=0;j<9;j++){
   const h0=y+.16+j*.126;
   const color=[0x987653,0x8f6d50,0x9e7b56,0x98734f,0x856449][j%5];
   cube(frame,x+sg*X,h0,z,.129,.138,d-.107,color);
  }
  for(const v of [-.485,-.162,.195,.485])cube(frame,x+sg*X,y+1.14,z+d*v,.145,2.23,.15,wood.rail);
  const sWindow=z-.36;
  cube(joinery,x+sg*(X+.019),y+1.50,sWindow,.095,.71,1.25,wood.deep);
  cube(joinery,x+sg*(X+.067),y+1.50,sWindow,.036,.56,1.08,0x453e31);
  for(const i of [-4,-3,-2,-1,0,1,2,3,4])cube(joinery,x+sg*(X+.086),y+1.48,sWindow+i*.119,.061,.58,.032,wood.lit);
  cube(joinery,x+sg*(X+.094),y+1.52,sWindow,.065,.045,1.14,wood.mid);
  cube(joinery,x+sg*(X+.17),y+1.17,sWindow,.30,.081,1.39,wood.old);
 }
 // Rear wall and a smaller shutter that remains legible if the player looks around the house.
 for(let j=0;j<9;j++)cube(frame,x,y+.22+j*.206,z-d*.5+.058,w-.09,.212,.084,[wood.old,wood.mid,wood.old,wood.rail][j%4]);
 // Under the eave, the house structure recedes. The opening exposes a dark recessed vestibule, not a printed doorway.
 const bays=[[-.469,-.295],[-.267,-.126],[.130,.307],[.327,.469]];
 for(const [a,b0] of bays){
  const xx=x+w*(a+b0)*.5,size=w*(b0-a);
  cube(frame,xx,y+.40,fz-.046,size,.65,.145,wood.rail);
  cube(frame,xx,y+1.82,fz-.064,size,.70,.107,wood.plaster);
  if(a<-.45){
   pane(joinery,'board',xx,y+1.07,fz-.041,size,.99);
   cube(frame,xx,y+.66,fz+.04,size+.09,.085,.133,wood.old);
  }else{
   const p=size*.48;
   pane(joinery,'shoji',xx-p*.52,y+1.105,fz-.048,p,1.10);
   pane(joinery,'shoji',xx+p*.52,y+1.105,fz-.075,p,1.10);
   cube(frame,xx,y+.54,fz+.07,size+.08,.083,.18,wood.old);
  }
 }
 cube(joinery,x+.055,y+1.18,fz-.68,1.61,2.00,.08,0x483a2d);
 for(const k of [-1,1])cube(joinery,x+k*.82,y+1.12,fz-.34,.065,2.03,.60,0x654e39);
 cube(joinery,x,y+2.0,fz-.1,1.64,.155,.24,wood.deep);cube(joinery,x,y+.17,fz-.018,1.66,.078,.35,wood.lit);
 pane(joinery,'board',x-.36,y+1.04,fz-.03,.762,1.76);
 for(let i=0;i<7;i++)cube(frame,x,porch-.053,fz+.10+i*.060,w+.08,.104,.059,[wood.mid,wood.lit,wood.old,wood.mid][i%4]);
 cube(frame,x,porch-.093,fz+.505,w+.15,.165,.11,wood.rail);
 for(const u of [-.47,-.29,-.105,.105,.28,.47]){
  const xx=x+w*u;
  cube(frame,xx,porch-.241,fz+.44,.139,.31,.145,wood.deep);
  cube(frame,xx,porch-.375,fz+.439,.248,.115,.239,0x7c7c68);
 }
 // A small secondary eave gives the porch a real drop shadow and adds a readable silhouette.
 for(let i=0;i<5;i++){
  const a=fz-.05+i*.154,b0=a+.166, yA=y+1.945-i*.059,yB=yA-.066;
  quad(join,[x-X-.14,yA,a],[x+X+.14,yA,a],[x+X+.14,yB,b0],[x-X-.14,yB,b0],[0x7b694b,0x8b7653,0x7e6849,0x6c5b42,0x6c573b][i]);
  quad(join,[x-X-.14,yB-.065,b0],[x+X+.14,yB-.065,b0],[x+X+.14,yB,b0],[x-X-.14,yB,b0],wood.deep);
 }
 for(const u of [-.46,-.283,.022,.317,.46]){
  const xx=x+w*u;beam(join,[xx,y+1.93,fz-.048],[xx,y+1.68,fz+.77],.092,.14,wood.rail);
 }
 // Three-dimensional bucket, woven harvest bowl, a few leaves, and a rake leaning against the post.
 const potX=x-2.86,potZ=fz+.308;
 drum(props,[potX,porch,potZ],[[0,.142,0x7f592f],[.052,.17,0xb18d56],[.25,.185,0xb38a50],[.27,.18,0xd0aa69],[.27,.14,0x8d682e],[.05,.125,0x67512f]],12,false);
 for(const h of [.077,.213])drum(props,[potX,porch+h,potZ],[[0,.185,0x8a734e],[.023,.186,0x977e56]],12,false);
 const bowlX=x+2.12;
 drum(props,[bowlX,porch,fz+.294],[[0,.15,0x8c693e],[.10,.196,0xac8951],[.18,.253,0xb89455],[.219,.260,0xccab64],[.219,.217,0x8f743d],[.05,.14,0x7f693c]],15,false);
 for(let j=0;j<12;j++){const a=j*2.399,r=.056+.142*(j%5)/4,xx=bowlX+r*Math.cos(a),zz=fz+.294+r*Math.sin(a),yy=porch+.202+.024*(j%4);face(props,[xx-.051,yy,zz],[xx+.046,yy+.024,zz+.027],[xx+.012,yy+.083,zz-.028],[0x728042,0x8a9b53,0x9ba963][j%3]);}
 beam(props,[x+3.18,porch+.01,fz+.48],[x+3.40,y+1.540,fz-.018],.040,.040,0xb2905b);
 beam(props,[x+3.01,porch+.127,fz+.52],[x+3.36,porch+.127,fz+.52],.067,.095,0x957748);
 for(let j=0;j<7;j++)beam(props,[x+3.02+j*.051,porch+.12,fz+.54],[x+3.02+j*.051,porch+.025,fz+.605],.022,.025,0x785d3a);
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
