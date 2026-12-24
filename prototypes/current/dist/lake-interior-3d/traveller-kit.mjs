import * as T from '../../../../game/assets/three.mjs';
import {celActor} from '../../../../game/character-cel.mjs?v=contactGrade1';

// Accessory meshes for the stationary lodging guest. The existing grandfather
// hat's low circular reed courses (elders.mjs) are the reference for the kasa.
export function travellerHatProfile(crown){
 return [[crown-.080,.302,.292],[crown-.053,.329,.312],[crown-.028,.302,.289],
  [crown+.021,.222,.218],[crown+.081,.122,.123],[crown+.122,.026,.028],[crown+.126,0,0]];
}
function painted(actor,geometry,color,position,variation=.0){
 const coords=geometry.getAttribute('position'),rgb=new Float32Array(coords.count*3),base=new T.Color(color);
 for(let i=0;i<coords.count;i++){
  const shade=1+variation*Math.sin(coords.getX(i)*107+coords.getY(i)*39+coords.getZ(i)*79);
  rgb[3*i]=base.r*shade;rgb[3*i+1]=base.g*shade;rgb[3*i+2]=base.b*shade;
 }
 geometry.setAttribute('color',new T.BufferAttribute(rgb,3));geometry.computeVertexNormals();
 const o=celActor(geometry,3,false);if(position)o.position.fromArray(position);actor.add(o);return o;
}
function straw(actor,crown){
 const rings=travellerHatProfile(crown),sides=48,vertices=[],colors=[],indices=[];
 function coord(j,i){const a=i/sides*Math.PI*2,[y,w,d]=rings[j],wave=.007*Math.sin(a*5)+.004*Math.cos(a*3+.6);return [Math.cos(a)*w,y+wave*(w/.33),Math.sin(a)*d-.014];}
 for(let j=0;j<rings.length;j++)for(let i=0;i<sides;i++){
  const p=coord(j,i);vertices.push(...p);
  const shade=new T.Color([0x73603e,0xab8c54,0xc4a46d,0xb69a64,0xc5a66b,0xb89a5f,0xa98c55][j]);
  shade.multiplyScalar(.94+.095*Math.sin(i*2.399)+.035*Math.cos(i*1.11+j*1.6));colors.push(shade.r,shade.g,shade.b);
  if(j<rings.length-1){const a=j*sides+i,b=j*sides+(i+1)%sides,c=b+sides,d=a+sides;indices.push(a,b,c,a,c,d);}
 }
 // Close underside to the actual crown (no visible hollow cone).
 const bottom=vertices.length/3;vertices.push(0,crown-.078,-.014);const dark=new T.Color(0x7e6947);colors.push(dark.r,dark.g,dark.b);
 for(let i=0;i<sides;i++)indices.push(bottom,(i+1)%sides,i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 const hat=celActor(g,3,false);hat.name='traveller-kasa';actor.add(hat);
 // Two narrow braided rows read as woven straw from the game camera.
 for(const [j,color] of [[1,0x8e7448],[3,0xa98c59]]){const points=Array.from({length:sides},(_,i)=>{const p=coord(j,i);return new T.Vector3(p[0],p[1]+.004,p[2]);});painted(hat,new T.TubeGeometry(new T.CatmullRomCurve3(points,true),sides,.0045,4,true),color,null,.04);}
 // Fine radial reed ribs converge, retaining the slightly uneven silhouette.
 for(let i=0;i<sides;i+=3){const points=[1,2,3,4,5].map(j=>{const p=coord(j,i);return new T.Vector3(p[0],p[1]+.0035,p[2]);});painted(hat,new T.TubeGeometry(new T.CatmullRomCurve3(points),8,.0022,3,false),i%2?0xc0a26b:0xa68b58,null,.08);}
}
function strap(actor,geometry,crown){
 // Cross-body strip follows the actual adopted torso surface rather than a
 // straight line floating across the chest. Use the same mesh as the actor.
 const probe=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
 probe.updateMatrixWorld();const cast=new T.Raycaster(),p=[],col=[];
 const q=new T.Color(0xa48c61),w=.016;
 const front=(x,y)=>{cast.set(new T.Vector3(x,y,1),new T.Vector3(0,0,-1));return (cast.intersectObject(probe,false)[0]?.point.z??.12)+.009;};
 const points=Array.from({length:15},(_,i)=>{const f=i/14;return [-.155+.32*f,crown*(.737-.276*f)];});
 for(const [x,y] of points){for(const dx of [-w,w]){p.push(x+dx,y,front(x+dx,y));col.push(q.r,q.g,q.b);}}
 const idx=[];for(let i=0;i<points.length-1;i++){const a=i*2;idx.push(a,a+1,a+3,a,a+3,a+2);}
 const strip=new T.BufferGeometry();strip.setAttribute('position',new T.Float32BufferAttribute(p,3));strip.setAttribute('color',new T.Float32BufferAttribute(col,3));strip.setIndex(idx);strip.computeVertexNormals();const mesh=celActor(strip,3,false);mesh.name='traveller-shoulder-strap';actor.add(mesh);probe.material.dispose();
}
export function addTravellerKit(actor,geometry){
 const crown=geometry.boundingBox.max.y;straw(actor,crown);
 // Rolled cloth bundle is worn behind the hip rather than in the arm's swing.
 const pack=painted(actor,new T.SphereGeometry(1,16,10),0x827356,[.15,crown*.51,-.15],.07);
 pack.name='traveller-furoshiki';pack.scale.set(.152,.153,.112);pack.rotation.z=-.18;
 const knot=painted(actor,new T.SphereGeometry(1,10,7),0xb3a17b,[.15,crown*.60,-.18],.025);
 knot.scale.set(.065,.038,.052);
 strap(actor,geometry,crown);
 return actor;
}
