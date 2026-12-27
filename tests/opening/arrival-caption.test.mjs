import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createArrivalCaption,areaCaptionName,ARRIVAL_CAPTION_MS} from '../../game/arrival-caption.mjs';

test('a location arrival is shown briefly, expires, and a subsequent arrival replaces rather than extends it',()=>{
 const element={hidden:true,textContent:''},timers=new Map();let clock=0,order=0;
 const caption=createArrivalCaption(element,{write:(el,name)=>el.textContent=name,schedule:(f,ms)=>{timers.set(++order,{f,at:clock+ms});return order;},cancel:id=>timers.delete(id)});
 function tick(ms){clock+=ms;for(const [id,{f,at}] of [...timers])if(at<=clock){timers.delete(id);f();}}
 assert.equal(element.hidden,true);
 caption.show('鏡の祠');assert.equal(element.hidden,false);assert.equal(element.textContent,'鏡の祠');
 tick(ARRIVAL_CAPTION_MS-10);assert.equal(element.hidden,false);
 caption.show('北東の大陸・山裾');tick(10);assert.equal(element.hidden,false);assert.equal(element.textContent,'北東の大陸・山裾');
 tick(ARRIVAL_CAPTION_MS);assert.equal(element.hidden,true);
 caption.show('湖畔の村');caption.hide();assert.equal(element.hidden,true);assert.equal(timers.size,0);
});

test('destination labels name the actual map or lake subarea, not the route description',()=>{
 assert.equal(areaCaptionName('valley',{}),'沢音の家（鏡の祠）');
 assert.equal(areaCaptionName('field',{}),'北東の大陸・山裾');
 assert.equal(areaCaptionName('lake',{x:0,z:0}),'湖畔の村');
 assert.equal(areaCaptionName('lake',{x:20,z:0}),'湖の対岸');
 assert.equal(areaCaptionName('lake',{x:-25,z:0}),'蛟の淵');
 assert.equal(areaCaptionName('lake',{x:-17,z:0}),'沢の古道');
 assert.equal(areaCaptionName('tenyo',{}),'天妖の社');
 assert.equal(areaCaptionName('clay',{}),'粘土の洞窟');
});

test('outdoor and indoor screens keep only the menu controls and trigger shared arrival caption timing',async()=>{
 const [html,app,rooms,css]=await Promise.all(['index.html','app.mjs','lake-rooms.mjs','style.css'].map(f=>readFile(new URL('../../game/'+f,import.meta.url),'utf8')));
 assert.doesNotMatch(html,/id="region-name"/);
 assert.match(html,/<div id="buttons" class="touch-dock">\s*<button id="hero-status-button"/);
 assert.match(html,/<h1>鬼哭の花契り<\/h1>/);
 assert.match(html,/id="route-label"[^>]*hidden/);
 assert.doesNotMatch(app,/\$\('region-name'\)|c\.route\.caption/);
 assert.match(app,/function endOpening\(\)[\s\S]*?showAreaArrival\(\)/);
 assert.match(app,/if\(t>=duration\)\{[^}]*showAreaArrival\(\)/);
 assert.match(app,/onClose:\(id,portal\)=>\{[\s\S]*?showAreaArrival\(\)/);
 assert.match(app,/if\(boatFrame\.done\)\{[^}]*showAreaArrival\(\)/);
 assert.match(rooms,/presented:\(failed=false\)=>\{[\s\S]*?arrivalCaption\.show\(label\)/);
 assert.match(rooms,/arrivalCaption\.hide\(\)/);
 assert.match(css,/#game>header\s*\{justify-content:flex-end/);
});
