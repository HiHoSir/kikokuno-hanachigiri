// Map cells (not screen pixels). Keep in step with cascadeY in springs-form.
export const FLOW_SHEETS=Object.freeze([
 Object.freeze({start:39.48,end:40.13,seed:2.13}),
 Object.freeze({start:41.32,end:42.00,seed:13.72}),
]);
export const FLOW_LANES=Object.freeze([
 Object.freeze({side:-.415,width:.222,speed:.92,seed:7.4}),
 Object.freeze({side:-.035,width:.274,speed:1.36,seed:2.8}),
 Object.freeze({side:.356,width:.184,speed:.73,seed:11.1}),
]);
const clamp=x=>Math.max(0,Math.min(x,1));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const fract=x=>x-Math.floor(x);
const hash=(n,k)=>fract(Math.sin(n*23.73+k*4.317)*1371.854);
function variation(t,k){
 const n=Math.floor(t),a=hash(n,k),b=hash(n+1,k);
 return a+(b-a)*smooth(t-n);
}
export function fallPulse(sheet,z,seconds,laneIndex=0){
 const lane=FLOW_LANES[laneIndex],u=(z-sheet.start)/(sheet.end-sheet.start);
 const t=seconds-u/lane.speed,k=sheet.seed+lane.seed;
 const rush=variation(t*2.2,k)*.76+variation(t*3.7+.37,k+3.8)*.24;
 return smooth((rush-.20)/.515)*smooth((u+.14)/.24)*(1-smooth((u-1.04)/.24));
}
const number=n=>Number.isInteger(n)?n+'.0':String(n);
const sheets=FLOW_SHEETS.map(({start,end,seed})=>`sheet(x,z,${number(start)},${number(end)},${number(seed)})`);
const jets=FLOW_LANES.map(({side,width,speed,seed})=>`jet(x,u,${number(side)},${number(width)},${number(speed)},k+${number(seed)})`);
export const SPRINGS_FLOW_GLSL=`
 float riverAxis(float z){
  return 104.25+.37*sin((z-39.6)*.69)+.060*(z-40.3);
 }
 float waterHash(float n,float seed){
  return fract(sin(n*23.73+seed*4.317)*1371.854);
 }
 float waterVariation(float t,float seed){
  float n=floor(t),f=fract(t);
  return mix(waterHash(n,seed),waterHash(n+1.,seed),f*f*(3.-2.*f));
 }
 float jet(float x,float u,float side,float width,float speed,float seed){
  // Sample the burst at its time of origin, not its time at the current
  // fragment. Each bright patch therefore travels downhill uninterrupted.
  float t=clock-u/speed;
  float surge=waterVariation(t*2.2,seed)*.76+waterVariation(t*3.7+.37,seed+3.8)*.24;
  float pulse=smoothstep(.20,.715,surge);
  float axis=side+.078*sin(u*3.55+seed*.53)+.039*sin(u*7.2+seed);
  float w=width*(.85+.22*surge+.14*sin(u*4.8+seed));
  float body=1.-smoothstep(w*.27,w,abs(x-axis));
  return body*(.20+.59*pulse);
 }
 float sheet(float x,float z,float hi,float lo,float k){
  float u=(z-hi)/(lo-hi);
  if(u<-.14||u>1.28)return 0.;
  x-=riverAxis(z);
  float clip=smoothstep(-.14,.10,u)*(1.-smoothstep(1.04,1.28,u));
  vec3 streams=vec3(${jets.join(',')});
  return clip*(.045+max(streams.x,max(streams.y,streams.z)));
 }
 float foamFan(float x,float z,float bank,float shift,float seed,float width,float speed){
  float side=(x-riverAxis(bank)-shift)/width,forward=(z-bank)*1.54;
  float r=length(vec2(side,forward));
  if(forward<-.12||r>1.08)return 0.;
  float at=clock-r/speed;
  float energy=waterVariation(at*2.4,seed)*.82+waterVariation(at*3.7,seed+4.)*.18;
  float broken=waterVariation(side*4.6+forward*1.8+.4*clock,seed+.81);
  float mask=smoothstep(-.12,.05,forward)*(1.-smoothstep(.54,1.08,r));
  return mask*smoothstep(.37,.83,energy)*(.27+.36*broken);
 }
 float springWaterLight(float x,float z){
  float fall=max(${sheets.join(',')});
  float upper=max(foamFan(x,z,40.16,-.22,3.1,.74,.84),foamFan(x,z,40.20,.24,7.7,.69,1.23));
  float lower=max(foamFan(x,z,42.04,.27,11.3,1.02,.97),foamFan(x,z,42.08,-.23,6.12,.94,1.29));
  float wave=waterVariation(z*4.6-clock*.73+sin(x*4.7)*.27,5.5);
  float eddies=smoothstep(.54,.92,wave)*waterVariation(x*3.1+z*.8-clock*.13,8.3)*.13;
  return clamp(max(fall,max(upper,lower))+eddies*(1.-fall),0.,.92);
 }
`;
