import {COASTS,ATLAS_WIDTH,ATLAS_HEIGHT,artCoordinate} from './world-expedition-geography.mjs?v=worldAtlas2';
export const UNIT=5,WORLD_WIDTH=ATLAS_WIDTH*UNIT,WORLD_HEIGHT=ATLAS_HEIGHT*UNIT,GRID_CHUNK=25,GRID_SEGMENTS=15;
export const point=(x,z)=>({x:x*UNIT,z:z*UNIT});
export const artPoint=(x,z)=>point(...artCoordinate(x,z));
export const START=Object.freeze(artPoint(184,622));
export const STAGES=Object.freeze(['出発','水の竪琴','土鈴','風の篠笛','森の木琴','火の太鼓・船','氷の磬','雷の鉦・霊鳥','光の笙・中央の島']);
const poly=Object.entries(COASTS).map(([id,ps])=>{const v=ps.map(([x,z])=>point(x,z));return {id,ps:v,minX:Math.min(...v.map(p=>p.x)),maxX:Math.max(...v.map(p=>p.x)),minZ:Math.min(...v.map(p=>p.z)),maxZ:Math.max(...v.map(p=>p.z))};});
const clamp=(a,b,v)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp(0,1,(v-a)/(b-a));return t*t*(3-2*t);};
const mod=(v,w)=>((v%w)+w)%w;
export const wrap=p=>({x:mod(p.x,WORLD_WIDTH),z:mod(p.z,WORLD_HEIGHT)});
export const delta=(a,b,w)=>mod(a-b+w*.5,w)-w*.5;
export const distance=(a,b)=>Math.hypot(delta(a.x,b.x,WORLD_WIDTH),delta(a.z,b.z,WORLD_HEIGHT));
const direct=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function segDistSq(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(0,1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)),u=x-a.x-dx*t,v=z-a.z-dz*t;return u*u+v*v;}
const segDist=(x,z,a,b)=>Math.sqrt(segDistSq(x,z,a,b));
function signedPoly(x,z,ps){let inside=false,d=Infinity;for(let i=0,j=ps.length-1;i<ps.length;j=i++){
 const a=ps[i],b=ps[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;
 d=Math.min(d,segDistSq(x,z,a,b));
 }return (inside?1:-1)*Math.sqrt(d);
}
export function coastAt(x,z){const p=wrap({x,z});let best=-30,region='sea';
 for(const q of poly){const dx=Math.max(q.minX-p.x,0,p.x-q.maxX),dz=Math.max(q.minZ-p.z,0,p.z-q.maxZ);if(dx*dx+dz*dz>Math.max(0,-best)**2)continue;const d=signedPoly(p.x,p.z,q.ps);if(d>best){best=d;region=q.id;}}
 // Low-amplitude shape detail is part of the same terrain/collision function.
 const detail=.35*Math.sin(p.x*.74+p.z*.41)+.19*Math.sin(p.z*.95-p.x*.52);
 return {shore:best+detail,region};
}
const lake=(region,x,z,rx,rz,level,kind)=>{const [u,v]=artCoordinate(x,z);return {region,x:u,z:v,rx:rx*94/1448,rz:rz*69/1086,level,kind};};
export const LAKES=[lake('west',310,532,54,43,1.20,'lake'),lake('east',1254,120,42,27,3.1,'ice')];
const ellipse=(x,z,l)=>(Math.hypot((x/UNIT-l.x)/l.rx,(z/UNIT-l.z)/l.rz)-1)*Math.min(l.rx,l.rz)*UNIT;
// Drawn paths are a starting network, not rail-only movement.
const artLines=rows=>rows.map(ps=>ps.map(([x,z])=>artPoint(x,z)));
export const ROAD_LINES=artLines([
 [[184,622],[197,592],[209,565],[250,533]],
 [[370,536],[395,552],[420,551],[461,508],[482,450],[500,403],[531,353],[570,296],[558,242]],
 [[420,551],[438,536],[447,516]],
 [[184,622],[181,651],[205,669],[231,679]],
 [[461,508],[427,454],[390,400],[330,340],[283,250],[245,198]],
 [[558,242],[594,148],[620,128],[638,115],[657,121]],
 [[759,126],[775,160],[790,205],[852,220],[899,214]],
 [[881,355],[910,355],[939,350],[961,356]],
 [[1017,370],[1040,314],[1092,279],[1164,255],[1201,185],[1254,120],[1312,208],[1316,287],[1275,370],[1247,449],[1205,515],[1202,617],[1259,672],[1295,744],[1354,793]],
 [[1205,515],[1110,542],[1030,570]],
 [[724,846],[719,821],[643,815],[566,809],[540,857],[457,944]],
 [[47,560],[58,549]],[[838,916],[855,907]]
]);
const segments=ROAD_LINES.flatMap(ps=>ps.slice(1).map((b,i)=>[ps[i],b]));
export function roadDistance(x,z){let d=Infinity;for(const [a,b] of segments)d=Math.min(d,segDistSq(x,z,a,b));return Math.sqrt(d);}
export const BRIDGE=Object.freeze({a:artPoint(558,242),b:artPoint(594,148),width:1.65,y:1.55});
export const bridgeAt=(x,z)=>segDist(x,z,BRIDGE.a,BRIDGE.b)<=BRIDGE.width;
const artHills={
 home:[[44,546,5,16,12]],west:[[210,170,10,65,43],[266,207,6,55,32],[455,340,7,55,31],[442,440,8,40,40],[450,515,6,30,29],[160,640,5,38,30],[150,250,5,48,28],[310,252,5,45,28],[592,240,5,38,25]],
 wind:[[647,90,4,25,20],[578,140,2,30,15]],
 forest:[[829,83,8,45,28],[780,155,7,40,35],[855,222,5,42,24]],
 fire:[[930,335,15,30,24]],
 east:[[1250,55,13,72,35],[1350,102,14,49,46],[1120,160,11,65,36],[1314,220,11,58,36],[1124,278,7,44,35],[1320,390,8,44,45],[1220,510,6,55,36],[1324,600,7,45,40],[1188,679,8,40,26],[1320,720,9,48,27]],
 light:[[360,955,6,62,38],[560,842,7,47,33],[660,935,6,45,29]],
 center:[[712,513,15,27,38],[690,563,6,32,22],[770,565,4,25,15]],south:[[845,915,4,22,13]],southsmall:[[780,892,2.5,12,10]]
};
const hills=Object.fromEntries(Object.entries(artHills).map(([k,rows])=>[k,rows.map(([x,z,h,rx,rz])=>[...artCoordinate(x,z),h,rx*94/1448,rz*69/1086])]));
const hillAt=(x,z,region)=>{let q=0;for(const [a,b,h,rx,rz] of hills[region]??[]){q+=h*Math.exp(-(((x/UNIT-a)/rx)**2+((z/UNIT-b)/rz)**2));}return q;};
const divide=artLines([[[310,0],[300,170],[315,270],[326,365],[310,487]],[[310,575],[323,612],[333,655],[345,870]]]);
const fissure=artLines([[[316,439],[366,434],[408,450],[451,442],[512,452]]])[0];
const clawLines=artLines([[[1240,700],[1257,740],[1275,775]],[[1280,692],[1298,731],[1319,777]],[[1320,689],[1339,727],[1358,768]]]);
function lineDistance(x,z,ps){let d=Infinity;for(let i=1;i<ps.length;i++)d=Math.min(d,segDistSq(x,z,ps[i-1],ps[i]));return Math.sqrt(d);}
const ridgeAt=(x,z,region)=>region==='west'?Math.exp(-((Math.min(...divide.map(p=>lineDistance(x,z,p)))/3.8)**2)):0;
export const crackAt=(x,z,region,stage)=>region==='west'&&stage<2?1-smooth(.65,2.9,lineDistance(x,z,fissure)):0;
const ravineAt=(x,z,region)=>region==='east'?Math.max(...clawLines.map(a=>1-smooth(.30,1.65,lineDistance(x,z,a)))):0;
const c=artCoordinate(713,556);export const STORM=Object.freeze({x:c[0],z:c[1],rx:7.8,rz:7.3});
export const stormAt=p=>Math.hypot((p.x/UNIT-STORM.x)/STORM.rx,(p.z/UNIT-STORM.z)/STORM.rz)<1;
// Explicit water courses with downhill heights, attached to the plot geography.
const waterCourses=[
 {id:'west-upper',points:[[282,225,5.3],[304,273,4.6],[328,330,3.6],[320,406,2.7],[310,488,1.2]],width:1.1},
 {id:'west-outlet',points:[[303,573,1.2],[284,590,.96],[260,616,.70],[247,648,.37],[215,684,.02]],width:1.35},
 {id:'east-river',points:[[1230,200,8],[1254,270,6.3],[1258,344,5.1],[1274,407,4.1],[1241,488,2.9],[1208,546,1.85],[1153,580,.9],[1112,620,.02]],width:1.10},
 {id:'light-river',points:[[552,867,2.8],[572,908,1.8],[564,945,.9],[534,979,.02]],width:.9}
];
export const RIVERS=Object.freeze(waterCourses.map(q=>Object.freeze({id:q.id,width:q.width,points:q.points.map(([x,z,y])=>({...artPoint(x,z),y}))})));
function riverAt(x,z,road){let best=null,dist=Infinity;for(const r of RIVERS){for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],dx=b.x-a.x,dz=b.z-a.z,u=clamp(0,1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz));const d=Math.hypot(x-a.x-dx*u,z-a.z-dz*u);if(d<dist&&d<=r.width+2.8){dist=d;best={d,width:r.width,level:a.y+(b.y-a.y)*u,ford:road<1.3};}}}return best;}
export function terrain(x,z,stage=0){
 const p=wrap({x,z});x=p.x;z=p.z;
 const {shore,region}=coastAt(x,z);const road=roadDistance(x,z);
 const bridge=bridgeAt(x,z);const ridge=ridgeAt(x,z,region),crack=crackAt(x,z,region,stage),ravine=ravineAt(x,z,region);
 const wave=.42*Math.sin(x*.137+z*.075)+.30*Math.sin(z*.245-x*.095)+.18*Math.sin(x*.36+z*.29);
 if(shore<=0)return {x,z,shore,region:'sea',kind:'sea',y:Math.max(-4,shore*.40-.02),road,forest:0,ridge:0,crack:0,ravine:0,bridge};
 const l=LAKES.find(a=>a.region===region),ld=l?ellipse(x,z,l):Infinity;
 const hill=hillAt(x,z,region),path=1-smooth(1.0,3.7,road);
 const ground=.45+smooth(0,6,shore)*(.8+wave+hill*(1-path*.88));
 let y=ground*smooth(0,2.4,shore)+shore*.12*(1-smooth(0,2.4,shore));
 y+=ridge*8.7*smooth(.6,4,shore);
 y-=crack*5.8; y-=ravine*4.2*(1-path*.80);
 if(l&&ld<3.8){
  const lakeFloor=l.level+(ld<0?Math.max(-1.6,ld*.34):ld*.22);
  y=lakeFloor*(1-smooth(.50,3.8,ld))+y*smooth(.50,3.8,ld);
  if(ld<=0)return {x,z,shore,region,kind:l.kind,y:l.kind==='ice'?l.level: Math.min(y,l.level-.02),water:l.level,road,forest:0,ridge,crack,ravine,bridge};
 }
 const river=riverAt(x,z,road);if(river){const bed=river.level-(river.ford?.17:.48),blend=1-smooth(river.width*.55,river.width+2.8,river.d);y=y*(1-blend)+bed*blend;if(river.d<=river.width)return {x,z,shore,region,kind:'river',y:bed,water:river.level,ford:river.ford,road,forest:0,ridge,crack,ravine,bridge};}
 const snow=region==='east'?1-smooth(17.0,24.5,z/UNIT):0;
 const dry=region==='east'?smooth(37,43,z/UNIT):region==='fire'||region==='center'?1:region==='west'?smooth(26,35,x/UNIT)*smooth(31,37,z/UNIT)*.58:0;
 const patch=.5+.28*Math.sin(x*.10+z*.09)+.22*Math.cos(x*.19-z*.11);
 const forest=clamp(0,1,(region==='forest'?.94:region==='center'||region==='fire'?.04:.12+.40*patch+.42*smooth(1.5,6,hill))*(1-path)*(1-snow*.88)*(1-dry*.82)*smooth(.5,3.2,shore));
 return {x,z,shore,region,kind:'land',y,road,forest,snow,dry,ridge,crack,ravine,bridge};
}
// Exact world-space triangle interpolation of the drawable chunk mesh.
export function floor(p,stage=0){
 const a=wrap(p),x0=Math.floor(a.x/GRID_CHUNK)*GRID_CHUNK,z0=Math.floor(a.z/GRID_CHUNK)*GRID_CHUNK;
 const dx=(Math.min(WORLD_WIDTH,x0+GRID_CHUNK)-x0)/GRID_SEGMENTS,dz=(Math.min(WORLD_HEIGHT,z0+GRID_CHUNK)-z0)/GRID_SEGMENTS;
 const i=Math.min(GRID_SEGMENTS-1,Math.floor((a.x-x0)/dx)),j=Math.min(GRID_SEGMENTS-1,Math.floor((a.z-z0)/dz)),x=x0+i*dx,z=z0+j*dz;
 const u=(a.x-x)/dx,v=(a.z-z)/dz,h00=terrain(x,z,stage).y,h10=terrain(x+dx,z,stage).y,h01=terrain(x,z+dz,stage).y,h11=terrain(x+dx,z+dz,stage).y;
 const y=u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v);
 return stage>=2&&bridgeAt(a.x,a.z)?Math.max(BRIDGE.y,y):y;
}
export function canOccupy(mode,p,stage=0){
 const a=wrap(p);
 if(stage<8&&stormAt(a))return false;
 if(mode==='air')return stage>=7;
 const t=terrain(a.x,a.z,stage);
 if(mode==='ship')return stage>=5&&t.kind==='sea'&&!t.bridge;
 if(mode!=='foot')return false;
 if(t.bridge&&stage>=2)return true;
 if(t.kind==='ice')return true;
 if(t.kind==='river')return t.ford&&t.ridge<.40&&t.crack<.16;
 if(t.kind!=='land'||t.shore<.38||t.ridge>.40||t.crack>.16||t.ravine>.48&&t.road>2.1)return false;
 return (t.y<8.4||t.road<2.1)&&!propBlocks(a,stage);
}
export function canLand(p,stage=0){
 if(!canOccupy('foot',p,stage))return false;
 const t=terrain(p.x,p.z,stage);if(t.kind!=='land'&&t.kind!=='ice'||t.bridge||t.crack>.05||t.ridge>.15)return false;
 const c=t.y;return Math.max(...[[1,0],[-1,0],[0,1],[0,-1]].map(([x,z])=>Math.abs(terrain(p.x+x,p.z+z,stage).y-c)))<.78;
}
export function move(p,u,v,length,mode='foot',stage=0){
 const mag=Math.hypot(u,v);if(!mag||length<=0)return 0;u/=mag;v/=mag;
 const n=Math.ceil(length/.22),step=length/n;let moved=0;
 for(let i=0;i<n;i++){
  let next=wrap({x:p.x+u*step,z:p.z+v*step});
  if(!canOccupy(mode,next,stage)){
   const a=wrap({x:p.x+u*step,z:p.z}),b=wrap({x:p.x,z:p.z+v*step});
   if(u&&canOccupy(mode,a,stage))next=a;else if(v&&canOccupy(mode,b,stage))next=b;else break;
  }
  const d=distance(next,p);if(d<1e-5)break;moved+=d;Object.assign(p,next);
 }return moved;
}
export const DOCKS=Object.freeze(Object.fromEntries(Object.entries({
 lakeWest:[251,532],lakeEast:[370,536],wind:[657,121],forestWest:[759,126],forestEast:[899,214],fireWest:[881,355],fireLand:[961,356],fireShip:[958,388],centerLand:[735,572],westPort:[231,679],eastPort:[1017,370],lightPort:[724,846],homeShrine:[58,549]
}).map(([k,v])=>[k,Object.freeze(artPoint(...v))])));
const ferryPairs=[['lakeWest','lakeEast',1],['wind','forestWest',3],['forestEast','fireWest',4]];
export function ferryAt(p,stage){
 for(const [a,b,n] of ferryPairs)if(stage>=n){if(distance(p,DOCKS[a])<=3.2)return {from:a,to:b};if(distance(p,DOCKS[b])<=3.2)return {from:b,to:a};}
 return null;
}
export function nearestSafeLand(p,stage,max=5){
 let best=null,d=Infinity;
 for(let r=.5;r<=max;r+=.5)for(let i=0;i<24;i++){const a=i*Math.PI/12,q=wrap({x:p.x+r*Math.cos(a),z:p.z+r*Math.sin(a)});
 if(canLand(q,stage)&&distance(q,p)<d){best=q;d=distance(q,p);}}
 return best;
}
export function nearestSea(p,stage,max=6){
 for(let r=.5;r<=max;r+=.5)for(let i=0;i<24;i++){const a=i*Math.PI/12,q=wrap({x:p.x+r*Math.cos(a),z:p.z+r*Math.sin(a)});if(canOccupy('ship',q,stage))return q;}return null;
}
const records=[
 ['sawane','沢音の家',184,622,'home',0],['lake','湖畔の村',251,532,'village',1],['clay','粘土の洞窟',447,516,'cave',0],['earth','土鈴の里',420,551,'kiln',2],
 ['wind','空鏡島',638,115,'shrine',3],['forest','雫森の島',852,220,'tree',4],['fire','火山の鍛冶の里',930,350,'kiln',5],['ice','雪原と凍湖',1254,120,'shrine',6],['maple','楓越えの里',1275,370,'village',0],['thunder','赤岩の荒野',1259,672,'shrine',7],['claw','鬼の爪痕',1354,793,'stone',0],['light','光の古い社',566,809,'shrine',8],['castle','黒燼の居城',713,556,'castle',0],['westPort','西港',231,679,'port',0],['eastPort','東港',1017,370,'port',0],['hermit','仙人の庵',245,198,'home',0],['homeShrine','天妖の社',58,549,'shrine',0]
];
export const LANDMARKS=Object.freeze(records.map(([id,name,x,z,kind,next])=>Object.freeze({id,name,...artPoint(x,z),kind,next})));
export const landmarkAt=(p,r=3.2)=>LANDMARKS.find(q=>distance(p,q)<=r)??null;
export function checkpoint(stage){const id=['sawane','lake','earth','wind','forest','fire','ice','thunder','light'][stage]??'sawane';const p=LANDMARKS.find(q=>q.id===id);return {x:p.x,z:p.z};}

