// Map cells (not screen pixels). Keep in step with cascadeY in springs-form.
export const FLOW_PERIOD=1.35;
export const FLOW_SHEETS=Object.freeze([
 Object.freeze({start:39.48,end:40.13,phase:0}),
 Object.freeze({start:41.32,end:42.00,phase:.36}),
]);
const clamp=x=>Math.max(0,Math.min(x,1));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
export function fallPulse(sheet,z,seconds){
 const u=(z-sheet.start)/(sheet.end-sheet.start),t=u-seconds/FLOW_PERIOD-sheet.phase+.5;
 const envelope=1-smooth((Math.abs(t-Math.floor(t)-.5)-.115)/.17);
 return envelope*smooth((u+.12)/.22)*(1-smooth((u-1.04)/.24));
}
const number=n=>Number.isInteger(n)?n+'.0':String(n);
const sheetCalls=FLOW_SHEETS.map(({start,end,phase})=>`sheetFlow(x,z,${number(start)},${number(end)},${number(phase)})`);
export const SPRINGS_FLOW_GLSL=`
 float riverAxis(float z){
  return 104.25+.37*sin((z-39.6)*.69)+.060*(z-40.3);
 }
 float sheetFlow(float x,float z,float hi,float lo,float phase){
  float u=(z-hi)/(lo-hi);
  float clip=smoothstep(-.12,.10,u)*(1.-smoothstep(1.04,1.28,u));
  float s=x-riverAxis(z);
  // A few wide ribbons, and a broad highlight that physically follows
  // the positive-z downhill direction, at a pace visible on a phone.
  float lanes=smoothstep(.12,.86,.5+.5*cos(s*14.7+u*.68));
  float pulse=1.-smoothstep(.115,.285,abs(fract(u-clock/${number(FLOW_PERIOD)}-phase+s*.17+.5)-.5));
  return clip*(.07+lanes*(.17+.62*pulse));
 }
 float footFoam(float x,float z,float bank,float phase,float width){
  float side=(x-riverAxis(bank))/width,forward=(z-bank)*1.50;
  float ring=length(vec2(side,forward));
  float sweep=fract(clock*.57+phase);
  float foam=1.-smoothstep(.041,.162,abs(ring-(.16+sweep*.84)));
  float bankMask=smoothstep(-.19,.015,z-bank)*(1.-smoothstep(.66,1.01,ring));
  return foam*bankMask*.50*(1.-smoothstep(.55,.98,sweep));
 }
 float springWaterLight(float x,float z){
  float fall=max(${sheetCalls.join(',')});
  float foam=max(footFoam(x,z,40.16,.02,.83),footFoam(x,z,42.04,.38,1.23));
  float ripple=smoothstep(.75,.97,.5+.5*sin(z*17.+sin(x*7.)*1.9-clock*2.35));
  float pool=ripple*(.62+.38*sin(x*3.8+z)*sin(x*3.8+z))*.105;
  return clamp(max(fall,foam)+pool*(1.-fall),0.,.92);
 }
`;
