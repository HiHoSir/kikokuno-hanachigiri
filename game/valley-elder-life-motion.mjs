// Optional, small motion layer for the two *adopted* ASTRA meshes. The .blend
// sources are static, segmented meshes; don't retarget hero clips to them.
// Coordinates and ranges come from the original Blender part boundaries and
// were checked vertex-for-vertex against the shipped ELD1 position tables.
// No assets or scene state are changed by this module.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const mix=(a,b,x)=>a+(b-a)*x;
const TAU=Math.PI*2;
const PLANTED=Object.freeze({y:0,z:0,planted:true});
const BOTH=Object.freeze([PLANTED,PLANTED]);
const rest=Object.freeze({mode:'hold',lean:0,dip:0,arm:0,flex:0,feet:BOTH,contact:false});
const roles={
 farmer:{n:14303,fingerprint:2397788048,head:9450,neckEnd:9530,shoulder:1.093,elbow:.797,ankle:.074,
  hip:[.559,-.045],knee:[.316,.011],ranges:[
   [10564,10744,1,-1],[10744,11114,2,-1],[11114,11294,1,1],[11294,11664,2,1],
   [11859,12160,3,-1],[12538,12839,3,1],[13380,13459,2,-1],
   [13643,13973,4,-1],[13973,14303,4,1]]},
 host:{n:13797,fingerprint:822058707,head:9036,neckEnd:9116,shoulder:1.04,elbow:.748,ankle:.071,
  hip:[.535,-.045],knee:[.301,.011],ranges:[
   [10150,10330,1,-1],[10330,10640,2,-1],[10640,10820,1,1],[10820,11130,2,1],
   [11130,11482,5,0],[11482,11538,3,-1],[11592,11648,3,1],[11702,13137,5,0],
   [13137,13467,4,-1],[13467,13797,4,1]]}
};

// Scheduled in distance instead of elapsed time. For every interval in which
// a sole supports weight, rootDistance + foot.z is exactly constant.
// Use only straight, collision-checked stretches. Stop/settle before turning.
export function planElderWalk(distance,role='farmer'){
 if(!Object.hasOwn(roles,role)||!Number.isFinite(distance)||distance<.20||distance>8)return null;
 const count=Math.max(3,Math.ceil(distance/(role==='farmer'?.152:.126)));
 return {role,count,distance,step:distance/count,speed:role==='farmer'?.31:.25};
}
export function sampleElderWalk(plan,distance){
 if(!plan||!Number.isFinite(distance)||distance<=0||distance>=plan.distance)return rest;
 const index=Math.min(plan.count-1,Math.floor(distance/plan.step));
 const f=clamp(distance/plan.step-index),u=ease((f-.08)/.86);
 const next=j=>j<0?0:j>=plan.count-2?plan.distance:(j+1.5)*plan.step;
 const foot=[0,1].map(k=>{
  const active=k===index%2;
  if(!active)return {y:0,z:next(index-1)-distance,planted:true};
  return {y:(plan.role==='farmer'?.052:.043)*Math.sin(Math.PI*u)**2,
   z:mix(next(index-2),next(index),u)-distance,planted:u===0||u===1};
 });
 const start=ease(distance/(plan.step*.64)),end=ease((plan.distance-distance)/(plan.step*.64));
 const envelope=start*end,energy=Math.cos(TAU*f);
 const arm=Math.sin(Math.PI*(index+f-.1))*.16*envelope;
 return {mode:'walk',feet:foot,lean:.060*envelope,dip:(-.012+energy*.007)*envelope,arm,flex:.04*envelope,contact:false};
}

