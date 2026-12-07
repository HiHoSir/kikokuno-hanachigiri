// Only pixels with no actual world geometry show this sky. Identical
// camera-space rays see the same cloud bank; nothing is pasted over a tree.
const mix=(a,b,t)=>a+(b-a)*t, clamp=t=>Math.min(1,Math.max(0,t));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
export function paintSky({cam,img,depth},scene,w=660,h=420){
 const [top,low]=scene.sky??[[99,155,181],[207,224,210]],data=img.data;
 let opening=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x;if(depth[i])continue;
  if(y<h*.51)opening++;
  const u=(x-cam.center[0])/cam.f,v=(cam.center[1]-y)/cam.f;
  const up=cam.forward[1]+v*cam.up[1],t=smooth(up*3.35+.17);
  const dx=cam.forward[0]+cam.side[0]*u+cam.up[0]*v,dz=cam.forward[2]+cam.side[2]*u+cam.up[2]*v;
  const a=Math.atan2(dx,-dz);
  const wave=Math.sin(a*3.15+.38*Math.sin(a*7.3)+up*17)+.43*Math.sin(a*9.3-up*31)+.22*Math.sin(a*15+up*37);
  const band=smooth((wave-.21)*1.15)*Math.exp(-Math.pow((up-.15-.055*Math.sin(a*2.8))/.082,2))*.61;
  for(let c=0;c<3;c++)data[i*4+c]=mix(mix(low[c],top[c],t),[241,238,215][c],band);
 }
 return Math.round(100*opening/(w*Math.ceil(h*.51)));
}
