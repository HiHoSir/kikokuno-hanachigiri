// Common ocean-shore appearance and terrain relief. All coordinates are
// canonical atlas metres; inland lakes/rivers use their existing surfaces.
// The coast sign and existing route geometry are never rewritten.
import * as T from './assets/three.mjs';
export const MARINE_LEVEL=-.3;
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const ramp=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const C=x=>new T.Color(x);
export function marineSector(x,z,slope=0){
 const strata=clamp(.48+.26*Math.sin(x*.109+z*.143)+.19*Math.sin(z*.239-x*.121)+.12*Math.cos(x*.41+z*.29));
 const cliff=ramp(.67,1.27,slope),rock=Math.max(ramp(.42,.65,strata),cliff);
 const width=mix(4.8+.57*Math.sin(x*.27+z*.18),3.55+.55*Math.sin(z*.27-x*.18),rock);
 return {type:cliff>.85?'cliff':rock>.55?'rock':'sand',width,rock,cliff,strata};
}
export const marinePlantAllowed=(x,z,shore)=>shore>marineSector(x,z).width+.38;
const dry=C(0xd9bc8b),damp=C(0xb69870),slate=C(0x8b8880),warmRock=C(0x9e9582),wetRock=C(0x61766a);
// Exact coastal rock-paint weight; feet use this together with actual
// terrain slope so flat rocky beaches do not become invisible cliffs.
export function marinePaintWeights(t,slope){
 if(t.kind==='lake'||t.kind==='river'||t.kind==='ice'||t.shore>7.0)return {exposed:0,rock:0};
 const natural=marineSector(t.x,t.z,slope);
 // Authored sediment banks can be narrow even when the surrounding regional
 // strata are rocky. Retain shared wet sand and slope logic, not a second renderer.
 const sector=t.coastProfile==='gentle-sand'?{...natural,type:'sand',width:1.35,rock:natural.cliff}:natural;
 const exposed=t.reefFeature?1:1-ramp(sector.width*.70,sector.width+.35,t.shore);
 const rock=t.reefFeature?1:t.kind==='sea'&&t.y<=MARINE_LEVEL?0:sector.rock*ramp(1.05,2.25,t.road??Infinity);
 return {sector,exposed,rock};
}
export function marinePaintRock(t,slope,baseRock=0){
 const {exposed,rock}=marinePaintWeights(t,slope);
 return exposed<.001?baseRock:mix(baseRock,rock,exposed);
}
export function marineCoastPaint(t,dx,dz,base){
 const {sector,exposed,rock}=marinePaintWeights(t,Math.hypot(dx,dz));
 if(exposed<.001)return base;
 const {x,z,y}=t;
 // Real depth, rather than geometry-edge distance alone, defines wet sand.
 const wet=1-ramp(.015,.54,y-MARINE_LEVEL);
 const variation=.5+.5*Math.sin(x*.92+z*.73)*Math.cos(z*1.17-x*.48);
 const sand=dry.clone().lerp(damp,wet*.86).multiplyScalar(.94+.12*variation);
 const stone=slate.clone().lerp(warmRock,.22+.52*sector.strata).lerp(wetRock,wet*.58).multiplyScalar(.88+.22*variation);
 return {color:base.color.clone().lerp(sand.lerp(stone,rock),exposed),soil:Math.max(base.soil??0,exposed),
   cover:(base.cover??base.forest??0)*(1-exposed),rock:mix(base.rock??0,rock,exposed)};
}
// Small rock reefs are authored in relation to the active real coast.
// None lies within the inner sea and none is near a required pier/bridge.
const site=(id,x,z,rx,rz,peak,turn)=>Object.freeze({id,x,z,rx,rz,peak,turn});
export const MARINE_REEFS=Object.freeze([
 site('west-south-rocks',58,185,2.75,1.55,.82,.45),
 site('west-bay-reef',94,203,2.35,1.74,.75,-.4),
 site('west-east-reef',130,203,2.40,1.85,1.06,1.35),
 site('wind-outer-headland',175,108,2.40,1.70,1.14,.32),
 site('wind-south-reef',203,144,2.15,1.52,.78,-.6),
 site('wind-north-reef',219,32,2.65,1.75,.92,1.22),
 site('wind-ocean-rocks',201,68,2.00,1.65,.74,-.32),
 site('forest-north-reef',265,38,2.08,1.43,.62,.7),
 site('forest-west-cape',257,82,2.15,1.68,.92,1.32),
 site('forest-east-shelf',299,68,2.4,1.65,.94,.3),
 site('forest-south-reef',305,98,2.45,1.68,.87,-.6),
 site('forest-east-reef',319,92,2.55,1.82,1.22,.88)
]);
export function marineReefSurface(x,z){
 let best=null;
 for(const r of MARINE_REEFS){
  const dx=x-r.x,dz=z-r.z;
  if(Math.abs(dx)>r.rx+2||Math.abs(dz)>r.rx+2)continue;
  const c=Math.cos(r.turn),s=Math.sin(r.turn),a=(dx*c+dz*s)/r.rx,b=(-dx*s+dz*c)/r.rz;
  // Three uneven partly submerged humps share a bedrock base, no evenly
  // spaced sphere ring. A fractured ridge extends beneath the waterline.
  const lobe=(u,v,rx,rz)=>Math.max(0,1-Math.hypot((a-u)/rx,(b-v)/rz));
  const mass=Math.max(lobe(0,0,1,.90),lobe(.47,-.33,.67,.64)*.86,lobe(-.56,.22,.69,.73)*.76);
  if(mass<=0)continue;
  const jag=.92+.08*Math.sin(x*4.9+z*3.1)+.07*Math.cos(z*5.2-x*3.8);
  const y=-1.84+(r.peak+1.84)*Math.pow(mass,.48)*jag;
  // Crest at each declared center is exact, for physical and render tests.
  const top=Math.hypot(dx,dz)<.001?r.peak:y;
  if(!best||top>best.y)best={id:r.id,y:top,reef:top>MARINE_LEVEL-.60,blockedRock:top>MARINE_LEVEL-.07};
 }
 return best;
}
// Narrow, low rounded bedrock terraces and irregular tide-pool hollows
// use the same sampled height as the rendered land, water depth and feet.
// Major cliffs and named through-roads are excluded; inland remains intact.
export function marineShelf(t){
 if(t.kind!=='land'||t.shore<-.02||t.shore>4||t.road<2.2||t.bridge)return t;
 const {x,z,y,shore}=t,delta=y-MARINE_LEVEL,grade=Math.max(0,delta/(Math.max(0,shore)+.75));
 if(delta>2.25||grade>1.20)return t;
 const sector=marineSector(x,z,grade),weight=sector.rock*(1-ramp(2.6,4,shore))*ramp(1.7,2.9,t.road);
 if(weight<.12)return t;
 const fracture=.13*Math.sin(x*1.94+z*1.35)+.09*Math.cos(z*2.1-x*.57);
 const ledge=MARINE_LEVEL+.24*Math.round(delta/.24)+fracture;
 let h=mix(y,ledge,weight*.55);
 // Pools occur only in low intertidal stone, with raised rims and
 // a basin through which the existing ocean plane remains visible.
 const pocket=.53+.26*Math.sin(x*1.71-z*.93)+.21*Math.sin(z*2.32+x*.37);
 const pool=weight*ramp(.62,.91,pocket)*ramp(.04,.35,shore)*(1-ramp(1.0,1.56,shore))*(1-ramp(.47,.93,delta));
 if(pool>.35)h=mix(h,MARINE_LEVEL-.24,ramp(.35,.86,pool));
 return {...t,y:h,tidePool:h<MARINE_LEVEL&&pool>.35};
}
export function marineTerrain(t){
 if(t.kind==='sea'){
  const q=marineReefSurface(t.x,t.z);
  if(q&&q.y>t.y)return {...t,y:q.y,reefFeature:true,reef:q.reef,blockedRock:q.blockedRock,depth:Math.max(0,MARINE_LEVEL-q.y)};
  return t;
 }
 return marineShelf(t);
}

