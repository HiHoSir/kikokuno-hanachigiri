const s=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const bump=(x,z,a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2));
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const route=[[-1.05,4.72],[-1.56,3.52],[-1.18,2.0],[-.36,1.04],[.18,.24],[-.22,-.83],[.03,-1.77],[1.04,-2.65],[1.49,-3.52]];
const wash=z=>3.1+.38*Math.sin(z*.68+.81)+.17*Math.sin(1.78*z);
const mesas=[
 {x:-3.22,z:-1.62,rx:1.51,rz:1.34,h:1.36,phase:.87},
 {x:-4.91,z:-2.65,rx:1.34,rz:1.34,h:1.68,phase:1.3},
 {x:4.97,z:-2.66,rx:1.20,rz:1.06,h:1.12,phase:2.4},
 {x:4.75,z:.88,rx:.69,rz:.88,h:.50,phase:.7},
 {x:-4.02,z:2.27,rx:1.16,rz:.85,h:.72,phase:3.7},
];
const stacks=[[-2.77,.08,.31,.86],[-3.00,.41,.23,.48],[2.01,-1.34,.25,.78],[2.39,-1.63,.34,.56],[-3.61,-4.4,.29,.93]];
function height(x,z){
 const g=.67+.21*bump(x,z,-2.8,-3.5,5.4,3.6)+.115*Math.sin(x*.82+z*.53)*Math.cos(z*.78)+.11*bump(x,z,1.35,-2.3,1.80,2.2);
 const a=x-wash(z);
 return g-.53*Math.exp(-((a/.71)**2))*(.68+.32*s((z+5)/3))+.10*bump(x,z,5,2.9,3.8,3.3);
}
function baseColor(x,z,y,d){
 const a=Math.abs(x-wash(z)),mid=s((a-.34)/.97);
 const oxid=.48+.20*Math.sin(x*.46+z*.81)+.11*Math.sin(x*2.11-z*1.03);
 const soil=lerp([111,108,101],[150,111,91],oxid);
 const dry=lerp([95,94,88],soil,mid),road=1-s((d-.1+.046*Math.sin(z*11+x*5))/.30);
 const seam=.55+.28*Math.sin(x*15+z*4)*Math.sin(z*15-x*5);
 return lerp(dry,lerp([143,131,110],[170,144,118],seam),road*.71);
}
const obstacles=[...mesas.map(v=>({x:v.x,z:v.z,r:Math.min(v.rx,v.rz)*.90})),...stacks.map(([x,z,r])=>({x,z,r:r*.96}))];
const layers=[[111,100,97],[131,103,91],[163,116,92],[98,93,97],[144,102,88],[107,108,107]];
function decorate({rock,grass,tri,quad,rand,p,dist}){
 // Rounded polygon silhouettes with stepped beds and visible mantle fractures.
 for(const {x,z,rx,rz,h,phase} of mesas){
  const n=19,N=7,rings=[];
  for(let j=0;j<=N;j++){
   const t=j/N,lip=j===N?0:j===N-1?.06:j===4?.035:0;
   rings.push(Array.from({length:n},(_,i)=>{
    const A=i*2*Math.PI/n,noise=.93+.095*Math.sin(i*2.4+phase)+.08*Math.cos(i*1.13+phase);
    const radial=(1-.27*t-.12*t**3+lip)*noise+(j===0?0:.025*Math.sin(i*1.8+j));
    const X=x+Math.cos(A)*rx*radial+.11*t*Math.sin(phase),Z=z+Math.sin(A)*rz*radial-.078*t;
    return [X,height(X,Z)-.045+t*h+.035*t*Math.sin(i*2.3+phase),Z];
   }));
  }
  for(let j=0;j<N;j++)for(let i=0;i<n;i++){
   const k=(i+1)%n,a=rings[j][i],b=rings[j][k],c=rings[j+1][k],d=rings[j+1][i];
   const shade=.42+.26*Math.sin(i*1.63+phase);
   const stone=lerp(layers[j%layers.length],layers[(j+1)%layers.length],shade);
   tri(a,b,c,stone);tri(a,c,d,lerp(stone,[93,91,94],i%3===1?.19:.055));
  }
  const collar=rings[N].map(([X,Y,Z],i)=>[x+(X-x)*.58,Y+.012+.025*Math.sin(i*3.09),z+(Z-z)*.60]);
  const cap=[x+.05,h+height(x,z)-.028,z-.10];
  for(let i=0;i<n;i++){
   const k=(i+1)%n,c=lerp([145,120,105],[173,138,108],.46+.13*Math.sin(i*1.71+phase));
   quad(rings[N][i],rings[N][k],collar[k],collar[i],c);
   tri(collar[i],collar[k],cap,lerp(c,[144,118,103],.29));
  }
  for(let i=0;i<10;i++){
   const a=(i*.63+phase),t=.88+rand()*.16,X=x+Math.cos(a)*rx*t,Z=z+Math.sin(a)*rz*t,r=.083+rand()*.17;
   rock(X,height(X,Z)-.026,Z,r,.09+rand()*.16,lerp([119,103,98],[159,115,93],rand()*.70),6,1.08);
  }
 }
 for(const [x,z,r,h] of stacks){
  rock(x,height(x,z)-.01,z,r,h*.66,[137,112,98],7,.81);
  rock(x+.025,height(x,z)+.49*h,z-.014,r*.70,h*.34,[111,103,98],6,1.08);
  rock(x+.014,height(x,z)+.74*h,z-.028,r*.48,h*.30,[152,127,106],6,.94);
 }
 // Thin dark mineral seams track the bends of the dry riverbed rather than appearing as cracks across the trail.
 for(let k=0;k<5;k++){
  const sign=k%2===0?1:-1,o=sign*(.23+.096*k);
  for(let i=0;i<112;i++){
   const a=-7.8+i*.134,b=a+.139,X=wash(a)+o+.046*Math.sin(a*8+k),Y=wash(b)+o+.046*Math.sin(b*8+k),t=.013+.021*rand();
   if(i%8===4)continue;
   quad(p(X-t,a,.018),p(X+t,a,.018),p(Y+t,b,.018),p(Y-t,b,.018),lerp([74,75,79],[118,100,89],rand()*.59));
  }
 }
 for(let i=0;i<244;i++){
  const x=-7.6+rand()*15.2,z=-7.1+rand()*14.3,g=dist(x,z),a=Math.abs(x-wash(z));
  if(g<.37||obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r*.91))continue;
  if(i%7===0&&a>.75){
   const stem=lerp([103,88,70],[156,133,92],rand()*.73);
   grass(x,height(x,z),z,.06+rand()*.17,stem,i%4===0);
   continue;
  }
  const r=.031+rand()*(a<1.1?.13:.18),h=(.33+rand()*.44)*r;
  const stone=lerp([102,99,100],[160,123,99],rand()*.9);
  rock(x,height(x,z)-.008,z,r,h,stone,5,.73+rand()*.48);
 }
}
export default {label:'荒野',title:'錆石の裂け野',summary:'赤錆と黒灰色の地層が露出する岩の荒野。乾いた谷筋と岩柱を避けながら抜けられます。',arrival:'岩柱の向こうへ到着',route,height,baseColor,obstacles,decorate,fog:[159,148,143],sky:[165,168,171]};
