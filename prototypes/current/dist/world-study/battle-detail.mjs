// Local, one-shot surface and light pass for the close coastal battlefield.
// Depth, texel scale, ground and sunlight are all in map world units.
const W=660,H=420,N=448,SPAN=2.85,S=N/SPAN;
const clamp=(u)=>Math.max(0,Math.min(1,u));
const smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const unit=(x,y,z)=>{const l=Math.hypot(x,y,z);return [x/l,y/l,z/l];};
const hash=(x,y,z)=>{const i=Math.imul(x^91247,374761393)^Math.imul(y,668265263)^Math.imul(z,2246822519);return ((Math.imul(i^(i>>>13),1274126177)>>>12)&1023)/1023;};
export function battleLight(cam,event){
 const sun=unit(-.65*cam.side[0]-.28*cam.forward[0],.78,-.65*cam.side[2]-.28*cam.forward[2]),[lx,ly,lz]=sun;
 const [ux,uy,uz]=unit(lz,0,-lx);
 const vx=ly*uz-lz*uy,vy=lz*ux-lx*uz,vz=lx*uy-ly*ux;
 const mx=(event.hero.x+event.foe.x)*.5,my=(event.hero.foot+event.foe.foot)*.5,mz=(event.hero.z+event.foe.z)*.5;
 const depths=new Float32Array(N*N).fill(-Infinity);
 const project=(x,y,z)=>{
  x-=mx;y-=my;z-=mz;
  return [N*.5+S*(x*ux+z*uz),N*.5+S*(x*vx+y*vy+z*vz),x*lx+y*ly+z*lz];
 };
 function draw(a,b,c){
  const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1];
  const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(N-1,Math.ceil(Math.max(ax,bx,cx)));
  const y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(N-1,Math.ceil(Math.max(ay,by,cy)));
  if(x0>x1||y0>y1)return;
  const dn=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
  if(Math.abs(dn)<1e-7)return;
  const ua=(by-cy)/dn,ub=(cx-bx)/dn,va=(cy-ay)/dn,vb=(ax-cx)/dn;
  for(let y=y0;y<=y1;y++){
   let u=ua*(x0+.5-cx)+ub*(y+.5-cy),v=va*(x0+.5-cx)+vb*(y+.5-cy);
   for(let x=x0;x<=x1;x++,u+=ua,v+=va){
    if(u<0||v<0||u+v>1)continue;
    const i=y*N+x,q=c[2]+(a[2]-c[2])*u+(b[2]-c[2])*v;
    if(q>depths[i])depths[i]=q;
   }
  }
 }
 function cast(mesh){
  for(let i=0;i<mesh.length;i+=18){
   // Shadows from beyond the immediate valley reading are irrelevant,
   // except taller ridges within the generous apron.
   const dx=mesh[i]-mx,dz=mesh[i+2]-mz;
   if(dx*dx+dz*dz>13)continue;
   // Light ray coordinates use the same building replacement draw ranges
   // as the picture; no second mesh is generated.
   draw(project(mesh[i],mesh[i+1],mesh[i+2]),project(mesh[i+6],mesh[i+7],mesh[i+8]),project(mesh[i+12],mesh[i+13],mesh[i+14]));
  }
 }
 function shade(x,y,z){
  const a=x-mx,b=y-my,c=z-mz;
  const px=N*.5+S*(a*ux+c*uz),py=N*.5+S*(a*vx+b*vy+c*vz);
  const u=px|0,v=py|0;
  if(u<2||u>=N-2||v<2||v>=N-2||px<0||py<0)return 0;
  const q=a*lx+b*ly+c*lz+.010;
  const k=u+v*N;
  // The center and four surrounding samples soften penumbrae, not depth.
  const hit=(depths[k]>q?2:0)+(depths[k-1]>q)+(depths[k+1]>q)+(depths[k-N]>q)+(depths[k+N]>q);
  const edge=smooth(Math.min(px,py,N-px,N-py)/16);
  return hit/6*edge;
 }
 // Small ellipsoids only participate in the light bake; color/occlusion of
 // the characters themselves still use the original detailed assets.
 function shadowBody(p,wide,tall,length,y0=0,off=0){
  const y=p.foot+y0,top=project(p.x+off,y+tall,p.z),low=project(p.x+off,y,p.z);
  const upper=[],lower=[];
  for(let i=0;i<9;i++){const a=i*2*Math.PI/9,dx=Math.cos(a)*wide,dz=Math.sin(a)*length;
   upper.push(project(p.x+off+dx*.76,y+tall*.80,p.z+dz*.76));
   lower.push(project(p.x+off+dx,y+tall*.22,p.z+dz));
  }
  for(let i=0;i<9;i++){const j=(i+1)%9;draw(top,upper[i],upper[j]);draw(upper[i],lower[i],upper[j]);draw(upper[j],lower[i],lower[j]);draw(low,lower[j],lower[i]);}
 }
 shadowBody(event.hero,.027,.156,.016,.028);
 shadowBody(event.hero,.033,.055,.030,.151);
 shadowBody(event.hero,.014,.052,.012,.002,-.014);
 shadowBody(event.hero,.014,.052,.012,.002,.014);
 shadowBody(event.foe,.085,.209,.040);
 return {cast,shade};
}

