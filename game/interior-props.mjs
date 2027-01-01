import {isGoodsRoomInstance} from './room-service-kind.mjs?v=npcContext1';
import {renderTeaHouseProp} from './tea-house-props.mjs?v=npcContext1';
// Reusable furniture-scale still lifes. Dimensions are world metres, not
// fractions of rack width: fixtures are collision envelopes, not object scales.
// Only static primitives and the room's shared material families are used.
export function interiorPropProfile(zone='lake',instanceId=''){
 if(instanceId==='east-port-boatwright'||zone==='east-port')return 'shipwright';
 if(zone==='earth'||zone==='earthland')return 'pottery';
 if(zone==='bridge-village'||zone==='windfield'||String(instanceId).startsWith('bridge-'))return 'wind';
 if(zone==='shizukumori'||zone==='forest'||String(instanceId).includes('woodwork'))return 'woodcraft';
 return 'lake';
}
export function katanaDisplayDimensions(width){
 const overall=Math.min(1.02,width*.86);
 return {overall,sheath:overall*.74,hilt:overall*.22,guard:overall*.04,thickness:.037};
}
const profiles={
 lake:{wood:0x8e694b,cloth:0x597583,clay:0x9e7951,rope:0xc2a17b},
 pottery:{wood:0x986749,cloth:0x8d6654,clay:0xb4815a,rope:0xb79a72},
 wind:{wood:0x957e5b,cloth:0x677a93,clay:0xb09b70,rope:0xcdb382},
 shipwright:{wood:0x996b43,cloth:0xd2c9a8,clay:0x8a846c,rope:0xc59c68},
 woodcraft:{wood:0xa47c4d,cloth:0x76846b,clay:0x8e795f,rope:0xbda27c}
};
export function renderInteriorProp({type,X,Y,Z,W,D,plan,box,round,oval,smallOval,lathe,curve,surface,zone='lake',instanceId}){
 if(renderTeaHouseProp({type,X,Y,Z,W,D,plan,box,round,oval,smallOval,lathe,curve,surface,zone,instanceId}))return true;
 const profile=interiorPropProfile(zone,instanceId),p=profiles[profile];
 const isTool=isGoodsRoomInstance(instanceId);
 const m=(kind,color)=>surface(kind,color);
 const wood=m('wood',p.wood),dark=m('wood',0x594535),edge=m('wood',0xb3946a);
 const rope=m('fabric',p.rope),fabric=m('fabric',p.cloth),metal=m('metal',0x6e716d);
 const clay=m('clay',p.clay),rim=m('clay',0x544436),ink=m('wood',0x352f2b);
 // Positions are local to exact pre-authored plan fixture bounds.
 const B=(x,y,z,w,h,d,c,a=0)=>box(X+x,Y+y,Z+z,w,h,d,c,a);
 const R=(x,y,z,rx,h,rz,c)=>round(X+x,Y+y,Z+z,rx,h,rz,c);
 const O=(x,y,z,rx,ry,rz,c)=>oval(X+x,Y+y,Z+z,rx,ry,rz,c);
 const stand=(h=.38)=>{for(const a of [-1,1])for(const b of [-1,1])B(a*W*.39,h/2,b*D*.35,.055,h,.055,dark);B(0,h+.035,0,W,.07,D,wood);};
 const chest=(height=.32)=>{B(0,height*.5,0,W*.94,height,D*.91,wood);B(0,height,0,W,.06,D,edge);for(const a of [-1,1])B(a*W*.38,height*.52,D*.457,.036,height*.82,.025,dark);B(0,height*.72,D*.463,.08,.044,.025,metal);};
 const jar=(x,z,r,h,body=clay,y=0)=>{
  O(x,y+h*.43,z,r,h*.40,r,body);R(x,y+h*.79,z,r*.59,h*.23,r*.59,body);
  R(x,y+h*.93,z,r*.69,.038,r*.69,rim);R(x,y+h*.951,z,r*.52,.012,r*.52,ink);
 };
 const coil=(x,y,z,r,c=rope)=>{
  for(let i=0;i<3;i++)R(x,y+i*.028,z,r*(1-i*.08),.035,r*(1-i*.08),c);
  R(x,y+.09,z,r*.43,.012,r*.43,dark);
 };
 const bowl=(x,y,z,r,c=clay)=>{
  R(x,y+.025,z,r*.60,.044,r*.60,c);O(x,y+.06,z,r,.042,r,c);R(x,y+.092,z,r*.77,.012,r*.77,rim);
 };
 // Small signs of daily use stay on existing furniture surfaces. The
 // shared fixtures are also collision envelopes, so no floor obstacle is added.
 const foldedCloth=(x,y,z,w,d,color=0xd8c6a7)=>{
  B(x,y+.018,z,w,.036,d,m('fabric',color));
  B(x,y+.046,z,w*.92,.020,d*.93,m('fabric',0xe1d4bb));
  B(x+w*.27,y+.058,z,w*.11,.004,d*.88,m('fabric',0x92816d));
 };
 const teaCup=(x,y,z,r,color=0x657c7b)=>{
  R(x,y+.027,z,r,.054,r,m('clay',color));
  R(x,y+.057,z,r*.91,.009,r*.91,rim);
  R(x,y+.062,z,r*.72,.007,r*.72,m('clay',0x6c7856));
 };
 const repairSpool=(x,y,z,r)=>{
  R(x,y+.011,z,r,.022,r,edge);
  R(x,y+.050,z,r*.77,.056,r*.77,m('fabric',0xc1a37c));
  R(x,y+.086,z,r,.016,r,edge);
 };
 const shelf=(h)=>{B(0,h*.46,-D*.40,W*.96,h*.90,D*.15,dark);B(0,.10,0,W,.20,D,dark);for(const a of [-1,1])B(a*W*.46,(h+.20-.0325)/2,0,.075,h-.20-.0325,D*.974,wood);B(0,h,0,W,.065,D,edge);};
 switch(type){
 case 'sawane-kamado':{
  // Clay hearth has a true recessed stoke opening, stone footing and two
  // black iron pots, not a box with a flat black mark.
  const earth=m('earth',0xa78b68),darkEarth=m('earth',0x77604b),coal=m('clay',0x343332),iron=m('metal',0x43443e);
  B(0,.085,0,W,.17,D,m('stone',0x777161));
  B(0,.36,-D*.19,W,.47,D*.62,earth);
  for(const a of [-1,1])B(a*W*.37,.29,D*.24,W*.26,.44,D*.50,darkEarth);
  B(0,.51,D*.24,W*.55,.13,D*.50,earth);
  B(0,.62,0,W,.14,D,earth);
  B(0,.28,D*.055,W*.43,.32,.035,coal);
  B(0,.515,D*.495,W*.47,.055,.007,m('earth',0x574c41));
  B(0,.30,D*.494-W*.001,W*.055,.33,.012,m('earth',0x66584a));
  B(0,.12,D*.40,W*.43,.018,D*.12,m('clay',0x767166));
  for(let i=0;i<4;i++){B((i-1.5)*W*.09,.14+i*.011,D*.23,W*.12,.04,D*.24,m('wood',[0x5f4831,0x7a5a3f,0x463b31][i%3]),(i-.5)*.09);}
  for(const a of [-1,1]){
   const r=Math.min(W*.20,D*.32),x=a*W*.245;
   R(x,.697,0,r*1.13,.055,r*1.13,darkEarth);
   O(x,.81,0,r,.151,r,iron);R(x,.89,0,r*.94,.04,r*.94,iron);
   O(x,.928,0,r*.92,.048,r*.92,a<0?iron:wood);
   B(x,.987,0,.115,.045,.05,a<0?iron:dark);
   for(const b of [-1,1])B(x+b*r*.98,.82,0,.07,.033,.065,iron);
  }
  // A wooden ladle rests along the hearth edge; two pots retain different lids.
  B(-W*.02,.708,D*.37,W*.32,.025,.027,wood);
  O(-W*.19,.726,D*.37,.059,.022,.055,m('wood',0xbda27c));
  return true;
 }
 case 'sawane-jar':{
  const r=Math.min(W,D)*.44;jar(0,0,r,.61,m('clay',0x876746));
  R(0,.585,0,r*.49,.012,r*.49,m('clay',0x55736d));B(-r*.13,.64,0,r*1.35,.023,.028,wood,-.4);O(r*.51,.64,-.07,r*.25,.04,r*.23,m('wood',0xc4a479));
  // The kitchen's open timber rack stands above the water jar, within the
  // same footprint. Utensils have recognizable silhouettes and no new
  // obstacle, and a drying cloth adds a quiet sign of daily use.
  for(const side of [-1,1])B(side*W*.43,.72,-D*.38,.040,1.44,.055,dark);
  for(const h of [.86,1.31]){B(0,h,-D*.21,W*.94,.045,D*.48,edge);B(0,h+.10,-D*.42,W*.91,.16,.028,wood);}
  for(const side of [-1,1]){bowl(side*W*.26,.89,-D*.20,.069,m('clay',side<0?0xb69a73:0x7e9a88));}
  jar(-W*.21,-D*.22,.061,.20,m('clay',0x9a6e4d),1.34);
  B(W*.20,1.373,-D*.21,W*.23,.058,D*.29,m('fabric',0xcdbda1));
  B(W*.41,1.04,-D*.05,.07,.23,.017,m('fabric',0xaa9378));
  B(W*.41,.963,-D*.04,.068,.026,.018,m('fabric',0x725b49));
  return true;
 }
 case 'sawane-logs':{
  B(0,.045,0,W,.09,D,wood);for(const a of [-1,1])B(a*W*.44,.45,0,.048,.82,D*.91,dark);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const x=(i-1)*W*.27,y=.14+j*.13,rr=Math.min(W*.14,.075);
   O(x,y,0,rr,.062,D*.43,m('wood',[0x806247,0xa67b52,0x6f533a][(i+j)%3]));O(x,y,D*.40,rr*.84,.052,.022,m('wood',0xc3a477));
  }B(0,.80,-D*.43,W,.05,.065,dark);
  // Working hoe and straw broom, supported inside the rack's footprint.
  B(-W*.36,.54,-D*.28,.032,1.02,.032,m('wood',0xb18d59));
  B(-W*.36,.13,-D*.28,.14,.18,.035,m('metal',0x666961));
  B(W*.32,.60,D*.26,.027,1.02,.027,m('wood',0xb99868));
  for(let i=0;i<5;i++)B(W*.32+(i-2)*.018,.18,D*.26,.016,.28,.045,m('fabric',[0xc0a477,0xa58a5a,0xcab48b][i%3]));
  B(W*.32,.29,D*.26,.105,.036,.075,rope);
  return true;
 }
 case 'sawane-veg':{
  const r=Math.min(W,D)*.46;
  R(0,.058,0,r*.79,.09,r*.79,rope);O(0,.14,0,r,.08,r,rope);for(let j=0;j<3;j++)R(0,.10+j*.043,0,r*(.90+j*.035),.019,r*(.90+j*.035),dark);
  // Recognizably different harvest: white daikon with leaves, purple
  // eggplants with a green calyx, and earthy sweet-potato tubers.
  for(const x of [-.13,-.041]){
   O(x,.246,-.043,.044,.041,.113,m('clay',0xe6d7ad));
   for(let j=0;j<3;j++)O(x+(j-1)*.027,.29,-.136,.024,.025,.057,m('fabric',[0x61814e,0x91a66c,0x4f7042][j]));
  }
  for(const [x,z] of [[.084,-.052],[.152,.065]]){
   O(x,.245,z,.048,.049,.086,m('clay',0x655078));
   O(x,.281,z-.060,.038,.026,.038,m('fabric',0x657451));B(x,.309,z-.067,.016,.040,.018,wood);
  }
  for(const [x,z] of [[-.068,.125],[.042,.118]])O(x,.242,z,.068,.055,.046,m('clay',0x9d6744));
  return true;
 }
 case 'sawane-water-bucket':{
  const r=Math.min(W,D)*.425;
  // Join each stave at its inner tangent; the outer edge shows a fine
  // natural seam, rather than a second overlapping top face.
  const stave=2*Math.max(.01,r*.90-.021)*Math.tan(Math.PI/16);
  const band=2*Math.max(.01,r*.94-.0125)*Math.tan(Math.PI/16);
  R(0,.035,0,r*.87,.07,r*.87,m('wood',0x947a58));
  for(let i=0;i<16;i++){
   const a=2*Math.PI*i/16,rr=r*.90;
   B(Math.sin(a)*rr,.181,Math.cos(a)*rr,stave,.286,.042,m('wood',[0xb29569,0x9e8057,0xa98a60][i%3]),a);
  }
  // The water lies below the rim, surrounded by separate staves.
  R(0,.279,0,r*.77,.014,r*.77,m('clay',0x748e89));
  for(let i=0;i<16;i++){
   const a=2*Math.PI*i/16,rr=r*.94;
   for(const y of [.095,.264])B(Math.sin(a)*rr,y,Math.cos(a)*rr,band,.028,.025,dark,a);
  }
  for(const a of [-1,1])B(a*r*.81,.365,0,.042,.29,.065,wood);
  B(0,.50,0,r*1.83,.052,.055,m('wood',0xc3a175));return true;
 }
 case 'sawane-futon':{
  const fabricBase=m('fabric',0xddd0b4),quilt=m('fabric',X<0?0x8c9779:0x8a8f9d);
  B(0,.048,0,W,.096,D,fabricBase);B(W*.08,.112,0,W*.77,.064,D*.92,quilt);B(W*.10,.15,0,W*.72,.025,D*.86,m('fabric',X<0?0xa8ad94:0xa6abb8));
  B(-W*.34,.12,0,W*.23,.095,D*.78,m('fabric',0xe8dcc6));for(let i=0;i<4;i++)B(W*(.12+i*.10),.168,0,.013,.012,D*.81,m('fabric',X<0?0x8f9478:0x838991));
  B(-W*.22,.174,0,.085,.025,D*.84,m('fabric',0xc7bb9b));
  return true;
 }
 case 'sawane-cushion':{
  B(0,.038,0,W,.076,D,m('fabric',0x90756c));B(0,.079,0,W*.90,.015,D*.86,m('fabric',0xa58a7a));B(0,.09,0,.018,.009,D*.74,m('fabric',0x8e6f60));
  return true;
 }
 case 'sawane-table':{
  stand(.30);for(const a of [-1,1]){const x=a*W*.24;R(x,.368,-D*.04,.075,.09,.075,m('clay',0xcabb9b));R(x,.419,-D*.04,.057,.012,.057,m('clay',0x5b6847));}
  R(0,.375,D*.09,.13,.035,.13,dark);O(0,.48,D*.09,.11,.102,.10,m('metal',0x56534a));R(0,.59,D*.09,.075,.024,.075,metal);B(0,.622,D*.09,.07,.035,.04,dark);
  // Tapered pouring spout and a separate handle give the kettle a clear
  // silhouette even at normal exploration scale.
  O(.111,.493,D*.09,.067,.036,.029,metal);O(.163,.527,D*.09,.047,.027,.022,metal);
  B(-.12,.49,D*.09,.033,.12,.038,dark);B(-.105,.547,D*.09,.056,.028,.031,dark);B(-.105,.437,D*.09,.056,.027,.031,dark);
  const cloth=m('fabric',0xc2a98b);B(W*.33,.374,D*.29,.15,.019,.11,cloth);
  B(W*.33,.386,D*.29,.017,.008,.097,m('fabric',0xaa886b));return true;
 }
 case 'sawane-chest':{
  chest(.43);
  // A little folded cloth and sewing kit sit on the chest, not on the floor.
  B(-W*.17,.49,0,W*.38,.062,D*.45,m('fabric',0xc8b79a));
  B(W*.24,.505,D*.035,W*.35,.078,D*.36,m('wood',0x8b6c4e));
  B(W*.24,.55,D*.035,W*.36,.018,D*.37,edge);
  R(W*.20,.574,D*.035,.032,.028,.032,m('fabric',0x886c6b));return true;
 }
 case 'sawane-vase':{
  B(0,.24,0,W,.48,D,wood);jar(0,0,Math.min(W,D)*.27,.28,clay,.48);
  // Small sprigs brought inside in a familiar clay vessel.
  for(const [x,z,h] of [[-.043,.018,.22],[.03,-.028,.29],[.066,.03,.19]]){
   B(x,.74+h/2,z,.015,h,.015,m('wood',0x6c7750));
   O(x+.025,.75+h*.62,z,.038,.017,.021,m('fabric',0x6a8a59));
   O(x,.74+h,z,.038,.029,.035,m('fabric',0xd2a977));
  }
  return true;
 }
 case 'counter': case 'shelf': case 'display':{
  const h=type==='counter'?.88:type==='shelf'?1.40:.65;
  // Regionally appropriate, visibly stocked shelves, and open frontage.
  const mode=plan?.id==='woodwork-workshop'?'woodcraft':isTool?'tools':plan?.id==='tea'?'food':plan?.id==='gear'?'gear':profile==='pottery'?'pottery':'inn';
  if(type==='shelf'){
   for(const a of [-1,1])B(a*W*.46,h*.5,0,.06,h,D*.94,dark);
   B(0,h*.48,-D*.42,W*.92,h*.91,.045,wood);
   for(let i=0;i<3;i++){
    const y=.12+i*.48;B(0,y,0,W*.94,.052,D*.96,edge);
    const n=Math.max(2,Math.min(7,Math.floor(W/.19))),r=Math.min(D*.24,W/(n*2.7),.095);
    for(let j=0;j<n;j++){
     const x=(j+.5-n/2)*W*.88/n;
     if(mode==='woodcraft'){
      if(i===0){for(let k=0;k<3;k++)B(x,y+.055+k*.035,0,r*1.75,.028,D*.66,edge);}
      else if(i===1){B(x,y+.064,0,r*1.53,.062,D*.54,wood);B(x,y+.106,D*.04,r*.48,.028,D*.23,metal);}
      else{B(x,y+.047,-D*.04,r*.19,.021,D*.39,metal);B(x,y+.057,D*.21,r*.33,.035,D*.18,dark);}
     }else if(mode==='tools'&&i===1)coil(x,y+.045,0,r);
     else if((mode==='tools'||mode==='inn')&&i===2){B(x,y+.12,0,r*1.8,.14,r*1.5,m('fabric',[p.cloth,0xb2a38a,0x978375][j%3]));B(x,y+.196,0,.022,.012,r*1.5,rope);}
     else jar(x,0,r,.22+(j%3)*.025,m('clay',[p.clay,0xb8a47d,0x657d77][j%3]),y+.034);
    }
   }
   B(0,h,0,W,.055,D,edge);return true;
  }
  B(0,h*.49,0,W*.92,h*.88,D*.89,wood);
  B(0,.064,0,W*.96,.13,D*.96,dark);
  B(0,h,0,W,.075,D,edge);
  const panelCount=Math.max(2,Math.round(W/.42));
  for(let i=0;i<panelCount;i++){
   const x=(i+.5-panelCount/2)*W*.88/panelCount;
   B(x,h*.48,D*.44,W*.82/panelCount,h*.68,.032,dark);
   B(x,h*.47,D*.468,W*.72/panelCount,h*.53,.012,wood);
  }
  if(type==='counter'&&mode==='food'){
   const n=Math.max(2,Math.min(5,Math.floor(W/.46))),r=Math.min(.12,D*.25);
   for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*W*.84/n;
    bowl(x,h+.045,0,r,m('clay',0xd6c6a0));
    for(let j=0;j<3;j++)O(x+(j-1)*r*.50,h+.16,0,r*.30,.033,r*.30,m('clay',[0xc9a775,0xdac7aa,0x9ea47a][i%3]));
   }
  } else if(mode==='tools'){
   const r=Math.min(D*.24,W*.10,.09);coil(-W*.27,h+.045,0,r);jar(W*.24,0,r,.24,clay,h+.04);
   B(0,h+.09,0,W*.16,.08,D*.56,fabric);
  } else if(mode==='pottery'||type==='display'){
   const r=Math.min(W*.15,D*.27,.09);jar(-W*.21,0,r,.30,clay,h+.045);bowl(W*.21,h+.045,0,r,m('clay',0xc7ae8c));
  } else {
   B(W*.23,h+.07,0,Math.min(W*.23,.29),.06,D*.60,m('paper',0xcbb58d));
   R(-W*.23,h+.12,0,Math.min(W*.08,D*.20),.14,Math.min(W*.08,D*.20),clay);
  }
  return true;
 }
 case 'armory-swords':{
  shelf(1.45);
  const q=katanaDisplayDimensions(W),start=-q.overall/2;
  for(let i=0;i<3;i++){
   const h=.36+i*.38,body=m('wood',[0x34363b,0x7f4e37,0x51575c][i]),gold=m('metal',0xae9564);
   B(0,h,0,W*.92,.06,D*.84,edge);
   for(const a of [-1,1])B(a*q.overall*.27,h+.07,.005,.058,.095,.12,dark);
   B(start+q.sheath/2,h+.14,.01,q.sheath,.054,q.thickness,body);
   B(start+.025,h+.14,.01,.043,.057,.040,gold);
   B(start+q.sheath+q.guard/2,h+.14,.01,q.guard,.085,.078,gold);
   B(start+q.sheath+q.guard+q.hilt/2,h+.14,.01,q.hilt,.042,.033,ink);
   for(let j=0;j<5;j++)B(start+q.sheath+q.guard+q.hilt*(j+.5)/5,h+.14,.027,.015,.039,.011,rope);
  }
  return true;
 }
 case 'armory-armor':{
  shelf(1.56);
  for(let i=0;i<3;i++){
   const x=(i-1)*W*.30,k=m('metal',[0x694b39,0x43586b,0x49584a][i]),l=m('fabric',[0xab8c55,0xb0c0c3,0xa6aa80][i]);
   B(x,.26,0,.44,.11,.40,wood);B(x,.67,-.02,.28,.51,.23,k);
   for(let j=0;j<5;j++){B(x,.47+j*.087,.105,.33,.074,.035,k);for(let a of [-1,1])B(x+a*.1,.47+j*.087,.128,.021,.06,.015,l);}
   for(const a of [-1,1]){for(let j=0;j<3;j++)B(x+a*(.203+j*.015),.87-j*.09,0,.14,.076,.23,k,a*.04);
    B(x+a*.096,.375,.104,.17,.19,.15,k);}
   O(x,1.12,0,.158,.14,.145,k);B(x,1.025,.12,.27,.058,.09,l);
   for(const a of [-1,1]){B(x+a*.15,1.0,0,.04,.14,.22,k);B(x+a*.096,1.245,.09,.07,.035,.055,l);}
  }
  return true;
 }
 case 'armory-fitting':{
  stand(.37);
  for(let j=0;j<3;j++)for(let k=0;k<2;k++){
   const a=(j-1)*W*.29+(k-.5)*.13,tint=m('fabric',[0x79533c,0x526b82,0x687569][j]);
   B(a,.47,.015,.115,.055,.24,tint);
   for(let n=0;n<3;n++)B(a,.515,-.055+n*.07,.10,.04,.063,metal);
   for(const side of [-1,1])B(a+side*.047,.52,.0,.014,.04,.22,rope);
  }return true;
 }
 case 'shoe':{
  // Two straw sandals with distinct toe and heel, plus cloth thong.
  const r=Math.min(W*.19,.081),L=Math.min(D*.37,.145);
  for(const a of [-1,1]){
   const x=a*W*.25;
   O(x,.032,0,r,.025,L,rope);
   for(let n=0;n<4;n++)B(x,.054,(-.6+n*.36)*L,r*1.5,.014,.012,edge);
   for(const b of [-1,1])B(x+b*r*.32,.082+(b>0?.007:0),-L*.06,.035,.026,L*.99,fabric,b*.46);
   O(x,.088,-L*.52,.022,.018,.027,fabric);
  }return true;
 }
 case 'floatbox':{
  B(0,.045,0,W*.96,.09,D*.96,wood);
  for(const side of [-1,1]){B(side*(W*.48-.0175),.195,0,.035,.21,D*.96,wood);B(0,.195,side*(D*.48-.0175),W*.96-.07,.21,.035,wood);}
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=(i-1)*W*.27,z=(j-.5)*D*.42,r=Math.min(W*.09,D*.16);
   if(profile==='shipwright')coil(x,.14,z,r,rope);
   else{O(x,.17,z,r,r*.8,r,clay);R(x,.17+r*.77,z,r*.29,.024,r*.29,rope);}
  }return true;
 }
 case 'gearRack': case 'oars':{
  B(0,.10,0,W*.96,.15,D*.95,wood);
  for(const a of [-1,1])B(a*W*.42,.78,-D*.33,.045,1.47,.055,dark);
  B(0,.60,-D*.33,W*.90,.07,.065,wood);B(0,1.25,-D*.33,W*.90,.065,.06,wood);
  for(let i=0;i<3;i++){
   const x=(i-1)*W*.28,z=D*.06;
   B(x,.78,z,.044,1.36,.043,wood);
   if(profile==='shipwright'&&type==='gearRack'){
    B(x,.32,z,.11,.36,.055,edge);B(x,.97,z,.11,.045,.06,metal);
   }else{B(x,.27,z,.095,.37,.055,edge);O(x,.095,z,.048,.065,.026,wood);}
  }
  if(type==='gearRack')coil(0,.22,D*.27,Math.min(W*.19,D*.14));
  return true;
 }
 case 'net':{
  stand(.69);
  // A spread and knotted fishing net on a table, or sails under repair.
  if(profile==='shipwright'){
   B(0,.78,0,W*.84,.045,D*.73,fabric);
   for(let i=0;i<5;i++)B((i/4-.5)*W*.68,.81,0,.012,.012,D*.68,rope);
   coil(-W*.33,.82,-D*.22,Math.min(W*.10,D*.14));
  }else{
   B(0,.775,0,W*.86,.018,D*.83,dark);
   for(let i=0;i<11;i++)B((i/10-.5)*W*.81,.793,0,.012,.014,D*.81,rope);
   for(let j=0;j<8;j++)B(0,.805,(j/7-.5)*D*.8,W*.83,.014,.012,rope);
   for(let i=0;i<6;i++)O((i/5-.5)*W*.78,.835,-D*.36,.041,.038,.034,clay);
   for(let i=0;i<4;i++)O((i/3-.5)*W*.73,.83,D*.36,.025,.023,.023,metal);
  }return true;
 }
 case 'harvest': case 'basket':{
  const w=W*.9,d=D*.9;
  B(0,.035,0,w-.008,.07,d-.008,rope);
  for(const a of [-1,1]){B(a*(w*.5-.019),.16,0,.038,.20,d,rope);B(0,.16,a*(d*.5-.019),w-.076,.20,.038,rope);}
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
   const x=(i-1)*w*.27,z=(j-.5)*d*.45,r=Math.min(w*.115,d*.13);
   if(profile==='pottery')jar(x,z,r,.23,clay,.045);
   else if(profile==='wind'||profile==='shipwright'){B(x,.15,z,r*1.6,.10,r*1.75,m('paper',[0xa96b55,0xb6a25e,0xc8c1a5][i]));}
   else {O(x,.15,z,r,.11,r,m('clay',[0xbfae79,0x888551,0xb87a49][i]));O(x,.25,z,r*.41,.05,r*.4,m('fabric',0x668051));}
  }return true;
 }
 case 'woodwork-bench':{
  stand(.72);B(-W*.18,.80,0,W*.48,.055,D*.38,edge);B(W*.22,.80,-D*.16,.18,.075,.095,wood);B(W*.22,.847,-D*.16,.09,.025,.045,metal);B(W*.10,.797,D*.28,.35,.02,.035,metal);B(W*.28,.812,D*.28,.13,.048,.05,dark);
  for(let i=0;i<8;i++)B(-W*.25+i*.032,.797,D*.28,.045,.009,.022,edge,i*.18);return true;
 }
 case 'woodpile':{
  const n=3,w=Math.min(W*.255,.18),d=D*.82;
  for(let row=0;row<3;row++)for(let i=0;i<n-row;i++){
   const x=(i-(n-row-1)/2)*w;
   B(x,.08+row*.12,0,w*.91,.115,d,wood);
   B(x,.08+row*.12,d*.46,w*.87,.094,.03,edge);
  }return true;
 }
 case 'storageJar':{
  jar(0,0,Math.min(W,D)*.44,.59);return true;
 }
 case 'washTub':{
  const r=Math.min(W,D)*.45;
  R(0,.14,0,r,.28,r,wood);R(0,.283,0,r*.89,.018,r*.89,ink);
  for(const y of [.06,.24])R(0,y,0,r*1.025,.025,r*1.025,metal);
  for(let i=0;i<10;i++){const a=i*Math.PI/5;B(Math.cos(a)*r*.92,.18,Math.sin(a)*r*.92,.014,.18,.014,dark);}
  return true;
 }
 case 'table': case 'tea-table': case 'roundMeal': case 'bench':{
  if(type==='bench'){
   const h=.38;
   for(const a of [-1,1])B(W*.33*a,h*.5,0,.07,h,D*.70,dark);
   B(0,h,0,W,.07,D,wood);return true;
  }
  const h=.37;
  if(type==='roundMeal'){
   for(const a of [-1,1])for(const b of [-1,1])B(a*W*.22,.18,b*D*.23,.048,.36,.048,dark);
   R(0,h,0,W*.49,.065,D*.49,wood);
  }else stand(h);
  const r=Math.min(.10,D*.16,W*.13);
  if(isTool){
   for(let i=0;i<3;i++){
    const x=(i-1)*W*.27;
    O(x,h+.107,0,r,.052,r,m('fabric',[p.cloth,0xc2ad8a,0xa08b70][i]));
    B(x,h+.153,0,r*.88,.016,.024,rope);
    B(x,h+.17,0,.025,.025,.045,rope);
   }
   if(D>.45)coil(0,h+.075,-D*.27,r*.8);
  }else{
   bowl(-W*.22,h+.07,0,r,m('clay',0xd4c1a2));
   if(plan?.id==='tea')for(let j=0;j<3;j++)O(-W*.22+(j-1)*r*.5,h+.169,0,r*.29,.028,r*.28,m('clay',0xd2ae7b));
   const x=W*.23;R(x,h+.12,0,r*.7,.11,r*.7,clay);R(x,h+.18,0,r*.59,.012,r*.59,rim);
   if(type==='roundMeal')for(let j=0;j<2;j++)B(0,h+.075,D*(.25+j*.065),W*.28,.015,.015,wood);
   if(plan?.id==='inn'){
    // Guest rooms: fresh folded cloth set beside the tea bowl, not luggage.
    foldedCloth(W*.07,h+.07,D*.28,W*.28,D*.27);
   }
  }
  return true;
 }
 case 'lantern':{
  const q=Math.min(W,D),r=q*.38;
  B(0,.045,0,q*.94,.09,q*.94,dark);B(0,.14,0,q*.80,.10,q*.80,rim);
  B(0,.26,0,q*.70,.19,q*.70,m('paper',0xe3c58d));
  for(const a of [-1,1])for(const b of [-1,1])B(a*r,.26,b*r,.014,.21,.014,dark);
  B(0,.375,0,q*.94,.045,q*.94,wood);R(0,.413,0,q*.22,.04,q*.22,metal);
  return true;
 }
 case 'chest': case 'plainChest':{
  chest(.34);
  const top=.37;
  if(plan?.id==='cedar-home'){
   // A small sewing box and folded linen, where the family can reach them.
   foldedCloth(-W*.19,top,D*.05,W*.36,D*.53);
   B(W*.24,top+.035,-D*.06,W*.30,.07,D*.39,m('wood',0x7d5944));
   B(W*.24,top+.078,-D*.06,W*.32,.017,D*.42,edge);
   B(W*.24,top+.053,D*.144,.032,.024,.012,metal);
  }else if(plan?.id==='home'){
   // Fishing house / boatwright: spare twine and a net-mending shuttle.
   repairSpool(-W*.27,top,-D*.06,Math.min(W*.09,D*.16));
   repairSpool(-W*.06,top,D*.03,Math.min(W*.07,D*.13));
   B(W*.23,top+.011,-D*.08,W*.32,.022,.027,edge);
   O(W*.07,top+.011,-D*.08,.027,.011,.014,dark);
   O(W*.39,top+.011,-D*.08,.027,.011,.014,dark);
  }else if(plan?.id==='woodwork-workshop'||plan?.id==='woodwork-stock'){
   // Small wooden carpenter's square and marking awl on a storage lid.
   B(-W*.19,top+.014,-D*.06,W*.36,.028,.042,m('wood',0x9c8465));
   B(-W*.36,top+.014,D*.10,.042,.028,D*.34,m('wood',0x9c8465));
   B(W*.18,top+.02,D*.03,.13,.04,.035,dark);
   B(W*.29,top+.02,D*.03,.10,.012,.012,metal);
  }else if(plan?.id==='gear'){
   // Care kit rather than more stock: polishing cloth with an oil vessel.
   foldedCloth(-W*.18,top,0,W*.31,D*.43,0xa99a82);
   jar(W*.23,-D*.08,Math.min(.07,D*.14),.16,clay,top);
  }
  return true;
 }
 case 'kitchen': case 'hearth':{
  const high=type==='kitchen'?.42:.15;
  B(0,high*.5,0,W,high,D,m('stone',0x827367));
  B(0,high+.022,0,W*.76,.044,D*.78,ink);
  for(const a of [-1,1])B(a*W*.16,high+.06,0,W*.27,.06,.055,wood,a*.28);
  const r=Math.min(W*.19,D*.27,.19);
  O(0,high+.16,0,r,.115,r,metal);R(0,high+.257,0,r*.91,.05,r*.91,ink);
  O(0,high+.31,0,r*.92,.035,r*.92,metal);O(0,high+.37,0,.031,.03,.031,ink);
  for(const a of [-1,1])B(a*r*1.02,high+.15,0,.055,.04,.065,metal);
  if(type==='kitchen'){
   // Working edge of kamado: a ladle resting on the masonry and the pot's
   // spare wooden lid. The handle and bowl form one contiguous silhouette.
   B(-W*.28,high+.013,D*.29,W*.25,.026,.027,wood);
   O(-W*.39,high+.024,D*.29,Math.min(.065,W*.06),.024,.047,m('wood',0xc4a47c));
   R(W*.31,high+.014,D*.18,Math.min(.105,D*.17),.028,Math.min(.105,D*.17),edge);
   B(W*.31,high+.042,D*.18,.11,.028,.041,dark);
  }
  return true;
 }
 case 'grill':{
  if(isTool){
   // The same collision envelope houses a tool-shop stock bench, not a food grill.
   stand(.54);
   for(let i=0;i<3;i++){const x=(i-1)*W*.27,r=Math.min(W*.09,D*.16);coil(x,.62,-D*.20,r);B(x,.66,D*.10,r*1.7,.11,r*1.8,m('fabric',[p.cloth,0xbba585,0x9d8968][i]));B(x,.726,D*.10,.02,.012,r*1.76,rope);}
   return true;
  }
  B(0,.26,0,W,.52,D,m('stone',0x786252));
  B(0,.53,0,W*.89,.041,D*.84,ink);
  for(let i=0;i<7;i++)B((i-3)*W*.12,.57,0,.023,.024,D*.79,metal);
  for(let i=0;i<3;i++){
   const x=(i-1)*W*.24; B(x,.62,0,.018,.02,D*.7,edge);
   for(let j=0;j<3;j++)O(x,.647,(j-1)*D*.18,.054,.046,.054,m('clay',j===1?0xc6a175:0xe0c9a1));
  }return true;
 }
 case 'stove': case 'pot':{
  const r=Math.min(W,D)*.44;
  if(isTool){
   if(type==='pot')jar(0,0,r,.50);
   else{chest(.30);coil(0,.36,0,r*.80);}
   return true;
  }
  if(type==='stove'){R(0,.16,0,r,.32,r,m('stone',0x827260));B(0,.12,r*.87,r*.91,.13,.035,ink);}
  const h=type==='stove'?.36:.04;
  O(0,h+.14,0,r*.85,.14,r*.85,metal);R(0,h+.25,0,r*.8,.05,r*.8,ink);
  O(0,h+.28,0,r*.83,.055,r*.83,metal);O(0,h+.35,0,.035,.035,.035,ink);
  for(const a of [-1,1])B(a*r*.9,h+.17,0,r*.19,.04,.08,ink);
  return true;
 }
 case 'alcove':{
  B(0,.055,0,W,.11,D,wood);B(0,.72,-D*.37,W*.92,1.25,.04,m('plaster',0xc0b498));
  // Scroll and flower vase; no decorative objects outside the tokonoma.
  B(0,.82,-D*.31,W*.25,.82,.025,m('paper',0xd4c5a0));B(0,.42,-D*.28,W*.27,.035,.045,dark);
  for(let j=0;j<3;j++)B(-W*.06,.65+j*.11,-D*.279,.06,.07,.015,ink);
  const r=Math.min(D*.21,.085);jar(W*.25,0,r,.34);
  for(let i=0;i<3;i++){B(W*.25+(i-1)*r*.39,.51,0,.015,.33,.015,wood);O(W*.25+(i-1)*r*.58,.68+(i%2)*.055,0,.04,.032,.04,m('fabric',[0xa66067,0xd9c2be,0x8e9669][i]));}
  return true;
 }
 case 'thread': case 'cloth': case 'spools':{
  if(type==='thread'){
   B(0,.05,0,W*.9,.10,D*.92,wood);
   for(const a of [-1,1])B(a*W*.39,.54,0,.05,1.08,D*.88,dark);
   for(let i=0;i<3;i++){
    let y=.25+i*.36;
    B(0,y,0,W*.85,.045,D*.85,edge);
    for(let j=0;j<4;j++){let z=(j-1.5)*D*.21,r=Math.min(W*.20,D*.085);R(0,y+.11,z,r,.16,r,m('fabric',[p.cloth,0xbfae91,0x8e6e61][(i+j)%3]));R(0,y+.03,z,r*1.1,.025,r*1.1,wood);R(0,y+.20,z,r*1.1,.025,r*1.1,wood);}
   }
  }else{
   stand(.36);
   if(type==='spools')for(let j=0;j<3;j++){
    const x=(j-1)*W*.25,r=Math.min(W*.09,D*.14);
    R(x,.46,0,r,.105,r,m('fabric',[p.cloth,0xa78a76,0xcdc19f][j]));
    for(const y of [.405,.52])R(x,y,0,r*1.12,.024,r*1.12,wood);
   }
   else for(let i=0;i<3;i++){
    const x=(i-1)*W*.30,ww=W*.24;
    B(x,.47,0,ww,.115,D*.69,m('fabric',[p.cloth,0xbda989,0x8d716a][i]));
    for(let j=0;j<3;j++)B(x,.429+j*.035,D*.35,ww*.91,.009,.012,rope);
    B(x,.532,0,.045,.012,D*.71,rope);
   }
  }return true;
 }
 case 'meal':{
  stand(.30);
  const r=Math.min(D*.17,.10);
  bowl(-W*.23,.38,0,r);bowl(W*.18,.38,-D*.14,r,m('clay',0xc9b28a));
  B(W*.10,.40,D*.26,.22,.018,.015,wood);B(W*.10,.40,D*.30,.22,.018,.015,wood);
  O(W*.18,.49,-D*.14,r*.74,.044,r*.74,m('clay',0xe0ceb0));
  teaCup(W*.28,.37,D*.19,Math.min(.054,W*.08,D*.11));
  return true;
 }
 default:return false;
 }
}
