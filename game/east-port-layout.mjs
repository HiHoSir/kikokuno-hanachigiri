import {EAST_PORT_FIELD_SITE,fieldSettlementOccupied} from './field-settlement.mjs?v=fieldAudit1';
// Eastern half of Hashimori: existing island metres, not another world map.
const pt=(x,z)=>Object.freeze({x,z});
const plot=(id,title,kind,x,z,w,d,h,template='home')=>{
 const front=z+d*.5+.075;
 return Object.freeze({id,title,kind,x,z,w,d,h,template,door:Object.freeze({x:x+w*.2,z:front+.63,front})});
};
// Main-market frontage and a staggered sea-parallel residential lane.
 // All doorways face the common exploration camera. There is an open
 // forecourt between the two blocks, rather than a third row hiding doors.
const plots=Object.freeze([
 plot('east-port-home-a','民家','fisher',216.35,48.5,3.4,2.4,1.9,'cedar-home'),
 plot('east-port-home-b','民家','fisher',216.35,60.6,3,2.4,1.9,'plaster-home'),
 plot('east-port-inn','橋守の宿・東','inn',226.1,48.5,3.5,2.4,2,'inn'),
 plot('east-port-shop','道具屋','tea',220.35,48.5,3.3,2.4,1.9,'tea'),
 plot('east-port-boatwright','船大工の家','fisher',230.15,48.5,3.4,2.4,1.9,'home'),
 plot('east-port-home-c','民家','fisher',219.95,60.6,3,2.4,1.8,'plaster-home'),
 plot('east-port-home-d','民家','fisher',224.15,59.0,3,2.4,1.8,'cedar-home'),
 plot('east-port-home-e','民家','fisher',227.75,58.6,3,2.4,1.8,'home'),
 plot('east-port-home-f','民家','fisher',231.35,57.2,3,2.4,1.8,'plaster-home')
]);
export const EAST_PORT_GATE=Object.freeze({field:EAST_PORT_FIELD_SITE.west,inside:pt(215.0,57.8),exit:pt(213.7,57.8),localBack:pt(212.8,57.8),back:pt(208.8,59.9),fieldThrough:Object.freeze([1,0]),halfWidth:1.85});
export const EAST_PORT_HARBOR_GATE=Object.freeze({field:EAST_PORT_FIELD_SITE.east,back:pt(218.75,61.7),inside:pt(233.2,53.43922651933702),exit:pt(234.5,53.43922651933702),halfWidth:1.10});
// One source for the dedicated shrine, its steps, terrace, and physical route.
export const EAST_PORT_SHRINE=Object.freeze({
 x:223.5,z:41.6,w:2.78,d:1.95,terraceY:2.40,terraceW:3.82,terraceBack:40.12,terraceFront:44.30,
 approach:pt(223.5,43.45),torii:pt(223.5,46.2),gateHalf:1.24,
 stairHalf:.94,stairTop:44.30,stairBottom:45.90,lowerY:1.60,
 lanterns:Object.freeze([pt(222.16,45.48),pt(224.84,45.48)])
});
const S=EAST_PORT_SHRINE;
export const EAST_PORT_SHRINE_STEPS=Object.freeze(Array.from({length:4},(_,i)=>Object.freeze({
 x:S.x,z0:S.stairTop+i*.4,z1:S.stairTop+(i+1)*.4,y:S.terraceY-i*.2,half:S.stairHalf
})));
export const eastPortShrineBlocks=(p,r=0)=>{
 const x=Math.abs(p.x-S.x),z=p.z;
 if(x<S.w/2+.13+r&&Math.abs(z-S.z)<S.d/2+.13+r)return true;
 if(x<.54+r&&Math.abs(z-42.89)<.20+r)return true;
 if(Math.abs(x-S.gateHalf)<.17+r&&Math.abs(z-S.torii.z)<.19+r)return true;
 if(S.lanterns.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.24+r))return true;
 if(z>S.terraceBack-.1-r&&z<S.terraceFront+.1+r&&Math.abs(x-S.terraceW/2)<.10+r)return true;
 if(x<S.terraceW/2+r&&Math.abs(z-S.terraceBack)<.10+r)return true;
 return x<S.terraceW/2+r&&x>S.stairHalf-r&&Math.abs(z-S.terraceFront)<.10+r;
};
export function eastPortShrineSurface(p,ground){
 if(Math.abs(p.x-S.x)<S.terraceW/2&&p.z>=S.terraceBack&&p.z<S.terraceFront)return S.terraceY;
 for(const step of EAST_PORT_SHRINE_STEPS)if(Math.abs(p.x-step.x)<=step.half&&p.z>=step.z0&&p.z<step.z1)return step.y;
 return ground;
}
const trunk=[EAST_PORT_GATE.localBack,EAST_PORT_GATE.exit,pt(218.5,56.1),pt(222.05,54.1),pt(228.25,53.44),EAST_PORT_HARBOR_GATE.exit];
const north=[pt(216.5,51.3),pt(230.4,51.3),pt(228.25,53.44)];
const south=[pt(215.9,63.15),pt(222.05,63.15),pt(224.75,61.85),pt(228.35,61.45),pt(231.95,60.0)];
const alleys=[
 [pt(222.05,54.1),pt(222.05,63.15)],
 [pt(223.35,54.0),pt(223.35,46.0),pt(223.5,44.3),S.approach],
 [pt(218.5,56.1),pt(218.5,51.3)]
];
const access=plots.map(p=>[pt(p.door.x,p.z<50?51.3:p.z+2.85),p.door]);
export const EAST_PORT=Object.freeze({id:'east-port',name:'橋守の村・東側',x:221.5,z:54.8,core:16,plots,paths:Object.freeze([trunk,north,south,...alleys,...access].map(Object.freeze)),plaza:pt(222.6,54.7)});
export const EAST_PORT_PEOPLE=Object.freeze([
 {id:'east-port-kite-boy',x:221.3,z:54.45,r:1.65,asset:'shore-boy',wardrobe:'east-port-kite-boy',yaw:.8,child:true},
 {id:'east-port-kite-girl',x:223.4,z:55.2,r:1.65,asset:'errand-girl',wardrobe:'east-port-kite-girl',yaw:-.45,child:true},
 {id:'east-port-sailor',x:227.6,z:54.9,r:1.65,asset:'fisher-indigo',wardrobe:'east-port-sailor',yaw:-.9},
 {id:'east-port-weaver',x:219.5,z:51.4,r:1.65,asset:'dyer-rust',wardrobe:'east-port-weaver',yaw:.7},
 {id:'east-port-villager',x:222.3,z:63.35,r:1.65,asset:'mill-keeper',geometryAsset:'fisher-indigo',yaw:-.4}
].map(Object.freeze));
const segment=(p,a,b)=>{const x=b.x-a.x,z=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)));return Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z);};
// The established field terrain retains its authored grading datum. The local
// settlement gate can move independently without changing encounter footing.
const originalFieldTrunk=Object.freeze([pt(213.1,57.8),pt(214.4,57.8),...trunk.slice(2,-1),pt(229.10,53.43922651933702)]);
const originalFieldPaths=Object.freeze([originalFieldTrunk,...EAST_PORT.paths.slice(1)]);
export function eastPortPathDistance(p,fieldDatum=false){
 if(p.x<(fieldDatum?214.4:212.7)||p.x>(fieldDatum?234:236)||p.z<40||p.z>70)return Infinity;
 let d=Math.max(0,Math.hypot(p.x-EAST_PORT.plaza.x,p.z-EAST_PORT.plaza.z)-2.4);
 for(const path of (fieldDatum?originalFieldPaths:EAST_PORT.paths))for(let i=1;i<path.length;i++)d=Math.min(d,segment(p,path[i-1],path[i]));
 return d;
}
export const EAST_PORT_TREES=Object.freeze([[215.1,65.1,3.9],[215.1,54.1,3.5],[226.5,41.8,4.2],[229.9,45.5,3.4]].map(([x,z,h],i)=>Object.freeze({x,z,kind:'pine',sx:h*.86,sy:h,sz:h*.81,angle:i*1.33})));
export const eastPortBlocks=(p,r=0,positions)=>eastPortShrineBlocks(p,r)||EAST_PORT_TREES.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<.34+r)||plots.some(b=>Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r)||(positions!==null&&EAST_PORT_PEOPLE.some(n=>{const at=positions?.get(n.id)??n;return Math.hypot(at.x-p.x,at.z-p.z)<(n.child?.16:.23)+r;}));
export const eastPortClearance=p=>p.x>=212.7&&((Math.abs(p.x-S.x)<3.1&&p.z>39&&p.z<46.6)||eastPortPathDistance(p)<1.5||plots.some(b=>Math.abs(p.x-b.x)<b.w/2+1.25&&Math.abs(p.z-b.z)<b.d/2+1.25)||EAST_PORT_PEOPLE.some(n=>Math.hypot(n.x-p.x,n.z-p.z)<.9));
export const eastPortFieldOccupied=(p,r=0)=>fieldSettlementOccupied(EAST_PORT_FIELD_SITE,p,r);
export const eastPortGateFence=(p,r=0)=>[EAST_PORT_GATE,EAST_PORT_HARBOR_GATE].some(g=>Math.abs(p.x-g.exit.x)<.13+r&&Math.abs(p.z-g.exit.z)>g.halfWidth-r&&p.z>32&&p.z<72);
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function eastPortGrade(p,y,shore,fieldDatum=false){
 const minX=fieldDatum?214.4:212.7,maxX=fieldDatum?233:236;
 if(p.x<minX||p.x>maxX||p.z<44||p.z>68||shore<.6)return y;
 let weight=1-smooth((eastPortPathDistance(p,fieldDatum)-.85)/1.75);
 for(const b of plots){const d=Math.max(Math.abs(p.x-b.x)-b.w*.5,Math.abs(p.z-b.z)-b.d*.5);weight=Math.max(weight,1-smooth((d-.30)/1.7));}
 const target=1.36+.015*(56-p.z)+.08*Math.sin((p.x-214)*.22);
 return y+(target-y)*weight*smooth((shore-.6)/.65)*smooth((p.x-minX)/.6);
}

