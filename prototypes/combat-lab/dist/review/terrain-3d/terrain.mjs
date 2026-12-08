const $=s=>document.getElementById(s);
const W=768,H=432,world=$('world'),overlay=$('actors'),cx=overlay.getContext('2d');
const movie=$('fallback');
const gl=world.getContext('webgl',{alpha:false,antialias:true,depth:true});
const images={};let live=!!gl,actors=true,moving=false,moveFrom=0,current=0,dirty=true,close=false;
for(const [k,v] of Object.entries({flat:'biomes',hero:'hizuki-rank-double',white:'white',enemy:'guardian'})){const im=new Image;im.onload=()=>{images[k]=im;dirty=true;};im.src='../../assets/'+v+'.webp';}
let seed=0x2d52ea98;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const pick=a=>a[Math.floor(rnd()*a.length)],rgb=(r,g,b)=>[r/255,g/255,b/255],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=a=>{const m=Math.hypot(...a)||1;return a.map(v=>v/m);};
const patch=(x,z)=>.16*Math.sin(x*.53+z*.37)+.11*Math.cos(z*.67-x*.18)+Math.max(0,Math.abs(x)-3.2)*(.071+.047*Math.sin(z*.29))+Math.max(0,z-13)*(.012+.038*Math.sin(x*.20+z*.18));
const trail=z=>1.2*Math.sin(z*.177)+Math.max(0,z-23)*.21;
const fieldVerts=[],propVerts=[];
function tri(dst,a,b,c,colors,mat=0){
 let n=norm(cross(sub(b,a),sub(c,a)));
 if(mat===0&&n[1]<0)n=n.map(v=>-v);
 [a,b,c].forEach((p,i)=>dst.push(...p,...n,...(Array.isArray(colors[0])?colors[i]:colors),mat));
}
const turf=[rgb(93,128,49),rgb(104,139,55),rgb(125,153,66),rgb(87,116,48),rgb(143,154,73)];
const soil=[rgb(166,129,81),rgb(181,143,89),rgb(194,154,99),rgb(157,121,76)];
const leaves=[rgb(77,116,45),rgb(103,133,55),rgb(119,147,60),rgb(139,157,67),rgb(87,125,52)];
const stone=[rgb(103,116,107),rgb(125,129,112),rgb(141,144,129),rgb(164,159,140)];
function terrainColor(x,z){
 rnd();rnd(); // Preserve the placement seed while making each shared vertex identical.
 const edge=Math.abs(x-trail(z))-(2.9-Math.min(z,32)*.05 + .18*Math.sin(z*2.3) + .09*Math.cos(z*3.7));
 const blend=Math.min(1,Math.max(0,.5+edge*1.65));
 const land=.48+.23*Math.sin(x*.69+z*.51)*Math.cos(z*.31)+.14*Math.sin(z*.83-x*.64);
 const dirt=.44+.21*Math.sin(x*.88+z*.43)+.17*Math.cos(z*.49-x*.82);
 return mix(mix(soil[1],soil[2],dirt),mix(turf[0],turf[2],land),blend*.91+.045);
}
for(let z=-9;z<71;z+=.85)for(let x=-43;x<43;x+=.85){
 const a=[x,patch(x,z),z],b=[x+.85,patch(x+.85,z),z],c=[x,patch(x,z+.85),z+.85],d=[x+.85,patch(x+.85,z+.85),z+.85];
 const ca=terrainColor(x,z),cb=terrainColor(x+.85,z),cc=terrainColor(x,z+.85),cd=terrainColor(x+.85,z+.85);
 tri(fieldVerts,a,c,b,[ca,cc,cb]);tri(fieldVerts,b,c,d,[cb,cc,cd]);
}
function blob(x,y,z,rx,ry,rz,colors,n=7,mat=1){
 const rings=[],pt=new Array(n).fill(0).map(()=>.86+rnd()*.28),rotate=rnd()*6.28;
 for(const [h,r] of [[-.57,.60],[-.26,1],[.28,.88],[.66,.47]]){
  rings.push(pt.map((j,i)=>{const a=i/n*6.283+rotate;return [x+Math.cos(a)*rx*r*j,y+h*ry+(rnd()-.5)*ry*.18,z+Math.sin(a)*rz*r*j];}));
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=rings[j][i],b=rings[j][(i+1)%n],c=rings[j+1][i],d=rings[j+1][(i+1)%n];tri(propVerts,a,c,b,pick(colors),mat);tri(propVerts,b,c,d,pick(colors),mat);}
 for(let i=0;i<n;i++)tri(propVerts,rings[3][i],[x,y+ry*.76,z],rings[3][(i+1)%n],pick(colors),mat);
}
function stem(a,b,ra,rb,color){
 const seg=6,v=norm(sub(b,a)),q=norm(cross(v,Math.abs(v[1])>.96?[1,0,0]:[0,1,0])),p=cross(v,q);
 const f=(u,r,i)=>u.map((s,k)=>s+r*(q[k]*Math.cos(i*6.283/seg)+p[k]*Math.sin(i*6.283/seg)));
 for(let i=0;i<seg;i++){const aa=f(a,ra,i),ab=f(a,ra,i+1),ba=f(b,rb,i),bb=f(b,rb,i+1);tri(propVerts,aa,ab,ba,color,1);tri(propVerts,ba,ab,bb,color,1);}
}
function groundShade(x,z,sx,sz){
 const ox=x+.35*sx,oz=z+.18*sz,y=(xx,zz)=>[xx,patch(xx,zz)+.032,zz],c=y(ox,oz),shadow=mix(terrainColor(ox,oz),rgb(40,70,34),.53);
 for(let j=0;j<14;j++){const a=j*.449,b=(j+1)*.449;tri(propVerts,c,y(ox+sx*Math.cos(a),oz+sz*Math.sin(a)),y(ox+sx*Math.cos(b),oz+sz*Math.sin(b)),shadow,0);}
}
function tree(x,z,s){
 const y=patch(x,z);groundShade(x,z,s*.83,s*.52);
 stem([x,y,z],[x+.18*s,y+1.14*s,z+.08*s],.112*s,.058*s,rgb(94,78,51));
 for(let q=0;q<6;q++){
  const a=q*2.398+rnd()*.47,rr=s*(.36+rnd()*.40),bx=x+Math.cos(a)*rr,bz=z+Math.sin(a)*rr;
  const by=y+s*(1.10+rnd()*.32);
  stem([x+.11*s,y+.65*s,z],[bx,by,bz],.056*s,.023*s,rgb(95,81,53));
  blob(bx,by+.27*s,bz,s*(.48+rnd()*.18),.73*s,.56*s,leaves,7,2);
 }
 blob(x+.12*s,y+1.62*s,z,.70*s,.77*s,.75*s,leaves,8,2);
}
const trees=[[-6.1,6.9,2.52],[6.9,10.5,2.72],[-10,14,2.4],[-9.2,24,2.34],[5.7,25,2.2],[-18,22,2.8],[12,19,2.1],[13,31,3.12],[-5.4,38,1.8],[-14.3,39,2.7],[8,43,2.2],[-24,32,2.4]];
for(const p of trees)tree(...p);
for(let i=0;i<52;i++){const z=19+rnd()*46,x=(rnd()-.5)*74;if(Math.abs(x-trail(z))>2.8)tree(x,z,.95+rnd()*1.85);}
for(const [x,z,r] of [[-4.5,1.4,.84],[4.9,1.7,.88],[-5.8,3.6,.50],[4.4,6,.55],[-4.1,9.5,.51],[6.8,18,.65],[-8,16,.8]]){
 groundShade(x,z,r,r*.57);blob(x,patch(x,z)+.25*r,z,r,.78*r,r*.70,stone,8,1);
 for(let j=0;j<5;j++){const u=x+(rnd()-.5)*r*3,v=z+(rnd()-.5)*r*2;blob(u,patch(u,v)+.07,v,.15+rnd()*.18,.19,.22,stone,6,1);}
}
for(let i=0;i<6200;i++){
 const z=-4+rnd()*45,x=(rnd()-.5)*(15+z*.38),y=patch(x,z)+.01;
 const edge=Math.abs(x-trail(z))-(2.9-Math.min(32,z)*.05);
 if(edge<-.17&&rnd()<.95)continue;
 if(edge<.61&&rnd()<.18)continue;
 const flower=edge>0&&rnd()<.045,col=pick(turf),h=(.09+rnd()*.22)*(z>24?1.4:1);
 for(let j=0;j<3;j++){
  const t=j*2.4+rnd(),w=.024+rnd()*.014,a=[x-Math.cos(t)*w,y,z-Math.sin(t)*w],b=[x+Math.cos(t)*w,y,z+Math.sin(t)*w],c=[x+Math.cos(t)*h*.47,y+h,z+Math.sin(t)*h*.47];
  tri(propVerts,a,b,c,[mix(col,rgb(60,84,36),.38),col,mix(col,rgb(177,178,84),.35)],3);
 }
 if(flower){const top=y+h*.92,r=.025+rnd()*.038;for(let j=0;j<5;j++){const a=j*1.256,b=(j+1)*1.256;tri(propVerts,[x,top,z],[x+Math.cos(a)*r,top+.023,z+Math.sin(a)*r],[x+Math.cos(b)*r,top+.022,z+Math.sin(b)*r],j%3===1?rgb(255,218,116):rgb(250,238,173),3);}}
}
const mountains=[{z:100,base:1.6,s:16,colors:[rgb(112,139,145),rgb(128,153,154)]},{z:72,base:.0,s:9.6,colors:[rgb(107,136,132),rgb(126,150,132)]},{z:56,base:-.32,s:3.0,colors:[rgb(117,143,91),rgb(94,126,84)]}];
for(const m of mountains){
 const ridge=[];for(let i=-31;i<=31;i++){const x=i*5.0;const r=Math.abs(Math.sin(x*.069+m.z)*.54+Math.cos(x*.133-m.z*.3)*.22)+.16;ridge.push([x,m.base+(r+.20)*m.s,m.z+Math.sin(i*.81)*7]);}
 for(let i=0;i<ridge.length-1;i++){
  const a=ridge[i],b=ridge[i+1],c=[a[0]-2,-2,m.z-18],d=[b[0]-2,-2,m.z-18];
  tri(propVerts,a,c,b,pick(m.colors),4);tri(propVerts,b,c,d,pick(m.colors),4);
 }
}
const noise=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .53*ns(p)+.27*ns(p*2.02)+.13*ns(p*4.11)+.07*ns(p*8.07);}
`;
const vert=`attribute vec3 pos,nor,col;attribute float kind;uniform vec3 eye,forward,right,up;uniform float lens;varying vec3 wp,n,c;varying float k,depth;
void main(){vec3 d=pos-eye;depth=dot(d,forward);wp=pos;n=nor;c=col;k=kind;gl_Position=vec4(dot(d,right)*lens/1.7777778,dot(d,up)*lens,1.002*depth-.40,depth);}`;
const frag=`precision highp float;varying vec3 wp,n,c;varying float k,depth;`+noise+`
void main(){
 vec3 nn=normalize(n);vec3 sun=normalize(vec3(-.56,.81,-.30));float d=dot(nn,sun);
 float diffuse=k<.5?max(.0,d):max(.0,d)*.92+.08;
 if(k>2.5&&k<3.5) diffuse=.63+abs(d)*.25;
 vec3 clr=c*(.79+.37*diffuse);
 vec2 x=wp.xz;float detail=fbm(x*6.5);
 if(k<.5){
  float broad=fbm(x*.43),fine=ns(x*24.);
  clr*=.77+.23*broad+.12*detail+.08*fine;
  float specks=max(.0,ns(x*13.4)-.68)*.6;clr=mix(clr,vec3(.73,.59,.38),specks*(.82+ns(x*.4)*.4));
 }else if(k<3.5)clr*=.92+.19*fbm(x*4.2+wp.y);
 float mist=1.-exp(-max(depth-11.,0.)*.011);
 vec3 air=mix(vec3(.73,.80,.69),vec3(.63,.75,.82),smoothstep(20.,95.,depth));
 clr=mix(clr,air,mist*.74);
 gl_FragColor=vec4(clr,1.);
}`;
const skyV=`attribute vec2 pos;varying vec2 uv;void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}`;
const skyF=`precision highp float;varying vec2 uv;uniform vec3 right,up,forward;uniform float time,lens;`+noise+`
void main(){
 vec3 dir=normalize(forward+right*uv.x*1.7777778/lens+up*uv.y/lens);
 float dy=max(0.,dir.y);
 vec3 col=mix(vec3(.80,.89,.89),vec3(.27,.54,.74),pow(clamp(dy*2.3,0.,1.),.63));
 vec3 sun=normalize(vec3(-.61,.47,1.));
 col+=vec3(.22,.17,.082)*pow(max(0.,dot(dir,sun)),9.);
 if(dir.y>.02){
  vec2 q=vec2(atan(dir.x,dir.z)*4.65,dir.y*7.60)+vec2(time*.023+1.4,.77);
  float shape=fbm(q+vec2(1.,.6)),edge=fbm(q+vec2(.05,-.07));
  float a=smoothstep(.50,.63,shape)*smoothstep(.018,.13,dir.y);
  vec3 cloud=mix(vec3(.65,.76,.80),vec3(1.,.973,.875),smoothstep(.44,.72,edge+.054));
  col=mix(col,cloud,.83*a);
 }
 gl_FragColor=vec4(col,1.);
}`;
function shader(type,text){
 const j=gl.createShader(type);gl.shaderSource(j,text);gl.compileShader(j);
 if(!gl.getShaderParameter(j,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(j));return j;
}
function program(v,f){
 const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;
}
function buf(data){
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b;
}
for(const mode of ['wide','command']){
 const im=new Image;im.onload=()=>{images[mode]=im;dirty=true;};im.src='./grass-'+mode+'.webp';
}
let meshP,skyP,fieldBuf,propBuf,quad;
if(gl){
 try{meshP=program(vert,frag);skyP=program(skyV,skyF);fieldBuf=buf(fieldVerts);propBuf=buf(propVerts);quad=buf([-1,-1,1,-1,-1,1,1,1]);}
 catch(e){console.error('WebGL initialization:',e);live=false;}
}

const set=(p,n,v)=>gl.uniform3fv(gl.getUniformLocation(p,n),v);
function attr(p,name,n,stride,start){
 const l=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,stride,start);
}
function basis(x,command=false){
 const blend=Number(command),eye=[x,3.55-.14*blend,-9.4+.62*blend];
 const forward=norm(sub([.22,2.32-.09*blend,13],eye)),right=norm(cross([0,1,0],forward));
 return{eye,forward,right,up:cross(forward,right),lens:1.82+.24*blend};
}
function drawWorld(b,time){
 gl.viewport(0,0,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.useProgram(skyP);gl.bindBuffer(gl.ARRAY_BUFFER,quad);attr(skyP,'pos',2,0,0);
 for(const n of ['forward','right','up'])set(skyP,n,b[n]);
 gl.uniform1f(gl.getUniformLocation(skyP,'time'),time);gl.uniform1f(gl.getUniformLocation(skyP,'lens'),b.lens);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(meshP);
 for(const n of ['eye','forward','right','up'])set(meshP,n,b[n]);
 gl.uniform1f(gl.getUniformLocation(meshP,'lens'),b.lens);
 for(const [b2,len] of [[fieldBuf,fieldVerts.length],[propBuf,propVerts.length]]){
  gl.bindBuffer(gl.ARRAY_BUFFER,b2);
  for(const [name,n,start] of [['pos',3,0],['nor',3,12],['col',3,24],['kind',1,36]])attr(meshP,name,n,40,start);
  gl.drawArrays(gl.TRIANGLES,0,len/10);
 }
}
function project(b,pt){
 const d=sub(pt,b.eye),z=dot(d,b.forward),f=H*b.lens*.5/z;
 return {x:W/2+dot(d,b.right)*f,y:H/2-dot(d,b.up)*f,f};
}
function shadow(x,y,r){
 cx.save();cx.translate(x,y);cx.scale(1,.20);const g=cx.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#131c16a0');g.addColorStop(.45,'#19241c69');g.addColorStop(1,'#18251700');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r,0,6.29);cx.fill();cx.restore();
}
const place=[
 ['enemy',.6,7.0,3.58],['hero',-2.38,-.36,2.55],['white',2.90,-.15,2.37],
];
function sprite(key,x,y,h){
 const im=images[key];if(!im)return;
 if(key==='hero'){
  const sc=h/286;cx.drawImage(im,0,0,300,376,x-150*sc,y-326*sc,300*sc,376*sc);
 }else if(key==='white'){
  const sc=h/277;cx.drawImage(im,x-117*sc,y-288*sc,234*sc,310*sc);
 }else{
  const sc=h/660;cx.drawImage(im,x-im.naturalWidth/2*sc,y-664*sc,im.naturalWidth*sc,im.naturalHeight*sc);
 }
}
function drawActors(b){
 for(const [key,x,z,height] of place){
  const s=project(b,[x,patch(x,z)+.03,z]);
  shadow(s.x,s.y,Math.max(22,s.f*.66));
  sprite(key,s.x,s.y,s.f*height);
 }
}
let worldReady=!!meshP;
function paint(now){
 if(moving){const t=(now-moveFrom)/2800;current=Math.sin(Math.min(1,t)*Math.PI*2)*.94;if(t>=1){moving=false;current=0;$('move').setAttribute('aria-pressed','false');}dirty=true;}
 if(dirty){
  const b=basis(current,close);
  cx.clearRect(0,0,W,H);world.hidden=!live||!worldReady;overlay.hidden=live&&!worldReady&&!close;movie.hidden=!live||worldReady||close;
  if(live&&worldReady){drawWorld(b,now/1000);if(actors)drawActors(b);}
  else if(live&&close&&images.command){cx.drawImage(images.command,0,0,W,H);if(actors)drawActors(b);}
  else if(!live&&images.flat){
   cx.drawImage(images.flat,61,0,902,507,0,0,W,H);
   if(actors){for(const [key,x,y,h] of [['enemy',389,276,165],['hero',250,365,181],['white',574,394,173]]){shadow(x,y,h*.24);sprite(key,x,y,h);}}
  }
  dirty=false;
 }
 requestAnimationFrame(paint);
}
function choose(on){
 live=on;$('live').setAttribute('aria-pressed',String(live));$('flat').setAttribute('aria-pressed',String(!live));$('tag').textContent=live?(close?'3D背景・コマンド視点':(worldReady?'3D背景・行動視点':'3D背景・映像版')):'今の一枚絵';$('move').disabled=!live;
 $('command').disabled=!live;
 $('command').setAttribute('aria-pressed',String(live&&close));
 $('characters').disabled=live&&!worldReady&&!close;
 $('status').textContent=live&&!worldReady?'この環境では同じ3Dシーンをレンダリングした素材を表示します。':'';
 if(!worldReady){movie.controls=live;updateMovieControl();}
 if(!live){current=0;moving=false;movie.pause();$('move').setAttribute('aria-pressed','false');}
 dirty=true;
}
function updateMovieControl(){
 if(worldReady)return;
 if(close){$('move').textContent='行動視点を試す';$('move').setAttribute('aria-pressed','false');return;}
 const started=movie.currentTime>0&&!movie.ended;
 $('move').textContent=movie.paused?(started?'カメラ移動を再開':'カメラ移動を再生'):'カメラ移動を一時停止';
 $('move').setAttribute('aria-pressed',String(!movie.paused));
}
for(const n of ['play','pause','ended'])movie.addEventListener(n,updateMovieControl);
movie.addEventListener('error',()=>{if(live&&!worldReady)$('status').textContent='3D映像を読み込めませんでした。「今の一枚絵」に切り替えられます。';});
$('live').onclick=()=>choose(true);$('flat').onclick=()=>choose(false);
$('command').onclick=()=>{if(!live)return;close=!close;moving=false;current=0;movie.pause();if(close)movie.currentTime=0;choose(true);};
$('move').onclick=()=>{
 if(!live)return;
 if(close){close=false;choose(true);}
 if(!worldReady){if(movie.paused){if(movie.ended)movie.currentTime=0;movie.play().catch(()=>{$('status').textContent='下の動画の再生ボタンを押してください。';});}else movie.pause();return;}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){current=current===0?.94:0;dirty=true;return;}
 moving=!moving;moveFrom=performance.now();if(!moving){current=0;dirty=true;}$('move').setAttribute('aria-pressed',String(moving));
};
$('characters').onclick=()=>{actors=!actors;$('characters').setAttribute('aria-pressed',String(actors));dirty=true;};
choose(true);requestAnimationFrame(paint);
