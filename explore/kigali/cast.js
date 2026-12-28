'use strict';
// Kuri's own characters, drawn from his blueprint sheets: twenty people from Kigali and twenty-one visitors.
// Each one is a body with its own clothes, hair and bag (tools/explore-kigali/cast). They load quietly after the game has started.
const CAST={
 // k: [name, sheet, skin, sleeve colour, trousers, where they stand, what they say]
 jeanclaude:['Jean-Claude','man','#7d5138','#4b5320','#2e3133'],david:['David','man','#6b4430','#c05a3e','#c0a67c'],eric:['Eric','man','#6b4430','#22304f','#5a6b38'],faustin:['Faustin','man','#6b4430','#a83238','#45463c'],alphonse:['Alphonse','man','#7d5138','#d49b2a','#262d3c'],
 keza:['Keza','woman','#8a5c40','#65703f','#c8b48c'],ineza:['Ineza','woman','#6b4430','#26304a','#26304a'],ganza:['Ganza','woman','#7d5138','#d0982f','#4c6d96'],umutoni:['Umutoni','woman','#8a5c40','#c09a68','#efe6d4'],mukamana:['Mukamana','woman','#7d5138','#cdbd9f','#d4c4a8'],
 kevin:['Kevin','teen'],eriks:['Eric','teen'],aline:['Aline','teen',0,0,0,1],sandra:['Sandra','teen',0,0,0,1],fabrice:['Fabrice','teen'],
 kezakid:['Little Keza','kid',0,0,0,1],gisa:['Gisa','kid'],manzi:['Manzi','kid'],inezakid:['Little Ineza','kid',0,0,0,1],shema:['Shema','kid'],
 marcus:['Marcus','man','#7d5138','#66703f','#33353a'],liam:['Liam','man','#d9a483','#a8502f','#5a7fa6'],kenji:['Kenji','man','#dcae88','#2b3a5c','#646c48'],mateo:['Mateo','man','#b07c58','#9a4438','#5a5145'],arthur:['Arthur','man','#e2b294','#c4933f','#2c3850'],
 aisha:['Aisha','woman','#8a5c40','#c3a4dc','#8fa88a'],chloe:['Chloe','woman','#e2b294','#cf9a45','#3f679a'],maya:['Maya','woman','#b07c58','#26272a','#3d434d'],sofia:['Sofia','woman','#c48f69','#c09a68','#efe6d4'],helen:['Helen','woman','#e2b294','#f1ece0','#cdb795'],
 jordan:['Jordan','teen'],hana:['Hana','teen',0,0,0,1],leo:['Leo','teen'],zoe:['Zoe','teen',0,0,0,1],tariq:['Tariq','teen'],
 kai:['Kai','kid'],lily:['Lily','kid',0,0,0,1],nia:['Nia','kid',0,0,0,1],lucas:['Lucas','kid'],elias:['Elias','kid'],emma:['Emma','kid',0,0,0,1]};
const isF=k=>CAST[k][1]=='woman'||!!CAST[k][5],VISITOR=k=>Object.keys(CAST).indexOf(k)>19,CV='438f3e85',CWAIT={};let CMAT=null;
// skin, cloth and hair are already in the picture; the light only has to fall on it softly
function castMat(map){const m=new T.MeshPhongMaterial({map,color:new T.Color(1.2,1.19,1.17),skinning:true,side:T.DoubleSide,shininess:14,specular:0x0a0a0a});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float L=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb*=mix(1.,.56,smoothstep(.13,.62,L));}').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nfloat fr=pow(1.-clamp(abs(dot(normal,geometry.viewDir)),0.,1.),3.);reflectedLight.indirectDiffuse+=irradiance*.05*fr;')};m.customProgramCacheKey=()=>'cast1';return m}
function loadCast(k){if(RIG[k])return Promise.resolve(RIG[k]);if(CWAIT[k])return CWAIT[k];const im=new Image();
  return CWAIT[k]=Promise.all([fetch(`cast/${k}.json?v=${CV}`).then(r=>{if(!r.ok)throw 0;return r.json()}),new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=`cast/${k}.webp?v=${CV}`})]).then(([a])=>{
    const f=(q,A,d)=>{const x=un(q,A),o=new Float32Array(x.length);for(let i=0;i<x.length;i++)o[i]=x[i]/d;return o},w=un(a.w,Uint8Array),W=new Float32Array(w.length);for(let i=0;i<w.length;i+=4){const s=w[i]+w[i+1]+w[i+2]+w[i+3]||1;for(let j=0;j<4;j++)W[i+j]=w[i+j]/s}
    const sw=[640,832,1280][Q],c=cvs(sw,Math.round(sw*im.height/im.width),(g,x,y)=>{g.imageSmoothingQuality='high';g.drawImage(im,0,0,x,y)}),map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;map.flipY=false;map.anisotropy=Q?8:1;
    const A=[['position',f(a.p,Int16Array,8000),3],['normal',f(a.n,Int8Array,127),3],['uv',f(a.u,Uint16Array,65535),2],['skinIndex',new Uint16Array(un(a.j,Uint8Array)),4],['skinWeight',W,4]].map(([n,q,s])=>[n,new T.BufferAttribute(q,s)]),ix=new T.BufferAttribute(un(a.i,Uint16Array),1),
      part=n=>{const g=new T.BufferGeometry();for(const[k,b]of A)g.setAttribute(k,b);g.setIndex(ix);g.setDrawRange(0,n);return g},v=a.cut.map(part),R=a.rest.map(q=>new T.Vector3(...q)),dn=(i,j)=>Math.atan2(R[i].y-R[j].y,Math.abs(R[j].x-R[i].x));
    RIG[k]={g:v[2],v,held:a.cut[2]>a.cut[1],mat:castMat(map),map:null,al:false,wide:1,rest:R,aU:dn(7,8),aF:dn(8,9),h:a.h,cast:1};POOL[k]=[];return RIG[k]}).catch(()=>{delete CWAIT[k]})}
