export const specs={height:2.2,west:-2.27,east:2.27,bridge:[-2.47,2.47,.12,1.91],stair:[1.68,4.38,3.19,4.55]};
export const route=[[0,-2.65],[0,3.87],[4.88,3.87],[4.88,1.02],[-4.7,1.02]];
export const makePlayer=()=>({x:0,z:-2.65,y:0,floor:'lane',distance:0,dir:0,moving:false});
const is=(x,min,max)=>x>=min&&x<=max;const surface=(x,z)=>{
 const out=[];
 if(is(x,-2.09,(z>3.34&&z<4.42)?1.70:2.09)&&is(z,-4.45,5.28))out.push({floor:'lane',y:0});
 if(is(x,1.66,4.51)&&is(z,3.34,4.42))out.push({floor:'stair',y:2.2*Math.max(0,Math.min(1,(x-1.68)/2.70))});
 if(is(x,-6.68,-2.28)&&is(z,-4.45,2.59)&&!(x<-3.25&&z<-.94))out.push({floor:'west',y:2.2});
 if(is(x,2.28,6.68)&&is(z,-4.45,3.22)&&!(x>3.37&&z<-.88))out.push({floor:'east',y:2.2});
 if(is(x,4.26,6.68)&&is(z,3.10,4.98))out.push({floor:'east',y:2.2});
 if(is(x,-2.48,2.48)&&is(z,.26,1.77))out.push({floor:'bridge',y:2.2});
 return out
}
export const layerAt=(x,z,floor)=>surface(x,z).find(p=>p.floor===floor);
export function step(p,dx,dz){
 let choices=surface(p.x+dx,p.z+dz).filter(c=>Math.abs(c.y-p.y)<=.15);
 choices.sort((a,b)=>Math.abs(a.y-p.y)-Math.abs(b.y-p.y));
 const c=choices[0];if(!c)return false;
 p.x+=dx;p.z+=dz;p.y=c.y;p.floor=c.floor;p.distance+=Math.hypot(dx,dz);
 if(Math.hypot(dx,dz)>1e-6)p.dir=((Math.round(Math.atan2(dx,dz)/ (Math.PI/4))%8)+8)%8;
 p.moving=true;return true;
}
