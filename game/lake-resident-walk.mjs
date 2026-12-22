// Distances are meters, along dry, unobstructed shoulders. Actors reverse
// at the ends instead of crossing the water or standing in a doorway.
export const LAKE_PATROL=Object.freeze(Object.fromEntries([
 ['hamlet',-1.88,-27.48,.61,.73,.85,3.6,2.35],
 ['tea-dyer',.23,-30.55,.55,.66,2.85,2.65,4.75],
 ['shore-boy',-8.56,-5.54,.73,.61,1.65,1.7,2.85],
 ['errand-girl',-6.53,-24.70,.67,.60,4.10,4.1,2.15]
].map(([id,x,z,speed,stride,wait,far,home])=>[id,Object.freeze({end:Object.freeze({x,z}),speed,stride,wait,rest:Object.freeze([far,home])})])));

export function startPatrol(actor){
 const {x,z,yaw,id}=actor,config=LAKE_PATROL[id];
 if(!config)return null;
 return {x,z,yaw,route:[{x,z},config.end],config,goal:1,phase:0,wait:config.wait,travel:0};
}
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
export function stepPatrol(state,seconds,hero,canStep,paused=false){
 const dt=limit(seconds,0,.085);
 state.travel=0;
 if(paused||dt<=0||hero&&Math.hypot(hero.x-state.x,hero.z-state.z)<.76)return state;
 if(state.wait>0){state.wait=Math.max(0,state.wait-dt);return state;}
 const goal=state.route[state.goal], dx=goal.x-state.x,dz=goal.z-state.z,d=Math.hypot(dx,dz);
 if(d<.015){state.goal=1-state.goal;state.wait=state.config.rest[state.goal];return state;}
 const wanted=Math.atan2(dx,dz), turn=Math.atan2(Math.sin(wanted-state.yaw),Math.cos(wanted-state.yaw));
 state.yaw+=limit(turn,-dt*7.5,dt*7.5);
 if(Math.abs(turn)>.46)return state;
 const travel=Math.min(d,state.config.speed*dt);
 const next={x:state.x+dx/d*travel,z:state.z+dz/d*travel};
 if((hero&&Math.hypot(hero.x-next.x,hero.z-next.z)<.72)||!canStep(state,next)){
  state.wait=.4+state.config.wait*.28;state.goal=1-state.goal;return state;
 }
 state.travel=travel;state.x=next.x;state.z=next.z;
 state.phase=(state.phase+travel/state.config.stride)%1;
 return state;
}

// A shared minimum gap applies only to new starts, not to people already
// walking. This also staggers starts when returning from a conversation.
export function createPatrolPacer(){
 let gap=0;
 return {
  tick(dt){gap=Math.max(0,gap-limit(dt,0,.085));},
  step(state,dt,hero,canStep,paused){
   const wasMoving=state.travel>0;
   stepPatrol(state,dt,hero,canStep,paused||(!wasMoving&&gap>0));
   if(!wasMoving&&state.travel>0)gap=.58;
  }
 };
}

function decodePoseOffsets(input,standing=false){
 const raw=input instanceof Uint8Array?input:new Uint8Array(input);
 if(raw.length<16)throw new Error('Missing village walk clip');
 const h=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);
 const vertices=h.getUint32(4,true),frames=h.getUint32(8,true),scale=h.getUint32(12,true),size=vertices*frames*3;
 if(h.getUint32(0)!==0x4c574b31||vertices<1||vertices>16000||(standing?frames!==1:frames<2||frames>24)||scale!==2048||raw.length!==16+size*2)
  throw new Error('Invalid village walk clip');
 const offsets=new Float32Array(size);
 for(let i=0;i<size;i++){
  const signed=(raw[16+i]|raw[16+size+i]<<8)<<16>>16;
  offsets[i]=signed/scale;
 }
 return {vertices,frames,offsets};
}

export const decodeResidentWalk=input=>decodePoseOffsets(input);
export const decodeResidentIdle=input=>decodePoseOffsets(input,true).offsets;

// A real neutral pose sampled from the same rig, rather than walk frame 1.
const idleClips=new Map();
export function loadResidentIdle(asset){
 if(!idleClips.has(asset))idleClips.set(asset,(async()=>{
  const request=await fetch(new URL('./assets/lake-'+asset+'-idle.bin.z?v=lakeIdle1',import.meta.url));
  if(!request.ok||!request.body)throw new Error('Village standing data missing for '+asset);
  const stream=request.body.pipeThrough(new DecompressionStream('deflate'));
  return decodeResidentIdle(await new Response(stream).arrayBuffer());
 })());
 return idleClips.get(asset);
}
export function applyResidentIdle(geometry,offsets){
 const position=geometry.getAttribute('position');
 if(position.array.length!==offsets.length)throw new Error('Standing must use its original UV vertex order');
 for(let i=0;i<offsets.length;i++)position.array[i]+=offsets[i];
 position.needsUpdate=true;
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return geometry;
}

const clips=new Map();
export function loadResidentWalk(asset){
 if(!clips.has(asset))clips.set(asset,(async()=>{
  const request=await fetch(new URL('./assets/lake-'+asset+'-walk.bin.z?v=lakeWalk1',import.meta.url));
  if(!request.ok||!request.body)throw new Error('Village walk data missing for '+asset);
  const stream=request.body.pipeThrough(new DecompressionStream('deflate'));
  return decodeResidentWalk(await new Response(stream).arrayBuffer());
 })());
 return clips.get(asset);
}

export function walkDeformer(geometry,clip,idleOffsets){
 const position=geometry.getAttribute('position'),rest=position.array.slice(),n=position.count;
 if(n!==clip.vertices||idleOffsets&&idleOffsets.length!==rest.length)throw new Error('Walk must use its original UV vertex order');
 const keys=new Map(),group=new Uint16Array(n);
 for(let i=0;i<n;i++){
  const key=[rest[3*i],rest[3*i+1],rest[3*i+2]].join('/');
  if(!keys.has(key))keys.set(key,keys.size);
  group[i]=keys.get(key);
 }
 const sum=new Float32Array(keys.size*3);
 if(geometry.boundingSphere)geometry.boundingSphere.radius+=.19;
 const out=position.array,width=rest.length;
 return (phase,blend)=>{
  const fraction=phase*clip.frames,a=Math.floor(fraction)%clip.frames,b=(a+1)%clip.frames,m=fraction-Math.floor(fraction);
  const from=a*width,to=b*width, offsets=clip.offsets;
  for(let i=0;i<width;i++)out[i]=rest[i]+blend*(offsets[from+i]+m*(offsets[to+i]-offsets[from+i])-(idleOffsets?.[i]??0));
  position.needsUpdate=true;
  geometry.computeVertexNormals();sum.fill(0);
  const normal=geometry.getAttribute('normal').array;
  for(let i=0;i<n;i++){
   const j=group[i]*3,k=i*3;sum[j]+=normal[k];sum[j+1]+=normal[k+1];sum[j+2]+=normal[k+2];
  }
  for(let j=0;j<sum.length;j+=3){
   const m=Math.hypot(sum[j],sum[j+1],sum[j+2])||1;sum[j]/=m;sum[j+1]/=m;sum[j+2]/=m;
  }
  for(let i=0;i<n;i++){const j=group[i]*3,k=i*3;normal[k]=sum[j];normal[k+1]=sum[j+1];normal[k+2]=sum[j+2];}
  geometry.getAttribute('normal').needsUpdate=true;
 };
}
