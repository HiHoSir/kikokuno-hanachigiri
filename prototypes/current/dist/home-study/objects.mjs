import {A,C,xy,depth} from '../inn-study/space.mjs';
import {planeEllipse} from './window-frame.mjs';
import {box} from '../inn-study/architecture.mjs';
import {shadow} from '../tea-study/art.mjs';
import {face,line,ell,oak,walnut,edge,black,vessel,cushion} from '../tea-study/props.mjs';
const stone=['#615d51','#4d4841','#898171'], straw=['#8b6b4e','#61523a','#ab8b5a'], rust=['#835047','#573d35','#b77a65'];
const ink=['#3a4c59','#2e3941','#627b88'], linen=['#a89c83','#766b5b','#d4c5a8'];
export const hues=[ink,rust,['#637054','#454d3f','#9d9a6d'],linen,['#6f586f','#48404e','#a285a2']];
export function ellipse(c,x,y,z,rx,ry,col,angle=0){ell(c,...xy(x,y,z),rx,ry,col,angle);}
function B(c,x,y,w,h,z,Z,col){box(c,x,y,w,h,z,Z,col);}
function stitch(c,x,y,w,h,z,col='#dfb88f78'){
 for(let j=0;j<4;j++)line(c,[[x+2,y+j*h/4,z],[x+w-2,y+j*h/4+.16,z]],col,.44);
}
function cord(c,pts){line(c,pts,'#332a22c0',1.65);line(c,pts,'#b5a488',.74);}
function basket(c,x,y,w,h,z,stuff){
 const u=x+w/2,v=y+h/2;
 ellipse(c,u,v,z+3,w*.47,h*.29,'#674d35');
 ellipse(c,u,v,z+7,w*.53,h*.34,'#896443');
 for(let j=0;j<4;j++)ellipse(c,u,v,z+8+j*2,w*(.49+j*.012),h*.29,j%2?'#bd955d':'#aa804d');
 ellipse(c,u,v,z+16,w*.55,h*.33,'#d0ae74');ellipse(c,u,v,z+16.2,w*.48,h*.28,'#644d37');
 if(stuff)for(let i=0;i<8;i++){
  const a=u+Math.sin(i*2.4)*w*.34,b=v+Math.cos(i*2.4)*h*.29,q=z+15+i%3*2;
  ellipse(c,a,b,q,4.1+i%3,3.2,stuff[i%stuff.length],i*.5);
 }
 for(let i=0;i<7;i++)line(c,[[x+w*.19+i*w*.1,y+h*.72,z+6],[x+w*.14+i*w*.116,y+h*.82,z+15]],'#7d542eaf',.65);
}
// Cloth is built from curved sections on the same projected floor as the actor.
// Foot-end fabric sags to the mat; the pillow and thin underlay stay distinct.
function fabricPath(c,pt,start,curves,fill){
 c.beginPath();c.moveTo(...pt(...start));
 for(const seg of curves)c.bezierCurveTo(...pt(...seg[0]),...pt(...seg[1]),...pt(...seg[2]));
 c.closePath();c.fillStyle=fill;c.fill();
}
function futon(c,x,y,w,h,z){
 const p=(a,b,d)=>xy(x+w*a,y+h*b,z+d);
 const dyed=w>=45;
 const deep=dyed?'#344b56':'#783f3d',middle=dyed?'#577080':'#9d6055',light=dyed?'#7e949b':'#c58a75';
 const from=p(0,0,0),to=p(.7,1,0);
 const under=c.createLinearGradient(...from,...to);
 under.addColorStop(0,'#eee0be');under.addColorStop(.8,'#c2b293');under.addColorStop(1,'#e4d4b2');
 fabricPath(c,p,[.02,.06,.8],[
  [[.13,-.02,1.2],[.88,-.02,1.4],[.97,.055,1]],
  [[1,.23,1.9],[.99,.79,2.5],[.989,.94,1.3]],
  [[.95,1.02,1.7],[.1,1.01,2],[.007,.95,1]],
  [[-.015,.76,1],[.018,.24,1],[.02,.06,.8]]
 ],under);
 line(c,[[x+w*.08,y+h*.963,z+1.8],[x+w*.58,y+h*.968,z+2],[x+w*.92,y+h*.961,z+1.8]],'#78665070',.58);
 const cover=c.createLinearGradient(...p(.1,.42,6),...p(.8,.98,3));
 cover.addColorStop(0,middle);cover.addColorStop(.45,light);cover.addColorStop(.72,middle);cover.addColorStop(1,deep);
 fabricPath(c,p,[.04,.26,4.1],[
  [[.22,.235,8],[.77,.24,8],[.945,.28,4.2]],
  [[.992,.43,5],[.96,.75,4],[.983,.91,2.8]],
  [[.88,.975,4],[.24,.919,4.3],[.027,.935,2.2]],
  [[-.012,.78,1.5],[.035,.45,2],[.04,.26,4.1]]
 ],cover);
 fabricPath(c,p,[.043,.265,4.2],[
  [[.3,.25,7.4],[.79,.27,7.2],[.946,.285,4.5]],
  [[.92,.308,4],[.94,.346,3.7],[.94,.365,5.1]],
  [[.73,.345,5.2],[.29,.335,6.1],[.045,.363,3.4]],
  [[.023,.34,2.7],[.058,.29,3.4],[.043,.265,4.2]]
 ],dyed?'#b2c1b8':'#dbc0a4');
 for(const [a,b] of [[.46,.48],[.60,.625],[.75,.77],[.85,.873]]){
  c.beginPath();c.moveTo(...p(.065,a,3));c.bezierCurveTo(...p(.35,a+.012,5.5),...p(.67,b-.008,4.8),...p(.928,b,3.2));c.strokeStyle=dyed?'#c0c8b758':'#ecc3a259';c.lineWidth=.54;c.stroke();
 }
 const pillow=c.createLinearGradient(...p(.3,.04,7),...p(.64,.24,3));
 pillow.addColorStop(0,'#f7e9c9');pillow.addColorStop(1,'#b6a891');
 fabricPath(c,p,[.24,.075,4],[
  [[.35,.034,7],[.62,.041,8],[.73,.066,5]],
  [[.79,.104,6],[.8,.158,6],[.72,.195,4]],
  [[.59,.22,4],[.37,.212,4.2],[.24,.197,3.5]],
  [[.205,.167,5],[.19,.113,5],[.24,.075,4]]
 ],pillow);
}
export function details(c,id,x,y,w,h,z){
 const u=x+w/2,v=y+h/2;
 switch(id){
 case 'kitchen':{
  B(c,x,y,w,h,z,z+25,stone);B(c,x+2,y+4,w-3,h-4,z+24,z+30,['#78594b','#544339','#9c7c61']);
  for(let k=0;k<2;k++){
   const a=x+w*(.29+k*.42);
   ellipse(c,a,y+h-3,z+12,9.4,7,'#4d342c');ellipse(c,a-1,y+h-3,z+9,6.8,4,'#b4572c');ellipse(c,a-2.5,y+h-4,z+9,3.7,2.5,'#e39845');
   ellipse(c,a,y+16,z+30,12,7,'#493f35');
  }
  vessel(c,x+w*.29,y+16,z+30,w>=70?1.02:.90,'kettle','coal');
  vessel(c,x+w*.71,y+16,z+30,w>=70?.9:.80,'lid','clay');
  if(w>=70)B(c,x+w-16,y+4,15,9,z+29,z+32,black);
  break;
 }
 case 'harvest':
  B(c,x,y,w,h-1,z,z+14,oak);B(c,x+2,y+2,w-4,h-4,z+14,z+16,black);
  for(let i=0;i<15;i++){
   const a=x+7+(i*17)%32,b=y+6+(i*13)%25;
   ellipse(c,a,b,z+17+i%3,5+i%2,4,['#a87540','#b8864a','#795741'][i%3],i);
  }
  B(c,x,y+h-4,w,4,z+13,z+23,edge);B(c,x+w-4,y,4,h,z+14,z+23,walnut);
  break;
 case 'woodpile':
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
   const a=x+3+i*7+j*3,Q=z+j*6;
   B(c,a,y+3,6,h-9,Q,Q+5,['#594335','#48382e','#967255']);
   ellipse(c,a+3,y+h-6,Q+2.8,3.2,2.5,'#c29b73',.2);
   ellipse(c,a+3,y+h-5.5,Q+2.9,1.7,1.35,'#9c7450',.2);
  }
  break;
 case 'hearth':{
  B(c,x,y,w,h,z,z+5,edge);B(c,x+5,y+5,w-10,h-10,z+5,z+5.6,stone);B(c,x+11,y+10,w-22,h-20,z+5.6,z+6,['#686557','#484739','#7a7563']);
  for(let i=0;i<13;i++){
   const a=u-13+i*17%28,b=v-10+i*13%20;ellipse(c,a,b,z+8,5.1,2.1,['#413836','#a15135','#7b4b35','#c9784a'][i%4],i);
  }
  vessel(c,u+2,v+1,z+9,1.05,'kettle','coal');
  cord(c,[[u-12,v-9,z+8],[u-19,v+17,z+7],[u-16,y+h-2,z+6]]);
  cushion(c,u-1,y+h+13,z,true);cushion(c,x-13,v,z,false);
  break;
 }
 case 'chest':
 case 'locker':{
  const tall=id==='locker'?28:27;
  B(c,x,y,w,h,z,z+tall,walnut);
  for(let i=0;i<(id==='locker'?3:2);i++){
   let p=tall-(i+1)*7;
   B(c,x+2,y+h-.25,w-4,1.1,z+p,z+p+5,oak);
   B(c,u-3,y+h+1,6,1,z+p+2,z+p+3.5,black);
  }
  B(c,x-1,y-.6,w+2,h+1.8,z+tall,z+tall+3,edge);
  if(id==='chest'){vessel(c,x+10,y+9,z+tall+3,.6,'lid','cream');B(c,x+18,y+7,13,12,z+tall+3,z+tall+7,rust);}
  break;
 }
 case 'futon':futon(c,x,y,w,h,z);break;
 case 'shoe':
  for(const d of [4,12]){B(c,x+d,y+5,5,12,z,z+1.6,straw);cord(c,[[x+d,y+13,z+1.8],[x+d+2.5,y+8,z+4],[x+d+5,y+13,z+1.8]]);}
  break;
 case 'basket':basket(c,x,y,w,h,z,['#82734f','#b19c51','#ab7551']);break;
 case 'barrels':{
  for(const [a,b,s] of [[x+11,y+13,1],[x+24,y+29,.9],[x+9,y+43,.81]]){
   vessel(c,a,b,z,s,'tall','clay');ellipse(c,a,b,z+8,9*s,2,'#605851');ellipse(c,a,b,z+21,8*s,2,'#66574b');
  }
  break;
 }
 case 'pickling':{
  // Three stone-weighted lidded crocks, in their actual floor footprint.
  const jars=[[x+w*.24,y+h*.30,1.08],[x+w*.72,y+h*.31,.95],[x+w*.49,y+h*.70,.78]];
  for(let k=0;k<jars.length;k++){
   const [a,b,s]=jars[k],high=29*s,col=['#74655c','#9f7861','#625548'][k];
   vessel(c,a,b,z,s,'tall','clay');
   ellipse(c,a,b,z+high,11*s,5.3*s,'#433930');
   ellipse(c,a,b,z+high+1.9,10.2*s,4.8*s,col);
   ellipse(c,a+1,b-.9,z+high+5.5,3.9*s,2.5*s,'#98907c',-.2);
   ellipse(c,a,b-.9,z+high+6.4,2.9*s,1.5*s,'#b2a894',.15);
  }
  break;
 }
 case 'seedbench':{
  // A low sorting trestle, two sieve trays of varied grain, and a hemp sack.
  for(const a of [x+6,x+w-12])for(const b of [y+5,y+h-11])B(c,a,b,6,6,z,z+14,walnut);
  B(c,x,y,w,h,z+14,z+19,oak);
  for(const [a,b,rot] of [[x+w*.30,y+h*.50,.1],[x+w*.67,y+h*.48,-.2]]){
   ellipse(c,a,b,z+20,14,7.9,'#895b3e',rot);ellipse(c,a,b,z+22,13,7.2,'#cfaa5d',rot);
   for(let j=0;j<32;j++)ellipse(c,a+Math.sin(j*2.4)*11*(j%4+1)/4,b+Math.cos(j*2.4)*8*(j%4+1)/4,z+22,.55+j%3*.13,.42,j%4?'#e7cf8c':'#9d713b',j);
   ellipse(c,a+8,b+2,z+23,2.1,.8,'#eee1a9',.2);
  }
  B(c,x+w-13,y+3,9,22,z+18,z+23,linen);
  break;
 }
 case 'workbench':{
  for(const a of [x+6,x+w-13])for(const b of [y+5,y+h-12])B(c,a,b,7,7,z,z+34,walnut);
  B(c,x+8,y+6,w-16,4,z+8,z+11,edge);B(c,x,y,w,h,z+33,z+39,oak);
  for(let j=0;j<4;j++)line(c,[[x+4,y+6+j*8,z+39.12],[x+w-4,y+6+j*8+.2,z+39.12]],'#5a423565',.65);
  B(c,x+9,y+6,w*.49,12,z+39,z+43,linen);
  B(c,x+w*.48,y+20,w*.23,9,z+39,z+46,walnut);B(c,x+w*.61,y+21,5,5,z+46,z+51,edge);
  for(let i=0;i<7;i++)ellipse(c,x+20+i%4*5,y+25+i*3%11,z+40,3.2,1.17,'#e3b981',i*.69);
  vessel(c,x+w-14,y+12,z+39,.59,'lid','coal');
  break;
 }
 case 'lumber':{
  B(c,x,y+8,w,6,z,z+5,walnut);B(c,x,y+h-17,w,6,z,z+5,walnut);
  for(let j=0;j<5;j++){
   const inset=j%2*3,b=z+5+j*5;
   B(c,x+inset,y+3,w-5-inset,h-8,b,b+3,j%2?linen:straw);
   for(let i=0;i<2;i++)B(c,x+3,y+16+i*(h-33),w-5,3,b+3,b+5,edge);
  }
  break;
 }
 case 'washTub':{
  const RX=w*.48,RY=h*.46;
  const rim=(d,color,scale)=>planeEllipse(c,u,v,z+d,RX*scale,RY*scale,color);
  const k=(a,d,scale=1)=>[u+RX*scale*Math.cos(a),v+RY*scale*Math.sin(a),z+d];
  const g=c.createLinearGradient(...xy(x,y+h,z),...xy(x+w,y,z+25));
  g.addColorStop(0,'#695541');g.addColorStop(.45,'#997b56');g.addColorStop(1,'#b49a75');
  const arc=(d,p)=>Array.from({length:25},(_,i)=>k(i*Math.PI/24+p,d));
  // Sightline's visible half is determined in floor space, not by screen Y.
  const phase=Math.atan2(A*RY,-C*RX)-Math.PI/2;
  rim(2,'#564b3d',1);
  face(c,[...arc(2,phase),...arc(19,phase).reverse()],g);
  for(let i=1;i<12;i++){
   const a=phase+i*Math.PI/12;line(c,[k(a,3),k(a,18)],i%3?'#765e46':'#6e5440',.55);
  }
  line(c,arc(6,phase),'#555048',1.1);line(c,arc(15,phase),'#8c7856',1);
  rim(20,'#cbb080',1);rim(20.03,'#685849',.88);rim(17.6,'#71877b',.80);
  for(let i=0;i<3;i++){
   const count=17,points=Array.from({length:count},(_,n)=>k(.38+n/count*Math.PI*1.5,17.69,.28+i*.12));
   line(c,points,'#cdd7af9e',.53);
  }
  break;
 }
 case 'gearRack':{
  const rackZ=51;
  for(const b of [y+3,y+h-8])B(c,x+3,b,5,5,z,z+rackZ,walnut);
  B(c,x+2,y+2,7,h-3,z+rackZ-5,z+rackZ,edge);
  for(let i=0;i<3;i++){
   const b=y+10+i*15;
   for(let j=0;j<3;j++)ellipse(c,x+9,b-j*.6,z+36-j*.45,4.2+j,8.0+j*.65,j%2?'#a88a62':'#796248',.38);
   ellipse(c,x+9,b-1,z+35,2.65,5.15,'#4e4b3b',.38);
   line(c,[[x+7,b-1,z+46],[x+9,b,z+27]],'#b69a71',.84);
  }
  for(let i=0;i<4;i++)B(c,x+11,y+4+i*12,8,8,z,z+5,hues[i]);
  break;
 }
 case 'bambooScreen':{
  for(const a of [x+1,x+w-4])B(c,a,y+5,3,7,z,z+37,walnut);
  for(const t of [8,33])B(c,x,y+6,w,3,z+t,z+t+2,edge);
  for(let i=1;i<w/2;i++)B(c,x+i*2,y+5,1.05,2,z+5,z+34,i%3?straw:oak);
  B(c,x-1,y+4,w+2,6,z+35,z+37,oak);
  break;
 }
 case 'post':
  B(c,x,y,w,h,z,z+65,walnut);B(c,x-.4,y-.4,w+.8,h+.8,z+63,z+67,edge);
  line(c,[[x+w-1,y+h+.2,z+1],[x+w-1.5,y+h+.2,z+62]],'#b6845b',.72);
  break;
 case 'net':{
  for(const a of [x+3,x+w-9])for(const b of [y+5,y+h-10])B(c,a,b,6,5,z,z+35,walnut);
  B(c,x,y,w,h,z+31,z+36,oak);
  for(let j=0;j<5;j++)line(c,[[x+3,y+4+j*8,z+36.1],[x+w-4,y+4+j*8,z+36.1]],'#6d523e60',.5);
  face(c,[[x+w*.12,y+6,z+37],[x+w*.9,y+7,z+37],[x+w*.9,y+h*.64,z+37],[x+w*.89,y+h*.88,z+37],[x+w*.13,y+h*.86,z+37]],'#59615c72');
  const q=(i,j)=>[x+w*(.12+i*.067+j*.006),y+h*(.14+j*.174)+Math.sin(i*1.3)*1.4,z+38+Math.sin((i+j)*1.3)*.6];
  for(let i=0;i<11;i++)for(let j=0;j<4;j++){
   line(c,[q(i,j),q(i+1,j+1)],'#d0c3a4',.67);
   if(i)line(c,[q(i,j),q(i-1,j+1)],'#c3b59c',.65);
  }
  cord(c,Array.from({length:12},(_,i)=>q(i,4)));
  for(let i=0;i<6;i++)ellipse(c,...q(2*i,4),4.2,2.2,i%2?'#b6a28d':'#8c6654',.35);
  for(let i=0;i<4;i++)ellipse(c,x+w-11,y+11,z+38+i*.86,6.3-i*.76,2.8-i*.4,i%2?'#705438':'#be9a6e',.1);
  break;
 }
 case 'plainChest':
  B(c,x,y,w,h,z,z+16,walnut);
  B(c,x-.6,y-.3,w+1.3,h+.65,z+15,z+18,['#6d5b49','#4a413e','#927954']);
  for(const a of [x+5,x+w-5])line(c,[[a,y+1,z+18.2],[a,y+h-1,z+18.2]],'#655347',.8);
  break;
 case 'roundMeal':{
  for(const a of [x+9,x+w-14])for(const b of [y+6,y+h-10])B(c,a,b,5,4,z,z+6,walnut);
  planeEllipse(c,u,v,z+5,w*.50,h*.48,'#674b36',.06);
  planeEllipse(c,u,v,z+7,w*.50,h*.48,'#a58961',.06);
  vessel(c,u+6,v-4,z+7,.48,'lid','coal');vessel(c,u-6,v+3,z+7,.49,'cup','cream');
  break;
 }
 case 'meal':{
  for(const a of [x+3,x+w-8])for(const b of [y+3,y+h-8])B(c,a,b,5,5,z,z+17,black);
  B(c,x,y,w,h,z+15,z+19,edge);stitch(c,x,y+1,w,h,z+19.2,'#61382e68');
  vessel(c,u+10,v-4,z+19,.64,'kettle','coal');vessel(c,u-9,v+5,z+19,.56,'cup','cream');
  cushion(c,u+4,y+h+13,z,true);
  break;
 }
 case 'floatbox':
  basket(c,x,y,w,h,z,['#9e634a','#ad9970','#8d8a76']);break;
 case 'oars':
  for(let i=0;i<2;i++){
   const a=x+6+i*11;line(c,[[a,y+h-3,z+3],[a+17,y+4,z+5]],'#967554',3.4);
   face(c,[[a+13,y+12,z+5],[a+14,y+3,z+5],[a+20,y,z+5],[a+21,y+8,z+5]],i?'#b29e78':'#a68361');
  }
  break;
 case 'alcove':
  B(c,x,y,w,h,z,z+8,walnut);B(c,x,y+1,5,h,z,z+78,walnut);B(c,x+w-5,y+1,5,h,z,z+78,walnut);
  B(c,x,y+1,w,4,z+76,z+80,edge);B(c,u-12,y+4,25,1.2,z+18,z+69,linen);
  for(let i=0;i<7;i++){
   line(c,[[u-7+i*2,y+5.5,z+36+i%2],[u-3+i*2,y+5.5,z+44+i*1.6],[u+1+i*2,y+5.5,z+31]],'#727a6a',.54);
  }
  line(c,[[u-15,y+6,z+17],[u+16,y+6,z+17]],'#624437',1.7);
  vessel(c,x+24,y+11,z+8,.8,'tall','teal');
  for(let i=0;i<4;i++)line(c,[[x+24,y+11,z+27],[x+22+i*5,y+13,z+40+i%2*6]],'#858361',.8);
  break;
 case 'loom':{
  B(c,x,y,w,h,z,z+4,walnut);
  for(const a of [x+4,x+w-9])for(const b of [y+4,y+h-10])B(c,a,b,5,6,z,z+(b===y+4?76:54),oak);
  for(const a of [x+3,x+w-9]){
   B(c,a,y+3,7,h-7,z+19,z+23,walnut);B(c,a,y+3,7,h-7,z+46,z+50,oak);
  }
  B(c,x+3,y+4,w-6,6,z+70,z+77,edge);
  B(c,x+4,y+31,w-8,5,z+57,z+61,edge);
  B(c,x+6,y+h-12,w-12,7,z+42,z+48,oak);
  for(let i=0;i<26;i++){
   const a=x+9+i*2.05;
   line(c,[[a,y+8,z+69],[a,y+35,z+58],[a,y+h-8,z+48]],i%5?'#dfc7a2':'#b2a290',.56);
  }
  face(c,[[x+14,y+45,z+55],[x+w-15,y+45,z+55],[x+w-15,y+h-8,z+48],[x+14,y+h-8,z+48]],'#556b7c');
  for(let i=0;i<4;i++)line(c,[[x+15,y+48+i*4,z+54-i*1.25],[x+w-16,y+48+i*4,z+54-i*1.25]],'#a4b5b1',.62);
  B(c,x+w*.35,y+h-13,23,5,z+50,z+54,edge);
  B(c,x+14,y+h-12,w-28,13,z,z+14,edge);
  break;
 }
 case 'thread':
  B(c,x,y,w,h,z,z+8,walnut);
  for(const a of [x,x+w-4])B(c,a,y,4,h,z,z+52,oak);
  for(const [i,a] of [10,28,46].entries()){
   B(c,x,y,w,h,z+a,z+a+2,oak);
   for(let j=0;j<6;j++){
    const b=y+6+j*11,d=x+14;
    B(c,d-3,b,6,6,z+a+2,z+a+12,hues[(i+j)%5]);
    line(c,[[d-3,b+6,z+a+6],[d+3,b+6,z+a+7]],'#f0d6c36d',.56);
   }
  }
  break;
 case 'cloth':
  for(const a of [x+4,x+w-10])for(const b of [y+4,y+h-8])B(c,a,b,6,5,z,z+25,black);
  B(c,x,y,w,h,z+22,z+28,edge);
  for(let i=0;i<6;i++){
   const a=x+6+i*12,b=y+3+(i%3)*2;
   B(c,a,b,9,22,z+28,z+34,hues[i%5]);ellipse(c,a+4.5,b+22,z+31,4.2,2.7,hues[i%5][2],.13);
   ellipse(c,a+4.5,b+22.6,z+31,2,1.15,hues[i%5][0],.13);
  }
  break;
 case 'spools':basket(c,x,y,w,h,z,['#637989','#9a776f','#bea885','#8d879e']);break;
 }
}
const heights={pickling:38,seedbench:23,workbench:51,lumber:30,plainChest:18,roundMeal:22,post:67,bambooScreen:37,gearRack:52,washTub:23,kitchen:62,harvest:23,woodpile:19,hearth:46,chest:49,futon:7,basket:24,shoe:6,net:45,barrels:34,locker:31,meal:42,floatbox:25,oars:6,alcove:81,loom:79,thread:60,cloth:35,spools:25};
export function furniture(c,plan){
 return plan.fixtures.map(([id,x,y,w,h,z])=>({
  key:depth(x+w/2,y+h/2),draw:g=>details(g,id,x,y,w,h,z),
  volumes:[[x,y,w,h,z,z+heights[id]],...id==='loom'?[[x+14,y+h-12,w-28,13,z,z+14]]:[]]
 }));
}
export function grounding(c,plan){
 for(const [id,x,y,w,h,z] of plan.fixtures)shadow(c,x+w/2+1,y+h/2+2,w*.63,h*.7,id==='loom'?.65:.55,z);
}
