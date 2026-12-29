import {daylightPanorama,daylightView} from './daylight-sky.mjs?v=waterSky1';
// Depth-buffered fallback for browsers without WebGL 2. It projects the same
// 3D surfaces and samples the same source textures; no scene screenshot is used.
import * as T from './assets/three.mjs';
import {SUN} from './valley-life.mjs?v=walkAssist1';
import {eyePatchWeight} from './hizuki-eye-paint.mjs?v=valley23';
import {celTone,heroBattleFill} from './character-cel.mjs?v=contactGrade1';
import {shadeBand} from './toon.mjs';
import {INK_STYLE,inkSampling,inkDepth,inkEdgeWeight} from './ink-style.mjs?v=inkScale1';
import {maps} from './materials.mjs?v=naturalForest1';
import {clipNear,sampleCoord,depthOver} from './raster-math.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,f)=>a+(b-a)*f;
const srgb=v=>255*(v<=.0031308?12.92*v:1.055*v**.41666667-.055);
const lit=new Map();
const rgb=(r,g,b)=>{const k=(r*80|0)*16384+(g*80|0)*128+(b*80|0);let val=lit.get(k);if(!val){val=[srgb(clamp(r,0,1)),srgb(clamp(g,0,1)),srgb(clamp(b,0,1))];lit.set(k,val);}return val;};
function sampleImage(im,cache,bump){
 if(!im?.width)return null;
 const prior=cache.get(im);if(prior&&prior.bump===bump)return prior;
 const c=document.createElement('canvas'),aspect=im.width/im.height,scale=Math.min(.99,384/Math.max(im.width,im.height));
 c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(c.width/aspect));
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);
 const x={p:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height,bump};cache.set(im,x);return x;
}
function cacheShape(mesh,cache){
 const prior=cache.get(mesh);
 if(prior&&(!mesh.userData.foregroundBatch||(prior.geometry===mesh.geometry&&prior.indexVersion===mesh.geometry.index?.version)))return prior;
 const g=mesh.geometry,eye=g.getAttribute('eyeProjection'),p=g.getAttribute('position'),n=g.getAttribute('normal'),col=g.getAttribute('color'),uv=g.getAttribute('uv');
 const idx=g.index?.array, f=g.getAttribute('foliagePiece'),tris=[];const c=mesh.material.color??{r:1,g:1,b:1};
 for(let i=0;i<(idx?.length??p.count);i+=3){
  const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,d=idx?idx[i+2]:i+2;
  const paint=mesh.material.userData.rockPaint&&col;
  const rr=paint?(col.getX(a)+col.getX(b)+col.getX(d))/3:col?.getX(a)??c.r,
        gg=paint?(col.getY(a)+col.getY(b)+col.getY(d))/3:col?.getY(a)??c.g,
        bb=paint?(col.getZ(a)+col.getZ(b)+col.getZ(d))/3:col?.getZ(a)??c.b;
  const nx=n?.getX(a)??0,ny=n?.getY(a)??1,nz=n?.getZ(a)??0;
  const shade=mesh.material.isMeshBasicMaterial?1:shadeBand(nx,ny,nz);
  const tone=rgb(rr*shade,gg*shade,bb*shade);
  const nearEye=eye&&Math.max(eye.getZ(a),eye.getZ(b),eye.getZ(d))>.065&&
   Math.min(eye.getX(a),eye.getX(b),eye.getX(d))<1&&Math.max(eye.getX(a),eye.getX(b),eye.getX(d))>0&&
   Math.min(eye.getY(a),eye.getY(b),eye.getY(d))<1&&Math.max(eye.getY(a),eye.getY(b),eye.getY(d))>0;
  tris.push(mesh.userData.characterCel?[a,b,d,tone,nx,ny,nz,rr,gg,bb,!!nearEye]:[a,b,d,tone]);
 }
 const out={p,uv,eye,tris, projected:new Float32Array(p.count*3), f,geometry:g,indexVersion:g.index?.version};
 cache.set(mesh,out);return out;
}
export function foregroundTriangleRange(mesh,length){
 if(mesh.userData.foregroundBatch){
  const {start,count}=mesh.geometry.drawRange;
  return [Math.min(length,start/3),Math.min(length,(start+count)/3)];
 }
 return [0,mesh.userData.transient?Math.min(length,mesh.geometry.drawRange.count/3):length];
}
export function makePaint3D(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}), view=new T.Matrix4(), temp=new T.Matrix4(), spriteWorld=new T.Matrix4(), imgCache=new WeakMap(), geoCache=new WeakMap();
 let w=576,h=324, pix, depth, form, ink=false, prev=0, clock=0, frameMS=0, fx=0,fy=0,screenCx=0,xMin=0,xMax=0, reduced=false,stroke=inkSampling(576,324,576,324);
 const opaque=[],alpha=[],cameraPosition=new T.Vector3(),sun=new T.Vector3(...SUN).normalize();
 function resize(ww,hh){
  const factor=Math.min(1,720/Math.max(ww,hh));w=canvas.width=Math.round(ww*factor);h=canvas.height=Math.round(hh*factor);
  stroke=inkSampling(ww,hh,w,h);
  pix=ctx.createImageData(w,h);depth=new Float32Array(w*h);form=new Uint8Array(w*h);
 }
 function sky(camera,scene){
  const p=pix.data; depth.fill(0);form.fill(0);
  if(scene.userData.daylightSky){
   const {data,width,height}=daylightPanorama(),{offset,span}=daylightView(camera,performance.now()/1000,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??reduced);
   const xs=new Uint16Array(w);
   for(let x=0;x<w;x++){let u=(x/w-.5)*span+offset;u-=Math.floor(u);xs[x]=Math.floor(u*width);}
   for(let y=0;y<h;y++){
    const sy=Math.min(height-1,Math.floor((1-y/h)*height))*width;
    for(let x=0;x<w;x++){const src=(sy+xs[x])*4,i=(y*w+x)*4;p[i]=data[src];p[i+1]=data[src+1];p[i+2]=data[src+2];p[i+3]=255;}
   }
   return;
  }
  const look=-camera.matrixWorld.elements[9];
  for(let y=0;y<h;y++){
    const k=clamp(y/h*.98-look*.51-.1,0,1);
    const r=ink?lerp(176,238,k):lerp(112,223,k),g=ink?lerp(194,227,k):lerp(164,224,k),b=ink?lerp(176,199,k):lerp(190,204,k);
    const cloudRow=new Float32Array((w+3)>>2);for(let j=0;j<cloudRow.length;j++){const u=j*4/w+camera.matrixWorld.elements[8]*.92;cloudRow[j]=Math.max(0,Math.sin(u*6.7+y*.019)+.63*Math.sin(u*15.1+y*.045)+.31*Math.sin(u*31.9-y*.018)-.88)*Math.max(0,.36-y/h*.55);}
    for(let x=0;x<w;x++){
     // Soft overhead cloud bands, stable in scene space as the camera turns.
     const cloud=cloudRow[x>>2];
     const n=(x+y*w)*4;p[n]=r+(244-r)*cloud;p[n+1]=g+(242-g)*cloud;p[n+2]=b+(229-b)*cloud;p[n+3]=255;
    }
  }
 }
 function raster(aa,bb,cc,material){
   const [r,g,b]=material.color, [ax,ay,az,au,av,ad]=aa,[bx,by,bz,bu,bv,bd]=bb,[cx,cy,cz,cu,cv,cd]=cc;
   const a=1/az,d=1/bz,e=1/cz;
   const x0=ax*fx*a+screenCx,y0=h*.5-ay*fy*a,x1=bx*fx*d+screenCx,y1=h*.5-by*fy*d,x2=cx*fx*e+screenCx,y2=h*.5-cy*fy*e;
   const loX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)), hiX=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5));
   const loY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)), hiY=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));
   if(loX>hiX||loY>hiY)return;
   const den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);
   if(Math.abs(den)<.001)return;
   const uX=(y1-y2)/den,uY=(x2-x1)/den,vX=(y2-y0)/den,vY=(x0-x2)/den;
   const p=pix.data,m=material.pattern,t0=material.opacity,wet=material.wet,avg=(az+bz+cz)/3;
   const eye=material.eyePaint;
   const t=material.tex?.levels?material.tex.levels[avg>21?3:avg>11?2:avg>5?1:0]:material.tex,colorOnly=!t&&!m&&!wet;
   let hx=0,hy=1,hz=0;
   if(wet&&material.reflect){
    const x=(au+bu+cu)/3,z=(av+bv+cv)/3;
    const dx=cameraPosition.x-x,dy=cameraPosition.y-Math.max(-.56,1.83-z*.139)+.255,dz=cameraPosition.z-z;
    const f=1/(Math.hypot(dx,dy,dz)||1);
    hx=dx*f+sun.x;hy=dy*f+sun.y;hz=dz*f+sun.z;
    const scale=1/Math.hypot(hx,hy,hz);hx*=scale;hy*=scale;hz*=scale;
   }
   const fade=clamp((az+bz+cz-72)/239,0,material.distanceFog??.68);
   const fogR=ink?222:175,fogG=ink?221:202,fogB=ink?202:207;
   const uu=a*au,vv=a*av,ud=d*bu,vd=d*bv,ue=e*cu,ve=e*cv;
   for(let y=loY;y<=hiY;y++){
    const py=y+.5-y2,px=loX+.5-x2;let U=uX*px+uY*py,V=vX*px+vY*py;
    for(let x=loX;x<=hiX;x++,U+=uX,V+=vX){
     const W=1-U-V;if(Math.min(U,V,W)<-.000025)continue;
     const dep=U*a+V*d+W*e,at=x+y*w;if(dep<=depth[at])continue;
     if(material.reveal<1){
      const threshold=x*.75487766+y*.56984029;
      if(threshold-Math.floor(threshold)>=material.reveal)continue;
     }
     let cr=r,cg=g,cb=b,A=t0;
     if(!colorOnly){
      const u=(U*uu+V*ud+W*ue)/dep,v=(U*vv+V*vd+W*ve)/dep;
      if(t){
       let i;if(m)i=(sampleCoord(u,t.w)+sampleCoord(v,t.h)*t.w)*4;
       else i=(clamp(u*t.w|0,0,t.w-1)+clamp((1-v)*t.h|0,0,t.h-1)*t.w)*4;
       const ar=t.p[i+3];
       if(eye){
        const z=(U*a*ad+V*d*bd+W*e*cd)/dep;
        const f=eyePatchWeight(u,v,z,ar/255),light=material.eyeLight;
        if(f>0){
         cr=lerp(cr,t.p[i]*light,f);cg=lerp(cg,t.p[i+1]*light,f);cb=lerp(cb,t.p[i+2]*light,f);
        }
       }else if(!m&&!depthOver(dep,depth[at],ar))continue;
       else if(m){
        const f=material.strength;
        if(m==='grassmat'||m==='pathmat') {
          cr=lerp(cr,t.p[i]*.98,f);cg=lerp(cg,t.p[i+1]*.98,f);cb=lerp(cb,t.p[i+2]*.98,f);
        }else{const s=.62+(t.p[i]+t.p[i+1]+t.p[i+2])*.00091;cr*=s;cg*=s;cb*=s;}
       }else{cr=t.p[i];cg=t.p[i+1];cb=t.p[i+2];
        const l=(cr*.27+cg*.57+cb*.16),q=Math.floor(l/21+.34)*21-l;
        cr+=q*.56;cg+=q*.56;cb+=q*.56;
        if(material.ink&&t.p[i+3]>210){
         const X=(i>>2)%t.w,Y=(i>>2)/t.w|0;
         if(X>1&&Y>1&&X<t.w-2&&Y<t.h-2&&(t.p[i-5]<91||t.p[i+11]<91||t.p[i+3-8*t.w]<91||t.p[i+3+8*t.w]<91)){
          cr*=.74;cg*=.77;cb*=.70;
         }
        }
        A*=ar<230?Math.min(1,ar/210):1;}
      }else if(material.brook){
       const grad=.52+.34*Math.sin(v*.89+u*1.74+Math.sin(v*1.21)*.65);
       const gleam=Math.max(0,Math.sin(v*1.21-clock*1.8+u*4.6))**3;
       cr=lerp(64,101,grad)+gleam*11;cg=lerp(122,164,grad)+gleam*16;cb=lerp(117,151,grad)+gleam*17;
      }else if(wet){
       const flow=u>10.6, a1=Math.sin(v*17.7-clock*(flow?5.8:1.1)+Math.sin(u*7+v*2.1)*2.2), a2=Math.sin(u*13.3+v*6.3+Math.sin(v*3.4-clock*.7)*1.5);
       const point=Math.max(0,a1*.65+a2*.35), lum=point*point*point*point*(flow?82:36);
       const base=flow?.49:.35, canopy=.5+.5*Math.sin(u*.77+v*.41);
       cr=lerp(cr,119+42*canopy,base)+lum;cg=lerp(cg,173+25*canopy,base)+lum;cb=lerp(cb,175+37*canopy,base)+lum*.75;A=flow?.84:.90;
      }
     }
     if(wet&&material.reflect){
      const u=(U*uu+V*ud+W*ue)/dep,v=(U*vv+V*vd+W*ve)/dep,flow=u>10.6?1:.2;
      const cross=Math.sin(u*11-v*2.8+clock*(.6+flow*1.97)),nx=.10*Math.sin(u*5.4+v*7.2-clock*(1.1+flow*4.1))+.11*cross;
      const nz=.10*cross+.12*Math.sin(v*16.5+u*1.8-clock*(.75+flow*3.5))-.105*flow;
      const spec=clamp((hx*nx+hy+hz*nz)/Math.sqrt(1+nx*nx+nz*nz),0,1)**37;
      const lit=clamp(.44+.64*Math.sin(v*.53+u*.46)+.22*Math.cos(v*.91),.12,1);
      const glint=(80+52*spec)*spec*lit;
      cr+=glint;cg+=glint*.90;cb+=glint*.67;
     }
     const i=at*4,f=wet?fade*.7:fade, ia=1-A;
     p[i]=p[i]*ia+lerp(cr,fogR,f)*A;p[i+1]=p[i+1]*ia+lerp(cg,fogG,f)*A;p[i+2]=p[i+2]*ia+lerp(cb,fogB,f)*A;
     if(material.writes){depth[at]=dep;form[at]=material.form??0;}
    }
   }
 }
 function triangle(a,b,c,mat){
  if(Math.max(a[2],b[2],c[2])<.12)return;
  if(Math.min(a[2],b[2],c[2])>=.12){raster(a,b,c,mat);return;}
  const cap=clipNear([a,b,c],.12);for(let i=1;i+1<cap.length;i++)raster(cap[0],cap[i],cap[i+1],mat);
 }
 function mesh(m){
  const mat=m.material, info=mat.userData?.terrainPattern;let im;
  if(info&&maps[info.key]){const a=maps[info.key];im={p:a.p,w:a.size??128,h:a.size??128,levels:a.levels};}
  else if(mat.map?.image)im=sampleImage(mat.map.image,imgCache,0);
  const eyeTex=m.userData.eyeMap?sampleImage(m.userData.eyeMap.image,imgCache,0):null;
  if(mat.map&&!im)return;
  const wet=!!m.userData.water,k=info?.scale??1,transparent=(!mat.map&&mat.transparent)||m.userData.foregroundSoft||wet;
  const mInfo={tex:im,pattern:info?.key,color:null,strength:info?.key==='grassmat'?.40:info?.key==='pathmat'?.39:.48,opacity:mat.opacity??1,reveal:m.userData.reveal??1,wet,reflect:!!mat.uniforms?.reflection?.value,brook:m.userData.brook,ink:!!mat.alphaTest,form:m.userData.inkForm??0,distanceFog:m.userData.distanceFog,writes:!transparent||wet};
  temp.multiplyMatrices(view,m.matrixWorld);const M=temp.elements,{p,uv,eye,tris,projected}=cacheShape(m,geoCache);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=i*3;projected[q]=M[0]*x+M[4]*y+M[8]*z+M[12];projected[q+1]=M[1]*x+M[5]*y+M[9]*z+M[13];projected[q+2]=-(M[2]*x+M[6]*y+M[10]*z+M[14]);}
  const figure=m.userData.characterCel, wm=m.matrixWorld.elements, battleFill=heroBattleFill(m.userData.heroInBattle);
  const sx=sun.x*wm[0]+sun.y*wm[1]+sun.z*wm[2],sy=sun.x*wm[4]+sun.y*wm[5]+sun.z*wm[6],sz=sun.x*wm[8]+sun.y*wm[9]+sun.z*wm[10];
  function pt(n){const i=n*3;if(mInfo.eyePaint)return [projected[i],projected[i+1],projected[i+2],eye.getX(n),eye.getY(n),eye.getZ(n)];return [projected[i],projected[i+1],projected[i+2],info||wet?p.getX(n)*k:(uv?.getX(n)??0),info||wet?(p.getZ(n)+(info?p.getY(n)*.82:0))*k:(uv?.getY(n)??0)];}
  const [begin,end]=foregroundTriangleRange(m,tris.length);
  for(let i=begin;i<end;i++){
   const [a,b,c,color,nx,ny,nz,rr,gg,bb,nearEye]=tris[i];
   const d0=projected[a*3+2],d1=projected[b*3+2],d2=projected[c*3+2];
   if(Math.max(d0,d1,d2)<.12)continue;
   if(Math.min(d0,d1,d2)> .12){
    const fx0=projected[a*3]/d0,fx1=projected[b*3]/d1,fx2=projected[c*3]/d2, fy0=projected[a*3+1]/d0,fy1=projected[b*3+1]/d1,fy2=projected[c*3+1]/d2;
    const Ly=h*.52/fy;
    if((Math.max(fx0,fx1,fx2)<xMin)||(Math.min(fx0,fx1,fx2)>xMax)||(Math.max(fy0,fy1,fy2)<-Ly)||(Math.min(fy0,fy1,fy2)>Ly))continue;
   }
   mInfo.eyePaint=!!(nearEye&&eyeTex);mInfo.tex=mInfo.eyePaint?eyeTex:im;
   if(figure){
    const light=celTone(sx*nx+sy*ny+sz*nz);
    const fill=battleFill*Math.max(0,Math.min(1,(M[2]*nx+M[6]*ny+M[10]*nz+.12)/.9));
    const band=lerp(light,Math.max(light,.91),fill);
    mInfo.color=rgb(rr*band*(1+.033*fill),gg*band,bb*band*(1-.036*fill));
     if(mInfo.eyePaint)mInfo.eyeLight=band**.41666667;
   }
   else mInfo.color=color;
   triangle(pt(a),pt(b),pt(c),mInfo);
  }
 }
 function outline(){
  const p=pix.data,s=INK_STYLE,dx=stroke.xTexels,dy=stroke.yTexels*w;
  for(let y=stroke.yTexels;y<h-stroke.yTexels;y++)for(let x=dx;x<w-dx;x++){
   const i=x+y*w;if(form[i]>=2)continue; // preserve actors and markers
   const d=inkDepth(depth[i]);if(d<=s.nearStart)continue;
   const g=inkEdgeWeight(d,inkDepth(depth[i-dx]),inkDepth(depth[i+dx]),inkDepth(depth[i-dy]),inkDepth(depth[i+dy]))*s.opacity*stroke.strength;
   if(g){const j=i*4;p[j]=lerp(p[j],s.cpuColor[0],g);p[j+1]=lerp(p[j+1],s.cpuColor[1],g);p[j+2]=lerp(p[j+2],s.cpuColor[2],g);}
  }
 }
 const point=new T.Vector3();
 function sprite(m,now){
  const t=sampleImage(m.material.map?.image,imgCache,m.material.map.version);if(!t)return;
  m.getWorldPosition(point).applyMatrix4(view);const x=point.x,y=point.y,z=-point.z;if(z<.14)return;
  const lx=x-m.scale.x*m.center.x,rx=lx+m.scale.x,loY=y-m.scale.y*m.center.y,hiY=loY+m.scale.y;
  const mat={tex:t,pattern:null,color:[255,255,255],opacity:1,reveal:m.userData.reveal??1,wet:false,ink:true,writes:true,form:m.userData.inkForm??0};
  triangle([lx,loY,z,0,0],[rx,loY,z,1,0],[rx,hiY,z,1,1],mat);
  triangle([lx,loY,z,0,0],[rx,hiY,z,1,1],[lx,hiY,z,0,1],mat);
 }
 return {isSoftware:true,setPixelRatio(){},setSize:resize,
   render(scene,cam){
    const now=performance.now();if(now-prev<44)return;prev=now; clock=scene.userData.clock??0; const t=now;
    ink=!!scene.userData.ink;cam.updateMatrixWorld();cameraPosition.copy(cam.position);scene.updateMatrixWorld();view.copy(cam.matrixWorldInverse);const projection=cam.projectionMatrix.elements;
    fx=w*.5*projection[0];fy=h*.5*projection[5];screenCx=w*.5*(1-projection[8]);
    xMin=(-w*.02-screenCx)/fx;xMax=(w*1.02-screenCx)/fx;
    sky(cam,scene);opaque.length=0;alpha.length=0;
    scene.traverseVisible(m=>{
     if(m.isSprite)opaque.push(m);
     else if(m.isMesh){if(m.userData.water||m.material.transparent)alpha.push(m);else opaque.push(m);}
    });
    for(const m of opaque){if(m.isSprite)sprite(m,now);else mesh(m);}
    // Draw water before contact shadows/foam; opaque rocks remain registered in the depth buffer.
    alpha.sort((a,b)=>Number(!!b.userData.water)-Number(!!a.userData.water));
    for(const m of alpha)mesh(m);
    outline();ctx.putImageData(pix,0,0);frameMS=performance.now()-t;
    canvas.dataset.frameMs=frameMS.toFixed(1);
   }
 };
}
