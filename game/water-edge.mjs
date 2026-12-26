// Waterline detail uses the existing water plane and real terrain samples.
// One scalar distance + one enable bit per coastal vertex, no new render
// targets or duplicated scenery. Only windy impact sites emit a tiny batch.
import * as T from './assets/three.mjs';
import {COASTAL_WIND_DIR} from './coastal-wind.mjs?v=windWeather1';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(x,z,k=0)=>{const n=Math.sin(x*97.41+z*61.31+k*17.23)*43758.5453;return n-Math.floor(n);};
export const seaShoreDistance=(depth,slope)=>clamp(depth/Math.max(.15,slope),-45,45);
export function paintSeaShore(mesh,bed,level,step=.65){
 const pos=mesh.geometry.getAttribute('position'),a=new Float32Array(pos.count*3);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=bed(x,z),dx=(bed(x+step,z)-bed(x-step,z))/(2*step),dz=(bed(x,z+step)-bed(x,z-step))/(2*step);
  if(![y,dx,dz].every(Number.isFinite))continue;
  a[i*3]=level-y;a[i*3+1]=1;a[i*3+2]=Math.max(.15,Math.hypot(dx,dz));
 }
 mesh.geometry.setAttribute('shoreInfo',new T.BufferAttribute(a,3));return mesh;
}

// Shared phase: a crest approaches the actual boundary, spreads up the
// beach, then retreats. World-space phase is continuous across chunk joins.
// The depth is interpolated BEFORE dividing by grade; its zero contour
// therefore coincides with the rendered terrain/water intersection.
export const shoreCycleGLSL=`
 float shorePhase(vec2 xz,float time,float windy){
  return fract(time*mix(.20,.32,windy)+.075*sin(xz.x*.41+xz.y*.37)+.035*sin(xz.x*.91-xz.y*.68));
 }
 float shoreRunup(float phase,float windy){
  return mix(.075,.22,windy)*smoothstep(.27,.52,phase)*(1.-smoothstep(.58,.94,phase));
 }
`;
// The same phase math is testable independently of GPU timing.
export function shoreSwashState(phase,windy=0){
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 return {lift:(.075+.145*windy)*smooth(.27,.52,phase)*(1-smooth(.58,.94,phase)),
  crest:(1.15+1.55*windy)*(1-smooth(.04,.50,phase)),
  spray:Math.max(0,Math.sin(Math.PI*clamp((phase-.46)/.38,0,1)))};
}
// Gentle water receives a small shore-connected wash, not ocean whitecaps.
// Depth remains the original clear water transmission data.
export const quietShoreGLSL=`
 vec3 shoreQuietLace(vec3 water,vec3 p,float depth,float time,float strength,float feed,float cave){
  float phase=fract(time*.22+.08*sin(p.x*.72+p.z*.62));
  float submerged=smoothstep(.002,.012,depth);
  float edge=(1.-smoothstep(.055,.32,depth))*submerged;
  float contact=smoothstep(.23,.48,phase)*(1.-smoothstep(.62,.98,phase));
  float lead=mix(.22,.016,smoothstep(.04,.5,phase));
  float lip=(1.-smoothstep(.012,.046,abs(depth-lead)))*(1.-smoothstep(.49,.78,phase));
  float wash=(1.-smoothstep(.04,.20,depth))*contact;
  float patch=.72+.28*sin(p.x*6.4+p.z*3.1+time*.45*feed);
  water=mix(water,water*vec3(.76,.86,.84),edge*(.24+.13*cave));
  float range=1.-smoothstep(13.,49.,distance(cameraPosition,p));
  return mix(water,vec3(.91,.97,.95),submerged*range*strength*(1.-.94*cave)*patch*(.58*lip+.46*wash));
 }
`;
export const seaShoreGLSL=`
 ${shoreCycleGLSL}
 vec3 shoreSeaWash(vec3 water,vec3 p,vec3 contact,float time,float windy){
  if(contact.y<.5||contact.y>1.5)return water;
  float d=contact.x/max(.15,contact.z);
  if(d<-.035||d>4.0)return water;
  float phase=shorePhase(p.xz,time,windy);
  float wet=smoothstep(-.025,.025,d);
  float arrival=smoothstep(.30,.52,phase)*(1.-smoothstep(.61,.97,phase));
  float front=mix(1.15,2.70,windy)*(1.-smoothstep(.04,.50,phase));
  // A single broad advancing wave breaks into a connected bank-side
  // sheet. No independent repeating sine stripes across the shallows.
  float crestDelta=d-front;
  float lip=(1.-smoothstep(.035,mix(.19,.38,windy),abs(crestDelta)))*(1.-smoothstep(.49,.72,phase));
  float trail=smoothstep(-.035,.12,crestDelta)*(1.-smoothstep(.20,mix(.55,1.05,windy),crestDelta))*(1.-smoothstep(.50,.80,phase));
  float swash=(1.-smoothstep(.04,mix(.52,1.15,windy),d))*arrival;
  float frontEdge=(1.-smoothstep(.025,mix(.15,.27,windy),d))*arrival;
  // Continuous edge with small broken lace only in the trailing water.
  float mottled=.58+.42*smoothstep(-.4,.65,sin(p.x*5.9+p.z*4.6)+.40*cos(p.x*9.8-p.z*7.3));
  float wetBand=(1.-smoothstep(.10,.68,d))*wet;
  water=mix(water,water*vec3(.74,.87,.86),wetBand*.45);
  water=mix(water,vec3(.64,.82,.82),wet*(trail*.30+swash*.50));
  float foam=wet*max(lip*.78,max(frontEdge*.92,swash*mottled*.70+trail*mottled*.38));
  float range=1.-smoothstep(22.,93.,distance(cameraPosition,p));
  return mix(water,vec3(.94,.98,.98),clamp(foam*range*mix(.68,1.,windy),0.,.95));
 }
`;