// One-shot leaf inspection. The contact window is not an item-acquisition
// event: bind any clipping/harvest change only to a real plant placed at the
// returned hand anchor. Feet stay planted throughout the inspect cycle.
export function sampleElderInspect(time,role='farmer'){
 if(!Object.hasOwn(roles,role)||!Number.isFinite(time)||time<=0||time>=4.35)return rest;
 const male=role==='farmer', reach=ease((time-.25)/1.1)*(1-ease((time-2.42)/1.4));
 const check=ease(time/.66)*(1-ease((time-2.68)/1.65));
 return {mode:'inspect',feet:BOTH,lean:(male?.205:.173)*check,dip:-.012*check,
  arm:(male?-.55:-.5)*reach,flex:(male?.31:.35)*reach,contact:time>=1.49&&time<2.37};
}
function identifier(a){
 // FNV-1a over exact float position bytes (signed zero included). Refuse to
 // interpret the ranges over a changed asset or older comparison model.
 let h=2166136261;
 const bytes=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
 for(let i=0;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619);
 return h>>>0;
}
function solveKnee(spec,foot,dip,active){
 const [hy,hz]=spec.hip,[ky,kz]=spec.knee,ay=spec.ankle;
 const L=Math.hypot(ky-hy,kz-hz),S=Math.hypot(ay-ky,kz);
 if(!active)return {hipY:hy,kneeY:ky,kneeZ:kz,flexion:.55,delta:0,a:0,b:0};
 const z=foot.z-hz, ny=ay+foot.y;
 // Drop the pelvis as needed to preserve a forward (never hyperextended)
 // knee even at the longest stance reach. This is a short-step gait.
 const length=L+S-.006;
 const reachY=ny+Math.sqrt(Math.max(.0001,length**2-z**2));
 const hipY=Math.min(hy+dip,reachY),vy=ny-hipY,d=Math.hypot(vy,z);
 const dr=clamp(d,Math.abs(L-S)+.0001,L+S-.0001);
 const q=(L*L-S*S+dr*dr)/(2*dr),bump=Math.sqrt(Math.max(0,L*L-q*q));
 const kneeY=hipY+(vy*q+z*bump)/d,kneeZ=hz+(z*q-vy*bump)/d;
 const a=Math.atan2(-(kneeZ-hz),hipY-kneeY)-Math.atan2(-(kz-hz),hy-ky);
 const b=Math.atan2(-(foot.z-kneeZ),kneeY-ny)-Math.atan2(kz,ky-ay);
 return {hipY,kneeY,kneeZ,delta:hipY-hy,a,b,flexion:Math.acos(clamp((dr*dr-L*L-S*S)/(2*L*S),-1,1))};
}
function affine(y0,z0,y,z,theta){
 const c=Math.cos(theta),s=Math.sin(theta);
 return {c,s,dy:y-y0*c+z0*s,dz:z-y0*s-z0*c};
}

