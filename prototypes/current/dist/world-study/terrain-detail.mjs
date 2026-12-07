// Detail follows map coordinates and rendered height, never the camera or turn timer.
const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
const sm=t=>(t=clamp(t),t*t*(3-2*t));
const range=(v,a,b,c,d)=>sm((v-a)/(b-a))*(1-sm((v-c)/(d-c)));
const fract=x=>x-Math.floor(x);
const hash=(i,j)=>fract(Math.sin(i*128.27+j*315.41)*40895.17);
export const snowCover=(x,z,h)=>range(x,19,25,34,42)*range(z,3,7,12.2,15.9)*(.32+.68*sm((h-.12)/.42));
export const iceAt=(x,z)=>Math.hypot((x-28.55)/2.50,(z-10.9)/1.48);
function crack(x,z){
 const gates=[[27.19,10.8],[28.31,10.48],[28.69,10.73],[29.18,10.38],[30.19,10.28],
  [28.69,10.73],[28.95,11.18],[29.56,11.43],[30.56,11.35],[29.56,11.43],
  [29.44,11.84],[27.19,10.8],[27.88,11.16],[27.99,11.63]];
 let best=2;
 for(let i=1;i<gates.length;i++){
  const [a,b]=gates[i-1],[c,d]=gates[i],u=c-a,v=d-b;
  // Long reconnecting chords are separate cracks, not a drawn connection.
  if(Math.hypot(u,v)>1.18)continue;
  const k=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v));
  best=Math.min(best,Math.hypot(x-a-u*k,z-b-v*k));
 }
 return (1-sm((best-.017)/.046))*range(iceAt(x,z),.0,.22,.76,.97);
}
// Multi-scale pigment variations. All signed amounts apply to the existing palette.
export function surfaceInk(x,z,h,r,g,b,light){
 const grain=(hash(Math.floor(x*19),Math.floor(z*22))-.5)*4.5;
 if(h<-.041||x>2&&x<17.9&&z>26.6&&z<39)return 0;
 const bright=sm((h-.12)/.29), facets=.4+.6*sm((light-.07)/.57);
 const sand=range(x,49.5,54,62,66)*range(z,12,16.4,26.2,30.2)*sm((r-b-36)/75);
 if(sand>.018){
  const phase=x*13.7+z*8.5+Math.sin(x*1.2+z*.82)*1.62+Math.sin(z*2.46-x*1.17)*.38;
  const fine=(Math.sin(phase)*.64+Math.sin(phase+.53)**9*.58);
  const patches=range(Math.sin(z*1.41-x*.82),-.74,-.29,.72,1.29);
  return (fine*11.2*patches*facets+Math.sin(x*3.2+z*4.3)*2.53+grain)*sand;
 }
 const q=iceAt(x,z);
 if(q<1.06&&b>g*.97&&g>r*1.04&&h>.24&&h<.41){
  const dark=crack(x+.026,z-.017),lit=crack(x-.011,z+.015);
  const silt=5.1*Math.sin(x*4.2+z*1.8)+3.5*Math.cos(x*1.8-z*5.8+Math.sin(z*9)*.48);
  return silt+(lit*.9-dark*.68)*58+grain*.41;
 }
 const frost=snowCover(x,z,h)*sm((b-r+24)/39)*sm((g-104)/66);
 if(frost>.025){
  const wind=Math.sin(x*11.35+z*9.5+Math.sin(z*1.5)*2.1),fold=Math.cos(x*5.2-z*4.2+h*9.3);
  return frost*(wind*3.1+fold*6.9+grain*.78);
 }
 const stone=range(x,98,104,126,130)*range(z,7,11,30,35)*sm((r-g+5)/33)*sm((r-b+7)/35);
 if(stone>.10){
  const bedding=Math.sin(h*105+Math.sin(x*1.7+z*.44)*1.13+z*.49);
  const fissure=Math.sin((x+z*.17)*33 + Math.sin(z*3.3)*.57+Math.sin(h*6.25)*1.02);
  const breaks=.43+.57*sm(.53+.52*Math.sin(x*2.67-z*3.1));
  return stone*((7.1*bedding*bright+3.7*fissure*(.38+.62*bright))*breaks+grain*.92);
 }
 const moss=range(x,2,6,18,23)*range(z,43,46,53.7,55.5)*sm((g-r+9)/38);
 const coast=range(x,25,35,96,100)*range(z,37.5,42,52,55)*sm((r-b-23)/54);
 const autumn=range(x,32,35,42,47)*range(z,13,16,21.3,23.5)*sm((r-b-20)/71);
 return (grain+2.3*Math.sin(x*19.1-z*14.5))*(.62*moss+.69*coast+.60*autumn);
}
export const scatterRegions=[
 {kind:'snow',seed:29671,amount:150,bounds:[23,36,8.2,14.3]},
 {kind:'sand',seed:40213,amount:181,bounds:[52,63.4,17.5,26.4]},
 {kind:'shale',seed:11027,amount:229,bounds:[102.2,123.2,12.4,28.5]},
 {kind:'autumn',seed:72041,amount:110,bounds:[34.5,43.9,15.3,20.53]},
 {kind:'swamp',seed:43861,amount:93,bounds:[9.25,15.1,48.2,53.8]},
 {kind:'shell',seed:10143,amount:100,bounds:[42.6,48.8,47.1,51.05]}
];
export function detailPoints(support){
 const out=[];
 for(const {kind,seed,amount,bounds:[a,b,c,d]} of scatterRegions){
  let state=seed;
  const R=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
  for(let i=0;i<amount;i++){
   const x=a+(b-a)*R(),z=c+(d-c)*R(),turn=R()*6.2831853,k=R();
   const y=support(kind,x,z);
   if(y===null)continue;
   const u=clamp(k);
   out.push({x,z,y,kind,turn,u});
  }
 }
 return out;
}
