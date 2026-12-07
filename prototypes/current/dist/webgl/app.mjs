import {screenMove,bindPad} from '../movement.mjs?v=8pad';
import {onHeightChange} from '../height.mjs';
import {makePlayer,step,route,specs,setDeck,houses,postCenters,railCenters} from './route.mjs?v=contact';
import {cell, walkSpeed, facingFor, poseFor, hizukiAtlas} from './hizuki.mjs?v=c2field';
import {cameras,cameraName} from './camera.mjs';
const cvs=document.getElementById('scene'),tag=document.getElementById('tag'), status=document.getElementById('status');
const toggle=document.getElementById('toon'), cameraButton=document.getElementById('camera');
const urlParams=new URLSearchParams(location.search);
const high=urlParams.get('height')!=='standard';
setDeck(high?'high':'standard');
onHeightChange(value=>{
 const next=new URL(location.href);
 next.searchParams.set('height',value?'high':'standard');
 next.searchParams.delete('autoplay');
 location.assign(next);
});
const HEIGHT=specs.height;
const LEVEL=HEIGHT-2.2;
let camera='angled',toon=false;
function syncButtons(){
 toggle.setAttribute('aria-pressed',String(toon));
 toggle.textContent=toon?'トゥーン：入':'トゥーン：切';
 cameraButton.setAttribute('aria-pressed',String(camera==='angled'));
 cameraButton.textContent='視点：'+cameraName(camera);
}
const otherCamera=()=>camera==='angled'?'front':'angled';
const gl=cvs.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
if(!gl){
 const still=document.getElementById('fallback');
 function show(){
  syncButtons();
  still.src=high
  ? '../preview/high-'+(camera==='angled'?(toon?'toon':'bridge'):(toon?'front-toon':'front'))+'.jpg'
  : 'assets/'+(camera==='angled'?'angled-':'')+'toon-'+(toon?'on':'off')+'.jpg';
  still.alt='渡り廊下の緋月（'+cameraName(camera)+'）';
 }
 cvs.hidden=true;still.hidden=true;
 const history=document.createElement('details'),caption=document.createElement('summary');caption.textContent='旧スプライト時代の比較画像を見る';history.append(caption);still.before(history);history.append(still);history.addEventListener('toggle',()=>{still.hidden=!history.open;});document.querySelector('.control-deck').hidden=true;tag.textContent='静止画比較';
 status.textContent='WebGLを起動できません。新しい緋月で歩ける互換描画もあります。';
 const compatibility=document.createElement('a');compatibility.href='../corner/';compatibility.textContent='軒下の路地（新しい緋月・互換描画）';history.before(compatibility);
 document.querySelectorAll('[data-dir],#replay,#compare,#reset').forEach(b=>b.disabled=true);
 toggle.onclick=()=>{toon=!toon;show()};
 cameraButton.onclick=()=>{camera=otherCamera();show()};
 show();
}else{
const W=cvs.width,H=cvs.height,S=63,OY=355+LEVEL*34;
const vs=`attribute vec3 pos;attribute vec4 dye;attribute vec2 uv;varying vec4 c;varying vec2 tex;varying vec3 pt;
uniform vec3 cameraRight,cameraUp,cameraDepth;
void main(){pt=pos;c=dye;tex=uv;gl_Position=vec4(dot(pos,cameraRight)*${(S*2/W).toFixed(8)},${(1-2*OY/H).toFixed(8)}+dot(pos,cameraUp)*${(S*2/H).toFixed(8)},-dot(pos,cameraDepth)*.056,1.0);}`;
const fs=`precision mediump float;varying vec4 c;varying vec2 tex;varying vec3 pt;uniform sampler2D img;uniform int mode;uniform vec4 rect;uniform bool toon;
float hash(vec3 p){return fract(sin(dot(p,vec3(14.311,71.141,39.177)))*4375.54);}
void main(){
 if(mode==2){vec4 rgba=texture2D(img,rect.xy+tex*rect.zw);if(rgba.a<.54)discard;gl_FragColor=rgba;return;}
 if(mode==3){gl_FragColor=c;return;}
 vec3 tone=c.rgb;
 if(c.a<.5){vec3 grains=texture2D(img,fract(pt.xz/6.1)).rgb;vec3 old=vec3(.62,.57,.35);tone+= (grains-old)*.32;}
 else{
 float noise=(hash(floor(pt*vec3(46.,46.,46.)))-.5)*.091;
 float grain=noise + (hash(floor(pt*9.+1.))-0.5)*.04;
 if(toon && c.a>1.5){
   float b= c.a<2.5 ? .82 : (c.a<3.5 ? 1.0 : 1.12);
   tone=mix(tone,tone*b,.80);
   grain*=.34;
 }
 tone+=grain;
 }
 gl_FragColor=vec4(clamp(tone,0.,1.),1.);
}`;
function shader(k,s){let a=gl.createShader(k);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));return a}
const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
const loc={};for(const n of ['pos','dye','uv']){loc[n]=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(loc[n]);}for(const n of ['mode','rect','img','toon','cameraRight','cameraUp','cameraDepth'])loc[n]=gl.getUniformLocation(prog,n);
const load=(url,linear=false)=>new Promise((resolve,reject)=>{let im=new Image;im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,linear?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,linear?gl.LINEAR:gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);resolve({t,w:im.width,h:im.height})};im.onerror=reject;im.src=url});
const [ground,tree,hizuki]=await Promise.all([load('assets/ground.jpg',true),load('assets/tree.webp',true),load(hizukiAtlas)]);
const verts=[], inks={front:[],angled:[]};let cel=false;const uv4=[[0,0],[1,0],[1,1],[0,1]];
const shade=(c,k)=>[Math.min(1,c[0]*k),Math.min(1,c[1]*k),Math.min(1,c[2]*k),c[3]??1];
let seed=534;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
function color(hex,t=1){const s=parseInt(hex,16);return [(s>>16)/255,(s>>8&255)/255,(s&255)/255,t]}
const woods=color('916343'),woodDark=color('624532'),stone=color('86877a'),mortar=color('535f55'),earth=color('b7a479',0),turf=color('929760',0),roof=color('4e6b69'),trim=color('587978'),paper=color('e5cf9d'),plaster=color('dbca9d');
function quad(p,c,out=verts){for(const i of [0,1,2,0,2,3])out.push(...p[i],...c,...uv4[i]);}
const band=(c,b)=>cel ? [...c.slice(0,3),b] : c;
function top(x0,x1,z0,z1,y,c){quad([[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],band(c,4))}
function line3(a,b,width,c=color('263632')){
 // Fixed-pixel ribbon projected on the camera plane, with a small depth bias.
 const delta=b.map((v,i)=>v-a[i]);
 for(const [key,{right,up,depth}] of Object.entries(cameras)){
  const dx=delta.reduce((sum,v,i)=>sum+v*right[i],0)*S;
  const dy=delta.reduce((sum,v,i)=>sum+v*up[i],0)*S;
  const n=Math.hypot(dx,dy);
  if(n<.01)continue;
  const u=dy/n*width/2/S,v=-dx/n*width/2/S;
  const q=(p,m)=>p.map((xyz,i)=>xyz+(right[i]*u+up[i]*v)*m+.017*depth[i]);
  quad([q(a,-1),q(b,-1),q(b,1),q(a,1)],c,inks[key]);
 }
}
function box(x0,x1,y0,y1,z0,z1,c){
 top(x0,x1,z0,z1,y1,shade(c,1.07));
 quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],band(shade(c,.83),3));
 quad([[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[x1,y0,z0]],band(shade(c,.68),2));
 quad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],band(shade(c,.74),2));
 quad([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],band(shade(c,.92),3));
}
function bed(x0,x1,z0,z1,y){box(x0,x1,-.16,y,z0,z1,mortar);top(x0,x1,z0,z1,y+.002,turf)}
// Ground, lane, both stone terraces, and the stair's upper landing.
top(-8.4,8.4,-9.32,6.9,-.024,turf);top(-2.27,2.27,-9.32,6.0,0,earth);
 top(-2.23,2.23,-.62,1.59,.002,shade(earth,.79));
