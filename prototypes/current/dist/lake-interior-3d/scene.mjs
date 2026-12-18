import * as T from '../../../../game/assets/three.mjs';
import {toWorld} from './plans.mjs';

const colors={base:0xb39671,wood:0x8f694b,rough:0x8e7457,slats:0xaf9470,wharf:0x8b8878,earth:0x827055,stone:0xaaa08a,garden:0xa2a18b,tatami:0xb6ae76,mat:0xa19268};
const beam=0x655040,wall=0xc9b79c,paper=0xe4d3ae;
const cube=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,20), ball=new T.SphereGeometry(1,16,10);
const mats=new Map(),patterns=new Map();
const rnd=n=>{const x=Math.sin(n*37.21+31.23)*48363.85;return x-Math.floor(x);};
function tint(color){if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color}));return mats.get(color);}
function texture(kind){
 if(patterns.has(kind))return patterns.get(kind);
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#fff9ed';g.fillRect(0,0,128,128);
 const grain=kind==='tatami'||kind==='mat', solid=['earth','garden','stone'].includes(kind);
 if(solid){for(let n=0;n<1400;n++){g.fillStyle=n%4?'#3b30261c':'#ffffff65';g.fillRect(rnd(n)*128,rnd(n+837)*128,1+rnd(n+1280)*2,1);}}
 else if(grain){for(let y=0;y<128;y+=3){g.strokeStyle=y%2?'#4f54262a':'#fffae9';g.beginPath();g.moveTo(0,y);g.lineTo(128,y+1);g.stroke();}
  g.fillStyle='#5c583c9e';g.fillRect(0,0,128,5);g.fillRect(0,123,128,5);
 }else{
  for(let j=0;j<8;j++){const y=j*16;g.fillStyle=['#0000000d','#32170e19','#bd81592b','#ffffff30'][j%4];g.fillRect(0,y,128,16);g.fillStyle='#33231460';g.fillRect(0,y,128,1);g.fillRect(12+(j*43)%100,y,1,16);}
  for(let i=0;i<210;i++){g.strokeStyle=i%2?'#48342815':'#fff9de48';const x=rnd(i)*128,y=rnd(i+800)*128;g.beginPath();g.moveTo(x,y);g.lineTo(Math.min(128,x+4+rnd(i+400)*28),y+.35);g.stroke();}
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
 const m=new T.Mesh(geo,typeof mat==='number'?tint(mat):mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;group.add(m);return m;
}
export function lightRoom(s){
 const fill=new T.HemisphereLight(0xffedcf,0x9b8076,2.03);s.add(fill);
 const sun=new T.DirectionalLight(0xffedd3,1.38);sun.position.set(-4,8,8);s.add(sun);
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
 const ground=(kind,x,y,z,w,d)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),groundMat(kind,w,d));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);g.add(m);};
 plan.floors.forEach(([kind,x,z,w,d,y],i)=>{
  const [X,Z]=toWorld(plan,x+w/2,z+d/2),h=y*f;
  if(kind==='base'||kind==='garden'||kind==='stone'||kind==='wharf'||kind==='wood')box(X,h-.09,Z,w*f,.18,d*f,kind==='garden'?0x787767:0x6a5442);
  ground(kind,X,h+.001*i,Z,w*f,d*f);
 });
 for(const [x,z,X,Z,kind] of plan.walls){
  const [a,b]=toWorld(plan,x,z),[c,d]=toWorld(plan,X,Z),len=Math.hypot(c-a,d-b);
  if(len<.09)continue;
  const A=(a+c)/2,B=(b+d)/2,angle=-Math.atan2(d-b,c-a);
  const axis=Math.abs(d-b)<.03;
  const low=['low','rail','cutside','front','fusuma'].includes(kind);
  const base=plan.id==='inn'&&!['low','cutside','rail'].includes(kind)?.21:.02;
  const h=low?(kind==='fusuma'?.73:.43):kind==='side'&&!axis?.94:2.17;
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
    box(X,lowY-.022,B+.045,W+.13,.067,.28,0x98765b);cursor=R;
   }
   fill(cursor,X,0,h);
   for(const y of [.08,h])box(A,y,B,len+.07,.085,.16,beam);
   if(plan.id==='tea'){
    const [u]=toWorld(plan,238,z);box(u,1.55,B+.10,.62,.83,.032,0xaa895d);box(u,1.58,B+.123,.47,.65,.014,0xe1caa1);
    for(let i=0;i<3;i++)box(u+(i-1)*.105,1.56+.1*(i%2),B+.139,.032,.21-.03*i,.012,0x677454,-.2*i);
   }
   continue;
  }
  box(A,base+h/2,B,len,h,.095,kind==='shoji'||kind==='fusuma'?paper:wall,angle);
  for(const q of [0,h])box(A,base+q,B,len+.07,.085,.15,beam,angle);
  const div=Math.max(1,Math.ceil(len/(kind==='shoji'?.55:1.4)));
  for(let i=0;i<=div;i++){const t=i/div;box(a+(c-a)*t,base+h/2,b+(d-b)*t,.064,h+.03,.13,beam,angle);}
  if(kind==='shoji'||kind==='fusuma'){
   const n=kind==='shoji'?5:2;for(let i=1;i<=n;i++)box(A,base+i*h/(n+1),B,len,.036,.105,0x8d785b,angle);
  }
 }
 const dish=(x,y,z,s=1)=>{round(x,y+.032*s,z,.19*s,.048*s,.145*s,0x534a3e);round(x,y+.068*s,z,.145*s,.021*s,.127*s,0xc9c2a0);};
 const cup=(x,y,z,s=1)=>{round(x,y+.067*s,z,.077*s,.13*s,.077*s,0x9b9873);round(x,y+.133*s,z,.059*s,.011*s,.059*s,0x4b4a2b);};
 for(const [type,x,z,w,d,y] of plan.props){
  const [X,Z]=toWorld(plan,x+w/2,z+d/2),Y=y*f+.02,W=w*f,D=d*f;
  const shadow=contactShadow();shadow.position.set(X,Y+.005,Z);shadow.scale.set(W*1.25,D*1.35,1);g.add(shadow);
  if(type==='lantern'){
   box(X,Y+.076,Z,.21,.15,.21,beam);box(X,Y+.225,Z,.13,.16,.13,0xf0ba6d);box(X,Y+.335,Z,.21,.06,.21,beam);
   for(const a of [-1,1])for(const b of [-1,1])box(X+a*.071,Y+.22,Z+b*.071,.018,.17,.018,beam);
  }else if(type==='counter'||type==='shelf'||type==='display'){
   const h=type==='counter'?.88:type==='shelf'?1.45:.65;
   const cut=type==='shelf'?3:1;
   box(X,Y+h*.46,Z,W*.96,h*.91,D*.85,0x7b5541);
   for(let i=0;i<cut;i++)box(X,Y+h*(i+1)/cut,Z,W,.082,D,0x9d7554);
   for(const u of [-1,1])box(X+u*W*.44,Y+h*.48,Z+D*.47,.07,h*.93,.08,beam);
   if(type==='counter'&&plan.id==='tea'){for(let i=0;i<4;i++){const x=X+W*(.12*i-.28);dish(x,Y+h+.04,Z);for(let j=0;j<3;j++)oval(x+(j-1)*.067,Y+h+.11,Z,.041,.041,.041,[0xcab275,0xdebfa4,0xa8a67c][i%3]);}}
   if(type==='counter'&&plan.id==='inn'){box(X+W*.23,Y+h+.065,Z,.32,.08,.23,0xbdac8e);round(X-W*.27,Y+h+.13,Z,.105,.16,.105,0x907459);}
   if(type==='shelf')for(let i=0;i<5;i++)round(X+W*(i-2)*.17,Y+h*.68,Z+D*.26,.105,.14,.10,i%2?0xc7b291:0x847d63);
  }else if(type==='futon'){
   box(X,Y+.065,Z,W,.13,D,0xc5bb9e);box(X,Y+.145,Z+D*.075,W*.96,.08,D*.75,0x8d8176);box(X,Y+.18,Z-D*.35,W*.64,.09,D*.174,0xdcccaa);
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
   if(type==='roundMeal')round(X,Y+h,Z,W*.5,.06,D*.5,0xa57a59);
   else box(X,Y+h,Z,W,.075,D,0x9f7553);
   if(type==='net'){for(let i=0;i<9;i++){box(X+W*(i/9-.45),Y+h+.046,Z,.012,.014,D*.86,0xc6aa80);if(i<6)box(X,Y+h+.05,Z+D*(i/6-.42),W*.86,.014,.012,0xb49d78);}}
   else if(type!=='bench'){dish(X,Y+h+.06,Z);cup(X+W*.24,Y+h+.06,Z,.85);}
  }else if(type==='screen'){
   for(let i=0;i<3;i++){const a=i%2?.26:-.23;box(X+W*(i/3-.33),Y+.58,Z,W/3,1.16,.044,0xbda785,a);box(X+W*(i/3-.33),Y+1.16,Z,W/3,.045,.065,beam,a);}
  }else if(type==='oars'||type==='gearRack'){
   box(X,Y+.53,Z,W*.84,1.06,D*.43,0x79583e);
   for(let i=0;i<3;i++)box(X+W*(i/3-.33),Y+.45,Z+D*.24,.055,.85,.055,0xb39570);
  }else{
   box(X,Y+.2,Z,W,.4,D,0x806249);box(X,Y+.41,Z,W*1.04,.06,D*1.04,0x9d825c);
   if(type==='floatbox')for(let i=0;i<4;i++)oval(X+W*(i*.23-.34),Y+.47,Z,.09,.085,.08,0xc8a87d);
  }
 }
 if(plan.stones)for(const [x,z] of plan.stones){const [X,Z]=toWorld(plan,x,z);oval(X,.025,Z,.28,.066,.16,0x8d897b);}
 if(plan.pond){const [x,z,w,d]=plan.pond,[X,Z]=toWorld(plan,x,z);round(X,.009,Z,w*f+.17,.07,d*f+.1,0x777a6c);round(X,.051,Z,w*f,.035,d*f,0x638477);
  for(let i=0;i<10;i++){const m=box(X+(.5-rnd(i))*.9,.078,Z+(.5-rnd(i+71))*.35,.13+rnd(i+90)*.15,.004,.012,0xa5bba1);ripples.push([m,m.position.x,m.position.z,i]);}}
 if(plan.tree){const [X,Z]=toWorld(plan,...plan.tree.slice(0,2));round(X,.6,Z,.083,1.2,.077,0x6b5040);for(let i=0;i<8;i++)oval(X+(.5-rnd(i))*.9,1.2+rnd(i+3)*.68,Z+(.5-rnd(i+9))*.84,.48,.29,.43,[0x84724d,0x9a8e56,0x626f4a][i%3]);}
 if(plan.edgeWater){const [X,Z]=toWorld(plan,386,150);box(X,-.09,Z,3.7,.089,5.05,0x557e78);
  for(let i=0;i<22;i++){const m=box(X+(.5-rnd(i))*.57,-.032,Z+(.5-rnd(i+71))*4.12,.13+rnd(i+90)*.15,.004,.012,0xa2b3a0);ripples.push([m,m.position.x,m.position.z,i]);}}
 return {update(t){for(const [m,x,z,i] of ripples){m.position.x=x+.06*Math.sin(t*.9+i);m.position.z=z+.018*Math.cos(t*1.25+i);m.scale.x=.17+.08*Math.sin(t*1.7+i);}}};
}
async function spriteTexture(ref){
 const png=ref.single??ref.atlas+'.png',image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL(png,import.meta.url).href;});
 let tex;
 if(ref.atlas){
  const a=await fetch(new URL(ref.atlas+'.json',import.meta.url)).then(r=>r.json());
  const c=document.createElement('canvas');c.width=a.size[0];c.height=a.size[1];c.getContext('2d').drawImage(image,(a.frames?.look3??3)*c.width,0,c.width,c.height,0,0,c.width,c.height);tex=new T.CanvasTexture(c);
 } else tex=new T.Texture(image);
 tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;return tex;
}
export async function addStaff(scene,plan){
 await Promise.all(plan.staff.map(async ref=>{
  const map=await spriteTexture(ref);
  const m=new T.Sprite(new T.SpriteMaterial({map,alphaTest:.28,depthWrite:true,transparent:false}));
  const [x,z]=toWorld(plan,ref.x,ref.z);m.position.set(x,plan.level(ref.x,ref.z)*plan.scale,z);m.center.set(.5,.083);m.scale.set(1.38,2.07,1);scene.add(m);
 }));
}
