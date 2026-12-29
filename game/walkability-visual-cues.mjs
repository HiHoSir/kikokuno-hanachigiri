// Gentle environmental cues, not traversal rules: use only authored physical
// footprints, existing dry routes and grounded world props. Never add colliders.
import * as T from './assets/three.mjs';
import {contactShadeIndex} from './contact-light.mjs';
import {geometryFor,face,meshData,paletteMesh} from './ink-props.mjs?v=rockPaint1';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
export function dryPathPaint(base,shoreMargin){
 return base*smooth(shoreMargin/.40);
}
export function walkingFootprintShade(bodies,pathDistance,canStep){
 // The same natural bodies are used for movement. Do not fake boundaries
 // with decorative stones that did not have a physical footprint.
 const close=bodies.filter(p=>p.natural&&p.rx>=.10&&p.rz>=.10&&pathDistance(p.x,p.z)<2.75);
 const core=contactShadeIndex(close.map(p=>({...p,rx:p.rx*.92,rz:p.rz*.92,spread:.13,strength:.105})));
 const near=contactShadeIndex(close.map(p=>({...p,rx:p.rx*.92,rz:p.rz*.92,spread:.48,strength:.06})));
 return (x,z)=>{
  const a=core(x,z);
  if(a<.9995)return a;
  const border=near(x,z);
  if(border>=.9995||!canStep(x,z))return 1;
  return 1+Math.min(.026,(1-border)*.55);
 };
}
export function applyWalkingFootprintShade(geometry,shade){
 const p=geometry.attributes.position,c=geometry.attributes.color;if(!p||!c)return;
 const samples=new Map();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),key=x+','+z;
  if(!samples.has(key))samples.set(key,shade(x,z));
  const a=samples.get(key);
  if(Math.abs(a-1)>.0001)c.setXYZ(i,c.getX(i)*a,c.getY(i)*a,c.getZ(i)*a);
 }
 c.needsUpdate=true;
}
const col=n=>new T.Color(n);
const quad=(b,a,c,d,e,color)=>{face(b,a,c,d,color);face(b,a,d,e,color);};
function ring(w,d,y,scale=1){
 const x=w*scale,z=d*scale;
 return [[-.74*x,y,-z],[.74*x,y,-z],[x,y,-.70*z],[x,y,.70*z],[.74*x,y,z],[-.74*x,y,z],[-x,y,.70*z],[-x,y,-.70*z]];
}
function pillar(b,w,d,h,stone){
 const rows=[ring(w,d,-.035,.84),ring(w,d,.06,1),ring(w,d,h-.055,1),ring(w,d,h,.72)];
 const tones=stone?[0x838479,0x6d7064,0x7d7d71,0x959387]:[0x71583c,0x604b37,0x826848,0x9f8052];
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<8;j++){
  const next=(j+1)%8,color=col(tones[(j+(i===2?1:0))%tones.length]);
  quad(b,rows[i][j],rows[i][next],rows[i+1][next],rows[i+1][j],color);
 }
 const top=rows.at(-1);for(let i=1;i<7;i++)face(b,top[0],top[i],top[i+1],col(tones[3]));
}
const OLD=[[.16,.28,.84,.28],[.50,.08,.50,.48],[.24,.51,.76,.51],[.24,.51,.24,.91],[.76,.51,.76,.91],[.24,.91,.76,.91]];
const ROAD=[[.37,.08,.46,.20],[.74,.07,.65,.20],[.32,.25,.88,.25],[.57,.26,.53,.38],[.39,.40,.80,.40],[.39,.40,.39,.76],[.80,.40,.80,.76],[.39,.54,.80,.54],[.39,.65,.80,.65],[.39,.76,.80,.76],[.13,.30,.25,.43],[.10,.52,.23,.55],[.23,.55,.17,.74],[.17,.74,.08,.88],[.08,.88,.44,.94],[.44,.94,.91,.87]];
function glyph(b,strokes,y,size,z,side,stone){
 const color=col(stone?0x3e443c:0xbbaa84);
 for(const [a,c,d,e] of strokes){
  const x=side*(a-.5)*size,X=side*(d-.5)*size,Y=y+(.5-c)*size,V=y+(.5-e)*size;
  const len=Math.hypot(X-x,V-Y);if(len<.0001)continue;
  const width=size*.034,nx=-(V-Y)/len*width,ny=(X-x)/len*width;
  quad(b,[x+nx,Y+ny,z],[X+nx,V+ny,z],[X-nx,V-ny,z],[x-nx,Y-ny,z],color);
 }
}
export function mountTrailMarker(scene,{x,z,y,kind='stone',primary=true}){
 const stone=kind==='stone',group=new T.Group(),body=meshData();
 group.name=stone?'old-road-grounded-waystone':'lake-grounded-waypost';
 group.userData.routeMarker=true;group.userData.markerKind=kind;
 group.position.set(x,y,z);
 const w=stone?.115:.115,d=stone?.12:.125,h=stone?(primary?.76:.43):.94;
 pillar(body,w,d,h,stone);
 if(!stone){
  // The original wood posts had a cap; preserve this readable silhouette
  // with a beveled cap and retain the exact original collider footprint.
  const rows=[ring(.153,.158,h-.09,.86),ring(.153,.158,h-.075,1),ring(.153,.158,h+.015,.82)];
  for(let i=0;i<rows.length-1;i++)for(let j=0;j<8;j++)quad(body,rows[i][j],rows[i][(j+1)%8],rows[i+1][(j+1)%8],rows[i+1][j],col(j%2?0x8d6b43:0xb08b59));
  for(let j=1;j<7;j++)face(body,rows[2][0],rows[2][j],rows[2][j+1],col(0xb49367));
 }
 if(primary)for(const side of [-1,1]){
  const depth=side*(d+.0015);
  glyph(body,OLD,h-.21,.132,depth,side,stone);
  glyph(body,ROAD,h-.38,.132,depth,side,stone);
 }
 const mesh=new T.Mesh(geometryFor(body),paletteMesh);
 mesh.name='carved-waymark';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);scene.add(group);
 return group;
}
