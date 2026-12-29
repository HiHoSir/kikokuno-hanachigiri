// Regional geological inputs are shared by foot collision and ground paint.
// The same slope sampling radii and exclusions are used in both paths.
import {naturalBedrockExposure,ROCK_FACE_BLOCK_THRESHOLD} from './natural-bedrock.mjs?v=cliffPass1';
const ramp=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const mask=(v,lo,hi,n)=>1-ramp(lo,hi,v+n);
const mix=(a,b,t)=>a+(b-a)*t;
const lattice=(i,j)=>{const q=Math.sin(i*74.81+j*117.73)*43758.5453;return q-Math.floor(q);};
export function regionalGrain(x,z){
 const i=Math.floor(x),j=Math.floor(z),u=ramp(0,1,x-i),v=ramp(0,1,z-j);
 return mix(mix(lattice(i,j),lattice(i+1,j),u),mix(lattice(i,j+1),lattice(i+1,j+1),u),v);
}
export function regionalGroundNoise(area,x,z){
 const width=area==='world'?2.1:area==='lake'?1.3:1;
 const wash=.71*regionalGrain(x*.62/width,z*.68/width)+.29*regionalGrain(x*1.63/width+z*.16,z*1.37/width);
 const fine=regionalGrain(x*3.2/width,z*3.1/width);
 return {wash,fine,noise:((wash-.5)*.32+(fine-.5)*.08)*Math.sqrt(width)};
}
export function regionalSlope(area,read,x,z){
 const w=.58*(area==='world'?2.1:area==='lake'?1.3:1);
 const dx=(read(x+w,z).y-read(x-w,z).y)/(2*w),dz=(read(x,z+w).y-read(x,z-w).y)/(2*w);
 return {dx,dz,slope:Math.hypot(dx,dz)};
}
export function regionalRockInputs(area,t,slope,noise,farm=false){
 if(area==='world')return {road:Math.min(t.road,t.east,t.side),shore:Math.min(t.s,t.l),protectedLand:farm||t.s<0||t.l<0||t.crack>.12?1:0};
 const road=Math.max((1-t.pass.taper)*mask(t.road,.64,1.34,noise),t.pass.dust*.78),track=mask(t.lookout,.33,.83,noise);
 const forest=(.72+.28*ramp(1.0,4.2,t.hill))*(t.brook.wet||t.shore<=1.15?0:1)*(1-road)*(1-.65*track);
 const rooted=forest*(1-ramp(.60,1.02,slope))*ramp(1.4,4,t.shore);
 return {road:Math.min(t.road,t.lookout),shore:t.shore,protectedLand:Math.max(t.brook.wet||t.shore<=0?1:0,rooted)};
}
export function regionalRockMetrics(area,read,x,z,t,farm=false){
 const {dx,dz,slope}=regionalSlope(area,read,x,z);
 const inputs=regionalRockInputs(area,t,slope,area==='field'?regionalGroundNoise(area,x,z).noise:0,farm);
 const rock=naturalBedrockExposure({x,z,y:t.y,dx,dz,...inputs});
 return {rock,slope,blocked:slope>.7&&rock>=ROCK_FACE_BLOCK_THRESHOLD};
}
// Dry approach band may be used by foot, but only over actual land, never
// pools or underwater terrain. Slope prevents newly opening coastal cliffs.
export const dryRegionalBeach=(shore,height,water,slope)=>shore>.20&&height>water+.16&&slope<=.70;