// Low stone shelves sit on the real land bank above the tide. Candidate
// cells are stable and shared with the walking obstacles. This uses the
// existing rock artwork, not a new polygon-only stone library.
export const MARINE_STONE_SPACING=2.4;
const hash=(x,z,k=0)=>{const v=Math.sin(x*97.13+z*67.79+k*31.73)*43758.5453;return v-Math.floor(v);};
export function marineShoreStoneSite(i,j,terrain){
 const n=MARINE_STONE_SPACING,x=(i+.18+.64*hash(i,j))*n,z=(j+.18+.64*hash(j,i+37))*n,t=terrain({x,z});
 if(!t||t.kind!=='land'||t.tidePool||t.bridge||t.shore<.21||t.shore>2.8||t.road<2.85||t.y<MARINE_LEVEL-.06||t.y>MARINE_LEVEL+2.0)return null;
 // Do not disturb the sheltered inner sailing route, the pier foundations
 // or boardable foreshore. Elsewhere rocks form irregular elongated slabs.
 if(x>226&&x<267&&z>41&&z<69)return null;
 const s=marineSector(x,z,Math.max(0,(t.y-MARINE_LEVEL)/(t.shore+.75)));
 if(s.rock<.65||hash(i,j,6)>.86)return null;
 const sx=.84+.74*hash(i,j,2),sz=.62+.52*hash(i,j,3),sy=.22+.24*hash(i,j,4),angle=.65*Math.sin(x*.08+z*.12)+.7;
 return {x,z,y:t.y,kind:'bank',sx,sy,sz,rx:sx*.62,rz:sz*.62,angle,tone:.82+.18*hash(i,j,5)};
}
export function marineStoneBlocks(p,r=0,terrain){
 const n=MARINE_STONE_SPACING,I=Math.floor(p.x/n),J=Math.floor(p.z/n);
 for(let i=I-1;i<=I+1;i++)for(let j=J-1;j<=J+1;j++){
  const X=(i+.18+.64*hash(i,j))*n,Z=(j+.18+.64*hash(j,i+37))*n;if(Math.hypot(p.x-X,p.z-Z)>1.35+r)continue;
  const q=marineShoreStoneSite(i,j,terrain);if(!q)continue;
  const dx=p.x-q.x,dz=p.z-q.z,c=Math.cos(q.angle),s=Math.sin(q.angle);
  if(Math.hypot((dx*c-dz*s)/(q.rx+r),(dx*s+dz*c)/(q.rz+r))<1)return true;
 }
 return false;
}
export function marineReefRocks(){
 const out=[];
 for(const p of MARINE_REEFS){
  for(const [dx,dz,k] of [[0,0,1],[-.63,.32,.72],[.52,-.34,.68]]){
   const x=p.x+dx,z=p.z+dz,q=marineReefSurface(x,z);
   if(!q?.blockedRock)continue;
   out.push({x,z,kind:'bank',sx:(.68+.21*k)*k,sy:.35+.36*k,sz:.69*k,angle:p.turn+k,tone:.82+.09*k});
  }
 }
 return out;
}
