import {FOREST_ACCESS} from './forest-local-field-site.mjs?v=forestDungeon1';
// Local metres derived from the 07:21 approved expanded forest structure.
// The renderer, walk planes and directed gate transitions consume this data.
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=earthCompact1';
import {FOREST_SACRED} from './forest-region.mjs?v=coastShoulder1';
const pt=(x,z)=>Object.freeze({x,z}),F=Object.freeze;
const q=(x,z)=>pt((x-490)/18,(z-772)/18),path=rows=>F(rows.map(p=>q(...p)));
const paths=F([
[[490,1374],[490,1240],[440,1175],[510,1080],[480,1005],[570,940],[495,865],[470,735]],
[[440,1175],[280,1214],[180,1155],[190,1035],[310,1009],[480,1005]],
[[180,1155],[112,1220]],[[190,1035],[110,980]],
[[510,1080],[665,1154],[800,1100],[790,970],[670,925],[570,940]],[[800,1100],[910,1160]],
[[790,970],[865,865],[840,740],[735,610],[802,485]],
[[495,865],[630,800],[735,610]],[[630,800],[690,728],[840,740]],
[[470,735],[430,690],[388,649]],[[802,485],[755,430],[710,380]],
[[388,649],[325,580],[235,520],[160,420],[255,350],[415,380],[450,465],[530,420]],
[[530,420],[570,350],[645,330],[710,380]],[[570,350],[490,245],[490,170]],
[[490,245],[345,235],[255,350]],[[345,235],[205,225],[140,270]],
[[645,330],[735,295],[770,274]],[[450,465],[422,543],[325,580]],
[[235,520],[128,540],[92,600]]
].map(path));
const stream=path([[875,230],[820,310],[805,390],[755,430],[680,480],[620,490],[565,560],[485,625],[430,690],[310,745],[185,780],[90,840],[58,848]]);
const makeBridge=(id,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);return F({id,a,b,length,ux:dx/length,uz:dz/length,halfWidth:.90});};
const bridges=F([makeBridge('lower',q(470,735),q(388,649)),makeBridge('upper',q(802,485),q(710,380))]);
const springRocks=F((()=>{const p=stream[0],b=stream[1],dx=b.x-p.x,dz=b.z-p.z,len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
return [{x:p.x-v*.83-u*.22,z:p.z+u*.83-v*.22,sx:.79,sy:1.12,sz:.96},{x:p.x+v*.83-u*.22,z:p.z-u*.83-v*.22,sx:1.02,sy:1.44,sz:.71},{x:p.x-u*.75,z:p.z-v*.75,sx:.91,sy:1.3,sz:1.16}].map(F);})());
const blocksSpring=(x,z,r=0)=>springRocks.some(p=>Math.hypot((x-p.x)/(p.sx*.76+r),(z-p.z)/(p.sz*.76+r))<1);

