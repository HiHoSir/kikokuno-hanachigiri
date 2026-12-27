// The lake village's accepted daylight grade. Local settlements share this
// established light rig; wide-field light, camera and shadow policy stay intact.
import * as T from './assets/three.mjs';
export function mountSettlementDaylight(scene,scenery=false){
 const sky=new T.HemisphereLight(scenery?0xf6f2d7:0xfff5d9,scenery?0x566f62:0x596a54,scenery?1.19:1.29);
 const sun=new T.DirectionalLight(scenery?0xffedc2:0xffe5af,scenery?1.55:1.42);
 sun.position.set(-22,28,14);scene.add(sky,sun);
 return sun;
}
