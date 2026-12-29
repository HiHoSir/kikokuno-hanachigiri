// Original approved lakeside/pottery hamlet geometry; not actual local architecture.
import * as T from './assets/three.mjs';
import {face} from './ink-props.mjs?v=rockPaint1';
const col=x=>new T.Color(x);
const Q=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k);};
function box(g,x,y,z,w,h,d,k){
 const [l,r,a,b,H]=[x-w*.5,x+w*.5,z-d*.5,z+d*.5,y+h],c=col(k);
 const p=[ [l,y,a],[r,y,a],[r,y,b],[l,y,b],[l,H,a],[r,H,a],[r,H,b],[l,H,b] ];
 for(const [u,v,s,t,m] of [[4,7,6,5,1.1],[0,1,5,4,.7],[1,2,6,5,.83],[2,3,7,6,1],[3,0,4,7,.92]])Q(g,p[u],p[v],p[s],p[t],c.clone().multiplyScalar(m));
}
export function hamletHouse(g,x,y,z,w,d,h,k,t,foot=.36,regional=false){
 box(g,x,y-foot,z,w+.09,foot+.01,d+.10,0x888272);
 box(g,x,y,z,w,h,d,k);
 box(g,x+w*.19,y,z+d*.5+.014,w*.21,h*.65,.047,0x6d4b39);
 for(const f of [-1,1])box(g,x+f*(w*.5-.026),y,z+d*.5+.031,.071,h+.03,.054,0x695241);
 const r=y+h+w*.35,F=z+d*.5+.16,B=z-d*.5-.16,e=y+h,l=x-w*.5-.2,rr=x+w*.5+.2;
 Q(g,[l,e,F],[l,e,B],[x,r,B],[x,r,F],col(t));
 Q(g,[x,r,F],[x,r,B],[rr,e,B],[rr,e,F],col(t).multiplyScalar(.82));
 face(g,[x-w*.5,e,z+d*.5],[x+w*.5,e,z+d*.5],[x,r,z+d*.5],col(k).multiplyScalar(.84));
 face(g,[x+w*.5,e,z-d*.5],[x-w*.5,e,z-d*.5],[x,r,z-d*.5],col(k).multiplyScalar(.76));
 box(g,x,r-.035,z,.090,.074,d+.39,0x65564a);
 if(regional){
  const trim=col(0x584834);
  for(const s of [-1,1]){
   const X=s<0?l:rr;
   Q(g,[X,e+.026,F],[X,e+.026,B],[X,e-.039,B],[X,e-.039,F],trim);
   Q(g,[x,r+.011,F+.014],[X,e+.017,F+.014],[X,e-.054,F+.014],[x,r-.052,F+.014],trim);
  }
  for(const shift of [-.17,.17]){
   const X=x+shift*w,Y=r+(e-r)*Math.abs(X-x)/(rr-x);
   box(g,X,Y-.007,z,.026,.015,d+.28,0x73624a);
  }
  box(g,x-w*.16,y+h*.33,z+d*.5+.027,w*.13,h*.25,.035,0x5d5442);
 }
}
export function littleGate(g,x,y,z,w,k){
 for(const s of [-1,1]){box(g,x+s*w*.50,y-.29,z,.15,1.34,.12,k);box(g,x+s*w*.50,y-.28,z,.25,.33,.23,0x898570);}
 box(g,x,y+.84,z,w+.35,.13,.13,k);
 box(g,x,y+1.02,z,w+.49,.15,.26,0x685a4d);
}

