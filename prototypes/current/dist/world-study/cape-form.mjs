// Terrain study for the rounded-horizon camera. Not part of the story atlas.
const sea=-.085,clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>(x=clamp(x),x*x*(3-2*x));
const mix=(a,b,t)=>a+(b-a)*t,rgb=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const ell=(x,z,a,b,w,h)=>Math.hypot((x-a)/w,(z-b)/h);
const shape=(x,z,a,b,w,h)=>Math.exp(-(ell(x,z,a,b,w,h)**2));
const seed=i=>{const n=Math.sin(i*78.324+.71)*17837.73;return n-Math.floor(n);};
export const region=[98,115,42,55.8];
export const marks={
 capeStart:[103.44,51.85,'岬の入口','beach'],
 capePines:[104.82,49.79,'松の小径','forest'],
 capeGrass:[106.45,47.67,'すすきの鞍部','field'],
 capeView:[109.03,45.48,'石標の見晴らし','lookout'],
 capePool:[107.43,49.37,'潮だまりのほとり','pool'],
 capeCove:[110.46,49.16,'東の入り江','beach'],
};
const elev=[.11,.16,.265,.424,.105,.088];
const end=key=>[...marks[key].slice(0,2),elev[Object.keys(marks).indexOf(key)]];
const paths=[
 ['capeStart','capePines',[[103.76,51.41,.123],[104.25,50.72,.141]]],
 ['capePines','capeGrass',[[105.65,49.41,.187],[106.01,48.78,.219],[106.06,48.26,.249]]],
 ['capeGrass','capeView',[[106.83,47.06,.292],[107.50,46.70,.330],[108.25,46.66,.366],[108.72,46.16,.400]]],
 ['capePines','capePool',[[105.58,50.03,.145],[106.31,49.93,.136],[106.92,49.71,.114]]],
 ['capePool','capeCove',[[108.31,49.77,.087],[109.17,49.86,.090],[109.93,49.74,.082]]],
 ['capeCove','capeView',[[110.21,48.39,.137],[110.04,47.77,.207],[110.03,47.06,.264],[109.79,46.64,.32],[109.51,46.23,.365]]],
];
export const roads=paths.map(([a,b,via])=>[a,b,via.map(p=>p.slice(0,2))]);
export const trails=paths.map(([a,b,via])=>[end(a),...via,end(b)]);
export function track(x,z){
 let best=Infinity,height=0;
 for(const trail of trails)for(let i=1;i<trail.length;i++){
  const [a,b,h]=trail[i-1],[c,d,j]=trail[i],u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));
  const dd=(x-a-t*u)**2+(z-b-t*v)**2;
  if(dd<best){best=dd;height=mix(h,j,t);}
 }
 return {d:Math.sqrt(best),height};
}
export function coast(x,z){
 if(x<97||x>116||z<41||z>59)return -99;
 const a=(x-106.38)/6.21,b=(z-49.20)/5.30,t=Math.atan2(b,a);
 const arc=1+.092*Math.cos(t*3+.76)+.061*Math.sin(t*5-.31)+.026*Math.cos(t*9-.65);
 const bite=.20*Math.exp(-((Math.atan2(Math.sin(t-.054),Math.cos(t-.054))/.39)**2));
 return (arc-bite-Math.hypot(a,b))*5.25;
}
export const waters=(x,z)=>({river:99,part:'study',lake:(ell(x,z,108.31,48.96,.63,.46)-1)*.46+.023*Math.sin(x*13+z*11),brook:99});
export function heightAt(x,z,d=coast(x,z),sampleTrack=track,water=waters,softShore=false){
 if(d<=0)return sea;
 const north=shape(x,z,108.63,45.64,3.07,2.37);
 const long=shape(x,z,102.88,46.05,2.1,2.5);
 const shoulder=shape(x,z,104.31,50.92,2.0,2.14);
 const ripples=.012*Math.sin(x*3.6+z*2.1)+.009*Math.sin(x*6-z*4.2);
 let h=.108+.33*north+.125*long+.09*shoulder+ripples;
 const wet=water(x,z).lake;
 const flat=.064+.009*shape(x,z,108.5,49.1,1.5,1.1);
 h=mix(flat,h,sm((wet+.06)/.46));
 const r=sampleTrack(x,z);
 h=mix(h,r.height,sm((.62-r.d)/.40));
 return mix(sea,h,sm(d/(softShore?mix(.57,.94,sm((x-106.3)/1.2)*sm((z-47.25)/1.1)):x>106.9&&z>47.8?.94:.57)));
}
export function pigment(x,z,y,d,sampleTrack=track,water=waters,sampleHeight=heightAt){
 const n=.5+.5*Math.sin(x*3.64+z*4.75+.55*Math.cos(x*7-z*5)),fine=.5+.5*Math.sin(x*17+z*14);
 if(d<0){
  const shelf=sm((d+1.12)/1.12),swash=sm(1-Math.abs(d+.042+.04*n)/.10);
  return rgb(rgb([30,111,151],[83,174,170],shelf),[224,237,212],swash*.58);
 }
 const r=sampleTrack(x,z),wet=water(x,z).lake;
 if(wet<.019)return rgb([37,102,119],[118,182,162],sm((wet+.26)/.34)*.79+n*.11);
 const grove=shape(x,z,104.10,49.55,1.65,1.84);
 const meadow=shape(x,z,106.66,46.70,1.42,1.1);
 let c=rgb([109,143,87],[164,169,97],n*.57+meadow*.27);
 c=rgb(c,[62,111,80],grove*.63);
 const h=sampleHeight(x,z,d),gx=sampleHeight(x+.12,z)-sampleHeight(x-.12,z),gz=sampleHeight(x,z+.12)-sampleHeight(x,z-.12);
 const face=sm((Math.hypot(gx,gz)-.017)/.032)*sm((r.d-.32)/.31);
 const grain=.5+.5*Math.sin(h*88+x*1.05-z*1.07);
 const rock=rgb([98,114,121],[172,160,134],grain*.65+n*.23);
 c=rgb(c,rock,face*.81*sm((h-.075)/.15));
 const sand=sm((.96-d)/(x>106.9&&z>47.8?.89:.68))*(1-sm((y-.10)/.16));
 c=rgb(c,rgb([158,180,154],[228,202,148],sm((d-.10)/.40)+.05*fine),sand*.98);
 c=rgb(c,[110,135,106],sm((.27-wet)/.25)*.39);
 const pathWidth=.26+n*.052;
 return rgb(c,rgb([172,145,99],[219,191,137],n*.47+fine*.18),sm((pathWidth+.15-r.d)/.16)*sm((d-.06)/.33)*.86);
}
const trees=[
 [102.72,51.70],[103.52,50.73],[104.26,51.52],[103.91,50.06],[103.54,49.61],[104.31,49.18],
 [104.71,48.81],[104.25,48.25],[103.94,48.49],[103.31,48.86],[102.94,49.25],
 [104.56,50.67],[105.13,50.64],[105.82,50.91],[106.08,51.24],[106.55,50.64],[107.1,50.77],
 [106.70,48.27],[107.04,48.05],[107.24,47.91],[108.15,45.66],[108.39,45.07],[106.80,45.65],[106.99,45.37],[107.33,45.73],
 [109.45,47.44],[110.36,46.82],[109.62,47.02],[110.32,50.13],[109.49,50.37],[108.90,50.52],
];
const stones=[[102.41,50.72],[102.06,49.48],[101.93,49.83],[105.10,47.57],[105.41,46.95],[107.96,46.04],[108.47,46.10],[109.18,46.43],[109.65,45.79],[108.84,48.65],[108.94,48.89],[109.08,49.11],[110.85,49.70],[111.16,49.81],[111.04,49.06]];
const allowed=(x,z,d=.40)=>coast(x,z)>.29&&track(x,z).d>d&&waters(x,z).lake>.11;
export const props=[
 ...trees.map(([x,z],i)=>({x,z,type:'tree',size:.32+seed(i)*.27,radius:.107,broad:i%4===1,wind:i%3!==1,color:rgb([52,102,79],[123,146,85],seed(i+11)*.83)})),
 ...stones.map(([x,z],i)=>({x,z,type:'rock',size:.23+seed(i+100)*.25,radius:.13,color:rgb([99,121,121],[153,151,128],seed(i+18))})),
 ...Array.from({length:175},(_,i)=>{const a=i*2.399,r=Math.sqrt(seed(i+300));return {x:106.3+Math.cos(a)*r*2.65,z:47.4+Math.sin(a)*r*2.3,type:'reed',size:.043+seed(i+42)*.046,radius:0};}),
 {x:108.48,z:45.42,type:'waystone',size:.23,radius:.15,color:[145,151,136]},
].filter(p=>allowed(p.x,p.z,p.type==='reed'?.27:.43));
export const obstacle=(x,z)=>props.some(p=>p.radius>0&&(x-p.x)**2+(z-p.z)**2<p.radius**2);
