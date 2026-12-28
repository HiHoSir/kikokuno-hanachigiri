import {furiganaEnabled} from './furigana.mjs?v=elementAffinity1';
import * as T from './assets/three.mjs';
import {face,geometryFor,meshData} from './ink-props.mjs?v=rockPaint1';
import {celMaterial} from './toon.mjs';

// Hand-cut strokes in local 0–1 coordinates; they stay legible without
// textures, web fonts, or browser-dependent rendering of Japanese glyphs.
const strokes={
 道:[[[.20,.37],[.30,.47],[.22,.65],[.16,.76],[.30,.84],[.88,.88]],[[.18,.19],[.30,.29]],[[.44,.14],[.52,.23]],[[.72,.12],[.64,.25]],[[.38,.28],[.88,.28]],[[.56,.29],[.52,.40]],[[.45,.43],[.79,.43],[.79,.75],[.45,.75],[.45,.43]],[[.45,.53],[.79,.53]],[[.45,.64],[.79,.64]]],
 goods:[[[.35,.23],[.65,.23],[.60,.39],[.76,.57],[.82,.80],[.67,.88],[.33,.88],[.18,.80],[.24,.57],[.40,.39],[.35,.23]],[[.36,.39],[.64,.39]],[[.45,.34],[.58,.45]]],
 兵:[
 [[.22,.25],[.78,.16]],[[.26,.27],[.26,.64]],[[.28,.42],[.77,.42]],[[.68,.43],[.68,.65]],[[.12,.65],[.88,.65]],[[.39,.73],[.25,.90]],[[.62,.73],[.81,.90]]
 ],
 具:[
 [[.27,.16],[.74,.16],[.74,.66]],[[.27,.17],[.27,.66]],[[.28,.31],[.73,.31]],[[.28,.46],[.73,.46]],[[.12,.66],[.87,.66]],[[.38,.75],[.23,.91]],[[.62,.75],[.81,.91]]
 ],
 gear:[[[.23,.83],[.75,.20],[.85,.13],[.79,.33],[.36,.88],[.23,.83]],[[.13,.68],[.44,.90]],[[.16,.90],[.29,.74]]],
 茶:[
  [[.12,.24],[.88,.24]],[[.34,.12],[.36,.37]],[[.67,.12],[.65,.37]],
  [[.50,.38],[.37,.51],[.12,.63]],[[.52,.39],[.66,.51],[.90,.61]],
  [[.32,.64],[.69,.64]],[[.50,.57],[.50,.88],[.43,.92]],
  [[.35,.76],[.21,.88]],[[.65,.77],[.81,.89]]
 ],
 店:[
  [[.51,.10],[.58,.22]],[[.25,.25],[.89,.25]],[[.25,.25],[.22,.67],[.11,.92]],
  [[.53,.34],[.53,.62]],[[.55,.47],[.82,.47]],
  [[.38,.91],[.38,.64],[.81,.64],[.79,.91],[.38,.91]]
 ],
 宿:[
  [[.51,.09],[.56,.21]],[[.13,.39],[.18,.24],[.88,.24],[.84,.35]],
  [[.37,.37],[.27,.53],[.13,.65]],[[.27,.54],[.27,.92]],
  [[.49,.42],[.85,.42]],[[.65,.42],[.60,.57]],
  [[.45,.91],[.45,.58],[.82,.58],[.82,.91],[.45,.91]],[[.48,.74],[.79,.74]]
 ],
 tea:[
  [[.15,.51],[.83,.51],[.76,.66],[.66,.76],[.36,.76],[.25,.65],[.15,.51]],
  [[.29,.87],[.70,.87]],[[.37,.42],[.33,.29],[.40,.15]],
  [[.60,.42],[.57,.29],[.64,.15]]
 ],
 inn:[
  [[.12,.82],[.23,.51],[.75,.51],[.88,.82],[.12,.82]],
  [[.26,.65],[.72,.65]],[[.37,.41],[.37,.25],[.66,.25],[.66,.41],[.37,.41]]
 ]
};
const signs=Object.freeze({
 tea:{label:'茶店',front:0x783f32,edge:0xa4764d,text:0xffebbf},
 inn:{label:'宿',front:0x3c5149,edge:0x9f8159,text:0xffebbf},
 goods:{label:'道具',front:0x665139,edge:0xa98054,text:0xffebbf},
 gear:{label:'兵具',front:0x51404a,edge:0xa98054,text:0xffebbf}
});
const C=n=>new T.Color(n);
function quad(m,a,b,c,d,k){face(m,a,b,c,k);face(m,a,c,d,k);}
function painted(m,x,y,z,size,key,ink,weight){
 for(const path of strokes[key]){
  const p=path.map(([a,b])=>[x+(a-.5)*size,y+(.5-b)*size]);
  for(let i=1;i<p.length;i++){
   const [u,v]=p[i-1],[a,b]=p[i],l=Math.hypot(a-u,b-v);
   const ox=(v-b)*weight/l,oy=(a-u)*weight/l;
   // Extend the ends a hair, so the engraved line is unbroken at corners.
   const tx=(a-u)*weight/l*.48,ty=(b-v)*weight/l*.48;
   quad(m,[u+ox-tx,v+oy-ty,z],[u-ox-tx,v-oy-ty,z],[a-ox+tx,b-oy+ty,z],[a+ox+tx,b+oy+ty,z],ink);
  }
 }
}
function solid(m,x,y,z,w,h,d,k){
 const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,n=z-d/2;
 const A=[l,b,f],B=[r,b,f],D=[l,t,f],E=[r,t,f],a=[l,b,n],b0=[r,b,n],d0=[l,t,n],e=[r,t,n];
 quad(m,A,B,E,D,k);quad(m,a,d0,e,b0,k.clone().multiplyScalar(.66));quad(m,D,E,e,d0,k.clone().multiplyScalar(1.13));
 quad(m,a,b0,B,A,k.clone().multiplyScalar(.68));quad(m,a,A,D,d0,k.clone().multiplyScalar(.85));quad(m,B,b0,e,E,k.clone().multiplyScalar(.74));
}

