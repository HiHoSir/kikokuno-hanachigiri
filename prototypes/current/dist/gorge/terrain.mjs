import {rows,river,Y,WATER,FALL_Z,HEAD,stair,stairX,fallingPoint,bridge,bridgePosts,trees,pathWidth,outerHeight} from './model.mjs';
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const mul=(a,t)=>a.map(x=>x*t);
const smooth=t=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
const dirt=[106,103,74],grass=[119,133,63],deep=[51,52,43],moss=[86,98,52],stone=[97,85,66];
export const waterBody=[25,79,119],waterFall=[49,117,149];
export function buildGorge(){
 const mesh=[];
 const hash=(n)=>{const a=Math.sin(n*37.711+.85)*43971.153;return a-Math.floor(a);};
 let n=876, artN=61209;const rand=()=>hash(n++), art=()=>hash(artN++);
 const tri=(a,b,c,k)=>{for(const p of [a,b,c])mesh.push(...p,...k);};
 const q=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k);};
 const plane=(x0,x1,z0,z1,y,c)=>q([x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],c);
 function box(x0,x1,y0,y1,z0,z1,c){
  plane(x0,x1,z0,z1,y1,mul(c,1.13));
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],mul(c,.93));
  q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],mul(c,.84));
  q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],mul(c,.85));
  q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],mul(c,.70));
 }
 const zs=[-20,-14,-11.65,-10,-9,-8,-7.76,-7.2,-6.6,-5.75,FALL_Z,...rows.slice(3).map(s=>s[0]),16,20];
 const X=(side,z,pad=0)=>{const j=river(z);return (side<0?j.l:j.r)+side*pad;};
 function strip(side,za,zb,pa,pb,y,c){
  const at=(z,o)=>[X(side,z,typeof o==='function'?o(z):o),typeof y==='function'?y(z):y,z];
  q(at(za,pa),at(zb,pa),at(zb,pb),at(za,pb),c);
 }
 function rock(x,y,z,s,c,scale=1){
  const a=[x-s*.58,y,z-s*.33],b=[x+s*.51,y,z-s*.30],d=[x+s*.63,y,z+s*.34],e=[x-s*.60,y,z+s*.39];
  const A=[x-s*.42,y+s*.29*scale,z-s*.38],B=[x+s*.38,y+s*.35*scale,z-s*.33];
  const D=[x+s*.42,y+s*.21*scale,z+s*.31],E=[x-s*.39,y+s*.23*scale,z+s*.38];
  q(A,B,D,E,mul(c,1.1));q(a,b,B,A,mul(c,.87));q(b,d,D,B,mul(c,.65));q(d,e,E,D,mul(c,.81));q(e,a,A,E,c);
 }
 for(const side of [-1,1]){
  for(let i=1;i<zs.length;i++){
   const a=zs[i-1],b=zs[i],raised=b<=FALL_Z?.25:0;
   // Riverward strata widen progressively as the cliff descends.
   for(let j=0;j<3;j++){
    const y=Y+raised-j*.645, lip=-j*.25, lower=lip-.25;
    const p=(z,bias,h)=>[X(side,z,bias),h,z];
    if(j)strip(side,a,b,lip,lip+.25,y,mix(stone,grass,.62-j*.12));
    q(p(a,lip,y),p(b,lip,y),p(b,lower+.08,y-.14),p(a,lower+.08,y-.14),mix(moss,stone,.25));
    // broken rock fragments lie in rows rather than in a flat wall grid.
    for(let s=0;s<Math.ceil((b-a)/.31);s++){
     const count=Math.ceil((b-a)/.31),z=a+(b-a)*s/count,zz=a+(b-a)*(s+1)/count, d=.105*rand();
     const c=mul(mix(deep,stone,.32+rand()*.48),.87+d);
     q(p(z,lower+.08,y-.14),p(zz,lower+.08,y-.14),p(zz,lower+.035,y-.638),p(z,lower,y-.64),c);
     const peak=y-.20-.22*rand();
     q(p(z+.02,lower+.072,peak+.07),p(zz-.02,lower+.064,peak+.08),p(zz-.04,lower+.053,peak-.06),p(z+.046,lower+.054,peak-.09),mul(c,1.28));
     if(j<2&&rand()<.76)rock(X(side,z,lip-.028),y-.076,z,.17+rand()*.18,mul(moss,.88+rand()*.32),.46);
    }
   }
   const divide=z=>pathWidth(z,side);
   strip(side,a,b,0,divide,Y+raised,mul(grass,.95+.09*rand()));
   strip(side,a,b,divide,z=>divide(z)+.23,z=>outerHeight(z,side)+raised,mul(grass,.93+.09*rand()));
   const p=(z,bias,y)=>[X(side,z,typeof bias==='function'?bias(z):bias),typeof y==='function'?y(z):y,z];
   q(p(a,divide,Y+raised),p(b,divide,Y+raised),p(b,z=>divide(z)+.065,z=>outerHeight(z,side)+raised),p(a,z=>divide(z)+.065,z=>outerHeight(z,side)+raised),mul(stone,.71+.19*rand()));
   strip(side,a,b,z=>divide(z)+.23,15,z=>outerHeight(z,side)+raised,mul(grass,.77+.15*rand()));
   // Uneven tufts at the actual edge, and a compact stony trail through it.
   const count=Math.floor((b-a)*15);
   for(let j=0;j<count;j++){
    const z=a+(b-a)*rand(), edge=.05+.70*rand(), x=X(side,z,edge), yy=Y+raised+.009;
    rock(x,yy,z,.075+.17*rand(),mul(grass,.81+rand()*.31),.55);
    const o=side<0?1.23:1.49;
    for(let k=0;k<3;k++){
     const zz=a+(b-a)*rand(),xx=X(side,zz,o+(rand()-.5)*1.44),s=.054+rand()*.103;
     const cc=mul(mix(dirt,stone,rand()),.77+rand()*.47);
     q([xx-s,yy,zz-s*.4],[xx+s*.59,yy,zz-s*.55],[xx+s,yy,zz+s*.24],[xx-s*.64,yy,zz+s*.55],cc);
    }
   }
  }
 }
 // Full opaque blue channel. Bank rock strata overhang it with real depth.
 for(let i=1;i<zs.length;i++){
  const a=zs[i-1],b=zs[i],y=b<=FALL_Z?HEAD:WATER;
  const l=river(a),r=river(b);
  q([l.l-.03,y,a],[l.r+.03,y,a],[r.r+.03,y,b],[r.l-.03,y,b],waterBody);
  if(b>FALL_Z){
   for(let j=0;j<Math.ceil((b-a)*28);j++){
    const z=a+(b-a)*rand(),ve=river(z),f=rand();
    const x=ve.l+.18+(ve.w*2-.36)*f,s=.027+.17*rand();
    const c=mix(waterBody,[43,105,140],rand()*.62);
    q([x-s,y+.006,z],[x,y+.006,z-.07],[x+s,y+.006,z+.048],[x-.032,y+.006,z+.092],c);
   }
  }
 }
 // Three ledges of warm exposed bedrock form the backdrop without a skyline.
 for(const [x0,x1,steps] of [[-10,river(FALL_Z).x-.66,7],[river(FALL_Z).x+.66,.29,6],[2.30,9,7]]){
  for(let j=0;j<steps;j++){
   const y=-.60+j*.68,z=FALL_Z-.07-j*.13;
   box(x0+j*.05,x1-j*.05,y,y+.66,z-3.4,z,mul([115,83,63],.75+.092*j));
   for(let x=x0+.09;x<x1-.14;){
    const s=.27+rand()*.59;
    rock(x,y+.22+rand()*.18,z+.036,s,mul([117,86,63],.68+.55*rand()),.8);
    if(rand()<.62)rock(x,y+.55,z+.06,s*.79,mul([130,98,71],.8+.35*rand()),.58);
    x+=s*.82;
   }
  }
 }
 // Weathered raised shoulders: continuous moss with exposed scalloped seams.
 for(const [x0,x1,y,zf] of [[-10,-2.84,4.14,-6.05],[2.72,8.70,4.14,-6.05]]){
  const za=zf-3.4;
  const ridge=(x,row)=>za+row*(3.18/6)+.12*Math.sin(x*2.84+row*1.76)+.063*Math.cos(x*5.1-row);
  for(let i=0;i<6;i++){
   for(let x=x0;x<x1-.004;x+=.29){
    const b=Math.min(x+.29,x1),r0=z=>Math.max(za+.002,ridge(z,i)),r1=z=>ridge(z,i+1);
    const c=mul(mix(grass,stone,.19+.09*i+.22*art()),.91+art()*.19);
    q([x,y+.008,r0(x)],[b,y+.008,r0(b)],[b,y+.008,r1(b)],[x,y+.008,r1(x)],c);
    if(art()<.65){
     const z=r1(x)-.04,t=.11+art()*.18;
     rock(x+.13,y+.008,z,.13+art()*.27,mul(mix(moss,stone,.25+.52*art()),.89+art()*.27),.46);
     q([x,y+.009,z],[b,y+.009,r1(b)-.04],[b-.04,y+.010,r1(b)+t*.36],[x+.01,y+.010,z+t*.43],mul(c,.78));
    }
   }
  }
 }
 // The farther bank seals the upper stream into the cliff instead of floating above it.
 for(const [a,b] of [[-20,-14],[-14,-11.65],[-11.65,-10],[-10,-9],[-9,-8]]){
  const l=river(a).l-.03,r=river(b).l-.03,y=3.72;
  q([l-9,y,a],[l,y,a],[r,y,b],[r-9,y,b],mul(grass,.88+.18*rand()));
  q([l,y,a],[r,y,b],[r+.01,HEAD-.16,b],[l+.01,HEAD-.16,a],stone);
  for(let z=a+.045;z<b;z+=.13+rand()*.30){
   rock(river(z).l-.12,y-.034,z,.18+rand()*.22,mul(mix(moss,stone,.40),.80+.39*rand()),.92);
  }
 }
 // Broken shelves and water-worn boulders below the walkable banks.
 for(const [z,side,reach,layers] of [[.52,1,.49,2],[2.1,1,.68,3],[3.18,1,.54,2],[4.28,1,.77,3],[-3.57,-1,.43,2],[.36,-1,.45,2],[4.09,-1,.57,2]]){
  for(let j=0;j<layers;j++){
   const y=WATER+.085+j*.36,x=X(side,z,-.35-reach*.64+j*.16);
   rock(x,y,z+(j%2?.15:-.025),.42+reach*.55-j*.095,mul(stone,.84+.15*j),.99);
   rock(x+side*.12,y+.13,z-.015,.39+reach*.56-j*.093,mul(moss,.93+.14*j),.42);
  }
 }
 for(const [x,z,s] of [[-1.34,1.66,.34],[-2.77,2.76,.33],[-1.14,3.13,.24],[-2.46,4.83,.31],[-.46,3.82,.21],[-2.53,-3.95,.24]]){
  rock(x,WATER-.13,z,s,[83,99,83],2.3);
 }
 // Climbable rock steps cut into the right wall, from trail to upper bank.
 const dz=(stair.z0-stair.z1)/stair.n, dy=(stair.top-Y)/stair.n;
 for(let i=0;i<stair.n;i++){
  const a=stair.z0-i*dz,b=a-dz,h=Y+i*dy,xa=stairX(a),xb=stairX(b),wide=stair.half+.09;
  const cut=.044*Math.cos(i*2.76),cut2=.044*Math.sin(i*3.52);
  const A=[xa-wide+cut,h,a],B=[xa+wide+cut2,h,a],C=[xb+wide+cut2,h,b],D=[xb-wide+cut,h,b];
  const tread=mix(stone,dirt,.27+rand()*.48);
  q(A,B,C,D,tread);
  q(A,B,[B[0],h-dy,a],[A[0],h-dy,a],mul(stone,.89));
  const cuts=[.02,.24+.19*art(),.53+.17*art(),.78+.14*art(),.984];
  const f=(u,v,top)=>[mix(A,C,u)[0]+(xb-xa)*(v-u),h+top,a-dz*v];
  for(let j=0;j<4;j++){
   const u=cuts[j],v=cuts[j+1],lo=.012+art()*.25,hi=.89+art()*.084,shift=(art()-.5)*.023;
   const color=mul(mix(tread, [135,122,86],.12+.58*art()),.86+.22*art());
   q(f(u,lo,.007),f(v-.010,lo+.012,.007),f(v-.013+shift,hi,.007),f(u+shift,hi+.017,.007),color);
   q(f(u+.009,lo,.010),f(v-.021,lo+.011,.010),f(v-.043,lo+.112,.009),f(u+.027,lo+.091,.009),mul(color,1.27));
  }
  q(A,D,[D[0],Y-.14,b],[A[0],Y-.14,a],mul(stone,.74));
  q(B,C,[C[0],Y-.14,b],[B[0],Y-.14,a],mul(stone,.72));
  for(let j=0;j<11;j++){
   const z=a-dz*(.1+rand()*.8),x=stairX(z)+(rand()-.5)*1.33;
   const l=.035+rand()*.09;
   q([x-l,h+.003,z],[x,h+.003,z-.021],[x+l,h+.003,z+.012],[x+.014,h+.003,z+.034],mul(j%3?stone:moss,.81+.60*rand()));
  }
  rock(A[0]+.035,h,a-.12,.14,mul(moss,.90+.3*rand()),.85);
  rock(B[0]-.035,h,a-.12,.13,mul(moss,.9+.3*rand()),.85);
 }
 // Walkable shoulder and a low natural lip tracing the real upper stream.
 for(const [a,b] of [[-11.65,-10],[-10,-9],[-9,-8],[-8,stair.z1]]){
  const l=river(a).r+.05,r=river(b).r+.05,h=stair.top;
  q([l,h,a],[3.55,h,a],[3.55,h,b],[r,h,b],mul(grass,.91+.13*rand()));
  q([l,h,a],[r,h,b],[r-.07,HEAD-.12,b],[l-.07,HEAD-.12,a],mul(stone,.89));
  for(let j=0;j<42;j++){
   const z=a+rand()*(b-a),x=river(z).r+.08+rand()*.54;
   rock(x,h,z,.085+rand()*.18,mul(grass,.83+.35*rand()),.34);
  }
  for(let j=0;j<23;j++){
   const z=a+rand()*(b-a),x=.18+rand()*3.24,t=.035+rand()*.12;
   q([x-t,h+.005,z],[x,h+.005,z-.060],[x+t,h+.005,z+.02],[x-.01,h+.005,z+.041],mul(dirt,.77+.42*rand()));
  }
 }
 // Broken mostly submerged shelves give the upper channel an irregular edge.
 for(const sign of [-1,1]){
  for(let z=-11.75;z<FALL_Z-.50;){
   const e=river(z),edge=sign<0?e.l:e.r;
   const breadth=.12+art()*.38,shift=.15+art()*.18;
   const x=edge-sign*shift;
   const wet=mul([89,105,89],.77+art()*.26);
   rock(x+sign*.07,HEAD-.107,z,.38+art()*.28,wet,.62+art()*.42);
   if(art()<.56){
    rock(x-sign*breadth,HEAD-.19,z-.13,.23+art()*.28,wet,1.08+art()*.46);
    rock(edge+sign*.14,HEAD+.075,z+.08,.32+art()*.22,mul(mix(stone,moss,.57),.92+art()*.24),.76);
   }
   z+=.29+art()*.56;
  }
 }
 // At the top of the falls shallow water converges into a rocky chute.
 for(const side of [-1,1]){
  const mid=river(FALL_Z).x, bank=side<0?river(FALL_Z).l:river(FALL_Z).r;
  q([bank,HEAD+.13,FALL_Z-1.34],[mid+side*1.10,HEAD+.045,FALL_Z-1.36],
    [mid+side*.64,HEAD+.033,FALL_Z+.023],[bank,HEAD+.18,FALL_Z-.045],moss);
  for(let i=0;i<7;i++)rock(mid+side*(.75+i*.12),HEAD+.02,FALL_Z-.20-.052*i,.21+rand()*.16,mul(stone,.88+rand()*.24),.67);
 }
 // Curved sheet: channels converge in free fall and flare again at impact.
 for(let j=0;j<34;j++){
  const bright=.16+rand()*.58,k=mix(waterFall,[183,211,209],bright);
  for(let i=0;i<16;i++){
   const a=i/16,b=(i+1)/16;
   q(fallingPoint(j/34,a),fallingPoint((j+1)/34,a),
     fallingPoint((j+1)/34,b),fallingPoint(j/34,b),mix(k,[201,224,218],b**5*.55));
  }
 }
 // Cedar bridge; continuous railing used by the walkable bridge geometry.
 const {x0,x1,z0,z1}=bridge;
 box(x0,x1,Y-.235,Y-.040,z0,z1,[83,56,39]);
 for(let x=x0;x<x1-.02;x+=.167)box(x,Math.min(x1,x+.158),Y-.082,Y,z0-.017,z1+.017,mul([137,98,61],.86+.29*rand()));
 for(const {x,z} of bridgePosts){
  box(x-.062,x+.062,Y-.12,Y+.61,z-.063,z+.063,[120,81,49]);
  box(x-.073,x+.073,Y+.574,Y+.626,z-.079,z+.079,[153,113,71]);
 }
 for(const z of [z0+.055,z1-.055]){
  for(const y of [Y+.21,Y+.475])box(x0+.03,x1-.04,y,y+.063,z-.034,z+.034,[116,78,48]);
  for(const x of [x0+.48,x1-.42])box(x-.09,x+.09,WATER-.1,Y-.09,z-.09,z+.09,[76,51,35]);
 }
 function pine(x,z,height,k){
  const ve=river(z),side=x<ve.x?-1:1,dist=Math.min(Math.abs(x-ve.l),Math.abs(x-ve.r));
  const y=z<-9&&side===-1?3.72:z<-5.3&&side===1?4.14:dist>pathWidth(z,side)?outerHeight(z,side):Y;
  box(x-.10,x+.10,y,y+height*.66,z-.10,z+.10,[86,65,45]);
  for(let j=0;j<8;j++){
   const base=y+height*(.21+j*.082),radius=height*(.275-.027*j),p=.38*j+k*.71, ring=[];
   const cx=x+.04*Math.sin(j+k),cz=z+.027*Math.cos(j+k);
   for(let i=0;i<10;i++){
    const a=p+i*Math.PI*.2,r=radius*(.74+rand()*.37);
    ring.push([cx+Math.cos(a)*r,base+radius*(rand()-.6)*.27,cz+Math.sin(a)*r]);
   }
   const top=[cx+.02,base+height*(j===7?.22:.27),cz-.019];
   for(let i=0;i<10;i++){
    const a=ring[i],b=ring[(i+1)%10],p=[(a[0]+b[0])*.5+.012,base+height*.088,(a[2]+b[2])*.5];
    const c=mul(mix([47,73,39],[104,131,61],.22+rand()*.67),.83+rand()*.30);
    tri(a,b,top,c);tri(a,p,b,mul(c,.86));tri(a,top,p,mul(c,.97+rand()*.26));
   }
  }
 }
 trees.forEach((t,i)=>pine(...t,i));
 for(const [i,t] of [[3.79,-9.7,2.8],[3.65,-11.3,2.9],[-4.84,-9.92,2.7],[-4.1,-10.2,2.41]].entries())pine(...t,23+i);
 // Fractured stratified faces; garnish follows the exterior of both walking corridors.
 for(const side of [-1,1]){
  for(let z=-4.58;z<5.16;){
   const next=z+.14+art()*.32;
   const cap=t=>outerHeight(t,side);
   const xyz=(t,h,bump=0)=>[X(side,t,pathWidth(t,side)+.065*h+bump),Y+(cap(t)-Y)*h,t];
   for(let row=0;row<3;row++){
    const h=row*.31,l=h+.30+(art()-.5)*.06;
    const lift=Math.abs(art()-.32)*.032;
    const dark=mul(mix(stone,[66,59,49],.45*art()),.86+.26*art());
    q(xyz(z,h,-lift),xyz(next,h,-lift),xyz(next,l,-lift),xyz(z,l,-lift),dark);
    q(xyz(z,l-.055,-lift-.006),xyz(next-.028,l-.053,-lift-.006),xyz(next,l,-lift),xyz(z,l,-lift),mul(dark,1.27));
   }
   if(art()<.69)rock(X(side,z,pathWidth(z,side)+.16),cap(z)-.035,z,.17+art()*.24,mul(moss,.84+art()*.46),.68);
   z=next;
  }
 }
 // Sparse fern fronds catch the light at banks and ledges, not on the playable path.
 function fern(x,y,z,k){
  const phase=art()*6.28;
  for(let i=0;i<5;i++){
   const a=phase+i*1.256,dx=Math.cos(a),dz=Math.sin(a),len=k*(.74+.44*art());
   const pt=(t,w)=>[x+dx*t*len-dz*w,y+len*(.84*t-.65*t*t),z+dz*t*len+dx*w];
   const c=mix([71,94,49],[145,162,78],art()*.65);
   for(let j=1;j<5;j++){
    const t=j*.182,w=len*(.16-.09*t);
    for(const f of [-1,1])tri(pt(t-.09,0),pt(t+.12,w*f),pt(t+.085,0),mul(c,.84+art()*.28));
   }
  }
 }
 for(const side of [-1,1]){
  for(let i=0;i<37;i++){
   const z=-4.60+art()*9.5,atEdge=art()<.42;
   const off=atEdge?-.10-art()*.17:pathWidth(z,side)+.28+art()*.42;
   fern(X(side,z,off),atEdge?Y-.15:outerHeight(z,side),z,.19+art()*.30);
  }
 }
 for(let i=0;i<24;i++){
  const z=-11.60+art()*3.62;
  fern(river(z).r+.09+art()*.20,stair.top-.03,z,.18+art()*.26);
 }
 // Near-camera boulders and grasses stay out of the walking corridor.
 for(let j=0;j<92;j++){
  const z=-4.8+rand()*11.2,side=j%2?-1:1, off=pathWidth(z,side)+.27+rand()*2.2,x=X(side,z,off),y=outerHeight(z,side);
  rock(x,y-.008,z,.10+rand()*.46,mul(mix(grass,stone,.42),.72+rand()*.44),.61);
 }
 return new Float32Array(mesh);
}
