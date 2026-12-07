// Cached pixel clouds. Time only changes positions; the silhouettes never flicker.
const mod=(x,m)=>((x%m)+m)%m;
const sat=t=>Math.max(0,Math.min(1,t));
const ease=(a,b,t)=>{const v=sat((t-a)/(b-a));return v*v*(3-2*v);};
const mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y,s){
 let a=Math.imul(x,63847323)^Math.imul(y,83034171)^Math.imul(s,10773347);
 a=Math.imul(a^(a>>>15),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296;
}
function value(x,y,s){
 const i=Math.floor(x),j=Math.floor(y),u=ease(0,1,x-i),v=ease(0,1,y-j);
 return mix(mix(hash(i,j,s),hash(i+1,j,s),u),mix(hash(i,j+1,s),hash(i+1,j+1,s),u),v);
}
const lobes=[
 [[.20,.52,.16,.18],[.31,.50,.17,.21],[.42,.43,.15,.29],[.53,.49,.16,.26],[.64,.49,.19,.20],[.79,.55,.16,.13],[.64,.65,.24,.12]],
 [[.17,.55,.13,.13],[.29,.55,.17,.19],[.40,.46,.15,.23],[.54,.49,.16,.31],[.65,.53,.15,.24],[.79,.57,.17,.16],[.69,.64,.22,.12]],
 [[.19,.55,.15,.16],[.31,.47,.19,.25],[.46,.44,.16,.27],[.58,.52,.20,.19],[.72,.53,.17,.19],[.83,.59,.13,.13],[.53,.64,.22,.13]],
];
export function cloudPixels(kind,width=112,height=52){
 const cloud=new Uint8ClampedArray(width*height*4),shadow=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=x/(width-1),v=y/(height-1),i=(y*width+x)*4;
  const n=value(u*10.2,v*6.2,kind+41)*.68+value(u*26.2,v*18.2,kind+12)*.32;
  const uu=u+(n-.5)*.053,vv=v+(value(u*11.2,v*9.2,68+kind)-.5)*.083;
  let density=0,sum=0;
  for(const [a,b,w,h] of lobes[kind]){
   const r=Math.hypot((uu-a)/w,(vv-b)/h),f=1-ease(.48,1.15,r);
   density=Math.max(density,f);sum+=f;
  }
  const envelope=ease(.025,.14,u)*(1-ease(.86,.995,u))*ease(.10,.19,v)*(1-ease(.77,.90,v));
  const puff=ease(.08,.90,density+(n-.51)*.22)*envelope;
  const wisp=ease(.45,.84,value(u*7.1,v*11.9,kind+92))*(1-ease(.14,.26,Math.abs(v-.62)))*envelope*.12;
  const silver=.22*ease(.79,.31,v)+.11*n+.08*sat(sum*.48);
  cloud[i]=mix(227,255,silver*1.75);cloud[i+1]=mix(234,253,silver*1.55);cloud[i+2]=mix(239,250,silver*1.38);
  cloud[i+3]=255*sat((puff*.96+wisp)*(.75+silver*.43));
  shadow[i]=29;shadow[i+1]=52;shadow[i+2]=69;shadow[i+3]=255*ease(.04,.98,puff+wisp);
 }
 return {cloud,shadow};
}
// Widths, heights, speed, and phase are different so the wind does not look like a conveyor belt.
export const windLayers=Object.freeze([
 {kind:0,x:119,y:91,w:195,h:89,v:9.4,opacity:.42,shade:.143},
 {kind:2,x:505,y:48,w:215,h:89,v:8.4,opacity:.35,shade:.135},
 {kind:1,x:-9,y:201,w:160,h:70,v:11.1,opacity:.36,shade:.124},
 {kind:2,x:394,y:267,w:199,h:76,v:10.2,opacity:.35,shade:.139},
 {kind:0,x:704,y:325,w:226,h:89,v:8.9,opacity:.38,shade:.139},
]);
export function drift(t,width){
 return windLayers.map((c,i)=>{
  const guard=254,span=width+2*guard,travel=c.x+c.v*t;
  return {...c,x:mod(travel+guard,span)-guard,y:c.y+Math.sin(t*.087+i*.87)*4.0-.032*(mod(travel+guard,span)-guard-c.x)};
 });
}
// Test and display both use this same compositing plan. The low layer drifts with the corresponding overhead cloud.
export function cloudDrawList(t,width){
 const p=drift(t,width);
 return [
  ...p.map(c=>({kind:c.kind,plane:'shadow',x:c.x+34,y:c.y+27,w:c.w*.995,h:c.h*.73,opacity:c.shade})),
  ...p.map(c=>({kind:c.kind,plane:'cloud',x:c.x,y:c.y,w:c.w,h:c.h,opacity:c.opacity})),
 ];
}
export function createCloudLayer(canvas){
 const g=canvas.getContext('2d'),w=112,h=52;
 const images=lobes.map((_,i)=>{
  const rgba=cloudPixels(i,w,h);
  return Object.fromEntries(Object.entries(rgba).map(([kind,pixels])=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d'),im=g.createImageData(w,h);im.data.set(pixels);g.putImageData(im,0,0);return [kind,c];
  }));
 });
 return {
  clear(){g.clearRect(0,0,canvas.width,canvas.height);},
  paint(t){
   g.clearRect(0,0,canvas.width,canvas.height);g.imageSmoothingEnabled=true;
   for(const c of cloudDrawList(t,canvas.width)){
    if(c.x+c.w*.5<0||c.x-c.w*.5>canvas.width)continue;
    g.globalAlpha=c.opacity;
    g.drawImage(images[c.kind][c.plane],c.x-c.w*.5,c.y-c.h*.5,c.w,c.h);
   }
   g.globalAlpha=1;
  },
 };
}