export function createElderLifeMotion(source,role){
 const r=roles[role];
 const p=source?.attributes?.position,n=source?.attributes?.normal;
 if(!r||!p||!n||p.count!==r.n||p.itemSize!==3||n.count!==r.n||
    !(p.array instanceof Float32Array)||identifier(p.array)!==r.fingerprint)return null;
 const geometry=source.clone(),pos=geometry.attributes.position;
 const normals=new Float32Array(r.n*3);
 for(let i=0;i<r.n;i++){
  normals[i*3]=n.getX(i);normals[i*3+1]=n.getY(i);normals[i*3+2]=n.getZ(i);
 }
 const normal=new n.constructor(normals.slice(),3);
 geometry.setAttribute('normal',normal);
 // Non-default poses can exceed the static bound; culling needs room for arms.
 if(!geometry.boundingSphere)geometry.computeBoundingSphere();
 geometry.boundingSphere.radius+=.27;
 const types=new Int8Array(r.n),sides=new Int8Array(r.n);
 for(const [start,end,type,side] of r.ranges){types.fill(type,start,end);sides.fill(side,start,end);}
 let lastPose=null,lastResult=null;
 function update(pose=rest){
  if(pose===lastPose)return lastResult;
  const walking=pose.mode==='walk',inspection=pose.mode==='inspect';
  const legMotion=walking||Boolean(pose.ground);
  const active=legMotion||inspection;
  const foot=pose.ground?pose.feet.map((f,k)=>({...f,y:f.y+pose.ground[k]})):pose.feet;
  const look=pose.look??0;
  let knees=foot.map(f=>solveKnee(r,f,pose.dip,legMotion));
  const dip=legMotion?Math.min(...knees.map(k=>k.delta)):pose.dip;
  if(legMotion)knees=foot.map(f=>solveKnee(r,f,dip,true));
  const leg=knees.map((k,i)=>[
   affine(...r.hip,k.hipY,r.hip[1],k.a),
   affine(...r.knee,k.kneeY,k.kneeZ,k.b),
   affine(r.ankle,0,r.ankle+foot[i].y,foot[i].z,0)]);
  const angles=[-1,1].map(s=>walking?pose.arm*s:inspection?(s===(role==='farmer'?-1:1)?pose.arm:pose.arm*.07):0);
  const elbow=[-1,1].map((s,i)=>inspection?(s===(role==='farmer'?-1:1)?pose.flex:0):pose.flex);
  const chest=affine(.774,0,.774+dip,0,pose.lean);
  const arms=angles.map((angle,i)=>{
   const u=affine(r.shoulder,0,r.shoulder,0,angle);
   const ey=r.elbow*u.c-.015*u.s+u.dy,ez=r.elbow*u.s+.015*u.c+u.dz;
   return [u,affine(r.elbow,.015,ey,ez,angle-elbow[i])];
  });
  const xy=p.array, out=pos.array,N=normal.array;
  if(active){
   for(let i=0,j=0;i<r.n;i++,j+=3){
    const x=xy[j],y=xy[j+1],z=xy[j+2],nx=normals[j],ny=normals[j+1],nz=normals[j+2];
    const k=sides[i]>0?1:0,type=types[i];
    let X=x,Y=y,Z=z,NX=nx,NY=ny,NZ=nz;
    if(type===4){Y+=foot[k].y;Z+=foot[k].z;}
    else if(type===3&&legMotion) {
     // Ankle binds to the rigid sandal; the trouser / leg wrap spans the
     // same two transforms on either side of the knee, so no partition gap.
     const blend=ease((y-(r.knee[0]-.085))/.17),a=leg[k][0],b=leg[k][1],at=ease((y-r.ankle)/.060);
     const yl=mix(y+foot[k].y,b.c*y-b.s*z+b.dy,at),zl=mix(z+foot[k].z,b.s*y+b.c*z+b.dz,at);
     Y=mix(yl,a.c*y-a.s*z+a.dy,blend); Z=mix(zl,a.s*y+a.c*z+a.dz,blend);
     NY=mix(mix(ny,b.c*ny-b.s*nz,at),a.c*ny-a.s*nz,blend);
     NZ=mix(mix(nz,b.s*ny+b.c*nz,at),a.s*ny+a.c*nz,blend);
    }
    else {
     if(type===1||type===2){
      const [a,b]=arms[k], cuff=1-ease((y-(r.elbow-.062))/.142);
      const influence=type===1?ease((r.shoulder+.045-y)/.215):1;
      let ay=a.c*y-a.s*z+a.dy,az=a.s*y+a.c*z+a.dz;
      ay=mix(ay,b.c*y-b.s*z+b.dy,cuff);az=mix(az,b.s*y+b.c*z+b.dz,cuff);
      Y=mix(y,ay,influence); Z=mix(z,az,influence);
      NY=mix(ny,mix(a.c*ny-a.s*nz,b.c*ny-b.s*nz,cuff),influence);
      NZ=mix(nz,mix(a.s*ny+a.c*nz,b.s*ny+b.c*nz,cuff),influence);
      X+=(k===0?-1:1)*.024*influence*ease((r.elbow-y)/.21)*ease(Math.abs(angles[k])/.49);
     }
     if(type===5&&legMotion){
      // Only the two cloth layers and the apron follow the shins at the hem;
      // tie & hair remain attached. Small stride protects the closed skirt.
      const sided=ease((x+.11)/.22),drag=1-ease((y-.14)/.59);
      if(pose.ground){
       // A raised bank moves the ankle above the flat-ground hem. Follow
       // the solved shin centre, not merely the ankle's fore/aft offset.
       const along=clamp((y-r.ankle)/(r.knee[0]-r.ankle));
       const shin=k=>mix(foot[k].z,knees[k].kneeZ-r.knee[1],along);
       Z+=drag*.95*mix(shin(0),shin(1),sided);
       Y+=drag*mix(foot[0].y,foot[1].y,sided)*.76;
      }else{
       Z+=drag*mix(foot[0].z,foot[1].z,sided)*.55;
       Y+=drag*mix(foot[0].y,foot[1].y,sided)*.30;
      }
     }
     let w=i<r.head?1:ease((y-.54)/.40);
     // Upper arm pose is computed in the chest frame like the neck and
     // hands. Otherwise lowering the world Y of a hand could detach it.
     if(type===1||type===2)w=1;
     const dw=ease((y-.31)/.39);
     const fy=mix(Y,chest.c*Y-chest.s*Z+chest.dy-dip,w)+dip*dw;
     Z=mix(Z,chest.s*Y+chest.c*Z+chest.dz,w);Y=fy;
     const fny=mix(NY,chest.c*NY-chest.s*NZ,w);NZ=mix(NZ,chest.s*NY+chest.c*NZ,w);NY=fny;
    }
    // Upper-body twist only after the gait settles. The complete head
    // (hair, eyebrows, face, eyes, beard) is a single rigid transform.
    // Neck blends into the head; shoulder rotation is intentionally smaller
    // and vanishes well above the sash. Knees, hips, skirt and both soles
    // keep their already-solved contact pose.
    if(look&&type!==3&&type!==4&&type!==5){
     const shoulder=inspection?0:.23; // Never move an engaged harvest hand.
     const sh=shoulder*ease((y-(r.shoulder-.175))/.155);
     const w=i<r.head?1:i<r.neckEnd?mix(shoulder,1,ease((y-(r.shoulder+.024))/.12)):(type===1||type===2)?shoulder:sh;
     if(w>0){
      const c=Math.cos(look*w),s=Math.sin(look*w),u=Z-.047;
      const xx=X*c+u*s;
      Z=u*c-X*s+.047;X=xx;
      const nnx=NX*c+NZ*s;NZ=NZ*c-NX*s;NX=nnx;
     }
    }
    const scale=1/(Math.hypot(NX,NY,NZ)||1);
    out[j]=X;out[j+1]=Y;out[j+2]=Z;N[j]=NX*scale;N[j+1]=NY*scale;N[j+2]=NZ*scale;
   }
  }else{out.set(xy);N.set(normals);}
  pos.needsUpdate=true;normal.needsUpdate=true;
  const handI=(role==='farmer'?10909:10925)*3;
  // World translation and yaw are chosen by the integration. Grip/contact
  // anchor tracks the imported hand exactly, including the wrist bend.
  const hand=[out[handI],out[handI+1],out[handI+2]];
  lastPose=pose;lastResult={contact:pose.contact,hand,knees,elbows:elbow.map(a=>({flexion:.20+a}))};
  return lastResult;
 }
 update(rest);
 return {geometry,update,reset:()=>update(rest)};
}

