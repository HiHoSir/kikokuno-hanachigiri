// North is negative world Z, east positive X. Rotate the dial in screen space
// by the opposite heading of the actual rendered camera ray (not the player,
// input yaw, device orientation, or the target camera before interpolation).
export function fieldCompassDegrees(eye,focus){
 const dx=focus?.x-eye?.x,dz=focus?.z-eye?.z;
 if(!Number.isFinite(dx)||!Number.isFinite(dz)||Math.hypot(dx,dz)<1e-7)return null;
 return -Math.atan2(dx,-dz)*180/Math.PI;
}
export const showFieldCompass=(zone,exploration)=>Boolean(exploration&&(zone==='field'||zone==='world'||zone==='windfield'));
export function createFieldCompass(node){
 const dial=node.querySelector('[data-compass-dial]');
 let prior=null;
 return (zone,exploration,eye,focus)=>{
  const angle=showFieldCompass(zone,exploration)?fieldCompassDegrees(eye,focus):null;
  const hidden=angle===null;
  if(node.hasAttribute('hidden')!==hidden)node.toggleAttribute('hidden',hidden);
  if(angle===null)return;
  // Avoid recurring DOM writes when the camera is stationary; hundredths of
  // a degree are well below a screen pixel in this tiny overlay.
  const value=(Math.abs(angle)<.005?0:angle).toFixed(2);
  if(value!==prior){dial.setAttribute('transform',`rotate(${value} 32 32)`);prior=value;}
 };
}
