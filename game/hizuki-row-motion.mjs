// Baked from the approved C2 katana braced stance against the immutable
// 12,454-vertex field mesh; topology-safe retargeting, last six values paddle endpoints.
import * as T from './assets/three.mjs';
export function decodeRowMotion(buffer,expected){
 const d=new DataView(buffer),n=d.getUint32(4,true),count=d.getUint16(8,true),bits=d.getUint16(10,true),width=n*3+6;
 if(d.getUint32(0,false)!==0x485a5231||n!==expected||count<3||bits!==13||buffer.byteLength!==12+2*width*count)throw Error('Invalid C2 rowing animation');
 return {count,width,scale:2**-bits,frames:new Int16Array(buffer,12)};
}
export function sampleRowMotion(m,phase,positions,endpoints){
 const f=((phase%1+1)%1)*m.count,j=Math.floor(f),w=f-j,i=j*m.width,k=(j+1)%m.count*m.width;
 for(let n=0;n<positions.length;n++)positions[n]=(m.frames[i+n]+(m.frames[k+n]-m.frames[i+n])*w)*m.scale;
 for(let n=0;n<6;n++){const v=positions.length+n;endpoints[n]=(m.frames[i+v]+(m.frames[k+v]-m.frames[i+v])*w)*m.scale;}
 return endpoints;
}
export function createPaddle(){
 const root=new T.Group();root.name='hizuki-boat-paddle';root.visible=false;
 const wood=new T.MeshLambertMaterial({color:0xa27b51}),bladeMat=new T.MeshLambertMaterial({color:0x806040});
 const shaft=new T.Mesh(new T.CylinderGeometry(.023,.025,1.35,8),wood);shaft.position.y=.675;
 const blade=new T.Mesh(new T.SphereGeometry(1,10,6),bladeMat);blade.scale.set(.075,.20,.022);blade.position.y=1.38;
 root.add(shaft,blade);
 const direction=new T.Vector3(),up=new T.Vector3(0,1,0);
 return {root,update(e){root.position.fromArray(e);direction.fromArray(e,3).sub(root.position).normalize();root.quaternion.setFromUnitVectors(up,direction);root.visible=true;},hide(){root.visible=false;}};
}
