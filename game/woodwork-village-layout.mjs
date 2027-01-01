import {ENISHI_HERMIT,enishiHermitPresent} from './enishi-progress.mjs?v=enishiWarp1';
import {forestWoodcutterPresent} from './forest-dungeon-story.mjs?v=firstAwakening1';
// Shizukumori woodwork hamlet: atlas-scale footprint and separate local metres.
// Approved 31 Dec: west harbor, north stream trail, southeast old logging road.
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=fieldAudit1';
const pt=(x,z)=>Object.freeze({x,z}),freeze=Object.freeze;
import {WOODWORK_FIELD_SITE,west,east,south} from './woodwork-field-site.mjs?v=woodworkVillage1';
export {WOODWORK_FIELD_SITE};
const plot=(id,title,kind,x,z,w,d,h,template='home')=>{
 const front=z+d/2+.075;
 return freeze({id,title,kind,x,z,w,d,h,template,door:freeze({x:x+w*.2,z:front+.63,front})});
};
const plots=freeze([
 plot('woodwork-shop','木工工房','fisher',-7.65,-4.4,3.9,2.6,2.05,'woodwork-workshop'),
 plot('woodwork-goods','道具屋','tea',-2.85,-4.55,3.3,2.3,1.95,'tea'),
 plot('woodwork-home-a','民家','fisher',3.2,-4.5,3.05,2.3,1.85,'cedar-home'),
 plot('woodwork-inn','雫森の宿','inn',8.1,-4.35,3.6,2.6,1.98,'inn'),
 plot('woodwork-home-b','民家','fisher',-5.5,4.5,3.2,2.4,1.88,'plaster-home'),
 plot('woodwork-gear','兵具屋','gear',-.8,4.65,3.4,2.5,1.95,'gear'),
 plot('woodwork-timber','材木置場','fisher',4.4,4.5,3.9,2.7,1.82,'woodwork-stock')]);
