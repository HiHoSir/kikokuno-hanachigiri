import * as T from './assets/three.mjs';

const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=unit(x);return t*t*(3-2*t);};
const profile={
 valley:{sky:0xe4e7c9,fog:0xd9e4c9,mist:.0141},
 field:{sky:0xd2e5da,fog:0xc3dad0,mist:.0141},
 world:{sky:0xd6e8e1,fog:0xc5dbd4,mist:.0116},
 lake:{sky:0xdbe9d9,fog:0xcaddd0,mist:.0138}
};
const waters=Object.fromEntries(Object.entries({
 lake:[0x8dbca5,0x417e87,6.5],
 sea:[0x8bc9be,0x267eac,28],
 brook:[0xacbb8f,0x558982,1.35],
 pool:[0xacbb8f,0x315f69,2.1],
 paddy:[0xa8b894,0x668c79,1.0]
}).map(([name,[shallow,deep,distance]])=>[name,{shallow:new T.Color(shallow),deep:new T.Color(deep),distance}]));

// Store only overlapping canopy casts per cell. These are filled once when entering
// a map, not expanded into new shadows or geometry every frame.
export function canopyShade(trees,sun){
 const tiles=new Map(),size=3.5,dy=Math.max(1,sun.y);
 for(const t of trees){
  if(t.kind?.endsWith('-far'))continue;
  const x=t.x-sun.x/dy*t.sy*.43,z=t.z-sun.z/dy*t.sy*.43;
  const rx=Math.max(.28,t.sx*(t.kind.startsWith('cedar')?.265:.35));
  const rz=Math.max(.28,t.sz*.31+t.sy*.10);
  const shade={x,z,rx,rz};
  for(let j=Math.floor((z-rz)/size);j<=Math.floor((z+rz)/size);j++)
   for(let i=Math.floor((x-rx)/size);i<=Math.floor((x+rx)/size);i++){
    const k=i*65536+j;if(!tiles.has(k))tiles.set(k,[]);
    tiles.get(k).push(shade);
   }
 }
 return (x,z)=>{
  const tile=tiles.get(Math.floor(x/size)*65536+Math.floor(z/size));
  if(!tile)return 0;
  let amount=0;
  for(const c of tile){
   const dx=(x-c.x)/c.rx,dz=(z-c.z)/c.rz;
   amount=Math.max(amount,smooth((1-dx*dx-dz*dz)*1.48));
  }
  return amount*(.81+.19*Math.sin(4.1*x+1.23*z)*Math.cos(2.7*z-.87*x));
 };
}
export function waterTint(kind,depth,x,z,out=new T.Color()){
 const {shallow,deep,distance}=waters[kind];
 const d=smooth(depth/distance);
 const ripple=Math.sin(.39*x+1.53*z+.46*Math.sin(.65*x-.37*z));
 return out.copy(shallow).lerp(deep,d).multiplyScalar(1+(.016+.035*(1-d))*ripple);
}
export function waterFinish(mesh,kind,depth){
 mesh.userData.natureWater={kind,depth};
 return mesh;
}

