import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const target=process.env.HOZUKI_TEST_URL||'http://127.0.0.1:8765/prototypes/current/dist/hozuki-study/';
const url=new URL(target);url.searchParams.set('qa','1');
const photos='test-results';
await mkdir(photos,{recursive:true});
for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 if(process.env.HOZUKI_TEST_ENGINE&&process.env.HOZUKI_TEST_ENGINE!==name)continue;
 const browser=await engine.launch();
 try{
  for(const [orientation,viewport] of [['portrait',{width:393,height:852}],['landscape',{width:852,height:393}]]){
   const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:3,reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   try{
    await page.goto(url.href);
    await page.locator('#loading').waitFor({state:'hidden'});
    // Probe actual painted pixels at each start position, not loading URLs.
    // Read back a screenshot of the composited view, not the canvas backing store.
    const readPhoto=async()=>{
     const png=(await page.locator('.viewport').screenshot({scale:'css'})).toString('base64');
     return page.evaluate(async png=>{
      const [{project,W,H},{map,CAM,X,Z,floor},{RESIDENT_LAYOUT}]=await Promise.all(['../corner/render.mjs','./model.mjs','./residents.mjs'].map(url=>import(new URL(url,location.href))));
      const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
      const c=Object.assign(document.createElement('canvas'),{width:img.width,height:img.height});
      const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
      const rgb=g.getImageData(0,0,c.width,c.height).data;
      const {zoom,left,top,scale}=JSON.parse(document.getElementById('actors').dataset.camera);
      const projectFeet=(u,v)=>project(CAM,X(u),floor(u,v)+.012,Z(v));
      const colors=[
       (r,g,b)=>b>g+9&&b>r+21&&r>70&&g>75, // blue hair
       (r,g,b)=>r>147&&g>98&&g<b*1.77&&r>g+7&&g>b+8, // warm pale head
       (r,g,b)=>r>120&&r>g+28&&g>b+20&&b<130, // yellow sash or sleeves
       (r,g,b)=>r>70&&r<174&&r>g+12&&b>=g&&r>b+7, // plum robe
      ];
      return [map.spawn,...RESIDENT_LAYOUT.map(s=>s.route[0])].map(([u,v],who)=>{
       const [x,y]=projectFeet(u,v),x0=Math.round((x-left/scale)*zoom/W*(c.width-2))+1,y0=Math.round((y-top/scale)*zoom/H*(c.height-2))+1;
       let count=0,blue=0;
       const pixelsPerScreen=c.width/W,l=Math.max(0,Math.floor(x0-13*pixelsPerScreen)),r=Math.min(c.width,Math.ceil(x0+13*pixelsPerScreen));
       const t=Math.max(0,Math.floor(y0-58*c.height/H)),b=Math.min(c.height,y0);
       for(let y=t;y<b;y++)for(let x=l;x<r;x++){const i=4*(y*c.width+x);if(colors[who](rgb[i],rgb[i+1],rgb[i+2]))count++;if(colors[0](rgb[i],rgb[i+1],rgb[i+2]))blue++;}
       return {count,blue};
      });
     },png);
    };
    const camera=JSON.parse(await page.locator('#actors[data-camera]').getAttribute('data-camera'));
    const expected=Math.max(34,Math.min(72,viewport.width*.101,viewport.height*.112));
    assert.ok(Math.abs(camera.heroCss-expected)<.7,JSON.stringify(camera));
    let cast;
    for(let i=0;i<8;i++){cast=await readPhoto();if(cast.every(({count})=>count>=7))break;}
    assert.ok(cast.every(({count})=>count>=7),JSON.stringify(cast));
    assert.ok(cast[1].blue<cast[0].blue/3,'Hizuki hair must not appear on the chief: '+JSON.stringify(cast));
    await page.locator('.viewport').screenshot({path:`${photos}/hozuki-${name}-${orientation}.png`});
    await page.getByText('道案内',{exact:true}).click();
    await page.getByRole('button',{name:'里長のいる辻へ'}).click();
    await page.getByRole('button',{name:'里長と話す'}).click({timeout:12000});
    assert.match(await page.locator('dialog[open]').innerText(),/おお、緋月/u);
    assert.deepEqual(errors,[]);console.log(name,orientation,JSON.stringify(cast));
   }finally{await page.close();}
  }
 }finally{await browser.close();}
}