// Miniature settlement architecture, shared across field proxies. The
// footprint and wall height remain the same as the authored miniature site;
// distinct materials and trades are readable without making full-size towns.
const HAMLET_STYLES=Object.freeze({
 lake:{wall:[0xd4c3a0,0xcbb48e],wood:0x79583b,roof:[0x605449,0x726253],base:0x7a7968,trim:0x5b4637},
 earth:{wall:[0xc89b69,0xb98455],wood:0x775239,roof:[0x815448,0x945e45],base:0x93755b,trim:0x664731},
 wind:{wall:[0xe2d0b0,0xb9c2b3],wood:0x736255,roof:[0x5a686c,0x657678],base:0x898576,trim:0x534c44},
 ship:{wall:[0xc0a37b,0xaa9276],wood:0x75563e,roof:[0x665a4a,0x747264],base:0x8d8574,trim:0x53473a}
});
export function fieldHamletHouse(g,{x,y,z,w,d,h,foot=.36,style='lake',variant=0}){
 const s=HAMLET_STYLES[style]??HAMLET_STYLES.lake;
 const wall=s.wall[variant%s.wall.length],roof=style==='lake'&&variant%2?0x92764f:s.roof[variant%s.roof.length],beam=s.wood;
 const e=y+h,peak=e+w*(style==='earth'?.24:style==='lake'&&variant%2?.40:style==='wind'?.34:.30),over=.115,F=z+d/2+over,B=z-d/2-over,L=x-w/2-over,R=x+w/2+over;
 box(g,x,y-foot,z,w+.07,foot+.025,d+.07,s.base);
 box(g,x,y,z,w,h,d,wall);
 // Foundation sill, corner posts and lintels. Front, side, and rear all
 // have actual timber detail, never a decal visible from only one angle.
 for(const f of [-1,1]){
  const Z=z+f*(d/2+.012),X=x+f*(w/2+.012);
  box(g,x,y+.035,Z,w,.065,.043,beam);box(g,x,e-.075,Z,w,.07,.045,beam);
  box(g,X,y+.035,z,.047,.065,d,beam);box(g,X,e-.075,z,.047,.07,d,beam);
  for(const side of [-1,1]){
   box(g,x+side*(w/2-.025),y,Z,.058,h,.055,beam);
   box(g,X,y,z+side*(d/2-.025),.055,h,.058,beam);
  }
  // Three boards form a visually solid lower wall.
  for(let i=1;i<=3;i++){
   const Y=y+i*h*.10;
   box(g,x,Y,Z,w-.105,.014,.026,s.trim);box(g,X,Y,z,.026,.014,d-.105,s.trim);
  }
  // Lattice windows on side wall, not black square blocks.
  box(g,X,y+h*.42,z,.052,h*.31,d*.43,s.trim);
  for(const j of [-1,0,1])box(g,X+f*.028,y+h*.42,z+j*d*.13,.028,h*.31,.027,beam);
  box(g,X+f*.035,y+h*.56,z,.020,.028,d*.40,beam);
 }
 // Set back a dark framed entrance, pale shoji and a stone threshold.
 const handed=variant%2?-1:1,doorX=x+w*.18*handed,doorZ=z+d/2+.027;
 box(g,doorX,y+.035,doorZ,w*.28,h*.67,.043,s.trim);
 box(g,doorX,y+h*.30,doorZ+.026,w*.21,h*.36,.018,0xb6a989);
 box(g,doorX,y+.035,doorZ+.033,.019,h*.65,.025,beam);
 box(g,doorX,y-.02,doorZ+.06,w*.34,.055,.12,s.base);
 const winX=x-w*.23*handed;
 box(g,winX,y+h*.43,doorZ,w*.26,h*.26,.045,s.trim);
 box(g,winX,y+h*.466,doorZ+.025,w*.21,h*.19,.016,0xc0b7a0);
 for(const f of [-1,1])box(g,winX+f*w*.05,y+h*.451,doorZ+.033,.022,h*.22,.020,beam);
 box(g,winX,y+h*.55,doorZ+.033,w*.24,.024,.018,beam);
 // Gables are closed, with roof fascia and a small overhang. Rows of
 // overlapping roof material are genuinely shaped, not an enlarged cube.
 for(const F0 of [z+d/2,z-d/2])face(g,[x-w/2,e,F0],[x+w/2,e,F0],[x,peak,F0],col(wall).multiplyScalar(.84));
 for(const f of [-1,1]){
  const X=f<0?L:R;
  const rows=6,cols=7;
  for(let a=0;a<rows;a++)for(let b=0;b<cols;b++){
   const u=a/rows,v=(a+1)/rows,zz=B+(F-B)*b/cols,z2=B+(F-B)*(b+1)/cols;
   const P=(t,Z)=>[x+(X-x)*t,peak+(e-peak)*t,Z];
   const tint=col(roof).multiplyScalar((f<0?1.08:.87)*(.91+.17*((a*13+b*7+variant*5)%9)/8));
   Q(g,P(v,z2),P(v,zz),P(u,zz),P(u,z2),tint);
  }
  Q(g,[X,e+.012,F],[X,e+.012,B],[X,e-.041,B],[X,e-.041,F],col(s.trim));
  for(const Z of [F,B])Q(g,[x,peak+.018,Z],[X,e+.018,Z],[X,e-.046,Z],[x,peak-.046,Z],col(s.trim));
  // Short raised strips run across the roof slope and create fine shadows.
  for(let j=1;j<=5;j++){
   const u=j/6,xx=x+(X-x)*u,yy=peak+(e-peak)*u;
   box(g,xx,yy-.005,z,.028,.021,d+2*over-.027,j%2?roof:s.trim);
  }
  for(let j=0;j<=Math.ceil(d/.19);j++){
   const zz=B+.08+j*(F-B-.16)/Math.ceil(d/.19);
   box(g,X, e-.01,zz,.043,.028,.053,s.trim);
  }
 }
 box(g,x,peak-.013,z,.113,.085,d+2*over+.04,s.trim);
 for(const f of [-1,1])box(g,x,peak+.028,z+f*(d/2+over),.135,.057,.114,roof);
 if(variant%3===1){
  const X=doorX,Y=y+h*.79,Z=z+d/2;
  Q(g,[X-w*.23,Y,Z],[X+w*.23,Y,Z],[X+w*.23,Y-.055,Z+.15],[X-w*.23,Y-.055,Z+.15],col(roof));
  box(g,X,Y-.074,Z+.145,w*.47,.036,.035,s.trim);
 }
 if(style==='earth'){
  // Compact clay-tile chimney with a dark opening.
  box(g,x-w*.26,e+w*.14,z-d*.17,.17,.26,.19,0xa77a5d);
  box(g,x-w*.26,e+w*.14+.22,z-d*.17,.22,.06,.23,s.trim);
 }else if(style==='wind'){
  // Distinct roof-top pinwheel; the thin stem keeps the silhouette light.
  const cx=x+w*.22,cy=peak+.18,cz=z+d*.38;
  box(g,cx,peak-.12,cz,.024,.35,.024,beam);box(g,cx-.017,cy-.017,cz,.044,.044,.045,0xb38a4f);
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2+.38,cs=Math.cos(a),sn=Math.sin(a);
   const P=(u,v)=>[cx+u*cs-v*sn,cy+u*sn+v*cs,cz+.025];
   face(g,P(.026,0),P(.16,0),P(.077,.075),col(j%2?0xbcb485:0xc35944));
  }
 }else if(style==='ship'){
  // A modest covered work rack directly attached to the building.
  const X=x-w*.31,Z=z+d/2+.055;
  box(g,X,y+.06,Z,w*.24,.08,.21,beam);
  for(const f of [-1,1])box(g,X+f*w*.10,y+.12,Z,.027,.22,.026,s.trim);
  box(g,X,y+.32,Z,w*.24,.035,.23,beam);
 }
}

