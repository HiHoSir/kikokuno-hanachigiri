// Sculpted meshes in character-local metres; the +Z side is the face.
// The same models are used in the map and the close-up review.
import * as T from './assets/three.mjs';
import {celMaterial} from './toon.mjs';
import {face,geometryFor,meshData,paletteMesh} from './ink-props.mjs?v=rockPaint1';

const pal={
 farmer:{skin:0xc59b78,blush:0xb18466,crease:0xa47961,hair:0x8a877d,silver:0xb3ad9e,cloth:0x465b64,light:0x65767e,shade:0x364950,trim:0x9b9c79,belt:0x5f5140},
 host:{skin:0xd6ad90,blush:0xc49983,crease:0xb98974,hair:0x9f9992,silver:0xc9c1b6,cloth:0x685970,light:0x826c80,shade:0x4b4254,trim:0xb9a18b,belt:0x885542}
};
const C=n=>new T.Color(n), cache=new Map();
function mat(color){
 if(!cache.has(color))cache.set(color,celMaterial({color,side:T.DoubleSide}));
 return cache.get(color);
}
function add(g,geometry,name,color,p){
 const m=new T.Mesh(geometry,color===undefined?paletteMesh:mat(color)); m.name=name;
 if(p)m.position.fromArray(p);g.add(m);return m;
}
function oval(g,name,c,p,sc,turn=0,s=14){
 const m=add(g,new T.SphereGeometry(1,s,9),name,c,p);
 m.scale.fromArray(sc); m.rotation.z=turn;return m;
}
function rod(g,name,c,a,b,r1,r2=r1,n=8){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);
 const m=add(g,new T.CylinderGeometry(r2,r1,d.length(),n),name,c,u.clone().lerp(v,.5).toArray());
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;
}
function stroke(g,name,c,ps,r){
 const curve=new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p)),false,'catmullrom',.43);
 return add(g,new T.TubeGeometry(curve,Math.max(4,ps.length*2),r,5,false),name,c);
}
function loft(g,name,rings,col,sides=16,jitter=0){
 const b=meshData(), shade=C(col);
 function p(j,i){
  const [y,w,d,x=0,z=0]=rings[j],a=(i%sides)/sides*Math.PI*2,k=1+jitter*Math.sin(a*5+j*.48);
  return [x+Math.sin(a)*w*k,y,z+Math.cos(a)*d*k];
 }
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){
  const co=shade.clone().multiplyScalar(.83+.17*(.5+.5*Math.cos((i+.5)*Math.PI*2/sides-.58))+.05*Math.sin(j*.84+i*.81));
  face(b,p(j,i),p(j,i+1),p(j+1,i+1),co);
  face(b,p(j,i),p(j+1,i+1),p(j+1,i),co);
 }
 for(const j of [0,rings.length-1])for(let i=0;i<sides;i++){
  const [y,_w,_d,x=0,z=0]=rings[j],mid=[x,y,z];
  if(j===0)face(b,p(j,i+1),p(j,i),mid,shade);
  else face(b,p(j,i),p(j,i+1),mid,shade);
 }
 return add(g,geometryFor(b),name);
}
function strip(g,name,col,ps,halfWidth){
 const b=meshData(),t=C(col);
 for(let i=1;i<ps.length;i++){
  const s=ps[i-1],n=ps[i];
  const ends=(p,k)=>[p[0]+k*halfWidth,p[1],p[2]];
  face(b,ends(s,-1),ends(s,1),ends(n,1),t);face(b,ends(s,-1),ends(n,1),ends(n,-1),t);
 }
 return add(g,geometryFor(b),name);
}
function faceAndHair(head,f,c){
 const h=f?1:.98, dx=f?1:.95;
 loft(head,'顔',[[-.199,.054,.065,0,.050],[-.155,.101,.100,0,.028],[-.088,.146*dx,.118,0,.017],[-.017,.160*dx,.142],[.061,.153*dx,.131],[.129,.121,.105,0,-.008],[.168,.065,.070,0,-.025]],c.skin,20);
 for(const k of [-1,1]){
  oval(head,'耳',c.skin,[k*.151,-.025,-.008],[.037,.055,.037],k*.18,10);
  oval(head,'耳のくぼみ',c.blush,[k*.168,-.030,.018],[.016,.031,.012],k*.18,9);
  // Lid and eyebrow are curved soft lines, not floating beads.
  oval(head,'頬',c.skin,[k*.069,-.049,.099],[.066,.046,.046],-k*.21);
  oval(head,'瞳',0x3f312b,[k*.061,.015,.132],[f?.014:.016,.021*h,.009],k*.12,10);
  stroke(head,'目元',0x574238,[[k*.035,.026,.146],[k*.058,.032,.147],[k*.084,.027,.132]],.006);
  stroke(head,'眉',f?0x7a7566:0x776d65,[[k*.031,.067,.136],[k*.059,.078+(f?.004:0),.134],[k*.096,.062,.115]],f?.009:.006);
  stroke(head,'笑い皺',c.crease,[[k*.094,-.003,.129],[k*.104,-.012,.124],[k*.113,-.015,.116]],.00325);
  stroke(head,'口元の皺',c.crease,[[k*.053,-.069,.132],[k*.066,-.093,.124],[k*.068,-.108,.117]],.0026);
 }
 oval(head,'鼻筋',c.skin,[0,-.012,.143],[.025,.051,.031],f?.13:-.055);
 oval(head,'鼻先',c.skin,[.004,-.039,.164],[f?.031:.026,.024,.025],0,11);
 stroke(head,'口',0x81584a,[[-.032,-.100,.134],[-.018,-.108,.142],[.014,-.108,.142],[.034,-.100,.134]],.0042);
 oval(head,'下唇',c.blush,[0,-.119,.132],[.021,.008,.008]);
 if(f){
  oval(head,'顎の無精ひげ',0x998b76,[0,-.166,.084],[.069,.025,.038],.08);
  stroke(head,'口ひげ左',0xa49780,[[-.005,-.071,.155],[-.029,-.077,.145],[-.047,-.090,.131]],.008);
  stroke(head,'口ひげ右',0xa49780,[[.005,-.071,.155],[.029,-.077,.145],[.047,-.090,.131]],.008);
  oval(head,'襟足',c.hair,[0,.011,-.087],[.152,.157,.081]);
  for(const k of [-1,1])oval(head,'もみあげ',c.hair,[k*.133,.021,-.006],[.024,.074,.051],k*.08);
  // Three overlapping reed courses build a sagging circular brim.
  const hat=loft(head,'菅笠',[[.090,.342,.316,0,-.018],[.110,.35,.327,0,-.024],[.137,.262,.251,0,-.034],[.190,.169,.166,0,-.039],[.245,.058,.061,0,-.043],[.255,.018,.020,0,-.043]],0xaf9260,24,.024);
  hat.rotation.z=-.13;hat.rotation.x=-.17;
  for(const [y,w,d,col] of [[.114,.344,.318,0x756242],[.139,.263,.249,0x9b7e50],[.197,.160,.153,0xc4a36d]]){
   const binding=loft(head,'笠の縁',[[y-.003,w,d,0,-.024],[y+.008,w,d,0,-.024]],col,24,.013);
   binding.rotation.copy(hat.rotation);
  }
  for(const k of [-1,1])stroke(head,'顎紐',0x8b795b,[[k*.171,.097,.029],[k*.173,-.070,.046],[k*.099,-.175,.072]],.007);
 }else{
  oval(head,'銀髪の後頭部',c.hair,[0,.049,-.060],[.162,.155,.111],0,18);
  oval(head,'銀髪の髷',c.silver,[.041,.165,-.113],[.097,.082,.085],-.25,16);
  oval(head,'髷の根元',0x777065,[.035,.144,-.113],[.084,.061,.067],.29);
  oval(head,'分け目左',c.silver,[-.065,.117,.058],[.107,.071,.074],.40,16);
  oval(head,'分け目右',0xbcb7aa,[.075,.117,.031],[.086,.069,.083],-.32,15);
  for(const k of [-1,1]){
   oval(head,'こめかみ',c.silver,[k*.145,.054,-.018],[.026,.074,.077],k*.25);
   stroke(head,'髪の流れ',0x8f8a82,[[k*.015,.165,.087],[k*.084,.161,.104],[k*.139,.100,.082]],.005);
  }
  rod(head,'木のかんざし',0x684e3c,[-.074,.162,-.122],[.157,.222,-.126],.009,.007);
  oval(head,'かんざしの珠',0xa35a48,[.158,.222,-.126],[.017,.015,.013]);
 }
}
function geta(g,x,z,yaw,c){
 const foot=new T.Group();foot.position.set(x,0,z);foot.rotation.y=yaw;g.add(foot);
 loft(foot,'草履の底',[[.007,.064,.108,0,.038],[.028,.079,.139,0,.039],[.049,.073,.123,0,.037]],0x725b3d,14);
 oval(foot,'足袋',0xbdb1a0,[0,.077,.041],[.064,.043,.110],0,12);
 for(const k of [-1,1])stroke(foot,'鼻緒',c,[[0,.119,.110],[k*.031,.109,.083],[k*.065,.058,.015]],.011);
}
function farmerClothes(body,c){
 for(const k of [-1,1]){
  const x=k*.115,z=k===1?-.025:.095;
  geta(body,x,z,k*.15,0x514f49);
  loft(body,'脚絆',[[.105,.066,.069,x,z],[.23,.076,.072,x,z-.006],[.344,.072,.077,x,z-.028]],0x81745d,12,.027);
  for(let j=0;j<3;j++)stroke(body,'脚絆の横紐',0x524d45,[[x-.062,.149+j*.06,z+.040],[x,.147+j*.06,z+.072],[x+.068,.153+j*.06,z+.035]],.008);
  loft(body,'野袴',[[.276,.082,.085,x,z-.027],[.415,.115,.109,x,z-.046],[.662,.132,.154,x*.82,.01],[.816,.135,.131,x*.70,.025]],c.shade,14,.055);
 }
 loft(body,'野良着',[[.634,.232,.164,0,.025],[.718,.243,.169,0,.014],[.918,.214,.157,.008,.024],[1.124,.227,.151,-.007,.069],[1.217,.146,.119,-.019,.095],[1.259,.081,.078,-.019,.093]],c.cloth,18,.041);
 loft(body,'腰紐',[[.746,.226,.17,0,.018],[.765,.231,.175,0,.018],[.824,.228,.175,0,.027],[.846,.222,.166,0,.027]],c.belt,17,.022);
 strip(body,'右襟',c.trim,[[.055,1.237,.16],[.041,1.155,.221],[-.026,1.068,.23],[-.113,.931,.195]],.028);
 strip(body,'左襟',c.light,[[-.073,1.244,.165],[-.050,1.158,.226],[.044,1.034,.216],[.155,.855,.155]],.029);
 strip(body,'裾の合わせ',c.light,[[.065,.733,.176],[.035,.689,.191],[.009,.642,.195]],.012);
}
function hostClothes(body,c){
 geta(body,-.101,.055,-.10,0x735958);geta(body,.098,-.015,.14,0x735958);
 loft(body,'着物の裾',[[.124,.198,.143,.010,-.014],[.271,.217,.173,.003,-.040],[.511,.239,.171,.003,-.024],[.690,.224,.164,.004,-.012],[.821,.174,.159,0,.025]],c.cloth,18,.061);
 loft(body,'袷',[[.737,.185,.150,0,.028],[.837,.188,.156,0,.020],[1.026,.209,.157,0,.064],[1.128,.212,.143,-.005,.073],[1.197,.107,.100,-.010,.094]],c.cloth,18,.043);
 loft(body,'赤茶の帯',[[.740,.197,.168,0,.014],[.770,.202,.173,0,.015],[.854,.201,.170,0,.025],[.871,.194,.165,0,.029]],c.belt,18,.019);
 oval(body,'帯結び',0x85594a,[.04,.806,-.139],[.139,.063,.066],.21,10);
 loft(body,'前掛け',[[.295,.141,.024,0,.139],[.421,.167,.029,-.011,.154],[.639,.148,.036,-.012,.142],[.764,.145,.040,0,.159]],0xb99c77,14,.10);
 for(const k of [-1,1])stroke(body,'前掛けの折り目',0x9d8467,[[k*.087,.75,.181],[k*.078,.62,.189],[k*.097,.44,.174],[k*.085,.31,.160]],.005);
 strip(body,'着物の衿',0xc4b7a0,[[.05,1.182,.164],[.021,1.127,.211],[-.032,1.062,.221],[-.078,.997,.205]],.022);
 strip(body,'合わせ衿',c.light,[[-.054,1.188,.171],[-.027,1.112,.222],[.074,1.001,.225],[.146,.928,.178]],.027);
}
function upperArm(g,c,a,b,w){
 rod(g,'袖',c,a,b,w*.87,w,12);
 oval(g,'袖付け',c,a,[w*.91,w*.92,w],0,12);
}
function hand(g,c,p,side,tilt=0){
 oval(g,'手',c.skin,p,[.040,.034,.041],tilt,12);
 oval(g,'親指',c.skin,[p[0]+side*.028,p[1]+.012,p[2]+.011],[.017,.029,.019],tilt+side*.34,10);
}
export function makeElder(kind){
 if(kind!=='farmer'&&kind!=='host')throw new Error('Unknown elder '+kind);
 const f=kind==='farmer',c=pal[kind],root=new T.Group(),body=new T.Group(),head=new T.Group(), prop=new T.Group();
 root.name=f?'老爺':'老婆';body.name='装束';head.name='頭部';prop.name=f?'鍬':'湯呑み';
 root.add(body);body.add(head);body.add(prop);
 if(f)farmerClothes(body,c);else hostClothes(body,c);
 rod(body,'首',c.skin,[0,f?1.204:1.150,.101],[0,f?1.382:1.320,.120],.066,.061,14);
 head.position.set(-.019,f?1.47:1.403,f?.109:.129);head.scale.set(f?.99:1.025,1.02,1);head.rotation.x=.075;
 faceAndHair(head,f,c);
 if(f){
  const right=[.329,.911,.235], left=[-.268,.749,.190];
  upperArm(body,c.cloth,[.183,1.114,.062],[.294,.994,.125],.091);
  rod(body,'腕まくり',c.trim,[.276,1.022,.104],[.294,.991,.126],.083,.075,12);
  rod(body,'前腕',c.skin,[.294,1.008,.13],right,.052,.038,12);
  upperArm(body,c.shade,[-.189,1.098,.092],[-.278,.906,.168],.092);
  rod(body,'腕まくり',c.trim,[-.274,.935,.155],[-.278,.900,.172],.082,.068);
  rod(body,'前腕',c.skin,[-.277,.904,.169],left,.042,.034,11);
  hand(body,c,right,-1);hand(body,c,left,1);
  prop.position.fromArray(right);
  rod(prop,'木の柄',0x8b6841,[.159,-.875,.094],[-.054,.365,-.061],.024,.021);
  rod(prop,'柄の握り',0x574635,[.020,-.148,.016],[-.016,.097,-.016],.029,.026,9);
  const blade=loft(prop,'鍬の鉄刃',[[-.881,.127,.050,.192,.110],[-.842,.138,.055,.192,.116],[-.750,.077,.062,.165,.091]],0x576163,12);
  blade.rotation.y=.18;
 }else{
  const hands=[[-.170,.829,.327],[.172,.813,.330]];
  for(const k of [-1,1]){
   const elbow=[k*.261,.864,.147],wrist=hands[k===1?1:0];
   upperArm(body,c.cloth,[k*.169,1.075,.072],elbow,.094);
   rod(body,'たもと',c.light,elbow,[k*.193,.819,.291],.106,.086,13);
   rod(body,'袖口',c.trim,[k*.190,.822,.289],[k*.176,.822,.310],.076,.067,12);
   hand(body,c,wrist,-k);
  }
  prop.position.set(0,.829,.337);
  loft(prop,'木盆',[[0,.173,.107],[.018,.191,.124],[.039,.185,.117]],0x6b4e3b,20);
  for(const x of [-.074,.073]){
   loft(prop,'茶器',[[.037,.031,.033,x,.006],[.071,.041,.041,x,.006],[.112,.052,.053,x,.006],[.124,.053,.054,x,.006]],x<0?0x748877:0xa5a486,16);
   loft(prop,'茶の水面',[[.126,.042,.043,x,.006],[.128,.042,.043,x,.006]],0x665d3b,16);
  }
 }
 const update=(t,yaw=0)=>{head.rotation.y=yaw;head.rotation.x=.075+.024*Math.sin(t*1.63+(f?.5:2.8));head.rotation.z=(f?-.036:.044)+.018*Math.sin(t*1.04);};
 update(0);
 return {root,head,body,update};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function elderGaze(x,z,base,hero){
 if(!hero)return 0;
 const dx=hero.x-x,dz=hero.z-z,d=Math.hypot(dx,dz);
 if(d<.15||d>4.6)return 0;
 const theta=Math.atan2(dx,dz)-base;
 const delta=Math.atan2(Math.sin(theta),Math.cos(theta));
 return clamp(delta,-.62,.62)*clamp((4.6-d)/2.5,0,1);
}