// Called by the actual playable renderer; only color and atmospheric separation change.
export function polishNature(scene,area,soft){
 const receipt={ground:0,water:0};
 if(!scene.userData.naturePolish||!Object.hasOwn(profile,area))return receipt;
 const p=profile[area],sun=scene.children.find(o=>o.isDirectionalLight);
 scene.background?.set(p.sky);
 if(scene.fog?.isFogExp2){scene.fog.color.set(p.fog);scene.fog.density=p.mist;}
 const projectShade=canopyShade(scene.children.flatMap(o=>o.userData.natureCanopies??[]),sun?.position??{x:-20,y:30,z:20});
 const source=new T.Color(),tint=new T.Color(),leafShade=new T.Color(0x405f51);
 const light=sun?.position.clone().normalize()??new T.Vector3(-.48,.72,.5);
 const forestLight=new T.Color(0xb3c066),forestShade=new T.Color(0x315949);
 const mapleLight=new T.Color(0xd0aa5d),mapleShade=new T.Color(0x644a36);
 scene.traverse(mesh=>{
  const ground=mesh.userData.surface===true,water=mesh.userData.natureWater;
  const leaves=mesh.parent?.userData.natureCanopies&&/(^|-)leaves$/.test(mesh.name);
  const normals=mesh.geometry?.getAttribute('normal');
  if(!ground&&!water&&!(leaves&&normals))return;
  const {position:pos,color:rgb}=mesh.geometry?.attributes??{};
  if(!pos||!rgb||rgb.count!==pos.count)return;
  if(ground)receipt.ground++;else if(water)receipt.water++;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   source.fromBufferAttribute(rgb,i);
   if(ground){
    const shade=projectShade(x,z);
    const drift=.5+.25*Math.sin(.75*x+.32*z)+.25*Math.cos(.63*z-.21*x);
    // Warm open ground and a cooler cast under the actual tree crowns. The
    // original dirt/grass/stone colors and neighborhood contrast remain visible.
    source.setRGB(source.r*(1.01+drift*.11),source.g*(1.025+drift*.045),source.b*(.94+drift*.13));
    source.multiplyScalar(1-shade*(soft?.24:.30)).lerp(leafShade,shade*.13);
   }else if(leaves){
    const lightness=smooth((normals.getX(i)*light.x+normals.getY(i)*light.y+normals.getZ(i)*light.z+.32)/1.23);
    const amber=mesh.name.includes('amber')||source.r>source.g*.99;
    source.lerp(amber?mapleShade:forestShade,(1-lightness)*.26);
    source.lerp(amber?mapleLight:forestLight,lightness*.31);
   }else{
    waterTint(water.kind,water.depth(x,z,y),x,z,tint);
    source.lerp(tint,water.kind==='paddy'?.53:.77);
   }
   rgb.setXYZ(i,source.r,source.g,source.b);
  }
  rgb.needsUpdate=true;
 });
 return receipt;
}

// Sparse colonies of small ground plants. The map supplies an exact ground sampler
// and excludes paths, traversable shallows, bridges, and building surrounds.
export function addMeadowPockets(scene,pockets,ground){
 if(!scene.userData.naturePolish)return 0;
 const p=[],c=[];
 const colors=[0x526e41,0x769949,0xa1ad57,0xc3c789,0xe9d3a0].map(x=>new T.Color(x));
 const hash=(a,b)=>{const q=Math.sin(a*39.644+b*19.313)*43758.14;return q-Math.floor(q);};
 const triangle=(a,b,d,t)=>{p.push(...a,...b,...d);for(let l=0;l<3;l++)c.push(t.r,t.g,t.b);};
 let colonies=0;
 for(const [s,[X,Z,rx,rz,count,flower]] of pockets.entries())for(let i=0;i<count;i++){
  const angle=hash(i+1,s)*6.283,r=Math.sqrt(hash(i+.17,s+8));
  const x=X+rx*Math.cos(angle)*r,z=Z+rz*Math.sin(angle)*r,y=ground(x,z);
  if(!Number.isFinite(y))continue;
  colonies++;
  const growth=.08+hash(i,s+2)*.19;
  for(let j=0;j<5;j++){
   const a=angle+j*2.4,g=growth*(.58+.53*hash(j,i)),dx=Math.cos(a),dz=Math.sin(a);
   const root=[x-dz*.017,y-.022,z+dx*.017],root2=[x+dz*.017,y-.022,z-dx*.017];
   const mid=[x+dx*g*.16,y+g*.60,z+dz*g*.18],mid2=[mid[0]+dz*.026,mid[1],mid[2]-dx*.026];
   const tip=[x+dx*g*.62,y+g,z+dz*g*.62];
   triangle(root,root2,mid,colors[j%2]);triangle(root2,mid2,mid,colors[j%2]);
   triangle(mid,mid2,tip,colors[1+j%2]);
   if(flower&&j===3&&hash(i,s+17)>.39){
    const [u,v,w]=tip,n=flower===1?.027:.033;
    for(let k=0;k<5;k++){
     const a=k*1.2566+angle,b=a+.82;
     triangle([u,v-.004,w],[u+n*Math.cos(a),v+.012,w+n*Math.sin(a)],[u+n*Math.cos(b),v+.009,w+n*Math.sin(b)],colors[flower===1?3:4]);
    }
   }
  }
 }
 if(!colonies)return 0;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 m.name='native-meadow-pockets';scene.add(m);
 return colonies;
}
