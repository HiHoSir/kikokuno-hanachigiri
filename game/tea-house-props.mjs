import {isGoodsRoomInstance} from './room-service-kind.mjs?v=npcContext1';
// The chain tea house uses the same approved fixture footprints and shared
// interior material families everywhere. Actual turned pottery has an inner
// wall, rim and well; charcoal and skewers are on a real recessed grill.
// Geometry parameters are local metres. Only static batched pieces are added.
export const teaHouseRoom=(plan,instanceId)=>plan?.id==='tea'&&!isGoodsRoomInstance(instanceId);
const cupProfile=[[0,0],[.66,0],[.71,.075],[.89,.39],[1,.91],[.98,1],[.85,.99],[.84,.88],[.64,.18],[0,.17]];
const plateProfile=[[0,0],[.56,0],[.78,.12],[.96,.57],[1,.87],[.98,1],[.84,.97],[.72,.55],[.48,.29],[0,.29]];
const jarProfile=[[0,0],[.66,0],[.86,.13],[1,.37],[.97,.66],[.78,.83],[.57,.90],[.57,.97],[.66,1],[.49,1],[.46,.84],[.38,.16],[0,.14]];
const kettleProfile=[[0,0],[.68,0],[.87,.13],[1,.38],[.94,.69],[.76,.86],[.58,.95],[.51,1],[0,1]];
export function renderTeaHouseProp({type,X,Y,Z,W,D,plan,instanceId,box,round,oval,smallOval=oval,lathe,curve,surface}){
 if(!teaHouseRoom(plan,instanceId))return false;
 const m=(kind,color)=>surface(kind,color);
 const wood=m('wood',0x986e47), dark=m('wood',0x584133),edge=m('wood',0xc29a67),red=m('wood',0x804b37),black=m('wood',0x48392e);
 const iron=m('metal',0x44433f),grate=m('metal',0x88837a),stone=m('stone',0x85715b),earth=m('earth',0x80684f);
 const bamboo=m('wood',0xd3b37a),trayWood=m('wood',0x80563a),cloth=m('fabric',0x6c514e),warmCloth=m('fabric',0xc0a386);
 const white=m('clay',0xd8c9a9),green=m('clay',0x829878),blue=m('clay',0x6b8b89),tea=m('clay',0x76854a);
 const sweets=[m('clay',0xe7d5b0),m('clay',0xc3aa77),m('clay',0x93a16b),m('clay',0xc99883)];
 const B=(x,y,z,w,h,d,c,a=0)=>box(X+x,Y+y,Z+z,w,h,d,c,a);
 const R=(x,y,z,rx,h,rz,c)=>round(X+x,Y+y,Z+z,rx,h,rz,c);
 const O=(x,y,z,rx,ry,rz,c)=>smallOval(X+x,Y+y,Z+z,rx,ry,rz,c);
 // Fallback only for clients that inspect primitive footprints rather than
 // draw the detailed geometry (the live scene supplies both callbacks).
 const L=(x,y,z,rx,h,rz,p,c)=>lathe?lathe(X+x,Y+y,Z+z,rx,h,rz,p,c):R(x,y+h/2,z,rx,h,rz,c);
 const C=(x,y,z,pts,rs,c)=>{if(curve)curve(X+x,Y+y,Z+z,pts,rs,c);else for(let i=0;i<pts.length;i++){const [a,b,d]=pts[i],r=rs[i];O(x+a,y+b,z+d,r,r,r,c);}};
 const tabletop=(h=.37)=>{
  for(const a of [-1,1])for(const b of [-1,1])B(a*W*.39,h*.47,b*D*.34,.065,h*.94,.065,dark);
  for(const a of [-1,1])B(a*W*.39,h-.065,0,.055,.072,D*.84,wood);
  for(const b of [-1,1])B(0,h-.065,b*D*.36,W*.78-.055,.072,.055,wood);
  B(0,h+.034,0,W,.068,D,edge);B(0,h+.012,0,W*.985,.018,D*.985,wood);
  return h+.068;
 };
 const cup=(x,y,z,r=.058,c=white,filled=true)=>{
  const h=r*1.72;L(x,y,z,r,h,r,cupProfile,c);
  if(filled)R(x,y+h*.77,z,r*.77,.008,r*.77,tea);
  // clearly separate little saucer and contrasting pottery ring below lip
  L(x,y+h*.89,z,r*.98,.011,r*.98,[[.85,0],[1,0],[1,1],[.85,1],[.85,0]],c===blue?white:blue);
 };
 const plate=(x,y,z,rx,rz=rx,c=white)=>L(x,y,z,rx,.032,rz,plateProfile,c);
 const jar=(x,y,z,r,h,c=green,lid=true)=>{
  L(x,y,z,r,h,r,jarProfile,c);
  if(lid){R(x,y+h+.008,z,r*.65,.026,r*.65,white);O(x,y+h+.027,z,r*.17,.014,r*.17,wood);}
 };
 const skewer=(x,y,z,len=.27,variant=0,grilled=false)=>{
  const r=Math.min(.039,len*.145);
  B(x,y+.010,z,.012,.012,len,bamboo);
  for(let j=0;j<3;j++){
   const zz=z+(j-1)*len*.235-len*.07;
   const color=grilled?sweets[(j+1)%2]:sweets[(variant+j)%4];
   O(x,y+r*.90,zz,r,r*.91,r*.96,color);
   if(grilled)O(x+.006,y+r*1.70,zz,.018,.006,.020,m('clay',0xaf7c45));
  }
 };
 const tray=(x,y,z,w,d)=>{
  B(x,y+.016,z,w,.032,d,trayWood);
  for(const a of [-1,1])B(x+a*(w/2-.013),y+.045,z,.026,.026,d,edge);
  for(const a of [-1,1])B(x,y+.045,z+a*(d/2-.013),w-.052,.026,.026,edge);
 };
 const kettle=(x,y,z,r=.10,teaPot=false)=>{
  const h=r*1.7,c=teaPot?blue:iron;
  L(x,y,z,r,h,r,kettleProfile,c);
  R(x,y+h+.006,z,r*.58,.023,r*.58,c);
  O(x,y+h+.026,z,r*.16,.018,r*.16,dark);
  const scaled=pts=>pts.map(p=>p.map(k=>k*r/.10));
  C(x,y,z,scaled([[.065,.085,0],[.109,.105,0],[.145,.142,0],[.175,.163,0]]),[.033,.027,.022,.016].map(k=>k*r/.10),c);
  if(teaPot){
   C(x,y,z,scaled([[-.070,.052,0],[-.141,.064,0],[-.151,.122,0],[-.115,.158,0],[-.070,.139,0]]),Array(5).fill(.015*r/.10),c);
  }else{
   C(x,y,z,scaled([[-.086,.104,0],[-.112,.224,0],[-.05,.278,0],[.055,.278,0],[.109,.219,0],[.086,.104,0]]),Array(6).fill(.014*r/.10),iron);
   B(x,y+h-.028,z+r*.91,.085,.017,.018,dark);
  }
 };
 switch(type){
 case 'counter':{
  const h=.88;
  B(0,h*.48,0,W*.94,h*.89,D*.89,wood);B(0,.064,0,W*.96,.13,D*.97,dark);
  B(0,h,0,W,.086,D,edge);B(0,h-.052,0,W*.99,.028,D*.97,red);
  const n=Math.max(4,Math.round(W/.42));
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*W*.88/n;
   B(x,h*.47,D*.442,W*.82/n,h*.66,.034,dark);B(x,h*.47,D*.470,W*.70/n,h*.54,.016,wood);
   B(x,h*.68,D*.48,W*.64/n,.018,.012,edge);
  }
  // The display consists of bamboo trays and actual skewers. A teacup and
  // water cloth sit to one side, leaving a clean place for orders.
  const top=h+.044, tw=Math.min(.46,W*.146),td=Math.min(.36,D*.86);
  for(let i=0;i<3;i++){
   const x=W*(i*.21-.25);tray(x,top,0,tw,td);
   for(const j of [-1,1])skewer(x+j*tw*.19,top+.039,0,Math.min(td*.79,.27),i+1);
  }
  const x=W*.38;cup(x-.11,top,0,.052,blue,false);B(x+.03,top+.014,D*.04,.13,.028,D*.52,warmCloth);
  return true;
 }
 case 'shelf':{
  const h=1.40;
  for(const a of [-1,1])B(a*W*.47,h*.5,0,.060,h,D*.95,dark);
  B(0,h*.50,-D*.43,W*.94,h*.96,.048,wood);B(0,.055,0,W,.11,D,dark);
  for(let i=0;i<3;i++)B(0,.14+i*.42,0,W*.94,.055,D*.97,edge);
  B(0,h,0,W,.06,D,edge);
  // Bottom rice/flour and tea jars, middle cups and bowls, upper shelf
  // storage boxes, folded towels and trays. Every object rests on its shelf.
  for(let j=0;j<4;j++){
   const x=(j-1.5)*W*.196;jar(x,.167,.017,.105,.265,j%2?green:white);
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*W*.23-.13;for(let k=0;k<3;k++)plate(x,.588+k*.028,.008,.083,.083,j%2?white:blue);
   cup(x+.16,.588,.02,.052,white,false);
  }
  for(let j=0;j<4;j++){
   const x=(j-1.5)*W*.19;if(j<2){B(x,1.041+.075,0,.29,.15,D*.72,wood);B(x,1.041+.151,0,.31,.024,D*.76,edge);B(x,1.041+.175,0,.08,.024,.05,dark);}
   else if(j===2){for(let k=0;k<3;k++)B(x,1.041+.024+k*.048,0,.25,.048,D*.70,k%2?cloth:warmCloth);}
   else jar(x,1.017,.01,.087,.21,blue);
  }
  return true;
 }
 case 'tea-table':{
  const top=tabletop(.37);
  const x=-W*.22,z=-D*.04,rx=Math.min(.14,W*.17),rz=Math.min(.132,D*.25);
  plate(x,top,z,rx,rz,white);
  for(const a of [-1,1])skewer(x+a*.043,top+.027,z,rz*1.68,a>0?1:0);
  const q=W*.22,pz=-D*.14;
  kettle(q,top+.002,pz,Math.min(.098,W*.087,D*.20),true);
  cup(q-.13,top,D*.25,.051,white);cup(q+.08,top,D*.25,.051,blue);
  return true;
 }
 case 'bench':{
  const h=.38;
  for(const a of [-1,1]){B(a*W*.37,h*.46,0,.072,h*.92,D*.77,dark);B(a*W*.37,.085,0,.085,.04,D*.91,wood);}
  B(0,h-.09,0,W*.81,.074,.045,wood);B(0,h,0,W,.07,D,edge);
  // narrow handwoven seat mats stay completely on the bench.
  for(const a of [-1,1])B(a*W*.22,h+.045,0,W*.37,.022,D*.84,cloth);
  return true;
 }
 case 'grill':{
  // Real sidewall encloses a recessed charcoal bed; grate sits above, not
  // atop an opaque black box. No added lights, particles or render passes.
  B(0,.095,0,W,.19,D,stone);
  B(0,.25,0,W*.94,.12,D*.94,earth);
  for(const a of [-1,1]){
   B(a*W*.444,.35375,0,W*.112,.3275,D,stone);
   B(0,.35375,a*D*.444,W*.776,.3275,D*.112,stone);
   B(a*W*.443,.535,0,W*.114,.035,D,iron);
   B(0,.535,a*D*.444,W*.772,.035,D*.112,iron);
  }
  for(let i=0;i<8;i++){
   const x=((i%4)-1.5)*W*.16,z=(Math.floor(i/4)-.5)*D*.38;
   O(x,.349+(i%2)*.025,z,.060,.045,.067,m('clay',[0x4c443c,0x5b5043,0x625042][i%3]));
   if(i%3===0)O(x+.012,.392,z,.026,.013,.020,m('clay',0xc58047));
  }
  for(let j=0;j<7;j++)B((j-3)*W*.122,.553,0,.024,.026,D*.80,grate);
  for(let j=0;j<3;j++)skewer((j-1)*W*.25,.577,0,Math.min(.40,D*.65),j,true);
  return true;
 }
 case 'stove':{
  const r=Math.min(W,D)*.42;
  R(0,.055,0,r,.11,r,stone);
  // pottery brazier, inner charcoal visible at its top, iron kettle held
  // on a short grate. A side air opening is bounded by actual columns.
  L(0,.10,0,r,.31,r,jarProfile,earth);
  B(0,.25,r*.84,r*.63,.12,.022,black);
  for(const a of [-1,1])B(a*r*.42,.25,r*.84,r*.16,.16,.036,wood);
  R(0,.36,0,r*.79,.022,r*.79,iron);O(-r*.22,.382,0,r*.17,.021,r*.17,m('clay',0xaa7650));
  for(const a of [-1,1])B(0,.408,a*r*.30,r*1.55,.032,.029,iron);
  kettle(0,.426,0,Math.min(.118,r*.65),false);return true;
 }
 case 'pot':{
  const r=Math.min(W,D)*.42;jar(0,0,0,r,.48,blue,false);
  R(0,.42,0,r*.48,.012,r*.48,m('clay',0x6f9389));
  B(-r*.06,.493,0,r*1.42,.024,.026,bamboo);O(r*.55,.505,0,r*.19,.025,r*.16,edge);
  return true;
 }
 default:return false;
 }
}
