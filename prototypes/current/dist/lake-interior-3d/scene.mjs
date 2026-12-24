import {merchantPose} from '../gear-study/staff.mjs';
import * as T from '../../../../game/assets/three.mjs';
import {toWorld} from './plans.mjs?v=contactLine1';
import {staffMotion} from './staff-motion.mjs?v=interiorGreeting1';

// 湖畔集落の色・木組みは全施設で共通。一室だけの色設定は使わず、用途は造作で変える。
const colors={base:0x937657,wood:0x746049,rough:0x827059,slats:0x9e8a6e,wharf:0x777b70,earth:0x827762,stone:0x9c9988,garden:0x939588,tatami:0x9ea17a,mat:0xa39d74};
const beam=0x514739,wall=0xb8ab88,paper=0xd8cbb0;
const ink=0x39362c,water=0x68857b,stone=0x7c7c70,rim=0x97836a,join=0x76604b,lacquer=0x624c40;
const cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,20), ball=new T.SphereGeometry(1,16,10);
const mats=new Map(),patterns=new Map();
const rnd=n=>{const x=Math.sin(n*37.21+31.23)*48363.85;return x-Math.floor(x);};
function tint(color){if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color);}
function texture(kind){
 if(patterns.has(kind))return patterns.get(kind);
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#f8f4e8';g.fillRect(0,0,128,128);
 const grain=kind==='tatami'||kind==='mat', solid=['earth','garden','stone'].includes(kind);
 if(solid){for(let n=0;n<1400;n++){g.fillStyle=n%4?'#3b30261c':'#ffffff65';g.fillRect(rnd(n)*128,rnd(n+837)*128,1+rnd(n+1280)*2,1);}}
 else if(grain){for(let y=0;y<128;y+=3){g.strokeStyle=y%2?'#4f54262a':'#fffae9';g.beginPath();g.moveTo(0,y);g.lineTo(128,y+1);g.stroke();}
  g.fillStyle='#5c583c9e';g.fillRect(0,0,128,5);g.fillRect(0,123,128,5);
 }else{
  for(let j=0;j<8;j++){const y=j*16;g.fillStyle=['#0000000d','#32170e19','#bd81592b','#ffffff30'][j%4];g.fillRect(0,y,128,16);g.fillStyle='#332d2539';g.fillRect(0,y,128,1);g.fillRect(12+(j*43)%100,y,1,16);g.fillStyle='#fdf8d529';g.fillRect(0,y+1,128,1);}
  for(let i=0;i<210;i++){g.strokeStyle=i%2?'#48342810':'#fff9de28';const x=rnd(i)*128,y=rnd(i+800)*128;g.beginPath();g.moveTo(x,y);g.lineTo(Math.min(128,x+4+rnd(i+400)*28),y+.35);g.stroke();}
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=3;patterns.set(kind,tex);return tex;
}
const floorMats=new Map();
function groundMat(kind,w,d){
 const u=Math.max(.5,Math.round(w*2)/2),v=Math.max(.5,Math.round(d*3)/2),key=[kind,u,v].join('|');
 if(!floorMats.has(key)){const map=texture(kind).clone();map.repeat.set(u,v);map.needsUpdate=true;floorMats.set(key,new T.MeshLambertMaterial({color:colors[kind]??colors.wood,map}));}return floorMats.get(key);
}
function mesh(group,geo,mat,x,y,z,w,h,d,angle=0){
 if(w<=0||h<=0||d<=0)return;
 const m=new T.Mesh(geo,typeof mat==='number'?tint(mat):mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;m.castShadow=h>=.24&&w>=.13&&d>=.08;m.receiveShadow=true;group.add(m);return m;
}
export function lightRoom(s){
 s.userData.actorEnvironment='interior';
 const fill=new T.HemisphereLight(0xe7e7dc,0x847663,1.87);s.add(fill);
 const sun=new T.DirectionalLight(0xffeace,1.42);sun.position.set(-5,8,6);
 sun.castShadow=true;sun.shadow.mapSize.set(768,768);
 Object.assign(sun.shadow.camera,{left:-7.3,right:7.3,top:6.4,bottom:-6.4,near:.9,far:21});
 sun.shadow.bias=-.00024;sun.shadow.normalBias=.037;sun.shadow.radius=2;
 sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;s.add(sun);
 const lake=new T.DirectionalLight(0xb6d4c4,.37);lake.position.set(4,2,-5);s.add(lake);
}
let shadowMat;
export function contactShadow(){
 if(!shadowMat){
  const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,2,16,16,16);r.addColorStop(0,'#32261d79');r.addColorStop(1,'#32261d00');g.fillStyle=r;g.fillRect(0,0,32,32);
  shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 }
 const m=new T.Mesh(new T.PlaneGeometry(1,1),shadowMat);m.rotation.x=-Math.PI/2;return m;
}
export function buildInterior(s,plan){
 const g=new T.Group();s.add(g);const f=plan.scale,ripples=[];
 const box=(x,y,z,w,h,d,c,a)=>mesh(g,cube,c,x,y,z,w,h,d,a);
 const round=(x,y,z,rx,h,rz,c)=>mesh(g,cylinder,c,x,y,z,rx,h,rz);
 const oval=(x,y,z,rx,ry,rz,c)=>mesh(g,ball,c,x,y,z,rx,ry,rz);
 const ground=(kind,x,y,z,w,d)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),groundMat(kind,w,d));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;g.add(m);};
 plan.floors.forEach(([kind,x,z,w,d,y],i)=>{
  const [X,Z]=toWorld(plan,x+w/2,z+d/2),h=y*f;
  if(['base','garden','stone','wharf','wood','boards'].includes(kind)){
   box(X,h-.143,Z,w*f,.26,d*f,kind==='garden'?stone:beam);
   if((kind==='base'||kind==='wharf')&&w*f>1&&d*f>1){
    box(X,h-.055,Z+d*f*.5-.035,w*f,.105,.075,join);
    box(X+w*f*.5-.032,h-.055,Z,.071,.105,d*f,join);
   }
  }
  ground(kind,X,h+.003+.001*i,Z,w*f,d*f);
 });
 for(const [x,z,X,Z,kind] of plan.walls){
  const [a,b]=toWorld(plan,x,z),[c,d]=toWorld(plan,X,Z),len=Math.hypot(c-a,d-b);
  if(len<.09)continue;
  const A=(a+c)/2,B=(b+d)/2,angle=-Math.atan2(d-b,c-a);
  const axis=Math.abs(d-b)<.03;
  const low=['low','rail','cutside','front','fusuma'].includes(kind);
  const base=plan.id==='inn'&&!['low','cutside','rail'].includes(kind)?.21:.02;
  const h=low?(kind==='fusuma'?.73:kind==='front'?.58:.43):kind==='side'&&!axis?.97:2.14;
  const line=(y,t,d,mat=beam)=>box(A,base+y,B,len+.026,t,d,mat,angle);
  const member=(t,y,H,width=.105,mat=beam)=>box(a+(c-a)*t,base+y,b+(d-b)*t,width,H,.18,mat,angle);
  const wallFoot=contactShadow();wallFoot.rotation.z=angle;wallFoot.position.set(A,base+.019,B);wallFoot.scale.set(len,.43,1);g.add(wallFoot);
  if(kind==='window-wall'){
   let cursor=x;
   const fill=(L,R,U,H)=>{const [X]=toWorld(plan,(L+R)/2,z);box(X,U+H/2,B,(R-L)*f,H,.12,wall);};
   for(const aperture of plan.windows){
    const {x:L,w,y:lo,h:height,cols,rows,kind}=aperture,R=L+w,lowY=lo*f,highY=(lo+height)*f;
    fill(cursor,L,0,h);fill(L,R,0,lowY);fill(L,R,highY,h-highY);
    const [X]=toWorld(plan,(L+R)/2,z),W=w*f,H=highY-lowY,Y=(highY+lowY)/2;
    box(X,Y,B-.115,W,H,.021,{paper:0xe4d2a4,water:0x728e81,garden:0xa8ac79}[kind]);
    if(kind==='garden')for(let n=0;n<5;n++)oval(X+(rnd(n)-.5)*W*.72,lowY+H*.47,B-.072,.18,.20,.018,[0x839465,0x9dac76,0x687c4b][n%3]);
    if(kind==='water')for(let n=0;n<5;n++)box(X+(rnd(n)-.5)*W*.51,lowY+H*(n+1)/7,B-.071,W*.27,.012,.013,0xadba9e);
    for(let i=0;i<=cols;i++)box(X+W*(i/cols-.5),Y,B+.015,.044,H,.09,beam);
    for(let i=0;i<=rows;i++)box(X,lowY+H*i/rows,B+.015,W,.046,.09,beam);
    box(X,lowY-.021,B+.083,W+.18,.066,.32,join);
    box(X,highY+.035,B+.04,W+.19,.086,.24,beam);
    box(X-W*.5-.032,Y,B+.025,.091,H+.16,.20,join);
    box(X+W*.5+.032,Y,B+.025,.091,H+.16,.20,join);
    cursor=R;
   }
   fill(cursor,X,0,h);
   line(.065,.15,.18);line(.39,.05,.15,join);line(h,.155,.27);
   box(A,.205,B+.062,len,.387,.045,0x756958);
   const q=Math.max(2,Math.round(len/.29));
   for(let j=1;j<q;j++)box(a+(c-a)*j/q,.203,B+.091,.016,.344,.016,ink);
   [0,.36,.7,1].forEach(j=>member(j,h*.51,h,.14));
   if(plan.id==='tea'){
    const [u]=toWorld(plan,238,z);box(u,1.55,B+.10,.62,.83,.032,0xaa895d);box(u,1.58,B+.123,.47,.65,.014,0xe1caa1);
    for(let i=0;i<3;i++)box(u+(i-1)*.105,1.56+.1*(i%2),B+.139,.032,.21-.03*i,.012,0x677454,-.2*i);
   }
   continue;
  }
  box(A,base+h/2,B,len,h,.095,kind==='shoji'||kind==='fusuma'?paper:wall,angle);
  line(.025,.116,.20);line(h,.108,low?.19:.26);
  if(!low)line(h-.18,.037,.18,join);
  if(kind==='rail'||kind==='front'||kind==='cutside')line(.22,.043,.125,join);
  const div=Math.max(1,Math.ceil(len/(kind==='shoji'?.55:1.45)));
  for(let i=0;i<=div;i++){
   const q=i/div;
   member(q,h*.5,h,i===0||i===div?.117:.055,i===0||i===div?beam:join);
   if(!low&&i%2===0&&kind!=='shoji')member(q,h-.12,.27,.16);
  }
  if(kind==='shoji'||kind==='fusuma'){
   const n=kind==='shoji'?5:2;
   for(let i=1;i<=n;i++)line(i*h/(n+1),.027,.116,join);
   if(kind==='fusuma'){line(.19,.34,.114,0xb3a785);member(.7,.42,.055,.053,ink);}
   if(kind==='shoji'&&axis)line(.10,.203,.115,0x83765e);
  }
 }
 const dish=(x,y,z,s=1)=>{round(x,y+.032*s,z,.19*s,.048*s,.145*s,0x534a3e);round(x,y+.068*s,z,.145*s,.021*s,.127*s,0xc9c2a0);};
 const apron=(x,y,z,w,d,h)=>{box(x,y+h-.09,z+d*.39,w*.88,.115,.048,join);box(x+w*.405,y+h-.09,z,.047,.115,d*.86,join);};
 const cup=(x,y,z,s=1)=>{round(x,y+.067*s,z,.077*s,.13*s,.077*s,0x9b9873);round(x,y+.133*s,z,.059*s,.011*s,.059*s,0x4b4a2b);};
 for(const [type,x,z,w,d,y] of plan.props){
  const [X,Z]=toWorld(plan,x+w/2,z+d/2),Y=y*f+.02,W=w*f,D=d*f;
  const shadow=contactShadow();shadow.position.set(X,Y+.005,Z);shadow.scale.set(W*1.25,D*1.35,1);g.add(shadow);
  if(type==='lantern'){
   box(X,Y+.076,Z,.27,.14,.27,stone);box(X,Y+.175,Z,.18,.075,.18,ink);
   box(X,Y+.277,Z,.155,.14,.155,0xe6c594);box(X,Y+.376,Z,.24,.068,.24,beam);
   box(X,Y+.424,Z,.155,.055,.153,join);
   for(const a of [-1,1])for(const b of [-1,1])box(X+a*.083,Y+.28,Z+b*.083,.022,.19,.022,beam);
  }else if(type==='counter'||type==='shelf'||type==='display'){
   const h=type==='counter'?.88:type==='shelf'?1.45:.65;
   const cut=type==='shelf'?3:1;
   box(X,Y+h*.47,Z-.018,W*.94,h*.86,D*.82,lacquer);
   box(X,Y+.073,Z,W*.98,.14,D*.92,beam);
   for(let i=0;i<cut;i++)box(X,Y+h*(i+1)/cut,Z,W,.062,D,join);
   box(X,Y+h+.043,Z,W*1.04,.072,D*1.09,rim);
   const n=Math.max(2,Math.round(W/.42));
   for(let k=0;k<n;k++){
    const a=X+W*(k+.5-n/2)/n;
    box(a,Y+h*.45,Z+D*.43,W/n-.028,h*.65,.033,k%3===0?0x705b49:0x675241);
    if(type==='shelf'&&k%2)round(a,Y+h*.49,Z+D*.47,.027,.033,.027,0xa18b64);
   }
   for(const u of [-1,1])box(X+u*W*.46,Y+h*.48,Z+D*.445,.074,h*.93,.10,beam);
   if(type==='counter'&&plan.id==='tea'){for(let i=0;i<4;i++){const x=X+W*(.12*i-.28);dish(x,Y+h+.04,Z);for(let j=0;j<3;j++)oval(x+(j-1)*.067,Y+h+.11,Z,.041,.041,.041,[0xcab275,0xdebfa4,0xa8a67c][i%3]);}}
   if(type==='counter'&&plan.id==='inn'){box(X+W*.23,Y+h+.065,Z,.32,.08,.23,0xbdac8e);round(X-W*.27,Y+h+.13,Z,.105,.16,.105,0x907459);}
   if(type==='shelf')for(let i=0;i<5;i++)round(X+W*(i-2)*.17,Y+h*.68,Z+D*.26,.105,.14,.10,i%2?0xc7b291:0x847d63);
  }else if(type==='armory-armor'||type==='armory-swords'){
   // Same display arrangement as the accepted gear-study: the left bay has
   // lacquered lamellar armor, the right bay holds sheathed swords.
   const hi=type==='armory-armor'?1.58:1.47;
   box(X,Y+hi*.46,Z-D*.42,W,hi*.90,.08,lacquer);
   for(const a of [-1,1])box(X+a*W*.47,Y+hi*.50,Z,.095,hi,D,beam);
   box(X,Y+.10,Z,W,.20,D,beam);box(X,Y+.23,Z,W*.98,.07,D,rim);
   box(X,Y+hi,Z-D*.28,W*1.04,.088,D*.45,rim);
   if(type==='armory-armor'){
    box(X,Y+.28,Z,W*.96,.052,D*.86,0x56636b);
    for(let i=0;i<3;i++){
     const u=X+(i-1)*W*.30,k=[0x80583c,0x455e72,0x515f51][i],trim=[0xb39159,0x9eafb0,0x929879][i];
     box(u,Y+.34,Z,.43,.10,.42,0x71523b);
     box(u,Y+.66,Z,.29,.56,.22,k);
     for(let j=0;j<5;j++){
      const yy=Y+.44+j*.089;
      box(u,yy,Z+.127,.30,.074,.025,k);
      for(const side of [-1,1])box(u+side*.091,yy,Z+.143,.014,.067,.015,trim);
     }
     for(const side of [-1,1])for(let j=0;j<3;j++)box(u+side*(.19+j*.014),Y+.86-j*.08,Z+.004,.16,.079,.25,k,side*.045);
     for(const side of [-1,1])box(u+side*.10,Y+.37,Z+.105,.15,.20,.13,k);
     oval(u,Y+1.11,Z,.153,.14,.146,k);
     box(u,Y+1.015,Z+.113,.24,.048,.11,trim);
     for(const side of [-1,1])box(u+side*.139,Y+.999,Z,.035,.105,.19,k);
    }
   }else{
    for(let j=0;j<3;j++){
     const h=Y+.40+j*.37;
     box(X,h-.084,Z,W*.92,.06,D*.83,0x5c676b);
     for(const side of [-1,1])box(X+side*W*.25,h+.018,Z,.064,.14,D*.31,beam);
     box(X-W*.09,h+.122,Z+.03,W*.70,.072,.08,[0x443e3a,0x926446,0x514d56][j],-.015);
     box(X+W*.27,h+.122,Z+.03,.043,.103,.11,0xa48956);
     box(X+W*.36,h+.122,Z+.03,W*.16,.06,.067,0x534234);
     for(let k=0;k<4;k++)box(X+W*.29+k*W*.035,h+.122,Z+.064,.020,.057,.012,0xc2ad83);
    }
   }
  }else if(type==='armory-fitting'){
   for(const a of [-1,1])for(const b of [-1,1])box(X+a*W*.38,Y+.18,Z+b*D*.34,.073,.36,.071,beam);
   box(X,Y+.40,Z,W,.073,D,rim);
   for(let j=0;j<3;j++)for(let k=0;k<2;k++)box(X+(j-1)*W*.29+(k-.5)*.10,Y+.49,Z+.02,.11,.12,.25,[0x6a4e36,0x526776,0x6d7770][j]);
  }else if(type==='futon'){
   box(X,Y+.052,Z,W,.104,D,0xc4b9a0);
   box(X,Y+.113,Z+D*.055,W*.98,.069,D*.78,0x827c70);
   box(X,Y+.151,Z-D*.27,W*.95,.053,D*.12,0x99917e);
   oval(X,Y+.175,Z-D*.37,W*.32,.063,D*.087,0xd6c8aa);
   for(const side of [-1,1])box(X+side*W*.43,Y+.154,Z+D*.076,.026,.015,D*.66,0x686256);
  }else if(type==='storageJar'){
   oval(X,Y+.25,Z,W*.46,.25,D*.46,0x92704e);round(X,Y+.47,Z,W*.24,.16,D*.24,0x826148);round(X,Y+.558,Z,W*.28,.04,D*.28,0xb18a61);round(X,Y+.58,Z,W*.20,.018,D*.20,0x4c3a2a);
  }else if(type==='grill'||type==='stove'||type==='pot'||type==='washTub'){
   if(type==='grill'){
    box(X,Y+.29,Z,W,.58,D,0x665043);box(X,Y+.584,Z,W*.94,.04,D*.95,0x383332);
    for(let n=1;n<6;n++)box(X+W*(n/6-.5),Y+.62,Z,.025,.025,D*.92,0xa49073);
    for(let n=0;n<3;n++)oval(X+(n-1)*.16,Y+.66,Z,.038,.04,.055,0xe2ae68);
   }else{
    round(X,Y+.24,Z,W*.46,.48,D*.46,type==='washTub'?0x82674c:0x6c6558);round(X,Y+.486,Z,W*.41,.032,D*.41,type==='washTub'?0x798e80:0x454543);
    if(type==='washTub')for(const j of [.12,.33])round(X,Y+j,Z,W*.465,.031,D*.465,0xa88a68);
   }
  }else if(['table','tea-table','roundMeal','bench','net'].includes(type)){
   const h=type==='bench'?.38:type==='net'?.74:.39;
   for(const i of [-1,1])for(const j of [-1,1])box(X+i*W*.39,Y+h*.45,Z+j*D*.36,.065,h*.9,.068,beam);
   if(type==='roundMeal'){round(X,Y+h-.037,Z,W*.46,.082,D*.46,join);round(X,Y+h,Z,W*.5,.061,D*.5,rim);}
   else{apron(X,Y,Z,W,D,h);box(X,Y+h,Z,W,.069,D,rim);box(X,Y+h-.034,Z,W*.98,.025,D*.97,join);}
   if(type==='net'){for(let i=0;i<9;i++){box(X+W*(i/9-.45),Y+h+.046,Z,.012,.014,D*.86,0xc6aa80);if(i<6)box(X,Y+h+.05,Z+D*(i/6-.42),W*.86,.014,.012,0xb49d78);}}
   else if(type!=='bench'){dish(X,Y+h+.06,Z);cup(X+W*.24,Y+h+.06,Z,.85);}
  }else if(type==='kitchen'||type==='hearth'){
   const high=type==='kitchen'?.44:.16;
   box(X,Y+high*.5,Z,W,high,D,0x6e6555);
   box(X,Y+high+.018,Z,W*.71,.044,D*.73,0x4c473c);
   for(let i=0;i<7;i++)oval(X+W*(rnd(i)-.5)*.45,Y+high+.037,Z+D*(rnd(i+29)-.5)*.45,.045,.027,.055,[0x544238,0x725643,0xa06542][i%3]);
   const rx=Math.min(W,D)*.18;
   round(X-W*.07,Y+high+.12,Z,rx,.16,rx,ink);oval(X-W*.07,Y+high+.204,Z,rx*.81,.045,rx*.81,0x716f60);
   box(X-W*.07,Y+high+.245,Z,.042,.041,.045,ink);
  }else if(type==='loom'){
   const timber=0x634b36,cloth=0xa79d80;
   for(const a of [-1,1]){
    for(const b of [-1,1])box(X+a*W*.43,Y+.65,Z+b*D*.37,.088,1.30,.081,timber);
    box(X+a*W*.43,Y+.82,Z,.079,.082,D*.84,join);
   }
   for(const b of [-1,1])box(X,Y+1.23,Z+b*D*.37,W*.92,.092,.067,timber);
   box(X,Y+.72,Z,W*.77,.045,D*.66,cloth);
   for(let i=0;i<19;i++)box(X+W*(i/24-.375),Y+.749,Z,.009,.009,D*.73,i%4?0xc2af88:0x5b6872);
   round(X,Y+.715,Z+D*.32,W*.39,.065,.071,join);
  }else if(type==='cloth'||type==='thread'||type==='spools'){
   box(X,Y+.21,Z,W,.42,D,lacquer);
   for(let i=0;i<3;i++)box(X+W*(i-1)*.27,Y+.47,Z,D*.10+W*.19,.095,D*.67,[0x69747d,0xa1907e,0xbeb393][i]);
  }else if(type==='screen'){
   for(let i=0;i<3;i++){const a=i%2?.26:-.23;box(X+W*(i/3-.33),Y+.58,Z,W/3,1.16,.044,0xbda785,a);box(X+W*(i/3-.33),Y+1.16,Z,W/3,.045,.065,beam,a);}
  }else if(type==='oars'||type==='gearRack'){
   box(X,Y+.53,Z,W*.84,1.06,D*.43,0x79583e);
   for(let i=0;i<3;i++)box(X+W*(i/3-.33),Y+.45,Z+D*.24,.055,.85,.055,0xb39570);
  }else{
   box(X,Y+.2,Z,W,.4,D,lacquer);box(X,Y+.41,Z,W*1.04,.06,D*1.04,rim);
   for(const a of [-1,1])box(X+a*W*.385,Y+.21,Z+D*.51,.043,.37,.025,join);
   box(X,Y+.267,Z+D*.53,.10,.057,.042,ink);
   if(type==='floatbox')for(let i=0;i<4;i++)oval(X+W*(i*.23-.34),Y+.47,Z,.09,.085,.08,0xc8a87d);
  }
 }
 if(plan.stones)for(const [x,z] of plan.stones){const [X,Z]=toWorld(plan,x,z);oval(X,.025,Z,.28,.066,.16,stone);}
 if(plan.pond){const [x,z,w,d]=plan.pond,[X,Z]=toWorld(plan,x,z);round(X,.009,Z,w*f+.17,.07,d*f+.1,0x777a6c);round(X,.051,Z,w*f,.035,d*f,water);
  for(let i=0;i<10;i++){const m=box(X+(.5-rnd(i))*.9,.078,Z+(.5-rnd(i+71))*.35,.13+rnd(i+90)*.15,.004,.012,0xa5bba1);ripples.push([m,m.position.x,m.position.z,i]);}}
 if(plan.tree){const [X,Z]=toWorld(plan,...plan.tree.slice(0,2));round(X,.6,Z,.083,1.2,.077,0x6b5040);for(let i=0;i<8;i++)oval(X+(.5-rnd(i))*.9,1.2+rnd(i+3)*.68,Z+(.5-rnd(i+9))*.84,.48,.29,.43,[0x737c54,0x8f9567,0x59674c][i%3]);}
 if(plan.edgeWater){const [X,Z]=toWorld(plan,386,150);box(X,-.09,Z,3.7,.089,5.05,water);
  for(let i=0;i<22;i++){const m=box(X+(.5-rnd(i))*.57,-.032,Z+(.5-rnd(i+71))*4.12,.13+rnd(i+90)*.15,.004,.012,0xa1b3a2);ripples.push([m,m.position.x,m.position.z,i]);}}
 const thresholds={inn:[119,194,566],tea:[72,172,268],gear:[157,260,264],home:[plan.door?.[0],plan.door?.[1],244]};
 const [x0,x1,z0]=thresholds[plan.id]??[...plan.door,plan.entry[1]];
 for(const x of [x0,x1]){
  const [X,Z]=toWorld(plan,x,z0);box(X,.43,Z,.146,.86,.163,beam);
  box(X,.068,Z,.195,.136,.207,stone);
  box(X,.835,Z,.185,.060,.193,join);
 }
 return {update(t){for(const [m,x,z,i] of ripples){m.position.x=x+.06*Math.sin(t*.9+i);m.position.z=z+.018*Math.cos(t*1.25+i);m.scale.x=.17+.08*Math.sin(t*1.7+i);}}};
}
async function staffArt(ref,approachBow){
 const png=ref.counterAtlas??ref.single??ref.atlas+'.png';
 const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL(png,import.meta.url).href;});
 let map,motion,paint;
 if(ref.counterAtlas){
  const c=document.createElement('canvas');c.width=96;c.height=144;const ctx=c.getContext('2d');map=new T.CanvasTexture(c);
  let row=-1;
  paint=pose=>{if(row===pose.row)return;row=pose.row;ctx.clearRect(0,0,96,144);ctx.drawImage(image,0,row*144,96,144,0,0,96,144);map.needsUpdate=true;};
  motion={reset(){row=-1;},greet(){},update(guest){return {row:merchantPose({x:guest.x,y:guest.z}),col:0};}};
  paint({row:0});
 }else if(ref.atlas){
  const a=await fetch(new URL(ref.atlas+'.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('店員のモーションを読み込めませんでした');return r.json();});
  const c=document.createElement('canvas'),[w,h]=a.size;
  c.width=w;c.height=h;const g=c.getContext('2d');map=new T.CanvasTexture(c);
  let col=-1,row=-1;
  paint=(pose)=>{
   if(col===pose.col&&row===pose.row)return;
   ({col,row}=pose);g.clearRect(0,0,w,h);g.drawImage(image,col*w,row*h,w,h,0,0,w,h);map.needsUpdate=true;
  };
  motion=staffMotion(a,ref,approachBow);
  paint(motion.update(ref,0,0,false));
 }else map=new T.Texture(image);
 map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 return {map,motion,paint};
}
// The camera pitches down but staff stand vertically. A fully camera-facing sprite
// leans into furniture behind it, letting the depth buffer cut through the hair.
const staffPlane=new T.PlaneGeometry(1,1).translate(0,.5-.083,0);
export function staffBillboard(map,yaw,elevation){
 const staff=new T.Mesh(staffPlane,new T.MeshBasicMaterial({map,alphaTest:.28,depthWrite:true}));
 staff.rotation.y=yaw;
 staff.scale.set(1.38,2.07/Math.cos(elevation),1);
 return staff;
}
export async function addStaff(scene,plan,yaw,elevation){
 const members=await Promise.all(plan.staff.map(async ref=>{
  const {map,motion,paint}=await staffArt(ref,plan.id==='tea');
  const m=staffBillboard(map,yaw,elevation);
  const [x,z]=toWorld(plan,ref.x,ref.z);m.position.set(x,plan.level(ref.x,ref.z)*plan.scale,z);scene.add(m);
  return {motion,paint};
 }));
 const animated=members.filter(m=>m.motion);
 return {
  reset(){for(const {motion} of animated)motion.reset();},
  greet(guest,now){for(const {motion} of animated)motion.greet(guest,now);},
  update(guest,now,dt,serviceReady){
   let state;
   for(const {motion,paint} of animated){state=motion.update(guest,now,dt,serviceReady);paint(state);}
   return state??null;
  },
 };
}
