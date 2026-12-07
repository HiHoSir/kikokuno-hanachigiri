import {WATER, scenes,field,shore,sandbar,nearest,groveFork,smooth,clamp,mix} from './model.mjs?v=beach-grade';
const rgb=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const tone=(a,t)=>a.map(v=>v*t);
const sand=[192,171,113],dunes=[134,147,82],cobble=[106,122,105],wild=[85,109,63],leaf=[63,102,55],dry=[158,104,68],clay=[146,87,56],warm=[185,126,76],pathTone=[151,129,83];
export function build(id){
 const s=scenes[id],verts=[];
 let seed=id==='coast'?51667:id==='rock'?372:33076;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const h=(x,z)=>field(id,x,z), g=(x,z,y=0)=>[x,h(x,z)+y,z];
 const tri=(a,b,c,col)=>{for(const p of [a,b,c])verts.push(...p,...col);};
 const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col);};
 const groundColor=(x,z,y)=>{
  const w=.50+.24*Math.cos(x*1.57+Math.sin(z*1.28))+.20*Math.sin(x*2.88-z*1.95);
  if(id==='coast'){
   const inland=smooth((x-shore(z)-.52+Math.sin(z*1.3)*.44)/1.8);
   const damp=1-smooth((y-WATER+.014)/.23);
   return rgb(rgb(sand,dunes,inland*.93),[131,126,87],.27*damp+.15*w);
  }
  if(id==='rock'){
   const slope=Math.hypot(h(x+.15,z)-h(x-.15,z),h(x,z+.15)-h(x,z-.15))/.3;
   const close=nearest(s.route,x,z).d;
   const top=rgb(dry,warm,w);
   if(slope>.89){
    const bedding=.47+.38*Math.sin(y*14+z*.65-x*.58)+.09*Math.sin(y*34+z*2.7);
    return rgb(clay,top,bedding*.93);
   }
   return rgb(top,pathTone,.30*(1-smooth((close-.42)/.98)));
  }
  const d=Math.min(nearest(s.route,x,z).d, nearest(groveFork,x,z).d);
  const light=Math.max(0,1-Math.hypot(x+.44,(z+1.44)*.92)/2.4);
  const bed=rgb(wild,[123,140,78],w*.43+light*.31);
  return rgb(bed,[145,127,80],(1-smooth((d-.23)/.57))*.59);
 };
 const minX=-19,maxX=19,minZ=-16,maxZ=21,step=.31;
 const xs=Math.ceil((maxX-minX)/step),zs=Math.ceil((maxZ-minZ)/step),meshGrid=[];
 for(let i=0;i<=zs;i++){
  const z=minZ+i*step, row=[];
  for(let j=0;j<=xs;j++){const x=minX+j*step;row.push(g(x,z));}
  meshGrid.push(row);
 }
 for(let i=0;i<zs;i++)for(let j=0;j<xs;j++){
  const a=meshGrid[i][j],b=meshGrid[i][j+1],c=meshGrid[i+1][j+1],d=meshGrid[i+1][j];
  if(id==='coast'&&Math.max(a[1],b[1],c[1],d[1])<WATER-.03)continue;
  const col=tone(groundColor((a[0]+c[0])*.5,(a[2]+c[2])*.5,(a[1]+c[1])*.5),.981+.031*rand());
  quad(a,b,c,d,col);
 }
 if(id==='coast')quad([-25,WATER,-21],[27,WATER,-21],[27,WATER,27],[-25,WATER,27],[18,88,145]);
 // Irregular five- to eight-sided rock volumes; shared footprint data drives collision.
 function stone(x,z,r,height,color,shape=7){
  const base=h(x,z)-.065,phi=rand()*6.283,rs=Array.from({length:shape},()=>.83+rand()*.20),lean=rand()-.5;
  const layers=[[-.03,.82],[.18,1],[.51,.86],[.81,.73],[1,.56]];
  const rings=layers.map(([y,f],j)=>rs.map((k,i)=>{
   const a=phi+i*6.283/shape,xx=x+Math.cos(a)*r*f*k+lean*r*j*.16,zz=z+Math.sin(a)*r*f*k;
   return [xx,base+height*(y+.045*Math.cos(i*3.31+j)),zz];
  }));
  for(let i=1;i<rings.length;i++)for(let j=0;j<shape;j++){
   const k=(j+1)%shape,col=tone(rgb(color,[108,79,58],i===2?.26:.085),.84+.23*rand());
   quad(rings[i-1][j],rings[i-1][k],rings[i][k],rings[i][j],col);
  }
  for(let j=1;j<shape-1;j++)tri(rings.at(-1)[0],rings.at(-1)[j],rings.at(-1)[j+1],tone(color,1.05+rand()*.11));
 }
 const leafBlade=(x,z,dy,length,base,color)=>{const a=rand()*6.283,k=Math.cos(a),p=Math.sin(a),l=.55+.45*rand(),w=length*.12,y=base;
  tri([x-w*p,y,z+w*k],[x+w*p,y,z-w*k],[x+k*length*l,y+dy*l,z+p*length*l],color);
 };
 function sprig(x,z,y,size,base,n=7){
  for(let i=0;i<n;i++)leafBlade(x+(rand()-.5)*size*.26,z+(rand()-.5)*size*.26,size*.67,size,y,tone(base,.83+rand()*.37));
 }
 function cedar(x,z,r,height,index){
  const y=h(x,z),base=r*.78, sides=7;
  const trunk=[78,62,46];
  for(let j=0;j<sides;j++){
   const a=j*6.283/sides,b=(j+1)*6.283/sides;
   const f=(v,w,shift=0)=>[x+Math.cos(v)*base*w+shift,z+Math.sin(v)*base*w];
   const u=f(a,1.27),v=f(b,1.27),k=f(b,.49,.060),q=f(a,.49,.060);
   quad([u[0],y-.12,u[1]],[v[0],y-.12,v[1]],[k[0],y+height*.91,k[1]],[q[0],y+height*.91,q[1]],tone(trunk,.72+.34*rand()));
  }
  for(let j=0;j<5;j++){const a=j*6.283/5,L=r*(1.46+.88*rand());const b=g(x+Math.cos(a)*L,z+Math.sin(a)*L,.014);
   tri([x+Math.sin(a)*r*.49,y+.04,z-Math.cos(a)*r*.49],[x,y+.23,z],b,tone(trunk,.95));
   tri([x-Math.sin(a)*r*.45,y+.04,z+Math.cos(a)*r*.45],b,[x,y+.23,z],tone(trunk,.80));
  }
  for(let k=0;k<8;k++){
   const yy=y+height*(.25+.083*k),radius=height*(.260-.025*k),rot=index*.83+k*.92;
   const top=[x+.060,yy+height*(k===7?.18:.275),z],rim=[];
   for(let j=0;j<10;j++){
    const t=rot+j*.628, rr=radius*(.69+rand()*.43), lift=(rand()-.52)*radius*.29;
    rim.push([x+Math.cos(t)*rr,yy+lift,z+Math.sin(t)*rr]);
   }
   for(let j=0;j<10;j++){
    const a=rim[j],b=rim[(j+1)%rim.length],col=tone(rgb([44,74,48],[93,127,65],.32+.53*rand()),.80+.30*rand());
    const fold=[mix(a[0],b[0],.45),yy+radius*.24,mix(a[2],b[2],.45)];
    tri(a,fold,top,col);tri(fold,b,top,tone(col,.86));tri(a,b,fold,tone(col,.68));
   }
  }
 }
 if(id==='wood'){
  for(const [k,c] of s.solid.entries())cedar(...c,k);
  for(let i=0;i<320;i++){
   const x=(rand()-.52)*17,z=(rand()-.57)*15,near=Math.min(nearest(s.route,x,z).d,nearest(groveFork,x,z).d);
   if(near<.68)continue;
   sprig(x,z,h(x,z)+.01,.12+rand()*.40,leaf,6);
   if(i%7===0&&near>1.1)stone(x,z,.18+rand()*.21,.15+rand()*.31,cobble);
  }
 }else{
  for(const [x,z,r,a] of s.solid){
   if(id==='rock'){
    stone(x,z,r,a,rgb(clay,warm,.52+rand()*.36),7);
    for(let i=0;i<3;i++){
     const t=rand()*6.283,d=r*(.47+rand()*.38);
     stone(x+Math.cos(t)*d,z+Math.sin(t)*d,r*(.28+rand()*.31),(.19+rand()*.33)*a,rgb(clay,dry,.25+rand()*.60),6);
    }
   }else stone(x,z,r*1.34,.31+rand()*.77,cobble);
  }
  for(let i=0;i<460;i++){
   const x=(rand()-.46)*20,z=(rand()-.55)*17,y=h(x,z);
   if(id==='coast'){
    const dune=x>shore(z)+.82;
    if(y<WATER+.039||(!dune&&x>-3.6)||rand()<.20)continue;
    if(dune&&i%3) sprig(x,z,y+.006,.19+rand()*.34,[116,132,72],5);
    else if(i%6===0)stone(x,z,.066+rand()*.15,.09+rand()*.21,cobble,6);
   }else{
    const {d}=nearest(s.route,x,z);
    if(d<.88||rand()<.17)continue;
    if(i%9===0)stone(x,z,.11+rand()*.21,.12+rand()*.18,dry,6);
    else if(i%5===0)sprig(x,z,y+.007,.12+rand()*.27,[129,109,66],4);
   }
  }
 }
 // Small chips and leaf litter vary the texture without changing the footing.
 for(let i=0;i<920;i++){
  const x=(rand()-.5)*16,z=(rand()-.55)*14,y=h(x,z);
  if(id==='coast'&&y<WATER+.05)continue;
  if(id==='rock'&&Math.abs(h(x+.19,z)-h(x-.19,z))>.35)continue;
  const r=.026+rand()*.089,v=.7+rand()*.49,c=tone(groundColor(x,z,y),v);
  tri(g(x-r,z,.009),g(x+r*.7,z-r*.47,.010),g(x+r*.44,z+r*.55,.009),c);
 }
 return new Float32Array(verts);
}
export function gradeFor(id){
 return (src,depth,w,h,{right:r,up:u,depth:d,s,ox,oy},faces,sun)=>{
  const out=new Uint8Array(src.length);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const p=y*w+x, k=p*4,q=p*3,dp=depth[p],gu=(oy-y-.5)/s,gr=(x+.5-ox)/s;
   const wx=gr*r[0]+gu*u[0]+dp*d[0],wy=gu*u[1]+dp*d[1],wz=gr*r[2]+gu*u[2]+dp*d[2];
   const vals=[src[k],src[k+1],src[k+2]];
   if(!Number.isFinite(dp)){
    out.set(id==='rock'?[112,93,80,255]:[58,79,68,255],k);continue;
   }
   const a=faces[q],l=smooth((a-.024)/.90)*(a>.039?sun(wx,wy,wz,a,faces[q+1],faces[q+2]):0);
   const i=(Math.floor(wx*29)*19+Math.floor(wz*25+wy*19)*67)%29;
   const noise=((i+29)%29-14)*.18;
   let col;
   if(id==='coast'&&vals[2]>vals[1]+40&&Math.abs(wy-WATER)<.035){
    const floor=field(id,wx,wz),sh=smooth((floor+.81)/1.01);
    const sw=smooth((floor-WATER+.095)/.10);
    const net=Math.sin(wx*12+Math.sin(wz*6.2-wx*.7)*1.43)+Math.cos(wz*10.9+Math.sin(wx*5.6)*1.7);
    const caustic=smooth((net-.64)/1.32)*(sh*.76+.14);
    const breaking=sw*(.17+.16*Math.sin(wz*19+wx*26));
    col=rgb(rgb([20,66,101],[67,169,156],sh*.92),[228,235,199],.23*caustic+.53*breaking);
   }else{
    const forest=id==='wood',rock=id==='rock';
    const lightZone=forest?Math.exp(-((wx+.58)**2*.24+(wz+1.41)**2*.20)):0;
    const amb=forest?.52:.58;
    const relief=rock?Math.sin(wy*33+wz*.65+Math.sin(wx*4.9)*1.3)*4.5:Math.sin(wx*26+wz*19+wy*33)*2.2;
    const patches=Math.sin(wx*6+Math.cos(wz*5.41)*1.71)*Math.sin(wz*7.61+Math.sin(wx*5.3)*.96)*2.0;
    const light=forest?(l*.71+lightZone*.39):l*.67;
    col=[vals[0]*(amb+light)+7+light*(rock?20:14)+relief,vals[1]*(amb+light*.95)+8+light*13+relief*.81,vals[2]*(amb+light*.75)+14+light*9+relief*.51];
    col=col.map(v=>v+patches);
    const air=smooth((-wz-2.6)/12)*(forest?.54:rock?.53:.29);
    col=rgb(col,forest?[103,130,101]:rock?[185,138,114]:[154,183,169],air);
   }
   const t=1-.21*smooth(((x/w-.51)**2*2.0+(y/h-.51)**2*1.3));
   for(let j=0;j<3;j++)out[k+j]=255*clamp((col[j]+noise)*t/255);
   out[k+3]=255;
  }
  return out;
 };
}
