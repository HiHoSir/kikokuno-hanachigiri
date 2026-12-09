import {inkScenery,actorContour} from './outline.mjs?v=field-ink1';
import {scenicRaster} from './toon.mjs?v=sunlight2';
import {sunMap,surfaceLight} from './sun.mjs?v=sunlight2';
import {hillsideGeometry} from './hillside.mjs?v=world-perspective';
import {cameras} from '../webgl/camera.mjs?v=island-sky1';
import {cell,poseFor,hizukiAtlas,atlasWidth,atlasHeight} from '../webgl/hizuki.mjs?v=c2field';
export const W=660,H=420,S=44.2,OX=332,OY=263;
const C=[31,55,51],atlasW=W,atlasH=H,atlasScale=S,atlasOX=OX,atlasOY=OY;
export const PIXEL=.0264;
const dot=(x,y,z,v)=>x*v[0]+y*v[1]+z*v[2];
export function project(key,x,y,z){return projectAt(key,x,y,z,S,OX,OY);}
function projectAt(key,x,y,z,S,OX,OY){
 const c=cameras[key];
 if(c.origin){x-=c.origin[0];y-=c.origin[1];z-=c.origin[2];}
 const [dx,dy]=c.offset??[0,0];
 const px=OX+dx+dot(x,y,z,c.right)*S,py=OY+dy-dot(x,y,z,c.up)*S,d=dot(x,y,z,c.depth);
 if(!c.lens)return [px,py,d];
 // d*f is linear in screen space, unlike raw camera depth under perspective.
 const {distance,centerY,zoom}=c.lens,f=distance/Math.max(.01,distance-d),s=f*zoom;
 return [OX+dx+(px-OX-dx)*s,centerY+(py-centerY)*s,d*f];
}
const magnification=(camera,q)=>camera.lens?(1+q/camera.lens.distance)*camera.lens.zoom:1;
export function unprojectSample(camera,x,y,q,s,ox,oy){
 const k=magnification(camera,q);
 const r=(x-ox)/(s*k),u=camera.lens?(oy-camera.lens.centerY-(y-camera.lens.centerY)/k)/s:(oy-y)/s;
 const d=camera.lens?q/(1+q/camera.lens.distance):q;
 return camera.right.map((a,i)=>r*a+u*camera.up[i]+d*camera.depth[i]+(camera.origin?.[i]??0));
}
function bounds(key,p){
 const [x,y,d]=project(key,p.x,p.foot+.012,p.z);
 const c=cameras[key],px=S*PIXEL*cell.scale*(c.actorScale??1)*magnification(c,d);
 return {left:x-cell.ax*px,top:y-cell.ay*px,x,y,d,px};
}
// The ground receives the same soft roof shadows in both renderers. The
// caster footprints follow the house layout; lighting never writes depth.
export function shadowCasters(world){
 return world.houses.map(h=>h.eaves
  ? [h.eaves.x0,h.eaves.x1,h.body.z0-.2,h.eaves.z1]
  : [h.body.x0-.27,h.body.x1+.27,h.body.z0-.21,h.body.z1+.31]);
}
function groundShade(x,y,z,casters){
 if(y>1.935&&y<2.04){
  let shadow=0;
  for(const [x0,x1,z0,z1] of casters){
   const back=Math.max(0,z-z1);
   const edge=Math.min(x-x0-back*.68,x1+back*.68-x,z-z0,z1+.41-z);
   const soft=Math.max(0,Math.min(1,(edge+.07)/.22));
   shadow=Math.max(shadow,soft*soft*(3-2*soft));
  }
  return 1-shadow*.285;
 }
 if(y>=-.001&&y<.033&&x>-.83&&x<6.12){
  const f=Math.max(0,Math.min(1,(2.60-z)/.35,(x+.83)/.24,(6.12-x)/.24));
  if(z>2.17)return 1-.19*f*f*(3-2*f);
 }
 return 1;
}
export function makeSoftware(ctx,sheet,scale=1,interpolateColors=false,extraWidth=0,region=null){
 const fullW=Math.round((atlasW+extraWidth)*scale),fullH=Math.round(atlasH*scale);
 const W=region?.width??fullW,H=region?.height??fullH,S=atlasScale*scale,OX=atlasOX*scale,OY=atlasOY*scale;
 const left=region?.left??0,top=region?.top??0;
 const project=(key,x,y,z)=>{
  if(scale===1&&!region)return projectAt(key,x,y,z,S,OX,OY);
  // Scale the entire projection, including camera offsets, without changing world depth.
  const [a,b,d]=projectAt(key,x,y,z,atlasScale,atlasOX,atlasOY);
  return [a*scale-left,b*scale-top,d];
 };
 let data=null,base=new Uint8ClampedArray(W*H*4),depth=new Float32Array(W*H);
 let cam='angled', scenic=null;
 let back=null,backDepth=null,hillside=null,incidence=null;
 function fill(pixels){
  for(let i=0;i<pixels.length;i+=4){pixels[i]=C[0];pixels[i+1]=C[1];pixels[i+2]=C[2];pixels[i+3]=255;}
 }
 function drawMesh(verts,key,casters,base,depth,faces=null,marks=null,classes=null){
  for(let i=0;i<verts.length;i+=18){
   const a=project(key,verts[i],verts[i+1],verts[i+2]),b=project(key,verts[i+6],verts[i+7],verts[i+8]),c=project(key,verts[i+12],verts[i+13],verts[i+14]);
   // In the horizon study, reject the near-camera strip behind the viewport
   // before the projection can fold triangles back over the scene.
   if(cameras[key].origin&&Math.max(a[2],b[2],c[2])>9.5)continue;
   if(region&&(Math.max(a[0],b[0],c[0])<0||Math.min(a[0],b[0],c[0])>=W||Math.max(a[1],b[1],c[1])<0||Math.min(a[1],b[1],c[1])>=H))continue;
   const denominator=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
   if(Math.abs(denominator)<.00001)continue;
   const xl=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),xr=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])));
   const yl=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),yr=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
   const r=verts[i+3],g=verts[i+4],blue=verts[i+5];
   const facing=faces?surfaceLight(verts,i,cameras[key].depth):null;
   const kind=classes?.[i/18]??0;
   const y0=verts[i+1],y1=verts[i+7],y2=verts[i+13];
   const isGround=casters.length&&Math.max(y0,y1,y2)<2.04&&Math.min(y0,y1,y2)>=-.001;
   for(let y=yl;y<=yr;y++)for(let x=xl;x<=xr;x++){
    const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/denominator;
    const v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/denominator;
    const w=1-u-v;
    if(Math.min(u,v,w)<-.000001)continue;
    const d=a[2]*u+b[2]*v+c[2]*w,j=y*W+x;
    if(d<depth[j]-1e-5)continue;
    depth[j]=d;
    if(marks)marks[j]=kind;
    if(faces){const k=j*3;faces[k]=facing[0];faces[k+1]=facing[1];faces[k+2]=facing[2];}
    const noise=((x*199+y*71+(x*y)%67)%19-9)*.31;
    const light=isGround?groundShade(verts[i]*u+verts[i+6]*v+verts[i+12]*w,y0*u+y1*v+y2*w,verts[i+2]*u+verts[i+8]*v+verts[i+14]*w,casters):1;
    const red=interpolateColors?r*u+verts[i+9]*v+verts[i+15]*w:r;
    const green=interpolateColors?g*u+verts[i+10]*v+verts[i+16]*w:g;
    const blu=interpolateColors?blue*u+verts[i+11]*v+verts[i+17]*w:blue;
    base[j*4]=red*light+noise;base[j*4+1]=green*(.86*light+.14)+noise;base[j*4+2]=blu*(.60*light+.40)+noise;
   }
  }
 }
 function raster(verts,key,casters=[],lamps=null,customGrade=null,sharedSun=null){
  cam=key;scenic=null;
  depth.fill(-Infinity);
  fill(base);
  if(lamps||customGrade)incidence??=new Float32Array(W*H*3);
  const tags=verts.outlineRanges?new Uint8Array(W*H):null;
  const classes=tags?new Uint8Array(verts.length/18):null;
  if(classes)for(const [from,to,kind] of verts.outlineRanges)classes.fill(kind,from/18,to/18);
  drawMesh(verts,key,(lamps||customGrade)?[]:casters,base,depth,(lamps||customGrade)?incidence:null,tags,classes);
  if(customGrade){
   const c=cameras[key],lens=c.lens?{...c.lens,centerY:c.lens.centerY*scale-top}:null;
   scenic=customGrade(base,depth,W,H,{...c,lens,s:S,ox:OX+(c.offset?.[0]??0)*scale-left,oy:OY+(c.offset?.[1]??0)*scale-top,region,fullW,fullH},incidence,sharedSun??sunMap(verts),tags);
  }else if(lamps){
   hillside??=hillsideGeometry();
   back??=new Uint8ClampedArray(W*H*4);
   backDepth??=new Float32Array(W*H);
   backDepth.fill(-Infinity);fill(back);
   drawMesh(hillside,key,[],back,backDepth);
   scenic=scenicRaster(base,depth,W,H,lamps,back,backDepth,{...cameras[key],s:S,ox:OX,oy:OY},incidence,sunMap(verts));
  }
  if(tags&&scenic)inkScenery(scenic,tags,W,H,scale/2.5);
  return scenic;
 }
 function render(p,face,display,reveal=false){
  const b=bounds(cam,p),f=poseFor(face,p.moving,p.dist);
  // An upright sprite has depth that changes with row, not a depth plane tilted back into the wall.
  const rise=cameras[cam].lens?0:cameras[cam].depth[1]/(S*cameras[cam].up[1]);
  let blocked=0,drawn=0;
  if(display){data??=ctx.createImageData(W,H);data.data.set(scenic??base);shadow(p,data.data);}
  for(let y=Math.max(0,Math.floor(b.top));y<Math.min(H,Math.ceil(b.top+b.px*cell.h));y++){
   const sy=Math.floor((y+.5-b.top)/b.px);if(sy<0||sy>=cell.h)continue;
   const depthAtRow=b.d+(cameras[cam].lens?.009:.007)+(b.y-y-.5)*rise;
   for(let x=Math.max(0,Math.floor(b.left));x<Math.min(W,Math.ceil(b.left+b.px*cell.w));x++){
    const sx=Math.floor((x+.5-b.left)/b.px);if(sx<0||sx>=cell.w)continue;
    const tex=4*((f.row*cell.h+sy)*atlasWidth+f.col*cell.w+sx);
    if(sheet[tex+3]<138)continue;
    const ix=y*W+x;
    if(depthAtRow<depth[ix]){
     blocked++;
     if(display&&reveal){
      const light=[214,224,200];
      for(let k=0;k<3;k++)data.data[ix*4+k]=data.data[ix*4+k]*.37+(sheet[tex+k]*.43+light[k]*.57)*.63;
     }
     continue;
    }
    drawn++;
    if(display){data.data[ix*4]=sheet[tex];data.data[ix*4+1]=sheet[tex+1];data.data[ix*4+2]=sheet[tex+2];}
   }
  }
  if(display)ctx.putImageData(data,0,0);
  return {blocked:blocked/Math.max(1,blocked+drawn),revealed:reveal&&blocked>0};
 }
 function shadow(p,pixels){
  const [cx,cy,d]=project(cam,p.x,p.foot+.018,p.z);
  const mag=magnification(cameras[cam],d),a=S*.28*mag,b=S*.103*mag;
  for(let y=Math.max(0,Math.ceil(cy-b));y<=Math.min(H-1,Math.floor(cy+b));y++){
   for(let x=Math.max(0,Math.ceil(cx-a));x<=Math.min(W-1,Math.floor(cx+a));x++){
    const index=y*W+x;
    if(((x-cx)/a)**2+((y-cy)/b)**2>1||Math.abs(depth[index]-d)>.22)continue;
    for(let j=0;j<3;j++)pixels[index*4+j]*=.72;
   }
  }
 }
 function visible(key,x,y,z,tolerance=.07){
  const [a,b,d]=project(key,x,y,z), ix=Math.floor(a),iy=Math.floor(b);
  return ix>=0&&ix<W&&iy>=0&&iy<H&&d>=depth[ix+iy*W]-tolerance;
 }
 function paintActor(g,p,face,left,top,outputScale=1){
  const strict=cam==='worldAtlas'||cam==='islandHorizon', c=cameras[cam], lift=strict?.003:.012;
  const [x,y,d]=project(cam,p.x,p.foot+lift,p.z);
  const art=p.pose,w0=art?.w??cell.w,h0=art?.h??cell.h;
  const pix=S*PIXEL*(p.actorScale??c.actorScale??1)*magnification(c,d)*(art?.relative??cell.scale);
  const x0=x-(art?.ax??cell.ax)*pix,y0=y-(art?.ay??cell.ay)*pix;
  const xx=Math.floor((Math.min(x0,x-S*.079)-left)*outputScale),yy=Math.floor((y0-top)*outputScale);
  const w=Math.ceil((Math.max(x0+pix*w0,x+S*.079)-left)*outputScale)-xx+1;
  const h=Math.ceil((Math.max(y0+pix*h0,y+S*.038)-top)*outputScale)-yy+1;
  const patch=g.createImageData(w,h),f=art?null:poseFor(face,p.moving,p.dist),pixels=art?.pixels??sheet;
  const upper=c.origin?project(cam,p.x,p.foot+lift+.12,p.z):null;
  const rise=upper?(upper[2]-d)/(y-upper[1]):c.lens?0:c.depth[1]/(S*c.up[1]);
  const source=(u,v)=>{
   u=Math.floor(u);v=Math.floor(v);
   return u>=0&&u<w0&&v>=0&&v<h0?pixels[((art.y+v)*art.width+art.x+u)*4+3]:0;
  };
  const rad=(p.inkWidth??1.24)/(pix*outputScale),ink=p.ink;
  let blocked=0,drawn=0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   // In the zoomed map, sample the sprite at final viewport resolution.
   // Geometry occlusion still uses the corresponding cached world depth.
   const atX=(xx+i+.5)/outputScale+left,atY=(yy+j+.5)/outputScale+top;
   const ax=Math.floor(atX),ay=Math.floor(atY),a=ay*W+ax;
   if(ax<0||ax>=W||ay<0||ay>=H)continue;
   const k=(j*w+i)*4,k0=a*4;
   const sx=Math.floor((atX-x0)/pix),sy=Math.floor((atY-y0)/pix),texture=4*(art?((art.y+sy)*art.width+art.x+sx):((f.row*cell.h+sy)*atlasWidth+f.col*cell.w+sx));
   const opaque=sx>=0&&sx<w0&&sy>=0&&sy<h0&&pixels[texture+3]>=138;
   const front=d+(strict?.0015:.007)+(y-atY)*rise>=depth[a];
   const sprite=opaque&&front;
   const line=ink&&art&&front&&!opaque?actorContour(source,(atX-x0)/pix,(atY-y0)/pix,rad):0;
   if(opaque){if(sprite)drawn++;else blocked++;}
   let shade=((ax-x)/(S*.068))**2+((ay-y)/(S*.029))**2<1&&Math.abs(depth[a]-d)<.15;
   if(strict&&shade){
    // Projected shadows belong on the surface under the sprite's feet,
    // never on the roof or cliff that obscures those feet.
    const [wx,wy,wz]=unprojectSample({...c,lens:c.lens?{...c.lens,centerY:c.lens.centerY*scale-top}:null},ax+.5,ay+.5,depth[a],S,OX+(c.offset?.[0]??0)*scale-left,OY+(c.offset?.[1]??0)*scale-top);
    shade=Math.abs(wy-p.foot)<.028&&Math.hypot(wx-p.x,wz-p.z)<.085;
   }
   if(!sprite&&!shade&&!line)continue;
   // A tiny alpha patch preserves the cached backdrop and its depth-tested occlusion.
   if(sprite){for(let j=0;j<3;j++)patch.data[k+j]=pixels[texture+j];}
   else if(line){for(let j=0;j<3;j++)patch.data[k+j]=ink[j];}
   else{for(let j=0;j<3;j++)patch.data[k+j]=(scenic??base)[k0+j]*.74;}
   patch.data[k+3]=line||255;
  }
  return {patch,x:xx,y:yy,blocked,drawn};
 }
 return {raster,render,visible,paintActor,project,width:W,height:H};
}
export const vs=`
 attribute vec3 pos; attribute vec3 color; attribute vec2 uv;
 uniform vec3 cr,cu,cd; uniform vec2 shift; uniform vec3 lens; uniform mediump int mode;
 varying mediump vec3 dye; varying mediump vec2 tex; varying mediump vec3 world;
 void main(){
  dye=color;tex=uv;world=pos;
  if(mode==4){gl_Position=vec4(pos,1.0);return;}
  float d=dot(pos,cd);vec2 center=vec2(${(2*OX/W-1).toFixed(8)}+shift.x,lens.y);
  vec2 p=vec2(center.x+dot(pos,cr)*${(2*S/W).toFixed(8)},${(1-2*OY/H).toFixed(8)}+shift.y+dot(pos,cu)*${(2*S/H).toFixed(8)});
  if(lens.x>0.0){
   float f=lens.x/max(.01,lens.x-d);
   gl_Position=vec4(center+(p-center)*f*lens.z,-d*f*.023,1.0);
  }else gl_Position=vec4(p,-d*.063,1.0);
 }
`;
export const fs=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
 precision highp float;
 #else
 precision mediump float;
 #endif
 varying mediump vec3 dye; varying mediump vec2 tex; varying mediump vec3 world;
 uniform mediump int mode; uniform sampler2D atlas; uniform sampler2D scenic; uniform vec4 casters[3];
 float groundShade(vec3 p){
  if(p.y>1.935 && p.y<2.04){
   float shadow=0.0;
   for(int i=0;i<3;i++){
    vec4 r=casters[i];
    float back=max(0.0,p.z-r.w);
    float edge=min(min(p.x-r.x-back*.68,r.y+back*.68-p.x),min(p.z-r.z,r.w+.41-p.z));
    shadow=max(shadow,smoothstep(-.07,.15,edge));
   }
   return 1.0-shadow*.285;
  }
  if(p.y>=-.001 && p.y<.033 && p.z>2.17 && p.x>-.83 && p.x<6.12){
   float f=clamp(min((2.60-p.z)/.35,min((p.x+.83)/.24,(6.12-p.x)/.24)),0.0,1.0);
   return 1.0-.19*f*f*(3.0-2.0*f);
  }
  return 1.0;
 }
 void main(){
  if(mode==4){gl_FragColor=texture2D(scenic,tex);return;}
  if(mode==1 || mode==3){
   vec4 p=texture2D(atlas,tex);if(p.a<.54)discard;
   gl_FragColor=mode==3?vec4(mix(p.rgb,vec3(.8392,.8784,.7843),.57),.63):vec4(p.rgb,1.0);
   return;
  }
  if(mode==2){gl_FragColor=vec4(dye,.25);return;}
  vec2 pix=floor(gl_FragCoord.xy);
  float n=fract(dot(pix,vec2(.371,.277))+mod(pix.x*pix.y,67.0)*.081)*.019-.0095;
  float f=groundShade(world);
  gl_FragColor=vec4(dye*mix(vec3(f),vec3(1.0),vec3(0.0,.14,.40))+n,1.0);
 }
