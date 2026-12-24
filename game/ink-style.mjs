// A common screen-space stroke scale. No additional render target or samples.
export const INK_STYLE=Object.freeze({cssRadius:1,actorAlpha:.65,edgeStart:.001,edgeEnd:.0038,nearStart:.0036,nearEnd:.012,slopeStart:.002,slopeEnd:.005,opacity:.61,depthNear:.09,depthFar:160,color:Object.freeze([.056,.042,.024]),cpuColor:Object.freeze([67,58,43])});
export function renderPixelRatio(dpr=1,profile='standard'){
 return Math.min(Number.isFinite(dpr)&&dpr>0?dpr:1,profile==='balanced'?1.25:1.5);
}
export function inkSampling(cssW,cssH,bufferW,bufferH){
 const w=Math.max(1,cssW),h=Math.max(1,cssH),bw=Math.max(1,bufferW),bh=Math.max(1,bufferH);
 // Integer offsets prevent nearest-depth lookups from jumping between texels.
 // Recover the nominal scale despite floor rounding at odd CSS dimensions.
 const scale=Math.min((bw+.5)/w,(bh+.5)/h);
 const xTexels=Math.max(1,Math.round(INK_STYLE.cssRadius*scale)),yTexels=xTexels;
 const width=Math.max(xTexels*w/bw,yTexels*h/bh);
 return {xTexels,yTexels,xUV:xTexels/bw,yUV:yTexels/bh,strength:Math.min(1,INK_STYLE.cssRadius/width)};
}
const farInverse=1/INK_STYLE.depthFar,range=1/INK_STYLE.depthNear-farInverse;
export function inkDepth(inverseZ){return Math.max(0,(inverseZ-farInverse)/range);}
// Perspective depth is affine in inverse view-space Z. Convert it into the
// reference lens's scale rather than tying edge thresholds to camera clip planes.
export function inkDepthTransform(near,far){return [(1/near-1/far)/range,(1/far-farInverse)/range];}
export function inkEdgeWeight(num,l,r,u,d){
 const s=INK_STYLE,curvature=Math.max(Math.abs(l+r-2*num),Math.abs(u+d-2*num)),edge=Math.min(num-Math.min(l,r,u,d),curvature),gradient=Math.min(Math.abs(num-l),Math.abs(num-r),Math.abs(num-u),Math.abs(num-d));
 if(edge<=s.edgeStart||num<=s.nearStart||gradient>=s.slopeEnd)return 0;
 return smooth(s.edgeStart,s.edgeEnd,edge)*smooth(s.nearStart,s.nearEnd,num)*(1-smooth(s.slopeStart,s.slopeEnd,gradient));
}
function smooth(a,b,x){const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
