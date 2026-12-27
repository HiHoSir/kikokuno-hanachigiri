import {xy,A,B,C,D,depth} from '../inn-study/space.mjs';
import {box} from '../inn-study/architecture.mjs';
import {face,line,ell,oak,walnut,edge,black} from '../tea-study/props.mjs';
import {shadow} from '../tea-study/art.mjs';
import {furniture,grounding,ellipse} from './objects.mjs?v=hozuki-homes1';
import {opening,drawWindowLight} from './window-light.mjs';
import {drawPane,wallSections} from './window-frame.mjs';
const col={
 earth:['#827152','#524b39','#9d8767'],boards:['#6f4d39','#503d31','#a17f58'],
 wharf:['#6d6555','#474a41','#a1967a'],tatami:['#7d7c55','#5d6145','#aaa174'],
 rough:['#625342','#454135','#9e886b'],mat:['#867552','#6f6549','#a4966d'],slats:['#7a6e4c','#484837','#b1a377'],work:['#766044','#554737','#a68b66'],stone:['#847562','#5d5246','#9e927d'],
 wall:['#ab906c','#7e674c','#ccb28b'],seaWall:['#a39679','#746653','#c5b69a'],paper:['#b2a084','#897761','#d5c4a1']
};
const random=i=>{const v=Math.sin(i*91.73+38.194)*43758.5449;return v-Math.floor(v)};
function quad(c,x,y,w,h,z,color){face(c,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],color);}
function material(c,kind,x,y,w,h,z){
 quad(c,x,y,w,h,z,col[kind][2]);
 c.save();
 const g=(i,j,k)=>random(i*931+j*321+k*15);
 if(kind==='boards'||kind==='wharf'||kind==='work'||kind==='rough'){
  const colors=kind==='rough'?['#85745f','#927a62','#87765f','#927e64','#9b866a']:kind==='wharf'?['#8f866d','#9a9179','#a2997f','#847e68']:kind==='work'?['#927654','#977a57','#9e835f','#8f7454']:['#9f7b57','#936f50','#a68561','#937354','#a5825f'];
  for(let j=0;j<Math.ceil(h/8);j++){
   const v=y+j*8,H=Math.min(h-j*8,7.82);
   if(H<=0)continue;
   for(let i=0,a=x-(j%3)*16;a<x+w;i++,a+=49){
    const u=Math.max(x,a),W=Math.min(x+w,a+48.65)-u;
    if(W<.15)continue;
    quad(c,u,v,W,H,z+.06,colors[Math.floor(g(i,j,1)*colors.length)]);
    for(let k=0;k<3;k++){
     const e=v+(k+.9)*H/4, f=u+g(i,j,k+2)*W*.5;
     if(f<u+W-1)line(c,[[f,e,z+.08],[Math.min(u+W,f+8+g(i,j,k+3)*22),e+.08,z+.08]],k%2?'#d0ad805e':'#5e4b3d46',.46);
    }
    if(W>15)for(const q of [u+2,u+W-2])ellipse(c,q,v+H-1.6,z+.13,.62,.48,'#5c483d6c');
   }
  }
 }else if(kind==='mat'){
  quad(c,x,y,w,h,z+.04,'#a39670');
  for(let j=1;j<h;j+=1.7)line(c,[[x+1,y+j,z+.08],[x+w-1,y+j+.1,z+.08]],j%3?'#70674762':'#e2c79880',.6);
  for(const a of [x+1,x+w-1])line(c,[[a,y,z+.09],[a,y+h,z+.09]],'#655b43',1);
  for(const b of [y,y+h])for(let i=2;i<w;i+=4)line(c,[[x+i,b,z+.09],[x+i-.45,b+(b===y?-1.4:1.4),z+.04]],'#ac9679',.68);
 }else if(kind==='slats'){
  for(let i=0;i<w/3.25;i++){
   const a=x+i*3.25,span=Math.min(2.87,x+w-a);
   quad(c,a,y+.45,span,h-.9,z+.05,i%3?'#a09573':'#b8a77c');
   line(c,[[a+.45,y+.5,z+.07],[a+.45,y+h-.44,z+.07]],'#e2d2a478',.38);
  }
  for(const a of [y+1.3,y+h-1.8])line(c,[[x,a,z+.12],[x+w,a,z+.12]],'#62583f91',.78);
 }else if(kind==='tatami'){
  const nx=w>115?3:2,ny=h>120?3:2;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
   const a=x+i*w/nx,b=y+j*h/ny,W=w/nx,H=h/ny;
   quad(c,a,b,W,H,z+.05,(i+j)%2?'#a19b6c':'#a9a377');
   for(let k=1;k<H-1;k+=1.9)line(c,[[a+.8,b+k,z+.08],[a+W-.6,b+k+.09,z+.08]],k%3?'#62684a40':'#d0c1965c',.47);
   line(c,[[a,b+H,z+.12],[a,b,z+.12],[a+W,b,z+.12]],'#59614c',1.65);
   line(c,[[a+1.3,b+2,z+.15],[a+W-.8,b+2,z+.15]],'#cfc19360',.41);
  }
 }else if(kind==='earth'){
  for(let i=0;i<440;i++){
   const u=x+.6+g(i,1,3)*(w-1.2),v=y+.6+g(i,2,2)*(h-1.2);
   ellipse(c,u,v,z+.12,.42+g(i,2,5)*1.1,.3+g(i,1,5)*.5,i%3?'#6353403b':'#e0c69b66',.14);
  }
 }else{
  for(let j=0;j<Math.ceil(h/9);j++)for(let i=0;i<Math.ceil(w/17)+1;i++){
   const u=Math.max(x,x+i*17-(j%2)*8.5),v=y+j*9;
   const W=Math.min(x+w,x+i*17-(j%2)*8.5+16.4)-u, D=Math.min(h-j*9,8.2);
   if(W>0&&D>0)quad(c,u,v,W,D,z+.1,['#9c9180','#8b806e','#b4a58f','#a69b87'][Math.floor(g(i,j,1)*4)]);
  }
 }
 c.restore();
}
function gradientPlane(c,rect,z,origin,to,a,tint){
 const [xo,yo,w,h]=rect;const [u,v]=xy(0,0,z);
 c.save();c.transform(A,B,C,D,u,v);
 const g=c.createLinearGradient(...origin,...to);g.addColorStop(0,`rgba(${tint},${a})`);g.addColorStop(1,`rgba(${tint},0)`);
 c.fillStyle=g;c.fillRect(xo,yo,w,h);c.restore();
}
function water(c){
 const x=350,y=73,w=100,h=158,z=-12;
 const color=c.createLinearGradient(...xy(x,y,z),...xy(x+w,y+h,z));color.addColorStop(0,'#425e5c');color.addColorStop(.70,'#577974');color.addColorStop(1,'#55746d');
 quad(c,x,y,w,h,z,color);
 for(let i=0;i<190;i++){
  const X=x+random(i+99)*w,Y=y+random(i+620)*h;
  line(c,[[X,Y,z+.1],[Math.min(x+w,X+3+random(i+90)*12),Math.min(y+h,Y+.7),z+.1]],i%4?'#aec4aa29':'#d1ddbd68',.55+random(i)*.5);
 }
 for(let j=0;j<4;j++)line(c,[[x+42+j*3,y+134+j*4,z+.2],[x+83+j*3,y+133+j*4,z+.2]],'#d4dfc272',.7);
}
export function base(c,p){
 if(p.porch&&p.light==='sea'){
  water(c);
  gradientPlane(c,[419,73,31,158],-11.8,[450,72],[420,72],.84,'42,61,56');
  gradientPlane(c,[350,215,100,16],-11.7,[350,231],[350,215],.75,'42,61,56');
 }
 for(const [x,y,w,h] of p.grounds)box(c,x,y,w,h,-12,0,col.stone);
 const [ax,ay,aw,ah]=p.entry;
 material(c,'stone',ax,ay,aw,ah,.02);
 for(const [kind,x,y,w,h,z] of p.floors){
  if(kind!=='tatami'&&kind!=='work'&&kind!=='slats'&&kind!=='mat'&&z>0)box(c,x,y,w,h,0,z,col[kind]);
  material(c,kind,x,y,w,h,z);
  gradientPlane(c,[x,y,w,h],z+.2,[x,y],[x,y+80],.40,'40,26,22');
  gradientPlane(c,[x,y,w,h],z+.2,[x,y],[x+64,y],.32,'46,30,26');
  drawWindowLight(c,p,[kind,x,y,w,h,z]);
 }
 for(const [x,y,w,h,z] of p.treads){
  box(c,x,y,w,h,0,z,edge);
  line(c,[[x,y+h,z+.15],[x+w,y+h,z+.15]],'#dab387',.9);
 }
 for(const [x,y,w,h,z] of p.ledges??[]){
  box(c,x,y,w,h,0,z,walnut);
  box(c,x,y,w,h,z-1,z,edge);
  line(c,[[x,y+h,z+.05],[x+w,y+h,z+.05]],'#e8c38b',.74);
 }
 if(p.id==='farm')shadow(c,279,150,52,43,.28,12);
 if(p.id==='fish'){
  shadow(c,305,197,51,40,.34,0);
  const color=c.createRadialGradient(...xy(317,194,.2),0,...xy(317,194,.2),23);
  color.addColorStop(0,'#60715b3b');color.addColorStop(1,'#586b4c00');
  ellipse(c,317,194,.2,30,15,color,.12);
 }
 if(p.porch){
  for(const y of [94,187])box(c,p.porch[0]+p.porch[2]-12,y,6,8,-12,7,walnut);

 }
 grounding(c,p);
}
export function scenery(p){
 const [x,y,w,h]=p.room,[frontL,frontR]=p.door,back=p.id==='fish'?col.seaWall:p.id==='weave'?col.paper:col.wall;
 const pieces=[],add=(x,y,draw,volumes)=>pieces.push({key:depth(x,y),draw,volumes});
 const building=(a,b,w,h,z0,z1,co)=>add(a+w*.5,b+h,g=>box(g,a,b,w,h,z0,z1,co),[[a,b,w,h,z0,z1]]);
 // Back wall stays behind the playable area; beam and panel layout share the same projection.
 pieces.push({key:-55,draw:c=>{
  const W=p.porch?90:109,window=opening(p),paintY=window.y;
  const plaster=c.createLinearGradient(...xy(x,paintY,W),...xy(x,paintY,0));
  plaster.addColorStop(0,'#51413438');plaster.addColorStop(.30,'#f5d59b18');plaster.addColorStop(.74,'#eacda015');plaster.addColorStop(1,'#382c273e');
  for(const [a,b,wide,d,lo,hi] of wallSections(window,x,y,w,W)){
   box(c,a,b,wide,d,lo,hi,back);
   face(c,[[a,paintY,lo],[a+wide,paintY,lo],[a+wide,paintY,hi],[a,paintY,hi]],plaster);
  }
  for(let i=0;i<112;i++){
   const a=x+3+random(i+120)*Math.max(1,w-6),z=2+random(i+70)*(W-4);
   if(a>=window.x-1&&a<=window.x+window.w+1&&z>=window.z-1&&z<=window.z+window.h+1)continue;
   ellipse(c,a,paintY,z,.39+random(i%44)*.55,.28,i%3?'#594d352b':'#dcc1933d');
  }
  for(const z of [0,27,W-9])box(c,x,paintY-1,w,4,z,Math.min(W,z+(z>30?9:3)),walnut);
  const posts=p.id==='farm'?[x,x+82,x+171,x+300,x+w-4]:p.id==='fish'?[x,x+41,x+158,x+297,x+w-4]:p.id==='square'?[x,x+95,x+193,x+w-4]:p.id==='weave'?[x,x+182,x+312,x+w-4]:[x,x+Math.round(w*.48),x+Math.round(w*.83),x+w-4];
  for(const a of posts){
   const through=a+5>window.x&&a<window.x+window.w;
   if(through){
    box(c,a,paintY-4,5,6,0,window.z-1,oak);
    box(c,a,paintY-4,5,6,window.z+window.h+1,W,oak);
   }else box(c,a,paintY-4,5,6,0,W,oak);
  }
  drawPane(c,window,p.light);
  if(p.id==='farm'||p.id==='square'){
   const hook=p.id==='farm'?54:255,z=86;
   for(const a of [hook,hook+19,hook+37])line(c,[[a,y+10,z],[a+1.3,y+11,z-7]],'#523f31',1.4);
   for(let i=0;i<3;i++){
    const a=hook+i*19;
    line(c,[[a,y+11,z-4],[a-2,y+13,z-27-i*3]],i%2?'#d2ae78':'#a9885d',i===1?3:1.7);
    ellipse(c,a-2,y+13,z-25-i*3,4.5,2.5,'#b59a6c',-.4);
   }
  }
 }});
 building(x,y+7,7,p.id==='farm'?52:44,0,p.porch?85:105,back);
 const span=p.porch?59:48;
 building(x+w-7,y+7,7,span,0,p.porch?85:105,back);
 for(const [a,b,len] of [[x,y+7+(p.id==='farm'?52:44),y+h-(y+7+(p.id==='farm'?52:44))],[x+w-7,y+7+span, p.porch?0:y+h-(y+7+span)]]){
  if(len>0)for(let j=0;j<len;j+=26){building(a,b+j,7,Math.min(26,len-j),0,14,walnut);building(a-.5,b+j,8,Math.min(26,len-j),12,16,edge);}
 }
 if(p.porch)building(x+w-7,p.porch[1]+p.porch[3],7,y+h-(p.porch[1]+p.porch[3]),0,16,edge);
 for(const [a,b] of [[x,frontL],[frontR,x+w]])for(let i=a;i<b;i+=58)building(i,y+h-6,Math.min(58,b-i),7,0,16,walnut);
 for(const a of [frontL-5,frontR])building(a,y+h-6,5,8,0,15,edge);
 if(p.id==='weave'){
  for(const [a,b,W,H] of p.partitions){
   const Z=b<50?63:31;
   add(a,b+H,c=>{
    box(c,a,b,W,H,10,Z,['#ac9573','#d3c29b','#c3a87b']);
    for(let s=b+5;s<b+H-3;s+=13)line(c,[[a+W,s,14],[a+W,s,Z-3]],'#8c7455',1.13);
    for(const z of [19,29,39,49,59].filter(z=>z<Z-4))line(c,[[a+W,b,z],[a+W,b+H,z]],'#927a55',.75);
    box(c,a,b,W,H,10,13,walnut);box(c,a,b,W,4,10,Z,walnut);box(c,a,b+H-4,W,4,10,Z,walnut);
    box(c,a,b,W,H,Z-3,Z,edge);
   },[[a,b,W,H,10,Z]]);
  }
 }
 if(p.porch){
  const [u,v,W,H]=p.porch;
  for(const a of [[u+W-5,v,5,H],[u,v,W-5,5],[u,v+H-5,W-5,5]]){
   const [x,y,w,h]=a;
   if(w<h){for(let j=y;j<y+h;j+=24)building(x,j,w,4,9,31,walnut);}
   else {for(let i=x;i<x+w;i+=23)building(i,y,4,h,9,31,walnut);}
   building(x,y,w,h,26,30,['#6b5947','#4e4540','#967e5d']);
  }
 }
 return [...pieces,...furniture(null,p)].sort((a,b)=>a.key-b.key);
}
export function motion(c,p,t){
 if(p.id==='farm'){
  for(let j=0;j<3;j++){const q=(t*.42+j/3)%1,[x,y]=xy(276,141,41+q*29);ell(c,x+Math.sin(q*6)*2,y,1.2+q*4.5,1.8+q*3.7,`rgba(208,198,173,${Math.sin(q*Math.PI)*.17})`,-.25);}
 }else if(p.porch&&p.light==='sea')for(let j=0;j<7;j++){const q=(t*.15+j/7)%1,x=428+j%3*6,y=80+q*145;line(c,[[x,y,-11.6],[x+6,y-.3,-11.6]],`rgba(222,234,201,${.4*Math.sin(q*Math.PI)})`,.74);}
}
