import {COASTS} from './world-expedition-geography.mjs';
export const UNIT=5,WORLD_WIDTH=100*UNIT,WORLD_HEIGHT=64*UNIT,GRID_CHUNK=25,GRID_SEGMENTS=15;
export const point=(x,z)=>({x:x*UNIT,z:z*UNIT});
export const START=Object.freeze(point(18.4,38.5));
export const STAGES=Object.freeze(['出発','水の竪琴','土鈴','風の篠笛','森の木琴','火の太鼓・船','氷の磬','雷の鉦・霊鳥','光の笙・中央の島']);
const poly=Object.entries(COASTS).map(([id,ps])=>({id,ps:ps.map(([x,z])=>point(x,z))}));
const clamp=(a,b,v)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp(0,1,(v-a)/(b-a));return t*t*(3-2*t);};
const mod=(v,w)=>((v%w)+w)%w;
export const wrap=p=>({x:mod(p.x,WORLD_WIDTH),z:mod(p.z,WORLD_HEIGHT)});
export const delta=(a,b,w)=>mod(a-b+w*.5,w)-w*.5;
export const distance=(a,b)=>Math.hypot(delta(a.x,b.x,WORLD_WIDTH),delta(a.z,b.z,WORLD_HEIGHT));
const direct=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function segDist(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(0,1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1));return Math.hypot(x-a.x-dx*t,z-a.z-dz*t);}
function signedPoly(x,z,ps){let inside=false,d=Infinity;for(let i=0,j=ps.length-1;i<ps.length;j=i++){
 const a=ps[i],b=ps[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)inside=!inside;
 d=Math.min(d,segDist(x,z,a,b));
 }return inside?d:-d;
}
export function coastAt(x,z){const p=wrap({x,z});let best=-Infinity,region='sea';
 for(const {id,ps} of poly){const d=signedPoly(p.x,p.z,ps);if(d>best){best=d;region=id;}}
 // Low-amplitude shape detail is part of the same terrain/collision function.
 const detail=.35*Math.sin(p.x*.74+p.z*.41)+.19*Math.sin(p.z*.95-p.x*.52);
 return {shore:best+detail,region};
}
export const LAKES=[
 {region:'west',x:27.4,z:30.9,rx:2.9,rz:3.2,level:1.20,kind:'lake'},
 {region:'wind',x:47.4,z:12.8,rx:2.2,rz:2.1,level:1.30,kind:'lake'},
 {region:'east',x:88.7,z:12.7,rx:3.0,rz:2.6,level:3.1,kind:'ice'}
];
const ellipse=(x,z,l)=>(Math.hypot((x/UNIT-l.x)/l.rx,(z/UNIT-l.z)/l.rz)-1)*Math.min(l.rx,l.rz)*UNIT;
const roads=[
 [[18.4,38.5],[20.5,37.5],[22.5,35.4],[23.8,31.5]],
 [[30.6,31.4],[32.5,30.2],[35,27],[38.1,25.7],[37,22.5],[38.8,18.4]],
 [[35,27],[33.7,23.2]],
 [[18.4,38.5],[23,43],[21,47],[20.2,51.6]],
 [[42.4,15.5],[44,14],[44.2,11.2],[47.0,9.2],[50.5,11.7]],
 [[55,13],[59.5,11.8],[63.4,9],[67.3,11.8]],
 [[72.2,15],[75.2,13.8],[76.8,16.5]],
 [[81.4,18.8],[84.4,19],[85.8,15.6],[88,12.3],[92.4,19.5],[91,24.2],[91.7,29],[88.4,34],[85.8,40],[87.5,46.7]],
 [[86.3,52.7],[81,54.6],[77,55],[70.8,56],[65.3,54]],
 [[58.5,40.4],[57.7,38.2],[58.3,36.6],[57.8,34.3]],
 [[4,36],[7.5,38.5],[10.5,36.4]],
 [[44.6,54.9],[47.5,56],[50.2,58]]
].map(ps=>ps.map(([x,z])=>point(x,z)));
const segments=roads.flatMap(ps=>ps.slice(1).map((b,i)=>[ps[i],b]));
export function roadDistance(x,z){let d=Infinity;for(const [a,b] of segments)d=Math.min(d,segDist(x,z,a,b));return d;}
export const BRIDGE=Object.freeze({a:point(38.8,18.4),b:point(42.4,15.5),width:1.65,y:1.30});
export const bridgeAt=(x,z)=>segDist(x,z,BRIDGE.a,BRIDGE.b)<=BRIDGE.width;
const hills={
 home:[[6,32,6,3,4],[10,41,4,2,3]],
 west:[[24,20,9,6,4],[32,16,9,4,3],[35,24,5,4,3],[33,42,8,5,6],[24,49,5,5,3],[17,24,6,3,5]],
 wind:[[46,10,5,3,2],[50,14,5,2,3]],
 forest:[[60,8,10,4,3],[64,11,6,3,3],[57,11,4,3,3]],
 fire:[[75,12,15,2.2,2.9]],
 east:[[87.4,9,13,4,4],[93,10,14,3,4],[84.5,16,10,3,3],[94,27,9,4,5],[83,31,7,3,4],[86,42,9,4,4],[93,44,8,3,5]],
 light:[[76,51,7,4,3],[82,55,4,4,2],[69,56,4,3,3]],
 center:[[54,32,15,3,4],[60,30,16,3,3],[62,37,11,3,3],[53,38,10,3,3]],
 south:[[48,55,5,3,2]],southsmall:[[34,59,3,2,2]]
};
const hillAt=(x,z,region)=>{let q=0;for(const [a,b,h,rx,rz] of hills[region]??[]){q+=h*Math.exp(-(((x/UNIT-a)/rx)**2+((z/UNIT-b)/rz)**2));}return q;};
const ridgeZ=z=>(z<27.7*UNIT||z>34.1*UNIT);
const ridgeAt=(x,z,region)=>region==='west'&&ridgeZ(z)?Math.exp(-(((x-27.4*UNIT)/3.1)**2)):0;
const crackShape=(x,z)=>Math.abs(x/UNIT-(37.4+.21*Math.sin(z*.17)))*UNIT;
const crackAt=(x,z,region,stage)=>region==='west'&&stage<2&&z>21.7*UNIT&&z<31.4*UNIT?1-smooth(.6,2.5,crackShape(x,z)):0;
const ravineAt=(x,z,region)=>region==='east'&&z>35.5*UNIT&&z<44.5*UNIT?Math.max(...[83.7,86.5,89.4].map((a,i)=>1-smooth(.25,1.65,Math.abs(x/UNIT-a-.30*Math.sin(z*.12+i))*UNIT))):0;
export const stormAt=p=>Math.hypot((p.x/UNIT-57.5)/11.4,(p.z/UNIT-33.6)/11.4)<1;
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
 const snow=region==='east'?1-smooth(17.5,23,z/UNIT):0;
 const dry=region==='east'?smooth(23,27,z/UNIT)*(1-smooth(42,47,z/UNIT)):region==='fire'||region==='center'?1:region==='west'?smooth(31,35,x/UNIT)*(1-smooth(30,33,z/UNIT))*.55:0;
 const forest=clamp(0,1,(region==='forest'?.94:region==='center'||region==='fire'?.04:.38+.45*smooth(1.5,6,hill))*(1-path)*(1-snow*.88)*(1-dry*.82)*smooth(.5,3.2,shore));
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
 lakeWest:[23.8,31.5],lakeEast:[30.6,31.4],wind:[50.5,11.7],forestWest:[55,13],forestEast:[67.0,11.8],fireWest:[72.2,15],fireLand:[76.6,16.1],fireShip:[78.4,18.15],centerLand:[58.4,40.2],westPort:[20.2,51.6],eastPort:[81.4,18.8],lightPort:[65.3,54],homeShrine:[10.5,36.4]
}).map(([k,v])=>[k,Object.freeze(point(...v))])));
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
 ['sawane','沢音の家',18.4,38.5,'home',0],['lake','湖畔の村',23.8,31.5,'village',1],['clay','粘土の洞窟',33.7,23.2,'cave',0],['earth','土鈴の里',35,27,'kiln',2],
 ['wind','空鏡島',44.1,14,'shrine',3],['forest','雫森の島',60,11.7,'tree',4],['fire','火山の鍛冶の里',75.2,13.8,'kiln',5],['ice','雪原と凍湖',88,12.3,'shrine',6],['maple','楓越えの里',92.4,19.5,'village',0],['thunder','赤岩の荒野',91.7,29,'shrine',7],['claw','鬼の爪痕',85.8,40,'stone',0],['light','光の古い社',77,55,'shrine',8],['castle','黒燼の居城',57.8,34.3,'castle',0],['westPort','西港',20.2,51.6,'port',0],['eastPort','東港',87.5,46.7,'port',0],['hermit','仙人の庵',47.5,56,'home',0],['homeShrine','天妖の社',10.5,36.4,'shrine',0]
];
export const LANDMARKS=Object.freeze(records.map(([id,name,x,z,kind,next])=>Object.freeze({id,name,...point(x,z),kind,next})));
export const landmarkAt=(p,r=3.2)=>LANDMARKS.find(q=>distance(p,q)<=r)??null;
export function checkpoint(stage){const id=['sawane','lake','earth','wind','forest','fire','ice','thunder','light'][stage]??'sawane';const p=LANDMARKS.find(q=>q.id===id);return {x:p.x,z:p.z};}

// Village footprints are explicit world-space bounds, not image alpha.
// Landmarks remain on their open front approaches.
export const STRUCTURES=Object.freeze(LANDMARKS.flatMap(q=>{
 const count=q.kind==='village'||q.kind==='kiln'?3:q.kind==='port'?2:1;
 const offsets=count===3?[[-3.1,-2.9],[3.3,-3.6],[0,-6.8]]:count===2?[[-3,-3.2],[3,-3.2]]:[[0,-3.8]];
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