const bounds=F({minX:-24,maxX:27.33,minZ:q(490,170).z,maxZ:q(490,1374).z});
const sacredBounds=F({minX:-13,maxX:13,minZ:-13,maxZ:13});
const sacredTree=F({...FOREST_SACRED,tree:pt(0,-3.7),shrine:pt(5.4,-1.9)});
const sacredPaths=F([[pt(0,13),pt(0,8),pt(-.9,5),pt(0,2.7)],[pt(-.9,5),pt(-5.5,2.6),pt(-6.2,-3.0)],[pt(0,2.7),pt(4,2.3),pt(5.4,-.7)]].map(F));
const gates=F([
{ id:'a',zone:'forest-dungeon',field:FOREST_ACCESS[0].field,fieldBack:FOREST_ACCESS[0].back,fieldThrough:FOREST_ACCESS[0].through,exit:q(490,1374),inside:q(490,1348),out:[0,1],halfWidth:1.2,caption:'古い伐採道'},
{ id:'b',zone:'forest-dungeon',field:FOREST_ACCESS[1].field,fieldBack:FOREST_ACCESS[1].back,fieldThrough:FOREST_ACCESS[1].through,exit:q(490,170),inside:q(490,196),out:[0,-1],halfWidth:1.2,caption:'清流と滝'},
{ id:'c',zone:'forest-sanctum',field:FOREST_ACCESS[2].field,fieldBack:FOREST_ACCESS[2].back,fieldThrough:FOREST_ACCESS[2].through,exit:pt(0,13),inside:pt(0,11.6),out:[0,1],halfWidth:1.2,caption:'御神木の神域'}
].map(F));
export const FOREST_LOCAL_GATES=gates;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const rand=(x,z)=>{const f=Math.sin(x*91.743+z*39.419)*43758.549;return f-Math.floor(f);};
const segs=p=>p.slice(1).map((b,i)=>[p[i],b]);
const roadSeg=paths.flatMap(segs),sacredSeg=sacredPaths.flatMap(segs),riverSeg=segs(stream);
function closest(x,z,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1));return {d:Math.hypot(x-a.x-t*dx,z-a.z-t*dz),p:pt(a.x+t*dx,a.z+t*dz),t};}
function nearest(x,z,ss){let best={d:Infinity};for(const [a,b] of ss){const r=closest(x,z,a,b);if(r.d<best.d)best=r;}return best;}
export const forestLocalRoad=(zone,x,z)=>nearest(x,z,zone==='forest-sanctum'?sacredSeg:roadSeg).d;
export const forestLocalStream=(x,z)=>nearest(x,z,riverSeg);
const streamLevel=p=>1.15-.034*p.z+.028*p.x;
const g=(x,z,a,b,h,sx,sz)=>h*Math.exp(-(((x-a)/sx)**2+((z-b)/sz)**2));
function base(x,z){return 1.35+.015*x+.016*z+.34*Math.sin(.23*x+.12*z)+.24*Math.cos(.23*z-.18*x)+g(x,z,-15,18,3.0,8,10)+g(x,z,13,16,3.8,10,12)+g(x,z,4,20,2.2,7,8)+g(x,z,18,-4,4.55,9,11)+g(x,z,-17,-24,5.10,8,8)+g(x,z,4,-24,1.65,9,10)+g(x,z,-2,4,1.0,9,11);}
function edgeRelief(zone,x,z){const b=zone==='forest-sanctum'?sacredBounds:bounds,edge=Math.min(x-b.minX,b.maxX-x,z-b.minZ,b.maxZ-z),gate=Math.min(...gates.filter(a=>a.zone===zone).map(a=>Math.hypot(x-a.exit.x,z-a.exit.z)));return 2.5*(1-smooth(-1.2,1.25,edge))*smooth(1.7,3.7,gate);}
function ground(zone,x,z){
 const rim=edgeRelief(zone,x,z);
 if(zone==='forest-sanctum')return rim+.9+.4*Math.sin(x*.18)+.35*Math.cos(z*.18)+g(x,z,0,-7,1.4,7,8)+g(x,z,-9,-2,1.1,4,7)+g(x,z,9,-3,.9,4,7);
 const s=forestLocalStream(x,z),y=base(x,z),w=streamLevel(s.p);
 // Shared actual bed and banks. Water follows the continuous sloping channel.
 if(s.d>=4.3)return y+rim;
 const target=s.d<.85?w-.33:w+.24+.25*smooth(.85,2.0,s.d);
 return target*(1-smooth(1.1,4.3,s.d))+y*smooth(1.1,4.3,s.d)+rim*smooth(.85,4.3,s.d);
}
export function forestBridgeCoordinates(p,b){const dx=p.x-b.a.x,dz=p.z-b.a.z;return {along:dx*b.ux+dz*b.uz,side:-dx*b.uz+dz*b.ux};}
export function forestLocalBridge(p,r=0){return bridges.find(b=>{const c=forestBridgeCoordinates(p,b);return c.along>=-.015&&c.along<=b.length+.015&&Math.abs(c.side)<=b.halfWidth-r;})??null;}
export const forestLocalGround=ground;
export function forestLocalHeight(zone,x,z){const b=zone==='forest-dungeon'&&forestLocalBridge({x,z});if(!b)return ground(zone,x,z);const t=clamp(forestBridgeCoordinates({x,z},b).along/b.length);return ground(zone,b.a.x,b.a.z)*(1-t)+ground(zone,b.b.x,b.b.z)*t+.012;}
function outside(b,x,z,r=0){return x<b.minX+r||x>b.maxX-r||z<b.minZ+r||z>b.maxZ-r;}
function gateOpen(zone,x,z,r){return gates.some(a=>{if(a.zone!==zone)return false;const dx=x-a.exit.x,dz=z-a.exit.z,[u,v]=a.out;return dx*u+dz*v>=-r-.01&&dx*u+dz*v<=.40&&Math.abs(-dx*v+dz*u)<a.halfWidth-r;});}
export const FOREST_LOCAL_POINTS=F({
 dense:q(490,1255),gap:q(735,295),lookout:q(140,270),hut:q(110,980),timber:q(112,1220),bank:q(92,600),outlook:q(910,1160),falls:q(770,274),contract:pt(0,2.8)
});
export const FOREST_CACHES=F(['timber','outlook','bank'].map(site=>F({id:'forest-cache-'+site,site,x:FOREST_LOCAL_POINTS[site].x+.72,z:FOREST_LOCAL_POINTS[site].z+.58,r:1.45,w:.80,d:.54})));
// Small roadside stone guardians, placed off the centreline at real branch points.
export const FOREST_JIZO=F([
 {id:'jizo-south-fork',kind:'jizo-0',x:-.58,z:22.39,h:.80,w:.52,d:.42},
 {id:'jizo-old-road',kind:'jizo-1',x:2.38,z:15.84,h:.74,w:.52,d:.42},
 {id:'jizo-stream-fork',kind:'jizo-2',x:-10.30,z:-9.54,h:.65,w:.78,d:.43},
 {id:'jizo-north-fork',kind:'jizo-0',x:5.86,z:-22.03,h:.79,w:.52,d:.42}
].map(F));
const props=F([
 {id:'old-workshop',x:q(110,980).x-1.5,z:q(110,980).z-1.4,w:1.9,d:1.5},
 {id:'timber',x:q(112,1220).x-1.25,z:q(112,1220).z+.15,w:1.55,d:1.2},
 {id:'fallen',x:15.10,z:-30.10,w:.65,d:3.1,angle:1.15}
].map(F));
export function forestPropCoordinates(p,x,z){const dx=x-p.x,dz=z-p.z,a=p.angle??0,c=Math.cos(a),s=Math.sin(a);return {cross:dx*c-dz*s,along:dx*s+dz*c};}
const blockedProp=(p,x,z,r)=>{const q=forestPropCoordinates(p,x,z);return Math.abs(q.cross)<p.w/2+r&&Math.abs(q.along)<p.d/2+r;};
const plantation=(x,z)=>smooth(-4,6,z);
const gap=(x,z)=>1-smooth(1,8,Math.hypot(x-FOREST_LOCAL_POINTS.gap.x,z-FOREST_LOCAL_POINTS.gap.z));
function makeBoulders(zone){const b=zone==='forest-dungeon'?bounds:sacredBounds,out=[];for(let i=Math.floor(b.minX/3.8);i<b.maxX/3.8;i++)for(let j=Math.floor(b.minZ/3.8);j<b.maxZ/3.8;j++){
 const x=(i+.2+.6*rand(i,j+29))*3.8,z=(j+.2+.6*rand(j,i+31))*3.8,road=forestLocalRoad(zone,x,z),sy=Math.hypot(ground(zone,x+.6,z)-ground(zone,x-.6,z),ground(zone,x,z+.6)-ground(zone,x,z-.6))/1.2;
 if(outside(b,x,z,1.0)||road<2.1||sy<.22||rand(i+57,j)<.55||gates.some(a=>a.zone===zone&&Math.hypot(x-a.exit.x,z-a.exit.z)<3)||zone==='forest-dungeon'&&(forestLocalStream(x,z).d<1.8||blocksSpring(x,z,.5)||props.some(p=>blockedProp(p,x,z,.9))||FOREST_CACHES.some(p=>blockedProp(p,x,z,.9))||FOREST_JIZO.some(p=>blockedProp(p,x,z,.35)))||zone==='forest-sanctum'&&Math.hypot(x-sacredTree.tree.x,z-sacredTree.tree.z)<5.5)continue;
 const r=.40+.55*rand(i+4,j+5);out.push(F({x,z,y:ground(zone,x,z)-.09,sx:r,sy:r*(.55+.30*rand(i,j+5)),sz:r*.76,angle:rand(j,i+13)*6.28,kind:'moss',r:r*.73}));
 }return F(out);}
