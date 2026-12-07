import {CAM,dist,clamp,ease,mix} from './model.mjs';
import {unprojectSample} from '../corner/render.mjs?v=biomes1';
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),tone=(a,k)=>a.map(v=>v*k);
const wood=[99,74,49];
export function build(desc,seed=42037){
 const buf=[];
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
 function makeTree({x,z,h,r,lean},y,palette){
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

 const H=desc.height,p=(x,z,dy=0)=>[x,H(x,z)+dy,z],distance=(x,z)=>dist(desc.route,x,z);
 for(let z=-15;z<13;z+=.24)for(let x=-14;x<14;x+=.24){
  const xx=x+.12,zz=z+.12,y=H(xx,zz),d=distance(xx,zz),c=tone(desc.baseColor(xx,zz,y,d),.966+rnd()*.065);
  Q(p(x,z),p(x+.24,z),p(x+.24,z+.24),p(x,z+.24),c);
 }
 const tree=(x,y,z,h,color,kind='pine')=>{
  const base=Array.isArray(color?.[0])?color:[tone(color,.72),tone(color,1.10)];
  if(kind==='snow'){
   makeTree({x,z,h,r:h*.071,lean:false},y,base);
   for(let i=0;i<8;i++){
    const k=.34+i*.077,r=h*(.41-.23*k),a=i*2.399;
    rock(x+Math.cos(a)*r*.55,y+h*k,z+Math.sin(a)*r*.58,r*.55,h*.049,[203,220,229],6,.80);
   }
  }else makeTree({x,z,h,r:h*.073,lean:kind==='lean'},y,base);
 };
 desc.decorate({rock,tree,grass:tuft,box,tri:T,quad:Q,rand:rnd,p,dist:distance});
 return new Float32Array(buf);
}
export function grader(desc){
 const fog=desc.fog??[128,156,165],sky=desc.sky??fog;
 return (src,depth,w,h,camera,faces,sun)=>{
  const out=new Uint8Array(src.length),{s,ox,oy}=camera;
  for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
   const i=iy*w+ix,k=i*4,q=i*3,d=depth[i];
   if(!Number.isFinite(d)){out.set([...sky,255],k);continue;}
   const [x,y,z]=unprojectSample(camera,ix+.5,iy+.5,d,s,ox,oy),n=faces[q];
   const lit=n>.05?ease(.04,.94,n)*sun(x,y,z,n,faces[q+1],faces[q+2]):0;
   const noise=Math.sin(x*49+z*39+y*32)*1.34+Math.sin(x*28-z*44+y*17)*1.47;
   let r=src[k],g=src[k+1],b=src[k+2];
   if(Math.abs(y-desc.height(x,z))<.022){
    const c0=desc.baseColor(x,z,y,dist(desc.route,x,z));
    if(Math.abs(r-c0[0])+Math.abs(g-c0[1])+Math.abs(b-c0[2])<119){
     r=mix(r,c0[0],.79);g=mix(g,c0[1],.79);b=mix(b,c0[2],.79);
    }
   }
   const ambient=desc.ambient??.63;
   const material=[r*(ambient+.54*lit)+11+lit*12,g*(ambient+.53*lit)+13+lit*10,b*(ambient+.47*lit)+17+lit*5];
   const c=blend(material,fog,ease(2.3,10.6,-z)*.44),v=1-.138*ease(.05,.66,((ix/w-.50)**2+(iy/h-.48)**2)*1.7);
   for(let j=0;j<3;j++)out[k+j]=255*clamp((c[j]+noise)*v/255);
   out[k+3]=255;
  }
  return out;
 }
}