// Small trade landmarks inside the site footprint. These are scenery only;
// the shared settlement area owns entry/collision and actual local shop.
export function fieldHamletFeature(g,{x,y,z,style='lake',scale=1}){
 const start=g.p.length/3,wood=0x836447;
 if(style==='lake'){
  // Net drying frame, with hanging pale ropes and wooden floats.
  for(const f of [-1,1])box(g,x+f*.52,y,z,.065,.77,.065,wood);
  box(g,x,y+.72,z,1.14,.075,.075,0x6c5038);
  for(let i=0;i<8;i++){
   const X=x-.45+i*.129;
   box(g,X,y+.20,z+.014,.014,.52,.018,0xc6b18e);
   box(g,X,y+.19,z+.03,.064,.053,.045,0xa67f4c);
  }
  for(let i=0;i<5;i++)box(g,x,y+.23+i*.10,z+.025,.94,.018,.019,0xc0ae8a);
  box(g,x+.21,y+.025,z-.16,.42,.14,.28,0xa27d52);
 }else if(style==='earth'){
  // Three compact firing chambers, earth-toned, with recessed dark arches.
  for(let j=0;j<3;j++){
   const Z=z-j*.55,Y=y+j*.07;
   box(g,x,Y-.10,Z,.8,.16,.65,0x987456);
   const rx=.38,ry=.48,front=Z+.28,back=Z-.28,a=col(0xb77a52);
   for(let k=0;k<12;k++){
    const t=k*Math.PI/12,u=(k+1)*Math.PI/12;
    const P=(v,zz)=>[x+Math.cos(v)*rx,Y+.02+Math.sin(v)*ry,zz];
    Q(g,P(t,front),P(u,front),P(u,back),P(t,back),a.clone().multiplyScalar(.87+.18*(k%3)/2));
    const center=[x,Y+.02,front],p=P(t,front),q=P(u,front),inner=v=>[x+Math.cos(v)*rx*.43,Y+.02+Math.sin(v)*ry*.58,front+.005];
    Q(g,p,q,inner(u),inner(t),a);
    face(g,center,inner(t),inner(u),col(0x372d29));
   }
   box(g,x,Y+.38,Z-.12,.20,.26,.21,0x91624b);
   box(g,x,Y+.61,Z-.12,.24,.07,.24,0x655046);
  }
 }else if(style==='wind'){
  // A row of miniature bright pinwheels on narrow poles.
  for(let i=0;i<3;i++){
   const X=x+(i-1)*.31,Y=y+.70+i%2*.15;
   box(g,X,y,z,.035,Y-y,.035,wood);
   const C=(u,v)=>[X+u,Y+v,z+.028];
   for(let j=0;j<4;j++){
    const a=j*Math.PI/2+.50,cs=Math.cos(a),sn=Math.sin(a);
    const P=(u,v)=>C(u*cs-v*sn,u*sn+v*cs);
    face(g,P(.02,0),P(.23,0),P(.10,.13),col([0xc75b42,0xd6b354,0x74938b][i]));
   }
   box(g,X,Y-.022,z+.03,.055,.055,.04,0xb79c65);
  }
 }else{
  // A miniature hull under construction on a pair of timber trestles.
  for(const f of [-1,1])box(g,x,y+.02,z+f*.40,.64,.16,.12,wood);
  const stations=[[-.72,.035],[-.45,.31],[0,.41],[.45,.31],[.72,.035]];
  for(let i=1;i<stations.length;i++){
   const [a,wa]=stations[i-1],[b,wb]=stations[i];
   for(const f of [-1,1]){
    const P=(zz,w,h)=>[x+f*w,y+h,z+zz];
    Q(g,P(a,0,.20),P(b,0,.20),P(b,wb,.53),P(a,wa,.53),col(f>0?0xb79062:0x997149));
    Q(g,P(a,wa,.53),P(b,wb,.53),P(b,wb*.85,.50),P(a,wa*.85,.50),col(0x684b36));
   }
  }
  for(let j=1;j<4;j++){
   const [Z,W]=stations[j];
   box(g,x,y+.23,z+Z,W*1.65,.045,.055,0x705137);
   for(const f of [-1,1]){
    const P=(xx,yy)=>[x+f*xx,y+yy,z+Z];
    Q(g,P(W*.13,.25),P(W*.19,.25),P(W*.88,.50),P(W*.79,.50),col(0x765638));
   }
  }
  for(let j=0;j<4;j++)box(g,x+.57,y+.02+j*.055,z,.13,.045,1.05,0x9f7950);
 }
 if(scale!==1)for(let i=start*3;i<g.p.length;i+=3){g.p[i]=x+(g.p[i]-x)*scale;g.p[i+1]=y+(g.p[i+1]-y)*scale;g.p[i+2]=z+(g.p[i+2]-z)*scale;}
}
