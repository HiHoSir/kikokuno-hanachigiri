// Small navigable strait destination, distinct from the later ocean unlock.
// It is below broad atlas illustration scale, not a new plot island.
export const INNER_ISLET=Object.freeze({
 id:'tide-knot-islet',name:'潮継ぎの小島',x:246.1,z:46.8,rx:3.5,rz:2.8,
 shrine:Object.freeze({x:246.25,z:46.2,r:.55}),
 shell:Object.freeze({x:244.55,z:47.9}),
 charm:Object.freeze({x:246.25,z:47.05})
});
// Existing western headland, identified from the player's actual screenshot:
// the marked slope lies across the narrow northwest inlet, not on an islet.
// All coordinates use atlas metres. The entrance is the real front of the
// common fisher carpentry (x = centre + width * .20).
export const FUUJIN_HERMITAGE=Object.freeze({id:'fuujin-hermit',name:'仙人の庵',regionName:'風鳴き峠・北の浜',
 // Map caption extent only: follows the north headland before the rocky shoulder.
 regionBounds:Object.freeze({x0:146,x1:167,z0:124,z1:147}),
 hut:Object.freeze({x:157.7,z:139.6,w:2.9,d:2.0,h:1.75}),
 door:Object.freeze({x:158.28,z:141.185,front:140.60}),
 approach:Object.freeze({x:158.28,z:141.26}),
 shell:Object.freeze({x:162.30,z:131.60})
});
// The headland already lies behind the scarp visible at the player's feet.
// Finish that rocky shoulder as an actual continuous raised bank, tied to
// the western mountain and the inlet (not a hidden collision wall).
const HERMIT_BANK=[[149.4,148.8],[155.0,147.0],[161.5,144.6],[165.8,139.1],[167.0,136.9]];
function bankDistance(x,z){if(x<147||x>170||z<134||z>152)return Infinity;let best=Infinity;for(let i=1;i<HERMIT_BANK.length;i++){
 const [ax,az]=HERMIT_BANK[i-1],[bx,bz]=HERMIT_BANK[i],u=bx-ax,v=bz-az;
 const f=Math.max(0,Math.min(1,((x-ax)*u+(z-az)*v)/(u*u+v*v)));
 best=Math.min(best,Math.hypot(x-ax-f*u,z-az-f*v));
}return best;}
export const hermitBankDistance=bankDistance;
export function hermitBankHeight(x,z,shore){
 if(x<=150||x>167||z<134||z>151||shore<=0)return 0;
 const d=bankDistance(x,z),w=1-smooth((d-.28)/1.7);
 return 4.0*w*smooth((x-150)/1.5)*smooth((shore-.05)/.55)*smooth((167-x)/.65);
}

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
export function innerIsletTerrain(x,z){return isletTerrain(INNER_ISLET,x,z);}
export function innerIsletWalkable(p,r=.16,terrain){
 if(Math.hypot(p.x-INNER_ISLET.shrine.x,p.z-INNER_ISLET.shrine.z)<INNER_ISLET.shrine.r+r)return false;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>{const t=terrain(p.x+dx,p.z+dz);return t?.region==='inner-islet'&&t.kind==='land'&&t.shore>.47&&t.y>-.20;});
}

// The southwestern beach already belongs to the approved forest coastline.
// Its optional treasure adds no artificial harbor or new terrain.
export const FOREST_TIDE_COVE=Object.freeze({id:'forest-tide-cove',shell:Object.freeze({x:251.5,z:62.9}),chest:Object.freeze({x:253.6,z:62.6})});
export function hermitHutBlocks(p,r=0){const h=FUUJIN_HERMITAGE.hut;return Math.abs(p.x-h.x)<h.w/2+r&&Math.abs(p.z-h.z)<h.d/2+r;}
export function innerDetourBlocks(p,r=0){const c=FOREST_TIDE_COVE.chest;return hermitHutBlocks(p,r)|| Math.abs(p.x-c.x)<.40+r&&Math.abs(p.z-c.z)<.27+r;}
