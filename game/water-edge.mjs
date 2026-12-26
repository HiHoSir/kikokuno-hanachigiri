// Waterline detail uses the existing water plane and real terrain samples.
// One scalar distance + one enable bit per coastal vertex, no new render
// targets or duplicated scenery. Only windy impact sites emit a tiny batch.
import * as T from './assets/three.mjs';
import {COASTAL_WIND_DIR} from './coastal-wind.mjs?v=windWeather1';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=(x,z,k=0)=>{const n=Math.sin(x*97.41+z*61.31+k*17.23)*43758.5453;return n-Math.floor(n);};
export const seaShoreDistance=(depth,slope)=>clamp(depth/Math.max(.15,slope),-45,45);
export function paintSeaShore(mesh,bed,level,step=.65){
 const pos=mesh.geometry.getAttribute('position'),a=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=bed(x,z),dx=(bed(x+step,z)-bed(x-step,z))/(2*step),dz=(bed(x,z+step)-bed(x,z-step))/(2*step);
  if(![y,dx,dz].every(Number.isFinite))continue;
  a[i*2]=seaShoreDistance(level-y,Math.hypot(dx,dz));a[i*2+1]=1;
 }
 mesh.geometry.setAttribute('shoreInfo',new T.BufferAttribute(a,2));return mesh;
}

// One approach to the edge, sampled from the exact water depth. Calm
// pools use only the dark wet line; streams have intermittent silvery lace.
// The existing water transmission and shoreline clipping remain in charge.
export const quietShoreGLSL=`
 vec3 shoreQuietLace(vec3 water,vec3 p,float depth,float time,float strength,float feed,float cave){
  float submerged=smoothstep(.004,.019,depth);
  float edge=(1.-smoothstep(.045,.19+strength*.06,depth))*submerged;
  float tide=.5+.5*sin(time*.94+p.x*1.73+p.z*.83);
  float lineAt=mix(.025,.067,tide);
  float curve=abs(depth-lineAt+.014*sin(p.x*5.4+p.z*4.1-time*feed));
  float lace=(1.-smoothstep(.006,.026,curve))*submerged;
  float broken=smoothstep(-.28,.73,sin(p.x*3.9+p.z*2.8-time*.39*feed)+.42*cos(p.x*7.4-p.z*5.6));
  // Wet stone remains darker than adjacent water. The narrow broken crest
  // brightens only the wave, not the entire bed or water transparency.
  water=mix(water,water*vec3(.70,.81,.80),edge*(.32+.13*cave));
  float range=1.-smoothstep(13.,49.,distance(cameraPosition,p));
  return mix(water,vec3(.91,.97,.95),lace*broken*range*strength*(1.-.94*cave));
 }
`;
export const seaShoreGLSL=`
 vec3 shoreSeaWash(vec3 water,vec3 p,vec2 contact,float time,float windy){
  if(contact.y<.5)return water;
  float d=contact.x;
  if(d<-.07||d>14.)return water;
  float wetted=smoothstep(-.02,.045,d);
  float beach=(1.-smoothstep(.07,.54,d))*wetted;
  water=mix(water,water*vec3(.73,.85,.86),beach*.48);
  float gust=.54+.31*sin(time*2.-p.x*.091-p.z*.073)+.15*sin(time*4.8+p.x*.182+p.z*.146);
  float irregular=.49*sin(p.x*1.29+p.z*.96)+.24*cos(p.x*2.83-p.z*1.83);
  float windAlong=p.x*.94-p.z*.342;
  float speed=mix(.66,1.51,windy);
  // Crests travel toward d=0, with wind-aligned variations and broken ends.
  float wave=sin(d*mix(5.8,3.65,windy)+time*speed+irregular+.20*windy*sin(windAlong*.82));
  float lace=smoothstep(.70,.985,wave);
  float cut=smoothstep(-.30,.65,sin(d*3.6+p.x*2.19+p.z*1.58)+.37*cos(p.x*4.2-p.z*3.1));
  float reach=1.-smoothstep(mix(.61,1.65,windy),mix(1.86,7.5,windy),d);
  float foam=wetted*cut*reach*lace;
  float lip=1.-smoothstep(.018,mix(.10,.20,windy),abs(d-.12-.09*sin(time*.81+irregular)));
  foam=max(foam,lip*cut*wetted*.69);
  float range=1.-smoothstep(22.,93.,distance(cameraPosition,p));
  return mix(water,vec3(.91,.97,.98),clamp(foam*range*mix(.58,.69+.28*gust,windy),0.,.92));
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
  for(let k=0;k<(soft?1:4);k++){
   const salt=hash(x,z,k+17),side=(salt-.5)*Math.min(.48,q.length*.7),w=.038+.032*salt;
   const px=x-inX*.10+tx*side,pz=z-inZ*.10+tz*side;
   const tip=soft?.10:.10+.13*hash(x,z,k+7),rise=soft?.025:.055+.06*salt;
   const verts=[[px-tx*w,y+.025,pz-tz*w],[px+tx*w,y+.025,pz+tz*w],[px-inX*tip+tx*w*.23,y+rise,pz-inZ*tip+tz*w*.23]];
   for(const p of verts){positions.push(...p);colors.push(tint.r,tint.g,tint.b);seeds.push((phase+k*.079)%1,strength*(.67+.33*salt),inX,inZ);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setAttribute('impactSeed',new T.Float32BufferAttribute(seeds,4));g.computeBoundingSphere();g.boundingSphere.radius+=1.05;
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:soft?.52:.89,depthWrite:false,side:T.DoubleSide});
 if(!soft){
  mat.customProgramCacheKey=()=> 'shore-impact-waterEdge1';
  mat.onBeforeCompile=shader=>{
   shader.uniforms.coastalWindTime=time;
   shader.vertexShader='uniform float coastalWindTime; attribute vec4 impactSeed; varying float impactFade;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    float phase=fract(coastalWindTime*.87+impactSeed.x);
    float impactAge=clamp(phase/.62,0.,1.);
    float crest=sin(impactAge*3.14159265);
    float burst=impactSeed.y;
    vec2 outward=-impactSeed.zw*.49;
    vec2 carry=vec2(${COASTAL_WIND_DIR[0]},${COASTAL_WIND_DIR[1]})*.36;
    transformed.xz+=(outward+carry)*impactAge*burst;
    transformed.y+=crest*(.28+.42*burst);
    impactFade=crest*(1.-smoothstep(.44,.62,phase))*burst;
    #include <project_vertex>`);
   shader.fragmentShader='varying float impactFade;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=impactFade;');
  };
 }
 const mesh=new T.Mesh(g,mat);mesh.name='wind-shore-foam';mesh.renderOrder=9;
 mesh.userData.shoreImpact={count:sites.length,soft};return mesh;
}
