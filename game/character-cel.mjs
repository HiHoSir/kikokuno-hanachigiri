import * as T from './assets/three.mjs';
import {actorLightProfile} from './contact-light.mjs';

const SUN = new T.Vector3(-12,18,13).normalize();
export function celTone(n){
 return n>=.67?1.16:n>=.24?.99:n>=-.07?.77:.61;
}
// Opaque color is unchanged. The alpha channel of the offscreen ink pass
// tags the occupied pixels so depth transitions do not draw lines on actors.
export const ACTOR_ALPHA=.32;
export const heroBattleFill=active=>active?.72:0;
// A screen-door dissolve keeps only frontmost lit geometry. Alpha blending every
// polygon would expose the model's inside and break the ink pass's actor mask.
const revealCode=`
  if(actorReveal < 1. && fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029))) >= actorReveal) discard;
`;
let paint;
function paintMaterial(eyeMap,surfaceMap){
 const eyeVertex=eyeMap?'attribute vec3 eyeProjection; varying vec3 eyeSample;':'';
 const eyeFragment=eyeMap?'uniform sampler2D eyeMap; varying vec3 eyeSample;':'';
 const eyePaint=eyeMap?`
    vec2 uvEye=eyeSample.xy;
    float edgeEye=min(min(uvEye.x,1.-uvEye.x),min(uvEye.y,1.-uvEye.y));
    if(edgeEye>0. && eyeSample.z>.065){
     vec4 detail=texture2D(eyeMap,uvEye);
     float distEye=abs(eyeSample.z-(.065+detail.a*.2));
     float blendEye=step(.008,detail.a)*smoothstep(0.,.105,edgeEye)*(1.-smoothstep(.016,.042,distEye));
     baseTone=mix(baseTone,detail.rgb,blendEye);
    }`:'';

 return new T.ShaderMaterial({
  vertexColors:!surfaceMap,side:T.DoubleSide,toneMapped:false,uniforms:{environmentGrade:{value:new T.Vector3(1,1,1)},worldSun:{value:SUN},actorReveal:{value:1},battleFill:{value:0},...(eyeMap?{eyeMap:{value:eyeMap}}:{}),...(surfaceMap?{surfaceMap:{value:surfaceMap}}:{})},
  vertexShader:`
    varying vec3 normalToCamera,colorBase;
    ${eyeVertex}
    ${surfaceMap?'varying vec2 surfaceUV;':''}
    void main(){
     ${eyeMap?'eyeSample=eyeProjection;':''}
     ${surfaceMap?'surfaceUV=uv; colorBase=vec3(1.);':'colorBase=color;'}
     normalToCamera=normalize(normalMatrix*normal);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }
  `,
  fragmentShader:`
   uniform vec3 worldSun; uniform vec3 environmentGrade; uniform float actorReveal; uniform float battleFill; varying vec3 normalToCamera,colorBase;
   ${eyeFragment}
   ${surfaceMap?'uniform sampler2D surfaceMap; varying vec2 surfaceUV;':''}
   void main(){
    ${revealCode}
    vec3 n=normalize(normalToCamera)*(gl_FrontFacing?1.:-1.);
    float d=dot(n,normalize(mat3(viewMatrix)*worldSun));
    float l=.61+.16*smoothstep(-.085,-.055,d)+.22*smoothstep(.225,.255,d)+.17*smoothstep(.655,.685,d);
    vec3 bias=mix(vec3(.96,.965,1.03),vec3(1.035,1.013,.97),smoothstep(.68,1.04,l));
    vec3 baseTone=${surfaceMap?'texture2D(surfaceMap,surfaceUV).rgb':'colorBase'};
    ${eyePaint}
    float faceLight=smoothstep(-.12,.78,n.z);
    float isSkin=smoothstep(.08,.25,baseTone.r-baseTone.b)*smoothstep(.42,.65,baseTone.g);
    float fill=battleFill*faceLight;
    l=mix(l,max(l,.91),fill);
    bias=mix(bias,vec3(1.022,.995,.97),fill);
    baseTone=mix(baseTone,baseTone*vec3(1.06,.988,.952),fill*isSkin);
    gl_FragColor=vec4(baseTone*l*bias*environmentGrade,${ACTOR_ALPHA});
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 });
}

export function celActor(geometry,formId,soft=false,eyeMap=null,surfaceMap=null){
 const group=new T.Group();
 const surface=new T.Mesh(geometry,soft?new T.MeshLambertMaterial({vertexColors:!surfaceMap,map:surfaceMap,side:T.DoubleSide}):(eyeMap||surfaceMap)?paintMaterial(eyeMap,surfaceMap):(paint??=paintMaterial()));
 if(eyeMap)surface.userData.eyeMap=eyeMap;
 surface.userData.inkForm=formId;surface.userData.characterCel=true;
 if(!soft)surface.onBeforeRender=(_renderer,scene)=>{
  surface.material.uniforms.environmentGrade.value.fromArray(actorLightProfile(scene?.userData?.actorEnvironment));
  surface.material.uniforms.actorReveal.value=surface.userData.reveal??1;
  surface.material.uniforms.battleFill.value=heroBattleFill(surface.userData.heroInBattle);
  surface.material.uniformsNeedUpdate=true;
 };
 group.add(surface);
 return group;
}

export function celSprite(map){
 const m=new T.SpriteMaterial({map,alphaTest:.34,toneMapped:false});
 const revealUniform=m.userData.revealUniform={value:1};
 const grade=m.userData.environmentGrade={value:new T.Vector3(1,1,1)};
 m.onBeforeCompile=shader=>{
  shader.uniforms.actorReveal=revealUniform;shader.uniforms.environmentGrade=grade;
  shader.fragmentShader='uniform float actorReveal; uniform vec3 environmentGrade;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
  #include <map_fragment>
  ${revealCode}
  float l=dot(diffuseColor.rgb,vec3(.27,.57,.16));
  float band=floor(l*11.+.46)/11.;
  diffuseColor.rgb=max(vec3(0.),diffuseColor.rgb+vec3((band-l)*.61))*environmentGrade;
  `).replace('#include <opaque_fragment>',`
   #include <opaque_fragment>
   gl_FragColor.a=${ACTOR_ALPHA};
  `);
 };
 return m;
}
