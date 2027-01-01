import * as T from '../../assets/three.mjs';
import {HAIR_MASKS} from './hair-masks.mjs?v=lakeUniqueCast1';
import {addTravellerKit} from './traveller-kit.mjs?v=lakeUniqueCast1';
// Resident wardrobes: dye existing garment colors, preserving painted features and skin.
export const WARDROBES=Object.freeze({
 'fuujin-hermit':{asset:'fisher-indigo',shirt:[72,87,121],dye:[132,127,101],pants:[98,86,76],trousers:[86,88,75],hair:[181,177,164]},
 'earth-potter':{asset:'fisher-indigo',shirt:[111,109,82],dye:[145,110,78],pants:[108,85,63],trousers:[80,77,70],hair:[98,86,70]},
 'earth-clay-worker':{asset:'dyer-rust',shirt:[150,88,72],dye:[139,109,80],pants:[63,44,35],trousers:[89,76,65],hair:[52,43,37]},
 'earth-potter-child':{asset:'shore-boy',shirt:[57,108,112],dye:[170,123,71],pants:[54,43,37],trousers:[82,92,68],hair:[77,59,44]},
 'wind-traveler':{asset:'fisher-indigo',shirt:[72,87,121],dye:[90,111,82],pants:[98,86,76],trousers:[104,85,65],hair:[96,94,87],travellerKit:true},
 'wind-bridge-keeper':{asset:'fisher-indigo',shirt:[111,109,82],dye:[82,102,131],pants:[108,85,63],trousers:[95,76,62],hair:[76,70,62]},
 'east-port-villager':{asset:'fisher-indigo',shirt:[111,109,82],dye:[97,122,110],pants:[108,85,63],trousers:[99,83,74],hair:[117,111,99]},
 'earth-tea-guest':{asset:'dyer-rust',shirt:[150,88,72],dye:[126,91,71],pants:[63,44,35],trousers:[98,103,119],hair:[93,84,69]},
 'earth-inn-guest':{asset:'fisher-indigo',shirt:[72,87,121],dye:[87,128,99],pants:[98,86,76],trousers:[124,103,83],hair:[82,76,62]},
 'wind-indoor-guest':{asset:'dyer-rust',shirt:[150,88,72],dye:[111,114,137],pants:[63,44,35],trousers:[89,80,59],hair:[66,51,47]},
 'woodwork-home-daughter':{asset:'errand-girl',shirt:[196,142,82],dye:[113,147,85],pants:[68,57,48],trousers:[79,83,70],hair:[68,56,39]},
 'woodwork-home-woman':{asset:'dyer-rust',shirt:[150,88,72],dye:[118,98,134],pants:[63,44,35],trousers:[80,72,84],hair:[87,77,62]},
 'woodwork-goods-customer':{asset:'dyer-rust',shirt:[150,88,72],dye:[153,118,75],pants:[63,44,35],trousers:[88,74,62],hair:[59,50,35]},
 'woodwork-inn-traveller':{asset:'fisher-indigo',shirt:[72,87,121],dye:[103,125,134],pants:[98,86,76],trousers:[89,74,68],hair:[77,62,46]},
 'woodwork-stockkeeper':{asset:'dyer-rust',shirt:[150,88,72],dye:[127,104,76],pants:[63,44,35],trousers:[77,81,67],hair:[72,64,53]},
 'woodwork-master':{asset:'fisher-indigo',shirt:[72,87,121],dye:[125,91,61],pants:[98,86,76],trousers:[82,76,66],hair:[110,105,97]},
 'woodwork-forester':{asset:'fisher-indigo',shirt:[72,87,121],dye:[108,94,62],pants:[98,86,76],trousers:[80,73,58],hair:[88,77,63]},
 'woodwork-villager':{asset:'dyer-rust',shirt:[150,88,72],dye:[105,123,84],pants:[63,44,35],trousers:[90,79,63],hair:[57,51,40]},
 'woodwork-apprentice':{asset:'fisher-indigo',shirt:[72,87,121],dye:[135,105,74],pants:[98,86,76],trousers:[79,87,74],hair:[56,44,37]},
 'east-port-kite-boy':{asset:'shore-boy',shirt:[57, 108, 112],dye:[166, 92, 68],pants:[54, 43, 37],trousers:[72, 74, 86],hair:[44, 38, 31]},
 'east-port-kite-girl':{asset:'errand-girl',shirt:[196, 142, 82],dye:[94, 135, 137],pants:[68, 57, 48],trousers:[84, 68, 71],hair:[46, 47, 45]},
 'east-port-sailor':{asset:'fisher-indigo',shirt:[72, 87, 121],dye:[136, 97, 58],pants:[98, 86, 76],trousers:[82, 91, 82],hair:[55, 50, 42]},
 'east-port-weaver':{asset:'dyer-rust',shirt:[150, 88, 72],dye:[82, 123, 142],pants:[63, 44, 35],trousers:[95, 83, 64],hair:[84, 77, 68]},
 'east-port-resident-a':{asset:'errand-girl',shirt:[196, 142, 82],dye:[170, 126, 157],pants:[68, 57, 48],trousers:[70, 79, 81],hair:[70, 47, 32]},
 'east-port-resident-b':{asset:'dyer-rust',shirt:[150, 88, 72],dye:[99, 126, 72],pants:[63, 44, 35],trousers:[83, 72, 84],hair:[87, 79, 69]},
 'east-port-resident-c':{asset:'dyer-rust',shirt:[150, 88, 72],dye:[127, 80, 103],pants:[63, 44, 35],trousers:[80, 85, 59],hair:[112, 103, 92]},
 'east-port-resident-d':{asset:'errand-girl',shirt:[196, 142, 82],dye:[133, 114, 67],pants:[68, 57, 48],trousers:[76, 89, 110],hair:[41, 38, 35]},
 'east-port-resident-e':{asset:'shore-boy',shirt:[57, 108, 112],dye:[97, 127, 154],pants:[54, 43, 37],trousers:[86, 60, 62],hair:[78, 64, 50]},
 'east-port-resident-f':{asset:'dyer-rust',shirt:[150, 88, 72],dye:[153, 129, 86],pants:[63, 44, 35],trousers:[80, 62, 45],hair:[63, 59, 50]},
 'east-port-resident-ship':{asset:'shore-boy',shirt:[57, 108, 112],dye:[78, 121, 85],pants:[54, 43, 37],trousers:[72, 68, 85],hair:[57, 47, 32]},
 'east-port-resident-shop':{asset:'dyer-rust',shirt:[150, 88, 72],dye:[155, 97, 93],pants:[63, 44, 35],trousers:[71, 88, 84],hair:[48, 43, 40]},
 'east-port-resident-inn':{asset:'fisher-indigo',shirt:[72, 87, 121],dye:[109, 109, 142],pants:[98, 86, 76],trousers:[80, 91, 63],hair:[84, 64, 47]},

 'bridge-pinwheel-child':{asset:'shore-boy',shirt:[57,108,112],dye:[120,78,91],pants:[54,43,37],trousers:[83,72,62],hair:[54,42,35]},
 'bridge-cloth-woman':{asset:'dyer-rust',shirt:[150,88,72],dye:[94,123,97],pants:[63,44,35],trousers:[70,78,69],hair:[60,47,40]},
 'bridge-rope-worker':{asset:'fisher-indigo',shirt:[72,87,121],dye:[113,108,68],pants:[98,86,76],trousers:[88,74,62],hair:[64,56,46]},
 'bridge-keeper-son':{asset:'shore-boy',shirt:[57,108,112],dye:[61,110,124],pants:[54,43,37],trousers:[70,75,61],hair:[73,46,27]},
 'bridge-home-a-daughter':{asset:'errand-girl',shirt:[196,142,82],dye:[171,113,101],pants:[68,57,48],trousers:[70,82,92],hair:[55,45,36]},
 'bridge-home-b-weaver':{asset:'dyer-rust',shirt:[150,88,72],dye:[120,109,150],pants:[63,44,35],trousers:[79,67,60],hair:[107,98,78]},
 'bridge-shop-customer':{asset:'dyer-rust',shirt:[150,88,72],dye:[171,137,90],pants:[63,44,35],trousers:[83,91,71],hair:[73,56,41]},
 'bridge-inn-guest':{asset:'fisher-indigo',shirt:[72,87,121],dye:[118,104,145],pants:[98,86,76],trousers:[110,90,80],hair:[87,72,55]},

 'farm-daughter':{asset:'errand-girl',shirt:[196,142,82],dye:[93,126,71],pants:[68,57,48],trousers:[90,82,57],hair:[98,64,39]},
 'weaver':{asset:'dyer-rust',shirt:[150,88,72],dye:[82,99,139],pants:[63,44,35],trousers:[73,70,78],hair:[121,119,112]},
 'fisher-son':{asset:'shore-boy',shirt:[57,108,112],dye:[158,117,66],pants:[54,43,37],trousers:[83,85,77],hair:[85,59,39]},
 'tea-guest':{asset:'dyer-rust',shirt:[150,88,72],dye:[160,123,66],pants:[63,44,35],trousers:[78,67,96],hair:[34,36,37]},
 'inn-traveller':{asset:'fisher-indigo',travellerKit:true,shirt:[72,87,121],dye:[135,75,71],pants:[98,86,76],trousers:[130,112,81],hair:[74,51,35]}
});
// Only the lake inn and Earth story traveller are deliberately the same
// character. All other reused rigs receive a distinct authored wardrobe.
const outdoorOverrides=Object.freeze({potter:'earth-potter','clay-worker':'earth-clay-worker','potter-child':'earth-potter-child','wind-traveler':'wind-traveler','wind-bridge-keeper':'wind-bridge-keeper','east-port-villager':'east-port-villager'});
export function outdoorWardrobeId(person){return outdoorOverrides[person.id]??person.wardrobe??person.id;}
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
 geometry.setAttribute('wardrobeRest',new T.BufferAttribute(geometry.attributes.position.array.slice(),3));
 m.vertexShader='attribute vec3 wardrobeRest; attribute float wardrobeHair; varying float hairCoverage; varying vec3 residentPosition;\n'+m.vertexShader.replace('normalToCamera=normalize(normalMatrix*normal);','hairCoverage=wardrobeHair; residentPosition=wardrobeRest; normalToCamera=normalize(normalMatrix*normal);');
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
    ${style.travellerKit?`
    // Cloth gaiters leave the sandal and knee free, with overlap at the calf.
    float wraps=smoothstep(.049,.068,h)*(1.-smoothstep(.234,.25,h));
    float band=sin(h*240.)*.037;
    vec3 kyahan=vec3(.43,.40,.32)*(grey/.78)+band;
    changed=mix(changed,kyahan,wraps);`:''}
    baseTone=pow(clamp(changed,0.,1.),vec3(2.2));
    float faceLight=`);
 m.needsUpdate=true;
 if(style.travellerKit)addTravellerKit(actor,geometry);
 return actor;
}