const boulders=makeBoulders('forest-dungeon'),sacredBoulders=makeBoulders('forest-sanctum');
const rocksBlock=(zone,x,z,r=0)=>(zone==='forest-dungeon'?boulders:sacredBoulders).some(p=>Math.hypot(x-p.x,z-p.z)<p.r+r);
function makeTrees(zone){
 const b=zone==='forest-dungeon'?bounds:sacredBounds,arr=[];
 for(let i=Math.floor((b.minX-8)/2.2);i<=Math.ceil((b.maxX+8)/2.2);i++)for(let j=Math.floor((b.minZ-8)/2.2);j<=Math.ceil((b.maxZ+8)/2.2);j++){
 const x=(i+.16+.22*rand(i,j))*2.2,z=(j+.16+.22*rand(j,i+13))*2.2,road=forestLocalRoad(zone,x,z),outer=outside(b,x,z);
 if(road<1.8||rocksBlock(zone,x,z,.4)||gates.some(a=>a.zone===zone&&Math.hypot(x-a.exit.x,z-a.exit.z)<2.6))continue;
 if(zone==='forest-dungeon'&&(forestLocalStream(x,z).d<1.85||blocksSpring(x,z,.3)||FOREST_CACHES.some(p=>blockedProp(p,x,z,.5))||FOREST_JIZO.some(p=>blockedProp(p,x,z,.25))||Math.hypot(x-FOREST_LOCAL_POINTS.gap.x,z-FOREST_LOCAL_POINTS.gap.z)<4.2||props.some(p=>blockedProp(p,x,z,.8))||rand(i+3,j)<(.21+.7*gap(x,z))*(1-.65*plantation(x,z))))continue;
 if(zone==='forest-sanctum'&&Math.hypot(x-sacredTree.tree.x,z-sacredTree.tree.z)<7.0)continue;
 const density=plantation(x,z),seed=rand(i+3,j),planted=zone==='forest-dungeon'&&density>.5&&rand(i+7,j+3)>.08,h=planted?(seed<.17?3.35+2.0*seed:seed>.82?7.05+3.4*(seed-.82):4.7+3.1*seed):3.2+3.4*seed,shape=rand(i,j+7),kind=planted?'cedar':shape<.33?'cedar':shape<.55?'pine':'maple';
 arr.push(F({x,z,y:ground(zone,x,z),kind,planted,sx:h*(planted?.41+.19*rand(i,j+22):.74+.19*rand(i,j+22)),sy:h,sz:h*(planted?.41+.19*rand(i+21,j):.70+.20*rand(i+21,j)),angle:rand(i,j+12)*6.28,r:planted?.12+.10*seed:.20+.07*seed,outer}));
 }
 if(zone==='forest-dungeon')for(let i=0;i<22;i++){
 const center=FOREST_LOCAL_POINTS.gap,a=i*2.39996,r=1.9+3.4*rand(i,12),x=center.x+Math.cos(a)*r,z=center.z+Math.sin(a)*r;
 if(outside(b,x,z,.2)||forestLocalRoad(zone,x,z)<1.6||forestLocalStream(x,z).d<1.4||props.some(p=>blockedProp(p,x,z,.25))||arr.some(t=>Math.hypot(x-t.x,z-t.z)<.65))continue;
 const h=.75+.75*rand(i,4);arr.push(F({x,z,y:ground(zone,x,z),kind:'cedar',sx:h*.75,sy:h,sz:h*.75,angle:a,r:.09,outer:false,young:true}));
 }
 return F(arr);
}
const trees=makeTrees('forest-dungeon'),sacredTrees=makeTrees('forest-sanctum');
export const FOREST_DUNGEON=F({id:'forest-dungeon',name:'雫森の奥',bounds,paths,stream,bridges,springRocks,boulders,trees,props,jizo:FOREST_JIZO});
export const FOREST_SANCTUM=F({id:'forest-sanctum',name:'御神木の神域',bounds:sacredBounds,paths:sacredPaths,tree:sacredTree.tree,shrine:sacredTree.shrine,sacred:sacredTree,boulders:sacredBoulders,trees:sacredTrees});
const layouts=new Map([[FOREST_DUNGEON.id,FOREST_DUNGEON],[FOREST_SANCTUM.id,FOREST_SANCTUM]]);
export const forestLocalZone=z=>layouts.has(z);
export function forestLocalTerrain(zone,x,z){
 const road=forestLocalRoad(zone,x,z),p={x,z},s=zone==='forest-dungeon'?forestLocalStream(x,z):null,b=s?forestLocalBridge(p):null;
 return {y:forestLocalHeight(zone,x,z),ground:ground(zone,x,z),road,bridge:!!b,water:!!s&&s.d<.85,waterLevel:s?streamLevel(s.p):null,plantation:zone==='forest-dungeon'?plantation(x,z):0,gap:zone==='forest-dungeon'?gap(x,z):0};
}
function sacredBlocked(x,z,r){const p=sacredTree.tree;if(Math.hypot(x-p.x,z-p.z)<sacredTree.trunkRadius+r)return true;if(Math.abs(x-sacredTree.shrine.x)<sacredTree.shrineWidth+r&&Math.abs(z-sacredTree.shrine.z)<sacredTree.shrineDepth+r)return true;
 if(Math.abs(x-(sacredTree.shrine.x+1.42))<.245+r&&Math.abs(z-(sacredTree.shrine.z+.69))<.235+r)return true;
 return sacredTree.roots.some(k=>closest(x,z,pt(p.x+Math.cos(k.angle)*1.9,p.z+Math.sin(k.angle)*1.9),pt(p.x+Math.cos(k.angle)*k.length,p.z+Math.sin(k.angle)*k.length)).d<k.width*.71+r);}
