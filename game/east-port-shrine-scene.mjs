// Dedicated wind shrine: grounded stone terrace, torii, shrine carpentry,
// and wind chimes. No domestic-house geometry or alternate camera.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';
import {EAST_PORT_SHRINE as S,EAST_PORT_SHRINE_STEPS as STEPS} from './east-port-layout.mjs?v=woodworkVillage1';
const C=v=>new T.Color(v),quad=(g,a,b,c,d,col)=>{face(g,a,b,c,col);face(g,a,c,d,col);};
const mat=celMaterial({vertexColors:true,side:T.DoubleSide});
const tone=(col,f)=>C(col).multiplyScalar(f);
const wood=0x8f4636,dark=0x5d3c31,vermilion=0xb75f47,roof=0x65756a,trim=0x464b43,stone=0xa49d88;
function box(g,x,y,z,w,h,d,col) {
 if(h<=0)return;
 const A=[x-w/2,y,z-d/2],B=[x+w/2,y,z-d/2],D=[x-w/2,y,z+d/2],E=[x+w/2,y,z+d/2],a=[A[0],y+h,A[2]],b=[B[0],y+h,B[2]],d0=[D[0],y+h,D[2]],e=[E[0],y+h,E[2]];
 for(const [u,v,s,t,f] of [[a,d0,e,b,1.06],[A,B,b,a,.83],[B,E,e,b,.91],[E,D,d0,e,.98],[D,A,a,d0,.88],[D,E,B,A,.76]])quad(g,u,v,s,t,tone(col,f));
}
function beam(g,a,b,w,h,col){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
 if(v.lengthSq()<1e-8)return;v.normalize();
 let side=new T.Vector3(0,1,0).cross(v);if(side.lengthSq()<.001)side.set(1,0,0);side.normalize().multiplyScalar(w/2);
 const up=v.clone().cross(side).normalize().multiplyScalar(h/2);
 const pts=p=>[p.clone().sub(side).sub(up),p.clone().add(side).sub(up),p.clone().add(side).add(up),p.clone().sub(side).add(up)].map(q=>q.toArray());
 const aa=pts(A),bb=pts(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(g,aa[i],bb[i],bb[j],aa[j],tone(col,[.85,.96,1.04,.90][i]));}
 quad(g,...aa,C(col));quad(g,...bb,C(col));
}
const mesh=(g,name)=>{const o=new T.Mesh(geometryFor(g),mat);o.name=name;return o;};
const jitter=(i,j)=>.5+.5*Math.sin(i*27.2+j*19.3);
function foot(g,x,z,w,d,top,ground,col=stone){
 const low=Math.min(...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>ground({x:x+i*w*.5,z:z+j*d*.5}))))-.065;
 box(g,x,low,z,w,Math.max(.035,top-low),d,col);
}
// Stone pavers sit on the actual triangulated ground. Every triangle is
// sampled from the underlying surface, so the irregular tiles never float.
function flagstone(g,x,z,w,d,ground,i,j) {
 const a=w/2-.018,b=d/2-.018,k=(jitter(i,j)-.5)*.075;
 const corners=[[x-a+k,z-b],[x+a,z-b+k],[x+a-k,z+b],[x-a,z+b-k]];
 const p=corners.map(([u,v])=>[u,ground({x:u,z:v})+.028,v]);
 quad(g,...p,tone(0xb8b29e,.88+.15*jitter(i+1,j)));
}
function terraceGeometry(ground){
 const g=meshData(),x=S.x,z=(S.terraceBack+S.terraceFront)/2,d=S.terraceFront-S.terraceBack;
 foot(g,x,z,S.terraceW,d,S.terraceY-.025,ground,0x8e8a79);
 // Wide masonry joints along the exposed front/side edges with true depth.
 for(let side of [-1,1]){
  for(let j=0;j<10;j++){const zz=S.terraceBack+(j+.5)*d/10;
   foot(g,x+side*(S.terraceW*.5-.085),zz,.21,d/10-.035,S.terraceY,ground,tone(stone,.87+.20*jitter(j,side)).getHex());}
 }
 for(const [z0,front] of [[S.terraceBack,false],[S.terraceFront,true]])for(let i=0;i<10;i++){
  const xx=x-S.terraceW*.5+(i+.5)*S.terraceW/10;
  if(front&&Math.abs(xx-x)<S.stairHalf+.08)continue;
  foot(g,xx,z0+(front?-.08:.08),S.terraceW/10-.028,.22,S.terraceY,ground,tone(stone,.88+.18*jitter(i,5)).getHex());
 }
 for(let i=0;i<7;i++)for(let j=0;j<8;j++){
  const w=S.terraceW/7,d0=d/8,xx=x-S.terraceW/2+(i+.5)*w,zz=S.terraceBack+(j+.5)*d0;
  box(g,xx,S.terraceY-.035,zz,w-.025,.055,d0-.026,tone(0xc1b8a4,.90+.12*jitter(i,j)).getHex());
 }
 // Stair treads and their height are exactly the walking-surface table.
 for(const [j,q] of STEPS.entries()){
  for(let i=0;i<4;i++){const w=q.half*2/4,xx=q.x-q.half+(i+.5)*w;foot(g,xx,(q.z0+q.z1)/2,w-.013,q.z1-q.z0+.012,q.y,ground,tone(stone,.93+.10*jitter(i,j)).getHex());}
  for(const s of [-1,1])foot(g,q.x+s*(q.half+.08),(q.z0+q.z1)/2,.17,.41,q.y+.075,ground,0x968e7c);
 }
 // Street-to-torii continuous laid stone, using the same real ground mesh.
 for(let j=0,z0=S.stairBottom+.20;z0<=54.02;z0+=.40,j++){
  const xx=S.x-.15*Math.min(1,(z0-S.stairBottom)/1.5);
  for(let i=0;i<4;i++)flagstone(g,xx+(i-1.5)*.46,z0,.455,.39,ground,i,j);
 }
 return g;
}
function stoneLantern(g,x,z,ground){
 const y=ground({x,z});
 foot(g,x,z,.48,.48,y+.10,ground,0x918b7d);box(g,x,y+.10,z,.31,.12,.31,stone);
 box(g,x,y+.22,z,.14,.47,.14,0x9b9481);box(g,x,y+.66,z,.35,.10,.35,0xb9b09d);
 box(g,x,y+.75,z,.30,.29,.30,0x858270);
 for(const s of [-1,1]){box(g,x+s*.083,y+.79,z+.158,.092,.17,.018,0xd5c79f);box(g,x+.158,y+.79,z+s*.083,.018,.17,.092,0xc8b991);}
 box(g,x,y+1.04,z,.39,.06,.39,0x8d8878);
 for(const side of [-1,1]){const a=[x-side*.23,y+1.1,z-.23],b=[x-side*.23,y+1.1,z+.23],c=[x,y+1.25,z+.08],d=[x,y+1.25,z-.08];quad(g,a,b,c,d,tone(0x8d8c7b,.97));}
 for(const side of [-1,1])quad(g,[x-.23,y+1.1,z+side*.23],[x+.23,y+1.1,z+side*.23],[x,y+1.25,z+side*.08],[x,y+1.25,z+side*.08],C(0x9a9687));
 box(g,x,y+1.24,z,.12,.16,.12,0x97917d);
}
function rope(g,x,y,z,half,drop){
 const row=u=>[x+u*half,y-drop*(1-u*u),z];
 for(let i=0;i<24;i++)beam(g,row(-1+i/12),row(-1+(i+1)/12),.065,.065,[0xb9a06c,0xd1b583,0xa78e5a][i%3]);
 for(const u of [-.65,0,.65]){
  const [a,b,c]=row(u);quad(g,[a-.035,b,c+.027],[a+.11,b-.08,c+.033],[a+.03,b-.17,c+.039],[a-.11,b-.11,c+.035],C(0xf2ecdb));
  quad(g,[a+.03,b-.15,c+.043],[a+.10,b-.24,c+.05],[a+.015,b-.34,c+.046],[a-.07,b-.25,c+.044],C(0xe3decd));
 }
}
function toriiGeometry(ground){
 const g=meshData(),{x,z}=S.torii, y=S.lowerY;
 for(const side of [-1,1]){
  const xx=x+side*S.gateHalf;
  foot(g,xx,z,.37,.37,y+.13,ground,stone);box(g,xx,y+.12,z,.27,.35,.28,trim);
  beam(g,[xx,y+.31,z],[xx-side*.045,y+2.38,z],.235,.235,vermilion);
 }
 box(g,x,y+1.78,z,2.98,.16,.30,wood);box(g,x,y+1.94,z,.28,.36,.22,vermilion);
 // Upturned two-part kasagi, wood and dark protective roof.
 for(let i=0;i<14;i++){
  const a=-1+i/7,b=a+1/7,q=(u,h)=>[x+u*1.64,y+2.40+.15*u**4+h,z];
  beam(g,q(a,0),q(b,0),.36,.19,vermilion);beam(g,q(a,.13),q(b,.13),.46,.09,trim);
 }
 rope(g,x,y+1.70,z+.20,1.16,.13);
 return g;
}
function shrineGeometry(){
 const g=meshData(),x=S.x,z=S.z,y=S.terraceY,front=z+S.d*.5,H=1.78,base=y+.22,e=base+H;
 // Stone plinth and projecting raised veranda, actual footprint.
 box(g,x,y-.025,z,S.w+.20,.245,S.d+.20,0x9d9684);
 box(g,x,base-.025,z,S.w+.10,.115,S.d+.11,dark);
 box(g,x,base-.135,front+.12,S.w+.12,.20,.32,0x986a4a);
 for(let i=0;i<2;i++)box(g,x,base-.20+i*.095,front+.18-i*.10,.91,.10,.12,stone);
 // White plaster panels in a vermilion sacred frame, no house window or awning.
 for(const side of [-1,1]){
  box(g,x+side*(S.w*.5-.10),base+.12,z,.12,H-.18,S.d-.12,0xd6ccad);
  box(g,x+side*.85,base+.07,front-.055,.49,H-.13,.12,0xd9ceb0);
  for(let k=0;k<5;k++)box(g,x+side*(S.w*.5-.04),base+.13+k*.109,z,.09,.086,S.d-.10,0x9d6f4d);
  for(const zz of [z-S.d*.42,front-.025])box(g,x+side*(S.w*.5-.12),base,zz,.15,H+.04,.17,vermilion);
  // An inner pair of posts frames the entry and balances the side wall.
  box(g,x+side*.51,base,front+.035,.14,H,.16,vermilion);
  box(g,x+side*(S.w*.5-.09),e-.15,z,.21,.15,S.d+.12,wood);
  box(g,x+side*.78,base+.20,front+.29,.72,.075,.09,wood);
  for(const xx of [x+side*.45,x+side*.82,x+side*1.10])box(g,xx,base+.07,front+.29,.065,.36,.065,vermilion);
 }
 box(g,x,base+.04,z-S.d*.5+.09,S.w-.14,H-.12,.13,0xc5baa0);
 // Closed central sacred lattice doors and carved lintel.
 box(g,x,base+.055,front-.07,1.01,H-.13,.13,dark);
 for(const side of [-1,1]){
  const xx=x+side*.24;
  box(g,xx,base+.10,front+.008,.43,.48,.025,0x875e41);
  for(let i=0;i<4;i++)box(g,xx-.15+i*.10,base+.63,front+.023,.031,.65,.032,0x9d724e);
  for(let j=0;j<4;j++)box(g,xx,base+.66+j*.18,front+.028,.39,.029,.035,wood);
  box(g,x+side*.055,base+.40,front+.038,.04,.12,.035,0xbda16c);
 }
 box(g,x,e-.19,front+.015,S.w+.16,.17,.24,wood);
 box(g,x,e-.05,front+.025,S.w+.28,.12,.31,vermilion);
 for(let i=0;i<7;i++)box(g,x+(i-3)*.33,e-.20,front+.17,.105,.09,.25,0xa7784d);
 // Main irimoya-like swept roof. Sloping front and back, chamfered hips,
 // stepped courses, dark ridge cap, and a separate entry gable.
 const w=S.w*.5+.38,d=S.d*.5+.35,rise=.82;
 const q=(u,t,s,dy=0)=>[x+u*w*(1-.20*t),e+.07+rise*(.54*t+.46*t*t)+.09*u**6*(1-t)+dy,z+s*d*(1-t)];
 const levels=[0,.11,.22,.35,.49,.64,.81,1];
 for(const s of [-1,1])for(let k=0;k<levels.length-1;k++){
  const t=levels[k],n=levels[k+1];
  for(let j=0;j<12;j++){const u=-1+j/6,v=u+1/6;quad(g,q(u,t,s,.01),q(v,t,s,.01),q(v,n,s,.01),q(u,n,s,.01),tone(roof,.90+.13*jitter(j,k)));
   quad(g,q(u,t,s,-.023),q(v,t,s,-.023),q(v,t,s,.014),q(u,t,s,.014),tone(trim,.96));
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){
   const a=levels[i],b=levels[i+1];
   quad(g,q(side,a,-1,-.018),q(side,a,1,-.018),q(side,b,1,-.018),q(side,b,-1,-.018),tone(roof,.92+.10*jitter(i,side)));
   for(const s of [-1,1])beam(g,q(side,a,s,-.014),q(side,b,s,-.014),.105,.105,trim);
  }
  const a=x+side*w*.76;
  beam(g,[a-.11,e+rise+.03,z-.17],[a+.21,e+rise+.38,z+.13],.10,.11,0x9c7447);
  beam(g,[a-.11,e+rise+.03,z+.17],[a+.21,e+rise+.38,z-.13],.10,.11,0x9c7447);
 }
 beam(g,[x-w*.81,e+rise+.065,z],[x+w*.81,e+rise+.065,z],.18,.16,trim);
 for(let i=-2;i<=2;i++)beam(g,[x+i*.44,e+rise+.08,z-.20],[x+i*.44,e+rise+.08,z+.20],.095,.095,0x9b784d);
 // The projecting shrine gable makes its silhouette distinct from a house.
 const gf=front+.48,gb=front-.22,gw=.95;
 const gq=(s,t,v)=>[x+s*gw*(1-t),e+.115+.54*t+.045*(1-t)**4,gb+(gf-gb)*v];
 for(const s of [-1,1])for(let i=0;i<7;i++){const a=i/7,b=(i+1)/7;
  for(let j=0;j<6;j++)quad(g,gq(s,a,j/6),gq(s,a,(j+1)/6),gq(s,b,(j+1)/6),gq(s,b,j/6),tone(roof,.92+.10*jitter(i,j)));
  beam(g,gq(s,a,1),gq(s,b,1),.075,.11,vermilion);
 }
 face(g,[x-gw*.90,e+.105,gf-.034],[x+gw*.90,e+.105,gf-.034],[x,e+.594,gf-.034],C(wood));
 face(g,[x-gw*.70,e+.13,gf-.014],[x+gw*.70,e+.13,gf-.014],[x,e+.49,gf-.014],C(0xb28d62));
 box(g,x,e+.29,gf+.01,.14,.14,.07,0xd0aa74);
 rope(g,x,e-.31,front+.22,.51,.066);
 // Sacrificial offering box, timber slats on the upper surface.
 box(g,x,y+.035,42.89,.95,.42,.37,0x9c6e43);box(g,x,y+.44,42.89,1.02,.08,.43,wood);
 for(let i=0;i<7;i++)box(g,x+(i-3)*.12,y+.51,42.89,.045,.024,.33,0xc6a26a);
 box(g,x,y+.15,43.09,.68,.23,.027,0xb48a56);
 return g;
}
function windChime(parent,x,y,z){
 const g=meshData();
 beam(g,[0,0,0],[0,-.16,0],.012,.012,0x937d61);
 // Small bell bowl with actual curved sides, jade-blue highlights.
 for(let i=0;i<12;i++){const a=i*Math.PI/6,b=a+Math.PI/6,pt=(ang,r,h)=>[r*Math.sin(ang),h,r*Math.cos(ang)];
  quad(g,pt(a,.035,-.16),pt(b,.035,-.16),pt(b,.083,-.25),pt(a,.083,-.25),tone(0x8fc4c2,.90+.14*jitter(i,0)));
  quad(g,pt(a,.083,-.25),pt(b,.083,-.25),pt(b,.072,-.30),pt(a,.072,-.30),C(0x709a9d));
 }
 beam(g,[0,-.25,0],[0,-.48,0],.011,.011,0x73644f);
 quad(g,[-.035,-.43,.008],[.035,-.43,.008],[.035,-.68,.018],[-.035,-.68,.018],C(0xe8d5a8));
 const o=mesh(g,'wind-shrine-chime');o.position.set(x,y,z);parent.add(o);return o;
}
export function mountEastPortShrine(scene,{ground,wind=null,soft=false}){
 const root=new T.Group();root.name='east-port-wind-shrine';scene.add(root);
 const terrace=mesh(terraceGeometry(ground),'wind-shrine-grounded-terrace');root.add(terrace);
 const shrine=new T.Group();shrine.name='wind-shrine-dedicated-carpentry';shrine.add(mesh(shrineGeometry(),'wind-shrine-sacred-building'));root.add(shrine);
 const gate=mesh(toriiGeometry(ground),'wind-shrine-torii');root.add(gate);
 const g=meshData();for(const p of S.lanterns)stoneLantern(g,p.x,p.z,ground);root.add(mesh(g,'wind-shrine-stone-lanterns'));
 const chimes=[-1,1].map(s=>windChime(shrine,S.x+s*1.09,S.terraceY+.22+1.78+.02,S.z+S.d*.5+.31));
 return {root,shrine,gate,terrace,chimes,update(t){const phase=wind?.time?.value??t;chimes.forEach((o,i)=>{o.rotation.z=(soft?.06:.16)*Math.sin(phase*1.65+i*.8);o.rotation.x=.07*Math.sin(phase*1.1+i);});}};
}
