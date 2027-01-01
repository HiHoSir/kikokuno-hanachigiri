import {FUUJIN_ISLET,innerIsletTerrain} from './inner-detours.mjs?v=fuujin1';
// Keep the nominal exploration anchor centered on narrow displays regardless
// of input, facing, or speed. Use the authored rig rather than the smoothed eye
// so the existing camera lag is not canceled on every step.
export function portraitCenterShift(camera,pose,hero,anchorY,active){
 if(!active||camera.aspect>=.98)return 0;
 const [ex,ey,ez]=pose.eye,[tx,ty,tz]=pose.focus;
 const fx=tx-ex,fy=ty-ey,fz=tz-ez;
 const horizontal=Math.hypot(fx,fz),length=Math.hypot(horizontal,fy);
 if(horizontal<.01)return 0;
 const dx=hero.x-ex,dy=anchorY-ey,dz=hero.z-ez;
 const depth=(dx*fx+dy*fy+dz*fz)/length;
 if(depth<=.1)return 0;
 const screenX=(dz*fx-dx*fz)/horizontal/depth*camera.projectionMatrix.elements[0];
 const t=Math.max(0,Math.min(1,(camera.aspect-.70)/.28));
 return Math.max(-1.30,Math.min(1.30,-screenX))*(1-t*t*(3-2*t));
}

// Screen shift is NDC: positive sends the subject to the screen's right.
// Three's film offset has the opposite sign in the final perspective divide.
export function applyWalkingLens(camera,shift){
 const film=-shift*camera.getFilmWidth()/camera.projectionMatrix.elements[0];
 if(Math.abs(camera.filmOffset-film)<.00025)return;
 camera.filmOffset=film;
 camera.updateProjectionMatrix();
}

// Approved normal local exploration rig (the normal lake-village view).
// Map coordinates, player direction and progression do not select a new lens.
// Historical arrival/ridge composition remains a caller-mapped, established
// shot only; new maps call localExplorationPose without these legacy modifiers.
import {initialYaw} from './view.mjs?v=walkAssist1';
export const explorationLens=aspect=>aspect<1?Math.min(66,53+(1-aspect)*17):52;
export function localExplorationPose(hero,height,aspect,fov=explorationLens(aspect),legacy=null){
 const ground=height(hero.x,hero.z),fx=Math.sin(initialYaw),fz=-Math.cos(initialYaw);
 const ridge=legacy?.ridge??0,arrival=legacy?.arrival??0;
 const d=(aspect<.75?5.24:4.62)+.25+ridge*.94;
 const x=hero.x-fx*d+.95,z=hero.z-fz*d+.31;
 const desired=ground+3.16+ridge*.54+arrival;
 // Preserve already-published lake arrival / slope handling; routine new
 // local maps use the exact ground-relative rig and scenery-side clearance.
 const y=legacy?.groundClearance?Math.max(desired,height(x,z)+.92):desired;
 const reach=9.5,drop=2.46+ridge*.13+arrival*reach/d*.86;
 return {eye:[x,y,z],focus:[x+fx*reach,y-drop,z+fz*reach],fov};
}

