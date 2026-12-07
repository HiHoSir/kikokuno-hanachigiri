const sat=t=>Math.max(0,Math.min(1,t));
const ease=(a,b,t)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*sat(t));
const peak=(x,z,a,b,r,s)=>Math.exp(-((x-a)**2/(r*r)+(z-b)**2/(s*s)));
// Windward side is broad. The slip face drops faster past the crescent crest.
const dunes=[
 [-3.53,1.35,2.89,.94,1.20,.55],[1.86,1.48,2.46,.83,.85,.61],
 [-.90,-2.56,3.51,1.55,.88,.78],[4.84,-1.55,2.04,1.23,1.21,.61],
 [1.88,-5.40,5.18,1.53,1.08,1.12],[-5.82,-4.35,2.92,1.80,.92,.80],
 [5.74,4.88,2.54,1.46,.79,.39],[-3.16,5.77,3.53,.96,.66,.54],
];
function height(x,z){
 let height=.54+.075*Math.sin(x*.36+z*.53)+.049*Math.cos(x*.78-z*.62);
 for(const [a,b,L,wide,steep,h] of dunes){
  const u=x-a,v=z-b+.153*u*u-.28*u,s=v<0?steep:wide;
  height+=h*Math.exp(-(u*u/(L*L)+v*v/(s*s)));
 }
 return height;
}
const ripple=(x,z)=>Math.sin(z*24+x*3.9+1.7*Math.sin(x*1.7+z*.51)+.59*Math.sin(z*3.1));
function baseColor(x,z,y,d){
 const side=height(x,z+.078)-height(x,z-.078),contour=.5+.18*Math.sin(z*3.3+x*.85)+.13*Math.sin(x*2.4+z*.53);
 const col=mix([181,125,80],[230,182,110],.65+contour*.30+side*2.42);
 const f=.041*ease(-.12,.89,ripple(x,z));
 const band=mix(col,[151,104,73],f);
 // Sand has no painted road; feet follow the trough between dunes.
 return mix(band,[213,163,104],(1-ease(.19,.50,d))*.19);
}
const route=[[-1.25,4.66],[-.73,3.41],[-.99,2.22],[-1.19,1.26],[-.75,.12],[.09,-1.12],[.64,-2.10],[1.12,-3.32]];
const arch={x:3.46,z:-2.15,r:1.34};
const monoliths=[[-4.49,-1.74,.50,.75],[-4.98,-2.08,.62,1.13],[5.07,-3.18,.46,.62],[4.91,-2.17,.40,.45],[-5.77,-4.31,.58,.77],[-5.16,-3.63,.42,.51]];
function decorate({rock,grass,tri,quad,rand,p,dist}){
 const clay=[181,112,63],ochre=[204,135,79],cap=[211,154,101],stri=[120,77,63];
 for(const [x,z,r,h] of monoliths){
  const y=height(x,z);
  rock(x,y-.04,z,r,h,mix(clay,cap,rand()*.7),7,.86);
  rock(x+.05,y+h*.52,z-.04,r*.74,h*.49,mix(ochre,cap,.65),7,.89);
 }
 // Sandstone arch: layered, continuous ring with naturally battered feet, not a block portal.
 const {x,z}=arch,Y=height(x,z)-.04,n=15;
 function pt(t,side,f){
  const theta=t*Math.PI,profile=Math.sin(theta),chip=.047*Math.sin(t*38)+.026*Math.cos(t*74);
  const a=Math.cos(theta),width=1.12+.30*f+chip*f;
  return [x+a*width+.10*profile, Y+.16+(1.48+.31*f+chip)*profile+.11*(.5-t),z+side*(.31+.075*Math.cos(t*8.7))-.14*profile];
 }
 for(let i=0;i<n;i++){
  const a=i/n,b=(i+1)/n;
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const u=j/4,v=(j+1)/4;
    const shade=.34+rand()*.33;
    quad(pt(a,side,u),pt(b,side,u),pt(b,side,v),pt(a,side,v),mix(j===1?stri:clay,side<0?ochre:cap,shade));
   }
  }
  for(const u of [0,1])quad(pt(a,-1,u),pt(b,-1,u),pt(b,1,u),pt(a,1,u),mix(u===1?ochre:stri,cap,.26+rand()*.44));
 }
 for(const s of [-1,1]){
  const x0=x+s*1.25,y=height(x0,z);
  rock(x0,y-.12,z,.50,.42,clay,7,.88);
  rock(x0+s*.17,y-.04,z+.34,.33,.29,mix(ochre,cap,.45),6);
 }
 for(let i=0;i<280;i++){
  const x=-6.8+rand()*13.6,z=-5.95+rand()*11.70,d=dist(x,z),y=height(x,z);
  const rim=Math.hypot(x-arch.x,z-arch.z);
  if(d<.65||rim<1.6||rand()<.23)continue;
  if(rand()>.64){
   const r=.031+rand()*.079;
   rock(x,y-.024,z,r,r*.43,mix([151,106,75],[216,165,108],rand()),5,.82);
  }else if(rand()<.14&&Math.cos(x*.9+z*.48)>.16){
   grass(x,y,z,.083+rand()*.17,mix([111,113,69],[184,145,76],rand()),false);
  }
 }
 // Short ripple fragments extend across windward faces, interrupted at the foot of each dune.
 for(let i=0;i<198;i++){
  const x=-6.65+rand()*13.30,z=-5.22+rand()*10.66,y=height(x,z),d=dist(x,z);
  if(d<.40||Math.sin(x*.58-z*.57)>.52||Math.abs(ripple(x,z))<.39)continue;
  const l=.07+rand()*.21,c=mix(baseColor(x,z,y,d),[237,195,128],.13+rand()*.19);
  tri(p(x-l,z+.026,.007),p(x+l,z-.023,.007),p(x+.046,z-.012,.009),c);
 }
}
export default {
 label:'砂漠',title:'風紋の砂漠',summary:'風がつくる砂丘を上り、砂紋の先に立つ赤い岩のアーチへ。',arrival:'岩のアーチの手前に到着',
 route,height,baseColor,decorate,obstacles:[arch,...monoliths.map(([x,z,r])=>({x,z,r:r*.84}))],
 fog:[203,166,137],sky:[218,184,143],
};