// Emergency stop at fixed root position and yaw. Lock both soles in XZ; only
// the swinging foot drops, then weight settles. Reuse the original walking
// sample (never repeatedly feed the settled output back to this function).
export const ELDER_SETTLE_SECONDS=.26;
export function sampleElderSettle(walk,elapsed){
 if(walk?.mode!=='walk')return rest;
 if(!Number.isFinite(elapsed)||elapsed<=0)return walk;
 const w=ease(elapsed/ELDER_SETTLE_SECONDS),a=1-w;
 return {...walk,arm:walk.arm*a,flex:walk.flex*a,lean:walk.lean*a,dip:walk.dip*a,
  feet:walk.feet.map(f=>({y:f.y*a,z:f.z,planted:f.planted||w===1})),contact:false};
}

// A stopped walker may acknowledge a person without rotating the root or
// dragging the feet. Pass the signed angular difference from the frozen walk
// heading (positive means +X). Caller eases it to zero before resuming travel.
export function sampleElderLook(pose,yawDelta){
 if(!['walk','inspect'].includes(pose?.mode)||!pose.feet.every(f=>f.planted&&f.y===0))return pose;
 const look=Number.isFinite(yawDelta)?clamp(yawDelta,-55*Math.PI/180,55*Math.PI/180):0;
 return {...pose,look};
}
// The adopted sole centres are the mean X/Z of the outer sole mesh, in
// metres. localHeightFn(x,z) returns the ground's elevation in root-local Y
// at the horizontal coordinates of that foot, not the absolute world Y.
// Only adjust ground clearance; the gait's horizontal phase is untouched.
export function sampleElderGround(pose,role,localHeightFn){
 if(!pose||!Object.hasOwn(roles,role)||typeof localHeightFn!=='function')return pose;
 const x=role==='farmer'?.1058:.0849,foot=pose.feet;
 const ground=foot.map((f,k)=>{
  const y=localHeightFn(k===0?-x:x,.0347+f.z);
  return Number.isFinite(y)?clamp(y,-.10,.10):0;
 });
 return {...pose,ground};
}
