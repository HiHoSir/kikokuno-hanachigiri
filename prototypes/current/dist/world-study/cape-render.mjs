import {shareVertices,shareReeds,REED_TEMPLATE} from './cape-reuse.mjs?v=cape-reuse1';
import {W,H,PIXEL} from '../corner/render.mjs?v=cape-highland1';
import {surfaceLight,sunMap} from '../corner/sun.mjs?v=sunlight2';
import {loadParty,PARTY_CAST} from './party-art.mjs?v=field-cel1';
import {loadHizuki} from './hizuki-c2.mjs?v=field-cel1';
import {celBand,CEL_LIGHT,CEL_TINT} from './cel-light.mjs?v=field-cel1';
import {curveIslandHeight} from './globe.mjs?v=cape-highland1';
import {cameras} from '../webgl/camera.mjs?v=cape-highland1';
import {fromWorld,coast,SEA,sm} from './model.mjs?v=springs1';
import {projectCape,right,up,depth,FOCAL,NEAR,FAR,LENS_CURVE} from './cape-view.mjs?v=citadel1';

const vertex=`
 attribute vec3 pos,col;
 attribute vec2 texcoord;
 attribute float water;
 attribute vec4 reedPlacement;
 attribute vec3 reedColorsA,reedColorsB;
 uniform vec3 eye,cr,cu,cd,target,lensCurve;
 uniform vec2 xyScale,zScale;
 uniform mediump int mode;
 varying vec3 dye,point;
 varying vec2 uv;
 varying float range,sea;
 void main(){
  dye=col;uv=texcoord;point=pos;sea=water;
  if(mode==0){range=0.;gl_Position=vec4(pos.xy,0.,1.);return;}
  if(mode==4){
   point=reedPlacement.xyz+vec3(pos.x,pos.y*reedPlacement.w,pos.z);
   float key=texcoord.x;
   float colorCode=key<1.5?(key<.5?reedColorsA.x:reedColorsA.y):key<3.5?(key<2.5?reedColorsA.z:reedColorsB.x):(key<4.5?reedColorsB.y:reedColorsB.z);
   dye=vec3(floor(colorCode/65536.),mod(floor(colorCode/256.),256.),mod(colorCode,256.))/255.;
  }
  vec3 d=point-eye;
  range=-dot(d,cd);
  // This changes only the camera's vertical image coordinate; clipping,
  // lighting, world positions and the depth test still use the original mesh.
  vec2 delta=point.xz-target.xz;
  float side=dot(delta,cr.xz),away=dot(delta,vec2(cr.z,-cr.x));
  float bend=max(0.,length(vec2(side*lensCurve.y,max(0.,away)))-lensCurve.x);
  float imageY=dot(d,cu)-cu.y*lensCurve.z*bend*bend;
  gl_Position=vec4(dot(d,cr)*xyScale.x,imageY*xyScale.y,zScale.x*range+zScale.y,range);
 }
`;
const fragment=`
 precision highp float;
 uniform sampler2D atlas;
 uniform mediump int mode;
 uniform float opacity,clock,skyLine,citadel,springs;
 uniform vec2 texel;
 uniform vec4 frame;
 uniform vec3 edge;
 varying vec3 dye,point;
 varying vec2 uv;
 varying float range,sea;
 vec3 sky(float y){
  if(springs>.5)return mix(vec3(.87,.90,.79),vec3(.36,.68,.78),smoothstep(-.11,.73,y));
  if(citadel>.5)return mix(vec3(.48,.189,.235),vec3(.085,.054,.127),smoothstep(-.14,.51,y));
  return mix(vec3(.81,.87,.83),vec3(.38,.63,.77),smoothstep(-.03,.66,y));
 }
 void main(){
  if(mode==0){
   float y=uv.y-skyLine;
   float cloud=0.;
   for(int i=0;i<3;i++){
    float j=float(i),u=(uv.x-(.14+j*.39+sin(j*4.)*.06))/(.25+.075*j);
    float v=(y-(.15+sin(j*2.9)*.095)+sin(uv.x*14.+j*1.7)*.008)/(.045+.008*j);
    cloud=max(cloud,smoothstep(.11,.94,1.-u*u-v*v)*(.69-.11*j));
   }
   vec3 backdrop=mix(sky(y),citadel>.5?vec3(.272,.138,.21):vec3(.97,.95,.85),cloud);
   if(citadel>.5){
    vec2 moon=(uv-vec2(.73,.814))*vec2(1.57,1.);
    float r=length(moon),outer=exp(-abs(r-.069)*33.);
    backdrop+=vec3(.46,.102,.105)*outer*.79;
    float rim=1.-smoothstep(.002,.008,abs(r-.067));
    backdrop=mix(backdrop,vec3(.99,.34,.204),rim*(.45+.55*smoothstep(-.09,.04,moon.y)));
    backdrop=mix(backdrop,vec3(.118,.055,.126),1.-smoothstep(.059,.064,r));
   }
   gl_FragColor=vec4(backdrop,1.);return;
  }
  if(mode==2){
   vec4 c=texture2D(atlas,clamp(uv,frame.xy,frame.zw));
   if(c.a<.54){
    if(c.a<.04){
     float a=0.;
     for(int i=0;i<4;i++){
      vec2 q=i<2?vec2(i==0?1.:-1.,0.):vec2(0.,i==2?1.:-1.);
      a=max(a,texture2D(atlas,clamp(uv+texel*q,frame.xy,frame.zw)).a);
     }
     if(a<.70)discard;
     c=vec4(edge,1.);
    }else discard;
   }
   gl_FragColor=vec4(c.rgb,opacity);return;
  }
  if(mode==3){
   float a=(1.-smoothstep(.22,1.,length(uv)))*.27;
   if(a<.015)discard;
   gl_FragColor=vec4(.07,.15,.15,a);return;
  }
  float grain=(sin(point.x*43.+point.z*35.+point.y*38.)+cos(point.x*27.-point.z*48.+point.y*32.))*.004;
  vec3 c=dye+grain;
  if(sea>1.5){
   // The waterfall is ground geometry. Only the falling streaks and
   // the little ripple highlights are animated, so the feet never move.
   float fall=smoothstep(.34,.67,c.r);
   float ribbon=sin(point.x*214.+sin(point.y*12.)*.7+point.z*49.+clock*6.4);
   float wide=sin(point.x*79.+point.y*25.+point.z*31.+clock*3.8);
   float rip=sin(point.x*34.-point.z*104.+sin(point.x*21.)*.9+clock*2.9);
   float lace=smoothstep(.54,1.,(ribbon*.62+wide*.38))*fall;
   float shimmer=smoothstep(.90,1.,rip)*(.5+.5*sin(point.z*33.+point.x*119.));
   c=mix(c,vec3(.91,.99,.93),lace*.64+shimmer*.17*(1.-fall));
  }else if(sea>.5){
   float raw=sin(point.x*77.+point.z*54.+clock*1.4+cos(point.z*23.)*1.5+sin(point.x*11.-point.z*14.)*2.4);
   float ripples=smoothstep(.92,1.,raw)*smoothstep(.48,.95,.5+.5*sin(point.x*20.-point.z*21.));
   c+=vec3(.045,.081,.096)*ripples*(1.-smoothstep(5.,9.,range));
   float fog=smoothstep(5.4,10.7,range);
   c=mix(c,citadel>.5?vec3(.40,.157,.238):vec3(.76,.85,.82),fog*.97);
  }else{
   if(citadel>.5){
    float hot=smoothstep(.11,.44,c.r-c.g)*smoothstep(.25,.65,c.r);
    c=mix(c,vec3(.33,.135,.211),smoothstep(6.,13.,range)*(.44-.32*hot));
    c+=vec3(.27,.084,.025)*hot*(.92+.08*sin(clock*2.+point.x*10.+point.z*8.));
   }else c=mix(c,vec3(.62,.76,.75),smoothstep(7.5,15.5,range)*.77);
  }
  gl_FragColor=vec4(c,1.);
 }
`;

