import {WATER,DEPTH_STRETCH,worldZ,groundZ,clamp,mix,smooth,gates,lights,falls,fallPoint,halfShallows,shore,bankHalf,bankY,dryY} from './model.mjs?v=sanctum1';
import {unprojectSample} from '../corner/render.mjs?v=shrine-sanctum1';
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),tone=(a,k)=>a.map(v=>v*k);
const colors={rock:[103,108,94],stone:[127,135,117],moss:[77,117,58],pale:[173,151,105],
 wood:[107,45,35],red:[172,50,29],shadowRed:[123,38,25],gold:[196,136,52],slate:[53,63,87]};
export const islands=[
 ...lights.slice(2,6).map(l=>[l.x,l.z,.51,.38,l.y]),
 ...lights.slice(10,14).map((l,i)=>[l.x,l.z,[.86,.91,.70,.59][i],[.63,.67,.53,.51][i],l.y]),
 [-2.96,-8.69,.43,.33,.25],[3.16,-9.09,.51,.37,.33],[-5.46,1.20,.61,.50,.35],[4.83,-1.33,.52,.45,.31],[-3.53,1.65,.31,.21,.16],[3.62,1.22,.34,.22,.15],
];
export const waterMat=[11,33,79],pourMat=[59,167,206];
export function build(){
 const out=[];let seed=71248;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const T=(a,b,c,col)=>{for(const p of [a,b,c])out.push(...p,...col);};
 const Q=(a,b,c,d,col)=>{T(a,b,c,col);T(a,c,d,col);};
 const floor=(x0,x1,z0,z1,y,col)=>Q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],col);
 function box(x0,x1,y0,y1,z0,z1,c){
  floor(x0,x1,z0,z1,y1,tone(c,1.12));
  Q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],c);
  Q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],tone(c,.76));
  Q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],tone(c,.79));
  Q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],tone(c,.67));
 }
 function gem(x,y,z,s,h,c,n=7,wide=1){
  const R=[[],[],[]],a=rng()*6.283;
  for(let i=0;i<n;i++){
   const t=a+i*6.283/n,r=s*(.79+rng()*.28),dx=Math.cos(t)*r,dz=Math.sin(t)*r*wide;
   R[0].push([x+dx*.83,y,z+dz*.82]);R[1].push([x+dx,y+h*(.35+rng()*.22),z+dz]);R[2].push([x+dx*.66+.10*s,y+h*(.88+rng()*.11),z+dz*.71]);
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n,k=tone(c,.85+rng()*.28);
   Q(R[0][i],R[0][j],R[1][j],R[1][i],tone(k,.70));
   Q(R[1][i],R[1][j],R[2][j],R[2][i],k);
   T(R[2][i],R[2][j],[x+.075*s,y+h,z],tone(k,1.12));
  }
 }
 function tube(a,b,r,s,col,n=10){
  const vertex=(p,t,k)=>[p[0]+Math.cos(t)*k,p[1],p[2]+Math.sin(t)*k];
  for(let i=0;i<n;i++){
   const t=i*6.2831853/n,u=(i+1)*6.2831853/n;
   Q(vertex(a,t,r),vertex(a,u,r),vertex(b,u,s),vertex(b,t,s),tone(col,.83+.25*Math.max(0,Math.sin((t+u)*.5))+.18*Math.max(0,-Math.cos(t))));
   T(vertex(b,t,s),vertex(b,u,s),b,tone(col,1.13));
  }
 }
 function leaf(x,y,z,s,angle,col){
  const a=Math.cos(angle),b=Math.sin(angle),p=(u,v,h)=>[x+(u*a-v*b)*s,y+h,z+(u*b+v*a)*s];
  Q(p(-.20,0,0),p(.28,.24,.10*s),p(1,0,.19*s),p(.38,-.26,.06*s),col);
 }
 function bush(x,y,z,s,palette,k=7){
  for(let i=0;i<k;i++){const a=i*2.399,j=(i===0?0:.43+rng()*.48)*s;
   gem(x+Math.cos(a)*j,y+s*rng()*.18,z+Math.sin(a)*j,s*(.29+rng()*.23),s*(.23+rng()*.31),blend(palette[0],palette[1],rng()),6);
  }
 }
 function plant(x,y,z,s,n=5){
  for(let i=0;i<n;i++)leaf(x,y,z,s*(.64+rng()*.48),rng()*6.283,blend([39,92,55],[124,159,62],rng()));
 }
 function bloom(x,y,z,s,pink=true){
  const petal=pink?[[178,58,113],[250,153,182]]:[[187,177,147],[248,220,161]];
  for(let i=0;i<7;i++){
   const t=i*6.283/7+z,dx=Math.cos(t)*s,dz=Math.sin(t)*s;
   T([x,y+.019,z],[x+dx*.78-dz*.32,y+s*.66,z+dz*.78+dx*.32],[x+dx,y+s*.41,z+dz],petal[i%2]);
  }
  gem(x,y+.049,z,s*.35,s*.30,[221,163,77],5);
 }
 function tree(x,y,z,s,pink=false){
  const trunk=[83,65,49],a=[x,y,z],b=[x+.14*s,y+.41*s,z-.10*s],c=[x-.06*s,y+.84*s,z-.06*s];
  tube(a,b,s*.08,s*.052,trunk,7);tube(b,c,s*.052,s*.024,trunk,7);
  for(let i=0;i<9;i++){
   const t=i*2.4,d=(.19+rng()*.28)*s,e=[x+Math.cos(t)*d,y+s*(.53+rng()*.31),z+Math.sin(t)*d];
   tube(i%2?b:c,e,s*.028,s*.013,trunk,6);
   const p=pink?[[133,56,89],[245,162,187]]:rng()<.37?[[41,83,50],[108,145,61]]:[[27,73,59],[75,134,77]];
   bush(...e,s*(.20+rng()*.14),p,7);
  }
 }
 function rigid(z,draw){
  const first=out.length;draw();
  for(let i=first+2;i<out.length;i+=6)out[i]=z+(out[i]-z)/DEPTH_STRETCH;
 }
 const {pale,rock,stone,moss,gold,slate,red,wood,shadowRed}=colors;
 floor(-19,19,-23,13,WATER,waterMat);
 // Shore occupies the same plane sampled by the movement model.
 for(let x=-9.4;x<9.6;x+=.20)for(let z=4.23;z<9.7;z+=.22){
  const a=shore(x),b=shore(x+.20);if(z+.22<Math.min(a,b))continue;
  const za=Math.max(z,a),zb=Math.max(z,b),zc=z+.22;if(Math.max(za,zb)>zc+.18)continue;
  const dirt=smooth((Math.abs(x+.10)-.78)/1.04),c=blend(pale,moss,dirt),rgb=tone(c,.83+rng()*.20);
  const pt=(x,z)=>[x,dryY(x,z),z];
  Q(pt(x,za),pt(x+.20,zb),pt(x+.20,Math.max(zc,zb)),pt(x,Math.max(zc,za)),rgb);
  if(z>.3+Math.max(a,b)&&Math.abs(x)<1.39&&rng()<.72)gem(x+.11,dryY(x+.11,z+.10)-.01,z+.10,.106+rng()*.041,.026+rng()*.027,tone(pale,.85+rng()*.20),5,.78);
 }
 // Layered rock around the basin and a separate upper rim, with openings cut at each fall.
 for(const side of [-1,1])for(let z=-14.5;z<6.05;z+=.27){
  const x=side*bankHalf(z),p=side*.08*Math.sin(z*6.1),q=z+(rng()-.5)*.16;
  const fall=falls.find(f=>Math.abs(q-f.z)<.65&&Math.abs(x-f.x)<1.1);
  for(let tier=0;tier<4;tier++){
   const h=.34+tier*.37+rng()*.27;
   gem(x+p+side*(.17+tier*.23),tier*.23-.15,q,.26+rng()*.32,h,tone(blend(rock,moss,rng()*.51),.84+rng()*.28),6,.83);
   if(rng()>.46&&!fall)plant(x+side*(.10+tier*.23),tier*.24+h-.13,q,.18+rng()*.27);
  }
  if(!fall&&rng()<.42)bush(x+side*.97,1.36,q,.32+rng()*.41,[[27,82,54],[91,133,56]]);
 }
 const backZ=x=>-11.8-2.21*Math.exp(-x*x*.225)+.30*Math.sin(x*1.42);
 for(let x=-8.6;x<8.64;x+=.30)for(let j=0;j<9;j++){
  const gap=falls.some(f=>Math.abs(f.x-x)<f.w*.59&&f.z<-11.8);
  if(gap&&j>0)continue;
  const z=backZ(x)-j*.20, h=j*.48*(1+.16*Math.sin(x*.9));
  gem(x,h-.19,z,.37+rng()*.31,.62+rng()*.55,blend(rock,moss,rng()*.46),6,.86);
  if(j>1&&rng()<.5)bush(x,h+.38,z-.14,.22+rng()*.32,[[39,76,73],[94,127,98]],5);
 }
 // Two ridgelines behind the basin climb into pearl mist. Keep the near
 // water clear of backdrops so layers separate as the player walks north.
 for(const side of [-1,1])for(let j=0;j<27;j++){
  const x=side*(2.9+j*.30),z=-15.25-.18*j+rng()*.62;
  const rise=4.6+1.87*Math.sin(j*.19+.43)+1.24*rng();
  gem(x,.55,z,.64+rng()*.51,rise,[74,101,92],7,.68);
  if(j%3===0)tree(x,rise*.76,z-.37,1.28+rng()*.75,false);
 }
 // Waterfall paths are independent of the water shader. Each top is seated in a cut between rocks.
 for(const f of falls){
  for(const s of [-1,1])for(let j=0;j<4;j++)gem(f.x+s*(f.w*.65+.14+.11*rng()),-.21+j*f.y/4,f.z-.27-j*.04,.30+rng()*.14,f.y*.37,blend(rock,moss,rng()*.54),6);
  box(f.x-f.w*.60,f.x+f.w*.60,-.20,f.y*.89,f.z-.49,f.z-.20,tone(rock,.76));
  for(let j=0;j<13;j++)for(let i=0;i<8;i++){
   const a=j/13,b=(j+1)/13,u=i/4-1,v=(i+1)/4-1;
   Q(fallPoint(f,u,a),fallPoint(f,v,a),fallPoint(f,v,b),fallPoint(f,u,b),tone(pourMat,.82+rng()*.21));
  }
 }
 for(const [x,z,a,b,h] of islands){
  gem(x,-.12,z,a,h+.12,blend(rock,moss,.20),8,b/a);
  for(let i=0;i<11;i++){
   const t=i*6.283/11,xx=x+Math.cos(t)*a*.78,zz=z+Math.sin(t)*b*.77;
   gem(xx,-.12,zz,.115+rng()*.10,h*.81+.13,blend(stone,rock,rng()),6);
   if(i%3!==1)plant(xx,h-.032,zz,.12+rng()*.13);
   if(i%4===2)bloom(xx,h+.015,zz,.056+rng()*.033,i%2===0);
  }
 }
 for(const s of [-1,1]){
  const x=s*gates[1].post,z=gates[1].z;
  box(x-.80,x+.80,-.18,.21,z-.63,z+.88,rock);
  box(x-.78,x+.78,.19,.34,z-.64,z+.86,moss);
  for(let i=0;i<7;i++){
   const u=x-.77+i*.225,c=tone(stone,.82+rng()*.34);
   box(u,u+.212,-.12,.083,z+.80,z+.91,c);box(u+.081,u+.297,.087,.25,z+.78,z+.91,c);
   gem(x+(rng()-.5)*1.25,.31,z-.56+rng()*.18,.12,.17,moss,6);
   plant(x+(rng()>.5?.54:-.54),.34,z-.58+rng()*1.40,.22);
  }
  for(let j=0;j<3;j++)box(x-.23,x+.23,-.06+j*.073,.023+j*.092,z+.89-j*.09,z+1.09-j*.09,tone(stone,.88+j*.11));
 }
 // Model one torii on a single rectilinear frame: longitudinal arch, cross-section and tiles share the same surface.
 function torii(g){
  const {z,base:y,post:r,span:w,height:h,inner}=g;
  const roofW=inner?.64:.53,top=y+h;
  for(const side of [-1,1]){
   const x=side*r,bot=[x,y,z],cap=[x-side*.071,top-.41,z];
   tube([x,y-.007,z],[x,y+.13,z],g.r*1.55,g.r*1.51,[67,74,76],12);
   tube(bot,cap,g.r,g.r*.85,red,14);
   tube([x,y+.075,z],[x,y+.21,z],g.r*1.16,g.r*1.08,shadowRed,12);
   for(const k of [y+.23,top-.87,top-.62,top-.42])
    tube([x-side*.043,k,z],[x-side*.05,k+.055,z],g.r*1.10,g.r*1.10,k===top-.62?shadowRed:gold,12);
   if(inner){
    const a=z+g.r+.011;
    box(x-.049,x+.049,y+.44,top-1.03,a-.023,a,shadowRed);
    for(let j=0;j<6;j++){
     const c=y+.53+j*.17,s=.050;
     Q([x-s,c,a+.013],[x,c+.063,a+.015],[x+s,c,a+.013],[x,c-.055,a+.015],tone(gold,.91+j*.03));
    }
   }
  }
  box(-r-.57,r+.57,top-1.02,top-.72,z-.20,z+.23,red);
  box(-r-.60,r+.60,top-1.034,top-.976,z-.23,z+.252,shadowRed);
  for(const x of [-r-.60,r+.60])box(x-.053,x+.053,top-1.04,top-.69,z-.231,z+.264,gold);
  const curve=x=>.285*(Math.abs(x)/w)**4+(inner?.44*Math.exp(-((x/.63)**2)):.035*Math.exp(-((x/.69)**2)));
  const pt=(x,t,dy=0)=>[x,top+curve(x)-.29*Math.abs(t)+.04*(Math.abs(t)**7)+dy,z+t*roofW];
  const rows=7,cols=Math.ceil(w*2/.183);
  for(let i=0;i<cols;i++){
   const a=-w+2*w*i/cols,b=-w+2*w*(i+1)/cols;
   for(const side of [-1,1]){
    Q(pt(a,side,-.04),pt(b,side,-.04),pt(b,side*.88,-.24),pt(a,side*.88,-.24),red);
    Q(pt(a,side*.882,-.22),pt(b,side*.882,-.22),pt(b,side*.824,-.30),pt(a,side*.824,-.30),gold);
    for(let j=0;j<rows;j++){
     const c=j/rows*side,d=(j+.95)/rows*side,v=mix(a,b,.52),col=tone(slate,.91+rng()*.20);
     Q(pt(a,c,-.008),pt(v,c,.013),pt(v,d,.027),pt(a,d,-.001),tone(col,1.10));
     Q(pt(v,c,.013),pt(b,c,-.008),pt(b,d,-.001),pt(v,d,.027),tone(col,.87));
    }
   }
   Q(pt(a,-.065,.065),pt(b,-.065,.065),pt(b,.065,.065),pt(a,.065,.065),tone(gold,.84+rng()*.27));
  }
  for(const x of [-w,w])for(let j=0;j<11;j++){
   const t=-1+j/5;const a=pt(x,t,.014);
   gem(a[0],a[1]-.009,a[2],.068,.094,gold,6,.85);
  }
  // Brass crest and shimenawa with hanging tassels, all with real depth.
  const crestY=top+(inner?-.036:-.60),zz=z+(inner?.72:.57);
  for(let i=0;i<18;i++){
   const a=i*6.283/18,b=(i+1)*6.283/18,rr=inner?.35:.235;
   const p=(t,r,z)=>[Math.cos(t)*rr*r,crestY+Math.sin(t)*rr*r,z];
   Q(p(a,.76,zz+.015),p(b,.76,zz+.015),p(b,1,zz-.03),p(a,1,zz-.03),tone(gold,.82+i%3*.17));
   T(p(a,.76,zz+.015),p(b,.76,zz+.015),[0,crestY,zz+.055],inner?[255,196,91]:[213,148,48]);
   if(inner&&i%2===0)gem(Math.cos(a)*rr*1.20,crestY+Math.sin(a)*rr*1.20,zz-.035,.048,.080,gold,5);
  }
  const ropeY=x=>top-1.12+.21*(x/r)**2;
  for(let i=0;i<38;i++){
   const a=-r+i*2*r/38,b=a+2*r/38;
   const p=(x,dy)=>[x,ropeY(x)+dy,z+.31];
   Q(p(a,-.028),p(b,-.028),p(b,.027),p(a,.027),tone(gold,.79+i%3*.15));
  }
  for(const x of [-r*.56,r*.56]){
   const a=ropeY(x),z2=z+.32;
   tube([x,a-.36,z2],[x,a-.048,z2],.060,.025,[177,130,63],8);
   tube([x,a-.12,z2],[x,a-.083,z2],.046,.042,gold,8);
  }
 }
 gates.forEach(g=>rigid(g.z,()=>torii(g)));
 // Stone lantern roofs catch light independently from their warm paper panels.
 function lantern({x,z,y,k}){
  function B(u,v,a,b,c,d,col){box(x+u*k,x+v*k,y+a*k,y+b*k,z+c*k,z+d*k,col);}
  B(-.34,.34,-.085,.071,-.32,.31,rock);B(-.28,.28,.071,.155,-.24,.25,stone);B(-.14,.14,.155,.43,-.14,.14,stone);
  B(-.25,.25,.42,.51,-.25,.25,rock);B(-.19,.19,.51,.83,-.18,.18,[253,151,65]);
  B(-.122,.122,.57,.777,.180,.196,[255,218,137]);
  for(const u of [-.177,.177])for(const v of [-.17,.177])B(u-.023,u+.023,.508,.84,v-.025,v+.025,[98,66,49]);
  const at=(u,v,h)=>[x+u*k,y+h*k,z+v*k],t=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<4;i++){
   const [a,b]=t[i],[c,d]=t[(i+1)%4],m=(a+c)/2,n=(b+d)/2;
   const p=at(a*.36,b*.36,.875),q=at(m*.35,n*.35,.813),r=at(c*.36,d*.36,.875),v=at(c*.116,d*.116,1.106),u=at(a*.116,b*.116,1.106);
   const co=tone(slate,.82+i*.09);
   Q(p,q,at(m*.20,n*.20,.94),u,co);Q(q,r,v,at(m*.20,n*.20,.94),tone(co,.94));T(u,v,at(0,0,1.16),tone(co,1.16));
   Q(p,q,at(m*.35,n*.35,.779),at(a*.36,b*.36,.85),gold);
  }
  gem(x,y+1.102*k,z,.108*k,.14*k,stone,7);
 }
 lights.forEach(l=>rigid(l.z,()=>lantern(l)));
 // Pad, flower, shoreline and overhanging foliage palette.
 for(let i=0;i<124;i++){
  const z=-9.1+rng()*13.9,s=rng()>.5?1:-1,x=s*(2.65+rng()*3.25),r=.082+rng()*.24;
  if(rng()<.44||islands.some(a=>Math.hypot(a[0]-x,a[1]-z)<a[2]+.22))continue;
  const th=rng()*6.283,col=blend([47,105,52],[125,163,64],rng()*.86),a=[x,.019,z];
  for(let j=0;j<8;j++){
   const u=th+j*.64,v=u+.65,p=t=>[x+Math.cos(t)*r,.022,z+Math.sin(t)*r];
   T(a,p(u),p(v),tone(col,.87+rng()*.32));
  }
  if(i%12===0)bloom(x,.034,z,r*.31,true);
 }
 for(let i=0;i<139;i++){
  const z=-14+rng()*21.4,side=rng()<.5?-1:1,x=side*(bankHalf(z)+.14+rng()*2.41),y=bankY(x,z);
  if(falls.some(f=>Math.hypot(f.x-x,f.z-z)<1.14))continue;
  if(i%4===0)tree(x,y-.30,z,1.02+rng()*1.31,i%9===0);
  else bush(x,y-.10,z,.26+rng()*.55,[[23,72,56],[81,134,66]],6);
 }
 for(let j=0;j<18;j++){
  const x=-8.05+j*.95,z=backZ(x)-.42-rng()*1.13;
  if(falls.some(f=>Math.abs(f.x-x)<f.w&&f.z<-8.5))continue;
  tree(x,bankY(x,z),z,1.18+rng()*1.34,j===14);
 }
 for(const s of [-1,1]){
  for(let j=0;j<7;j++){
   const z=5.45+j*.53,x=s*(3.67+(j%3)*1.04+.23*rng());
   tree(x,dryY(x,z)-.05,z,1.74+rng()*.88,j===2&&s===1||j===4&&s===-1);
  }
  for(let j=0;j<68;j++){
   const x=s*(1.64+rng()*5.45),z=shore(x)+rng()*3.74;
   if(Math.abs(x)<3.18&&z<6.78&&j%3!==0){plant(x,dryY(x,z),z,.19+rng()*.17);continue;}
   if(j<22)gem(x,dryY(x,z)-.051,z,.12+rng()*.28,.16+rng()*.57,blend(rock,moss,rng()*.72),7);
   if(j%2===0)bush(x,dryY(x,z),z,.19+rng()*.37,[[39,93,55],[112,147,58]],5);
   else if(j%3===0)bloom(x,dryY(x,z)+.1,z,.07+rng()*.06,j%2===1);
   else plant(x,dryY(x,z),z,.19+rng()*.28);
  }
 }
 // Primeval cedar trunks frame the darker approach, but their clear
 // footprints stay outside the playable axis. Pale bark picks up gate light.
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const x=side*(2.27+j*.92),z=6.27+j*.66+(side>0?.18:0),y=dryY(x,z)-.10,h=4.9+j*.82;
  rigid(z,()=>{
   tube([x,y,z],[x+side*.13,y+h,z-.2],.27+j*.07,.095,[77,67,51],11);
   for(let k=0;k<5;k++){
    const a=k*1.257;gem(x+Math.cos(a)*.27,y-.05,z+Math.sin(a)*.31,.25,.36,[75,80,54],7,.71);
   }
   for(let k=0;k<5;k++){
    const a=k*2.12,b=[x+Math.cos(a)*(.38+k*.1),y+h-.33-k*.50,z+Math.sin(a)*.74];
    tube([x,y+h*.59+k*.12,z],b,.061,.024,[74,66,49],6);
    bush(...b,.67+k*.16,[[34,74,64],[75,108,66]],8);
   }
  });
 }
 // Beneath the widened mirror court, save the central axis for passing.
 // Stone edges and separate water reflections keep the surface believable.
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const z=-2.06+i*.32,x=side*(1.85+.09*Math.cos(z*3));
  rigid(z,()=>gem(x,-.145,z,.135+rng()*.08,.20+rng()*.05,[128,138,111],7,.76));
 }
 // The terrain continues behind both rims; do not show isolated strips of water outside the wooded basin.
 for(const side of [-1,1])for(let z=-16;z<6;z+=.45){
  const a=side*(bankHalf(z)+.71),b=side*(bankHalf(z+.45)+.71),k=.94+.085*Math.sin(z*.75);
  Q([a,k,z],[side*18,k+.5,z],[side*18,k+.5,z+.45],[b,k,z+.45],tone([36,72,59],1+.16*rng()));
  if(z<-5.4&&rng()<.69){
   const x=side*(bankHalf(z)+1.55+.45*rng());
   tree(x,k+.24,z,1.52+rng()*.81,false);
   bush(x+side*.92,k+.24,z+.15,.63+rng()*.73,[[30,67,56],[72,106,66]],6);
  }
 }
 for(let i=2;i<out.length;i+=6)out[i]=worldZ(out[i]);
 return new Float32Array(out);
}
const fract=x=>x-Math.floor(x);
const hash=(x,z)=>fract(Math.sin(x*137.13+z*291.71)*43758.54952);
function stones(x,z){
 const i=Math.floor(x),j=Math.floor(z);let d1=99,d2=99,gr=0;
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const dx=a+.16+.68*hash(a,b)-x,dz=b+.14+.72*hash(a+8.7,b-.47)-z,d=dx*dx+dz*dz;
  if(d<d1){d2=d1;d1=d;gr=hash(a-10,b+3);}else if(d<d2)d2=d;
 }
 return [gr,smooth((d2-d1)*5.7),d1];
}
export function grade(src,depth,w,h,camera,faces,sun){
 const {s,ox,oy}=camera;
 const out=new Uint8Array(src.length);
 const lamps=lights.map(v=>({...v,radius:v.k*(.80+v.y*.28)}));
 for(let iy=0;iy<h;iy++)for(let ix=0;ix<w;ix++){
  const i=iy*w+ix,k=i*4,q=i*3,dp=depth[i];
  if(!Number.isFinite(dp)){const a=1-iy/h;out.set([41+a*33,69+a*36,79+a*41,255],k);continue;}
  const [x,y,Z]=unprojectSample(camera,ix+.5,iy+.5,dp,s,ox,oy),z=groundZ(Z);
  const R=src[k],G=src[k+1],B=src[k+2],inc=faces[q];
  const noise=Math.sin(x*71+y*52-z*42)*1.85+Math.sin(x*29+y*37+z*21)*1.44;
  let c;
  if(Math.abs(y)<.012&&R<17&&G<40&&B>61){
   const nx=x+.060*Math.sin(z*6+x*4),nz=z+.046*Math.sin(x*6-z*7);
   const margin=Math.abs(nx)/halfShallows(z),pale=(1-smooth((margin-.55)/1.30));
   const f=pale*(.94+.067*Math.sin(z*.57));
   const edge=(1-smooth((bankHalf(z)-Math.abs(nx))/.99))*.22;
   const c0=blend([13,46,68],[38,89,111],.42+.29*Math.sin(z*.69+x*.62)+edge);
   const terrain=stones(nx*3.23,nz*3.07),vari=terrain[0],between=terrain[1];
   const mudtone=blend([57,131,130],[161,199,144],.20+vari*.65);
   const bed=blend([54,115,114],mudtone,.25+between*.57);
   c=blend(c0,bed,clamp(f+edge*.49));
   const knots=stones(nx*2.28+.17*Math.sin(nz*6),nz*3.27+.16*Math.cos(nx*6));
   const veined=(1-smooth(knots[1]*2.7))*.41+smootherWave(nx,nz)*(.24+.19*pale);
   c=blend(c,[174,237,217],veined*(.26+.47*pale)*(1-.60*smooth((-z-4.6)/6.5)));
   const jewel=Math.exp(-((nx+.08*Math.sin(nz*8))**2)*1.46)*Math.exp(-((nz+2.12)**2)*.36);
   c=blend(c,[163,238,200],jewel*.43);
   const ripple=smooth((Math.sin(nz*34+x*4+Math.sin(x*12-nz*7)*1.9)-.71)/.28)*smooth((Math.sin(nx*23-nz*8)-.23)/.77);
   c=blend(c,[99,185,205],ripple*(.10+.13*(1-pale)));
   const shimmer=Math.sin((nz*22+1.6*Math.cos(nx*9)))*Math.sin(nx*14-nz*5);
   let amber=0;
   for(const l of lamps){
    const dz=z-l.z,dx=nx-l.x+.089*Math.sin(z*33+l.x*6);
    if(dz<-.20||dz>2.31*l.k||Math.abs(dx)>.72*l.k)continue;
    amber+=Math.exp(-(dx**2)/(.064*l.k*l.k))*Math.exp(-Math.max(0,dz)*1.35/l.k)*(shimmer*.31+.51)*smooth((dz+.20)/.33);
   }
   c=blend(c,[248,164,73],Math.min(.62,amber));
   const court=smooth((1.34-Math.abs(z+.95))/.44)*smooth((1.77-Math.abs(x))/.28);
   if(court>.001){
    const row=Math.floor((Z+2.06)/.44);
    const u=fract((x+.25*(row%2))/.59),v=fract((Z+2.06)/.44);
    const joint=Math.min(u,1-u,v,1-v),porous=.7+.3*between;
    c=blend(c,blend([94,128,112],[163,186,162],.26+vari*.49),court*(.56+.22*porous)*smooth(joint*18));
   }
  }else if(B>G+14&&G>R+47&&R>38&&R<68&&falls.some(f=>Math.abs(f.x-x)<f.w*.73&&Math.abs(z-f.z)<.61)){
   const band=.59*Math.sin(x*63+Math.sin(y*5)*1.2)+.41*Math.sin(x*29+y*.87),spray=Math.sin((y+z)*83+x*37)**3;
   c=blend([46,131,171],[220,250,230],.41+.26*band+.12*spray+.20*Math.exp(-y*7));
  }else if(R>=247&&G>142&&G<229&&B<159){c=[255,Math.min(240,G+18),Math.min(172,B+9)];}
  else{
   const solar=inc>.06?sun(x,y,Z,inc,faces[q+1],faces[q+2]):.15;
   const k=.50+.57*smooth((inc-.04)/.89)*solar,air=smooth((-z-6.35)/7)*.15;
   c=blend([R*(k+.083)+9,G*k+12,B*(k+.075)+18],[78,118,113],air);
   let light=0;
   for(const l of lamps){
    const v=Math.abs(x-l.x)+Math.abs(z-l.z);
    if(v<l.radius+.18){
     const dist=(x-l.x)**2+(z-l.z)**2+((y-l.y-.65*l.k)*.75)**2;
     light+=Math.max(0,1-dist/l.radius**2)*(.25+.15*Math.max(inc,.1));
    }
   }
   c=blend(c,[255,174,78],Math.min(.36,light));
  }
  const mist=smooth((-z-2.48)/9.3);
  const rearLight=Math.exp(-x*x*.28)*smooth((-z-7.20)/4.8);
  if(Math.abs(y)<.018&&R<17&&G<40&&B>61)c=blend(c,[90,177,179],rearLight*.34);
  const low=Math.exp(-Math.max(y,0)*1.26)*Math.exp(-((z+2.22)**2)/4.8);
  c=blend(c,[181,203,191],(.08+.17*Math.exp(-x*x*.11))*mist+low*.092);
  const shaft=Math.exp(-((x-.50+.04*z)**2)/4.8)*smooth((-z+.65)/7.4)*smooth((9.2-y)/5.5);
  c=blend(c,[231,231,195],shaft*.14);
  const vig=1-.23*smooth(((ix/w-.5)**2+(iy/h-.46)**2)*2.7);
  for(let j=0;j<3;j++)out[k+j]=255*clamp((c[j]+noise)*vig/255);
  out[k+3]=255;
 }
 return out;
}
function smootherWave(x,z){
 const v=Math.sin(z*31+x*8+2.73*Math.sin(x*5-z*3))*Math.sin(x*12-z*8+Math.cos(x*7+z));
 return smooth((v-.35)*1.67);
}
