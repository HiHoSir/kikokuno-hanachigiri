import {regionalWaterQuad} from './sawane-regional-water.mjs?v=waterSky1';
import {waterFinish} from './nature-polish.mjs?v=waterSky1';
import * as T from './assets/three.mjs';
import {createRegionalWater,paintRegionalDepth,updateRegionalWater,mountSubmergedStones} from './sawane-water-surface.mjs?v=waterPresence2';
import {fieldBrook,fieldShore,fieldGround,fieldGrid,BROOK_SURFACE_REACH} from './northeast-field.mjs?v=lakeInteriorFix1';
import {face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {FOOTHILL_SEEP_PATHS} from './foothill-spring-layout.mjs?v=lakeInteriorFix1';

// The bed is triangulated independently of the nominal brook width. Give
// water enough room to meet that bed, and sample the actual signed contact
// rather than painting foam along a fixed geometric edge.
const BANK_WIDTH=BROOK_SURFACE_REACH;
function bindBrookBank(river,soft){
 const g=river.geometry,pos=g.getAttribute('position'),a=new Float32Array(pos.count*3),cell=fieldGrid(soft);
 const bed=(x,z)=>fieldGround(x,z,cell);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),b=fieldBrook(x,z),step=.10;
  a[i*3]=pos.getY(i)-bed(x,z);
  a[i*3+1]=Math.max(.15,Math.abs(bed(x+step,z)-bed(x-step,z))/(step*2));
  // The sea profile takes over along the actual mouth; fade over the
  // final half metre, never draw a colored rectangular ribbon over it.
  a[i*3+2]=Math.max(0,Math.min(b.width*BANK_WIDTH-b.distance,(fieldShore(b.center)+.27-z)*.23));
 }
 g.setAttribute('brookBankInfo',new T.BufferAttribute(a,3));
 const m=river.material;
 m.vertexShader=m.vertexShader.replace('varying vec3 p,col;','varying vec3 p,col; attribute vec3 brookBankInfo; varying vec3 vBrookBankInfo;')
  .replace('col=color;','col=color; vBrookBankInfo=brookBankInfo;');
 m.fragmentShader=m.fragmentShader.replace('varying vec3 p,col;','varying vec3 p,col; varying vec3 vBrookBankInfo;')
  .replace('gl_FragColor=vec4(water,alpha);',`
   // Still in the same transparent water pass: a quiet, contiguous contact
   // line, a narrow downstream-moving glint and no incoming ocean breakers.
   float bankDepth=vBrookBankInfo.x;
   float bankDistance=bankDepth/max(.15,vBrookBankInfo.y);
   float wetted=smoothstep(-.002,.008,bankDepth);
   float bankLip=(1.-smoothstep(.025,.12,bankDistance))*wetted;
   float bankGrain=.75+.25*sin(p.z*6.4-clock*2.05+.8*sin(p.x*5.6));
   float bankWash=(1.-smoothstep(.04,.24,bankDistance))*wetted;
   water=mix(water,water*vec3(.76,.86,.79),bankWash*.21);
   water=mix(water,vec3(.91,.97,.93),bankLip*(.45+.22*bankGrain));
   alpha=max(alpha,bankLip*.82);
   // At the distant open upstream/mouth margins, suppress a false straight
   // rim when the old ground mesh has no nearby closed shoreline.
   alpha*=wetted*smoothstep(0.,.12,vBrookBankInfo.z);
   gl_FragColor=vec4(water,alpha);`);
}

