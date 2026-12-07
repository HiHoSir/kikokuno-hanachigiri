const sat=t=>Math.max(0,Math.min(1,t));
const ease=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*sat(t));
const peak=(x,z,a,b,r,s)=>Math.exp(-((x-a)**2/(r*r)+(z-b)**2/(s*s)));
const tarn=(x,z)=>Math.hypot((x+3.67)/1.88,(z-.46)/1.59);
const pine=[[4.25,2.92,1.6],[4.98,2.11,1.86],[5.38,.92,1.49],[4.56,-.38,1.66],[5.43,-1.75,1.73],[3.72,-2.52,1.42],[-5.28,3.52,1.93],[-5.99,2.9,1.44],[-5.42,1.9,1.39],[-5.9,-1.98,1.81],[-4.67,-2.49,1.8],[-3.86,-2.86,1.24],[-5.9,-3.69,1.95],[2.65,4.70,1.01]];
const shelf=[[-4.6,-4.83,.83,.77],[-3.78,-4.43,.67,.54],[-3.12,-4.95,.76,.57],[3.67,-4.50,.75,.57],[4.62,-3.84,.76,.62],[5.45,-3.45,.89,.73],[3.36,2.20,.49,.31],[-1.90,2.76,.42,.24]];
function height(x,z){
 const basin=.75+(Math.sin(x*.48+z*.21)*.12+Math.cos(z*.81-x*.29)*.08);
 const bank=.20*peak(x,z,3.1,.9,2.60,3.7)+.46*peak(x,z,.7,-3.2,3.05,2.2);
 const slopes=1.25*peak(x,z,-5.45,-4.45,2.18,2.43)+1.48*peak(x,z,5.15,-5.57,2.49,2.39);
 const r=tarn(x,z),dry=basin+bank+slopes,under=.61+.010*Math.cos(z*2+x);
 return under+(dry-under)*ease(.76,1.20,r);
}
function baseColor(x,z,y,d){
 const sweep=.5+.25*Math.sin(z*2.61+x*.67)+.25*Math.cos(x*.97-z*.44);
 const snow=mix([151,177,200],[220,231,239],.56+sweep*.40);
 const ice=mix([85,133,166],[163,202,223],.60+sweep*.21);
 const glaze=tarn(x,z),trail=1-ease(.18,.61,d+.055*Math.sin(x*8+z*9));
 const col=mix(ice,snow,ease(.80,1.04,glaze));
 return mix(col,[187,211,227],trail*.43);
}
const route=[[-.87,4.52],[-.58,3.27],[-.21,2.04],[-.32,.81],[.02,-.62],[.52,-1.63],[.96,-2.61],[1.17,-3.45]];
function decorate({rock,tree,grass,tri,quad,rand,p,dist}){
 for(const [x,z,h] of pine)tree(x,height(x,z),z,h,[64,99,112],'snow');
 for(const [x,z,r,h] of shelf){
  const g=height(x,z);rock(x,g-.055,z,r,h,[105,128,151],7,1.09);
  rock(x-.020,g+h*.64,z+.024,r*.78,h*.39,[225,236,242],7,1.00);
 }
 // Snow lips are a succession of wind-rounded shelves among the exposed shoulders.
 for(let a=0;a<55;a++){
  const x=(a%2?-1:1)*(3.15+rand()*3.95),z=-6.95+rand()*3.44;
  if(dist(x,z)<1.18)continue;
  const y=height(x,z),r=.25+rand()*.49,h=.12+rand()*.26;
  rock(x,y-.044,z,r,h,mix([113,136,157],[179,192,203],rand()*.68),6,1.20);
  rock(x+.04,y+h*.48,z+.02,r*.72,h*.53,mix([199,217,232],[237,243,245],rand()),6,1.34);
 }
 // Sparse pressure fractures read through the frozen basin, with a pale snow rim.
 function stroke(a,b,w,c,dy=.010){
  let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
  dx*=w/l;dz*=w/l;quad(p(a[0]-dz,a[1]+dx,dy),p(a[0]+dz,a[1]-dx,dy),p(b[0]+dz,b[1]-dx,dy),p(b[0]-dz,b[1]+dx,dy),c);
 }
 for(let i=0;i<35;i++){
  const x=-5.22+rand()*3.04,z=-.97+rand()*2.74;
  if(tarn(x,z)>.79)continue;
  const dx=(rand()-.52)*.48,dz=(rand()-.5)*.39,b=[x+dx,z+dz],c=[x+dx*1.6,z+dz*.57];
  if(tarn(...c)>.93)continue;
  stroke([x,z],b,.009,[177,215,228]);stroke(b,c,.006,[166,201,222]);
 }
 for(let i=0;i<110;i++){
  const x=-6.67+rand()*13.19,z=-5.62+rand()*11.58,d=dist(x,z),r=tarn(x,z),y=height(x,z);
  if(d<.52||r<1.01)continue;
  if(rand()<.36){
   const c=mix([132,144,146],[184,174,142],rand()),h=.072+rand()*.17;
   grass(x,y-.007,z,h,c,true);
  }else{
   const h=.026+rand()*.065,s=.056+rand()*.095;
   rock(x,y-.017,z,s,h,[187,208,223],5,1.19);
  }
 }
 for(let i=0;i<82;i++){
  const x=-5.9+rand()*11.75,z=-4.38+rand()*9.6,r=tarn(x,z);
  if(r<.93||dist(x,z)<.28)continue;
  const s=.029+rand()*.088,t=.49+rand()*.42;
  tri(p(x-s,z,.013),p(x+s,z+s*.39,.013),p(x,z+s,.012),mix([181,207,224],[239,246,250],t));
 }
}
export default {
 label:'雪原',title:'白凪の雪原',summary:'青い陰を落とす吹きだまりと、凍った池のわきを抜ける雪道。歩くと足跡が残ります。',arrival:'雪原の奥に到着',
 route,height,baseColor,decorate,obstacles:[...pine.map(([x,z,h])=>({x,z,r:h*.083})),...shelf.map(([x,z,r])=>({x,z,r:r*.80}))],
 ambient:.55,fog:[166,197,220],sky:[177,205,229],
};
