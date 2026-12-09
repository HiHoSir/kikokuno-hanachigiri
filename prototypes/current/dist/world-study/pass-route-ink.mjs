export const PASS_APPROACH=Object.freeze([38.10,14.60]);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function inPassTread(x,z){return x>36.8&&x<40.55&&z>13.13&&z<16.73;}
export function passTread(x,z,road,walkable){
 if(!walkable||!inPassTread(x,z))return 0;
 const fade=smooth((z-13.13)/.54)*smooth((16.73-z)/.69);
 const shoulder=.43+.035*Math.sin(z*10+x*8);
 return fade*smooth((shoulder-road)/.15);
}

// Trace the east edge of the existing steep western spur from its blocked
// side, and leave the real walkable shelf clear. The silhouette is decorative.
export function mountainScarp(walkable,surface){
 const rows=[],faces=[];
 const p=(x,y,z)=>[x,y,z];
 const palettes=[[104,94,83],[142,122,101],[165,150,124]];
 for(let i=0;i<14;i++){
  const z=13.98+i*.055;
  let edge=33.62;
  if(walkable(edge,z))continue;
  while(edge<34.4&&!walkable(edge+.015,z))edge+=.015;
  const x=edge-.080,foot=surface(x,z)-.013;
  const top=.17+.12*Math.max(0,Math.sin(Math.PI*i/13))**.7+.035*Math.sin(i*1.71);
  const a=p(x,foot,z);
  const b=p(x-.045-.018*Math.sin(i*1.3),foot+top*.34,z);
  const c=p(x-.155,foot+top,z);
  const d=p(Math.max(33.4,x-.52),surface(Math.max(33.4,x-.52),z)+.035,z);
  if([a,b,c,d].some(q=>walkable(q[0],q[2])))continue;
  rows.push([a,b,c,d]);
 }
 function push(points,color){
  // Check the interior, not just the corners, before shaping the boundary.
  const [a,b,c]=points;
  for(let i=0;i<=5;i++)for(let j=0;j<=5-i;j++){
   const u=i/5,v=j/5,q=k=>a[k]*(1-u-v)+b[k]*u+c[k]*v;
   if(walkable(q(0),q(2)))return;
  }
  faces.push({points,color});
 }
 for(let i=0;i+1<rows.length;i++){
  const a=rows[i],b=rows[i+1];
  if(b[0][2]-a[0][2]>.056)continue;
  for(let k=0;k<3;k++){
   const c=palettes[k].map(t=>t*(.93+.10*(.5+.5*Math.sin(i*.9+k*.6))));
   push([a[k],b[k],b[k+1]],c);
   push([a[k],b[k+1],a[k+1]],c.map(t=>t*(k===2?1.03:.97)));
  }
 }
 return faces;
}


// In front of the main spur there are lower shelves where a swept foot
// first meets an abrupt grade. Pick their stops from the actual movement
// rule; never paint an unbroken line between discontinuous shelves.
export function passToeStops(canTraverse){
 const stops=[];
 for(let i=0;i<=25;i++){
  const z=13.95+i*.034;
  let x=37.8;
  while(x>33.45&&canTraverse(x,z,x-.035,z))x-=.035;
  if(x>33.45&&x<35.75)stops.push([x,z]);
 }
 return stops;
}
export function passToe(x,z,stops){
 if(x<33.7||x>35.9||z<13.86||z>14.88)return 0;
 let near=1;
 for(const [a,b] of stops){
  const d=((x-a+.095)/.23)**2+((z-b)/.095)**2;
  if(d<near)near=d;
 }
 return smooth((1-near)/.70);
}