// Two delicate runoff ribbons follow the exposed west bank itself, using
// the existing spring flow shader and original rendered terrain heights.
// Their ends sink into the brook; nothing is added to the walkable floor.
function mountRockSeeps(scene,soft){
 const data={p:[],c:[],uv:[]},paths=[],cell=fieldGrid(soft);
 const color=new T.Color(0x9fc7b9);
 for(const row of FOOTHILL_SEEP_PATHS){
  const path=row.map(({x,z,halfWidth})=>({x,z,halfWidth,y:Math.max(fieldBrook(x,z).y+.012,fieldGround(x,z,cell)+.028)}));
  paths.push(path);
  let length=0;
  const pair=path.map((p,i)=>{
   const w=p.halfWidth;
   if(i)length+=Math.hypot(p.x-path[i-1].x,p.y-path[i-1].y,p.z-path[i-1].z);
   const z0=p.z-w,z1=p.z+w;
   const foot=Z=>Math.max(fieldBrook(p.x,Z).y+.012,fieldGround(p.x,Z,cell)+.028);
   return {points:[[p.x,foot(z0),z0],[p.x,foot(z1),z1]],v:length*.85};
  });
  for(let i=1;i<pair.length;i++){
   const a=pair[i-1],b=pair[i];
   const points=[a.points[0],b.points[0],b.points[1],a.points[1]],uvs=[[0,a.v],[0,b.v],[1,b.v],[1,a.v]];
   for(const k of [0,1,2,0,2,3]){data.p.push(...points[k]);data.c.push(color.r,color.g,color.b);data.uv.push(...uvs[k]);}
  }
 }
 const material=createRegionalWater('spring',scene.children.find(o=>o.isDirectionalLight)?.position);
 const seep=new T.Mesh(geometryFor(data),material);
 seep.name='foothill-rock-seeps';seep.userData.springPaths=paths;seep.renderOrder=1;scene.add(seep);
 return material;
}

