// A reusable culm and leaf shape. Instances vary by stalk size, lean and hue;
// this function takes the same stem bases used by the walkable map.
const SIDES=Array.from({length:5},(_,i)=>[Math.cos(i*Math.PI*.4),Math.sin(i*Math.PI*.4)]);
const SHADES=[.84,.72,.85,1.03,1.13];
const tint=(c,t)=>c.map(v=>v*t);
export function emitBamboo({stems},{P,T,Q,ground}){
 for(const {x,z,radius,height,angle,lean,tone} of stems){
  const y=ground(x,z)-.012,ux=Math.cos(angle),uz=Math.sin(angle);
  const stalk=[73+19*tone,115+23*tone,62+17*tone],node=[139+14*tone,162+18*tone,94+14*tone];
  const place=t=>[x+ux*lean*t*t,y+height*t,z+uz*lean*t*t];
  const ring=(t,swelling=1)=>{
   const [a,b,c]=place(t),r=radius*(1-t*.42)*swelling;
   return SIDES.map(([u,v])=>P(a+u*r,b,c+v*r));
  };
  const band=(a,b,c)=>{
   for(let i=0;i<5;i++){const j=(i+1)%5;Q(a[i],a[j],b[j],b[i],tint(c,SHADES[i]));}
  };
  let last=ring(0);
  for(const at of [.19,.34,.49,.62,.74,.85,.94]){
   const neck=ring(at-.010),bead=ring(at,1.27),cap=ring(at+.009);
   band(last,neck,stalk);band(neck,bead,node);band(bead,cap,node);last=cap;
  }
  band(last,ring(1),stalk);
  // Narrow fans are attached to upper branchlets, not a round tree crown.
  for(let i=0;i<4;i++){
   const [a,b,c]=place(.70+i*.079),ph=angle+i*2.42,dx=Math.cos(ph),dz=Math.sin(ph);
   const reach=.22+.14*tone-.024*i;
   const tx=a+dx*reach,tz=c+dz*reach,ty=b+.024-i*.006;
   const twigBone=[76,110,53];
   T(P(a,b,c),P(tx,ty,tz),P(a-dz*.017,b-.005,c+dx*.017),twigBone);
   for(let j=0;j<6;j++){
    const side=j%2?1:-1,t=.29+j*.105;
    const px=a+dx*reach*t,pz=c+dz*reach*t,py=b+(ty-b)*t;
    const len=.100+tone*.078-(j%3)*.018;
    const ex=px+(dx*.62-dz*side*.86)*len,ez=pz+(dz*.62+dx*side*.86)*len,ey=py+.018-(j%3)*.012;
    const mx=(px+ex)*.5,mz=(pz+ez)*.5,my=(py+ey)*.5+.010;
    const leaf=j%3===0?[132,169,73]:j%3===1?[64,124,68]:[98,151,74];
    const u=(ex-px)*.18,v=(ez-pz)*.18;
    T(P(px,py,pz),P(mx-v,my,mz+u),P(ex,ey,ez),tint(leaf,1.10));
    T(P(px,py,pz),P(ex,ey,ez),P(mx+v,my-.004,mz-u),tint(leaf,.85));
   }
  }
 }
}
