// Fixed experiment: known dry footing in the bamboo grove; no random spawning.
export const CLEARING=Object.freeze([103.33,44.92]);
export const FOE=Object.freeze([105.50,45.06]);
export const encounterNear=p=>Math.hypot(p.x-CLEARING[0],p.z-CLEARING[1])<.065;
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const mix=(a,b,t)=>a+(b-a)*t;
const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

export function bambooBattle(start){
 let hit=null,exit=null;
 return {
  act(t){if(hit!==null||exit!==null||t<start+900)return false;hit=t;return true;},
  leave(t){if(exit!==null||t<start+900)return false;exit=t;return true;},
  frame(t,reduced=false){
   const s=t-start,h=hit===null?-1:t-hit,r=exit===null?-1:t-exit;
   const reveal=ease((s-320)/450),fade=h<0?1:1-ease((h-240)/450),out=r<0?1:1-ease(r/670);
   return {zoom:(reduced?1:ease(s/790))*(reduced&&r>=0?0:out),
    foe:reveal*fade*(reduced&&r>=0?0:out),done:r>=670||reduced&&r>=0,
    flash:reduced||h<90||h>380?0:1-ease((h-90)/290),
    phase:r>=0?'return':s<900?'reveal':h>=690?'win':h>=0?'strike':'ready'};
  },
 };
}
export function bambooView(follow,hero,foe,t){
 if(t<=0)return follow;
 const [x,,z]=unit([foe.x-hero.x,0,foe.z-hero.z]);
 const d=[x,0,z],side=[-z,0,x];
 const shoulder=[hero.x-x*.172-side[0]*.225,hero.foot+.266,hero.z-z*.172-side[2]*.225];
 const focus=[hero.x+d[0]*.48+-side[0]*.105,hero.foot+.174,hero.z+d[2]*.48+-side[2]*.105];
 const eye=follow.eye.map((v,i)=>mix(v,shoulder[i],t)),target=follow.target.map((v,i)=>mix(v,focus[i],t));
 const depth=unit(eye.map((v,i)=>v-target[i])),right=unit([depth[2],0,-depth[0]]);
 return {...follow,eye,target,right,up:cross(depth,right),depth,focal:mix(follow.focal,204,t),curveAmount:1-t,scenic:t};
}

export async function loadSusuki(){
 const pic=new Image();
 pic.src=new URL('../../../combat-lab/dist/review/grassland-enemy/susuki-kaburi.webp',import.meta.url);
 await pic.decode();
 const c=Object.assign(document.createElement('canvas'),{width:pic.naturalWidth,height:pic.naturalHeight});
 const ctx=c.getContext('2d');ctx.drawImage(pic,0,0);
 const {data}=ctx.getImageData(0,0,c.width,c.height);
 let minX=c.width,maxX=0,minY=c.height,maxY=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>160){
  minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
 }
 if(maxY<=minY)throw Error('Missing enemy silhouette');
 return {pixels:data,width:c.width,x:0,y:0,w:c.width,h:c.height,ax:(minX+maxX)/2,ay:maxY+.5,scale:.294/(maxY-minY)};
}

// Field atlases have independently drawn directions. Select the rear
// quarter relative to this shot, not the old fixed-camera world row.
export function bambooFacing(view,hero,foe){
 const [x,,z]=unit([foe.x-hero.x,0,foe.z-hero.z]);
 const side=view.right[0]*x+view.right[2]*z;
 const away=Math.max(.2,-(view.depth[0]*x+view.depth[2]*z));
 return (Math.round(Math.atan2(side,-away)/(Math.PI/4))+8)%8;
}
