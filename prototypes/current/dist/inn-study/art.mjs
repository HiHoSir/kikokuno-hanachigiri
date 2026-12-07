import {W,H,rooms,walls,beds,tables,desk,pond,tree,gardenBox,halls,lobby,entry,doorPoint,pondOutline,rack,gardens,pathStones,extraBeds} from './layout.mjs';
const tau=2*Math.PI;
function seeded(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}};
export function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
export function ell(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill()}
function path(c,pts,col,stroke='',width=1){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(c,coords,col,w=1){c.beginPath();c.moveTo(...coords[0]);for(let i=1;i<coords.length;i++)c.lineTo(...coords[i]);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function texture(c,x,y,w,h,seed,alpha=.11,n=1300){const r=seeded(seed);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let i=0;i<n;i++){let v=r(),X=x+r()*w,Y=y+r()*h;rect(c,X,Y,1+r()*7,1+r()*1.2,v<.5?'rgba(32,24,17,'+alpha+')':'rgba(253,213,150,'+alpha+')');}c.restore()}
function glow(c,x,y,r,core){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,core);g.addColorStop(1,'rgba(239,168,90,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function plank(c,x,y,w,h,seed,bright=0){
 const r=seeded(seed);rect(c,x-2,y-1,w+4,h+3,'#50382f');
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 for(let j=0;j<h;j+=8){for(let i=-84;i<w;i+=84){const x0=x+i+(j%24)*3.15;const q=r();const a=119+16*q+bright,b=87+14*q+bright*.63,d=64+13*q+bright*.36;rect(c,x0,y+j,83,7.65,`rgb(${a},${b},${d})`);rect(c,x0,y+j+.5,83,1,'#d5a67519');rect(c,x0,y+j+7,84,1,'#53392e56');}}
 texture(c,x,y,w,h,seed+9,.075,Math.ceil(w*h/108));c.restore();
 rect(c,x,y,w,2,'#b78755a8');
}
// Six tatami with staggered joints; grain runs along the length of each mat.
export const tatamiPattern=[[0,0,2,1],[2,0,1,2],[0,1,1,2],[1,1,1,2],[2,2,1,2],[0,3,2,1]];
function mat(c,x,y,w,h,seed){
 const r=seeded(seed),dx=w/3,dy=h/4;
 rect(c,x,y,w,h,'#4b4d36');
 for(const [ix,iy,iw,ih] of tatamiPattern){
  const X=x+ix*dx,Y=y+iy*dy,w0=iw*dx,h0=ih*dy,g=12*r();
  rect(c,X+.45,Y+.45,w0-.9,h0-.9,`rgb(${145+g},${139+g},${100+g*.7})`);
  if(iw>ih){
   for(let j=2;j<h0-1;j+=1.9)rect(c,X+2,Y+j,w0-4,.55,j%3<1?'#5d5b4025':'#f1d9a328');
   for(const yy of [Y+.5,Y+h0-2.35]){rect(c,X+.6,yy,w0-1.2,1.85,'#575d44');rect(c,X+1,yy+.18,w0-2,.48,'#82846a');}
  }else{
   for(let j=2;j<w0-1;j+=1.9)rect(c,X+j,Y+2,.55,h0-4,j%3<1?'#5d5b4025':'#f1d9a328');
   for(const xx of [X+.5,X+w0-2.35]){rect(c,xx,Y+.6,1.85,h0-1.2,'#575d44');rect(c,xx+.18,Y+1,.48,h0-2,'#82846a');}
  }
  texture(c,X+2,Y+2,w0-4,h0-4,seed+ix*23+iy*17,.09,91);
 }
}
function shadow(c,x,y,rx,ry){ell(c,x+1,y+2,rx+1,ry+1,'#18221b33');ell(c,x+2,y+1,rx*.83,ry*.78,'#141c1b43')}
function stone(c,x,y,s,seed){const r=seeded(seed);let p=[];for(let k=0;k<8;k++){let a=k*tau/8,rr=.77+.37*r();p.push([x+cos(a)*s*rr,y+sin(a)*s*.48*rr]);}function cos(a){return Math.cos(a)}function sin(a){return Math.sin(a)}shadow(c,x,y,s,s*.49);path(c,p,'#737569','#49483a',.72);path(c,[p[4],p[5],p[6],p[7],[x+s*.4,y],[x-s*.38,y+s*.04]],'#a6a484');path(c,[[x-s*.53,y+1],[x,y-3],[x+s*.23,y+1],[x-s*.16,y+s*.26]],'#838765');}
function garden(c){
 const r=seeded(620),[l,t,w,h]=gardenBox;
 c.save();c.beginPath();for(const v of gardens)c.rect(...v);c.clip();
 // Fine sand with low-contrast rounded grains. The broad light bands and
 // sparse pebble clusters make it read as a garden, not a noisy raster tile.
 for(const v of gardens)rect(c,...v,'#958369');
 const fall=c.createLinearGradient(l,t,l+w*.15,t+h);
 fall.addColorStop(0,'#5d503b50');fall.addColorStop(.42,'#bba37c22');fall.addColorStop(1,'#c6ab761b');
 rect(c,l,t,w,h,fall);
 for(let i=0;i<8780;i++){
  const X=l+r()*w,Y=t+r()*h,k=r(),q=r(),a=.29+r()*.66;
  ell(c,X,Y,a,a*(.56+q*.38),k<.25?'#51453319':k<.56?'#dcc09f2d':k<.82?'#b2906b30':'#63534422');
 }
 for(let i=0;i<310;i++){
  const X=l+r()*w,Y=t+r()*h,k=r(),a=.5+r()*.58;
  ell(c,X,Y,a,a*.68,k<.47?'#a39175':'#7e705c65');
 }
 pathStones.forEach(([x,y],i)=>stone(c,x,y,i%3===1?7:11.8,270+i));
 for(const [x,y] of [[213,505],[262,532],[705,543],[726,554],[632,549],[402,547],[233,434],[112,469],[720,505]]){
  for(let j=0;j<8;j++){const X=x+(r()-.5)*20,Y=y+(r()-.5)*12;ell(c,X,Y,1+r()*4,1+r()*2,['#575d3d','#6c7147','#828353'][~~(r()*3)]);}
 }
 const [x,y,a,b]=pond;
 for(let i=0;i<65;i++){const a=r()*tau, d=1+r()*.36;
  const X=x+Math.cos(a)*51*d,Y=y+Math.sin(a)*24*d;
  ell(c,X,Y,2+r()*4,1+r()*2,['#566544','#73784e','#777351'][i%3]);
 }
 path(c,pondOutline.map(([X,Y])=>[x+(X-x)*1.15,y+(Y-y)*1.23+2]),'#252d27');
 const g=c.createRadialGradient(x-11,y-8,3,x,y,a);g.addColorStop(0,'#587d71');g.addColorStop(.66,'#38615c');g.addColorStop(1,'#294743');
 path(c,pondOutline,g,'#929079',1.5);
 pondOutline.forEach(([X,Y],i)=>stone(c,X,Y+1,3.3+r()*4,201+i));
 for(const [dx,dy] of [[-19,3],[-15,6],[19,-6],[22,-5]]){
  ell(c,x+dx,y+dy,3.5,1.75,'#526b47');line(c,[[x+dx-1,y+dy],[x+dx+2,y+dy-1]],'#a3ae76');
 }
 c.restore();
}
export function floor(c){
 rect(c,0,0,W,H,'#1d2524');
 const r=seeded(81);
 for(let i=0;i<780;i++){let x=r()*W,y=r()*H;rect(c,x,y,2+r()*8,1+r()*2,r()>.69?'#27302d':'#1b2221');}
 for(const [x,y,w,h] of [...halls,lobby,...rooms.map(q=>[q.x,q.y,q.w,q.h])])rect(c,x-3,y+2,w+6,h+6,'#131918');
 // Continuous timber floor, including the L-shaped circulation around the garden.
 plank(c,...halls[1],233,3);
 plank(c,...halls[0],231,7);plank(c,...lobby,235,8);
 rect(c,...entry,'#8c7a65');texture(c,...entry,56,.075,155);
 for(let i=0;i<rooms.length;i++){
  const q=rooms[i];plank(c,q.x,q.y,q.w,q.h,145+i,12);mat(c,q.x+9,q.y+12,q.w-18,q.h-21,645+i);
  const [x,y]=doorPoint(q);

  c.save();c.globalCompositeOperation='screen';
  path(c,[[q.x+19,q.y+9],[q.x+72,q.y+9],[q.x+109,q.y+49],[q.x+45,q.y+47]],'#dfcda11b');
  glow(c,q.x+q.w-25,q.y+49,52,'rgba(244,193,108,.20)');c.restore();
 }
 garden(c);
 rect(c,119,578,75,4,'#9b8c73');rect(c,119,585,75,6,'#5a5041');
 for(const [x,y,R] of [[150,365,91],[488,520,93],[672,475,63]])glow(c,x,y,R,'rgba(239,181,95,.19)');
}
function runner(c,x,y,w,h){
 rect(c,x,y,w,h,'#5b4538');rect(c,x+2,y+1,w-4,h-2,'#876453');rect(c,x+3,y+2,w-6,2,'#b58e69');
 for(let j=0;j<11;j++){let xc=x+(j+1)*w/12;line(c,[[xc-4,y+h/2],[xc,y+h/2-3],[xc+4,y+h/2],[xc,y+h/2+3],[xc-4,y+h/2]],'#c1a37655');}
}
function sign(c,x,y,str){
 rect(c,x-20,y-10,40,15,'#4a362a');rect(c,x-18,y-9,36,12,'#bea477');
 c.fillStyle='#4a3429';c.font='bold 9px serif';c.textAlign='center';c.fillText(str,x,y+1);c.textAlign='start';
}
function maple(c,x,y){
 c.save();c.translate(x,y);c.scale(.61,.59);c.translate(-x,-y);
 const r=seeded(861);shadow(c,x,y,38,15);stone(c,x-13,y+1,7,52);stone(c,x+17,y+3,6,77);
 path(c,[[x-7,y+3],[x-3,y-37],[x-7,y-69],[x+3,y-69],[x+6,y-24],[x+8,y+3]],'#493b30','#392f2b');
 line(c,[[x+1,y-35],[x-17,y-59],[x-35,y-61]],'#543f32',4);line(c,[[x+1,y-37],[x+22,y-59],[x+30,y-71]],'#554133',4);line(c,[[x-2,y-7],[x+1,y-35],[x-3,y-56]],'#977153',2);
 const cl=[[-27,-58,25,16],[-18,-78,29,18],[9,-81,34,24],[31,-65,27,18],[6,-55,38,21],[29,-48,21,12],[-28,-47,23,13]];
 for(const [dx,dy,w,h] of cl){
  let pts=[];for(let k=0;k<26;k++){let t=k*tau/26,rr=.82+r()*.35;pts.push([x+dx+w*rr*Math.cos(t),y+dy+h*rr*Math.sin(t)]);}
  path(c,pts,'#6b4d37','#4f4932',1);
  for(let i=0;i<108;i++){let a=r()*tau,n=Math.sqrt(r()),X=x+dx+Math.cos(a)*w*n*.96,Y=y+dy+Math.sin(a)*h*n*.94;
    const tone=Y<y+dy?'#ac7548':'#87613e';
    ell(c,X,Y,1.6+r()*3.8,1+r()*2.75,r()>.77?'#d29d55':r()>.64?'#96784a':tone);
  }
 }
 c.restore();
}
export function scenery(){
 const parts=[],add=(x,y,draw,billboard=false)=>parts.push({x,y,draw,billboard});
 add(tree[0],tree[1],c=>maple(c,tree[0],tree[1]),true);
 for(const [x,y] of [[719,549],[670,548],[230,501],[109,414]])add(x,y,c=>{
  stone(c,x,y,9,x);for(let i=0;i<8;i++)ell(c,x+Math.sin(i*4)*7,y-5-i*.7,5,3,i%2?'#64704a':'#505c3b');
 },true);
 return parts;
}
export function details(c) {
 runner(c,106,321,86,14);
 runner(c,317,445,299,11);
 for(const [x,y] of [[95,353],[245,353],[245,475],[743,475]]){
  ell(c,x,y+2,8,4,'#1f221c7e');
 }
}
export function water(c,t){
 const [x,y,a,b]=pond;
 c.save();c.beginPath();c.moveTo(...pondOutline[0]);for(const q of pondOutline.slice(1))c.lineTo(...q);c.closePath();c.clip();
 for(let i=0;i<8;i++){
  const p=(t*.38+i*.317)%1,X=x+Math.sin(i*3.2)*26,Y=y+Math.sin(i*5.1)*11;
  c.beginPath();c.ellipse(X,Y,4+p*9,1.25+p*2.8,0,.24,2.6);c.strokeStyle=`rgba(191,221,168,${.17*(1-p)})`;c.stroke();
 }
 for(let i=0;i<3;i++){
  const a=t*.43+i*tau/3;const x0=x+Math.cos(a)*(13+i*5),y0=y+Math.sin(a*1.13+i)*8;
  const uu=Math.sin(a)*4,vv=-Math.cos(a*1.13+i)*2.2;
  const k=Math.atan2(vv,uu);
  c.save();c.translate(x0,y0);c.rotate(k);
  ell(c,0,0,4,1.8,i===2?'#b7a365c0':'#c18862bd');
  path(c,[[3,0],[6,-2],[6,2]],'#d48959a0');c.restore();
 }
 c.restore();
}
