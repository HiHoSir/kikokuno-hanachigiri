export const INTERIOR_OCCLUSION_HEIGHTS=Object.freeze([.16,.42,.70,.98,1.25,1.49,1.65]);
// The inn study's actual full-height structure is 122 plan units,
// sliding doors 102. Convert to world dimensions, not visual cutaway sizes.
// Cut away the nearest exterior wall for the shared fixed-angle room view.
 // Railings and inner partitions keep their authored geometry; collision is
 // exclusively owned by the original plan, not by the visual cut.
export function isInteriorFrontCutaway(plan,[x,z,X,Z,kind]){
 if(z!==Z||kind==='rail')return false;
 const front=Math.max(...plan.walls.filter(w=>w[1]===w[3]&&w[4]!=='rail').map(w=>w[1]));
 return z===front;
}
export function interiorWallMetrics(plan,kind){
 if(plan.id==='sawane-home'){const tall=kind==='fusuma'||kind==='sawane-shoji';return {height:tall?1.83:2.55,base:tall?.35:.02,openBoundary:false,foreground:true};}
 const courtyard=plan.id==='inn'&&['rail','low','cutside'].includes(kind);
 const openBoundary=kind==='rail'||courtyard;
 const height=openBoundary?(kind==='rail'?.78:.68):kind==='fusuma'?(plan.id==='inn'?102*plan.scale:1.82):plan.id==='inn'?122*plan.scale:2.14;
 const base=plan.id==='inn'&&!courtyard?.21:.02;
 return {height,base,openBoundary,foreground:!['window-wall','shoji','plaster'].includes(kind)};
}
// Structural columns must land in opaque piers, outside the window and trim.
// Keep corner posts, and relocate only the intermediate originally intended
// posts when their width/trim clearance would obstruct the actual opening.
export function interiorWindowPosts(plan,[left,,right]){
 const gap=.22/plan.scale,range=right-left;
 let piers=[[left,right]];
 for(const win of plan.windows??[]){
  const L=win.x-gap,R=win.x+win.w+gap;
  piers=piers.flatMap(([a,b])=>R<=a||L>=b?[[a,b]]:[...(L>a?[[a,L]]:[]),...(R<b?[[R,b]]:[])]);
 }
 const result=[0,1];
 for(const fraction of [.36,.7]){
  const x=left+range*fraction;
  let best=null,dist=Infinity;
  for(const [a,b] of piers){
   const l=Math.max(a,left+.34/plan.scale),r=Math.min(b,right-.34/plan.scale);if(l>r)continue;
   const pos=Math.min(r,Math.max(l,x)),delta=Math.abs(pos-x);
   if(delta<dist&&result.every(t=>Math.abs(left+t*range-pos)>.34/plan.scale)){best=pos;dist=delta;}
  }
  if(best!==null&&dist<1.15/plan.scale)result.push((best-left)/range);
 }
 return result.sort((a,b)=>a-b);
}
