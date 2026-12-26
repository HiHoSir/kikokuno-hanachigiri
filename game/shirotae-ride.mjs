import * as T from './assets/three.mjs';
import {makeContactShadow,placeContactShadow} from './contact-light.mjs';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export const RIDE=Object.freeze({appear:.22,rise:.36,lower:.33,vanish:.27,height:.145,bob:.018,thresholdOn:1.82,thresholdOff:1.65});
export const SHIKIGAMI_OUTLINE=Object.freeze([[-4,-16],[4,-16],[6,-13],[5,-8],[14,-4],[13,0],[6,-1],[5,5],[10,13],[5,16],[0,9],[-5,16],[-10,13],[-5,5],[-6,-1],[-13,0],[-14,-4],[-5,-8],[-6,-13]].map(Object.freeze));
export const emptyRide=()=>({level:0,wanted:false});
export function advanceRide(previous,{speed=0,fast=false,dt=0,reset=false}={}){
 if(reset)return emptyRide();
 const state=previous??emptyRide(),wanted=Boolean(fast&&speed>(state.wanted?RIDE.thresholdOff:RIDE.thresholdOn));
 dt=clamp(dt,0,.1);const top=RIDE.appear+RIDE.rise;
 const downRate=state.level>RIDE.appear?RIDE.rise/RIDE.lower:RIDE.appear/RIDE.vanish;
 return {level:clamp(state.level+(wanted?dt:-dt*downRate),0,top),wanted};
}
export function rideFrame(state,t=0,reduced=false,terrainLift=0){
 const level=state?.level??0,growth=smooth(level/RIDE.appear),rise=smooth((level-RIDE.appear)/RIDE.rise);
 const bob=reduced?0:RIDE.bob*Math.sin(t*8)*rise*rise;
 return {visible:level>.0001,growth,lift:Math.max(0,rise*(RIDE.height+clamp(terrainLift,0,.05))+bob),riding:rise>.001};
}
export function shikigamiCurl(x,z,t,amount){
 const edgeX=smooth((Math.abs(x)-.24)/.46),edgeZ=smooth((Math.abs(z)-.22)/.58),edge=Math.max(edgeX,edgeZ);
 return amount*edge*(.027*Math.sin(t*7+z*4+x*3)+.022*edgeX+.013*edgeZ*Math.sin(t*4-z*2));
}
export function rideTerrain(height,x,z,y,heading=0){
 if(!height)return {safe:true,lift:0};
 const sin=Math.sin(heading),cos=Math.cos(heading);
 const samples=[[-.58,0],[.58,0],[0,.72],[0,-.66],[-.36,.48],[.36,.48]].map(([a,b])=>height(x+a*cos+b*sin,z-a*sin+b*cos));
 if(samples.some(v=>!Number.isFinite(v)))return {safe:false,lift:0};
 const top=Math.max(0,...samples.map(v=>v-y)),bottom=Math.min(0,...samples.map(v=>v-y));
 return {safe:top<=.185&&bottom>=-.28,lift:Math.max(0,top-.12)};
}
let paperTexture;
function fiberTexture(){
 if(paperTexture)return paperTexture;
 const n=64,data=new Uint8Array(n*n*4);let seed=21;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<n*n;i++){const m=i*4,q=rand()*6;data[m]=252-q;data[m+1]=249-q;data[m+2]=237-q;data[m+3]=255;}
 for(let i=0;i<280;i++){const x=Math.floor(rand()*n),y=Math.floor(rand()*n),len=1+Math.floor(rand()*4);for(let j=0;j<len&&x+j<n;j++){const m=(y*n+x+j)*4;for(let k=0;k<3;k++)data[m+k]=Math.max(0,data[m+k]-5);}}
 paperTexture=new T.DataTexture(data,n,n);paperTexture.colorSpace=T.SRGBColorSpace;paperTexture.magFilter=T.LinearFilter;paperTexture.minFilter=T.LinearFilter;paperTexture.needsUpdate=true;return paperTexture;
}
const u=.05;
const paperPoints=SHIKIGAMI_OUTLINE.map(([x,y])=>new T.Vector2(x*u,-y*u));
const markPoints=[[0,-5],[2.8,-1.7],[0,2.2],[-2.8,-1.7]].map(([x,y])=>new T.Vector2(x*u,-y*u));
function tessellate(points,sub=4){
 const positions=[],uv=[],colors=[],tris=T.ShapeUtils.triangulateShape(points,[]);
 const pale=new T.Color('#ffffff'),tan=new T.Color('#e4d2a7');
 function add(p){positions.push(p.x,0,p.y);uv.push(.5+p.x/(u*30),.5+p.y/(u*34));const c=pale.clone().lerp(tan,smooth((p.x+.015)/.135)*.27);colors.push(c.r,c.g,c.b);}
 const at=(a,b,c,s,t)=>a.clone().multiplyScalar(1-s-t).addScaledVector(b,s).addScaledVector(c,t);
 for(const [ia,ib,ic] of tris){const a=points[ia],b=points[ib],c=points[ic];for(let i=0;i<sub;i++)for(let j=0;j<sub-i;j++){add(at(a,b,c,i/sub,j/sub));add(at(a,b,c,(i+1)/sub,j/sub));add(at(a,b,c,i/sub,(j+1)/sub));if(i+j<sub-1){add(at(a,b,c,(i+1)/sub,j/sub));add(at(a,b,c,(i+1)/sub,(j+1)/sub));add(at(a,b,c,i/sub,(j+1)/sub));}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();return g;
}
function deform(g,t,amount,lift=0){const a=g.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,shikigamiCurl(a.getX(i),a.getZ(i),t,amount)+lift);a.needsUpdate=true;}
export function makeShirotaeRide(parent,soft=false){
 const root=new T.Group();root.name='shirotae-paper-ride';root.visible=false;
 const g=tessellate(paperPoints),material=new T.MeshBasicMaterial({map:fiberTexture(),vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:true}),paper=new T.Mesh(g,material);
 const lineG=new T.BufferGeometry().setFromPoints(paperPoints.map(p=>new T.Vector3(p.x,.001,p.y))),line=new T.LineLoop(lineG,new T.LineBasicMaterial({color:0x917752,transparent:true}));
 const markG=tessellate(markPoints,2),mark=new T.Mesh(markG,new T.MeshBasicMaterial({color:0xac5046,side:T.DoubleSide,transparent:true}));
 root.add(paper,line,mark);parent.add(root);
 const shadow=makeContactShadow(.62,.72,soft);shadow.name='shirotae-paper-contact';shadow.visible=false;parent.add(shadow);
 let last=-Infinity;
 return {root,shadow,update(frame,t,{x,z,y,height,heightOffset=.025,reduced=false}={}){
  root.visible=shadow.visible=frame.visible;
  if(!frame.visible)return;
  root.position.set(0,frame.lift-.001,.10*frame.growth);root.scale.setScalar(frame.growth);
  material.opacity=line.material.opacity=mark.material.opacity=frame.growth;
  if(reduced||t-last>1/30){last=t;const amount=reduced?0:frame.riding?1:.25;deform(g,t,amount);deform(lineG,t,amount,.002);deform(markG,t,amount,.004);}
  placeContactShadow(shadow,x,z,y,height,true);shadow.position.y=.024-heightOffset;shadow.scale.setScalar(.7+.3*frame.growth);shadow.material.opacity=shadow.userData.contact.baseOpacity*frame.growth*.83;
 },hide(){root.visible=shadow.visible=false;},dispose(){parent.remove(root,shadow);g.dispose();lineG.dispose();markG.dispose();material.dispose();line.material.dispose();mark.material.dispose();shadow.geometry.dispose();shadow.material.dispose();}};
}
