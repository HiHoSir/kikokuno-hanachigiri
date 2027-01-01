import {bridgeVillagePrecinct} from './wind-village-layout.mjs?v=villageLife1';
import {windBridgeAt,windTerrain,toWindAtlas,inWindRegion} from './wind-field-model.mjs?v=villageLife1';
import {FUUJIN_HERMITAGE} from './inner-detours.mjs?v=hermitCoastEncounter1';
import {setRubyText} from './furigana.mjs?v=firstAwakening1';

export const ARRIVAL_CAPTION_MS=2350;
const areaNames={
 valley:'沢音の家（鏡の祠）',field:'北東の大陸・山裾',world:'北東の大陸・フィールド',
 lake:'湖畔の村',island:'花霞野・フィールド',tenyo:'天妖の社',
 earth:'土鈴の里',clay:'粘土の洞窟',earthland:'山の向こうの大地',windfield:'風鳴き橋への道','bridge-village':'橋守の村','east-port':'橋守の村・東側','woodwork-village':'木工の集落','forest-dungeon':'雫森の奥','forest-sanctum':'御神木の神域'
};
export function areaCaptionName(zone,point={}){
 if(zone==='world'&&Number.isFinite(point.x)&&Number.isFinite(point.z)){
  const atlas=toWindAtlas(point),east=inWindRegion(point);
  // The named northern headland ends at its existing rocky shoulder.
  const {x0,x1,z0,z1}=FUUJIN_HERMITAGE.regionBounds,near=atlas.x>=x0&&atlas.x<=x1&&atlas.z>=z0&&atlas.z<z1;
  if(!near&&!east)return areaNames.world;
  if(east&&windBridgeAt(atlas))return '風鳴き橋';
  const t=windTerrain(atlas.x,atlas.z);
  if(t.region==='preserved'&&t.kind==='land')return near?FUUJIN_HERMITAGE.regionName:areaNames.world;
  if(east)return areaCaptionName('windfield',atlas);
 }
 if(zone==='windfield'&&Number.isFinite(point.x)&&Number.isFinite(point.z)){if(windBridgeAt(point))return '風鳴き橋';const t=windTerrain(point.x,point.z);if(t.region==='inner-islet')return '潮継ぎの小島';if(t.region==='wind')return '空鏡島';if(t.outlineIsland==='forest')return '雫森の島';}
 if(zone==='lake'){
  if(point.x>17)return '湖の対岸';
  if(point.x<-24)return '蛟の淵';
  if(point.x<-16.4&&point.z<4&&point.z>-13)return '沢の古道';
 }
 return areaNames[zone]??'';
}
// Only an actual arrival calls show. No frame-by-frame refresh or persistent
// map title; a later arrival replaces the previous toast and its timer.
export function createArrivalCaption(element,{write=setRubyText,schedule=setTimeout,cancel=clearTimeout}={}){
 let timer=null;
 const hide=()=>{
  if(timer!==null)cancel(timer);
  timer=null;element.hidden=true;
 };
 return {
  hide,
  show(name){
   hide();
   if(!name)return;
   write(element,name);element.hidden=false;
   timer=schedule(()=>{timer=null;element.hidden=true;},ARRIVAL_CAPTION_MS);
  }
 };
}

