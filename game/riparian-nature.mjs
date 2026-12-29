// Shared, bounded shoreline planting. Geometry is decorative: it never
// contributes an obstacle, changes water, or creates a walkable surface.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,paletteMesh,appendWeatheredStone} from './ink-props.mjs?v=rockPaint1';
const noise=(a,b)=>{const v=Math.sin(a*74.193+b*41.73)*43758.5453;return v-Math.floor(v);};
const offsets=[[0,0],[-.14,0],[.14,0],[0,-.14],[0,.14]];
const landOK=p=>p?.clear&&Number.isFinite(p.ground)&&Number.isFinite(p.waterLow)&&Number.isFinite(p.waterHigh)&&p.ground>=p.waterHigh-.29&&p.ground<=p.waterLow+.76;
export function riparianScatter({bounds,sample,seed=1,limit=28,soft=false,spacing=.62}){
 const [w,e,n,s]=bounds,cap=soft?Math.ceil(limit*.55):limit,candidates=[];
 for(let j=0;n+(j+.5)*spacing<s;j++)for(let i=0;w+(i+.5)*spacing<e;i++){
  const k=i+j*113+seed*131,x=w+(i+.5+(noise(k,2)-.5)*.54)*spacing,z=n+(j+.5+(noise(k,3)-.5)*.54)*spacing;
  const q=sample(x,z);if(!landOK(q)||q.rootClear===false)continue;
  if(offsets.some(([dx,dz])=>{const r=sample(x+dx,z+dz);return !landOK(r)||Math.abs(r.ground-q.ground)>.23;}))continue;
  const kind=q.ground-q.waterHigh<.10?noise(k,4)<.66?'cattail':'reed':noise(k,4)<.24?'cattail':'reed';
  candidates.push({x,z,y:q.ground-.012,kind,h:.55+.47*noise(k,7),seed:k,priority:noise(k,11)});
 }
 const rows=[];
 for(const p of candidates.sort((a,b)=>a.priority-b.priority)){
  if(rows.length>=cap)break;
  if(rows.some(r=>Math.hypot(r.x-p.x,r.z-p.z)<.43))continue;
  const {priority,...row}=p;rows.push(row);
 }
 return rows;
}
const col=n=>new T.Color(n);
const quad=(d,a,b,c,e,color)=>{face(d,a,b,c,color);face(d,a,c,e,color);};
// Small capped tapered stems and softly bevelled cylindrical seed heads.
function tube(d,x,y,z,height,rings,angle,lean,color,sides=6){
 const ring=(i,k)=>{const [t,r]=rings[i],a=angle+k*Math.PI*2/sides;return [x+Math.cos(angle)*lean*t+Math.cos(a)*r,y+height*t,z+Math.sin(angle)*lean*t+Math.sin(a)*r];};
 for(let i=0;i<rings.length-1;i++)for(let k=0;k<sides;k++){
  const tint=color.clone().multiplyScalar(.86+.23*(.5+.5*Math.cos(k*6.28/sides+angle)));
  quad(d,ring(i,k),ring(i,k+1),ring(i+1,k+1),ring(i+1,k),tint);
 }
 for(const i of [0,rings.length-1]){
  const t=rings[i][0],center=[x+Math.cos(angle)*lean*t,y+height*t,z+Math.sin(angle)*lean*t];
  for(let k=0;k<sides;k++)face(d,center,ring(i,k),ring(i,k+1),color);
 }
}
// Curved lanceolate blades with a longitudinal fold and two lit surfaces.
function leaf(d,x,y,z,height,spread,angle,width,color){
 const c=Math.cos(angle),s=Math.sin(angle),shape=[.45,1,.85,.50,.04],stations=[];
 for(let i=0;i<5;i++){
  const t=i/4,r=spread*t*t,w=width*shape[i],Y=y+height*(t-.28*t*t*t),X=x+c*r,Z=z+s*r;
  stations.push([[X-s*w,Y,Z+c*w],[X,Y+.014*(1-t),Z],[X+s*w,Y,Z-c*w]]);
 }
 for(let i=0;i<4;i++){
  const a=stations[i],b=stations[i+1];
  quad(d,a[0],a[1],b[1],b[0],color.clone().multiplyScalar(.83+.09*i));
  quad(d,a[1],a[2],b[2],b[1],color.clone().multiplyScalar(1.04+.025*i));
 }
}
export function riparianGeometry(rows,soft=false){
 const leaves=meshData(),stems=meshData(),reedHeads=meshData(),cattailHeads=meshData();
 for(const row of rows){
  const {kind,x,y,z,h,seed}=row,cattail=kind==='cattail',n=soft?2:3;
  for(let i=0;i<n;i++){
   const a=noise(seed,i+11)*Math.PI*2+i*2.4,r=i===0?0:.06+.10*noise(seed,i+20),u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,H=h*(.74+.26*noise(seed,i+30)),lean=H*(cattail?.05:.10);
   const root=col(cattail?0x677f46:0x778743);
   tube(stems,u,y,v,H*(cattail?.86:.91),[[0,.009],[.55,.010],[1,.006]],a,lean,root,5);
   for(let j=0;j<(soft?2:3);j++){
    const angle=a+j*2.14+.7*noise(seed,i*9+j),start=cattail?.025*j:H*(.10+.15*j);
    leaf(leaves,u,y+start,v,H*(cattail?.83-.075*j:.52-.055*j),H*(.21+.19*noise(seed,j+i*14)),angle,H*(cattail?.024:.019),col([0x687f42,0x839a4e,0x9aa85b][(i+j)%3]));
   }
   const topX=u+Math.cos(a)*lean,topZ=v+Math.sin(a)*lean;
   if(cattail){
    const radius=H*.042;
    tube(cattailHeads,topX,y+H*.72,topZ,H*.24,[[0,radius*.55],[.14,radius],[.83,radius*.9],[1,radius*.5]],a,H*.013,col(0x80542f),8);
    tube(stems,topX,y+H*.94,topZ,H*.06,[[0,.007],[1,.003]],a,.006,col(0x8f7c42),5);
   }else{
    // Cluster of branching tawny florets, broader near the middle.
    for(let j=0;j<3;j++){
     const b=a+j*2.15,L=H*(.12+.055*noise(seed,j+50+i));
     tube(reedHeads,topX,y+H*.83+j*H*.016,topZ,L,[[0,.008],[.35,H*.029],[.72,H*.021],[1,.002]],b,H*.055,col([0xb6a178,0xc3aa74,0xa99367][j]),5);
    }
   }
  }
 }
 return {leaves,stems,reedHeads,cattailHeads};
}
export function riparianClear(x,z,objects,margin=.19){
 return objects.every(p=>Math.hypot(x-p.x,z-p.z)>Math.max(p.rx??(p.sx??0)*.55,p.rz??(p.sz??0)*.55)+margin);
}
export function riparianPebbles(rows,sample,limit=24){
 const stones=[];
 for(const p of rows)for(let j=0;j<3&&stones.length<limit;j++){
  const a=noise(p.seed,j+62)*6.283,d=.29+.22*noise(p.seed,j+93),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,q=sample(x,z);
  if(!landOK(q)||q.rootClear===false||q.ground<q.waterHigh-.15||rows.some(r=>Math.hypot(r.x-x,r.z-z)<.22)||stones.some(r=>Math.hypot(r.x-x,r.z-z)<.24))continue;
  const rx=.095+.105*noise(p.seed,77+j),height=.10+.13*noise(p.seed,88+j);
  stones.push({x,y:q.ground-.012,z,rx,rz:rx*(.73+.35*noise(p.seed,j)),height,angle:a,micro:true,color:0x6d7961});
 }
 return stones;
}
export function mountRiparian(scene,rows,soft,name='riparian',pebbles=[]){
 if(!rows.length)return null;
 const group=new T.Group();group.name=name;group.userData.riparian=rows;group.userData.pebbles=pebbles;group.userData.inkForm=1;
 for(const [part,data] of Object.entries(riparianGeometry(rows,soft))){
  if(!data.p.length)continue;
  const mesh=new T.Mesh(geometryFor(data),paletteMesh);
  mesh.name=part;mesh.receiveShadow=true;group.add(mesh);
 }
 if(pebbles.length){
  const stones=meshData();
  for(const p of pebbles)appendWeatheredStone(stones,{...p,color:col(p.color)});
  const mesh=new T.Mesh(geometryFor(stones),paletteMesh);mesh.name='rounded-bank-pebbles';mesh.receiveShadow=true;group.add(mesh);
 }
 scene.add(group);return group;
}
