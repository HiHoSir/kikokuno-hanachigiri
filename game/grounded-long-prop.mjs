// A painted longitudinal prop anchored at two real ground contacts. Unlike an
// ordinary upright tree billboard, its length follows the physical slope and
// the reference image's contact line tracks the object's projected world axis.
import * as T from './assets/three.mjs';
import {initialYaw} from './view.mjs';
export function longPropProjection({a,b,anchorA,anchorB,aspect,view,thickness=1}){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A),direction=new T.Vector3(...view).normalize();
 const screenAxis=axis.clone().addScaledVector(direction,-axis.dot(direction));
 const cross=direction.clone().cross(axis).normalize();if(cross.y<0)cross.negate();
 const iA=new T.Vector2(anchorA[0]*aspect,anchorA[1]),iB=new T.Vector2(anchorB[0]*aspect,anchorB[1]),iAxis=iB.clone().sub(iA),length=iAxis.length(),normal=new T.Vector2(iAxis.y,-iAxis.x).normalize();
 if(!(length>0&&axis.lengthSq()>1e-6&&cross.lengthSq()>.9))throw Error('Degenerate longitudinal prop anchors');
 const scale=Math.max(axis.length()*.33,screenAxis.length())*thickness;
 function point(u,v){const p=new T.Vector2(u*aspect,v).sub(iA);return A.clone().addScaledVector(axis,p.dot(iAxis)/(length*length)).addScaledVector(cross,p.dot(normal)*scale/length);}
 return {point,cross,axis};
}
export function longPropGeometry(config){const {point}=longPropProjection(config),p=[],uv=[];for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){p.push(...point(u,v).toArray());uv.push(u,1-v);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();g.computeBoundingSphere();return g;}
const rawAspect=1774/887;
let texture=null;
function fallenTexture(){if(!texture&&typeof document!=='undefined'){texture=new T.TextureLoader().load(new URL('./assets/forest-fallen-trunk.webp?v=forestFallen1',import.meta.url).href);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2;}return texture;}
export function fallenTrunkConfig(p,height){const a=p.angle??0,dx=Math.sin(a)*p.d*.42,dz=Math.cos(a)*p.d*.42,xa=p.x-dx,za=p.z-dz,xb=p.x+dx,zb=p.z+dz;return {a:[xa,height(xa,za)+.023,za],b:[xb,height(xb,zb)+.023,zb],anchorA:[220/1774,574/887],anchorB:[1600/1774,821/887],aspect:rawAspect,view:[Math.sin(initialYaw),-2.46/9.5,-Math.cos(initialYaw)],thickness:1.04};}
export function makeGroundedFallenTrunk(p,height,{view=null,thickness=null}={}){const cfg=fallenTrunkConfig(p,height);const geometry=longPropGeometry({...cfg,view:view??cfg.view,thickness:thickness??cfg.thickness});const m=new T.Mesh(geometry,new T.MeshBasicMaterial({map:fallenTexture(),alphaTest:.46,side:T.DoubleSide}));m.name='forest-fallen-painted-trunk';return m;}