export function placeShopSigns(scene,frontages){
 const result=meshData(), specs=[],rubyOverlays=[],foregroundRanges=[];
 for(const {kind,x,eaves,wallFront,mount=.094,underEave=false} of frontages){
  const style=signs[kind];if(!style)continue;
  const start=result.p.length/3;
  const w=style.label.length>1?1.14:1.00,h=.49,y=eaves+.31,z=wallFront+mount;
  specs.push({kind,label:style.label,x,y,z,w,h});
  for(const sign of [-1,1]){
   if(underEave)solid(result,x+sign*(w/2-.115),y+.14,wallFront+mount*.52,.070,.14,mount*.96,C(0x52382a));
   else solid(result,x+sign*(w/2-.115),y,wallFront+mount*.36,.11,.35,.142+(mount-.094)*1.3,C(0x52382a));
  }
  solid(result,x,y,z,w,h,.073,C(style.edge));
  solid(result,x,y,z+.041,w-.070,h-.060,.017,C(style.front));
  const ink=C(style.text),front=z+.052;
  if(kind==='goods'){
   painted(result,x-.365,y,front,.260,'goods',ink,.011);
   painted(result,x-.087,y,front,.322,'道',ink,.0115);
   painted(result,x+.245,y,front,.322,'具',ink,.0115);
  }else if(kind==='gear'){
   painted(result,x-.365,y,front,.260,'gear',ink,.011);
   painted(result,x-.087,y,front,.322,'兵',ink,.0115);
   painted(result,x+.245,y,front,.322,'具',ink,.0115);
  }else if(kind==='tea'){
   painted(result,x-.365,y,front,.260,kind,ink,.011);
   painted(result,x-.087,y,front,.322,'茶',ink,.0115);
   painted(result,x+.245,y,front,.322,'店',ink,.0115);
  }else{
   painted(result,x-.236,y,front,.292,kind,ink,.012);
   painted(result,x+.145,y,front,.382,'宿',ink,.0135);
  }
  if(typeof document!=='undefined'){
   const canvas=document.createElement('canvas');canvas.width=192;canvas.height=48;
   const c=canvas.getContext('2d');c.fillStyle='#ffebbf';c.font='bold 35px serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText({tea:'ちゃみせ',inn:'やど',gear:'へいぐ',goods:'どうぐ'}[kind],96,24);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   const ruby=new T.Mesh(new T.PlaneGeometry(kind==='inn'?.38:.69,.095),new T.MeshBasicMaterial({map,alphaTest:.35,side:T.DoubleSide}));
   ruby.position.set(x+(kind==='inn'?.145:.079),y+.185,front+.003);ruby.name='shop-sign-ruby-'+kind;ruby.visible=furiganaEnabled();scene.add(ruby);rubyOverlays.push(ruby);
  }
  for(const s of [-1,1])solid(result,x+s*(w/2-.063),y+h*.32,z+.046,.030,.030,.025,C(0xcba265));
  foregroundRanges.push({kind,start,count:result.p.length/3-start});
 }
 if(!specs.length)return ()=>{};
 const m=new T.Mesh(geometryFor(result),celMaterial({vertexColors:true,side:T.DoubleSide}));
 m.name='shop-signs';m.userData.shopSigns=specs;m.userData.foregroundRanges=foregroundRanges;scene.add(m);return ()=>{for(const ruby of rubyOverlays)ruby.visible=furiganaEnabled();};
}

