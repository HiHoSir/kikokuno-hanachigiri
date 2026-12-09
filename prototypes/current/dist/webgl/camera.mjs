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
export const cameras=Object.freeze({front:make(40,0),hozuki:{...make(42,-6),offset:[-3,-53],actorScale:.445},angled:make(30,22),gorgeUpper:{...make(30,22),offset:[80,171]},gorgeBasin:{...make(48,22),offset:[36,61]},terrainRock:{...make(34,22),offset:[0,61]},biomeLab:{...make(39,-12),offset:[-6,0],actorScale:.78},worldAtlas:{...make(57,0),offset:[-2,-45],actorScale:.385},islandHorizon:{...make(12,32),origin:[(106.18-50)*.137,.23,(47.48-28)*(.162/Math.sin(57*Math.PI/180))],offset:[0,-90],lens:{distance:4.4,centerY:173,zoom:.67}},islandGlobe:{...make(26,15),curvedSea:true,origin:[(106.18-50)*.137,.11,(47.48-28)*(.162/Math.sin(57*Math.PI/180))],offset:[0,-90],lens:{distance:4.4,centerY:173,zoom:.67}},islandHighland:{...make(26,15),key:"islandHighland",curvedSea:true,curveFlat:2.82,origin:[(102.90-50)*.137,.21,(42.45-28)*(.162/Math.sin(57*Math.PI/180))],offset:[0,-90],lens:{distance:5.15,centerY:173,zoom:.66}},fieldMap:{...make(43,-9),offset:[-1,-1],actorScale:.62},cloudPass:{...make(31,-25),actorScale:.88},mountainVillage:{...make(34,-24),offset:[11,2],actorScale:.88},shrineFront:{...make(38,0),offset:[-2,-8],actorScale:.81},shrineDepth:{...make(35,0),offset:[-2,-25],actorScale:.82,lens:{distance:26,centerY:229,zoom:.88}},shrineSanctum:{...make(31,0),offset:[-2,-37],actorScale:.82,lens:{distance:46,centerY:198,zoom:.61}}});
export const cameraName=key=>key==='angled'?'斜め30°':'正面40°';
