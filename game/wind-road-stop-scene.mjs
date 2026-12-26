import {windPaintedPlants} from './wind-painted-plants.mjs?v=natureAir1';
// Lightweight permanent roadside sites, in the existing continuous scene.
// Only the same approved village actor bases are loaded, on approach.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,appendWeatheredStone} from './ink-props.mjs?v=rockPaint1';
import {rockPaintMaterial} from './rock-paint.mjs?v=rockPaint1';
import {lakeCarpentry} from './architecture.mjs';
import {celMaterial} from './toon.mjs';
import {createForegroundClearance} from './foreground-clearance.mjs?v=foregroundUnity1';
import {WIND_STOPS,stopBlocks,roadResidentFacing} from './wind-road-stops.mjs?v=roadNpcFacing1';
import {windFloor,windTerrain} from './wind-field-model.mjs?v=natureAir1';
const color=n=>new T.Color(n),quad=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k)};
const wood=celMaterial({vertexColors:true,side:T.DoubleSide});
const mesh=(g,name)=>{const o=new T.Mesh(geometryFor(g),wood);o.name=name;return o;};
function box(g,x,y,z,w,h,d,col){
 const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],c=[x+w/2,y,z+d/2],e=[x-w/2,y,z+d/2],A=[a[0],y+h,a[2]],B=[b[0],y+h,b[2]],D=[c[0],y+h,c[2]],E=[e[0],y+h,e[2]];
 for(const [n,m,k,l,f] of [[A,E,D,B,1.07],[a,b,B,A,.77],[b,c,D,B,.90],[c,e,E,D,.97],[e,a,A,E,.85]])quad(g,n,m,k,l,color(col).multiplyScalar(f));
}
const floor=(x,z)=>windFloor({x,z});
function rail(g,a,b){
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.88);
 let prev=null;
 for(let i=0;i<=n;i++){
  const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n,y=floor(x,z);
  box(g,x,y-.03,z,.115,.62,.115,0x755b41);box(g,x,y+.57,z,.15,.055,.15,0xaa8860);
  if(prev){const [X,Y,Z]=prev;for(let k=0;k<4;k++){
   const t=k/4,u=(k+1)/4,pt=v=>[X+(x-X)*v,Y+(y-Y)*v+.44-.095*Math.sin(Math.PI*v),Z+(z-Z)*v];
   const c=pt(t),d=pt(u),w=.025;
   quad(g,[c[0],c[1]-w,c[2]],[d[0],d[1]-w,d[2]],[d[0],d[1]+w,d[2]],[c[0],c[1]+w,c[2]],color(0xc2a97b));
   quad(g,[c[0]-w,c[1],c[2]-w],[d[0]-w,d[1],d[2]-w],[d[0]+w,d[1],d[2]+w],[c[0]+w,c[1],c[2]+w],color(0xb49b6c));
  }}
  prev=[x,y,z];
 }
}
function stone(g,x,z,r,height,rz,c=0x878778){
 appendWeatheredStone(g,{x,y:floor(x,z)-.10,z,rx:r,height,rz,angle:.2,color:color(c)});
}
function greenery(g,x,z,seed=0){
 const y=floor(x,z)-.025,beforeAll=g.p.length;
 for(let i=0;i<6;i++){
  const a=i*2.399+seed,h=.16+.11*Math.sin(i*2.2+seed)**2,dx=Math.cos(a),dz=Math.sin(a),mid=[x+dx*h*.55,y+h*.5,z+dz*h*.55],tip=[x+dx*h,y+h*.8,z+dz*h],c=color([0x829451,0x617e4c,0xa1a76a][i%3]);
  face(g,[x,y,z],[mid[0]+dz*.055,mid[1],mid[2]-dx*.055],tip,c);
  face(g,[x,y,z],tip,[mid[0]-dz*.055,mid[1],mid[2]+dx*.055],c.clone().multiplyScalar(.83));
 }
 g.anchors??=[];for(let i=beforeAll;i<g.p.length;i+=3)g.anchors.push(x,y,z,.32);
}
function landscaping(root,s,wind,herbs){
 const g=meshData(),rocks=meshData();
 const patches=[];
 for(const b of s.solids.filter(q=>/rock|boulder/.test(q.id))){
  stone(rocks,b.x,b.z,b.w*.5,b.id.includes('boulder')?1.17:.64,b.d*.5);
  for(let i=0;i<5;i++){const a=i*1.7,x=b.x+Math.cos(a)*b.w*.66,z=b.z+Math.sin(a)*b.d*.78;greenery(g,x,z,i);}
 }
 if(s.id==='sea-overlook')for(const [x,z] of [[181.8,153.2],[182.45,154.4],[182.4,156.2],[180.0,156.8]])greenery(g,x,z,x);
 if(s.id==='ridge-teahouse')for(const [x,z] of [[190.7,135.2],[190.5,136.7],[196.4,135.7],[196.1,140.1],[192.5,140.8]])greenery(g,x,z,z);
 if(s.id==='bridge-monument')for(const [x,z] of [[189.8,101.5],[190.0,104.1],[191.3,101.0]])greenery(g,x,z,x);
 // Place the denser roadside detail around the outside of the existing
 // terrace, not around door thresholds, dialogue spots or walkable lanes.
 if(herbs){
  const beds=s.id==='ridge-teahouse'?[[190.4,134.7],[190.7,136.8],[196.4,135.7],[196.3,140.7],[192.7,141.5],[188.6,140.4],[186.35,135.8],[187.0,140.0],[188.7,135.2],[194.1,141.8],[197.3,137.0]]:
   s.id==='sea-overlook'?[[179.4,152.2],[182.6,153.4],[182.5,156.2],[179.6,156.9]]:[[189.0,101.3],[190.0,104.9],[191.6,100.9],[188.9,105.5]];
  for(let k=1;k<s.path.length;k++){
   const a=s.path[k-1],b=s.path[k],u=b.x-a.x,v=b.z-a.z,L=Math.hypot(u,v);
   for(let d=.9;d<L-.25;d+=1.18)for(const side of [-1,1]){
    const off=1.62+.23*Math.sin(d*3+k);
    beds.push([a.x+u*d/L-v/L*off*side,a.z+v*d/L+u/L*off*side]);
   }
  }
  for(const [i,[cx,cz]] of beds.entries())for(let j=0;j<7;j++){
   const a=j*2.39996+i*.74,r=.22+.67*Math.sqrt((j+.5)/7),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,t=windTerrain(x,z);
   if(t.kind!=='land'||t.shore<.65||t.road<1.22||stopBlocks({x,z},.23))continue;
   const h=.39+.38*Math.sin(j*1.79+i)**2;
   patches.push({x,z,y:floor(x,z)-.018,h,kind:['fern','susuki','sorrel','shrub'][j%4],seed:a});
  }
  const o=windPaintedPlants(patches,herbs,wind,'wind-stop-painted-plants-'+s.id,84);if(o)root.add(o);
 }
 if(rocks.p.length){const o=new T.Mesh(geometryFor(rocks),rockPaintMaterial());o.name='wind-stop-weathered-rock-'+s.id;root.add(o);}
 if(g.p.length){const o=mesh(g,'wind-stop-natural-detail-'+s.id);o.material=wood.clone();wind?.grass(o,g.anchors);root.add(o);}
 // Shallow embedded stepping stones along the established branch path;
 // each vertex follows the real triangle-sampled terrain.
 const path=meshData();
 for(let j=1;j<s.path.length;j++){
  const a=s.path[j-1],b=s.path[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  for(let i=1;i<len/.65;i++){
   const t=i*.65/len,x=a.x+dx*t,z=a.z+dz*t,rad=.18+.045*Math.sin(i*2.4)**2;
   const points=Array.from({length:6},(_,k)=>{const th=k*Math.PI/3,xx=x+Math.cos(th)*rad,zz=z+Math.sin(th)*rad*.73;return [xx,floor(xx,zz)+.019,zz];});
   const center=[x,floor(x,z)+.027,z],col=color([0x969584,0xa2a18a,0x888c7a][i%3]);
   for(let k=0;k<6;k++)face(path,center,points[k],points[(k+1)%6],col.clone().multiplyScalar(.92+k*.018));
  }
 }
 if(path.p.length)root.add(mesh(path,'wind-stop-stepping-stones-'+s.id));
}
function chest(root){
 const at=WIND_STOPS[0].solids[0],x=at.x,z=at.z,y=floor(x,z);
 const g=meshData();box(g,x,y-.015,z,.76,.34,.49,0x81583b);box(g,x,y+.27,z,.79,.05,.51,0x553d30);
 box(g,x,y+.025,z,.70,.045,.45,0x392d24);
 for(const dx of [-.31,.31])box(g,x+dx,y+.01,z+.255,.055,.30,.026,0x66503d);
 box(g,x,y+.18,z+.262,.12,.11,.03,0xc8a360);
 root.add(mesh(g,'wind-cape-chest'));
 const lidData=meshData();
 // hinge is behind the chest; rotate the actual lid back with the save bit
 for(let i=0;i<5;i++){
  const Z=(i+.5)*.54/5,h=.075+.075*Math.sin(Math.PI*(i+.5)/5);
  box(lidData,0,0,Z,.79,h,.54/5+.006,0x9b6e43+i%2*0x070301);
 }
 for(const X of [-.31,.31])box(lidData,X,.035,.27,.05,.105,.56,0x69523a);
 const lid=mesh(lidData,'wind-cape-chest-lid');
 lid.position.set(x,y+.315,z-.263);root.add(lid);return lid;
}
function pottery(g,x,z,w,h,bottom=floor(x,z),col=0x88725c){
 const rings=[[0,.63],[.10,.85],[.45,1],[.88,.75],[1,.85]];
 for(let j=1;j<rings.length;j++)for(let i=0;i<10;i++){
  const t=i*Math.PI/5,u=(i+1)*Math.PI/5,at=(q,a)=>[x+Math.cos(a)*q[1]*w,bottom+q[0]*h,z+Math.sin(a)*q[1]*w];
  quad(g,at(rings[j-1],t),at(rings[j-1],u),at(rings[j],u),at(rings[j],t),color(col).multiplyScalar(.84+.19*Math.sin(i*1.7)**2));
 }
 box(g,x,bottom+h-.025,z,w*.89,.026,w*.89,0x51443a);
}
function teaHouse(root){
 const o=WIND_STOPS[1].solids[0],x=o.x,z=o.z,y=floor(x,z),g=meshData();
 let low=y;for(const a of [-1,1])for(const b of [-1,1])low=Math.min(low,floor(x+a*o.w/2,z+b*o.d/2));
 box(g,x,low-.09,z,o.w+.13,y-low+.14,o.d+.14,0x918776);
 lakeCarpentry(g,{x,y:y+.055,z,w:o.w,d:o.d,h:1.95,id:'tea',detailed:true,exterior:true});
 const shop=mesh(g,'wind-tea-house');root.add(shop);
 // Raised sill and open-air counter are beside the building, not on the
 // main street. The cloth is a real folded geometry in the same object.
 const a=meshData(),front=z+o.d/2+.12;
 for(let i=0;i<3;i++){const X=x+.72+i*.26-.26;
  for(let k=0;k<3;k++){const u=k/3,v=(k+1)/3;quad(a,[X-.13,y+1.64-u*.43,front+.06*Math.sin(u*3+i)],[X+.13,y+1.64-u*.43,front+.06*Math.sin(u*3+i+.8)],[X+.13,y+1.64-v*.43,front+.06*Math.sin(v*3+i+.8)],[X-.13,y+1.64-v*.43,front+.06*Math.sin(v*3+i)],color(i%2?0x4d7489:0x3f637a));}}
 const attachments=mesh(a,'wind-tea-noren');root.add(attachments);
 const furniture=meshData(),bench=WIND_STOPS[1].solids[1],table=WIND_STOPS[1].solids[2];
 const by=floor(bench.x,bench.z),ty=floor(table.x,table.z);
 for(const xx of [-.49,.49])for(const zz of [-.14,.14])box(furniture,bench.x+xx,by-.03,bench.z+zz,.09,.43,.09,0x73583d);
 box(furniture,bench.x,by+.39,bench.z,bench.w,.12,bench.d,0x9d3e34);
 box(furniture,table.x,ty-.025,table.z,.15,.58,.15,0x77583b);box(furniture,table.x,ty+.54,table.z,table.w,.105,table.d,0x9a7750);
 pottery(furniture,table.x-.14,table.z,.105,.19,ty+.65,0x373735);
 pottery(furniture,table.x+.15,table.z+.12,.047,.075,ty+.65,0xb5b5a3);
 pottery(furniture,x-1.30,z+1.34,.17,.42,undefined,0x776655);
 root.add(mesh(furniture,'wind-tea-furniture'));
 return [shop,attachments];
}
function monument(root){
 const s=WIND_STOPS[2].solids[0],x=s.x,z=s.z,y=floor(x,z),g=meshData(),stoneGeo=meshData();
 box(g,x,y-.03,z,1.08,.13,.68,0x89847a);
 appendWeatheredStone(stoneGeo,{x,y:y+.075,z,rx:.43,height:1.40,rz:.25,angle:0,color:color(0x91928a)});
 const slab=new T.Mesh(geometryFor(stoneGeo),rockPaintMaterial());slab.name='wind-bridge-monument-stone';
 slab.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1),0,2);
 const surface=(X,Y)=>{ray.ray.origin.set(X,Y,z+1);const h=ray.intersectObject(slab,false)[0];return h?[X,Y,h.point.z+.006]:null;};
 // Two-petal impression in the exposed face, modest rather than glowing.
 // The outline consists of dark incised-looking facets on the stone surface.
 for(let k=0;k<2;k++)for(let i=0;i<11;i++){
  const at=t=>{const a=t*Math.PI*2;return surface(x+(k?1:-1)*(.08+.072*Math.cos(a))+.034*Math.sin(a),y+.75+.125*Math.sin(a))};
  const a=at(i/11),b=at((i+1)/11);if(!a||!b)continue;quad(g,[a[0]-.009,a[1],a[2]],[b[0]-.009,b[1],b[2]],[b[0]+.009,b[1],b[2]],[a[0]+.009,a[1],a[2]],color(0x66665f));
 }
 root.add(slab,mesh(g,'wind-bridge-monument'));
}
const modelCache=new Map();
function actorModel(n){
 const key=n.asset;if(!modelCache.has(key))modelCache.set(key,import('./lake-residents.mjs?v=lakeDoorSpace1').then(m=>m.loadLakeResidentModel(n,true)).catch(e=>{console.warn('Roadside resident',n.id,e);return null;}));
 return modelCache.get(key);
}
export function mountWindRoadStops(scene,soft,{ox=0,oz=0,wind=null}={}){
 const parent=new T.Group();parent.name='wind-road-stops';parent.position.set(ox,0,oz);scene.add(parent);
 const rows=WIND_STOPS.map(s=>{
  const root=new T.Group();root.name='wind-stop-'+s.id;parent.add(root);
  let lid=null,fade=()=>{};
  if(s.id==='sea-overlook'){
   const g=meshData();
   rail(g,[183.1,154.05],[183.1,156.55]);rail(g,[180.45,156.55],[183.1,156.55]);
   const r=mesh(g,'wind-cape-railing');root.add(r);lid=chest(root);
  }else if(s.id==='ridge-teahouse'){
   const [house,noren]=teaHouse(root);
   fade=createForegroundClearance([house],{soft,attachments:new Map([[house,noren]])});
  }else monument(root);
  landscaping(root,s,wind,scene.userData.regionalHerbAtlas);
  return {s,root,lid,fade,people:s.people.map(n=>({n,loaded:false,o:null}))};
 });
 const positions=new Map(WIND_STOPS.flatMap(s=>s.people.map(n=>[n.id,{...n,x:n.x+ox,z:n.z+oz}])));
 const setHandled=ids=>{for(const {lid} of rows)if(lid)lid.rotation.x=ids?.includes('wind-cape-chest')?-1.15:0;};
 function update(t,hero,cam,height){
  if(!hero)return;
  for(const row of rows){
   const {s,root,fade}=row,d=Math.hypot(hero.x-s.x-ox,hero.z-s.z-oz),visible=d<53;
   root.visible=visible;
   if(d<22&&typeof document!=='undefined')for(const a of row.people){
    if(a.loaded)continue;a.loaded=true;
    void actorModel(a.n).then(async data=>{
     if(!data)return;
     const {celActor}=await import('./character-cel.mjs?v=contactGrade1');
     const {n}=a,o=celActor(data.geometry.clone(),3,soft,null,data.texture);
     const y=floor(n.x,n.z);o.position.set(n.x,y,n.z);o.rotation.y=n.yaw;o.name=n.id;
     if(n.hat){
      const cap=new T.Mesh(new T.ConeGeometry(.30,.18,16),celMaterial({color:0xb59a62,side:T.DoubleSide}));
      cap.position.y=data.geometry.boundingBox.max.y+.035;cap.name='traveler-straw-hat';o.add(cap);
     }
     root.add(o);a.o=o;
    }).catch(e=>console.warn(e));
   }
   for(const a of row.people)if(a.o)a.o.visible=Math.hypot(hero.x-a.n.x-ox,hero.z-a.n.z-oz)<19;
   if(visible)fade(t,cam,[hero],height);
  }
 }
 function faceConversation(hero,partner,dt,reduce){
  for(const row of rows)for(const a of row.people)if(a.o?.visible)
   a.o.rotation.y=roadResidentFacing(a.o.rotation.y,a.n,hero,partner,ox,oz,dt,reduce);
 }
 const facingSnapshot=()=>Object.fromEntries(rows.flatMap(row=>row.people.filter(a=>a.o).map(a=>[a.n.id,{yaw:a.o.rotation.y,home:a.n.yaw,x:a.n.x+ox,z:a.n.z+oz}])));
 return {setHandled,update,positions,faceConversation,facingSnapshot,readyCount:()=>rows.reduce((n,row)=>n+row.people.filter(a=>a.o).length,0)};
}