const quad=[0,1,2,0,2,3];
const fadeColor=[[47,31,42],[50,45,56],[34,36,50]].map(rgb=>rgb.map(v=>v/255));
// The first batch is the curved open ocean; the study's own shallow
// water and beach colors are already in the authored terrain mesh.
const deepWater=[21,88,132];
function packWorld(mesh,cel){
 const dst=new Float32Array(mesh.length*7/6),sun=sunMap(mesh),waterTone=mesh.citadel?[39,26,52]:deepWater;
 const ranges=mesh.outlineRanges??[];let r=0;
 for(let i=0,j=0;i<mesh.length;i+=18){
  while(r<ranges.length&&ranges[r][1]<=i)r++;
  const [inc,du,dv]=surfaceLight(mesh,i,depth);
  const ocean=i<mesh.oceanFloats,covered=cel&&ranges[r]?.[0]<=i;
  for(let v=0;v<18;v+=6,j+=7){
   const springWater=mesh.springs&&i>=mesh.oceanFloats&&mesh[i+v+5]>119&&mesh[i+v+4]>115&&mesh[i+v+3]<mesh[i+v+4]*.86;
   const hot=mesh.citadel&&mesh[i+v+3]>140&&mesh[i+v+3]>mesh[i+v+4]*1.55;
   const x=mesh[i+v],y=mesh[i+v+1],z=mesh[i+v+2],light=inc>0?inc*sun(x,y,z,inc,du,dv):0;
   const sea=ocean||y-(mesh.fieldLens?0:curveIslandHeight(cameras.islandHighland,x,z))<=SEA+.001;
   const shoal=sea&&!ocean?sm((coast(...fromWorld(x,z)).d+1.05)/.96):0;
   const band=covered?celBand(light):-1, factor=band<0?.57+.54*light:CEL_LIGHT[band];
   const tint=band<0?[6+light*10,12+light*8,18+light]:CEL_TINT[band];
   dst[j]=x;dst[j+1]=y;dst[j+2]=z;
   for(let k=0;k<3;k++){
    const base=mesh[i+v+3+k];
    dst[j+3+k]=(sea?waterTone[k]+(base-waterTone[k])*shoal:hot||springWater?base:base*factor+tint[k])/255;
   }
   dst[j+6]=springWater&&!sea?2:+sea;
  }
 }
 return dst;
}
function program(gl){
 const p=gl.createProgram();
 for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 gl.useProgram(p);return p;
}

