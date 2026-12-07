// Local play (villages, interiors, shrines) shares a screen-space read size.
// The field map is deliberately not a consumer. World proportions, movements
// and sprite frames are unchanged by the player's device or room size.
export const C2_BODY_PX=112;
export function localHeroHeightForViewport(w,h){
 return Math.max(34,Math.min(72,w*.101,h*.112));
}
export function localHeroHeight(view=globalThis.window){
 let top=view;
 try{if(view.top?.innerWidth>0&&view.top?.innerHeight>0)top=view.top;}catch{/* cross-origin frame */}
 return localHeroHeightForViewport(top?.innerWidth||393,top?.innerHeight||852);
}
export function localStageZoom(view,cssWidth,nativeWidth,nativeHeroHeight){
 if(!(cssWidth>0&&nativeWidth>0&&nativeHeroHeight>0))return 1;
 return Math.max(1,localHeroHeight(view)*nativeWidth/(nativeHeroHeight*cssWidth));
}
export function localViewOrigin(x,y,w,h,zoom,anchorX=.52,anchorY=.58){
 const bound=(a,b)=>Math.max(0,Math.min(b,a));
 return [bound(x-w/zoom*anchorX,w-w/zoom),bound(y-h/zoom*anchorY,h-h/zoom)];
}