// Aquatic enemies do not obey foot-only water exclusion, but still respect
// solid stream rocks, bridge decks, bankside props and map bounds.
export function forestLocalWaterClear(x,z,r=.16){
 const L=FOREST_DUNGEON;
 return !outside(L.bounds,x,z,r)&&!rocksBlock(L.id,x,z,r)&&!forestLocalBridge({x,z},-r)&&!blocksSpring(x,z,r)
  &&!FOREST_CACHES.some(p=>blockedProp(p,x,z,r))&&!FOREST_JIZO.some(p=>blockedProp(p,x,z,r))
  &&!props.some(p=>blockedProp(p,x,z,r))&&!L.trees.some(p=>!p.outer&&Math.hypot(x-p.x,z-p.z)<p.r+r);
}
export function forestLocalWalkable(zone,x,z,r=.16){
 const L=layouts.get(zone);if(!Number.isFinite(x)||!Number.isFinite(z)||!L)return false;
 if(outside(L.bounds,x,z,r)&&!gateOpen(zone,x,z,r))return false;
 if(rocksBlock(zone,x,z,r))return false;
 if(zone==='forest-dungeon'){const s=forestLocalStream(x,z),b=forestLocalBridge({x,z},r+.065);
 if(!b&&s.d<.85+r)return false;
 // A bridge deck's visible rails are not traversable even outside the wet channel.
 const edge=forestLocalBridge({x,z},-r);if(edge&&!b)return false;
 if(blocksSpring(x,z,r)||FOREST_CACHES.some(p=>blockedProp(p,x,z,r))||FOREST_JIZO.some(p=>blockedProp(p,x,z,r))||props.some(p=>blockedProp(p,x,z,r)))return false;
 }else if(sacredBlocked(x,z,r))return false;
 const b=zone==='forest-dungeon'&&forestLocalBridge({x,z},r+.065);if(!b&&forestLocalRoad(zone,x,z)>1.25){const dx=(ground(zone,x+.20,z)-ground(zone,x-.20,z))/.40,dz=(ground(zone,x,z+.20)-ground(zone,x,z-.20))/.40;if(Math.hypot(dx,dz)>.94)return false;}
 return !L.trees.some(p=>!p.outer&&Math.abs(p.x-x)<p.r+r&&Math.abs(p.z-z)<p.r+r&&Math.hypot(p.x-x,p.z-z)<p.r+r);
}
export function walkForestLocal(zone,p,u,v,len,obstacles){
 const m=Math.hypot(u,v);if(!m||!Number.isFinite(len)||len<=0)return 0;
 const n=Math.max(1,Math.ceil(len/.095)),dx=u/m*len/n,dz=v/m*len/n;let total=0;
 const ok=(x,z)=>forestLocalWalkable(zone,x,z)&&!obstacles?.blocks(p.x,p.z,x,z,.16);
 for(let i=0;i<n;i++){let x=p.x+dx,z=p.z+dz;if(!ok(x,z)){if(dx&&ok(x,p.z))z=p.z;else if(dz&&ok(p.x,z))x=p.x;else break;}total+=Math.hypot(x-p.x,z-p.z);Object.assign(p,{x,z});}return total;
}
const world=p=>pt(p.x-WEST_REGION_OFFSET.x,p.z-WEST_REGION_OFFSET.z);
export function forestLocalRoutes(zone,{lakeCrossed=false,earthResolved=false,windStoryFlags=0,windFlags=0}={}){
 if(!lakeCrossed||!earthResolved||!((windStoryFlags||windFlags)&16))return [];
 if(zone==='world'||zone==='windfield')return gates.map(g=>({id:'forest-local-enter-'+g.id,at:zone==='world'?world(g.field):g.field,through:g.fieldThrough,halfWidth:g.halfWidth,map:g.zone,position:g.inside,forward:g.out.map(v=>-v),caption:layouts.get(g.zone).name,label:layouts.get(g.zone).name}));
 return gates.filter(g=>g.zone===zone).map(g=>({id:'forest-local-exit-'+g.id,at:g.exit,through:g.out,halfWidth:g.halfWidth,map:'world',position:world(g.fieldBack),forward:g.fieldThrough.map(v=>-v),caption:g.caption,label:g.caption}));
}
