import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
// Runtime reconstruction of the earlier Ishisuzu-Spatial-Study, using the
// approved prototype's poster/portrait rather than a different monster.
export function createEarthGuardian({scale=1,soft=false}={}){
 const root=new T.Group(),body=new T.Group();root.name='ishisuzu-guardian';root.add(body);
 const geo=new Set(),mats=new Set(),mat=c=>{const m=celMaterial({color:c});mats.add(m);return m;};
 const stone=mat(0xa29a87),dark=mat(0x655f4d),edge=mat(0xb8ad95),moss=mat(0x849547),mossLight=mat(0xa3aa52),rope=mat(0xa96143),ropeLight=mat(0xc58254),bronze=mat(0x9a8151),patina=mat(0x638a7b),cloth=mat(0xd7c9a2),red=mat(0xae624c),black=mat(0x3c362b);
 const sphere=new T.IcosahedronGeometry(1,soft?1:2);geo.add(sphere);
 const smooth=new T.SphereGeometry(1,soft?12:18,soft?9:12);geo.add(smooth);
 const mesh=(g,m,p,x,y,z,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);o.userData.inkForm=3;return o;};
 const rock=(p,x,y,z,a,b,c,seed=0,cover=true)=>{
  const r=mesh(sphere,stone,p,x,y,z,a,b,c);r.rotation.set(.12*Math.sin(seed),seed*.37,.13*Math.cos(seed));
  if(cover)for(let i=0;i<(soft?3:5);i++){
   const u=seed*1.79+i*2.4,f=.31+.09*(i%3),X=Math.cos(u)*a*.55,Z=Math.sin(u)*c*.55;
   const m=mesh(sphere,i%2?moss:mossLight,p,x+X,y+b*.78,z+Z,a*f,b*.18,c*f);m.rotation.y=u;
  }
  return r;
 };
 const tube=(p,points,m,r=.025,closed=false)=>{
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)),closed);
  const g=new T.TubeGeometry(path,Math.max(12,points.length*2),r,soft?4:7,closed);geo.add(g);return mesh(g,m,p,0,0,0);
 };
 const spiral=(p,x,y,z,rx,ry=rx)=>{const q=[];for(let i=0;i<=22;i++){const a=i/22*4.7*Math.PI,r=.09+.91*i/22;q.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,z+.018*Math.cos(a)]);}tube(p,q,dark,.027);};
 // Feet, knee stones, torso and face keep the stout two-eye silhouette.
 for(const side of [-1,1]){
  const x=side*.66;
  rock(body,x,.22,.17,.57,.23,.52,side+2);
  for(let i=0;i<3;i++)rock(body,x+(i-1)*.29,.15,.58,.19,.18,.21,i+side,false);
  rock(body,x,.72,.01,.43,.40,.37,side+6);spiral(body,x,.72,.346,.19,.15);
  rock(body,x,1.15,-.02,.47,.38,.35,side+9);
 }
 rock(body,0,1.69,0,1.0,.80,.68,4);
 rock(body,0,2.49,-.035,.69,.72,.55,5);
 // Recessed face framed by stone arch; two holes rather than painted eyes.
 mesh(smooth,dark,body,0,2.53,.397,.47,.55,.18);
 mesh(smooth,edge,body,0,2.52,.50,.365,.46,.14);
 for(const side of [-1,1]){
  mesh(smooth,black,body,side*.148,2.58,.64,.09,.135,.034);
  mesh(smooth,edge,body,side*.41,2.57,.47,.15,.40,.13);
 }
 rock(body,0,2.14,.40,.40,.14,.18,10,false);
 tube(body,[[-.36,2.48,.59],[-.31,2.86,.56],[0,3.01,.49],[.31,2.86,.56],[.36,2.48,.59]],edge,.10);
 // Sprout above the moss-topped stone.
 for(let k=0;k<5;k++){
  const a=k*2.4,h=.36+.16*Math.sin(k*1.7+1),end=[Math.cos(a)*.37,3.12+h,Math.sin(a)*.24];
  tube(body,[[0,3.03,0],[end[0]*.4,3.18,end[2]*.4],end],moss,.025);
  const l=mesh(smooth,mossLight,body,...end,.19,.075,.092);l.rotation.set(.3,a,Math.sin(a)*.55+.35);
 }
 const arms=[];
 for(const side of [-1,1]){
  const arm=new T.Group();arm.position.set(side*1.11,2.12,0);body.add(arm);arms.push(arm);
  rock(arm,side*.16,0,0,.51,.48,.49,side+14);spiral(arm,side*.20,0,.44,.23,.216);
  for(let i=0;i<3;i++)mesh(smooth,dark,arm,side*.18,-.38-i*.105,.01,.29,.075,.27);
  rock(arm,side*.23,-.76,.04,.49,.51,.43,side+19);spiral(arm,side*.25,-.70,.43,.235,.22);
  for(let i=0;i<3;i++)rock(arm,side*.23+(i-1)*.23,-1.12,.11,.14,.18,.20,i+31,false);
 }
 // Red-brown sacred rope wrapped around neck and waist, separately braided.
 function loop(y,rx,rz){
  for(let s=0;s<2;s++){
   let p=[];for(let i=0;i<56;i++){const t=i/56*Math.PI*2,tw=t*18+s*Math.PI;p.push([(rx+.045*Math.cos(tw))*Math.cos(t),y+.045*Math.sin(tw), (rz+.045*Math.cos(tw))*Math.sin(t)]);}tube(body,p,s?ropeLight:rope,.057,true);
  }
 }
 loop(2.13,.72,.59);loop(1.53,.94,.62);
 tube(body,[[-.47,2.16,.47],[0,1.99,.74],[.45,2.15,.47]],rope,.07);
 rock(body,0,2.03,.73,.12,.13,.10,40,false);
 // Bell is an actual lathed shell with an open lip; the hanging ribbon is
 // tied behind it and swings with the bell rather than through the torso.
 const bellPivot=new T.Group();bellPivot.position.set(0,1.99,.80);body.add(bellPivot);
 const profile=[[.09,0],[.17,-.065],[.22,-.18],[.24,-.35],[.29,-.45],[.29,-.47],[.24,-.47],[.19,-.35],[.17,-.18],[.07,-.065]].map(([x,y])=>new T.Vector2(x,y));
 const bellGeo=new T.LatheGeometry(profile,soft?14:24);geo.add(bellGeo);mesh(bellGeo,bronze,bellPivot,0,0,0);
 for(const y of [-.05,-.33,-.438]){
  const g=new T.TorusGeometry(y===-.438?.274:y===-.33?.24:.15,.018,5,soft?14:24);geo.add(g);const o=mesh(g,patina,bellPivot,0,y,0);o.rotation.x=Math.PI/2;
 }
 mesh(smooth,black,bellPivot,0,-.19,.213,.050,.062,.017);mesh(smooth,bronze,bellPivot,0,-.42,0,.063,.08,.063);
 for(let i=0;i<3;i++){
  const g=new T.PlaneGeometry(.18,.56+(i%2)*.09);geo.add(g);const o=mesh(g,i===1?red:cloth,body,(i-1)*.18,1.22,.70);o.rotation.z=(i-1)*.08;
 }
 body.position.y=.112;root.scale.setScalar(scale);
 const framingBounds=new T.Box3().setFromObject(root);
 return {root,framingBounds,update({time=0,mode='idle',attack=0,hit=0,reveal=1}={}){
  root.visible=reveal>.02;const sway=soft?0:.018*Math.sin(time*2.2);
  body.rotation.z=sway+hit*.025;
  arms[0].rotation.z=-attack*.30;arms[1].rotation.z=attack*.28;arms[0].rotation.x=-attack*.25;arms[1].rotation.x=-attack*.32;
  bellPivot.rotation.x=attack*.32+Math.sin(time*3)*attack*.12+sway;
  body.position.y=.112+(mode==='win'?-Math.min(.20,hit*.14):0);
 },dispose(){for(const g of geo)g.dispose();for(const m of mats)m.dispose();}};
}
