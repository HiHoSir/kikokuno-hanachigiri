import {A,B,C,D,xy,ground,depth} from '../inn-study/space.mjs';
import {drawPane,wallSections} from '../home-study/window-frame.mjs';
import {drawWindowLight} from '../home-study/window-light.mjs?v=tea1';
import {makeCupboard,cupboardBounds} from './cupboard.mjs';
import {box} from '../inn-study/architecture.mjs';
import {room,entry,counter,cabinet,stove,tables,pot,grill,benches,platform,steps,sideStep,riser,elevation,doorPosts,lanternFoot} from './layout.mjs';
import {walnut,oak,edge,black,face,line,ell,label,vessel,bundle,cushion,lantern,skewer,plate} from './props.mjs';
export const bounds=[-54,-83,398,302];
const plaster=['#b79b76','#7d7057','#c5ac86'];
const ink=['#434732','#2e3527','#707950'];
function plane(c,z){c.transform(A,B,C,D,0,xy(0,0,z)[1]);}
export function shadow(c,x,y,a,b,alpha=.46,z=0){
 c.save();const [X,Y]=xy(x,y,z);c.transform(A,B,C,D,X,Y);c.scale(a,b);
 const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(31,23,23,${alpha})`);g.addColorStop(.62,`rgba(39,28,27,${alpha*.59})`);g.addColorStop(1,'rgba(37,30,24,0)');
 ell(c,0,0,1,1,g);c.restore();
}
export function pickFloor(x,y){
 // Project each tread back to its own plane, not to the floor below it.
 for(const z of [12,9,6,3,0]){const p=ground(x,y,z);if(elevation(...p)===z)return p;}
 return ground(x,y);
}
function hanging(c,x,y,w,h,z,kind){
 const col=kind==='door'?['#8a6940','#9d7745','#ae8650']:['#394c43','#536953','#65795e'];
 for(let i=0;i<4;i++){
  const L=x+i*w/4,R=L+w/4-.9,m=L+w/8,q=z-h+(i%2)*1.5;
  face(c,[[L,y,z],[R,y,z],[R,y+1,q+.6],[m,y+3,q-1.4],[L,y+.8,q+1]],col[i%3]);
  face(c,[[L,y,z],[L+2.4,y,z],[L+3,y+2,q],[L,y+.8,q+1]],'#1d211945');
  line(c,[[L+1,y+1,q+2],[m,y+3,q+.5],[R-1,y+1,q+2]],'#deb99085',.65);
 }
 if(kind==='door'){
  label(c,x+w*.25,y+3,z-h*.48,'だんご',8.6,'#faeac2');
  label(c,x+w*.75,y+3,z-h*.48,'お 茶',8.9,'#faeac2');
 }else label(c,x+w/2,y+3,z-h*.53,'山 吹',8);
}
export const teaWindow={x:283,y:32,w:96,z:48,h:58,cols:8,rows:4};
export const teaClearLight={light:'warm',windowOpening:{...teaWindow,x:317,w:62,cols:1,rows:1,diffuse:false}};
function windowScene(c){
 drawPane(c,{...teaWindow,w:34,cols:3},'paper');
 drawPane(c,teaClearLight.windowOpening,'warm');
}
function counterArt(c){
 const [x,y,w,h]=counter;
 box(c,x,y,w,h,0,35,walnut);
 for(let i=0;i<6;i++){
  const u=x+6+i*23;
  box(c,u,y+h,19,1.75,6,28,oak);
  line(c,[[u+1,y+h+2,8],[u+1,y+h+2,27],[u+18,y+h+2,27]],'#d1a07175',.72);
  for(let j=0;j<3;j++)line(c,[[u+2,y+h+2,9+j*4],[u+13+(j*7%6),y+h+2,9.4+j*4]],'#a7785879',.44);
 }
 box(c,x-1,y-2,w+2,h+5,32,37,edge);
 box(c,x-3,y-3,w+6,h+6,37,40,oak);
 line(c,[[x-2,y+h+3,40],[x+w+2,y+h+3,40]],'#ebc492',1);
 face(c,[[x+8,y+7,40.1],[x+39,y+7,40.1],[x+39,y+21,40.1],[x+8,y+21,40.1]],'#5c6044');
 face(c,[[x+39,y+21.4,40],[x+8,y+21.4,40],[x+8,y+25,28],[x+39,y+25,28]],'#62684d');
 line(c,[[x+10,y+25,29],[x+37,y+25,29]],'#a8a67a',.65);
 vessel(c,x+18,y+13,40,.83,'kettle','teal');vessel(c,x+32,y+15,40,.6,'cup','cream');
 plate(c,x+62,y+11,40,1.5,'three',3);
 box(c,x+93,y+5,38,13,40,42,black);
 plate(c,x+111,y+10,42,1.18,'soy',3);
}
function tableVolumes(x,y,w,h,i){
 const z=i?0:riser,top=z+(i?24:16);
 return [
  ...[x+4,x+w-9].flatMap(a=>[y+4,y+h-9].map(b=>[a,b,5,5,z,top-3])),
  [x,y,w,h,top-4,top],[x+w*.31,y+h*.25,w*.45,h*.51,top,top+1.5],
  [x+w*.53-11,y+h*.47-8,22,16,top,top+25],
  [x+w*.22-5,y+h*.33-4,10,8,top,top+10],
  [x+w*.75-5,y+h*.68-4,10,8,top,top+10],
  [x+w*.31-13,y+h*.71-5,27,12,top,top+10],
 ];
}
export function scenery(){
 const pieces=[],add=(x,y,draw,kind,volumes)=>pieces.push({key:depth(x,y),draw,kind,volumes});
 // Cabinet, bay and plaster back fill are behind all walks, irrespective of X.
 pieces.push({key:-100,draw:c=>{
  for(const part of wallSections(teaWindow,24,23,368,116))box(c,...part,plaster);
  for(const z of [1,24,110])box(c,23,29,369,3,z,z+(z===110?7:3),walnut);
  for(const x of [24,51,205,272,384])box(c,x,28,5,6,0,117,oak);
  box(c,207,31,63,1.2,32,104,['#9e8767','#73654b','#c8ac81']);
  const lo=224,yy=33,zt=101;
  face(c,[[lo,yy,62],[lo+30,yy,62],[lo+30,yy,zt],[lo,yy,zt]],'#d0b081');
  face(c,[[lo+3,yy+.35,68],[lo+27,yy+.35,68],[lo+27,yy+.35,97],[lo+3,yy+.35,97]],'#e4cfa3');
  for(let j=0;j<3;j++){const a=lo+8+j*7;line(c,[[a,yy+.5,75],[a+2,yy+.5,84],[a-1.3,yy+.5,92-j]],'#69714d',.82);}
  line(c,[[lo-1,yy+.6,63],[lo+31,yy+.6,63]],'#7c5b41',2);
  windowScene(c);
 }});
 // Full-height return near the corner, with a single deliberate front cutaway.
 add(27,71,c=>{box(c,24,30,6,47,0,112,plaster);box(c,23,30,8,47,108,112,edge);box(c,23,72,8,6,0,113,walnut);});
 add(389,72,c=>{box(c,386,30,6,48,0,112,plaster);box(c,385,30,8,48,108,112,edge);box(c,385,73,8,6,0,113,walnut);});
 for(const x of [24,386]){
  for(let y=78;y<261;y+=30)add(x+3,Math.min(262,y+30),c=>{
   box(c,x,y,6,Math.min(30,261-y),0,15,walnut);
   box(c,x-1,y,8,Math.min(30,261-y),14,17,edge);
  });
  for(const y of [119,188,256])add(x+3,y+5,c=>box(c,x-1,y,8,5,0,24,oak));
 }
 for(const [u,w] of [[24,47],[172,220]])add(u+w/2,264,c=>{box(c,u,261,w,7,0,13,walnut);box(c,u,260,w,8,12,16,oak);});
 add(119,266,c=>hanging(c,76,265,94,29,91,'door'),'curtain');
 add(119,266.2,c=>box(c,72,263,103,5,91,95,walnut));
 for(const [x,y,w,h] of doorPosts)add(x+w*.5,y+h,c=>{
  box(c,x,y,w,h,0,94,walnut);
  box(c,x-1,y-1,w+2,h+1,0,5,black);
  line(c,[[x+w-.9,y+h,13],[x+w-.9,y+h,88]],'#ac825a',.66);
 });
 add(171,273,c=>{
  // Two iron fittings anchored to the post; the sign is kept outside the cloth opening.
  for(const z of [58,79])box(c,174,266,9,2,z,z+2,black);
  box(c,178,266,15,3,51,84,oak);
  label(c,185.5,270,73,'休',9);label(c,185.5,270,61,'憩',9);
 });
 const shelf=makeCupboard();
 add(126,57,c=>c.drawImage(shelf,...cupboardBounds));
 const [ax,ay,aw,ah]=counter;
 add(126,123,counterArt,'counter',[
  [ax,ay,aw,ah,0,35],
  ...Array.from({length:6},(_,i)=>[ax+6+i*23,ay+ah,19,1.75,6,28]),
  [ax-1,ay-2,aw+2,ah+5,32,37],[ax-3,ay-3,aw+6,ah+6,37,40],
  [ax+8,ay+20,31,5,28,40.2],
  [ax+4,ay+4,25,16,40,69],[ax+26,ay+10,12,10,40,52],
  [ax+46,ay+3,37,20,40,54],[ax+93,ay+5,38,13,40,42],[ax+96,ay+4,34,16,42,55],
 ]);
 const [gx,gy,gw,gh]=grill;
 add(gx+gw*.5,gy+gh,c=>{
  const B=(x,y,w,h,z0,z1,col)=>box(c,gx+x,gy+y,w,h,z0,z1,col);
  const L=(a,b,col,k)=>line(c,[[gx+a[0],gy+a[1],a[2]],[gx+b[0],gy+b[1],b[2]]],col,k);
  B(0,0,gw,gh,0,21,['#6c5a4c','#4a3b35','#997f60']);
  B(-2,-2,47,33,21,25,walnut);B(2,1,38,26,25,26,black);
  for(let i=0;i<24;i++)B(4+i*13%34,2+i*17%22,2.35,2.05,26,26.9,['#645145','#363935',i%4?'#764c39':'#b56b43']);
  for(let i=0;i<8;i++)L([4+i*4.65,1,28],[4+i*4.65,27,28],'#a69373',.66);
  for(let i=0;i<3;i++)L([2,3+i*10,28],[40,3+i*10,28],'#786955',.69);
  for(let i=0;i<4;i++)skewer(c,gx+13+i*4,gy+7+i*5,30,.95,i%2?'soy':'three');
  B(15,28,14,1.5,5,13,black);
  L([18,30,9],[25,30,9],'#d77d43',1.3);
 },'grill',[[gx,gy,gw,gh,0,21],[gx-2,gy-2,47,33,21,28],[gx+7,gy+3,31,26,28,39],[gx+15,gy+28,14,1.5,5,13]]);
 for(const [i,[x,y,w,h]] of tables.entries())add(x+w*.5,y+h,c=>{
  const z=i?0:riser, top=z+(i?24:16);
  for(const a of [x+4,x+w-9])for(const b of [y+4,y+h-9])box(c,a,b,5,5,z,top-3,black);
  box(c,x,y,w,h,top-4,top,oak);line(c,[[x,y+h,top],[x+w,y+h,top]],'#c49b6f',.9);
  for(let j=1;j<=3;j++)line(c,[[x+3,y+j*h/4,top+.1],[x+w-3,y+j*h/4+.4,top+.1]],'#73513769',.54);
  box(c,x+w*.31,y+h*.25,w*.45,h*.51,top,top+1.5,ink);
  const props=[
   [.53,.47,(u,v)=>vessel(c,u,v,top+1.5,.7,i?'lid':'kettle',i?'teal':'clay')],
   [.22,.33,(u,v)=>vessel(c,u,v,top,.58,'cup','cream')],
   [.75,.68,(u,v)=>vessel(c,u,v,top,.53,'cup','sage')],
   [.31,.71,(u,v)=>plate(c,u,v,top,i?1.15:1.02,i?'soy':'three',2)]
  ].map(([u,v,draw])=>[x+w*u,y+h*v,draw]);
  for(const [u,v,draw] of props.sort((a,b)=>depth(a[0],a[1])-depth(b[0],b[1])))draw(u,v);
 },'table',tableVolumes(x,y,w,h,i));
 for(const [x,y,w,h] of benches)add(x+w*.5,y+h,c=>{
  for(const u of [x+3,x+w-8])box(c,u,y+1,5,h-2,0,10,black);
  box(c,x,y,w,h,9,13,oak);
  box(c,x+2,y+.5,w-4,h-1,13,14.3,['#85483d','#673b34','#aa6555']);
  line(c,[[x+4,y+h-1,14.4],[x+w-4,y+h-1,14.4]],'#d4a087',.62);
 });
 add(55,223,c=>{
  box(c,...stove,0,18,['#655d4b','#4a4339','#91816a']);box(c,47,201,17,17,18,21,black);
  const [u,v]=xy(56,221,9);
  c.save();const f=c.createRadialGradient(u,v,.2,u,v,8);f.addColorStop(0,'#f0a949');f.addColorStop(1,'#b3593d00');ell(c,u,v,8,4,f);c.restore();
  vessel(c,55,209,22,1.1,'kettle','coal');
 });
 add(373,252,c=>{
  vessel(c,371,239,0,1.29,'tall','clay');
  for(let i=0;i<9;i++){
   const dx=Math.sin(i*2.3)*17,dy=Math.cos(i*2.3)*9,z=53+(i*17%23);
   line(c,[[371,239,35],[371+dx*.4,239+dy*.4,48],[371+dx,239+dy,z]],'#7b8a57',.9);
   const [X,Y]=xy(371+dx,239+dy,z);
   ell(c,X-2,Y+3,4.6,1.7,['#7d915d','#a6a66b','#69784b'][i%3],i%2?.4:-.5);
   if(i%2===0){ell(c,X,Y,3.7,2.6,'#bf8f3e',.3);ell(c,X-.7,Y-.7,2.4,1.3,'#e5bb65');}
  }
 });
 add(205,lanternFoot[1]+lanternFoot[3],c=>lantern(c,205,223,0,.8));
 return pieces.sort((a,b)=>a.key-b.key);
}
const plank=['#957457','#867052','#9e805e','#937558','#a88a63','#9e805d','#8a6d51'];
function deck(c){
 box(c,...platform,0,riser,walnut);
 const [x,y,w,h]=platform;
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){
  const X=x+2+i*(w-4)/2,Y=y+1+j*(h-2)/3,W=(w-4)/2,H=(h-2)/3;
  face(c,[[X,Y,riser+.1],[X+W,Y,riser+.1],[X+W,Y+H,riser+.1],[X,Y+H,riser+.1]],(i+j)%2?'#93916b':'#a2a07a');
  for(let k=0;k<H;k+=2.4)line(c,[[X+.5,Y+k,riser+.14],[X+W-.7,Y+k,riser+.14]],k%3?'#c6b9834a':'#e9d59c54',.42);
  line(c,[[X,Y,riser+.2],[X+W,Y,riser+.2],[X+W,Y+H,riser+.2]],'#53654f',1.58);
 }
 for(const [a,b,w,h,stride] of [[...steps,'y'],[...sideStep,'x']]){
  for(let i=0;i<3;i++){
   const along=stride==='y',len=(along?h:w)/3;
   const x0=along?a:a+i*len,y0=along?b+i*len:b,z=(along?3-i:i+1)*3;
   box(c,x0,y0,along?w:len,along?len:h,0,z,oak);
   const dx=along?w:len,dy=along?len:h;
   if(along)line(c,[[x0,y0+dy,z+.11],[x0+dx,y0+dy,z+.11]],'#dbb782',1.05);
   else{
    line(c,[[x0,y0+1,z+.11],[x0,y0+dy-1,z+.11]],'#d4ad7b',.92);
    line(c,[[x0+1.4,y0+1,z+.11],[x0+1.4,y0+dy-1,z+.11]],'#6c4d35',.86);
   }
  }
 }
 // Low edges close the non-stair faces and make the transitions readable.
 for(const [x,y,w,h] of [[275,32,4,65],[275,154,4,21],[277,174,19,4],[361,174,24,4]])box(c,x,y,w,h,0,riser+4,walnut);
 for(const [i,[x,y]] of [[338,150],[340,82],[297,115]].entries())cushion(c,x,y,riser,i<2);
}
export function floor(c){
 for(const [x,y,w,h] of [room,entry])box(c,x,y,w,h,-11,0,['#473329','#362a24','#8b7153']);
 for(let y=28,row=0;y<261;y+=8.5,row++){
  const shift=row%3*20;
  for(let x=27-shift,j=0;x<383;x+=59,j++){
   const X=Math.max(27,x),R=Math.min(389,x+58.4),Y=Math.min(261,y+8.1),co=plank[(row*11+j*13)%7];
   if(R<=X)continue;
   face(c,[[X,y,.1],[R,y,.1],[R,Y,.1],[X,Y,.1]],co);
   for(let k=0;k<3;k++){const a=X+(k*33+row*11)%Math.max(1,R-X);
    line(c,[[a,y+2+k*1.8,.13],[Math.min(R,a+8+(row+j*7)%21),y+1.8+k*1.9,.13]],k%2?'#d6b4875c':'#664c3d65',.46);}
  }
 }
 face(c,[[74,262,.2],[171,262,.2],[171,314,.2],[74,314,.2]],'#806f5b');
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  const x=73+j*25+(i%2)*8,y=265+i*8.3,W=Math.min(171-x,23.7);
  face(c,[[x,y,.35],[x+W,y+.2,.35],[x+W,y+7.7,.35],[x,y+7.8,.35]],['#9e9079','#aba088','#8b816d'][(i*11+j*7)%3]);
 }
 // Broad wall-side ambient occlusion, clipped to the actual floor.
 const [x,y,w,h]=room;
 c.save();plane(c,.16);c.beginPath();c.rect(x,y,w,h);c.clip();
 for(const [x0,y0,x1,y1,alpha] of [[x,y,x,y+111,.69],[x,y,x+72,y,.45],[392,y,321,y,.32]]){
  const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(38,28,24,${alpha})`);g.addColorStop(1,'#352c2200');c.fillStyle=g;c.fillRect(x,y,w,h);
 }
 c.restore();
 deck(c);
 drawWindowLight(c,teaClearLight,['tatami',...platform,riser]);
 for(const [x,y,w,h] of [counter,cabinet,stove,pot,grill,...tables,...benches]){
  const z=elevation(x+w/2,y+h/2);
  shadow(c,x+w/2-5,y+h/2+2,w*.72,h*.93,.67,z);
 }
 c.save();plane(c,.2);const g=c.createRadialGradient(202,221,1,202,221,51);g.addColorStop(0,'#ffaa482a');g.addColorStop(1,'#f9bb5100');ell(c,202,221,51,51,g);c.restore();
}
export function steam(c,t){
 for(const [sx,sy,z0,range,opacity] of [[55,209,45,31,.22],[grill[0]+26,grill[1]+15,38,22,.16]]){
  for(let i=0;i<3;i++){
   const p=(t*.47+i/3)%1,[x,y]=xy(sx,sy,z0+p*range);
   ell(c,x+3*Math.sin(p*6-i)+p*4,y,1.2+p*4.1,2+p*3.3,`rgba(233,221,195,${Math.sin(p*Math.PI)*opacity})`,-.38);
  }
 }
}