export function applyBattleDetail(out,event,light){
 const {cam,img,depth,materials}=out,d=img.data;
 const [sx,sy,sz]=cam.side,[ux,uy,uz]=cam.up,[fx,fy,fz]=cam.forward,[ex,ey,ez]=cam.eye;
 const invF=1/cam.f,[cx,cy]=cam.center;
 let shadowed=0,painted=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=x+y*W,q=depth[i];if(!q)continue;
  const t=1/q;if(t>4.6)continue;
  const u=(x+.5-cx)*t*invF,v=(cy-y-.5)*t*invF;
  const X=ex+u*sx+v*ux+t*fx,Y=ey+u*sy+v*uy+t*fy,Z=ez+u*sz+v*uz+t*fz;
  const k=i*4,flag=materials[i];
  if(Y<-.076)continue; // water keeps its unbroken reflective tone
  const medium=hash(Math.floor(X*92),Math.floor(Y*130),Math.floor(Z*92))-.5;
  const coarse=hash(Math.floor(X*27),Math.floor(Y*47),Math.floor(Z*29))-.5;
  const fine=hash(Math.floor(X*244),Math.floor(Y*266),Math.floor(Z*240))-.5;
  let ink=0,warm=0;
  if(flag===1){ // timber: split planks, then fine grain along their length
   const grain=Math.sin(X*482+Z*387+Math.sin(Y*36+X*38)*1.65);
   const slab=Math.cos(X*146+Z*118+Math.sin(Y*13.8)*.26);
   ink=grain*4.5+coarse*5+fine*4.8-(slab>.91?6.8:0);warm=2.7;
  }else if(flag===2){ // broken strata across diagonal world-space planes
   const rock=Math.sin(Y*154+X*18+Z*24+Math.sin(X*27-Z*30)*1.25);
   const strata=Math.sin(Y*51+X*9+Z*11+Math.sin(Z*14)*.8);
   ink=medium*13+fine*5+coarse*17+strata*3.6+rock*3.4-(rock>.83?4.2:0);
   warm=coarse*6.5;
  }else if(flag===3){ // natural clusters on conifers and coastal shrubs
   const scale=coarse*.67+medium*.33;
   const needles=Math.sin(Y*285+(X+Z)*99+coarse*2.2);
   ink=scale*25+needles*2.5+fine*6.4;
   warm=scale*5+(scale>.30?3:0);
  }else if(flag===4){ // gravel and worn grass, not a screen-noise overlay
   const seed=coarse*.64+medium*.36;ink=seed*12+fine*5;
   if(medium>.455&&fine>.05)ink+=9.5;
   warm=seed*6;
  }else{ink=medium*5.2+fine*3.1;}
  const focus=(1-smooth((t-1.4)/3.1)),shadow=light.shade(X,Y,Z)*focus;
  if(shadow>.40)shadowed++;
  if(flag)painted++;
  // Cool hue from the shadowed side, pale warm reflections in the lee.
  d[k]=d[k]*(1-shadow*.34)+(ink+warm)*focus+4.5*focus*(1-shadow);
  d[k+1]=d[k+1]*(1-shadow*.28)+ink*focus+2.8*focus*(1-shadow);
  d[k+2]=d[k+2]*(1-shadow*.20)+(ink-warm*.52)*focus+1.7*focus;
 }
 return {shadowed,painted};
}