// the ones that belong to one place leave the memory again when you drive on
const CKEEP=new Set(['jeanclaude','david','eric','faustin','alphonse','keza','ineza','ganza','umutoni','mukamana','kevin','eriks','aline','sandra','fabrice','marcus','kenji','chloe','sofia','leo','maya']);
function unloadCast(k){const r=RIG[k];if(!r||Q==2||CKEEP.has(k)||k==save.who||people.some(p=>p.model==k))return;for(const b of POOL[k]){scene.remove(b.m);b.m.skeleton.dispose&&b.m.skeleton.dispose()}r.mat.map.dispose();r.mat.dispose();for(const g of r.v)g.dispose();delete RIG[k];delete POOL[k];delete CWAIT[k]}
let cT=4;function castTick(dt){if((cT-=dt)>0)return;cT=Q?1.1:2.2;const save1=navigator.connection&&navigator.connection.saveData;for(const k of save1?DRIVERS2.slice(0,8):CKEEP)if(!CWAIT[k]){loadCast(k);return}}
// give a person one of these bodies
function wear(p,k){const c=CAST[k];if(!RIG[k]||!c)return p;if(p.body)freeCast(p);p.model=k;p.h=RIG[k].h;p.w=1;p.kit=p.load=p.umb=p.phone=p.bag=0;p.tint=c[3]||0;if(c[3])p.top=c[3];if(c[4])p.bot=c[4];p.style='short';p.hairC=p.hairC||col('#17110f');if(c[1]=='kid')p.kid=1;return p}
function freeCast(p){p.body.p=null;p.body.m.visible=false;p.body=null}
// what is shown: nothing in the hands while they are busy, no big hair inside a helmet
function castPart(p,r){const hold=p.pose=='walk'&&!p.mine&&!p.eat&&p.v<2.6;if(r.held&&hold)p.wave=p.talk=p.selfie=p.phone=p.reach=0,p.idle=0;const g=r.v[p.helmet?0:hold?2:1];if(p.body.m.geometry!==g)p.body.m.geometry=g}
// somebody for the street: never the same face twice in one place, children stay with the grown-ups
function castPick(f){const L=[];for(const k in CAST)if(RIG[k]&&CAST[k][1]!='kid'&&isF(k)==f&&!people.some(p=>p.model==k))L.push(k);if(!L.length)return null;const a=L.filter(k=>!VISITOR(k));return a.length&&Math.random()<.72?a[Math.random()*a.length|0]:L[Math.random()*L.length|0]}
// Kuri's people fill the streets: whoever still has the older look gets one of his characters while you aren't looking, never the same face twice within 40 m
let cdT=0;function castStreet(dt){if((cdT-=dt)>0||race||AIR||VIS||WK.on||P.z>TZ0)return;cdT=.35;let n=0;const near=people.filter(p=>p!==P.body&&!p.hide&&Math.hypot(p.x-P.x,p.z-P.z)<150);
  for(const p of near){const r=RIG[p.model];if(!r||r.cast||p.base||p.vest||p.helmet||p.load||p.nm||p.down>0||p.pose!='walk'||/police|crew|guard/i.test(p.model))continue;const d=Math.hypot(p.x-P.x,p.z-P.z);if(clock-castStreet.t0>1.5&&seen(p.x,p.z)&&d<70)continue;const f=/^w/.test(p.model),L=[];for(const k in CAST)if(RIG[k]&&CAST[k][1]!='kid'&&isF(k)==f&&!near.some(q=>q.model==k&&Math.hypot(q.x-p.x,q.z-p.z)<40)&&k!=save.who)L.push(k);if(!L.length)continue;const a=L.filter(k=>!VISITOR(k)),S=a.length&&Math.random()<.75?a:L;wear(p,S[Math.random()*S.length|0]);if(++n>3)break}}
castStreet.t0=0;
const castFace=k=>`<img src="cast/${k}-f.webp?v=${CV}" alt="" width="84" height="84" style="width:84px;height:84px;border-radius:14px;object-fit:cover">`;
const DRIVERS2=['keza','ineza','ganza','umutoni','mukamana','jeanclaude','david','eric','faustin','alphonse','aisha','chloe','maya','sofia','helen','marcus','liam','kenji','mateo','arthur'],mapWho=k=>({w:'keza',d:'keza',m:'jeanclaude',k:'jeanclaude'})[k]||(CAST[k]?k:'keza');
