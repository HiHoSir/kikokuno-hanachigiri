import {bambooProfile} from './springs-bamboo.mjs?v=bamboo1';
import * as springs from './springs-form.mjs?v=springs1';
import * as citadel from './citadel-form.mjs?v=citadel1';
import * as highland from './highland-form.mjs?v=cape-walk1';
import * as island from './small-island-form.mjs?v=island-study1';
import * as cape from './cape-form.mjs?v=field-cape1';
const SMALL={
 id:'island',region:island.STUDY_REGION,marks:island.islandMarks,roads:island.islandRoads,bridge:island.islandBridge,
 props:island.islandProps,coast:island.islandCoast,waters:island.islandWater,heightAt:island.islandHeightAt,
 pigment:island.islandPigment,obstacle:island.islandObstacle,start:'studyBeach',goal:'studyShelf',reset:'砂浜から'
};
const CAPE={...cape,id:'cape',start:'capeStart',goal:'capeView',reset:'岬の入口から'};
export function studyProfile(){
 const params=new URLSearchParams(globalThis.location?.search??'');
 if(params.get('field')==='springs')return params.get('grove')==='bamboo'?bambooProfile:springs;
 if(params.get('field')==='citadel')return citadel;
 return params.get('field')==='cape'?(params.get('extent')==='highland'?{...CAPE,...highland,goal:'capeHigh'}:CAPE):params.get('island')==='study'?SMALL:null;
}
