import * as T from './assets/three.mjs';
import {celActor} from './character-cel.mjs';
import {archiveBase,archiveTiming,fieldBattleClips,decodeCombatClip,sampleCombatClip,motionForBattle,composeGuardedStep} from './field-combat-plan.mjs?v=guardstep1';

const fetchAsset=async name=>{
 const r=await fetch(new URL(archiveBase+'combat/'+name,import.meta.url));
 if(!r.ok)throw new Error('Missing 3D motion: '+name);
 return r;
};
const json=async name=>(await fetchAsset(name)).json();
let bundle;
export function loadFieldCombat(waist){
 return bundle??=Promise.all([json('clips.json'),json('weapons.json'),json('katana-scabbard.json')]).then(async ([index,weapons,scabbard])=>{
  const entries=await Promise.all(fieldBattleClips.map(async name=>{
   const clip=index.clips[name];
   const [bytes,track]=await Promise.all([fetchAsset(clip.poseBank).then(r=>r.arrayBuffer()),json(clip.track)]);
   const bank=decodeCombatClip(bytes,index.vertexCount);
   if(track.length!==bank.count||clip.count!==bank.count)throw Error('Motion tracks not paired: '+name);
   waist?.applyFrames(bank.data,bank.width,bank.scale);
   return [name,{clip,bank,track}];
  }));
  return {clips:Object.fromEntries(entries),weapons,scabbard};
 }).catch(e=>{bundle=null;throw e;});
}

function visual(parts,software){
 const g=new T.BufferGeometry(),pos=[],indices=[],colors=[];
 for(const {p,i,c} of parts){
  const base=pos.length/3;
  for(let k=0;k<p.length;k++){pos.push(...p[k]);colors.push(...(Array.isArray(c[0])?c[k]:c));}
  for(const tri of i)indices.push(...tri.map(j=>base+j));
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();
 const root=celActor(g,2,software);
 root.visible=false;return root;
}

export function mountFieldCombat(root,positions,refresh,software,data){
 const sword=visual(data.weapons.Katana_V35_HandAttachment,software),saya=visual([data.scabbard],software);
 const v=new T.Vector3(),q=new T.Quaternion();
 const from=new Float32Array(positions.length),to=new Float32Array(positions.length);
 const ready=data.clips.ready,attack=data.clips.katana;
 let propFrom,propTo,last='',transitionAt=0,lastAbsolute=-Infinity;
 root.add(sword,saya);
 function endpoint(source,t,dst){
  const f=sampleCombatClip(source.bank,source.clip,t,dst);
  return source.track[f.previous];
 }
 function prop(target,a,b,blend,p,r){
  target.visible=!!(a[p]&&a[r]);
  if(!target.visible)return;
  target.position.fromArray(a[p]).lerp(v.fromArray(b[p]??a[p]),blend);
  target.quaternion.fromArray(a[r]).slerp(q.fromArray(b[r]??a[r]),blend);
 }
 return {step(kind,progress,walk,mean,now){
  if(kind!==last){
   if(kind==='advance'){
    from.set(positions);
    propFrom={pos:sword.position.toArray(),rot:sword.quaternion.toArray()};
    propTo=endpoint(attack,0,to);
   }else{
    propFrom=endpoint(attack,attack.clip.seconds,from);
    propTo=endpoint(ready,0,to);
   }
   last=kind;
  }else if(now-lastAbsolute<(software?40:26))return kind;
  lastAbsolute=now;
  const unit=x=>Math.min(1,Math.max(0,x));
  const pose=unit(kind==='advance'?(progress-.36)/.64:progress/.84);
  const stride=.82*unit(progress/.20)*unit((1-progress)/.20);
  composeGuardedStep(positions,from,to,walk,mean,pose,stride);
  prop(sword,propFrom,propTo,pose*pose*(3-2*pose),'pos','rot');
  saya.visible=false;
  refresh();
  return kind;
 },sample(mode,elapsed,acted,now,reduced){
 const current=motionForBattle(mode,acted),dataSet=data.clips[current];
  if(!dataSet){sword.visible=saya.visible=false;last='';return null;}
  const change=current!==last,stable=current==='ready'||current==='victory'||current==='fall';
  if(change){
   from.set(positions);transitionAt=now;last=current;
  }
  if(!change&&now-lastAbsolute<(software?40:26))return current;
  lastAbsolute=now;
  const startAt=current==='hit'?archiveTiming.enemy.impact:0;
  const t=reduced&&current==='ready'?0:Math.max(0,elapsed-startAt)/1000;
  const {clip,bank,track}=dataSet;
  const f=sampleCombatClip(bank,clip,t,positions);
  if(stable&&now-transitionAt<90){
   const k=Math.min(1,(now-transitionAt)/90);
   for(let i=0;i<positions.length;i++)positions[i]=from[i]+(positions[i]-from[i])*k;
  }
  const a=track[f.previous],b=track[f.next];
  prop(sword,a,b,f.blend,'pos','rot');
  prop(saya,a,b,f.blend,'scabbardPos','scabbardRot');
  refresh();
  return current;
 },hide(){sword.visible=saya.visible=false;last='';}};
}
