import {ranges} from './model.mjs';
// Static background grade. World depth is read, never changed. The finished
// layer is uploaded once per camera/layout and kept separate from the sprite.
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const u=sat(x);return u*u*(3-2*u);};
const blend=(a,b,t)=>a+(b-a)*t;
export function scenicRaster(src,depth,w,h,lamps,back,backDepth,camera,incidence,visibility){
 const dst=new Uint8Array(src.length),inv=1/w;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=x+y*w,j=i*4,d=depth[i],u=x*inv,v=y/h;
  let r,g,b;
  const dv=(camera.oy-y-.5)/camera.s, dr=(x+.5-camera.ox)/camera.s;
  const hillD=backDepth[i], worldY=d*camera.depth[1]+dv*camera.up[1];
  const isHill=Number.isFinite(hillD);
  if(!Number.isFinite(d)||(worldY<-.19 && hillD>d+.012)){
   if(isHill){
    const mist=.12+.54*smooth((-hillD-1.5)/22);
    const warm=smooth(1-u)*.30;
    r=blend(back[j],166+warm*45,mist);
    g=blend(back[j+1],160+warm*16,mist);
    b=blend(back[j+2],143,mist);
    const wx=dr*camera.right[0]+dv*camera.up[0]+hillD*camera.depth[0];
    const wz=dr*camera.right[2]+dv*camera.up[2]+hillD*camera.depth[2];
    const gnd=ranges.ground, edge=Math.max(0,gnd.x0-wx,wx-gnd.x1,gnd.z0-wz,wz-gnd.z1);
    const ao=.22*(1-smooth(edge/.72));
    r*=1-ao;g*=1-ao*.91;b*=1-ao*.78;
   }else{
    // Only a soft atmosphere beyond the meshes. No flattened horizon.
    const lift=Math.exp(-((u-.29)**2*5+(v-.38)**2*2.2));
    r=105+104*lift;g=127+54*lift;b=146+10*lift;
   }
  }else{
   const s=src[j],t=src[j+1],f=src[j+2];
   const wx=dr*camera.right[0]+dv*camera.up[0]+d*camera.depth[0];
   const wz=dr*camera.right[2]+dv*camera.up[2]+d*camera.depth[2];
   const lightIndex=i*3,n=incidence[lightIndex];
   const sun=n>.04?visibility(wx,worldY,wz,n,incidence[lightIndex+1],incidence[lightIndex+2]):0;
   // The shaded palette stays cool. Direct sun is warm, directional and strong
   // on tread tops, with actual roof and wall silhouettes cast across the path.
   const beam=smooth((n-.04)/.89)*sun;
   const ambient=.60+Math.max(0,n)*.05;
   r=s*(ambient+.59*beam)+6+18*beam;
   g=t*(ambient+.52*beam)+8+9*beam;
   b=f*(ambient+.38*beam)+14+2*beam;
   // Hold the fine texture but avoid clipping the white plaster in full sun.
   const knee=q=>q>226?226+(q-226)*.44:q;
   r=knee(r);g=knee(g);b=knee(b);
   if(s>192&&s-t>19&&t-f>24){
    r=Math.max(r,s*.84);g=Math.max(g,t*.74);b=Math.max(b,f*.64);
   }
   let nearEdge=0;
   for(const k of [x>0?i-1:i,x+1<w?i+1:i,y?i-w:i,y+1<h?i+w:i]){
    const next=depth[k];
    if(!Number.isFinite(next))nearEdge=Math.max(nearEdge,(isHill&&worldY<.035)?.12:.32);
    else nearEdge=Math.max(nearEdge,.29*smooth((d-next-.09)/.19));
   }
   r=blend(r,29,nearEdge);g=blend(g,41,nearEdge);b=blend(b,49,nearEdge);
  }
  for(const [lx,ly,ld] of lamps){
   const ds=(x-lx)**2+(y-ly)**2;
   if(ds>196||d>ld+.03)continue;
   const a=.42*(1-ds/196)**2.4;
   r=blend(r,255,a);g=blend(g,192,a);b=blend(b,106,a);
  }
  const vignette=1-.17*smooth(((u-.50)**2*2+(v-.44)**2*1.45)*1.1);
  dst[j]=Math.max(0,Math.min(255,Math.round(r*vignette)));
  dst[j+1]=Math.max(0,Math.min(255,Math.round(g*vignette)));
  dst[j+2]=Math.max(0,Math.min(255,Math.round(b*vignette)));
  dst[j+3]=255;
 }
 return dst;
}
