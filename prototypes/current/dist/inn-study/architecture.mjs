import {walls, rooms, slidingBay, desk,rack,guestShelf,lanterns,tables,displayStand,entry,beds,extraBeds,displayPier,foldingScreen} from './layout.mjs';
import {A,B,C,D,xy,depth,wallHeight,wallBase,slab,treads,doorwayHeight,innerWallHeight} from './space.mjs';
const stroke=(c,p,color,width=1)=>{c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
const poly=(c,p,color)=>{c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.closePath();c.fillStyle=color;c.fill();};
const world=(c,p,color)=>poly(c,p.map(q=>xy(...q)),color);
export function box(c,x,y,w,h,b,t,cols){
 const q=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const top=q.map(p=>[...p,t]),base=q.map(p=>[...p,b]);
 world(c,[base[3],base[2],top[2],top[3]],cols[0]);
 world(c,[base[2],base[1],top[1],top[2]],cols[1]);world(c,top,cols[2]);
}
export function ledges(c){
 for(const [x,y,u,v] of [[95,354,126,354],[184,354,245,354],[245,354,245,475],[245,475,641,475],[702,475,743,475]]){
  const q=(a,b)=>[[x,y,a],[u,v,a],[u,v,b],[x,y,b]];
  world(c,q(0,slab),'#382c25');world(c,q(2,4),'#524133');world(c,q(9,14),'#886448');
 }
 for(const {x,y,w,h,z} of treads){
  box(c,x,y,w,h+.25,0,z,['#513c2e','#6d513a','#aa825c']);
  stroke(c,[xy(x+.6,y+h,z+.1),xy(x+w-.6,y+h,z+.1)],'#c8a573',.9);
 }
 for(const room of rooms){
  const {left,right,y,tracks}=slidingBay(room),w=right-left;
  const colors=['#4d392b','#5b4433','#ac835e'];
  box(c,left,y-5,w,10,slab,slab+1.2,colors);
  for(const track of tracks){
   stroke(c,[xy(left+.5,track,slab+1.22),xy(right-.5,track,slab+1.22)],'#513d31',.9);
   stroke(c,[xy(left+.5,track+1,slab+1.22),xy(right-.5,track+1,slab+1.22)],'#cba879',.5);
  }
 }

}
export function cast(c){
 // Consistent low warm light from the entrance side; tall walls leave a distinct cool shadow.
 for(const [x,y,u,v,t,k] of walls){
  const a=wallHeight[k]*.31, b=wallHeight[k]*.19;
  world(c,[[x,y,slab],[u,v,slab],[u-a,v-b,slab],[x-a,y-b,slab]],'#261f2528');
 }
}
export function shojiSpec(length){
 const jamb=length<75?6:length<100?3:11, leaves=Math.max(1,Math.round((length-2*jamb)/43));
 return {jamb,leaves,leafWidth:(length-2*jamb)/leaves,sill:18,lintel:97};
}
function section(c,w,start,end,cut=false){
 const [x,y,u,v,t,k]=w;const hor=y===v;
 const len=hor?u-x:v-y, z=wallBase(k),h=cut?27:wallHeight[k],t2=t/2;
 const p=(j,n,d=0)=>xy(hor?x+j:x+d,hor?y+d:y+j,z+n);
 function face(l,r,bot,top,fill){if(r>l&&top>bot)poly(c,[p(l,bot,t2),p(r,bot,t2),p(r,top,t2),p(l,top,t2)],fill);}
 function band(l,r,bot,top,fill){face(Math.max(l,start),Math.min(r,end),bot,top,fill);}
 const front=hor?'#594534':'#4a362c', lit=hor?'#a57954':'#846046';
 if(cut){
  face(start,end,0,h,'#785842');
  face(start,end,3,h-4,'#a38e72');
  face(start,end,h-5,h,'#9d7756');
  poly(c,[p(end,0,-t2),p(end,0,t2),p(end,h,t2),p(end,h,-t2)],'#614a39');
  poly(c,[p(start,h,-t2),p(end,h,-t2),p(end,h,t2),p(start,h,t2)],'#c59a70');
  stroke(c,[p(start,h,t2),p(end,h,t2)],'#d9b287',.8);
  return;
 }
 if(k==='rail'){
  face(start,end,1,6,front);face(start,end,h-4,h,lit);
  poly(c,[p(start,h,-t2),p(end,h,-t2),p(end,h,t2),p(start,h,t2)],'#cc9c6c');
  for(let j=0;j<len;j+=14)band(j,j+3,5,h-4,front);
  return;
 }
 face(start,end,0,h,front);
 if(k==='front'){
  // Fixed plaster at the ends of the bay, not additional narrow fake door leaves.
  band(1,len-1,7,h-8,'#a79277');
  band(1,len-1,8,26,'#887056');
  band(1,len-1,26,29,'#c0a784');
  band(1,len-1,29,h-11,'#b29e80');
 }else if(k==='shoji'){
  const {jamb,leaves,leafWidth,sill,lintel}=shojiSpec(len);
  band(2,jamb,8,h-8,'#9e9078');band(len-jamb,len-2,8,h-8,'#988a72');
  band(0,len,4,sill,'#80664e');band(0,len,sill-3,sill,'#a78763');
  band(0,len,lintel,lintel+5,'#aa8564');band(0,len,lintel+5,h-6,'#6f624d');
  // Each leaf is one wider sliding panel. Small muntins belong to the leaf,
  // while the ranma above is a separate fixed grille.
  for(let i=0;i<leaves;i++){
   const l=jamb+i*leafWidth,r=l+leafWidth;
   band(l+2.6,r-2.6,sill+2,lintel-1,i%2?'#cfb889':'#d9c8a0');
   band(l+2.6,r-2.6,sill+2,sill+10,'#c0a67c');
   band(l+.5,l+2.5,8,lintel+4,'#a17b57');band(r-2.6,r-1,9,lintel+2,'#5a4435');
   for(let j=1;j<=4;j++){
    const z=sill+1+j*(lintel-sill-2)/5;
    band(l+2.6,r-2.6,z,z+1.14,'#a58a66');
   }
   for(let j=1;j<=2;j++){
    const x=l+j*leafWidth/3;
    band(x-.65,x+.5,sill+2,lintel-1,'#a68b66');
   }
   band(l+2,r-2,lintel+6,h-9,'#9d8669');
   band(l+2,r-2,lintel+8,lintel+10,'#b79b73');
   for(let j=l+5;j<r-2;j+=6.1)band(j,j+1.4,lintel+6,h-9,'#665444');
  }
 }else if(k==='plaster'){
  face(start,end,7,h-8,'#ab9b7d');
  band(2,len-2,13,30,'#9c8a6d');band(3,len-3,31,32,'#bead8d');
  band(1,4,8,h-7,'#765742');band(len-4,len-1,8,h-7,'#765742');
  for(let j=0;j<13;j++){const x=4+(j*13.9)%(len-8),h0=35+(j*17.71)%(h-45);band(x,x+2+(j%3),h0,h0+.65,j%2?'#c2ad8b60':'#806a553a');}
 }else{
  face(start,end,7,h-9,hor?'#ab9a78':'#7d7260');
  for(let j=0;j<len;j+=38){band(j,j+4,5,h-2,front);band(j+3,j+4,5,h-2,lit);}
 }
 face(start,end,0,3,'#2f2926');face(start,end,h-6,h-2,lit);
 if(end>=len-.01)poly(c,[p(end,0,-t2),p(end,0,t2),p(end,h,t2),p(end,h,-t2)],'#594033');
 poly(c,[p(start,h,-t2),p(end,h,-t2),p(end,h,t2),p(start,h,t2)],hor?'#c29971':'#9b7757');
 stroke(c,[p(start,h,t2),p(end,h,t2)],'#d8ad7e',.8);
}
// The counter is a volume on the same plane as the clerk and the player.
export function reception(c){
 const [x,y,w,h]=desk, z=slab, top=z+25;
 box(c,x+2,y+1,w-4,h-1,z,top-2,['#5b3c2d','#4a342a','#845e43']);
 box(c,x-2,y-2,w+4,h+3,top-3,top,['#785039','#5d4132','#ae825a']);
 for(let u=x+7;u<x+w-5;u+=13){
  world(c,[[u,y+h,z+3],[u+9,y+h,z+3],[u+9,y+h,top-6],[u,y+h,top-6]],'#79523b');
  stroke(c,[xy(u,y+h,z+3),xy(u,y+h,top-6)],'#946648',.65);
 }
 world(c,[[x+14,y+3,top+.2],[x+35,y+3,top+.2],[x+35,y+14,top+.2],[x+14,y+14,top+.2]],'#d8c49b');
 for(let i=0;i<3;i++)stroke(c,[xy(x+17,y+6+i*2,top+.3),xy(x+30,y+6+i*2,top+.3)],'#9a835c',.7);
 box(c,x+w-20,y+5,8,7,top,top+3,['#735a3e','#674937','#cab07a']);
 const at=xy(x+w*.5,y+h+1,top-9);
 c.save();c.translate(...at);c.transform(A,B,0,1,0,0);c.fillStyle='#e8d3a2';c.font='bold 8px serif';c.textAlign='center';c.fillText('受付',0,5);c.restore();
}
// Draw against the wall with depth, vertical boards, and shelves resting on a plinth.
function cabinets(c,[x,y,w,d],short=false){
 const z=slab, h=short?22:52, dark='#4b3329',mid='#704c38',bright='#a77b55';
 const support=[dark,mid,bright];
 box(c,x,y,w,d,z,z+4,[dark,'#493127','#886342']);
 box(c,x,y+1,w,d-1,z+4,z+h-2,[mid,dark,bright]);
 const face=(l,r,b,t,col)=>world(c,[[x+l,y+d+.12,z+b],[x+r,y+d+.12,z+b],[x+r,y+d+.12,z+t],[x+l,y+d+.12,z+t]],col);
 if(short){
  face(3,w-3,6,h-5,'#926743');face(w*.5-1,w*.5+1,5,h-4,dark);
  face(w*.5-5,w*.5-2,10,12,'#baa379');face(w*.5+2,w*.5+5,10,12,'#baa379');
 }else{
  face(3,w-3,5,h-4,'#48332a');
  for(const H of [19,34,47])face(3,w-3,H,H+2,bright);
  for(const X of [3,w*.53,w-4])face(X,X+2,5,h-4,mid);
  // Lower drawers keep the cabinet dark; folded cloth and pots read on the vertical plane.
  for(const [l,r] of [[5,w*.53-2],[w*.53+3,w-6]]){
   face(l,r,6,17,'#875c40');face((l+r)*.5-2,(l+r)*.5+2,10,12,'#c39c6c');
  }
  for(const [l,w0,b,h0,col] of [[7,9,21,10,'#797e68'],[18,6,21,8,'#a66d50'],[35,9,21,10,'#b69b6d'],[46,4,21,6,'#8b6650'],[7,16,36,4,'#c4ab7d'],[9,14,40,3,'#93816b'],[34,13,36,8,'#8a9b86']]){
   face(l,l+w0,b,b+h0,col);face(l,l+w0,b+h0-1,b+h0,'#d9b987');
  }
 }
 box(c,x-1,y-.7,w+2,d+1.2,z+h-3,z+h,support);
}
function andon(c,l){
 const q=l.size, x=l.x,y=l.y,z=l.kind==='garden'?0:slab, base=l.pedestal?6:0;
 if(base)box(c,x-8,y-6,16,12,z,z+base,['#525752','#616960','#848778']);
 box(c,x-5*q,y-4*q,10*q,8*q,z+base,z+base+3*q,['#483a2b','#42352d','#947047']);
 box(c,x-1.4*q,y-1.4*q,2.8*q,2.8*q,z+base+2*q,z+base+13*q,['#745039','#664632','#9a6d46']);
 box(c,x-6*q,y-5*q,12*q,10*q,z+base+12*q,z+base+29*q,['#6e4934','#67452f','#c59a6a']);
 box(c,x-5*q,y-4.8*q,10*q,9.6*q,z+base+14*q,z+base+27*q,['#facc80','#e5a85e','#ffd796']);
 for(const s of [-5,.1,4.8])box(c,x+s*q-.45*q,y+4.6*q,.9*q,1*q,z+base+13*q,z+base+28*q,['#8d633f','#6f492e','#bf8952']);
 box(c,x-7*q,y-5.8*q,14*q,11.6*q,z+base+28*q,z+base+30*q,['#644333','#51372d','#ad7e6c']);
}
// Props use the same two world axes as the floor and the same vertical axis as posts.
function footprintOval(c,x,y,z,w,h,fill){
 c.save();c.translate(...xy(x,y,z));c.transform(A,B,C,D,0,0);
 c.beginPath();c.ellipse(0,0,w,h,0,0,Math.PI*2);c.fillStyle=fill;c.fill();c.restore();
}
function teaTable(c,[x,y,w,d],i){
 const z=slab, top=z+17;
 for(const X of [x+3,x+w-7])for(const Y of [y+3,y+d-7])box(c,X,Y,4,4,z,top-3,['#594034','#463127','#825e43']);
 box(c,x,y,w,d,top-4,top,['#71513b','#543a2d','#9d7654']);
 for(let n=1;n<5;n++){
  const Y=y+n*d/5;
  stroke(c,[xy(x+2,Y,top+.05),xy(x+w-2,Y,top+.05)],'#6e4f3659',.65);
 }
 footprintOval(c,x+w*.58,y+d*.43,top+.5,11,6,'#694f3b');
 const body=['#749183','#a88472','#8a947f'][i];
 for(const [X,Y,rad,H,col] of [[x+w*.54,y+d*.39,4.6,4,body],[x+w*.7,y+d*.6,2.4,2.4,'#d4b78c'],[x+w*.35,y+d*.62,2.4,2.3,'#d4b78c']]){
  for(let k=0;k<=H;k+=1.2)footprintOval(c,X,Y,top+k,rad,rad*.76,col);
  footprintOval(c,X,Y,top+H,rad*.71,rad*.48,'#665746');
 }
}
function displayArt(c){
 const [x,y,w,d]=displayStand, z=slab, top=z+13;
 const X=x+w*.5, baseWall=displayPier[1]+displayPier[4]/2, faceY=baseWall+.65;
 const v=(l,b,r,t,fill)=>world(c,[[l,faceY,b],[r,faceY,b],[r,faceY,t],[l,faceY,t]],fill);
 const at=(dx,h,depth=0)=>xy(X+dx,faceY+depth,z+h);
 // Scroll cord, separate paper and brocade, and lower wooden roller; none touches the shoji.
 stroke(c,[at(-11,93),at(0,103,-.35),at(11,93)],'#554437',.75);
 box(c,X-12,faceY-.7,24,1.9,z+91,z+93,['#5c4337','#53392d','#a38060']);
 v(X-11,z+35,X+11,z+91,'#6f7965');
 v(X-8.6,z+44,X+8.6,z+81,'#d9c7a6');v(X-8.6,z+81,X+8.6,z+83,'#b7a98e');
 v(X-10.2,z+40,X+10.2,z+42,'#928f76');
 world(c,[[-7.7,52],[-4.5,56],[-1.2,65],[2.1,60],[5.1,67],[7.6,55],[7.6,48],[-7.7,48]].map(([u,h])=>[X+u,faceY+.09,z+h]),'#8a8b77');
 world(c,[[-7.7,46],[-7.7,55],[-4.8,57],[-2.2,54],[0,49],[4.1,53],[7.6,51],[7.6,46]].map(([u,h])=>[X+u,faceY+.17,z+h]),'#616e65');
 stroke(c,[at(-7,49,.2),at(-6,55,.2),at(-5,56,.2)],'#535d54',.65);
 stroke(c,[at(3.1,75,.2),at(4.2,76.6,.2),at(5.5,76,.2),at(7,77,.2)],'#777b6b',.55);
 v(X+4.2,z+48,X+6.1,z+50,'#a77362');
 box(c,X-13,faceY-.8,26,2.4,z+33,z+36,['#5c4337','#463129','#aa8767']);
 box(c,x,y,w,d,z,top,['#53392e','#4b3228','#9b704f']);
 const V=y+d*.58;
 for(let j=0;j<14;j+=1.35){const R=2.5+Math.sin(j/14*Math.PI)*2.4;footprintOval(c,X,V,top+j,R,R*.77,j>8?'#7d9d87':'#608171');}
 footprintOval(c,X,V,top+12.3,1.7,1.3,'#42534e');
 const origin=xy(X,V,top+12), twig=xy(X+4,V+.6,top+24);
 stroke(c,[origin,xy(X+1,V,top+20),twig],'#756244',1.1);
 for(const [dx,dz] of [[4,24],[5,22],[2,21]])footprintOval(c,X+dx,V+.7,top+dz,2.3,1.9,'#c89679');
}
export const entryCurtain=Object.freeze({y:entry[1]+16,left:entry[0]+2,right:entry[0]+entry[2]-2,rail:108});
function fabric(c){
 const {left,right,y,rail}=entryCurtain;
 const gap=1.6, wide=(right-left-12)/3, colors=['#3e5652','#506962','#415a56','#5e746a','#495f56'];
 for(let p=0;p<3;p++){
  const start=left+6+p*wide, end=start+wide-gap;
  for(let i=0;i<5;i++){
   const x=start+(end-start)*i/5,u=start+(end-start)*(i+1)/5;
   const drape=(j)=>y+.45*Math.sin(j*1.7);
   const hem=(j)=>rail-26+1.5*Math.cos(j*1.25+p*.84);
   world(c,[[x,y,rail-3],[u,y,rail-3],[u,drape(i+1),hem(i+1)],[x,drape(i),hem(i)]],colors[(i+p)%5]);
   stroke(c,[xy(x,drape(i),hem(i)),xy(u,drape(i+1),hem(i+1))],'#839085',.7);
  }
  const cx=(start+end)*.5;
  // Flower crest is printed onto the same hanging plane, not a screen-facing icon.
  const p0=xy(cx,y+.71,rail-16);c.save();c.translate(...p0);c.transform(A,B,0,1,0,0);
  c.fillStyle='#d4c58b';
  for(const [x,Y] of [[0,-2],[2,0],[0,2],[-2,0]]){c.beginPath();c.ellipse(x,Y,1.7,1.15,0,0,Math.PI*2);c.fill();}
  c.restore();
 }
}
export const bedding={base:2.1,quiltEdge:3.5,quiltCrest:6.8,pillowCrest:7.5};
function softBedding(c,[x,y,w,h],i,variant=0){
 const z=slab;
 const P=p=>p.map(([X,Y,Z])=>[x+X,y+Y,z+Z]);
 const draw=(p,color)=>world(c,P(p),color);
 const seam=(p,color,w0=1)=>stroke(c,P(p).map(q=>xy(...q)),color,w0);
 const base=bedding.base;
 const shape=[[0,4,base],[4,1,base],[w-4,0,base],[w,4,base],[w-.4,h-5,base],[w-4,h-.1,base],[3,h,base],[0,h-4,base]];
 draw([[0,h-4,0],[3,h,0],[w-4,h-.1,0],[w-.4,h-5,0],shape[4],shape[5],shape[6],shape[7]],'#8a7b64');
 draw(shape,'#c9baa0');
 seam([[0,5,base+.06],[4,2.2,base+.06],[w-4,1.7,base+.06],[w-1,5,base+.06]],'#e0ceb0',.8);
 // Pillow crown is rounded instead of a rectangular raised headboard.
 const px=7+(variant?1.5:0),q=w-7;
 draw([[px-1,8,2.5],[px+2,4,4],[q-2,4,4.2],[q+1,8,3],[q-1,15,2.9],[px+1,16,2.4]],'#ab997c');
 draw([[px,8,4.4],[px+4,5.1,6.4],[q-4,5.1,6.7],[q-1,8,5.2],[q-2,12,5.1],[q-5,14,4],[px+4,14,4.1],[px+1,11,4.5]],'#e4d4b8');
 seam([[px+5,8,bedding.pillowCrest],[px+11,7.4,7.4],[q-4,8,6.9]],'#f4e2c4',1.15);
 const swatches=[['#727d88','#66717d','#566472','#a1a4a7'],['#987d76','#896e68','#765953','#b5978a'],['#85846a','#77795e','#62654e','#a7a287']];
 const [lit,mid,dark,edge]=swatches[i], trim=variant?1.4:0, top=18+trim;
 const fl=[[1,top+4,3.5],[1,h-9,3.2],[5,h-2,3],[w*.36,h-.9,3.1],[w*.65,h-1.5,2.5],[w-4,h-3,2.2],[w-1,h-8,2.6],[w,top+2,3.1]];
 const crest=[[5,top+1,5],[w*.36,top-1,6],[w*.72,top,5.8],[w-4,top+1,4.7],[w-4,h-9,4.7],[w*.65,h-5,5.2],[w*.35,h-4,5],[5,h-7,4.5]];
 draw([fl[0],fl[1],fl[2],fl[3],fl[4],fl[5],fl[6],fl[7]],dark);
 draw([fl[0],crest[0],crest[7],crest[6],fl[3],fl[2],fl[1]],mid);
 draw(crest,mid);
 draw([crest[0],crest[1],crest[2],crest[3],[w-6,top+13,bedding.quiltCrest],[w*.7,h-15,6.6],[7,h-13,5.8],crest[7]],lit);
 draw([[2,top+5,4],[4,top+1,5],[w*.37,top-.2,6.6],[w*.73,top+1,6.3],[w-4,top+1,4.9],[w-2,top+5,4.1],[w*.69,top+6,4.7],[w*.35,top+6.6,5.1]],'#d9c7a9');
 for(let n=0;n<3;n++){
  const X=10+n*(w-20)/2, a=X<w/2?-1:1;
  seam([[X,top+11,6.7],[X+a,top+21,6.9],[X-a,top+31,6.9],[X+a,h-11,6.1]],edge+'72',.72);
 }
 seam([[5,h-5,4],[w*.32,h-2.8,4],[w*.64,h-3.4,3.8],[w-4,h-5,3.1]],edge+'aa',.8);
}
function fusumaLeaf(c,leaf,bay,cut=false){
 const {x,w,track}=leaf,y=bay.tracks[track], z=slab,h=cut?27:doorwayHeight;
 const colors=['#5a4033','#433229','#a6805d'];
 box(c,x,y-1.15,w,2.3,z+1.1,z+h-1.1,colors);
 const face=(l,r,a,b,col)=>world(c,[[x+l,y+1.2,z+a],[x+r,y+1.2,z+a],[x+r,y+1.2,z+b],[x+l,y+1.2,z+b]],col);
 face(2.4,w-2.4,4,h-4,track?'#cbbb99':'#ad997e');
 face(2.4,w-2.4,4,Math.min(h-4,24),track?'#a99378':'#96836d');
 if(cut)return;
 face(2.4,w-2.4,24,33,track?'#b7a485':'#a28e73');
 face(2.4,w-2.4,doorwayHeight-7,doorwayHeight-4,'#e0cbab');
 const X=x+(track?w-7:6),Z=z+52;
 c.save();c.translate(...xy(X,y+1.26,Z));c.transform(A,B,0,1,0,0);
 c.beginPath();c.ellipse(0,0,2.6,2.1,0,0,Math.PI*2);c.fillStyle='#654939';c.fill();
 c.beginPath();c.ellipse(.1,-.42,1.4,1.0,0,0,Math.PI*2);c.fillStyle='#ab8e6a';c.fill();c.restore();
}
function byobuPanel(c,screen,i){
 const [a,b]=screen.points.slice(i,i+2),z=slab,h=screen.height;
 const P=(u,Z)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,z+Z];
 const face=(l,r,bot,top,fill)=>world(c,[P(l,bot),P(r,bot),P(r,top),P(l,top)],fill);
 const L=(p,fill,w)=>stroke(c,p.map(q=>xy(...P(...q))),fill,w);
 face(0,1,0,h,'#4c3729');face(.07,.93,3,h-3,['#b69c6c','#a89165','#c4a576'][i]);
 face(.085,.915,5,9,['#ab8e5d','#97815b','#b49768'][i]);
 face(.085,.915,h-8,h-5,['#c2ac81','#b49c73','#cdb68d'][i]);
 // Ink maple crossing the fold, with the paper shaded differently on each angle.
 const bend=[13,21,28][i];
 L([[.08,bend],[.32,bend+3],[.58,bend+4.4],[.92,bend+7]],'#695743',1.25);
 L([[.38,bend+3],[.53,bend+10],[.77,bend+13]],'#74604a',.66);
 for(let j=0;j<6;j++){
  const u=.32+(j*19%48)/100, H=bend+5+(j*7%13);
  world(c,[P(u-.066,H),P(u-.025,H+2.2),P(u+.067,H+1.2),P(u+.07,H-.5),P(u+.013,H-1.1)],j%3===0?'#a56e4e':j%3===1?'#8e7455':'#a78559');
 }
 L([[.05,1],[.05,h-1],[.95,h-1]],'#ae815c',.85);
}
export function buildArchitecture(){
 const parts=[];
 function item(x,y,kind,draw,foot=null,room=null,cutDraw=null){return {x,y,z:depth(x,y),kind,draw,foot,room,cutDraw};}
 function sides(x,y,u,v,t,k){
  const w=t*.5,z=wallBase(k),h=wallHeight[k];
  const p=[[x-w,y-w],[x+w,y+w],[u-w,v-w],[u+w,v+w]].flatMap(q=>[xy(...q,z),xy(...q,z+h)]);
  return [Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
 }
 parts.push(item(desk[0]+desk[2]*.5,desk[1]+desk[3],'counter',reception));
 for(const [r,short] of [[rack,false],[guestShelf,true]])parts.push(item(r[0]+r[2]/2,r[1]+r[3],'cabinet',c=>cabinets(c,r,short)));
 for(const l of lanterns)parts.push(item(l.x,l.y+3,'lamp',c=>andon(c,l)));
 for(const [i,r] of tables.entries())parts.push(item(r[0]+r[2]/2,r[1]+r[3],'tea table',c=>teaTable(c,r,i)));
 for(const [n,set] of [beds,extraBeds].entries())for(const [i,r] of set.entries()){
  parts.push(item(r[0]+r[2]/2,r[1]+r[3],'bedding',c=>softBedding(c,r,i+n,n)));
 }
 parts.push(item(displayStand[0]+displayStand[2]/2,displayStand[1]+displayStand[3],'scroll display',displayArt));
 for(let i=0;i<foldingScreen.points.length-1;i++){
  const [a,b]=foldingScreen.points.slice(i,i+2),X=(a[0]+b[0])/2,Y=(a[1]+b[1])/2;
  parts.push(item(X,Y,'folding screen',c=>byobuPanel(c,foldingScreen,i)));
 }
 const {left,right,y,rail}=entryCurtain;
 for(const x of [left,right])parts.push(item(x,y,'entry post',c=>box(c,x-3,y-3,6,6,0,rail+2,['#654b39','#51382f','#bb9570'])));
 parts.push(item((left+right)/2,y-.3,'entry rail',c=>box(c,left-3,y-2,right-left+6,4,rail-2,rail+3,['#74563f','#654635','#b58b62'])));
 parts.push(item((left+right)/2,y+.4,'noren',fabric));
 for(const w of walls){
  if(w[5]==='fusuma')continue; // drawn as layered leaves instead of a solid wall
  const [x,y,u,v,t,k]=w,hor=y===v,len=hor?u-x:v-y;
  const room=k==='front'?rooms.find(r=>x>=r.x&&u<=r.x+r.w):null;
  const count=Math.ceil(len/32);
  for(let i=0;i<count;i++){
   const s=len*i/count,e=len*(i+1)/count,m=(s+e)/2;
   const wallPart=item(hor?x+m:x,hor?y:y+m,k,c=>section(c,w,s,e),sides(hor?x+s:x,hor?y:y+s,hor?x+e:x,hor?y:y+e,t,k),room?.id,k==='front'||k==='side'?c=>section(c,w,s,e,true):null);
   if(k==='side')wallPart.run=w;
   parts.push(wallPart);
  }
 }
 for(const room of rooms){
  const bay=slidingBay(room),{left,right,y,tracks}=bay, x=(left+right)/2, w=right-left;
  for(const leaf of bay.leaves){
   const Y=tracks[leaf.track];
   parts.push(item(leaf.x+leaf.w/2,Y,'fusuma',c=>fusumaLeaf(c,leaf,bay),
    [...xy(leaf.x,Y,slab+doorwayHeight),...xy(leaf.x+leaf.w,Y,slab)],room.id,c=>fusumaLeaf(c,leaf,bay,true)));
  }
  for(const X of [left,right])parts.push(item(X,y,'door jamb',c=>box(c,X-2.8,y-5,5.6,10,slab,slab+innerWallHeight,['#6d4a35','#57392c','#bc956b']),[...xy(X-4,y-5,slab+innerWallHeight),...xy(X+4,y+5,slab)],room.id,c=>box(c,X-2.8,y-5,5.6,10,slab,slab+29,['#6d4a35','#57392c','#bc956b'])));
  parts.push(item(x,y,'header',c=>{
   box(c,left-2.8,y-5,w+5.6,10,slab+doorwayHeight,slab+innerWallHeight,['#694a34','#57392c','#c09869']);
   stroke(c,[xy(left,y+5.13,slab+doorwayHeight+3),xy(right,y+5.13,slab+doorwayHeight+3)],'#c39770',1);
  },[...xy(left-3,y-5,slab+innerWallHeight),...xy(right+3,y+5,slab+doorwayHeight)],room.id,()=>{}));
  const plaque=(c,isCut=false)=>{
   // In cutaway mode fasten the label on the front of the visible stacked leaf.
   const [X,Y]=xy(isCut?left+24:x,y+(isCut?4.05:5.8),slab+(isCut?16:doorwayHeight+11));
   c.save();c.translate(X,Y);c.transform(A,B,0,1,0,0);
   c.fillStyle='#634933';c.fillRect(-20,-6,40,12);c.fillStyle='#cdb68c';c.fillRect(-18,-4.5,36,9);
   c.fillStyle='#4a3429';c.font='bold 7.5px serif';c.textAlign='center';c.fillText(room.name,0,2.35);c.restore();
  };
  parts.push(item(x,y+5.8,'plaque',plaque,null,room.id,c=>plaque(c,true)));
 }
 return parts;
}

export function overlapsActor(piece,px,py,pDepth){
 if(!piece.foot||piece.kind==='rail'||piece.kind==='low'||piece.kind==='shoji')return false;
 const [l,t,r,b]=piece.foot;
 return piece.z>pDepth&&piece.z-pDepth<84&&px+8>l&&px-8<r&&py-55<b&&py-6>t;
}