`;
function makeGPU(gl,im){
 function sh(kind,source){const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();
 gl.attachShader(program,sh(gl.VERTEX_SHADER,vs));gl.attachShader(program,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const attrs=Object.fromEntries(['pos','color','uv'].map(n=>[n,gl.getAttribLocation(program,n)]));
 const u=Object.fromEntries(['cr','cu','cd','shift','lens','mode','atlas'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const castersLocation=gl.getUniformLocation(program,'casters[0]');
 gl.useProgram(program);
 const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 gl.uniform1i(u.atlas,0);
 const bg=gl.createBuffer(),dynamic=gl.createBuffer(),quad=gl.createBuffer(),backdrop=gl.createTexture();
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,backdrop);
 for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);
 gl.uniform1i(gl.getUniformLocation(program,'scenic'),1);
 const corners=[[-1,1,0,0],[-1,-1,0,1],[1,-1,1,1],[1,1,1,0]];
 gl.bindBuffer(gl.ARRAY_BUFFER,quad);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,1,2,0,2,3].flatMap(i=>{const [x,y,u,v]=corners[i];return [x,y,0,0,0,0,u,v];})),gl.STATIC_DRAW);
 let useScenic=false;

 let len=0;
 function raster(verts,casters,scenic){
  useScenic=!!scenic;
  if(scenic){gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,scenic);}
  gl.uniform4fv(castersLocation,new Float32Array(casters.flat()));
  const packed=new Float32Array((verts.length/6)*8);
  for(let i=0,j=0;i<verts.length;i+=6,j+=8){packed.set(verts.subarray(i,i+3),j);for(let k=3;k<6;k++)packed[j+k]=verts[i+k]/255;}
  gl.bindBuffer(gl.ARRAY_BUFFER,bg);gl.bufferData(gl.ARRAY_BUFFER,packed,gl.STATIC_DRAW);len=packed.length/8;
 }
 function select(buf){
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  for(const [n,k,o] of [['pos',3,0],['color',3,12],['uv',2,24]]){
   gl.enableVertexAttribArray(attrs[n]);gl.vertexAttribPointer(attrs[n],k,gl.FLOAT,false,32,o);
  }
 }
 function render(key,p,face,reveal){
  const c=cameras[key];
  gl.viewport(0,0,W,H);gl.clearColor(C[0]/255,C[1]/255,C[2]/255,1);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.uniform3fv(u.cr,c.right);gl.uniform3fv(u.cu,c.up);gl.uniform3fv(u.cd,c.depth);
  gl.uniform2f(u.shift,2*(c.offset?.[0]??0)/W,-2*(c.offset?.[1]??0)/H);
  gl.uniform3f(u.lens,c.lens?.distance??0,c.lens?1-2*c.lens.centerY/H:0,c.lens?.zoom??1);
  if(useScenic){
   gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
   gl.uniform1i(u.mode,4);select(quad);gl.drawArrays(gl.TRIANGLES,0,6);
   gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   gl.colorMask(false,false,false,false);
  }
  gl.uniform1i(u.mode,0);select(bg);gl.drawArrays(gl.TRIANGLES,0,len);
  if(useScenic)gl.colorMask(true,true,true,true);
  const sh=[];for(let i=0;i<24;i++){
   const a=i*Math.PI/12,b=a+Math.PI/12;
   for(const [x,z] of [[p.x,p.z],[p.x+.28*Math.cos(a),p.z+.22*Math.sin(a)],[p.x+.28*Math.cos(b),p.z+.22*Math.sin(b)]])
    sh.push(x,p.foot+.026,z,.08,.10,.07,0,0);
  }
  select(dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sh),gl.STREAM_DRAW);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1i(u.mode,2);gl.drawArrays(gl.TRIANGLES,0,sh.length/8);gl.disable(gl.BLEND);gl.depthMask(true);
  const f=poseFor(face,p.moving,p.dist);
  const values=[];
  const pts=[[0,0],[cell.w,0],[cell.w,cell.h],[0,cell.h]];
  for(const i of [0,1,2,0,2,3]){
   const [x,y]=pts[i],scale=PIXEL*cell.scale*(c.actorScale??1),d=(x-cell.ax)*scale,h=(cell.ay-y)*scale;
   // Keep the same on-screen footprint while keeping the sprite vertical in the world.
   const up=c.lens?c.up:[0,1/c.up[1],0],bias=c.lens?.005:.007;
   values.push(p.x+d*c.right[0]+h*up[0]+c.depth[0]*bias,p.foot+.012+h*up[1]+c.depth[1]*bias,p.z+d*c.right[2]+h*up[2]+c.depth[2]*bias,1,1,1,(f.col*cell.w+x)/im.width,(f.row*cell.h+y)/im.height);
  }
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(values),gl.STREAM_DRAW);
  if(reveal){
   // Draw only occluded pixels as a muted silhouette, without moving the wall or changing the depth buffer.
   gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.enable(gl.BLEND);
   gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.uniform1i(u.mode,3);gl.drawArrays(gl.TRIANGLES,0,6);
   gl.disable(gl.BLEND);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);
  }
  gl.uniform1i(u.mode,1);gl.drawArrays(gl.TRIANGLES,0,6);
 }
 return {raster,render};
}
export async function createRenderer(canvas){
 const image=new Image();image.src=hizukiAtlas;await image.decode();
 const scratch=document.createElement('canvas');scratch.width=atlasWidth;scratch.height=atlasHeight;
 const helper=scratch.getContext('2d',{willReadFrequently:true});helper.drawImage(image,0,0);
 let gpu, ctx, gpuError;
 try{
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
  if(gl)gpu=makeGPU(gl,image);
 }catch(e){gpuError=e;console.warn(e);}
 if(gpuError){const next=canvas.cloneNode();canvas.replaceWith(next);canvas=next;}
 if(!gpu)ctx=canvas.getContext('2d',{alpha:false});
 const cpu=makeSoftware(ctx??helper,helper.getImageData(0,0,atlasWidth,atlasHeight).data);
 return {
  kind:gpu?'WebGL':'互換描画',
  setup:(verts,cam,world,toon=false)=>{
   const lights=shadowCasters(world);
   const lamps=toon?world.lamps.map(l=>project(cam,l.x,l.y+.65,l.z+.15)):null;
   const scenic=cpu.raster(verts,cam,lights,lamps);
   gpu?.raster(verts,lights,scenic);
  },
  setupLandscape:(verts,cam,grade)=>{
   const noBuildings=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];
   const image=cpu.raster(verts,cam,[],null,grade);
   gpu?.raster(verts,noBuildings,image);
  },
  visible:cpu.visible,
  paint:(key,p,face,reveal=false)=>{gpu?.render(key,p,face,reveal);return cpu.render(p,face,!gpu,reveal);}
 };
}