// Each candidate is the actual line of intersection of a terrain triangle
// and the horizontal water plane. It is deliberately not based on a rock
// library placement, polygon boundary or an invented offshore emitter.
export function shoreImpactSites({x0,z0,dx,dz,nx,nz,waterY=0,heights,limit=24,windDir=COASTAL_WIND_DIR}){
 const rows=[],unit=(x,z)=>{const n=Math.hypot(x,z)||1;return [x/n,z/n];};
 const vertex=(i,j)=>[x0+i*dx,heights[j*(nx+1)+i],z0+j*dz];
 function crossing(a,b,c){
  if([a,b,c].some(q=>!Number.isFinite(q[1])))return;
  const above=[a,b,c].filter(q=>q[1]>waterY),below=[a,b,c].filter(q=>q[1]<waterY);
  if(!above.length||!below.length)return;
  const pts=[];
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const h=u[1]-waterY,k=v[1]-waterY;
   if(h===0)pts.push(u);else if(h*k<0){const f=h/(h-k);pts.push([u[0]+(v[0]-u[0])*f,waterY,u[2]+(v[2]-u[2])*f]);}
  }
  if(pts.length!==2)return;
  const [p,q]=pts,L=Math.hypot(p[0]-q[0],p[2]-q[2]);if(L<.13)return;
  // Gradient of the rendered face gives the true landward normal.
  const ux=b[0]-a[0],uz=b[2]-a[2],uy=b[1]-a[1],vx=c[0]-a[0],vz=c[2]-a[2],vy=c[1]-a[1],det=ux*vz-uz*vx;
  if(Math.abs(det)<1e-8)return;
  const gx=(uy*vz-uz*vy)/det,gz=(ux*vy-uy*vx)/det,grade=Math.hypot(gx,gz),[inX,inZ]=unit(gx,gz);
  const exposed=inX*windDir[0]+inZ*windDir[1];
  if(grade<.39||exposed<.15)return; // no spray over a gently lapping beach or lee coast
  const x=(p[0]+q[0])*.5,z=(p[2]+q[2])*.5,phase=hash(x,z,3);
  const strength=clamp(.34+.22*grade+.31*exposed,.32,1);
  rows.push({x,y:waterY,z,inX,inZ,length:L,strength,phase,score:hash(x,z,8)*(.72+.28*strength)});
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i,j+1),d=vertex(i+1,j+1);
  crossing(a,c,b);crossing(b,c,d);
 }
 rows.sort((a,b)=>b.score-a.score);
 const sites=[];
 for(const q of rows){
  if(sites.length>=limit)break;
  if(sites.some(p=>Math.hypot(q.x-p.x,q.z-p.z)<.60))continue;
  sites.push(q);
 }
 return sites;
}

// Sparse bursts: three narrow painted shards at each real contact, moved
// by a shared fixed-cost shader rather than spawning particles or updating
// meshes each frame. The normal pushes them off rock and the exported wind
// pushes them downwind. The envelope remains inside the real bank vicinity.
export function makeCoastalImpact(sites,{time={value:0},soft=false}={}){
 if(!sites.length)return null;
 const positions=[],colors=[],seeds=[];
 const tint=new T.Color(0xe2f2f2);
 for(const q of sites){
  const {x,y,z,inX,inZ,strength,phase}=q,tx=-inZ,tz=inX;
  for(let k=0;k<(soft?1:8);k++){
   const salt=hash(x,z,k+17),side=(salt-.5)*Math.min(.68,q.length*.9),w=.045+.058*salt;
   const px=x-inX*.12+tx*side,pz=z-inZ*.12+tz*side;
   const tip=soft?.10:.08+.27*hash(x,z,k+7),rise=soft?.025:.11+.22*salt;
   const verts=[[px-tx*w,y+.025,pz-tz*w],[px+tx*w,y+.025,pz+tz*w],[px-inX*tip+tx*w*.23,y+rise,pz-inZ*tip+tz*w*.23]];
   for(const p of verts){positions.push(...p);colors.push(tint.r,tint.g,tint.b);seeds.push((phase+k*.079)%1,strength*(.67+.33*salt),inX,inZ);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('impactSeed',new T.Float32BufferAttribute(seeds,4));g.computeBoundingSphere();g.boundingSphere.radius+=1.7;
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:soft?.52:.89,depthWrite:false,side:T.DoubleSide});
 if(!soft){
  mat.customProgramCacheKey=()=> 'shore-impact-waterSwash2';
  mat.onBeforeCompile=shader=>{
   shader.uniforms.coastalWindTime=time;
   shader.vertexShader='uniform float coastalWindTime; attribute vec4 impactSeed; varying float impactFade;\n'+shoreCycleGLSL+shader.vertexShader.replace('#include <project_vertex>',`
    float phase=shorePhase(position.xz,coastalWindTime,1.);
    float impactAge=clamp((phase-.46-impactSeed.x*.035)/.38,0.,1.);
    float crest=sin(impactAge*3.14159265);
    float burst=impactSeed.y;
    vec2 outward=-impactSeed.zw*.74;
    vec2 carry=vec2(${COASTAL_WIND_DIR[0]},${COASTAL_WIND_DIR[1]})*.72;
    transformed.xz+=(outward+carry)*impactAge*burst;
    transformed.y+=crest*(.45+.78*burst);
    impactFade=crest*burst;
    #include <project_vertex>`);
   shader.fragmentShader='varying float impactFade;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=impactFade;');
  };
 }
 const mesh=new T.Mesh(g,mat);mesh.name='wind-shore-foam';mesh.renderOrder=9;
 mesh.userData.shoreImpact={count:sites.length,soft};return mesh;
}