bed(-8.2,-2.27,-5.95,2.77,HEIGHT);bed(2.27,8.2,-5.95,3.18,HEIGHT);bed(4.38,8.2,3.17,5.05,HEIGHT);
top(-6.7,-2.30,.24,1.79,HEIGHT+.006,earth);top(2.30,6.75,.24,1.79,HEIGHT+.006,earth);top(4.49,5.20,1.69,4.96,HEIGHT+.007,earth);
function masonry(axis,line,a,b,h){
 const rows=7, rh=h/rows;
 for(let row=0;row<rows;row++){let t=a;
 while(t<b-.055){
  let u=Math.min(b,t+.50+rnd()*.49-(t===a&&row%2?.27:0));let j=.022+rnd()*.024;let c=shade(stone,.75+rnd()*.30);
  if(axis==='x')box(line-j,line+j,row*rh+.012,(row+1)*rh-.026,t+.018,u-.019,c);
  else box(t+.018,u-.019,row*rh+.012,(row+1)*rh-.026,line-j,line+j,c);t=u;
 }}
}
cel=true;
masonry('x',-2.275,-5.91,2.77,HEIGHT);masonry('x',2.275,-5.91,3.17,HEIGHT);masonry('z',2.77,-8.13,-2.28,HEIGHT);masonry('z',3.17,2.28,4.37,HEIGHT);masonry('z',5.05,4.40,8.12,HEIGHT);
function coping(axis,line,a,b,y){for(let t=a;t<b-.07;t+=.58){let u=Math.min(b,t+.542);let c=shade(stone,1.04+rnd()*.14);if(axis==='x')box(line-.12,line+.11,y-.08,y+.06,t,u,c);else box(t,u,y-.08,y+.06,line-.08,line+.10,c)}}
coping('x',-2.27,-5.8,.01,HEIGHT);coping('x',-2.27,1.99,2.77,HEIGHT);coping('x',2.27,-5.8,.01,HEIGHT);coping('x',2.27,1.99,3.12,HEIGHT);coping('z',2.77,-8.04,-2.4,HEIGHT);coping('z',5.05,4.42,8.06,HEIGHT);
for(const [x0,x1,z] of [[-8.1,-2.29,2.83],[2.29,4.37,3.175],[4.39,8.1,5.11]]){
 line3([x0,HEIGHT+.02,z],[x1,HEIGHT+.02,z],2.3);
}
for(const x of [-2.28,2.28])for(const [a,b] of [[-5.85,0],[1.99,x<0?2.78:3.13]]){
 line3([x,HEIGHT+.05,a],[x,HEIGHT+.05,b],1.9);
}
for(let i=0;i<12;i++){let x=1.68+.225*i,h=HEIGHT*(i+1)/12;box(x,x+.224,0,h,3.19,4.55,shade(stone,1.07+rnd()*.11));box(x-.017,x+.026,h-.029,h+.009,3.18,4.56,shade(stone,1.17));line3([x-.01,h,4.557],[x+.223,h,4.557],1.7,color('394941'));}
const z0=.12,z1=1.91,y=HEIGHT;
for(let i=0;i<25;i++){const x=-2.51+i*.201;box(x,x+.193,y-.115,y,z0,z1,shade(woods,.94+rnd()*.22));}
for(const z of railCenters){
 box(-2.54,2.54,1.94+LEVEL,2.116+LEVEL,z-.115,z+.11,woodDark);
 for(let i=0;i<7;i++){const x=-2.48+i*.825;box(x-.05,x+.05,2.12+LEVEL,2.98+LEVEL,z-.061,z+.061,woods);box(x-.077,x+.077,2.953+LEVEL,3.004+LEVEL,z-.081,z+.081,shade(woods,1.14))}
 box(-2.57,2.57,2.79+LEVEL,2.914+LEVEL,z-.07,z+.07,woods);
 box(-2.5,2.5,2.42+LEVEL,2.50+LEVEL,z-.045,z+.045,shade(woods,.91));
}
for(const [x,z] of postCenters){
 box(x-.195,x+.195,0,.26,z-.17,z+.17,stone);box(x-.108,x+.108,.24,2.0+LEVEL,z-.105,z+.105,woodDark);
}
const timberInk=color('45352f');
for(const z of [.24,1.85]){
 line3([-2.56,2.918+LEVEL,z],[2.56,2.918+LEVEL,z],2.1,timberInk);
 line3([-2.56,1.955+LEVEL,z],[2.56,1.955+LEVEL,z],2.4,timberInk);
 for(const x of [-2.49,2.48])line3([x,2.116+LEVEL,z],[x,2.98+LEVEL,z],1.8,timberInk);
}
function house(x,z,w,l,style=0){
 const y=HEIGHT+.01, x0=x-w/2,x1=x+w/2,z0=z-l/2,z1=z+l/2;
 box(x0-.06,x1+.06,y,y+.16,z0-.05,z1+.07,stone);
 box(x0,x1,y+.16,y+1.57,z0,z1,plaster);
 for(const dx of [x0,x0+w*.26,x0+w*.74,x1])box(dx-.035,dx+.035,y+.17,y+1.53,z1+.002,z1+.047,woodDark);
 for(const h of [.23,.92,1.47])box(x0-.035,x1+.035,y+h,y+h+.055,z1,z1+.045,woodDark);
 for(const dx of [x-.34,x+.04]){box(dx,dx+.31,y+.2,y+1.44,z1+.05,z1+.068,woodDark);
  box(dx+.031,dx+.282,y+.43,y+1.35,z1+.068,z1+.08,style?color('c9ab78'):paper);
  for(let k=1;k<4;k++)box(dx+k*.07,dx+k*.07+.016,y+.42,y+1.35,z1+.079,z1+.089,woods);
  for(let k=1;k<4;k++)box(dx+.027,dx+.284,y+.43+k*.217,y+.445+k*.217,z1+.08,z1+.093,woods);
 }
 const hi=y+2.38,low=y+1.55,za=z0-.31,zb=z1+.36,xa=x0-.29,xb=x1+.29;
 const roofInk=color('263b3b');
 line3([xa,hi+.075,z],[xb,hi+.075,z],2.5,roofInk);
 line3([xa,low-.06,zb+.015],[xb,low-.06,zb+.015],2.6,roofInk);
 for(const x of [xa,xb])line3([x,hi+.025,z],[x,low,zb],2.0,roofInk);
 line3([x0,y+.20,z1+.049],[x1,y+.20,z1+.049],1.7,timberInk);
 for(const [za2,zb2,h0,h1,ratio] of [[za,z,low,hi,.74],[z,zb,hi,low,1.11]]){
  quad([[xa,h0,za2],[xb,h0,za2],[xb,h1,zb2],[xa,h1,zb2]],band(shade(roof,ratio),ratio>1?4:2));
  for(let k=1;k<=9;k++){const f=k/10,zz=za2+(zb2-za2)*f,h=h0+(h1-h0)*f;
   quad([[xa,h+.009,zz-.019],[xb,h+.009,zz-.019],[xb,h+.014,zz+.019],[xa,h+.014,zz+.019]],shade(trim,.83+f*.27))
  }
 }
 for(const xx of [xa,xb])quad([[xx,low,za],[xx,hi,z],[xx,low,zb],[xx,low,z]],shade(roof,.73));
 box(xa-.02,xb+.02,hi-.03,hi+.075,z-.057,z+.057,shade(trim,1.13));
 box(xa-.02,xb+.02,low-.07,low+.011,zb-.06,zb+.014,woodDark);
}
for(const record of houses)house(...record);
cel=false;
function lantern(x,z,y){
 box(x-.14,x+.14,y,y+.12,z-.13,z+.13,stone);
 box(x-.05,x+.05,y+.11,y+.72,z-.048,z+.048,shade(stone,1.09));
 box(x-.15,x+.15,y+.67,y+.94,z-.13,z+.13,woodDark);
 box(x-.10,x+.10,y+.71,y+.87,z+.128,z+.144,color('ffe0a2'));
 box(x-.21,x+.21,y+.94,y+1.01,z-.18,z+.18,stone);
}
lantern(-1.24,3.69,0);lantern(1.46,-1.99,0);lantern(-1.66,-4.12,0);lantern(-3.33,2.12,HEIGHT);lantern(3.34,2.50,HEIGHT);lantern(5.5,4.55,HEIGHT);
for(let i=0;i<37;i++){
 let z=-8.2+i*.385;let x=((i%3)-1)*.33+((i%2)?-.04:.2);let w=.25+rnd()*.27;
 box(x-w/2,x+w/2,.004,.012,z,z+.22+rnd()*.12,shade(stone,.99+rnd()*.19));
}
for(let i=0;i<65;i++){
 let side=rnd()>.5?1:-1;let z=-4.7+rnd()*10.9;
 let x=side*(1.7+rnd()*.46);if(side>0&&z>3.0&&z<4.65)continue;
 let s=.03+rnd()*.075;let c=i%4===0?color('c0aa6d'):color('778251');
 box(x-s,x+s,0,s*1.3,z-s,z+s,shade(c,.88+rnd()*.3));
}
function buffer(a,usage=gl.STATIC_DRAW){let v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),usage);return v}
const sceneBuf=buffer(verts), inkBuffers={front:buffer(inks.front),angled:buffer(inks.angled)}, dyn=gl.createBuffer();
function use(buf){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(loc.dye,4,gl.FLOAT,false,36,12);gl.vertexAttribPointer(loc.uv,2,gl.FLOAT,false,36,28)}
function sprite(t,x,y,z,sc,ax,ay,sx=0,st=0,sw=t.w,sh=t.h){
 const {right,up}=cameras[camera];
 const origin=[x,y,z];
 const p=(a,b)=>origin.map((v,i)=>v+sc*((a-ax)*right[i]+(ay-b)*up[i]));
 const out=[];
 quad([p(0,0),p(sw,0),p(sw,sh),p(0,sh)],[1,1,1,1],out);
 gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(out),gl.STREAM_DRAW);use(dyn);
 gl.uniform1i(loc.mode,2);gl.uniform4f(loc.rect,sx/t.w,st/t.h,sw/t.w,sh/t.h);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.drawArrays(gl.TRIANGLES,0,6)
}
let p=makePlayer(),auto=false,idx=1,facing=0,enabled=true;
let bridgeRun=false;
function setToon(v){toon=v;syncButtons();draw();}
function setCamera(k){camera=k;syncButtons();draw();}
function compare(run=true){keys.clear();held.clear();stopDrag();auto=false;bridgeRun=run;facing=6;p={...makePlayer(),x:run?2.65:0,y:HEIGHT,z:1.02,floor:run?'east':'bridge',dir:6};draw();}
function moveToward(x,z,dt){
 const d=Math.hypot(x-p.x,z-p.z);if(d<.001)return true;
 const amount=Math.min(walkSpeed*dt,d),dx=(x-p.x)/d,dz=(z-p.z)/d;
 for(let i=0,n=Math.ceil(amount/.025);i<n;i++)step(p,dx*amount/n,dz*amount/n);
 return false;
}
let drag=[0,0];
document.getElementById('virtualPad').setAttribute('aria-disabled','false');
const stopDrag=bindPad(document.getElementById('virtualPad'),(x,y)=>{if(x||y){auto=false;bridgeRun=false;}drag=[x,y];});
const keys=new Set(),held=new Map(), inputs={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
const statusFor=()=>p.floor==='bridge'?'上段｜渡り廊下':p.floor==='stair'?'石段｜上り下り':p.floor==='east'?'右の高台':p.floor==='west'?'左の高台':(p.z>.12&&p.z<1.91?'下段｜渡り廊下の真下':'下段｜石畳の路地');
function update(dt){
 p.moving=false;
 advance(dt);
 facing=facingFor(p.dir,facing);
}
function advance(dt){
 if(bridgeRun){if(moveToward(-2.65,1.02,dt))bridgeRun=false;return}
 if(auto&&idx<route.length){
  const [x,z]=route[idx];let d=Math.hypot(x-p.x,z-p.z);if(d<=.001){idx++;return}
  const amount=Math.min(walkSpeed*dt,d),dx=(x-p.x)/d,dz=(z-p.z)/d; for(let i=0,n=Math.ceil(amount/.025);i<n;i++)step(p,dx*amount/n,dz*amount/n);
 }else{
  const has=n=>keys.has(n)||[...held.values()].includes(n);
  const x=Number(has('right'))-Number(has('left')),y=Number(has('down'))-Number(has('up'));
  const [wx,wz]=screenMove(camera,...((drag[0]||drag[1])?drag:[x,y]));
  if(wx||wz){const a=walkSpeed*dt;for(let i=0,n=Math.max(1,Math.ceil(a/.025));i<n;i++)if(!step(p,wx*a/n,wz*a/n)){if(wx)step(p,wx*a/n,0);if(wz)step(p,0,wz*a/n)}}
 }
}
function draw(){
 gl.viewport(0,0,W,H);gl.clearColor(.119,.215,.199,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
 const {right,up,depth}=cameras[camera];
 gl.uniform3fv(loc.cameraRight,right);
 gl.uniform3fv(loc.cameraUp,up);
 gl.uniform3fv(loc.cameraDepth,depth);
 gl.uniform1i(loc.toon,Number(toon));gl.uniform1i(loc.mode,0);gl.bindTexture(gl.TEXTURE_2D,ground.t);use(sceneBuf);gl.drawArrays(gl.TRIANGLES,0,verts.length/9);
 if(toon){gl.uniform1i(loc.mode,3);use(inkBuffers[camera]);gl.drawArrays(gl.TRIANGLES,0,inks[camera].length/9);}
 sprite(tree,-6.70,HEIGHT+.01,-1.8,.00455,340,433);
 sprite(tree,6.68,HEIGHT+.01,-2.2,.0047,340,433);
 sprite(tree,-6.49,0,5.62,.006,340,433);
 sprite(tree,6.93,0,5.94,.0069,340,433);
 const feetY=p.floor==='stair'?Math.min(HEIGHT,Math.max(0,Math.ceil((p.x-1.68)/.225)*HEIGHT/12)):p.y;
 let sh=[];for(let i=0;i<28;i++){let a=i*Math.PI/14,b=a+Math.PI/14;for(const [x,z] of [[p.x,p.z],[p.x+.31*Math.cos(a),p.z+.22*Math.sin(a)],[p.x+.31*Math.cos(b),p.z+.22*Math.sin(b)]])sh.push(x, feetY+.017,z,.07,.095,.06,.28,0,0)}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sh),gl.STREAM_DRAW);use(dyn);gl.uniform1i(loc.mode,3);gl.drawArrays(gl.TRIANGLES,0,sh.length/9);gl.depthMask(true);gl.disable(gl.BLEND);
 const {row,col}=poseFor(facing,p.moving,p.distance);
 sprite(hizuki,p.x,feetY,p.z,.0264*cell.scale,cell.ax,cell.ay,col*cell.w,row*cell.h,cell.w,cell.h);
 const locText=statusFor();if(tag.textContent!==locText){tag.textContent=locText;status.textContent=locText;}
}
function reset(run=false){stopDrag();p=makePlayer();auto=run;bridgeRun=false;idx=1;facing=0;draw()}
for(const [ev,down] of [['keydown',true],['keyup',false]])addEventListener(ev,e=>{let k=inputs[e.key];if(k){e.preventDefault();if(down){auto=false;bridgeRun=false;keys.add(k)}else keys.delete(k)}});
for(const n of ['blur','visibilitychange'])addEventListener(n,()=>{keys.clear();held.clear()});
document.getElementById('replay').onclick=()=>reset(true);
document.getElementById('reset').onclick=()=>reset(false);
toggle.onclick=()=>setToon(!toon);
cameraButton.onclick=()=>setCamera(otherCamera());
document.getElementById('compare').onclick=()=>compare(true);
window.lab={reset,frame(v,x=0,k='front'){enabled=false;compare(false);p.x=x;camera=k;setToon(v);return {...p}},render(t){enabled=false;reset(true);for(let frame=0;frame<Math.floor(t*90);frame++)update(1/90);draw();return {...p,idx,loc:statusFor()}},state:()=>({...p,auto,idx,toon,camera,facing,pose:poseFor(facing,p.moving,p.distance),bridgeRun}),tryRender(){draw()}};
let at=performance.now();
function tick(now){if(enabled){update(Math.min(.045,(now-at)/1000));draw()}at=now;requestAnimationFrame(tick)}
syncButtons();if(urlParams.has('autoplay'))reset(true);else { compare(false); bridgeRun=false; } requestAnimationFrame(tick);

}
