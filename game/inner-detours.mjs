// Small navigable strait destination, distinct from the later ocean unlock.
// It is below broad atlas illustration scale, not a new plot island.
export const INNER_ISLET=Object.freeze({
 id:'tide-knot-islet',name:'潮継ぎの小島',x:246.1,z:46.8,rx:3.5,rz:2.8,
 shrine:Object.freeze({x:246.25,z:46.2,r:.55}),
 shell:Object.freeze({x:244.55,z:47.9}),
 charm:Object.freeze({x:246.25,z:47.05})
});
// A secluded shore just north of the Wind Pass, separated by a real channel.
export const FUUJIN_ISLET=Object.freeze({id:'fuujin-hermit-islet',name:'仙人の庵',x:188,z:78,rx:4.0,rz:3.5,
 hut:Object.freeze({x:187.35,z:77.1,w:2.5,d:1.65,h:1.65}),
 hermit:Object.freeze({id:'fuujin-hermit',x:188.7,z:78.45,r:1.7,asset:'mill-keeper',geometryAsset:'fisher-indigo',yaw:.12}),
 approach:Object.freeze({x:188.7,z:79.55})
});
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
function isletTerrain(p,x,z){
 const dx=x-p.x,dz=z-p.z;
 if(Math.abs(dx)>p.rx+6||Math.abs(dz)>p.rz+6)return null;
 const theta=Math.atan2(dz/p.rz,dx/p.rx),r=Math.hypot(dx/p.rx,dz/p.rz);
 const shore=(1-r)*Math.min(p.rx,p.rz)+.14*Math.sin(theta*3)*smooth(r/.6)+.10*Math.cos(theta*5)*smooth(r/.6);
 const kind=shore>0?'land':'sea';
 const y=kind==='sea'?-0.30+Math.max(-4,shore*.61):-.30+.95*smooth(shore/2.5)+.25*smooth(shore/.8);
 return {x,z,region:'inner-islet',isletId:p.id,coastProfile:'gentle-sand',kind,y,shore,road:Infinity,forest:0,crack:0,ridge:0,ravine:0,bridge:false};
}
export function innerIsletTerrain(x,z){const a=isletTerrain(INNER_ISLET,x,z),b=isletTerrain(FUUJIN_ISLET,x,z);return !a?b:!b||a.shore>=b.shore?a:b;}
export function innerIsletWalkable(p,r=.16,terrain){
 if(Math.hypot(p.x-INNER_ISLET.shrine.x,p.z-INNER_ISLET.shrine.z)<INNER_ISLET.shrine.r+r||hermitIsletBlocks(p,r))return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{const t=terrain(p.x+dx,p.z+dz);return t?.region==='inner-islet'&&t.kind==='land'&&t.shore>.47&&t.y>-.20;});
}

// The southwestern beach already belongs to the approved forest coastline.
// Its optional treasure adds no artificial harbor or new terrain.
export const FOREST_TIDE_COVE=Object.freeze({id:'forest-tide-cove',shell:Object.freeze({x:251.5,z:62.9}),chest:Object.freeze({x:253.6,z:62.6})});
export function hermitIsletBlocks(p,r=0){const h=FUUJIN_ISLET.hut,n=FUUJIN_ISLET.hermit;return Math.abs(p.x-h.x)<h.w/2+r&&Math.abs(p.z-h.z)<h.d/2+r||Math.hypot(p.x-n.x,p.z-n.z)<.26+r;}
export function innerDetourBlocks(p,r=0){const c=FOREST_TIDE_COVE.chest;return hermitIsletBlocks(p,r)|| Math.abs(p.x-c.x)<.40+r&&Math.abs(p.z-c.z)<.27+r;}