const gates=freeze([
 {id:'west',field:west,fieldBack:pt(262.9,55.55),fieldThrough:freeze([1,0]),exit:pt(-12,0),inside:pt(-10.75,0),out:freeze([-1,0]),halfWidth:1.5,caption:'西港への道'},
 {id:'stream',field:east,fieldBack:pt(271.35,52.65),fieldThrough:freeze([-1,0]),exit:pt(0,-10),inside:pt(0,-8.75),out:freeze([0,-1]),halfWidth:1.5,caption:'清流と滝への道'},
 {id:'forest',field:south,fieldBack:pt(269.35,62.5),fieldThrough:freeze([0,-1]),exit:pt(12,7.5),inside:pt(10.75,7.5),out:freeze([1,0]),halfWidth:1.5,caption:'古い伐採道'}
].map(freeze));
export const WOODWORK_GATES=gates;
const main=[pt(-12,0),pt(-7,0),pt(-3,.1),pt(0,.1),pt(5,.0),pt(8.8,0)];
const loop=[pt(-7,0),pt(-8.7,3),pt(-8.7,7.5),pt(-4,7.5),pt(0,7.7),pt(8.8,7.5),pt(8.8,0)];
const paths=freeze([main,loop,[pt(0,.1),pt(0,-10)],[pt(8.8,7.5),pt(12,7.5)],...plots.map(b=>[pt(b.door.x,b.z<0?0:7.6),b.door])].map(freeze));
const bounds=freeze({minX:-12,maxX:12,minZ:-10,maxZ:10});
export const WOODWORK_VILLAGE=freeze({id:'woodwork-village',name:'木工の集落',x:0,z:0,core:15,bounds,plots,paths,plaza:pt(0,.1),well:pt(.3,1.8),logs:freeze({x:8.0,z:4.8,w:2.0,d:1.3}),bench:freeze({x:-9.0,z:-2.1,w:1.5,d:.65})});
const segment=(p,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);};
export function woodworkVillagePathDistance(p){let d=Math.max(0,Math.hypot(p.x,p.z-.1)-2.0);for(const path of paths)for(let i=1;i<path.length;i++)d=Math.min(d,segment(p,path[i-1],path[i]));return d;}
export const woodworkVillageHeight=(x,z)=>.65+.014*z+.045*Math.sin(x*.25);
const rectBlocks=(p,b,r)=>Math.abs(p.x-b.x)<b.w/2+r&&Math.abs(p.z-b.z)<b.d/2+r;
export function woodworkVillageWalkable(x,z,r=.16,handled=[]){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 const p={x,z},outside=x<bounds.minX+r||x>bounds.maxX-r||z<bounds.minZ+r||z>bounds.maxZ-r;
 if(outside&&!gates.some(g=>{const dx=x-g.exit.x,dz=z-g.exit.z,[u,v]=g.out,along=dx*u+dz*v,side=-dx*v+dz*u;return along>=-r-.001&&along<=.45&&Math.abs(side)<g.halfWidth-r;}))return false;
 return !WOODWORK_CAST.some(n=>woodworkResidentPresent(n,handled)&&Math.hypot(n.x-x,n.z-z)<.23+r)&&!plots.some(b=>rectBlocks(p,b,r))&&!rectBlocks(p,WOODWORK_VILLAGE.logs,r)&&!rectBlocks(p,WOODWORK_VILLAGE.bench,r)&&Math.hypot(x-WOODWORK_VILLAGE.well.x,z-WOODWORK_VILLAGE.well.z)>.5+r;
}
const toWorld=p=>pt(p.x-WEST_REGION_OFFSET.x,p.z-WEST_REGION_OFFSET.z);
export function woodworkVillageRoutes(zone,{lakeCrossed=false,earthResolved=false,windStoryFlags=0,windFlags=0}={}){
 if(!lakeCrossed||!earthResolved||!((windStoryFlags||windFlags)&16))return [];
 if(zone==='world'||zone==='windfield')return gates.map(g=>({id:`woodwork-enter-${g.id}`,at:zone==='world'?toWorld(g.field):g.field,through:g.fieldThrough,halfWidth:g.field.halfWidth,map:'woodwork-village',position:g.inside,forward:g.out.map(v=>-v),caption:WOODWORK_VILLAGE.name,label:WOODWORK_VILLAGE.name}));
 if(zone!=='woodwork-village')return [];
 return gates.map(g=>({id:`woodwork-exit-${g.id}`,at:g.exit,through:g.out,halfWidth:g.halfWidth,map:'world',position:toWorld(g.fieldBack),forward:g.fieldThrough.map(v=>-v),caption:g.caption,label:g.caption}));
}
export const WOODWORK_PEOPLE=freeze([
 {id:'woodwork-forester',x:-6.3,z:-1.3,r:1.65,asset:'fisher-indigo',wardrobe:'woodwork-forester',yaw:.40},
 {id:'woodwork-villager',x:2.7,z:1.3,r:1.65,asset:'dyer-rust',wardrobe:'woodwork-villager',yaw:-.60},
 {id:'woodwork-apprentice',x:6.3,z:2.2,r:1.65,asset:'fisher-indigo',wardrobe:'woodwork-apprentice',yaw:-.65}
].map(freeze));
export const WOODWORK_CAST=freeze([...WOODWORK_PEOPLE,ENISHI_HERMIT]);
export const woodworkResidentPresent=(n,handled=[])=>n.id===ENISHI_HERMIT.id?enishiHermitPresent(handled):n.id==='woodwork-forester'?forestWoodcutterPresent('woodwork-village',handled):true;
export function walkWoodworkVillage(p,u,v,len,obstacles,handled=[]){
 const mag=Math.hypot(u,v);if(!mag||!Number.isFinite(len)||len<=0)return 0;
 const n=Math.max(1,Math.ceil(len/.095)),dx=u/mag*len/n,dz=v/mag*len/n;let moved=0;
 const ok=(x,z)=>woodworkVillageWalkable(x,z,.16,handled)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}moved+=Math.hypot(p.x-x,p.z-z);Object.assign(p,{x,z});}return moved;
}
