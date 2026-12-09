// Standalone terrain study, not a location in the story. Coordinates are
// local to one unused area of the atlas; the map links never leave the island.
export const islandStudyOn=()=>new URLSearchParams(globalThis.location?.search??'').get('island')==='study';
export const STUDY_REGION=[99.75,112.75,43.05,52.15];
const SEA=-.085;
const cap=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=cap(x);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const hill=(x,z,a,b,w,h)=>Math.hypot((x-a)/w,(z-b)/h);
export const islandBridge=[[105.50,47.74],[106.62,47.71],.43];
export const islandMarks={
 studyBeach:[102.15,48.67,'西の砂浜','beach'],
 studyWood:[104.12,47.47,'森の木漏れ日','forest'],
 studyCreek:[106.04,47.72,'小川の橋','bridge'],
 studyShelf:[109.12,45.9,'段丘の草原','lookout'],
 studyCove:[110.45,48.53,'東の入り江','beach'],
 studyPool:[105.25,45.58,'湧き水の池','pool'],
};
const paths=[
 ['studyBeach','studyWood',[[102.63,48.44,.125],[103.28,48.04,.174],[103.57,47.66,.221]]],
 ['studyWood','studyCreek',[[104.66,47.57,.233],[105.20,47.72,.198],[105.50,47.74,.177]]],
 ['studyCreek','studyShelf',[[106.62,47.71,.196],[107.25,47.66,.228],[107.80,47.20,.350],[108.25,46.72,.459],[108.71,46.26,.554]]],
 ['studyShelf','studyCove',[[109.65,46.30,.535],[109.97,46.89,.406],[110.25,47.43,.274],[110.48,47.99,.148]]],
 ['studyWood','studyPool',[[104.52,46.97,.237],[104.84,46.40,.247],[105.11,45.88,.256]]],
];
const anchorHeight=[.09,.236,.179,.601,.101,.263];
const heights=Object.fromEntries(Object.keys(islandMarks).map((id,i)=>[id,anchorHeight[i]]));
export const islandRoads=paths.map(([a,b,via])=>[a,b,via.map(p=>p.slice(0,2))]);
const trails=paths.map(([a,b,via])=>[[...islandMarks[a].slice(0,2),heights[a]],...via,[...islandMarks[b].slice(0,2),heights[b]]]);
const stream=[[106.32,44.25],[106.10,45.25],[106.26,46.08],[106.19,46.83],[106.00,47.72],[106.12,48.50],[105.87,49.3],[106.03,50.36],[105.85,51.8]];
function along(x,z,points){
 let d=Infinity,height=0;
 for(let i=1;i<points.length;i++){
  const [a,b,h]=points[i-1],[u,v,f]=points[i],dx=u-a,dz=v-b;
  const t=cap(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
  const q=(x-a-dx*t)**2+(z-b-dz*t)**2;
  if(q<d){d=q;height=mix(h??0,f??0,t);}
 }
 return {d:Math.sqrt(d),height};
}
export function islandTrack(x,z){
 let out={d:Infinity,height:0};
 for(const road of trails){const p=along(x,z,road);if(p.d<out.d)out=p;}
 return out;
}
export function islandCoast(x,z){
 if(x<98.5||x>114||z<42.2||z>53.7)return -99;
 const a=(x-106.18)/5.58,b=(z-47.48)/3.83,t=Math.atan2(b,a);
 const lobes=1+.08*Math.sin(3*t+.4)+.026*Math.sin(7*t-.3)+.018*Math.sin(11*t+.8);
 const inlet=.103*Math.exp(-((Math.cos(t-.38)-1)**2)*1460);
 return (lobes-inlet-Math.hypot(a,b))*3.73;
}
export function islandWater(x,z){
 const pool=(hill(x,z,106.25,45.24,.64,.61)-1)*.61;
 const river=along(x,z,stream).d-(.145+.020*Math.sin(11*z));
 return {river,part:'study',lake:pool,brook:99};
}
const grain=(x,z)=>Math.sin(x*3.1+z*2.2)*.018+Math.sin(x*5.4-z*4.4)*.010;
export function islandHeightAt(x,z,d=islandCoast(x,z)){
 if(d<=0)return SEA;
 const relief=hill(x,z,108.75,45.67,2.12,1.84);
 const rolling=.11+.128*smooth(d/1.45)+grain(x,z);
 const mesa=.58*(1-smooth((relief-.31)/.71));
 const bluff=.12*(1-smooth((hill(x,z,103.01,45.61,1.31,1.12)-.15)/.92));
 const {d:r,height}=islandTrack(x,z);
 const ground=mix(rolling+mesa+bluff,height,smooth((.83-r)/.50));
 const {river,lake}=islandWater(x,z),bank=smooth((Math.min(river,lake)+.015)/.30);
 const bed=.118+.016*smooth((50.75-z)/6.5);
 return mix(SEA,mix(bed,ground,bank),smooth(d/.63));
}
// The existing feet tests and authored art use these same obstacle anchors.
const grove=[[102.79,47.43],[103.03,47.17],[103.22,46.80],[103.39,47.23],[103.57,46.78],
 [104.04,46.2],[104.26,46.36],[103.89,46.85],[102.72,48.96],[103.12,48.72],
 [103.58,48.47],[104.04,48.4],[104.3,48.68],[104.78,48.45],[105.21,48.36],
 [104.44,46.13],[104.20,45.81],[103.73,45.97],[105.51,46.41],[105.22,46.89],
 [107.36,48.39],[107.72,48.26],[108.27,47.93],[108.58,48.3],[108.93,48.57],
 [110.83,47.55],[109.6,44.99],[109.27,45.18],[108.87,45.06]];
const rock=[[101.82,47.73],[103.37,49.35],[103.5,49.58],[107.84,46.17],[108.28,45.88],
 [108.38,45.56],[109.74,45.57],[110.52,46.29],[109.43,47.31],[110.92,48.32],
 [109.57,49.4],[106.92,46.12],[105.53,45.22],[107.17,45.41]];
const seed=(i)=>{const f=Math.sin(i*76.418+2.45)*50731.28;return f-Math.floor(f);};
export const islandProps=[...grove.map(([x,z],i)=>({x,z,type:'tree',size:.25+.15*seed(i+2),radius:.09})),
 ...rock.map(([x,z],i)=>({x,z,type:'rock',size:.13+.14*seed(i+90),radius:.112}))]
 .filter(p=>islandCoast(p.x,p.z)>.22&&islandTrack(p.x,p.z).d>.415&&Math.min(islandWater(p.x,p.z).river,islandWater(p.x,p.z).lake)>.12);
export function islandObstacle(x,z){
 return islandProps.some(p=>(x-p.x)**2+(z-p.z)**2<p.radius**2);
}
export function islandPigment(x,z,y,d){
 const noise=.5+.5*Math.sin(x*6.45+z*4.3+Math.sin(x*9-z*8)*.38);
 const {river,lake}=islandWater(x,z),r=islandTrack(x,z).d;
 const tint=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const coastTone=[208,187,128],wet=[130,169,151];
 if(d<0){
  const shore=smooth((d+.94)/.94),foam=smooth(1-Math.abs(d+.037+noise*.055)/.095);
  return tint(tint([48,125,161],[104,185,174],shore),[218,234,203],foam*.70);
 }
 const water=Math.min(river,lake);
 if(water<.017){
  const gleam=smooth((noise-.59)/.39);
  return tint(tint([41,115,131],[98,170,154],smooth((water+.32)/.34)),[174,215,185],gleam*.42);
 }
 const forest=smooth((2.05-hill(x,z,103.61,46.96,1.56,1.34))/1.12)*smooth((x-101.93)/.78);
 const grassy=tint([119,151,91],[151,168,100],noise*.72);
 let color=tint(grassy,[70,115,75],forest*.79);
 const steep=tint([111,126,122],[151,158,139],.5+.5*Math.sin(y*62+x*.8+z*3));
 const h=islandHeightAt(x,z,d),rise=Math.max(
  Math.abs(islandHeightAt(x+.14,z)-islandHeightAt(x-.14,z)),
  Math.abs(islandHeightAt(x,z+.14)-islandHeightAt(x,z-.14)));
 const stone=smooth((rise-.078)/.092)*smooth((r-.29)/.29)*smooth(d/.49);
 color=tint(color,steep,stone*.93);
 const paleShore=smooth((.75-d)/.51)*smooth((.38-h)/.24);
 color=tint(color,tint(coastTone,wet,smooth((.205-d)/.177)),paleShore*.94);
 color=tint(color,[118,130,100],smooth((.17-water)/.18)*.54);
 return tint(color,[205+noise*11,175+noise*8,117+noise*7],smooth((.45-r)/.25)*smooth((d-.045)/.35)*.90);
}
