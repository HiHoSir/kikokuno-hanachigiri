import * as T from './assets/three.mjs';

// A physical roadside placard, not a waypoint floating over the scene.
export function addTrailSign(scene,{id,x,z,yaw=0,tilt=0,scale=1,title,detail},height){
 const root=new T.Group();
 root.name=id;root.position.set(x,height(x,z),z);root.rotation.y=yaw;root.scale.setScalar(scale);
 const wood=new T.MeshLambertMaterial({color:0x674b36});
 const rim=new T.MeshLambertMaterial({color:0x4a392e});
 const board=new T.Group();board.position.y=1.4;board.rotation.x=-tilt;root.add(board);
 function block(w,h,d,x,y,z,material,parent=root){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);
  m.position.set(x,y,z);parent.add(m);
 }
 block(.18,1.72,.21,0,.75,0,wood);
 block(1.96,.78,.13,0,0,.056,rim,board);
 block(2.06,.10,.21,0,.43,.042,wood,board);
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=208;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#745036';ctx.fillRect(0,0,512,208);
  ctx.strokeStyle='#9e7650';ctx.lineWidth=6;ctx.strokeRect(9,9,494,190);
  ctx.strokeStyle='#5b3e2d';ctx.lineWidth=2;
  for(const [a,b,c] of [[16,49,77],[412,127,486],[27,186,115],[330,29,474]]){
   ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+c)/2,b-6,c,b+1);ctx.stroke();
  }
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff2cd';
  ctx.font='bold 71px serif';ctx.fillText(title,256,74,435);
  ctx.font='bold 44px serif';ctx.fillText(detail,256,154,430);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const front=new T.Mesh(new T.PlaneGeometry(1.87,.72),new T.MeshBasicMaterial({map:texture}));
  front.position.set(0,0,.124);board.add(front);
 }
 scene.add(root);
 return {x,z,rx:.13,rz:.14};
}
