import * as T from '../../../../game/assets/three.mjs';
import {HAIR_MASKS} from './hair-masks.mjs?v=lakeUniqueCast1';
import {addTravellerKit} from './traveller-kit.mjs?v=lakeUniqueCast1';
// Resident wardrobes: dye existing garment colors, preserving painted features and skin.
export const WARDROBES=Object.freeze({
 'farm-daughter':{asset:'errand-girl',shirt:[196,142,82],dye:[93,126,71],pants:[68,57,48],trousers:[90,82,57],hair:[98,64,39]},
 'weaver':{asset:'dyer-rust',shirt:[150,88,72],dye:[82,99,139],pants:[63,44,35],trousers:[73,70,78],hair:[121,119,112]},
 'fisher-son':{asset:'shore-boy',shirt:[57,108,112],dye:[158,117,66],pants:[54,43,37],trousers:[83,85,77],hair:[85,59,39]},
 'tea-guest':{asset:'dyer-rust',shirt:[150,88,72],dye:[160,123,66],pants:[63,44,35],trousers:[78,67,96],hair:[34,36,37]},
 'inn-traveller':{asset:'fisher-indigo',shirt:[72,87,121],dye:[135,75,71],pants:[98,86,76],trousers:[130,112,81],hair:[74,51,35]}
});
export function hairMaskFor(asset,count){
 const entry=HAIR_MASKS[asset];
 if(!entry||entry.vertices!==count)throw new Error('Hair mask must match the adopted vertex order: '+asset);
 const bytes=Uint8Array.from(atob(entry.bits),c=>c.charCodeAt(0));
 return Float32Array.from({length:count},(_,i)=>(bytes[i>>3]>>(i&7))&1);
}
const vec=c=>'vec3('+c.map(v=>(v/255).toFixed(6)).join(',')+')';
export function fitWardrobe(actor,geometry,id){
 const style=WARDROBES[id];if(!style)return actor;
 const m=actor.children[0].material;
 const height=geometry.boundingBox.max.y;
 geometry.setAttribute('wardrobeHair',new T.BufferAttribute(hairMaskFor(style.asset,geometry.attributes.position.count),1));
 m.vertexShader='attribute float wardrobeHair; varying float hairCoverage; varying vec3 residentPosition;\n'+m.vertexShader.replace('normalToCamera=normalize(normalMatrix*normal);','hairCoverage=wardrobeHair; residentPosition=position; normalToCamera=normalize(normalMatrix*normal);');
 m.fragmentShader='varying float hairCoverage; varying vec3 residentPosition;\n'+m.fragmentShader.replace('float faceLight=',`
    // Keep the source's painted shading; isolate dyes by their original color and body region.
    vec3 c=pow(max(baseTone,vec3(0.)),vec3(1./2.2));
    float h=residentPosition.y/${height.toFixed(6)};
    vec3 source=${vec(style.shirt)}, dye=${vec(style.dye)};
    float shirt=(1.-smoothstep(.075,.25,length(c-source)))*smoothstep(.29,.37,h)*(1.-smoothstep(.76,.82,h));
    float grey=dot(c,vec3(.299,.587,.114)), sourceLum=dot(source,vec3(.299,.587,.114));
    vec3 colored=clamp(dye*(.38+.62*grey/sourceLum),0.,1.);
    vec3 lower=${vec(style.pants)}, lowerDye=${vec(style.trousers)};
    float pants=(1.-smoothstep(.085,.23,length(c-lower)))*smoothstep(.22,.29,h)*(1.-smoothstep(.46,.51,h));
    vec3 pantColor=clamp(lowerDye*(.37+.63*grey/dot(lower,vec3(.299,.587,.114))),0.,1.);
    vec3 changed=mix(mix(c,pantColor,pants),colored,shirt);
    // The hair mask follows the connected crown, fringe and nape, including
    // welded UV seams; eyes and brows remain separate components.
    float hair=smoothstep(.08,.65,hairCoverage)*max(1.-smoothstep(.40,.58,grey),smoothstep(.932,.950,h));
    vec3 hairTone=clamp(${vec(style.hair)}*(.62+min(grey,.32)*2.45),0.,1.);
    changed=mix(changed,hairTone,hair);
    ${id==='inn-traveller'?`
    // Cloth gaiters leave the sandal and knee free, with overlap at the calf.
    float wraps=smoothstep(.049,.068,h)*(1.-smoothstep(.234,.25,h));
    float band=sin(h*240.)*.037;
    vec3 kyahan=vec3(.43,.40,.32)*(grey/.78)+band;
    changed=mix(changed,kyahan,wraps);`:''}
    baseTone=pow(clamp(changed,0.,1.),vec3(2.2));
    float faceLight=`);
 m.needsUpdate=true;
 if(id==='inn-traveller')addTravellerKit(actor,geometry);
 return actor;
}
