function make(pitch,yaw){
 const rad=Math.PI/180, a=pitch*rad,b=yaw*rad;
 const s=Math.sin(a),c=Math.cos(a),u=Math.sin(b),v=Math.cos(b);
 return Object.freeze({
  pitch,yaw,
  right:[v,0,u],
  up:[u*s,c,-v*s],
  depth:[-u*c,s,v*c],
 });
}
export const cameras=Object.freeze({front:make(40,0),angled:make(30,22)});
export const cameraName=key=>key==='angled'?'斜め30°':'正面40°';
