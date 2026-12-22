import * as T from './assets/three.mjs';
import {meshData,face,geometryFor,inkRockLibrary,placeLibrary} from './ink-props.mjs';
import {inkTreeLibrary} from './ink-world.mjs?v=treeFacing1';
import {regionalWoodland} from './sawane-regional-tree.mjs?v=treeFacing1';
import {addRegionalUnderstory} from './sawane-regional-planting.mjs?v=sawaneRegions1';
import {groundFinishMaterial} from './sawane-ground-finish.mjs?v=sawaneGround1';
import {lakeCarpentry} from './architecture.mjs?v=lakeArmory1';
import {placeShopSigns} from './shop-signs.mjs?v=earthChapter1';
import {celMaterial} from './toon.mjs';
import {celActor} from './character-cel.mjs?v=lakeSurface1';
import {loadLakeResidentModel} from './lake-residents.mjs?v=lakeDoorSpace1';
import {buildObstacleIndex} from './walk-obstacles.mjs';
import {mountFlowerBond} from './flower-bond.mjs?v=mizuchiBoss1';
import {createEarthGuardian} from './earth-guardian-3d.mjs?v=earthChapter1';
import {earthBounds,earthTerrain,earthWalkable,EARTH_HOUSES,EARTH_RESIDENTS,WORKSHOPS,KILN,CLAY_GATE,GUARDIAN_AT,CLAY_SITE,CLAY_TRACE,crackDist,crackCenter,crackHalf} from './earth-journey.mjs?v=earthChapter1';
const C=x=>new T.Color(x),clamp=x=>Math.min(1,Math.max(0,x));
const hash=(i,j)=>{const v=Math.sin(i*73.62+j*19.87)*43758.545;return v-Math.floor(v);};
const quad=(m,a,b,c,d,k)=>{face(m,a,b,c,k);face(m,a,c,d,k);};
const painted=celMaterial({vertexColors:true,side:T.DoubleSide});
const wood=celMaterial({color:0x745333}),dark=celMaterial({color:0x453326}),brick=celMaterial({color:0xb37750});
function box(g,x,y,z,w,h,d,color){
 const [l,r,b,f,H]=[x-w/2,x+w/2,z-d/2,z+d/2,y+h],c=C(color),p=[[l,y,b],[r,y,b],[r,y,f],[l,y,f],[l,H,b],[r,H,b],[r,H,f],[l,H,f]];
 for(const [a,b,e,f,k] of [[4,7,6,5,1.06],[0,1,5,4,.73],[1,2,6,5,.83],[2,3,7,6,1],[3,0,4,7,.9]])quad(g,p[a],p[b],p[e],p[f],c.clone().multiplyScalar(k));
}
const add=(scene,g,name,material=painted)=>{const o=new T.Mesh(geometryFor(g),material);o.name=name;scene.add(o);return o;};
function meshGround(zone,soft,restored){
 const b=earthBounds(zone),step=soft?.65:.42,n=Math.ceil((b.e-b.w+20)/step),m=Math.ceil((b.s-b.n+15)/step),origin=[b.w-10,b.n-8],g=meshData(),mix=[];
 const nodes=Array.from({length:m+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
  const x=origin[0]+i*step,z=origin[1]+j*step,t=earthTerrain(zone,x,z,restored);
  const broad=.5+.24*Math.sin(x*.47+z*.38)+.14*Math.cos(z*.78-x*.55),path=1-clamp((t.path-.8)/1.12);
  let c=zone==='clay'?C(0x73533e).lerp(C(0x9d7658),broad*.65):C(0x839250).lerp(C(0x9ba65e),broad*.78);
  c.lerp(C(zone==='clay'?0x84664d:0xc49e6f),path*.86);
  c.lerp(C(zone==='clay'?0x49352d:0xb17a4e),clamp(t.wall/4.2)*.82);
  c.lerp(C(0x392923),t.crack);
  if(zone==='earth'&&!restored){
   const dd=crackDist(x,z);
   if(dd<.42&&dd>-.57)c.lerp(C(0x9c5237),clamp((.42-dd)/.57)*.84);
  }
  if(zone==='clay'){
   const seam=.5+.5*Math.sin(t.y*5.2+x*.48+z*.31);
   c.lerp(C(0x735244),clamp(t.wall/3.1)*(.15+.25*seam));
   const light=Math.max(...[6.7,1.7,-7].map(v=>Math.exp(-(((Math.abs(x)-4.1)/3.5)**2+((z-v)/4.0)**2))));
   c.multiplyScalar(.70+.30*light);
  }
  c.multiplyScalar(.96+.08*Math.sin(x*2.18+z*1.91));
  return {p:[x,t.y,z],c,m:Math.max(path,zone==='clay'?.82:0,t.crack)};
 }));
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const [a,b,c,d]=[nodes[j][i],nodes[j][i+1],nodes[j+1][i+1],nodes[j+1][i]];
  for(const q of [[a,c,b],[a,d,c]])for(const t of q){g.p.push(...t.p);g.c.push(t.c.r,t.c.g,t.c.b);mix.push(t.m);}
 }
 const geom=geometryFor(g);geom.setAttribute('soilPaint',new T.Float32BufferAttribute(mix,1));
 const o=new T.Mesh(geom,groundFinishMaterial());o.name=restored?'earth-healed-terrain':'earth-broken-terrain';
 // Accurate face interpolation gives every visible foot and prop the same grade.
 const height=(x,z)=>{const i=Math.max(0,Math.min(n-1,Math.floor((x-origin[0])/step))),j=Math.max(0,Math.min(m-1,Math.floor((z-origin[1])/step))),u=clamp((x-origin[0]-i*step)/step),v=clamp((z-origin[1]-j*step)/step);
  const [a,b,c,d]=[nodes[j][i],nodes[j][i+1],nodes[j+1][i+1],nodes[j+1][i]].map(q=>q.p[1]);return u>=v?a*(1-u)+b*(u-v)+c*v:a*(1-v)+d*(v-u)+c*u;};
 return {o,height};
}
function mountPots(scene,placements,soft){
 const profiles=[
 [[.14,0],[.25,.09],[.29,.23],[.23,.41],[.16,.48],[.17,.51],[.13,.51],[.105,.45],[.17,.39],[.23,.22],[.12,.05]],
 [[.08,0],[.17,.05],[.31,.18],[.34,.26],[.30,.28],[.28,.24],[.20,.13],[.09,.045]],
 [[.09,0],[.14,.04],[.16,.30],[.13,.34],[.10,.34],[.10,.07]]];
 for(let k=0;k<profiles.length;k++){
  const group=placements.filter(p=>p.kind===k);if(!group.length)continue;
  const g=new T.LatheGeometry(profiles[k].map(([x,y])=>new T.Vector2(x,y)),soft?12:20);
  const m=celMaterial({color:0xffffff,side:T.DoubleSide});
  const o=new T.InstancedMesh(g,m,group.length),p=new T.Object3D();
  group.forEach((a,i)=>{p.position.set(a.x,a.y,a.z);p.scale.setScalar(a.s);p.rotation.y=i*.81;p.updateMatrix();o.setMatrixAt(i,p.matrix);o.setColorAt(i,C([0xa35f3d,0xbc8558,0xd9b78a,0x96784f,0x8c9e83][(a.tint%5+5)%5]));});o.name='pottery-fired-clay-'+k;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;scene.add(o);
 }
}
function kilnShell(scene,h,g,solids){
 const {x,z,w,d}=KILN;
 // Three small climbing firing chambers, clay-brick arch with real hollow ends.
 for(let i=0;i<3;i++){
  const X=x,Z=z-i*1.46,Y=h(X,Z)+i*.13+.06,R=1.13,H=1.18,depth=1.57,body=meshData();
  for(let j=0;j<15;j++){
   const a=j*Math.PI/15,b=(j+1)*Math.PI/15;
   const point=(theta,r,zz)=>[X+Math.cos(theta)*r,Y+Math.sin(theta)*r*1.06,zz];
   const k=C([0xa05c41,0xbd7950,0xb36c48,0x9e6249][(i+j)%4]);
   quad(body,point(a,R,Z-depth/2),point(b,R,Z-depth/2),point(b,R,Z+depth/2),point(a,R,Z+depth/2),k);
   quad(body,point(a,R,Z+depth/2),point(b,R,Z+depth/2),point(b,R-.21,Z+depth/2),point(a,R-.21,Z+depth/2),k.clone().multiplyScalar(.87));
   const col=C(0x72503a);quad(body,point(a,R-.21,Z+depth/2),point(b,R-.21,Z+depth/2),point(b,R-.21,Z-depth/2),point(a,R-.21,Z-depth/2),col);
  }
  // Dark back chamber, opening stays visually deep.
  box(body,X,Y-.03,Z-depth/2-.045,1.93,1.0,.13,0x584131);add(scene,body,'climbing-kiln-chamber-'+i);
  box(g,X-1.13,Y-.10,Z,.19,.19,depth+.12,0x80735d);box(g,X+1.13,Y-.10,Z,.19,.19,depth+.12,0x80735d);
  for(let row=0;row<3;row++)for(let j=0;j<6;j++){const a=row*.32+.30,b=j/5*1.94-.97;box(g,X+b,Y-.10+a,Z+depth/2+.02,.28,.11,.07,0x975b40);}
  solids.push({x:X,z:Z,rx:1.20,rz:.83});
 }
 const Y=h(x,z-3.5);
 box(g,x,Y,z-3.7,.64,2.72,.68,0x8a5542);
 for(let i=0;i<9;i++)box(g,x,Y+i*.29,z-3.7,.68,.065,.72,0x714839);
 box(g,x,Y+2.71,z-3.7,.82,.12,.84,0x6a4938);
 return {x,y:Y+2.86,z:z-3.7};
}
function shed(scene,g,p,h,pots,solids){
 const y=h(p.x,p.z),f=p.z+p.d/2,b=p.z-p.d/2,l=p.x-p.w/2,r=p.x+p.w/2,e=y+p.h;
 for(const x of [l+.11,r-.11])for(const z of [b+.12,f-.12]){box(g,x,y,z,.13,p.h,.13,0x634630);}
 box(g,p.x,y,b+.04,p.w,p.h,.14,0x9f8058);
 for(let j=0;j<7;j++)box(g,p.x,y+.12+j*.19,b+.13,p.w-.16,.08,.14,0x70563b);
 for(const side of [-1,1]){
  const X=side<0?l-.32:r+.32,R=e+p.w*.20;
  for(let j=0;j<7;j++){
   const z=b-.36+(p.d+.72)*j/7,zz=b-.36+(p.d+.72)*(j+1)/7;
   quad(g,[p.x,R,z],[X,e, z],[X,e,zz],[p.x,R,zz],C([0x6e6857,0x777160,0x5b5a50][j%3]));
  }
 }
 box(g,p.x,y+.37,b+.64,p.w-.40,.10,.56,0x845c3f);box(g,p.x,y+.98,b+.64,p.w-.40,.10,.56,0x845c3f);
 for(let j=0;j<7;j++)for(let level=0;level<2;level++)pots.push({x:l+.37+j*(p.w-.74)/6,y:y+.48+level*.61,z:b+.61,s:.74+hash(j,level)*.30,kind:(j+level)%3,tint:j+level});
 solids.push({x:p.x,z:b+.56,rx:p.w/2-.08,rz:.48});
 for(const x of [l+.11,r-.11])for(const z of [b+.12,f-.12])solids.push({x,z,rx:.10,rz:.10});
}
export function buildEarthScene(scene,zone,soft=false,ink=true){
 let restored=false;const broken=meshGround(zone,soft,false),healed=zone==='earth'?meshGround(zone,soft,true):broken;
 scene.add(broken.o);if(healed!==broken){healed.o.visible=false;scene.add(healed.o);}
 const height=(x,z)=>(restored?healed:broken).height(x,z),g=meshData(),solids=[],pots=[],trees=[],rocks=[],people=[];
 const cave=zone==='clay',village=zone==='earth';
 scene.background=C(cave?0x544237:0xd7e0ca);scene.fog=new T.FogExp2(cave?0x59473b:0xd7e0ca,cave?.032:.015);
 scene.add(new T.HemisphereLight(cave?0xffdfb5:0xfff1d0,cave?0x493526:0x657551,cave?.84:1.22));
 const sun=new T.DirectionalLight(cave?0xffca8e:0xffe6b5,cave?.62:1.42);sun.position.set(-17,28,21);scene.add(sun);
 let signUpdate=null,chimney=null,guardian=null,bond=null,clayBefore=null,clayAfter=null,rumble=null,fissureTrim=null;
 if(village){
  // Exposed jagged rock strata and branching cracks share the sampled broken
  // floor. They disappear together with the actual depressed ground.
  const trim=meshData(),brokenHeight=broken.height;
  const pt=(x,z)=>[x,brokenHeight(x,z)+.028,z];
  for(let i=0;i<100;i++){
   const x=-18+i*.36,xx=x+.36;
   for(const sign of [-1,1]){
    const rz=(x,k)=>crackCenter(x)+sign*(crackHalf(x)+k);
    for(const [a,b,col] of [[-.54,-.21,0x643826],[-.21,.02,0x99573c],[.02,.22,0x86503a],[.22,.34,0x654235]]){
     const k=C(col).multiplyScalar(.87+.20*hash(i,sign+5));
     quad(trim,pt(x,rz(x,a)),pt(xx,rz(xx,a)),pt(xx,rz(xx,b)),pt(x,rz(x,b)),k);
    }
    if(i%7===2){
     const z=rz(x,.31),m=z+sign*(.47+hash(i,90)*.49),e=m+sign*(.15+hash(i,91)*.52);
     const dx=(hash(i,92)-.5)*.85,k=C(0x654335);
     quad(trim,pt(x-.055,z),pt(x+.055,z),pt(x+dx+.037,m),pt(x+dx-.037,m),k);
     face(trim,pt(x+dx-.037,m),pt(x+dx+.037,m),pt(x+dx+.25,e),k);
    }
   }
  }
  fissureTrim=add(scene,trim,'exposed-fissure-rock-and-branching-cracks',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  const frontage=[];
  for(const p of EARTH_HOUSES){const y=height(p.x,p.z);lakeCarpentry(g,{...p,y,detailed:true,exterior:true});
   frontage.push({kind:p.id,x:p.x,eaves:y+p.h,wallFront:p.z+p.d/2+.075});
   solids.push({x:p.x,z:p.z-.17,rx:p.w*.59,rz:p.d*.44});
   // Grounded threshold and steps, open approach from the lane.
   box(g,p.door.x,y-.055,p.door.front+.21,.98,.065,.37,0xa79b80);
   for(const side of [-1,1])solids.push({x:p.door.x+side*.55,z:p.door.front-.10,rx:.13,rz:.31});
  }
  signUpdate=placeShopSigns(scene,frontage);
  for(const p of WORKSHOPS)shed(scene,g,p,height,pots,solids);
  chimney=kilnShell(scene,height,g,solids);
  // Drying tables, clay tubs and rows of distinct jars, away from paths.
  for(const [x,z] of [[3.1,-2.6],[6.5,-2.6],[-5.5,-13.2],[5.2,-7.9],[7.0,-5.4],[11.1,-4.65]]){
   const y=height(x,z);box(g,x,y+.33,z,1.58,.095,.58,0x88603c);
   for(const a of [-.65,.65])for(const b of [-.23,.23])box(g,x+a,y,z+b,.108,.40,.11,0x5d412e);
   for(let j=0;j<5;j++)pots.push({x:x-.63+j*.31,y:y+.435,z,s:.59+hash(j,z)*.34,kind:j%3,tint:j+Math.round(x)});
   solids.push({x,z,rx:.80,rz:.32});
  }
  for(let j=0;j<15;j++){
   const x=3.4+hash(j,1)*3.0,z=-.15-hash(j,3)*.90,y=height(x,z);
   pots.push({x,y,z,kind:j%3,s:.77+hash(j,5)*.64,tint:j});
   solids.push({x,z,rx:.23,rz:.23});
  }
  // Mine entrance: red clay cliff and open dark mouth on the walking path.
  const {x,z}=CLAY_GATE,Y=height(x,z),mine=meshData();
  for(let i=0;i<28;i++){
   const a=i/27*Math.PI,X=x+Math.cos(a)*2.35,Z=z-.94+.18*Math.sin(i*2.4),H=Y+Math.sin(a)*3.18;
   const b=(i+1)/27*Math.PI,XX=x+Math.cos(b)*2.35,HH=Y+Math.sin(b)*3.18;
   if(i<27)quad(mine,[X,H,Z],[XX,HH,Z],[x+Math.cos(b)*1.10,Y+Math.sin(b)*1.72,z-.68],[x+Math.cos(a)*1.10,Y+Math.sin(a)*1.72,z-.68],C([0x9e6948,0xb77a50,0xa66d4c][i%3]));
  }
  box(mine,x,Y-.07,z-1.08,2.1,1.82,.10,0x302820);
  for(const s of [-1,1])box(mine,x+s*1.06,Y-.06,z-.44,.21,1.98,.22,0x694930);
  box(mine,x,Y+1.79,z-.45,2.40,.22,.29,0x7d5536);add(scene,mine,'clay-mine-mouth');
  for(const s of [-1,1])solids.push({x:x+s*1.89,z:z-.75,rx:.76,rz:.66});
  // Small traditional offering shelf by the mine, not a new traversable building.
  const sx=x+3.2,sz=z-.25,sy=height(sx,sz);box(g,sx,sy,sz,.85,.29,.67,0x88836d);box(g,sx,sy+.29,sz,.58,.87,.42,0x875f3f);box(g,sx,sy+1.16,sz,.93,.15,.76,0x655542);
  pots.push({x:sx,y:sy+.31,z:sz+.34,s:.63,kind:2,tint:1});solids.push({x:sx,z:sz,rx:.45,rz:.42});
  // Occupants use the established base meshes. Pose is neutral; they look toward the player.
  if(typeof document!=='undefined')for(const p of EARTH_RESIDENTS)loadLakeResidentModel(p).then(({geometry,texture})=>{
   const model=celActor(geometry,3,soft,null,texture);model.position.set(p.x,height(p.x,p.z),p.z);model.rotation.y=p.yaw;model.name='earth-resident-'+p.id;scene.add(model);people.push({model,p});
  }).catch(e=>console.warn('earth resident',e));
  for(const p of EARTH_RESIDENTS)solids.push({x:p.x,z:p.z,rx:.23,rz:.23});
 }else if(cave){
  // Cutaway of an actual cave: rough clay seams, wooden frames, lanterns and ore baskets.
  for(const z of [6.7,1.7,-7])for(const s of [-1,1]){
   const x=s*(z===-7?5.65:4.4),y=height(x,z);
   box(g,x,y,z,.25,2.46,.28,0x65462f);solids.push({x,z,rx:.18,rz:.18});
   box(g,x+s*.47,y+2.31,z,1.20,.20,.26,0x6d4b35);
   box(g,x-s*.17,y+1.20,z+.06,.19,.30,.26,0xc69a63);
   const lamp=new T.Mesh(new T.BoxGeometry(.115,.18,.14),new T.MeshBasicMaterial({color:0xffc86b}));lamp.position.set(x-s*.21,y+1.39,z+.19);scene.add(lamp);
   const light=new T.PointLight(0xffb765,5,6.2,1.65);light.position.set(x-s*.42,y+1.60,z+.26);scene.add(light);
  }
  // Larger walls and clay strata frame the chamber; no beam crosses the hero.
  for(let i=0;i<24;i++){
   const z= -14.1+(i%12)*2.25,x=(i<12?-1:1)*(7.0+.28*Math.sin(i*2.4)),y=height(x,z),s=1.05+hash(i,73)*.68;
   rocks.push({kind:'bank',x,z,y:y-.86,sx:s*1.10,sy:1.65+s*.48,sz:s*1.15,angle:i*.8,tone:.65});
   if(earthWalkable(zone,x,z,.18,true))solids.push({x,z,rx:s*.72,rz:s*.67});
  }
  for(let i=0;i<5;i++){
   const x=-5.3+i*2.65,z=-14.1,y=height(x,z);
   rocks.push({kind:'bank',x,z,y:y-.55,sx:1.65,sy:2.35,sz:1.4,angle:i*.73,tone:.65});
  }
  // Pebble patches and broken clay surfaces add texture without blocking paths.
  const gr=meshData();
  for(let i=0;i<135;i++){
   const x=-7+14*hash(i,65),z=-13+24*hash(i,66);if(earthTerrain(zone,x,z,true).wall>2)continue;
   const s=.06+.23*hash(i,69)**2, y=height(x,z)+.014, c=C([0x86634e,0x9d7556,0x655044][i%3]);
   const a=hash(i,68)*6.28;face(gr,[x,y,z],[x+s*Math.cos(a),y+.025,z+s*Math.sin(a)],[x+s*.55*Math.cos(a+2),y,z+s*.55*Math.sin(a+2)],c);
  }
  add(scene,gr,'cave-clay-shards',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  for(let j=0;j<18;j++){const z=5.5-j*.91,x=(j%2?-1:1)*(4.9+hash(j,3)*1.1),y=height(x,z),s=.48+hash(j,6)*.74;rocks.push({kind:'bank',x,z,y:y-.16,sx:s,sy:s*.85,sz:s*.7,angle:j*.6,tone:.80});solids.push({x,z,rx:s*.55,rz:s*.48});}
  // Exposed clay seam and excavation tools. Before the bond the vein is
  // hard grey-brown stone; afterwards visible soft terracotta returns.
  const hard=meshData(),softClay=meshData(),S=CLAY_SITE,X=S.x-1.0,Z=S.z,Y=height(X,Z);
  for(let i=0;i<18;i++){const x=X+(hash(i,50)-.5)*.87,z=Z+(hash(i,51)-.5)*1.8,y=height(x,z),w=.27+hash(i,52)*.41,h=.20+hash(i,53)*.40;
   box(hard,x,y,z,w,h,w*.76,[0x66594e,0x817065,0x716157][i%3]);
   box(softClay,x,y-.02,z,w*.94,h*.45,w*.84,[0xa56849,0xb77e55,0x946145][i%3]);
  }
  clayBefore=add(scene,hard,'clay-seam-hardened');clayAfter=add(scene,softClay,'clay-seam-restored');clayAfter.visible=false;
  solids.push({x:X,z:Z,rx:.58,rz:1.02});
  box(g,X+.55,Y,Z+.83,.085,.75,.085,0x825638);box(g,X+.55,Y+.70,Z+.83,.40,.075,.14,0x77776c);
  pots.push({x:X+.15,y:Y,z:Z-1.04,kind:1,s:1.2,tint:1});
  // Abandoned clay buckets and stacked terracotta at the edges of the chamber.
  for(let i=0;i<5;i++){const x=-4.6+.36*i,z=-5.8;pots.push({x,z,y:height(x,z),s:.92,kind:0,tint:1});solids.push({x,z,rx:.24,rz:.24});}
  const x=CLAY_TRACE.x,z=CLAY_TRACE.z-.35,y=height(x,z);box(g,x,y-.04,z,.67,.86,.25,0xa78969);
  // The familiar petal mark is carved as two small raised petal shapes.
  for(const s of [-1,1]){const k=C(0xe1bda0);face(g,[x+s*.03,y+.35,z+.135],[x+s*.18,y+.61,z+.136],[x+s*.13,y+.37,z+.136],k);}
  solids.push({x,z,rx:.35,rz:.16});
  guardian=createEarthGuardian({scale:.92,soft});guardian.root.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z),GUARDIAN_AT.z);scene.add(guardian.root);
  solids.push({x:GUARDIAN_AT.x,z:GUARDIAN_AT.z,rx:1.60,rz:.80});
  bond=mountFlowerBond(scene,height(GUARDIAN_AT.x,GUARDIAN_AT.z),GUARDIAN_AT);
  const rings=Array.from({length:2},(_,i)=>{const o=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:i?0xb9986c:0xe2bd80,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false}));o.rotation.x=-Math.PI/2;scene.add(o);return o;});
  rumble=(age,hero,reduce)=>{
   rings.forEach((o,i)=>{const u=(age-i*.12)/.70,vis=u>=0&&u<=1&&!!hero;o.visible=vis;if(!vis)return;
    o.position.set(GUARDIAN_AT.x,height(GUARDIAN_AT.x,GUARDIAN_AT.z)+.035+i*.013,GUARDIAN_AT.z);
    o.scale.setScalar(.48+u*7.3);o.material.opacity=(reduce?.24:.54)*Math.sin(Math.PI*u);
   });
  };
 }
 if(village){
  // Irregular worn stepping stones along the main lane: each vertex follows
  // the same triangle floor, so the stones cannot float over the grade.
  const paving=meshData();
  for(let i=0;i<86;i++){
   const z=13.3-i*.32+(hash(i,35)-.5)*.23,x=z<-6?1+(-6-z)*.27:Math.sin(z*.24)*.37;
   const X=x+(i%2?-1:1)*(.39+hash(i,32)*.55),t=earthTerrain(zone,X,z,true);
   if(t.path>1.3||crackDist(X,z)<1.0)continue;
   const r=.18+hash(i,33)*.24,c=C([0x9b8b70,0xa39275,0xa3967d,0xa89a7c][i%4]).multiplyScalar(.93+hash(i,34)*.12);
   const point=(j)=>{const a=j*Math.PI/3+r,xx=X+Math.cos(a)*r*(.84+hash(j,i)*.22),zz=z+Math.sin(a)*r*.75;return [xx,height(xx,zz)+.014,zz];};
   for(let j=0;j<6;j++)face(paving,[X,height(X,z)+.017,z],point(j),point((j+1)%6),c);
  }
  add(scene,paving,'worn-village-stepping-stones',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  addRegionalUnderstory(scene,[[-3.9,10.3,3.0,2.1,30,'flower'],[7.9,2.0,2.8,3.1,35,'fern'],[-9.3,-6.4,3.2,3.0,35,'fern'],[-2.6,-13.0,3.1,2.1,28,'flower'],[5.2,-13.1,2.6,1.5,22,'fern']],(x,z)=>{
   const t=earthTerrain(zone,x,z,true);
   if(t.path<1.75||crackDist(x,z)<1.7||solids.some(q=>Math.hypot(x-q.x,z-q.z)<Math.max(q.rx,q.rz)+.30))return null;
   return height(x,z);
  },soft);
 }
 if(g.p.length)add(scene,g,'earth-architecture-and-objects');
 mountPots(scene,pots,soft);
 if(!cave){
  const b=earthBounds(zone);
  const ridge=meshData();
  for(const [x,z,w,d,H,tint] of [[-29,-38,17,13,17,0x7b8e75],[-12,-49,19,15,24,0x82978a],[10,-48,17,15,20,0x91a293],[34,-37,20,16,21,0x7b8b72],[-34,-6,14,14,13,0x73846d]]){
   const at=(j,i)=>{const u=j/5,a=i*Math.PI*2/16,r=(1-u)*(1+.13*Math.sin(a*4+x));return [x+Math.cos(a)*w*r+u*1.5,u*H*(.92+.08*Math.sin(a*2)),z+Math.sin(a)*d*r];};
   for(let j=0;j<5;j++)for(let i=0;i<16;i++)quad(ridge,at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i),C(tint).multiplyScalar(.96+hash(i,j)*.1));
  }
  add(scene,ridge,'distant-earth-mountains',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  for(let i=0;i<(soft?110:175);i++){
   const x=b.w-7+hash(i,14)*(b.e-b.w+14),z=b.n-6+hash(i,9)*(b.s-b.n+12),t=earthTerrain(zone,x,z,true);
   if(t.path<2.55||village&&crackDist(x,z)<1.65||solids.some(p=>Math.hypot(x-p.x,z-p.z)<Math.max(p.rx,p.rz)+1.1)||village&&EARTH_HOUSES.some(p=>Math.abs(x-p.door.x)<1.1&&z>p.door.z&&z<p.door.z+6.3)||village&&Math.hypot(x-CLAY_GATE.x,z-CLAY_GATE.z)<4.1)continue;
   if(village&&Math.abs(x)<6.3&&z> -10&&z<10)continue;
   if(village&&WORKSHOPS.some(p=>Math.hypot(x-p.x,z-p.z)<3.0))continue;
   if(trees.some(p=>Math.hypot(x-p.x,z-p.z)<1.9))continue;
   const s=1.9+2.4*hash(i,6),kind=['cedar','pine','maple','cedar','amber'][i%5];
   trees.push({kind,x,z,y:height(x,z)-.055,sx:s*.85,sy:s,sz:s*.91,angle:hash(i,10)*6.28,tone:.91});if(earthWalkable(zone,x,z,.18,true))solids.push({x,z,rx:s*.10,rz:s*.10});
  }
  const group=(scene.userData.sawaneRegional?regionalWoodland(trees,scene.userData.regionalTreeAtlas,'earth-woodland',{height,boughAtlas:scene.userData.regionalBoughAtlas,volumeDistance:(x,z)=>earthTerrain(zone,x,z,true).path}):null)??placeLibrary(inkTreeLibrary(soft,true),trees,soft,'earth-woodland');
  group.userData.natureCanopies=trees;scene.add(group);
  for(let i=0;i<80;i++){const x=b.w+hash(i,22)*(b.e-b.w),z=b.n+hash(i,23)*(b.s-b.n),t=earthTerrain(zone,x,z,true);if(t.path<1.68||village&&crackDist(x,z)<1.8||solids.some(p=>Math.hypot(x-p.x,z-p.z)<Math.max(p.rx,p.rz)+.55))continue;
   const s=.22+hash(i,25)**2*.85;rocks.push({kind:i%2?'moss':'bank',x,z,y:height(x,z)-.10,sx:s,sy:s*.82,sz:s*.7,angle:hash(i,26)*6.28,tone:.90});if(s>.60)solids.push({x,z,rx:s*.64,rz:s*.5});}
 }
 if(rocks.length)scene.add(placeLibrary(inkRockLibrary(),rocks,soft,'earth-clay-rocks'));
 let smoke=[];
 if(chimney){const geometry=new T.SphereGeometry(.17,6,5);for(let i=0;i<6;i++){const m=new T.MeshBasicMaterial({color:0xaaa699,transparent:true,opacity:0,depthWrite:false});const o=new T.Mesh(geometry,m);scene.add(o);smoke.push(o);}}
 const obstacles=buildObstacleIndex(solids);
 return {height,obstacles,castPositions:[],setResolved(value){restored=Boolean(value);if(fissureTrim)fissureTrim.visible=!restored;if(clayBefore){clayBefore.visible=!restored;clayAfter.visible=restored;}if(healed!==broken){broken.o.visible=!restored;healed.o.visible=restored;}},
  update(t,_opened,cam,hero){
   if(typeof signUpdate==='function')signUpdate();
   for(const {model,p} of people)if(hero&&Math.hypot(hero.x-p.x,hero.z-p.z)<1.8)model.rotation.y=Math.atan2(hero.x-p.x,hero.z-p.z);
   smoke.forEach((m,i)=>{const u=(t*.26+i/6)%1;m.visible=restored;m.position.set(chimney.x+u*.7,chimney.y+u*2.5,chimney.z+u*.22);m.scale.setScalar(.75+u*2.1);m.material.opacity=restored?.22*Math.sin(Math.PI*u):0;});
  },updateGuardian(t,hero,battle,bondAge,reduced,rumbleAge=-Infinity){if(guardian){guardian.update({time:t,reveal:battle?0:1});bond.update(bondAge,hero,reduced);rumble?.(rumbleAge,hero,reduced);}}};
}
