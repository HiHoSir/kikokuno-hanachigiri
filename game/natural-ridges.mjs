// Common distant terrain only. No intersections with player collision or
// camera targets; each range is a continuous, non-radial 3D surface.
import * as T from './assets/three.mjs';
import {meshData,face,geometryFor} from './ink-props.mjs?v=rockPaint1';
import {canopyFinishMaterial} from './natural-forest.mjs?v=cameraClear1';

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const bell=(x,p,w)=>Math.exp(-(((x-p)/w)**2));
const PEAKS=[
 [[.04,.38,.11],[.19,.72,.09],[.37,.46,.13],[.58,.82,.11],[.81,.68,.12],[.96,.32,.08]],
 [[.05,.44,.09],[.26,.85,.11],[.49,.45,.08],[.66,.76,.15],[.88,.57,.09]],
 [[.07,.44,.13],[.22,.71,.10],[.39,.37,.08],[.53,.94,.13],[.74,.49,.08],[.91,.71,.12]],
 [[.07,.82,.13],[.28,.72,.13],[.50,.26,.11],[.68,.62,.10],[.90,.88,.16]]
];
// x,z, ridge length, half-width, height, profile, base/crest color, angle.
// The near band is deliberately lower than the back band in apparent view;
// geographic context stays different while the renderer stays common.
const range=(x,z,length,depth,height,profile,base,crest,angle=0)=>({x,z,length,depth,height,profile,base,crest,angle});
const plans={
 earth:[
  range(3,-90,210,23,37,1,0x849a91,0x9daea6),
  range(5,-65,179,19,28,2,0x738e7a,0x8ca18d),
  range(4,-43,137,12,20,3,0x496c50,0x6b895f),
  range(-42,-8,82,12,13,0,0x607c59,0x788d69,Math.PI/2),
  range(45,-14,100,13,14,1,0x607c59,0x819571,Math.PI/2)
 ],
 field:[
  range(-3,-105,230,25,39,2,0x8ca299,0xa3b3ab),
  range(0,-77,202,20,29,1,0x779789,0x8ca69a),
  range(1,-49,159,15,21,3,0x4d745b,0x749074),
  range(70,-10,118,17,20,0,0x63856a,0x829783,Math.PI/2)
 ],
 world:[
  range(5,-116,265,27,39,0,0x8da49a,0xa5b5ac),
  range(7,-89,222,22,31,1,0x769688,0x91a89a),
  range(5,-64,181,15,26,3,0x5d7e69,0x83a08a)
 ],
 lake:[
  range(-3,-104,237,25,35,0,0x90a5a1,0xa7b7b5),
  range(1,-81,212,20,29,2,0x78978d,0x99ada0),
  range(0,-59,179,14,23,1,0x5f7e68,0x819e85)
 ],
 valley:[
  range(-5,-102,215,23,43,0,0x94a89c,0xa8b9af),
  range(-4,-78,190,18,31,2,0x7f9783,0x9aab94),
  range(0,-54,164,15,22,1,0x607e60,0x819780)
 ]
};
export const NATURAL_RIDGE_AREAS=Object.freeze(Object.keys(plans));
export function ridgePoint(layer,u,v){
 const seed=layer.profile*2.71+layer.x*.07+layer.z*.03;
 const taper=smooth(0,.10,u)*smooth(0,.10,1-u);
 const peaks=PEAKS[layer.profile].reduce((h,[p,a,w])=>h+a*bell(u,p,w),0);
 const waviness=.038*Math.sin(u*65+seed)+.022*Math.cos(u*126-seed);
 const crest=layer.height*taper*Math.max(.08,.14+peaks*.80+waviness);
 const meander=layer.depth*(.13*Math.sin(u*18+seed)+.055*Math.sin(u*37-seed));
 // Branching shoulders vary in both directions, not a linear radial fan.
 // Every cross-section rises and falls smoothly; the outer skirts join ground.
 const branch=.5+.32*Math.sin(u*45+seed)+.18*Math.cos(u*26-seed);
 const span=layer.depth*(1+.20*branch*Math.sign(v));
 const a=Math.abs(v),shape=Math.pow(Math.max(0,Math.cos(a*Math.PI/2)),1.12+branch*.55);
 const shoulder=layer.height*.13*taper*Math.sin(a*Math.PI)**2*
   (.48*Math.sin(u*35+seed+a*3)+.27*Math.cos(u*59-seed-a*5)+.25*branch);
 const Y=-1.2+crest*shape+shoulder;
 const localX=(u-.5)*layer.length,localZ=meander+v*span;
 return [layer.x+localX*Math.cos(layer.angle)-localZ*Math.sin(layer.angle),Y,layer.z+localX*Math.sin(layer.angle)+localZ*Math.cos(layer.angle)];
}
export function mountNaturalRidges(scene,area,soft=false){
 const defs=plans[area];if(!defs)return null;
 const g=meshData(),ranges=[],rows=soft?9:12;
 for(const layer of defs){
  const n=Math.max(32,Math.ceil(layer.length/(soft?3.5:2.1)));
  const pt=(i,j)=>ridgePoint(layer,i/n,j/rows*2-1);
  const base=new T.Color(layer.base),top=new T.Color(layer.crest);
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
   const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
   const h=(a[1]+b[1]+c[1]+d[1])/4;
   const light=clamp((h+1.2)/layer.height);
   const side=(a[1]-d[1]+b[1]-c[1])*.018;
   const tint=base.clone().lerp(top,light*.62).multiplyScalar(.97+.055*Math.sin(i*.43+j*.75)+.035*Math.cos(i*.87-j*.61)+side);
   face(g,a,b,c,tint);face(g,a,c,d,tint);
  }
  ranges.push({samples:Array.from({length:n+1},(_,i)=>ridgePoint(layer,i/n,0))});
 }
 const m=new T.Mesh(geometryFor(g),canopyFinishMaterial());
 m.name=area+'-continuous-mountain-ridges';m.userData.naturalRidges=true;m.userData.ranges=ranges;
 scene.add(m);return m;
}
