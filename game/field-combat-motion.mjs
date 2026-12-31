import {katanaFootCenter,seaKatanaOffset} from './sea-battle-layout.mjs?v=seaBattleTrial1';
import * as T from './assets/three.mjs';
import {readLeapTip} from './field-leap-brush.mjs?v=flowerStorm2';
import {celActor} from './character-cel.mjs?v=contactGrade1';
import {archiveBase,archiveTiming,fieldBattleClips,decodeCombatClip,sampleCombatClip,motionForBattle,composeGuardedStep,battleGripAnchor,battleGripLift,displaceBattleGrip,expressiveAttackTime,windupDrop} from './field-combat-plan.mjs?v=enemyScale1';

const fetchAsset=async name=>{
 const r=await fetch(new URL(archiveBase+'combat/'+name+(name==='clips.json'?'?v=battleEvade1':''),import.meta.url));
 if(!r.ok)throw new Error('Missing 3D motion: '+name);
 return r;
};
const json=async name=>(await fetchAsset(name)).json();
// The eight canonical pose banks total about 29.36 MiB. Keep only one
// bank fetch/decode in flight to avoid concurrent transient allocation spikes.
export async function loadCombatClipEntries(index,fetchBank,fetchTrack,waist){
 const entries=[];
 for(const name of fieldBattleClips){
  const clip=index.clips[name];
  const [bytes,track]=await Promise.all([fetchBank(clip.poseBank),fetchTrack(clip.track)]);
  const bank=decodeCombatClip(bytes,index.vertexCount);
  if(track.length!==bank.count||clip.count!==bank.count)throw Error('Motion tracks not paired: '+name);
  waist?.applyFrames(bank.data,bank.width,bank.scale);
  entries.push([name,{clip,bank,track}]);
 }
 return entries;
}
let bundle;
export function loadFieldCombat(waist){
 return bundle??=Promise.all([json('clips.json'),json('weapons.json'),json('katana-scabbard.json')]).then(async ([index,weapons,scabbard])=>{
  const entries=await loadCombatClipEntries(index,name=>fetchAsset(name).then(r=>r.arrayBuffer()),json,waist);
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
 const attack=data.clips.katana, grip=data.clips[battleGripAnchor.clip];
 const deckCenters=Array.from({length:attack.bank.count},(_,i)=>seaKatanaOffset(katanaFootCenter(attack.bank,i)));
 const shortTime=(ms,reduced)=>reduced?ms/1000:expressiveAttackTime(ms/1000,attack.clip.seconds);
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
    propTo=endpoint(grip,battleGripAnchor.seconds,to);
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
 },shortOffset(ms,reduced){
  const t=Math.min(1,Math.max(0,shortTime(ms,reduced)/attack.clip.seconds))*(attack.clip.count-1),i=Math.floor(t),j=Math.min(attack.clip.count-1,i+1);return deckCenters[i]*(1-t+i)+deckCenters[j]*(t-i);
 },shortBladeAt(ms,reduced,out){return readLeapTip(attack.track,attack.clip,shortTime(ms,reduced),out);
 },bladeAt(seconds,out){
  const {track,clip}=data.clips.leap;return readLeapTip(track,clip,seconds,out);
 },jump(pose,now){
  last='leap';lastAbsolute=now;
  const {clip,bank,track}=data.clips.leap;
  const frame=sampleCombatClip(bank,clip,pose.poseSeconds,positions);
  prop(sword,track[frame.previous],track[frame.next],frame.blend,'pos','rot');
  saya.visible=false;
  refresh();return 'leap';
 },sample(mode,elapsed,acted,now,reduced){
 const current=motionForBattle(mode,acted),isGrip=current==='ready'||current==='guard';
 const dataSet=isGrip?grip:data.clips[current];
  if(!dataSet){sword.visible=saya.visible=false;last='';return null;}
  const change=current!==last,stable=current==='victory'||current==='fall';
  if(change){
   from.set(positions);transitionAt=now;last=current;
  }
  if(!change&&now-lastAbsolute<(software?40:26))return current;
  lastAbsolute=now;
  const startAt=current==='hit'?archiveTiming.enemy.impact:0;
  const t=reduced&&current==='ready'?0:Math.max(0,elapsed-startAt)/1000;
  const {clip,bank,track}=dataSet;
  const actionTime=current==='katana'&&!reduced?expressiveAttackTime(t,clip.seconds):t;
  const f=sampleCombatClip(bank,clip,isGrip?battleGripAnchor.seconds:actionTime,positions);
  if(stable&&now-transitionAt<90){
   const k=Math.min(1,(now-transitionAt)/90);
   for(let i=0;i<positions.length;i++)positions[i]=from[i]+(positions[i]-from[i])*k;
  }
  const a=track[f.previous],b=track[f.next];
  prop(sword,a,b,f.blend,'pos','rot');
  prop(saya,a,b,f.blend,'scabbardPos','scabbardRot');
  const lift=isGrip?battleGripLift(current,t,reduced):current==='katana'&&!reduced?windupDrop(t):0;
  if(lift){displaceBattleGrip(positions,lift);sword.position.y+=lift;}
  refresh();
  return current;
 },hide(){sword.visible=saya.visible=false;last='';}};
}
