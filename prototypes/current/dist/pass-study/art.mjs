import {CAM,minZ,maxZ,edge,left,ground,clamp,mix,smooth,trees,outcrop,cairn,railA,railB,route,farRoute,distancePath,distanceTo,check} from './layout.mjs';
import {unprojectSample} from '../corner/render.mjs?v=pass1';
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),tone=(a,k)=>a.map(v=>v*k);
const slate=[113,112,101],lichen=[128,125,65],earth=[178,135,82],sand=[194,151,91],wood=[96,69,49],light=[210,167,103],pine=[[29,62,53],[99,124,68]],dusk=[[52,80,85],[92,111,84]];
export function build(){
 const buf=[];let seed=14049;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const T=(a,b,c,col)=>{for(const p of [a,b,c])buf.push(...p,...col);};
 const Q=(a,b,c,d,col)=>{T(a,b,c,col);T(a,c,d,col);};
 function box(x0,x1,y0,y1,z0,z1,c){
  Q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],tone(c,1.12));
  Q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c);
  Q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],tone(c,.78));
  Q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tone(c,.80));
  Q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],tone(c,.74));
 }
 function rock(x,y,z,s,h,c,n=7,stretch=1){
  const a=rnd()*6.283,v=[[],[],[]],tw=(rnd()-.5)*s*.44;
  for(let i=0;i<n;i++){
   const b=a+i*6.2831853/n,d=s*(.76+rnd()*.32),u=Math.cos(b)*d,w=Math.sin(b)*d*stretch;
   v[0].push([x+u*.92,y,z+w*.91]);v[1].push([x+u,y+h*(.48+rnd()*.24),z+w]);
   v[2].push([x+u*.78+tw,y+h*(.80+rnd()*.20),z+w*.69]);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,k=tone(c,.84+rnd()*.31);
   Q(v[0][i],v[0][j],v[1][j],v[1][i],tone(k,.77));Q(v[1][i],v[1][j],v[2][j],v[2][i],k);
   T(v[2][i],v[2][j],[x+tw,y+h,z],tone(k,1.11));
  }
 }
 function bark(a,b,r,rr,c,n=7){
  for(let i=0;i<n;i++){
   const t=i*6.2831853/n,u=(i+1)*6.2831853/n,p=(v,t,r)=>[v[0]+Math.cos(t)*r,v[1],v[2]+Math.sin(t)*r];
   Q(p(a,t,r),p(a,u,r),p(b,u,rr),p(b,t,rr),tone(c,.76+rnd()*.34));
  }
 }
 function tree({x,z,h,r,lean},y,palette=pine){
  const a=[x,y,z],b=[x+(lean?.24:.06)*h,y+.50*h,z-.06*h],c=[x+(lean?.37:.015)*h,y+.87*h,z-.14*h];
  bark(a,b,r,r*.61,wood);bark(b,c,r*.61,r*.18,wood);
  for(let i=0;i<13;i++){
   const t=i*2.40,p=.29+.67*(i/13),v=(1.05-p)*h*(lean?.69:.56),xx=x+Math.cos(t)*v+(lean?.32*p:.04)*h,zz=z+Math.sin(t)*v-.07*h,yy=y+h*p;
   bark(i<6?b:c,[xx,yy,zz],r*.27,r*.065,wood,6);
   for(let j=0;j<7;j++){
    const u=xx+(rnd()-.5)*h*.30,w=zz+(rnd()-.5)*h*.21,v=yy+(rnd()-.45)*h*.094;
    rock(u,v,w,h*(.042+rnd()*(lean?.105:.076)),h*(.030+rnd()*.042),blend(...palette,.26+rnd()*.70),6,.98);
   }
  }
 }
 function tuft(x,y,z,s,col,seedhead=false){
  for(let i=0;i<6;i++){
   const t=rnd()*6.283,dx=Math.cos(t)*s,dz=Math.sin(t)*s,k=.57+rnd()*.78;
   const a=[x-dz*.108,y,z+dx*.108],b=[x+dz*.108,y,z-dx*.108],v=[x+dx*.59,y+s*k*.73,z+dz*.59],w=[x+dx*.77,y+s*k,z+dz*.83];
   T(a,b,v,tone(col,.83+rnd()*.31));T(v,[v[0]+dz*.14,v[1]-.029,v[2]-dx*.14],w,col);
   if(seedhead){
    T(w,[w[0]+dx*.35-dz*.10,w[1]+s*.11,w[2]+dz*.35+dx*.10],[w[0]+dx*.24,w[1]+s*.045,w[2]+dz*.25],tone([223,185,113],.93+rnd()*.24));
   }
  }
 }
 const road=(x,z)=>Math.min(distancePath(route,x,z),distancePath(farRoute,x,z));
 const start=Math.floor(minZ*5)/5;
 for(let z=start;z<maxZ;z+=.16){
  const a=Math.max(z,minZ),b=Math.min(z+.16,maxZ);if(b-a<.002)continue;
  const lo=Math.min(left(a),left(b)),hi=Math.max(edge(a),edge(b));
  for(let x=lo;x<hi;x+=.17){
   const get=(x,z)=>{const u=Math.max(left(z),Math.min(edge(z),x));return [u,ground(u,z),z];};
   const cx=x+.085,cz=(a+b)*.5,d=road(cx,cz),p=Math.hypot((cx-.98)*.68,(cz-.1)*1.12);
   const r=Math.max(1-smooth((d-.36+.07*Math.sin(cx*11.2+cz*9.8))/.36),(1-smooth((p-.64)/.79))*.86);
   const grass=blend(lichen,[159,143,77],.21+rnd()*.59),col=tone(blend(grass,sand,r*.92),.91+rnd()*.19);
   Q(get(x,a),get(x+.17,a),get(x+.17,b),get(x,b),col);
   if(cx>edge(cz)-.08||cx<left(cz)+.08)continue;
   if(rnd()<.46){
    const y=ground(cx,cz)+.008,k=.019+rnd()*.067;
    Q([cx-k,y,cz],[cx+.01,y,cz-k*.57],[cx+k,y,cz],[cx-.01,y,cz+k*.47],tone(col,.78+rnd()*.30));
   }
   if(r<.30&&d>.80&&rnd()<.10)tuft(cx,ground(cx,cz),cz,.08+rnd()*.23,blend(lichen,[187,149,65],rnd()*.49),rnd()<.65);
  }
  // Connected cliff faces, broken into successive rock strata rather than a freestanding wall.
  const x=edge(a),X=edge(b),y=ground(x,a),Y=ground(X,b);
  Q([x,y,a],[X,Y,b],[X+.57,Y-2.14,b+.14],[x+.57,y-2.14,a+.14],tone(slate,.78));
  Q([x+.57,y-2.14,a+.14],[X+.57,Y-2.14,b+.14],[X+1.67,Y-5.3,b+.43],[x+1.67,y-5.3,a+.43],tone(slate,.60));
  if(Math.round(z*6.25)%2===0)for(let j=0;j<5;j++){
   const t=j/4,s=.22+rnd()*.19+t*.058,xx=mix(x,X,.45)+.01+t*1.36+.07*Math.sin(z*2.8+j),y0=mix(y,Y,.45)-j*.87-.54;
   rock(xx,y0,(a+b)*.5+t*.26,s,.82+rnd()*.62,tone(blend(slate,lichen,rnd()*(j===0?.42:.16)),.83+rnd()*.30),6,.94);
  }
 }
 // Golden grasses and cliff markers are anchored consistently with the walkable lip.
 for(let z=-1.68;z<8.0;z+=.107){
  const x=edge(z)-.13-.24*rnd(),y=ground(x,z);
  if(road(x,z)>.78&&z>.83)tuft(x,y-.008,z,.16+rnd()*.21,blend(lichen,[190,155,68],.47+rnd()*.35),true);
  if(z>-.94&&z<1.20&&rnd()>.39){
   rock(edge(z)-.13,y-.019,z,.098+rnd()*.075,.154+rnd()*.13,blend(slate,lichen,rnd()*.46),6,1);
  }
 }
 for(let z=3.20;z<6.08;z+=.24){
  const x=-1.99+.05*Math.sin(z*4.3),y=ground(x,z);
  rock(x,y-.016,z,.119+rnd()*.079,.123+rnd()*.126,blend(slate,lichen,rnd()*.52),6,1.15);
  if(rnd()>.24)tuft(x-.19,y,z,.17+rnd()*.18,blend(lichen,[199,162,85],.48),true);
 }
 for(const a of outcrop)rock(a.x,ground(a.x,a.z)-.06,a.z,a.s,a.h,blend(slate,lichen,.23+rnd()*.20),8,1.06);
 for(let i=0;i<56;i++){
  const z=-2.63+rnd()*10.97,x=mix(left(z)+.05,edge(z)-.01,rnd()),d=road(x,z);
  if(d<.91||Math.hypot(x-.69,z+.02)<1.55||Math.hypot(x-cairn.x,z-cairn.z)<.38)continue;
  rock(x,ground(x,z)-.043,z,.10+rnd()*.38,.13+rnd()*.58,blend(slate,lichen,rnd()*.46),7);
  if(rnd()>.25)tuft(x-.16,ground(x-.16,z),z,.23+rnd()*.23,blend(light,lichen,.26+rnd()*.52),true);
 }
 {
  const {x,z}=cairn,y=ground(x,z);
  for(let i=0;i<5;i++){
   const dx=[0,.045,-.027,.018,-.008][i],r=.247-i*.038;
   rock(x+dx,y+.124*i-.014,z-.013*i,r,.169-i*.009,blend(slate,light,.24+i*.06),8,.81);
  }
 }
 // Two rails along the actual solid segment on the lookout.
 for(const [x,z] of [railA,railB]){
  const y=ground(x,z);
  box(x-.061,x+.061,y-.055,y+.48,z-.061,z+.061,wood);
  box(x-.074,x+.074,y+.455,y+.497,z-.075,z+.075,tone(wood,1.17));
 }
 for(const h of [.18,.35]){
  const [x,z]=railA,[X,Z]=railB,y=ground(x,z)+h,Y=ground(X,Z)+h;
  const a=[x,y,z-.035],b=[X,Y,Z-.035],c=[X,Y+.066,Z-.035],d=[x,y+.066,z-.035];
  Q(a,b,c,d,tone(wood,.95));Q(d,c,[X,Y+.066,Z+.037],[x,y+.066,z+.037],tone(wood,1.25));
 }
 for(const a of trees)tree(a,ground(a.x,a.z));
 // Extra volume behind the left ridge and at the far bend; the lookout itself remains unobstructed.
 for(let i=0;i<27;i++){
  const z=-4.1+rnd()*4.4,x=-6.42+rnd()*2.14,y=ground(x,z)-.32;
  rock(x,y-.56,z,.32+rnd()*.63,.48+rnd()*.81,blend(slate,lichen,rnd()*.33),7);
  if(i%2===0)tree({x,z,r:.13+rnd()*.08,h:1.47+rnd()*1.48},y,dusk);
 }
 for(let i=0;i<35;i++){
  const z=1.25+rnd()*7.04,x=edge(z)+.68+rnd()*1.94,y=ground(edge(z),z)-2.92-rnd()*1.84;
  if(i%3===0)tree({x,z,h:1.12+rnd()*1.84,r:.07+rnd()*.10},y,dusk);
  else rock(x,y,z,.29+rnd()*.37,.60+rnd()*1.28,blend(slate,lichen,rnd()*.23),6);
 }
 return new Float32Array(buf);
}
const uint=x=>x-Math.floor(x);
function hsh(x,y,k){
 let t=Math.imul(x,14561321)^Math.imul(y,17377931)^Math.imul(k,99364117);
 t=Math.imul(t^(t>>>16),0x45d9f3b);
 return ((t^(t>>>16))>>>0)/4294967296;
}
function noise(x,y,k){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(uint(x)),v=smooth(uint(y));
 return mix(mix(hsh(i,j,k),hsh(i+1,j,k),u),mix(hsh(i,j+1,k),hsh(i+1,j+1,k),u),v);
}
const fb=(x,y,k)=>.57*noise(x,y,k)+.28*noise(x*2.3,y*2.3,k+17)+.15*noise(x*5,y*5,k+49);
const bases=[
 {y:45,a:36,b:24,amp:.70,col:[145,164,200]},
 {y:61,a:24,b:74,amp:1,col:[126,152,190]},
 {y:91,a:35,b:43,amp:1.12,col:[109,139,177]},
 {y:128,a:52,b:91,amp:1.28,col:[95,125,161]},
 {y:177,a:62,b:69,amp:1.39,col:[82,112,143]},
 {y:245,a:59,b:93,amp:1.5,col:[71,101,128]},
 {y:317,a:54,b:127,amp:1.73,col:[66,97,113]},
];
export function panorama(w,h){
 const buf=new Uint8Array(w*h*4);
 const top=bases.map((a,i)=>Array.from({length:w},(_,x)=>{
  const f=x/w,p=(f-.52)*3+a.b*.013,k=(fb(f*4.3,.4,i+23)-.50)*a.a;
  const places=.52*Math.sin(p*4.0)+.28*Math.sin(f*23.4+a.b*.11)+.10*Math.sin(f*47+i);
  const jag=(noise(f*121,0,i+3)-.5)*(1.5+i*.63);
  return a.y+(places*a.a+k)*a.amp+jag;
 }));
 for(let x=0;x<w;x++)for(let y=0;y<h;y++){
  const p=x/w,t=y/h,idx=(y*w+x)*4,light=smooth((p-.47)/.64);
  const skyfog=smooth(y/90),sky=blend([127,153,198],[228,195,159],skyfog*(.26+light*.54));
  const flap=fb(x/100+y*.019,y/7.5,416),sunStripe=smooth((flap-.50)/.21)*(1-smooth(y/108));
  let c=blend(sky,[255,227,191],sunStripe*(.29+light*.47));
  for(let i=0;i<bases.length;i++){
   const a=bases[i],ridge=top[i][x],dy=y-ridge;
   if(dy<0)continue;
   const pos=Math.min(w-1,x+2),slant=clamp((top[i][pos]-ridge+1.4)/3.4),fade=smooth(dy/(28+i*8.8));
   const f=fb(x/(12+2*i)+dy*.084,y/(17+i*2.2),92+i),grain=noise(x/2.1,y/2.6,i*9+21);
   const valleys=fb(x/(53+i*2.3)-y*.024,y/(15+i*2),46+i);
   const edge=(.36+slant*.21)*(1-fade*.57);
   const c0=blend(tone(a.col,.72+f*.34+grain*.10),blend(a.col,[168,170,174],edge+.18),.25+slant*.39);
   const thick=smooth((dy/(48+i*9)-.28+(valleys-.45)*1.59)/.73);
   const cloud=smooth((fb(x/(49+i*3.5)+i*.77,y/(12+i*1.84),329+i)-.32+fade*.40)/.58)*thick;
   const fog=blend([154,170,196],[236,210,170],light*.56+.10+grain*.10);
   c=blend(c0,fog,Math.min(.98,cloud*.98+fade*.21));
  }
  if(y>87){
   const wind=fb(x/77+y*.016,y/21.8,611),large=fb(x/147,y/56,309),form=smooth((wind*.77+large*.23-.479)/.23);
   const band=clamp(.49+.27*Math.sin(y*.068-x*.007+.56*Math.cos(x*.023))+.42*t);
   const ivory=blend([165,177,204],[249,225,184],.36+.41*light+wind*.21);
   const puffs=fb(x/35+y*.003,y/17,772),lip=smooth((puffs*.48+wind*.52-.48)/.25);
   c=blend(c,ivory,(.66*form+.34*lip)*band*.80);
  }
  const g=(hsh(x,y,47)-.5)*2.9;
  buf[idx]=c[0]+g;buf[idx+1]=c[1]+g;buf[idx+2]=c[2]+g;buf[idx+3]=255;
 }
 return buf;
}
export function color(src,depth,w,h,camera,faces,sun){
 const out=panorama(w,h),{s,ox,oy}=camera;
 for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
  const i=iy*w+ix,k=i*4,q=i*3,d=depth[i];if(!Number.isFinite(d))continue;
  const [x,y,z]=unprojectSample(camera,ix+.5,iy+.5,d,s,ox,oy),n=faces[q],R=src[k],G=src[k+1],B=src[k+2];
  const hot=n>.043?smooth((n-.04)/.84)*sun(x,y,z,n,faces[q+1],faces[q+2]):0;
  const gr=Math.sin(x*53+y*32-z*41)*1.83+Math.sin(z*31-y*41+x*41)*1.55;
  const warm=[R*(.60+.55*hot)+12+hot*22,G*(.59+.55*hot)+14+hot*17,B*(.63+.40*hot)+18+hot*9];
  const wind=fb(ix/66+iy*.022,iy/26,198),valley=clamp(smooth((-y-1.16)/3.78)*(.68+.18*wind)+smooth((ix-353)/119)*smooth((iy-331)/90)*smooth((-y-.94)/2.8)*.26+smooth((-z-1.82)/5.8)*.16),cloud=[out[k],out[k+1],out[k+2]];
  const c=blend(warm,cloud,valley),vig=1-.16*smooth(((ix/w-.40)**2+(iy/h-.45)**2)*2.8);
  for(let j=0;j<3;j++)out[k+j]=255*clamp((c[j]+gr)*vig/255);out[k+3]=255;
 }
 return out;
}
