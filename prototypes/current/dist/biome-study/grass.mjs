const s=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const bump=(x,z,a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2));
const lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const route=[[-1.45,4.58],[-1.8,3.1],[-1.03,1.84],[.15,.86],[.72,-.29],[.34,-1.56],[.88,-2.67],[1.45,-3.70]];
function height(x,z){
 return .55+.68*bump(x,z,-4.9,1.54,3,3.7)+.72*bump(x,z,4.4,-.76,2.8,2.86)
  +1.41*bump(x,z,-4.45,-4.5,2.95,2.15)+.58*bump(x,z,2.4,-5.1,4.3,2.4)
  +.24*bump(x,z,.2,-1.3,2.8,5.1)+.047*Math.sin(x*1.02+z*.80)*Math.cos(z*1.51-x*.35);
}
function baseColor(x,z,y,d){
 const broad=.5+.33*Math.sin(x*.51+z*.41)+.12*Math.sin(x*1.71-z*1.37);
 const grass=lerp([94,135,65],[157,166,72],broad);
 const worn=1-s((d-.105+.052*Math.sin(z*8+x*9)+.033*Math.cos(z*31-x*23))/.36);
 const soil=lerp([163,146,96],[200,171,112],.55+.31*Math.sin(x*1.9+z*2.3));
 return lerp(grass,soil,worn*.83);
}
const groves=[
 [-4.68,-1.83,1.63],[-3.62,-1.82,1.23],[-4.37,-2.88,1.34],[-5.50,-2.43,1.33],[-6.09,-1.47,1.06],
 [3.41,-2.72,1.70],[4.48,-2.80,1.29],[4.44,-3.75,1.13],[5.38,-2.62,1.05],
 [-5.17,2.76,1.06],[-5.88,3.12,1.25],[5.37,2.52,1.29],[-4.65,-4.79,.92],[-5.36,-5.01,.78],[4.42,-5.50,.88],[5.58,-5.38,.76],[6.07,-5.4,.81],
];
const stones=[[-2.38,1.10,.39,.31],[-2.72,1.09,.24,.22],[2.13,-1.07,.31,.27],[2.33,-.99,.21,.16]];
const obstacles=[...groves.map(([x,z,h])=>({x,z,r:h*.10})),...stones.map(([x,z,r])=>({x,z,r:r*.89}))];
const bouquets=[[226,231,164],[254,222,102],[246,242,225],[201,157,200],[251,183,99]];
function decorate({rock,tree,grass,tri,rand,p,dist}){
 for(const [x,z,h] of groves){
  const shade=.5+.36*Math.sin(x*2-z);
  tree(x,height(x,z)-.04,z,h,lerp([68,112,53],[124,147,68],shade),'broadleaf');
 }
 for(const [x,z,r,h] of stones)rock(x,height(x,z)-.026,z,r,h,[134,139,107],7,.81);
 // Broad swathes of seed heads and flowers gradually thin at the walk line.
 const patches=[[-3.18,3.4,1.67,1.3],[-.08,3.78,1.34,1.46],[2.0,1.06,2.4,1.6],[-2.9,-.47,1.4,2],[2.2,-2.34,.96,1.22],[.83,-4.66,2.17,1.42]];
 for(let k=0;k<patches.length;k++){
  const [a,b,w,d]=patches[k];
  for(let i=0;i<88;i++){
   const angle=rand()*Math.PI*2,r=Math.sqrt(rand());
   const x=a+Math.cos(angle)*w*r,z=b+Math.sin(angle)*d*r,road=dist(x,z);
   if(road<.57||obstacles.some(v=>Math.hypot(x-v.x,z-v.z)<v.r+.18))continue;
   const y=height(x,z),h=.075+rand()*.15;
   const c=lerp([93,130,53],[180,179,78],rand()*.83);
   if(i%3!==1)grass(x,y,z,h,c,i%5===0);
   if(i%4===0||i%7===0){
    const color=bouquets[(i+k*3)%bouquets.length],n=2+(i%3);
    for(let j=0;j<n;j++){
     const X=x+(rand()-.5)*.14,Z=z+(rand()-.5)*.13,Y=height(X,Z)+.058+rand()*.086,t=.021+rand()*.014;
     tri([X-.006,Y-.055,Z],[X+.006,Y-.055,Z],[X,Y,Z+.01],c);
     for(let m=0;m<5;m++){
      const a=m*1.256637,b=a+.78;
      tri([X,Y,Z],[X+t*Math.cos(a),Y+.010,Z+t*Math.sin(a)],[X+t*Math.cos(b),Y+.012,Z+t*Math.sin(b)],color);
     }
    }
   }
  }
 }
 for(let i=0;i<162;i++){
  const x=-8+rand()*16,z=-7.8+rand()*15.4,d=dist(x,z);
  if(d<.26)continue;
  if(i%8===0&&d>.69){
   const r=.053+rand()*.10;rock(x,height(x,z)-.009,z,r,r*.49,[140,148,121],5,.82);continue;
  }
  if(d>.61||i%4!==0)grass(x,height(x,z),z,.035+rand()*.096,lerp([87,130,51],[174,171,82],rand()),i%7===0);
  else{
   const y=.009,rr=.028+rand()*.022;
   tri(p(x-rr,z,y),p(x+rr,z-.022,y),p(x,z+.034,y),[182,171,125]);
  }
 }
}
export default {label:'草原',title:'花そよぐ丘',summary:'草穂と小花が点在し、雲と雲影が流れる丘陵。丸い丘が重なるように高さを変え、中央の小径で奥へ抜けられます。',arrival:'風の通る丘へ到着',route,height,baseColor,obstacles,decorate,fog:[151,188,163],sky:[135,180,197]};
