// Local geometry library for the basalt approach and a Japanese-style keep.
const slate=[54,49,63],edge=[107,82,90],iron=[32,29,42],tile=[48,34,47],red=[112,38,43],fire=[244,86,42];
const tint=(r,k)=>r.map(x=>x*k);
export function emitCitadel(o,y,{T,Q,P,box}){
 const {x,z,type}=o;
 const quad=(a,b,c,d,color)=>Q(P(...a),P(...b),P(...c),P(...d),color);
 const block=(x,y,z,w,h,d,c)=>box(x,y,z,w*.5,h,d*.5,c);
 function slab(cx,base,cz,w,d,h,lip,col){
  const corners=(a,b,y)=>[[cx-a,y,cz-b],[cx+a,y,cz-b],[cx+a,y,cz+b],[cx-a,y,cz+b]];
  const a=corners(w*.5,d*.5,base),b=corners(w*.5-lip,d*.5-lip,base+h);
  for(let i=0;i<4;i++)quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],tint(col,.78+i*.09));
  quad(...b,tint(col,1.24));
 }
 function roof(cx,h,cz,w,d,rise){
  // Eaves rise toward the corners; layered strips show the tiled pitch.
  const slope=(u,v)=>{
   const e=Math.abs(u)**4*(.034+.023*Math.abs(v));
   return [cx+u*w*.5,h+rise*(1-Math.abs(v)**.82)+e,cz+v*d*.5];
  };
  for(const sign of [-1,1])for(let j=0;j<3;j++){
   const a=j/3,b=(j+1)/3;
   for(let i=0;i<8;i++){
    const u=-1+i/4,v=u+.25;
    quad(slope(u,sign*a),slope(v,sign*a),slope(v,sign*b),slope(u,sign*b),tint(tile,.83+(2-j)*.12+(i%2)*.105));
   }
  }
  block(cx,h+rise,cz,w*.94,.022,.16,iron);
  for(const s of [-1,1]){
   T(P(...slope(s,-1)),P(...slope(s,1)),P(...slope(s,0)),red);
   const [a,b,c]=slope(s,0);
   T(P(a-s*.08,b-.015,c+.035),P(a+s*.10,b+.060,c),P(a+s*.035,b-.016,c-.035),edge);
  }
 }
 function rows(cx,base,cz,w,d,h,tiers){
  block(cx,base,cz,w,h,d,slate);
  for(let j=0;j<tiers;j++){
   const at=base+.018+j*h/(tiers+1);
   block(cx,at,cz,w+.10,.019,d+.09,j%2?iron:edge);
   for(let i=0;i<5;i++){
    const xx=cx+w*(i-2)/5,zz=cz+d*.5+.06;
    block(xx,at+.028,zz,.102,.036,.037,iron);
    if(j>0&&i%2===0)block(xx,at+.035,zz+.026,.049,.010,.009,fire);
   }
  }
 }
 if(type==='keep'){
  slab(x,y-.14,z,4.18,2.06,.21,.27,[77,67,81]);
  rows(x,y+.067,z,3.27,1.53,.132,2);roof(x,y+.205,z,3.92,2.01,.077);
  rows(x-.14,y+.267,z-.09,2.34,1.30,.119,2);roof(x-.14,y+.395,z-.09,2.97,1.67,.075);
  rows(x-.28,y+.457,z-.19,1.49,1.02,.106,2);roof(x-.28,y+.569,z-.19,2.16,1.40,.083);
  // Warm light behind the narrow central opening, not on the whole façade.
  block(x,y+.098,z+.813,.41,.101,.082,iron);block(x,y+.102,z+.86,.17,.075,.026,fire);
  for(const s of [-1,1]){
   const tx=x+s*1.49,tz=z-.42;
   rows(tx,y+.083,tz,.71,.68,.202,2);roof(tx,y+.30,tz,1.04,1.02,.065);
  }
 }else if(type==='outerGate'||type==='brokenTorii'){
  const broken=type==='brokenTorii',w=o.w,h=broken?.27:.30;
  for(const s of [-1,1]){
   const px=x+s*w*.425;
   slab(px,y-.042,z,.41,.45,.092,.042,slate);
   block(px,y+.047,z,.193,h-(broken&&s<0?.076:0),.19,broken?red:iron);
   block(px,y+.092,z+.119,.082,.024,.032,fire);
  }
  if(broken){
   quad([x-w*.57,y+.20,z+.16],[x+w*.57,y+.28,z+.16],[x+w*.56,y+.32,z+.13],[x-w*.57,y+.244,z+.13],red);
   quad([x-w*.62,y+.236,z+.18],[x+w*.62,y+.314,z+.18],[x+w*.62,y+.347,z-.14],[x-w*.62,y+.274,z-.14],iron);
  }else{
   block(x,y+.300,z,w,.060,.32,red);roof(x,y+.36,z,w+.44,.86,.064);
  }
 }else if(type==='bell'){
  slab(x,y-.027,z,.87,.85,.08,.08,slate);
  for(const u of [-1,1])for(const v of [-1,1])block(x+u*.27,y+.05,z+v*.27,.085,.35,.082,red);
  slab(x,y+.135,z,.34,.34,.205,.073,edge);roof(x,y+.414,z,1.02,.86,.076);
 }else if(type==='ember'){
  block(x,y-.023,z,.15,.14,.14,slate);block(x,y+.106,z,.20,.027,.20,iron);
  T(P(x-.075,y+.128,z),P(x+.075,y+.128,z),P(x+.011,y+.222,z),fire);
  T(P(x,y+.128,z-.070),P(x,y+.128,z+.070),P(x-.015,y+.210,z+.017),[255,166,64]);
 }else if(type==='fang'){
  const r=o.size*.51,a=(x*1.6+z*3.7)%6.283,h=.12+o.size*.69;
  const ring=(k,y,n)=>Array.from({length:5},(_,i)=>P(x+n+Math.cos(i*1.256637+a)*r*k,y,z+Math.sin(i*1.256637+a)*r*k*.86));
  const base=ring(1,y-.031,0),top=ring(.42,y+h*.72,r*.29),tip=P(x+r*.70,y+h,z-r*.18);
  for(let i=0;i<5;i++){const j=(i+1)%5,c=tint(slate,.76+i*.125);Q(base[i],base[j],top[j],top[i],c);T(top[i],top[j],tip,tint(c,1.18));}
 }
}