// 2026-12-26: approved roadside close view is not a new map/camera rig.
// Only the physical site proximity blends the two existing shared poses.
import {lookOverland,overlandBattleBasePose,OVERLAND_YAW} from './overland.mjs?v=earthCompact1';
import {BRIDGE_VILLAGE,bridgeVillagePathDistance} from './wind-village-layout.mjs?v=tsukumo1';
import {WIND_BRIDGE,bridgeCoordinates} from './wind-field-model.mjs?v=fuujin1';
import {WIND_STOPS} from './wind-road-stops.mjs?v=tsukumo1';
import {WEST_REGION_OFFSET} from './earth-journey.mjs?v=earthCompact1';
const smoothStep=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
// Cape's compact viewing terrace and the larger tea forecourt have different
// footprints, but never different camera angles. Start the same blend at their
// actual edges, avoiding the cape's hillside outside the terrace.
const roadsideBounds=Object.freeze(WIND_STOPS.filter(s=>s.id==='sea-overlook').map(s=>Object.freeze({
 x:s.x,z:s.z,core:s.id==='sea-overlook'?1.35:s.id==='ridge-teahouse'?6.2:3.0
})));
export function roadsideCameraWeight(hero,zone='world'){
 if(zone!=='world'&&zone!=='windfield')return 0;
 const offset=zone==='world'?WEST_REGION_OFFSET:{x:0,z:0};
 const x=hero.x+offset.x,z=hero.z+offset.z;
 const district=Math.hypot((x-BRIDGE_VILLAGE.x)/8.4,(z-BRIDGE_VILLAGE.z)/13.0);
 let weight=0;
 if(Math.abs(x-FUUJIN_ISLET.x)<FUUJIN_ISLET.rx+1&&Math.abs(z-FUUJIN_ISLET.z)<FUUJIN_ISLET.rz+1){const t=innerIsletTerrain(x,z);if(t?.isletId===FUUJIN_ISLET.id&&t.kind==='land')weight=smoothStep(t.shore/.70);}
 for(const s of roadsideBounds){
  const d=Math.hypot(x-s.x,z-s.z);
  weight=Math.max(weight,1-smoothStep((d-s.core)/3.05));
 }
 return weight;
}
// Expressly approved bridge-only exception: the camera looks toward the
// open ocean, +/- 90 degrees from the existing physical deck axis. Approaching
// either end blends only beyond the landing stride of the walkable deck. Every step on the bridge
// retains the horizon shot and its matching movement axes until the actual
// village contact line; the previous blend began before the gate, turning
// a held right input into diagonal movement on the last planks.
const bridgeAxis=[WIND_BRIDGE.b.x-WIND_BRIDGE.a.x,WIND_BRIDGE.b.z-WIND_BRIDGE.a.z];
const bridgeLength=Math.hypot(...bridgeAxis);
export const BRIDGE_VIEW_YAW=Math.atan2(bridgeAxis[0],-bridgeAxis[1])-Math.PI/2;
export function bridgeCameraWeight(hero,zone='world'){
 if(zone!=='world'&&zone!=='windfield')return 0;
 const offset=zone==='world'?WEST_REGION_OFFSET:{x:0,z:0};
 const {along,side}=bridgeCoordinates({x:hero.x+offset.x,z:hero.z+offset.z});
 // The crossing is detected after the completed movement step, and the
 // old scene is rendered during the outgoing fade. Keep the landing stride
 // (normal maximum .133 s × 2.8 m/s, plus equipment speed bonus) in the
 // horizon rig as well, rather than switching the camera for that frame.
 const e=WIND_BRIDGE.extend+.6,blend=3.6;
 return smoothStep((along+e+blend)/blend)*smoothStep((bridgeLength+e+blend-along)/blend)*(1-smoothStep((Math.abs(side)-WIND_BRIDGE.width)/1.8));
}
export const roadsideInputYaw=(hero,zone='world')=>mix(mix(OVERLAND_YAW,initialYaw,roadsideCameraWeight(hero,zone)),BRIDGE_VIEW_YAW,bridgeCameraWeight(hero,zone));
function bridgeHorizonPose(hero,y,aspect){
 const fx=Math.sin(BRIDGE_VIEW_YAW),fz=-Math.cos(BRIDGE_VIEW_YAW),distance=aspect<.75?5.20:4.65;
 const x=hero.x-fx*distance,z=hero.z-fz*distance,eyeY=y+1.85,reach=8.5;
 return {eye:[x,eyeY,z],focus:[x+fx*reach,eyeY-1.12,z+fz*reach],fov:explorationLens(aspect)};
}
function mixWalkingRigs(wide,local,t){
 const eye=wide.eye.map((v,i)=>mix(v,local.eye[i],t));
 const vector=p=>p.focus.map((v,i)=>v-p.eye[i]),a=vector(wide),b=vector(local);
 const yaw=mix(Math.atan2(a[0],-a[2]),Math.atan2(b[0],-b[2]),t);
 const pitch=mix(Math.atan2(a[1],Math.hypot(a[0],a[2])),Math.atan2(b[1],Math.hypot(b[0],b[2])),t);
 const reach=mix(Math.hypot(...a),Math.hypot(...b),t),horizontal=Math.cos(pitch)*reach;
 return {pose:{eye,focus:[eye[0]+horizontal*Math.sin(yaw),eye[1]+Math.sin(pitch)*reach,eye[2]-horizontal*Math.cos(yaw)],fov:mix(wide.fov,local.fov,t)},yaw};
}
export function roadsideExplorationFrame(hero,height,aspect,zone='world',battle=false,y=height(hero.x,hero.z)){
 const wide=battle?overlandBattleBasePose(hero,y,aspect):lookOverland(hero,y,aspect);
 if(battle)return {pose:wide,yaw:OVERLAND_YAW,weight:0};
 const localWeight=roadsideCameraWeight(hero,zone),bridgeWeight=bridgeCameraWeight(hero,zone);
 const local=localWeight?localExplorationPose(hero,()=>y,aspect):null;
 const base=localWeight===0?{pose:wide,yaw:OVERLAND_YAW}:localWeight===1?{pose:local,yaw:initialYaw}:mixWalkingRigs(wide,local,localWeight);
 if(!bridgeWeight)return {...base,weight:localWeight};
 const horizon=bridgeHorizonPose(hero,y,aspect);
 return {...(bridgeWeight===1?{pose:horizon,yaw:BRIDGE_VIEW_YAW}:mixWalkingRigs(base.pose,horizon,bridgeWeight)),weight:Math.max(localWeight,bridgeWeight),bridgeWeight};

}