export async function createCapeRenderer(canvas,build,partyMode,cel,reuse=true){
 // Obtain and validate WebGL on a disposable surface so the 2D fallback
 // can still use the original canvas if startup fails.
 const surface=document.createElement('canvas');surface.width=W;surface.height=H;
 const gl=surface.getContext('webgl',{alpha:false,antialias:true,depth:true});
 if(!gl)throw Error('WebGL unavailable');
 const p=program(gl),attr=Object.fromEntries(['pos','col','texcoord','water','reedPlacement','reedColorsA','reedColorsB'].map(n=>[n,gl.getAttribLocation(p,n)]));
 const u=Object.fromEntries(['eye','cr','cu','cd','target','lensCurve','xyScale','zScale','mode','clock','skyLine','citadel','springs','atlas','opacity','texel','frame','edge'].map(n=>[n,gl.getUniformLocation(p,n)]));
 const [lead,...others]=partyMode?await loadParty(cel):[await loadHizuki(cel)];
 const poses=new Map([['hizuki',lead],...PARTY_CAST.slice(1).map((a,i)=>[a.id,others[i]])]);
 const terrain=gl.createBuffer(),sprite=gl.createBuffer(),background=gl.createBuffer(),textures=new Map();
 const angle=reuse?gl.getExtension('ANGLE_instanced_arrays'):null;
 const mesh=build(),packed=packWorld(mesh,cel);
 const {geometry,instances}=shareReeds(packed,angle?mesh.reeds:null);
 const {vertices,indices}=reuse?shareVertices(geometry,Boolean(gl.getExtension('OES_element_index_uint'))):{vertices:geometry,indices:null};
 const index=indices?gl.createBuffer():null,wide=indices instanceof Uint32Array;
 const quadBlade=instances?gl.createBuffer():null,reedData=instances?gl.createBuffer():null;
 const terrainCount=indices?.length??vertices.length/7,reedCount=instances?.length/10||0;
 const resourceStats={
  before:packed.byteLength,
  resident:vertices.byteLength+(indices?.byteLength??0)+(instances?.byteLength??0)+(instances?6*5*4:0),
  reeds:reedCount,
 };
 gl.bindBuffer(gl.ARRAY_BUFFER,terrain);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
 if(index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);}
 if(instances){
  const blade=new Float32Array(6*5);
  for(let i=0;i<6;i++){blade.set(REED_TEMPLATE.subarray(i*3,i*3+3),i*5);blade[i*5+3]=i;}
  gl.bindBuffer(gl.ARRAY_BUFFER,quadBlade);gl.bufferData(gl.ARRAY_BUFFER,blade,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,reedData);gl.bufferData(gl.ARRAY_BUFFER,instances,gl.STATIC_DRAW);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,background);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(quad.flatMap(i=>[[-1,1,0,0,1],[-1,-1,0,0,0],[1,-1,0,1,0],[1,1,0,1,1]][i])),gl.STATIC_DRAW);
 gl.uniform3fv(u.cr,right);gl.uniform3fv(u.cu,up);gl.uniform3fv(u.cd,depth);
 gl.uniform2f(u.xyScale,2*FOCAL/W,2*FOCAL/H);
 gl.uniform2f(u.zScale,(FAR+NEAR)/(FAR-NEAR),-2*NEAR*FAR/(FAR-NEAR));
 gl.uniform1i(u.atlas,0);gl.uniform1f(u.citadel,mesh.citadel?1:0);gl.uniform1f(u.springs,mesh.springs?1:0);
 const bind=(buffer,stride,pos,other={})=>{
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(const [n,loc] of Object.entries(attr)){
   const a=n==='pos'?pos:other[n];
   if(a){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,a[0],gl.FLOAT,false,stride,a[1]);}
   else{gl.disableVertexAttribArray(loc);gl.vertexAttrib4f(loc,0,0,0,1);}
  }
 };
 function texture(a){
  let t=textures.get(a.pixels);
  if(!t){
   t={id:gl.createTexture(),w:a.width,h:a.pixels.length/(4*a.width)};
   textures.set(a.pixels,t);
   gl.bindTexture(gl.TEXTURE_2D,t.id);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,t.w,t.h,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(a.pixels.buffer,a.pixels.byteOffset,a.pixels.byteLength));
  }else gl.bindTexture(gl.TEXTURE_2D,t.id);
  return t;
 }
 function draw(values){
  bind(sprite,20,[3,0],{texcoord:[2,12]});
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STREAM_DRAW);
  gl.drawArrays(gl.TRIANGLES,0,6);
 }
 function shadow(a){
  gl.uniform1i(u.mode,3);
  draw(quad.flatMap(i=>{
   const [u,v]=[[-1,-1],[1,-1],[1,1],[-1,1]][i];
   return [a.x+u*.065,a.foot+.007,a.z+v*.045,u,v];
  }));
 }
 function actor(a,view){
  const who=a.id??'hizuki',f=poses.get(who)(a),t=texture(f);
  const [, ,d]=projectCape(view,a.x,a.foot,a.z);
  const scale=PIXEL*.127/.66*f.relative;
  // An upright view-facing cutout with the feet anchored in model space.
  // Per-pixel alpha and depth testing keep the terrain in front when needed.
  gl.uniform1i(u.mode,2);gl.uniform1f(u.opacity,a.opacity??1);
  gl.uniform3fv(u.edge,fadeColor[PARTY_CAST.findIndex(b=>b.id===who)]);
  const outline=cel?Math.max(.70,d/((view.focal??FOCAL)*scale)):0;
  gl.uniform2f(u.texel,outline/t.w,outline/t.h);
  gl.uniform4f(u.frame,(f.x+.5)/t.w,(f.y+.5)/t.h,(f.x+f.w-.5)/t.w,(f.y+f.h-.5)/t.h);
  draw(quad.flatMap(i=>{
   const [x,y]=[[0,0],[f.w,0],[f.w,f.h],[0,f.h]][i];
   const r=(x-f.ax)*scale,h=(f.ay-y)*scale,bias=.006;
   return [
    a.x+r*right[0]+h*up[0]+bias*depth[0],
    a.foot+.003+r*right[1]+h*up[1]+bias*depth[1],
    a.z+r*right[2]+h*up[2]+bias*depth[2],(f.x+x)/t.w,(f.y+y)/t.h,
   ];
  }));
  return [f.motion,f.dir,f.col];
 }
 surface.id=canvas.id;surface.className=canvas.className;
 for(const name of ['role','aria-label'])if(canvas.hasAttribute(name))surface.setAttribute(name,canvas.getAttribute(name));
 canvas.replaceWith(surface);
 gl.viewport(0,0,W,H);
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 return {
  resourceStats,
  paint(view,hero,party,time){
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
   gl.uniform1i(u.mode,0);gl.uniform1f(u.skyLine,.55);
   bind(background,20,[3,0],{texcoord:[2,12]});gl.drawArrays(gl.TRIANGLES,0,6);
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
   const f=view.focal??FOCAL;gl.uniform2f(u.xyScale,2*f/W,2*f/H);
   gl.uniform3fv(u.eye,view.eye);gl.uniform3fv(u.target,view.target);gl.uniform3f(u.lensCurve,LENS_CURVE[0],LENS_CURVE[1],view.fieldLens?LENS_CURVE[2]:0);gl.uniform1f(u.clock,time);gl.uniform1i(u.mode,1);
   bind(terrain,28,[3,0],{col:[3,12],water:[1,24]});
   if(index){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);gl.drawElements(gl.TRIANGLES,terrainCount,wide?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0);}
   else gl.drawArrays(gl.TRIANGLES,0,terrainCount);
   if(reedCount){
    gl.uniform1i(u.mode,4);
    bind(quadBlade,20,[3,0],{texcoord:[2,12]});
    gl.bindBuffer(gl.ARRAY_BUFFER,reedData);
    const instanceNames=[['reedPlacement',4,0],['reedColorsA',3,16],['reedColorsB',3,28]];
    for(const [a,n,off] of instanceNames){
     gl.enableVertexAttribArray(attr[a]);gl.vertexAttribPointer(attr[a],n,gl.FLOAT,false,40,off);
     angle.vertexAttribDivisorANGLE(attr[a],1);
    }
    angle.drawArraysInstancedANGLE(gl.TRIANGLES,0,6,reedCount);
    for(const [a] of instanceNames)angle.vertexAttribDivisorANGLE(attr[a],0);
   }
   const cast=(hero?[hero,...party]:[]).filter(a=>(a.opacity??1)>0);
   cast.sort((a,b)=>projectCape(view,b.x,b.foot,b.z)[2]-projectCape(view,a.x,a.foot,a.z)[2]);
   gl.enable(gl.BLEND);gl.depthMask(false);cast.forEach(shadow);gl.depthMask(true);
   let pose=null;
   for(const a of cast){const f=actor(a,view);if(a===hero)pose=f;}
   gl.disable(gl.BLEND);
   return {pose};
  }
 };
}
