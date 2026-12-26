// Eastern half of Hashimori: existing island metres, not another world map.
const pt=(x,z)=>Object.freeze({x,z});
const plot=(id,title,kind,x,z,w,d,h,template='home')=>{
 const front=z+d*.5+.075;
 return Object.freeze({id,title,kind,x,z,w,d,h,template,door:Object.freeze({x:x+w*.2,z:front+.63,front})});
};
// Three coordinated street-facing blocks, spaced by the actual building footprints.
const plots=Object.freeze([
 plot('east-port-home-a','民家','fisher',217,48.5,3.4,2.4,1.9,'cedar-home'),
 plot('east-port-home-b','民家','fisher',221.5,48.5,3.3,2.4,1.9,'plaster-home'),
 plot('east-port-inn','橋守の宿・東','inn',226,48.5,3.5,2.4,2,'inn'),
 plot('east-port-shop','道具屋','tea',217,53,3.3,2.4,1.9,'tea'),
 plot('east-port-boatwright','船大工の家','fisher',226,53,3.4,2.4,1.9,'home'),
 plot('east-port-home-c','民家','fisher',217,60.2,3,2.4,1.8,'plaster-home'),
 plot('east-port-home-d','民家','fisher',221.5,60.2,3.4,2.4,1.8,'cedar-home'),
 plot('east-port-home-e','民家','fisher',226,60.2,3.4,2.4,1.8,'home'),
 plot('east-port-home-f','民家','fisher',221.5,53,3.4,2.4,1.8,'plaster-home')
]);
export const EAST_PORT_GATE=Object.freeze({field:pt(214.4,57.8),inside:pt(215.7,57.8),exit:pt(214.4,57.8),back:pt(213.1,57.8),halfWidth:1.85});
// Main street stays wide; two parallel frontage lanes and cross alleys
// connect all front doors without diagonal paths crossing house lots.
const trunk=[EAST_PORT_GATE.back,EAST_PORT_GATE.field,pt(228.4,57.8),pt(228.4,53.44),pt(228.25,53.44)];
const north=[pt(215.9,50.65),pt(228.4,50.65),pt(228.4,53.44)];
const middle=[pt(215.9,55.25),pt(228.4,55.25)];
const south=[pt(215.9,62.6),pt(228.4,62.6)];
const alleys=[
 [pt(219.25,50.65),pt(219.25,62.6)],
 [pt(223.75,50.65),pt(223.75,62.6)],
 [pt(228.4,55.25),pt(228.4,62.6)],
 [pt(219.25,50.65),pt(219.25,45.9),pt(223.7,45.9),pt(223.7,42.96)]
];
const access=plots.map(p=>[pt(p.door.x,p.z<50?50.65:p.z<56?55.25:62.6),p.door]);
export const EAST_PORT=Object.freeze({id:'east-port',name:'橋守の村・東側',x:221.5,z:54.8,core:16,plots,paths:Object.freeze([trunk,north,middle,south,...alleys,...access].map(Object.freeze)),plaza:pt(221.5,56.9)});
export const EAST_PORT_PEOPLE=Object.freeze([
 {id:'east-port-kite-boy',x:220.5,z:56.3,r:1.65,asset:'shore-boy',wardrobe:'east-port-kite-boy',yaw:.8,child:true},
 {id:'east-port-kite-girl',x:222.3,z:56.9,r:1.65,asset:'errand-girl',wardrobe:'east-port-kite-girl',yaw:-.45,child:true},
 {id:'east-port-sailor',x:227.6,z:56.6,r:1.65,asset:'fisher-indigo',wardrobe:'east-port-sailor',yaw:-.9},
 {id:'east-port-weaver',x:220.4,z:50.75,r:1.65,asset:'dyer-rust',wardrobe:'east-port-weaver',yaw:.7},
 {id:'east-port-villager',x:219.7,z:62.7,r:1.65,asset:'mill-keeper',geometryAsset:'fisher-indigo',yaw:-.4}
].map(Object.freeze));
const segment=(p,a,b)=>{const x=b.x-a.x,z=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z);};
export function eastPortPathDistance(p){
 if(p.x<214.4||p.x>234||p.z<40||p.z>70)return Infinity;
 let d=Math.max(0,Math.hypot(p.x-EAST_PORT.plaza.x,p.z-EAST_PORT.plaza.z)-2.4);
 for(const path of EAST_PORT.paths)for(let i=1;i<path.length;i++)d=Math.min(d,segment(p,path[i-1],path[i]));
 return d;
}
export const EAST_PORT_TREES=Object.freeze([[215.1,60.2,3.9],[214.9,55.2,3.5],[222,44.8,4.2],[230.2,58.8,3.4],[230.1,48.9,4.0],[224.3,64.0,3.1]].map(([x,z,h],i)=>Object.freeze({x,z,kind:'pine',sx:h*.86,sy:h,sz:h*.81,angle:i*1.33})));
export const eastPortBlocks=(p,r=0)=>EAST_PORT_TREES.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<.34+r)||plots.some(b=>Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r)||EAST_PORT_PEOPLE.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<(n.child?.16:.23)+r);
export const eastPortClearance=p=>p.x>=214.4&&(eastPortPathDistance(p)<1.5||plots.some(b=>Math.abs(p.x-b.x)<b.w/2+1.25&&Math.abs(p.z-b.z)<b.d/2+1.25)||EAST_PORT_PEOPLE.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<.9));
export const eastPortFieldOccupied=(p,r=0)=>p.x>214.9-r&&p.x<242+r&&p.z>33-r&&p.z<71+r;
export const eastPortGateFence=(p,r=0)=>Math.abs(p.x-EAST_PORT_GATE.field.x)<.13+r&&Math.abs(p.z-EAST_PORT_GATE.field.z)>EAST_PORT_GATE.halfWidth-r&&p.z>32&&p.z<72;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function eastPortGrade(p,y,shore){
 if(p.x<214.4||p.x>233||p.z<44||p.z>68||shore<.6)return y;
 let weight=1-smooth((eastPortPathDistance(p)-.85)/1.75);
 for(const b of plots){const d=Math.max(Math.abs(p.x-b.x)-b.w*.5,Math.abs(p.z-b.z)-b.d*.5);weight=Math.max(weight,1-smooth((d-.30)/1.7));}
 const target=1.36+.015*(56-p.z)+.08*Math.sin((p.x-214)*.22);
 return y+(target-y)*weight*smooth((shore-.6)/.65)*smooth((p.x-214.4)/.6);
}
