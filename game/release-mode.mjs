// Release mode is selected by the built document, never by a URL parameter.
// Untagged source/CI documents keep the existing comprehensive QA workflow.
export function launchMode(search,mode='development'){
 const params=new URLSearchParams(search);
 if(mode==='production'){
  const supported=new URLSearchParams();
  for(const key of ['graphics','v'])if(params.has(key))supported.set(key,params.get(key));
  // Explicit, read-only visual/performance comparisons on the real game.
  // These flags do not enable debug encounters, bypass progression or alter saves.
  for(const key of ['perf','actorShadow'])if(params.get(key)==='1')supported.set(key,'1');
  return {params:supported,qaEntry:false};
 }
 return {params,qaEntry:mode==='qa'};
}
