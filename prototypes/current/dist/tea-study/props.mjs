import {A,B,xy} from '../inn-study/space.mjs';
import {box} from '../inn-study/architecture.mjs';
export const walnut=['#53382e','#35281f','#9c6a4b'], oak=['#765039','#51392d','#c89969'], edge=['#936646','#634735','#d9a878'], black=['#3d3029','#272521','#5f4936'];
export function poly(c,list,color){c.beginPath();c.moveTo(...list[0]);for(const p of list.slice(1))c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill();}
export function face(c,p,col){poly(c,p.map(q=>xy(...q)),col);}
export function line(c,p,col,width=.8){
 c.beginPath();c.moveTo(...xy(...p[0]));for(const q of p.slice(1))c.lineTo(...xy(...q));c.lineWidth=width;c.strokeStyle=col;c.stroke();
}
export function ell(c,x,y,rx,ry,fill,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fillStyle=fill;c.fill();}
export function label(c,x,y,z,words,size,ink='#ecdab0'){
 const [u,v]=xy(x,y,z);
 c.save();c.translate(u,v);c.transform(A,B,0,1,0,0);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px serif';c.fillText(words,0,0);c.restore();
}
const colors={
 sage:['#596246','#a0a681','#424732','#c8c99a'], teal:['#325452','#72918a','#30443d','#a9b5a2'],
 clay:['#733f33','#b77759','#54362b','#dca382'], cream:['#856a49','#d1af77','#624b36','#e8cda0'],
 coal:['#383a33','#767363','#2e3028','#989079'],
};
export function vessel(c,x,y,z,scale,kind='tea',col='teal'){
 const [u,v]=xy(x,y,z),[d,m,s,lip]=colors[col];
 c.save();c.translate(u,v);c.scale(scale,scale);
 const g=c.createLinearGradient(-10,0,12,0);g.addColorStop(0,d);g.addColorStop(.43,m);g.addColorStop(1,s);
 ell(c,0,.2,9,2.3,'#251b19a0');
 if(kind==='cup'){
  poly(c,[[-8,-8],[8,-8],[6,-1],[3,1],[-3,1],[-6,-1]],g);
  ell(c,0,-8,8,3.5,lip);ell(c,0,-8,6,2.4,'#635c37');ell(c,-.5,-7.5,4,1,'#aea164');c.restore();return;
 }
 if(kind==='kettle'){
  c.beginPath();c.arc(.5,-17,9,Math.PI,0);c.lineWidth=1.65;c.strokeStyle=s;c.stroke();
  poly(c,[[-6,-8],[-12,-10],[-16,-19],[-12,-20],[-9,-15],[-5,-14]],m);
 }
 const h=kind==='tall'?28:kind==='kettle'?15:20, rr=kind==='kettle'?12:9;
 c.beginPath();c.moveTo(-rr*.64,0);c.bezierCurveTo(-rr*1.18,-h*.4,-rr*1.19,-h*.85,-5,-h);c.quadraticCurveTo(0,-h*1.09,5,-h);c.bezierCurveTo(rr*1.15,-h*.83,rr*1.14,-h*.33,rr*.66,0);c.quadraticCurveTo(0,2,-rr*.64,0);c.fillStyle=g;c.fill();
 ell(c,0,-h,5.6,2.6,lip);
 if(kind==='lid'||kind==='kettle'){ell(c,0,-h-1.4,4.9,2.3,d);ell(c,0,-h-3.1,1.45,1.6,lip);}
 else ell(c,0,-h+.05,3.9,1.45,s);
 c.restore();
}
export function bundle(c,x,y,z,k=1,col='#d8bd86'){
 box(c,x-5*k,y-3*k,10*k,7*k,z,z+5*k,['#9a7954','#735840',col]);
 box(c,x-.7*k,y-3.2*k,1.4*k,7.4*k,z+5*k,z+5.8*k,black);
 box(c,x-5.2*k,y-.7*k,10.4*k,1.4*k,z+5*k,z+5.8*k,black);
}
export function cushion(c,x,y,z,red){
 const co=red?['#824b40','#653c35','#ad705b']:['#687155','#485641','#879374'];
 const pts=[[-10,-5],[-8,-7],[8,-7],[10,-5],[10,5],[7,8],[-8,8],[-10,5]];
 face(c,pts.map(([a,b])=>[x+a,y+b,z+.2]),co[0]);
 face(c,pts.map(([a,b])=>[x+a*.97,y+b*.94,z+2.5]),co[2]);
 line(c,[[x-7,y+4,z+2.8],[x+7,y+4,z+2.8]],co[0],.62);
}
export function lantern(c,x,y,z,k=1){
 const B=(a,b,w,h,d,e,col)=>box(c,x+a*k,y+b*k,w*k,h*k,z+d*k,z+e*k,col);
 B(-7,-7,14,14,0,3,walnut);
 B(-5.7,-5.7,11.4,11.4,3,24,['#f2b34e','#bf7741','#ffca68']);
 for(const a of [-6,4])for(const b of [-6,4])B(a,b,2,2,2,25,black);
 B(-7,-7,14,14,24,27,walnut);B(-5,-5,10,10,27,29,oak);
}

const dumplings={three:['#827e4b','#e5d3a4','#c9817a'],soy:['#b67a42','#9f5d35','#bf8241'],herb:['#768257','#879266','#778451']};
export function skewer(c,x,y,z,k=1,style='three'){
 c.save();const sticks=[[x-7*k,y+4*k,z+.5],[x+11*k,y-5*k,z+.5]];
 line(c,sticks,'#5e452f',1.28*k);line(c,sticks,'#dcb879',.65*k);
 for(let j=0;j<3;j++){
  const v=x+j*4.65*k,a=y-j*2.3*k,[X,Y]=xy(v,a,z);
  ell(c,X+.5*k,Y+.5*k,2.88*k,1.37*k,'#39282363');
  ell(c,X,Y-1.89*k,2.87*k,2.82*k,dumplings[style][j]);
  ell(c,X-.63*k,Y-2.97*k,1.50*k,.88*k,style==='soy'?'#e4a35c':'#fff0c26e',-.34);
  if(style==='soy')ell(c,X+.85*k,Y-1.15*k,1*k,.64*k,'#754326',-.28);
 }
 c.restore();
}
export function plate(c,x,y,z,k=1,style='three',count=2){
 const [X,Y]=xy(x,y,z);c.save();c.translate(X,Y);c.transform(A,B,0,1,0,0);
 ell(c,1.5*k,.7*k,12*k,4.7*k,'#2e262264');
 ell(c,0,-.43*k,12*k,4.7*k,'#6b775d');ell(c,0,-1.02*k,11.5*k,4.1*k,'#ced1af');
 ell(c,0,-1.31*k,9.8*k,3*k,'#9da27c');c.restore();
 for(let i=0;i<count;i++)skewer(c,x+(i-count*.5+1)*3*k,y+(i-count*.5+.5)*4.4*k,z+1.4*k,k*.77,style);
}