// Sculpt only the actual northern tip. The coast, sea and village ground
// outside the precinct are unchanged; the stair grade sits just below treads.
export function eastPortShrineGrade(p,y,shore){
 // Ease the rocky shoulder only beside the shrine so it frames the
 // architecture instead of towering over its doorway. No change to coast.
 if(shore>.65&&p.x>S.x+1.8&&p.z>38.7&&p.z<48.0){
  const edge=Math.max(0,Math.abs(p.x-S.x)-4.7,40-p.z,p.z-46.1);
  const w=(1-smooth(edge/1.65))*smooth((p.x-S.x-1.8)/.65);
  const shoulder=2.80+.40*Math.cos((p.z-42.6)*.58)+.16*Math.sin((p.x-S.x)*1.4);
  y=y+(Math.min(y,shoulder)-y)*w;
 }
 if(shore<.60||p.z<38.7||p.z>47.0||Math.abs(p.x-S.x)>3.25)return y;
 const x=Math.abs(p.x-S.x),z=p.z;
 const rect=Math.max(x-2.52,S.terraceBack-.25-z,z-S.terraceFront);
 let weight=1-smooth(rect/.90);
 let target=S.terraceY-.18;
 if(z>=S.stairTop){
  const a=Math.max(0,Math.min(1,(z-S.stairTop)/(S.stairBottom-S.stairTop)));
  target=(S.terraceY-.08)*(1-a)+(S.lowerY-.05)*a;
  weight=(1-smooth((x-1.12)/1.0))*(1-smooth((z-S.stairBottom)/.75));
 }
 return y+(target-y)*weight*smooth((shore-.60)/.7);
}