// Village footprints are explicit world-space bounds, not image alpha.
// Landmarks remain on their open front approaches.
export const STRUCTURES=Object.freeze(LANDMARKS.flatMap(q=>{
 const count=q.kind==='village'||q.kind==='kiln'?3:q.kind==='port'?2:1;
 const offsets=q.id==='sawane'?[[0,3.8]]:count===3?[[-3.1,-2.9],[3.3,-3.6],[0,-6.8]]:count===2?[[-3,-3.2],[3,-3.2]]:[[0,-3.8]];
 return offsets.map(([dx,dz],i)=>({id:q.id+'-'+i,kind:q.kind,name:q.name,x:q.x+dx,z:q.z+dz,w:q.kind==='castle'?5.4:q.kind==='tree'?1.6:3.4,d:q.kind==='castle'?4.5:2.55,h:q.kind==='castle'?3:1.95})).filter(a=>{const t=terrain(a.x,a.z,8);return t.kind==='land'&&t.shore>1.4&&t.ridge<.2&&t.crack<.1;});
}));
const hash=(i,j)=>{const n=Math.sin(i*71.169+j*37.411)*43758.545;return n-Math.floor(n);};
export const TREE_SPACING=4.0;
export function treeSite(i,j){
 const x=(i+.2+.6*hash(i,j))*TREE_SPACING,z=(j+.2+.6*hash(j+37,i))*TREE_SPACING;
 if(hash(i+17,j)>.70||x<0||z<0||x>=WORLD_WIDTH||z>=WORLD_HEIGHT)return null;
 const t=terrain(x,z,8);
 if(t.kind!=='land'||t.forest<.28||t.road<2.9||t.shore<1.9||t.y<.6||t.ridge>.45||t.dry>.7)return null;
 if(LANDMARKS.some(q=>direct(q,{x,z})<5.5)||STRUCTURES.some(q=>Math.hypot(q.x-x,q.z-z)<4.5))return null;
 const k=hash(i+13,j+9),h=2.6+2.1*k,kind=t.region==='home'?'sakura':k<.48?'cedar':k<.73?'pine':'maple';
 return {x,z,y:floor({x,z},8),kind,sx:h*.86,sy:h,sz:h*.81,angle:k*6.28};
}
function propBlocks(p,stage){
 if(STRUCTURES.some(q=>Math.abs(delta(p.x,q.x,WORLD_WIDTH))<q.w*.5+.21&&Math.abs(delta(p.z,q.z,WORLD_HEIGHT))<q.d*.5+.21))return true;
 const i=Math.floor(p.x/TREE_SPACING),j=Math.floor(p.z/TREE_SPACING);
 // Candidate distance is checked before the more expensive terrain lookup.
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
  const x=(a+.2+.6*hash(a,b))*TREE_SPACING,z=(b+.2+.6*hash(b+37,a))*TREE_SPACING;
  if(Math.hypot(p.x-x,p.z-z)<.45&&treeSite(a,b))return true;
 }
 return false;
}