export function addFieldBrook(scene,ink,soft,atmosphere){
 const regional=ink&&!soft&&Boolean(scene.userData.sawaneRegional);
 const data={p:[],c:[]},material=createRegionalWater('brook',scene.children.find(o=>o.isDirectionalLight)?.position,{clearShallows:true,springClarity:true,flowAxis:'z'});
 const depth=(x,z,y=fieldBrook(x,z).y)=>Math.max(0,y-fieldGround(x,z,fieldGrid(soft)));
 const strip=(x,z)=>[x,fieldBrook(x,z).y,z];
 const color=(a,b)=>new T.Color(a).lerp(new T.Color(b),.6);
 const depthAt=(x,z)=>{
  const w=fieldBrook(x,z);
  return [depth(x,z),.98+.05*Math.sin(z*.94+x*.51)];
 };
 const crossSegments=soft?12:16,along=.16;
 for(let z=-14.4;z<14.2;z+=along){
  const h=z+along,a=fieldBrook(0,z),b=fieldBrook(0,h);
  if(!a.active||!b.active||z>fieldShore(a.center)+.27)continue;
  for(let q=0;q<crossSegments;q++){
   const u=-BANK_WIDTH+q*2*BANK_WIDTH/crossSegments,v=u+2*BANK_WIDTH/crossSegments;
   const p=strip(a.center+a.width*u,z),r=strip(a.center+a.width*v,z),s=strip(b.center+b.width*v,h),t=strip(b.center+b.width*u,h);
   const ford=(a.ford+b.ford)*.5;
   const c=color(ink?0x52776a:0x47817d,0x9bb9a0).lerp(new T.Color(0x93a780),ford*.48)
    .multiplyScalar(.90+.115*Math.sin(z*2.4+q*.8)**2+.035*Math.sin(z*6.5-q));
   if(regional)regionalWaterQuad(data,[p,t,s,r],'brook',depthAt);
   else {face(data,p,t,s,c);face(data,p,s,r,c);}
  }
 }
 const river=waterFinish(new T.Mesh(geometryFor(data),material),'brook',depth);river.name='foothill-brook';river.renderOrder=-1;paintRegionalDepth(river);bindBrookBank(river,soft);scene.add(river);
 const seep=mountRockSeeps(scene,soft);
 mountSubmergedStones(scene,{bounds:[-14,8,-14.4,13.6],spacing:.58,bed:(x,z)=>fieldGround(x,z,fieldGrid(soft)),water:(x,z)=>{const w=fieldBrook(x,z);return w.active&&Math.abs(x-w.center)<w.width*.93?w.y:NaN;}},soft,'foothill-submerged-shallows');

 const count=soft?24:43,strokes=new Float32Array(count*9);
 const positions=new T.BufferAttribute(strokes,3).setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();g.setAttribute('position',positions);
 const gleams=new T.Mesh(g,new T.MeshBasicMaterial({color:regional?0xe1ebcc:0xd5e2c9,side:T.DoubleSide,transparent:true,opacity:regional?.36:.42,depthWrite:false}));
 gleams.name='moving-brook-gleams';gleams.frustumCulled=false;scene.add(gleams);
 const rings=new T.Group(),ringMaterial=new T.MeshBasicMaterial({color:0xdbeacb,transparent:true,opacity:.44,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<2;i++){
  const r=new T.Mesh(new T.RingGeometry(.17,.189,22),ringMaterial.clone());r.rotation.x=-Math.PI*.5;rings.add(r);
 }
 rings.visible=false;scene.add(rings);
 let last=-1,prev=null,travel=0,stepAt=-4,from=null;
 function update(t,player){
  if(last>=0&&Math.abs(t-last)<.043)return;
  last=t;updateRegionalWater(material,t,true);updateRegionalWater(seep,t,true);
  for(let i=0;i<count;i++){
   const z=-14+((i*3.733+t*(.49+(i%7)*.025))%26.2),a=fieldBrook(0,z),k=((i*17)%29)/28-.5;
   const x=a.center+k*a.width*1.56,w=.014+.024*(i%4)/3,y=a.y+.014,s=.16+.27*(i%7)/6;
   positions.setXYZ(i*3,x-w,y,z);positions.setXYZ(i*3+1,x+w,y,z+.034);positions.setXYZ(i*3+2,x+.031*Math.cos(z),fieldBrook(0,z+s).y+.018,z+s);
  }
  positions.needsUpdate=true;
  const water=player&&fieldBrook(player.x,player.z);
  if(water?.shallow&&prev&&atmosphere){
   travel+=Math.hypot(player.x-prev.x,player.z-prev.z);
   if(travel>=.23){from={...player,y:water.y};travel=0;stepAt=t;}
  }else travel=0;
  if(t-stepAt<.58&&from){
   rings.visible=true;rings.position.set(from.x,from.y+.018,from.z);
   rings.children.forEach((r,i)=>{r.position.y=.002*i;r.scale.setScalar(.68+(t-stepAt)*(1.7+i));r.material.opacity=(1-(t-stepAt)/.58)*(.50-.14*i);});
  }else rings.visible=false;
  prev=player?{x:player.x,z:player.z}:null;
 }
 update(0);
 return {update};
}

export function addOldRoadPuddle(scene,height){
 const x=-4.08,z=17.14,h=height(x,z),shape={p:[],c:[]};
 for(let i=0;i<18;i++){
  const point=j=>{const a=j/18*Math.PI*2,r=1+.11*Math.cos(3*a+.45);
   const X=x+.57*r*Math.cos(a),Z=z+.34*r*Math.sin(a);
   return [X,height(X,Z)+.014,Z];};
  face(shape,[x,h+.017,z],point(i),point(i+1),new T.Color(i%3===0?0x809883:0x839c86));
 }
 const puddle=new T.Mesh(geometryFor(shape),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.87}));
 puddle.name='old-road-puddle';scene.add(puddle);
 const ripple=new T.Mesh(new T.RingGeometry(.17,.185,18),new T.MeshBasicMaterial({color:0xd0e0b9,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));
 ripple.rotation.x=-Math.PI/2;ripple.position.set(x,h+.032,z);scene.add(ripple);
 return t=>{const u=(t*.77)%1; ripple.scale.set(1.0+1.8*u,.58+1.06*u,1);ripple.material.opacity=.56*(1-u);};
}
