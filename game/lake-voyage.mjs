// World-space coordinates shared by the physical dock, walking and voyage.
export const PIER=Object.freeze({start:.42,end:4.72,z:-34.86,width:1.44,top:1.29,waterline:1.04});
export const LAKE_BOAT=Object.freeze({x:5.75,z:-35.48,yaw:1.22,length:2.76,width:.94,freeboard:.19});
export const PIER_LOOK=Object.freeze({x:PIER.end-.48,z:PIER.z,r:.83});
const mirror=27.8,farZ=-30.4;
export const FAR_PIER=Object.freeze({...PIER,start:mirror-PIER.end,end:mirror-PIER.start,z:farZ});
export const FAR_BOAT=Object.freeze({...LAKE_BOAT,x:mirror-LAKE_BOAT.x,z:farZ+LAKE_BOAT.z-PIER.z,yaw:Math.PI-LAKE_BOAT.yaw});
export const FAR_LOOK=Object.freeze({x:mirror-PIER_LOOK.x,z:farZ,r:PIER_LOOK.r});
export const FAR_EXIT=Object.freeze({x:32.2,z:farZ,r:.72});
export const FAR_STONE=Object.freeze({x:30.1,z:farZ+.65,r:1.04});
export const FAR_WORLD=Object.freeze({x:16.2,z:-11.9,r:.82});
export const farDockHeight=x=>PIER.top-.052*Math.max(0,1.24-(mirror-x));
// The shore end fans out to meet the full width of the old trail instead of
// presenting a narrow invisible corner when walking back onto the boards.
export const farDockHalfWidth=x=>PIER.width/2+1.40*Math.max(0,Math.min(1,(x-25.0)/(FAR_PIER.end-25.0)));
export const onFarPier=(x,z,r=0)=>x>=FAR_PIER.start+r&&x<=FAR_PIER.end&&Math.abs(z-FAR_PIER.z)<=farDockHalfWidth(x-r)-r;
export const farPath=(x,z,r=0)=>x>=FAR_PIER.end-.22&&x<=33.2-r&&Math.abs(z-farZ)<=2.05-r;
export const farClear=(x,z,r=0)=>x>=FAR_PIER.start-r-1&&x<=34+r&&Math.abs(z-farZ)<2.45+r;
const clamp=v=>Math.min(1,Math.max(0,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
export const VOYAGE_SECONDS=9.2;
const BOARD=1.25, WATER=1.04;
const mix=(a,b,t)=>a+(b-a)*t;
export function voyagePose(elapsed,returning,start,passengerStart=null){
 const from=returning?FAR_BOAT:LAKE_BOAT,to=returning?LAKE_BOAT:FAR_BOAT;
 const end=returning?PIER_LOOK:FAR_LOOK;
 const heading=Math.atan2(-(to.z-from.z),to.x-from.x),rotation=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
 const t=clamp((elapsed-BOARD)/(VOYAGE_SECONDS-BOARD*2)),along=smooth(t);
 const yaw=t<.16?rotation(from.yaw,heading,smooth(t/.16)):t>.84?rotation(heading,to.yaw,smooth((t-.84)/.16)):heading;
 const boat={x:mix(from.x,to.x,along),z:mix(from.z,to.z,along),yaw,moving:t>0&&t<1};
 let hero={x:boat.x,z:boat.z,y:WATER+.045};
 const travelYaw=Math.atan2(to.x-from.x,to.z-from.z);
 let bearing=travelYaw,moving=false;
 if(elapsed<BOARD){
  const u=smooth(elapsed/BOARD);hero={x:mix(start.x,from.x,u),z:mix(start.z,from.z,u),y:mix(PIER.top,WATER+.045,u)+.16*Math.sin(Math.PI*u)};
  bearing=Math.atan2(from.x-start.x,from.z-start.z);moving=true;
 }else if(elapsed>=VOYAGE_SECONDS-BOARD){
  const u=smooth((elapsed-(VOYAGE_SECONDS-BOARD))/BOARD);hero={x:mix(to.x,end.x,u),z:mix(to.z,end.z,u),y:mix(WATER+.045,PIER.top,u)+.16*Math.sin(Math.PI*u)};
  bearing=Math.atan2(end.x-to.x,end.z-to.z);moving=u<1;
 }
 // The companion uses the boat's local stern position (the hull's floor
 // is above the water). During entry/exit interpolate from/to a dry dock.
 // Never feed the boat path into the normal ground-following trail.
 let passenger;
 if(passengerStart){
  const seat={x:boat.x-.79*Math.cos(boat.yaw),z:boat.z+.79*Math.sin(boat.yaw),y:WATER+.045};
  passenger={...seat,bearing:travelYaw,moving:false};
  if(elapsed<BOARD){
   const u=smooth(elapsed/BOARD);passenger={x:mix(passengerStart.x,seat.x,u),z:mix(passengerStart.z,seat.z,u),y:mix(passengerStart.y,seat.y,u)+.16*Math.sin(Math.PI*u),bearing:Math.atan2(seat.x-passengerStart.x,seat.z-passengerStart.z),moving:true};
  }else if(elapsed>=VOYAGE_SECONDS-BOARD){
   const u=smooth((elapsed-(VOYAGE_SECONDS-BOARD))/BOARD),land={x:end.x+(returning?-.88:.88),z:end.z};
   passenger={x:mix(seat.x,land.x,u),z:mix(seat.z,land.z,u),y:mix(seat.y,PIER.top,u)+.16*Math.sin(Math.PI*u),bearing:Math.atan2(land.x-seat.x,land.z-seat.z),moving:u<1};
  }
 }
 return {boat,hero,bearing,moving,done:elapsed>=VOYAGE_SECONDS,...(passenger?{passenger}:{})};
}
export const TRACE_PAGES=[
 ['緋月','ここにも、花びらが二枚刻まれてる。'],
 ['緋月','石の裏に文字がある……「ふたりで、山の向こうへ」。'],
 ['緋月','あの二人は、この湖も渡ったんだ。白妙にも話してみよう。']
];
export const FAR_WORLD_START=Object.freeze({x:16.35,z:-10.45});
export const FAR_LAND_START=Object.freeze({x:30.85,z:farZ});
export function farTravelOptions(zone,unlocked=false){
 if(!unlocked)return [];
 const route=zone==='lake'?{id:'far-field',label:'フィールドへ戻る',at:FAR_EXIT,map:'world',position:FAR_WORLD_START,forward:[0,1],caption:'北東の大陸・東の道',through:[1,0],halfWidth:1.85}:
  zone==='world'?{id:'far-bank',label:'対岸の古道へ',at:FAR_WORLD,map:'lake',position:FAR_LAND_START,forward:[-1,0],caption:'湖の対岸',through:[0,-1],halfWidth:.68}:null;
 return route?[route]:[];
}
export function farTravelAt(zone,p,cross=false,heading=null,unlocked=false){
 const route=farTravelOptions(zone,unlocked)[0];
 if(route&&Math.hypot(p.x-route.at.x,p.z-route.at.z)<(cross?route.at.r:route.at.r+.52)&&(!cross||!heading||heading[0]*route.through[0]+heading[1]*route.through[1]>.25))return route;
}
