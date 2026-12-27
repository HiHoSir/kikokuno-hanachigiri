// Original approved lakeside/pottery hamlet geometry; not actual local architecture.
import * as T from './assets/three.mjs';
import {face} from './ink-props.mjs?v=rockPaint1';
const col=x=>new T.Color(x);
const Q=(g,a,b,c,d,k)=>{face(g,a,b,c,k);face(g,a,c,d,k);};
function box(g,x,y,z,w,h,d,k){
 const [l,r,a,b,H]=[x-w*.5,x+w*.5,z-d*.5,z+d*.5,y+h],c=col(k);
 const p=[ [l,y,a],[r,y,a],[r,y,b],[l,y,b],[l,H,a],[r,H,a],[r,H,b],[l,H,b] ];
 for(const [u,v,s,t,m] of [[4,7,6,5,1.1],[0,1,5,4,.7],[1,2,6,5,.83],[2,3,7,6,1],[3,0,4,7,.92]])Q(g,p[u],p[v],p[s],p[t],c.clone().multiplyScalar(m));
}
export function hamletHouse(g,x,y,z,w,d,h,k,t,foot=.36,regional=false){
 box(g,x,y-foot,z,w+.09,foot+.01,d+.10,0x888272);
 box(g,x,y,z,w,h,d,k);
 box(g,x+w*.19,y,z+d*.5+.014,w*.21,h*.65,.047,0x6d4b39);
 for(const f of [-1,1])box(g,x+f*(w*.5-.026),y,z+d*.5+.031,.071,h+.03,.054,0x695241);
 const r=y+h+w*.35,F=z+d*.5+.16,B=z-d*.5-.16,e=y+h,l=x-w*.5-.2,rr=x+w*.5+.2;
 Q(g,[l,e,F],[l,e,B],[x,r,B],[x,r,F],col(t));
 Q(g,[x,r,F],[x,r,B],[rr,e,B],[rr,e,F],col(t).multiplyScalar(.82));
 face(g,[x-w*.5,e,z+d*.5],[x+w*.5,e,z+d*.5],[x,r,z+d*.5],col(k).multiplyScalar(.84));
 face(g,[x+w*.5,e,z-d*.5],[x-w*.5,e,z-d*.5],[x,r,z-d*.5],col(k).multiplyScalar(.76));
 box(g,x,r-.035,z,.090,.074,d+.39,0x65564a);
 if(regional){
  const trim=col(0x584834);
  for(const s of [-1,1]){
   const X=s<0?l:rr;
   Q(g,[X,e+.026,F],[X,e+.026,B],[X,e-.039,B],[X,e-.039,F],trim);
   Q(g,[x,r+.011,F+.014],[X,e+.017,F+.014],[X,e-.054,F+.014],[x,r-.052,F+.014],trim);
  }
  for(const shift of [-.17,.17]){
   const X=x+shift*w,Y=r+(e-r)*Math.abs(X-x)/(rr-x);
   box(g,X,Y-.007,z,.026,.015,d+.28,0x73624a);
  }
  box(g,x-w*.16,y+h*.33,z+d*.5+.027,w*.13,h*.25,.035,0x5d5442);
 }
}
export function littleGate(g,x,y,z,w,k){
 for(const s of [-1,1]){box(g,x+s*w*.50,y-.29,z,.15,1.34,.12,k);box(g,x+s*w*.50,y-.28,z,.25,.33,.23,0x898570);}
 box(g,x,y+.84,z,w+.35,.13,.13,k);
 box(g,x,y+1.02,z,w+.49,.15,.26,0x685a4d);
}
