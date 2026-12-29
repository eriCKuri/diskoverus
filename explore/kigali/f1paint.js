'use strict';
// How the race cars look: one shape (Kuri's 2026 car), painted by team or by the player. Letters and numbers are ours, never real sponsors.
const F1STY=[['0','Plain'],['1','Two-tone'],['2','Stripe'],['3','Imigongo'],['4','Bare carbon']],F1COL=['#8c0f27','#d81e2c','#f06a12','#f4c21c','#0d5b34','#1f9d6b','#0b7f7a','#1456c8','#131f4d','#6b2c91','#ff8fc4','#c9a876','#f4f4f2','#8d9499','#17181a'];
const f1Look=(t,me,i)=>me&&save.livery?save.livery:{a:TEAMS[t][1],b:TEAMS[t][2],c:TEAMS[t][3],p:[3,1,2,1,0,2,3,1,4,2][t],num:RNUM[me||i===undefined?t*2:i],txt:me?'DISKOVER US':TEAMS[t][0].toUpperCase()};
const f1Ink=h=>{const c=new T.Color(h);return c.r*.3+c.g*.59+c.b*.11>.42?'#111316':'#ffffff'};
// letters: three strips, left side, right side and seen from above. They run 5.3 m along the car.
function f1Decal(L,S){const W=2048*S,Hh=1536*S,c=cvs(W,Hh,g=>{g.scale(S,S);g.clearRect(0,0,2048,1536);g.textAlign='center';g.textBaseline='middle';
    const tx=(s,x,y,px,max,f,st='900')=>{g.fillStyle=f;g.font=`${st} ${px}px Inter,Arial,sans-serif`;g.fillText(s,x,y,max)},dark=L.p==4,ia=dark?f1Ink('#111'):f1Ink(L.a),ib=dark?ia:f1Ink(L.b);
    for(const s of[0,1]){const X=z=>s?(z+2.45)/5.3*2048:(2.85-z)/5.3*2048,Y=y=>s*512+(1.1-y)/1.1*512,low=L.p==1||L.p==3?ib:ia;
      tx(L.txt,X(-.19),Y(.40),70,395,low);tx(L.num,X(-1.08),Y(.705),98,150,dark?L.a:ia,'italic 900');tx('RWANDA',X(-.67),Y(.665),34,165,ia,'800');tx('DU',X(1.5),Y(.44),46,90,ia);tx('KGL',X(.42),Y(.55),34,90,ia,'800')}
    const X=z=>(z+2.45)/5.3*2048,Y=1024+256,tc=L.p==2?ib:ia;g.save();g.translate(X(1.72),Y);g.rotate(Math.PI/2);tx(L.num,0,0,112,130,L.p==4?L.a:tc,'italic 900');g.restore()});
  const t=new T.CanvasTexture(c);t.premultiplyAlpha=false;t.encoding=T.LinearEncoding;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.anisotropy=4;return t}
const F1SK=`varying vec3 vOb,vNb;uniform vec3 lA,lB,lC;uniform float lP;uniform sampler2D lT;
vec3 f1skin(out float cb){vec3 n=normalize(vNb);float x=vOb.x,y=vOb.y,z=vOb.z,w=.004;vec3 c=lA;cb=0.;
 if(lP<.5){}
 else if(lP<1.5){float f=.47-.045*z;c=mix(lB,lA,smoothstep(f-w,f+w,y));c=mix(c,lC,step(abs(y-f-.012),.012));}
 else if(lP<2.5){float s=.105+.02*z*step(0.,z);if(n.y>.25&&abs(x)<s+.02)c=abs(x)<s?lB:lC;float f=.50-.05*z;if(abs(y-f)<.014&&abs(n.x)>.5)c=lB;}
 else if(lP<3.5){float t=abs(fract(z*2.6)-.5),f=.46-.04*z+(t-.25)*.20;c=mix(lB,lA,smoothstep(f-w,f+w,y));float e=y-f;if(e>.022&&e<.042)c=lC;if(e>.062&&e<.074)c=lB;}
 else{vec2 q=vec2(z+y*.7,x+y*.7)*190.;float k=step(.5,fract((floor(q.x)+floor(q.y))*.25)),d=clamp(1.-max(fwidth(q.x),fwidth(q.y))*.6,0.,1.);c=vec3(.0085,.0092,.010)*mix(1.,mix(.72,1.5,k),d);cb=1.;float g=smoothstep(1.55,1.58,z+abs(x)*1.2);c=mix(c,lA,g);if(abs(n.x)>.4&&abs(y-(.50-.05*z))<.016)c=lA;}
 vec2 u;float v;if(n.y>.80&&z>.95){u=vec2((z+2.45)/5.3,(x+.8)/1.6);v=u.y/3.;}else{float s=step(x,0.);u=vec2(mix(2.85-z,z+2.45,s)/5.3,clamp(y/1.1,.01,.99));v=(u.y+mix(2.,1.,s))/3.;if(abs(n.x)<.22)return c;}
 vec4 d=texture2D(lT,vec2(u.x,v));return mix(c,d.rgb*d.rgb,smoothstep(.35,.65,d.a));}`;
function f1Skin(hi){const m=hi&&Q?racePaint():shiny({color:0xffffff,roughness:.3,metalness:.12}),U=m.lv={lA:{value:new T.Color()},lB:{value:new T.Color()},lC:{value:new T.Color()},lP:{value:0},lT:{value:null}};m.k=.75;m.roughness=.3;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb,vNb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;vNb=normal;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+F1SK).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat lvc;diffuseColor.rgb=f1skin(lvc);roughnessFactor=mix(roughnessFactor,.5,lvc);')};m.customProgramCacheKey=()=>'f1skin'+(hi&&Q?1:0);return m}
function f1Wear(m,L,S){const U=m.lv;U.lA.value.copy(col(L.a));U.lB.value.copy(col(L.b));U.lC.value.copy(col(L.c));U.lP.value=+L.p;if(U.lT.value)U.lT.value.dispose();U.lT.value=f1Decal(L,S)}

// the coloured ring that tells soft, medium and hard tyres apart
const F1RG={};function f1Ring(w,k){k=k||'S';if(w.ringK===k)return;w.ringK=k;F1RG.g=F1RG.g||new T.TorusGeometry(.292,.0075,5,40).rotateY(Math.PI/2);const m=F1RG[k]=F1RG[k]||new T.MeshLambertMaterial({color:col(TYRE[k][1])});if(!w.ring){w.ring=new T.Mesh(F1RG.g,m);w.ring.position.x=w.side*(w.front?.158:.2);w.ring.renderOrder=6;w.add(w.ring)}w.ring.material=m}

// ---------- the other nineteen cars: the same shape in two lighter versions, shared by all of them
function f1Rivals(M){for(const r of rivals){const key=r.t+'_'+r.i;let K=r.gk3;if(!K||K.M!==M){K=r.gk3={M};let m=M.skins.get(key);if(!m){m=f1Skin(0);f1Wear(m,f1Look(r.t,0,r.i),[.25,.3,.5][Q]);M.skins.set(key,m)}
      const put=(v,lod,n)=>{const G=new T.Group(),W=M.wheels.map(w=>{const g=new T.Group();g.position.copy(w.position);g.rotation.order='YXZ';g.front=w.front;g.side=w.side;G.add(g);return g}),Z=[new T.Group(),new T.Group()];G.add(...Z);G.name='glb:rival';for(const g of lod){const q=new T.Mesh(g.geo,g.mat?M.dark:m);q.castShadow=n==0;q.renderOrder=6;(g.wheel<0?G:g.wheel<4?W[g.wheel]:Z[g.wheel-4]).add(q)}v.g.add(G);glbHide(v,true);return{G,W,Z}};
      K.a=put(r,M.lods[0],0);if(r.lo)K.b=put(r.lo,M.lods[1],1)}
    if(!r.g.visible&&!(r.lo&&r.lo.g.visible))continue;for(const p of[K.a,K.b]){if(!p)continue;p.Z[0].visible=!(r.off&&r.off.fw);p.Z[1].visible=!(r.off&&r.off.rw);for(const w of p.W){const o=r.wh.find(q=>q&&!q.sw&&!!q.front==w.front&&Math.sign(q.position.x)==w.side);if(o){w.rotation.x=o.rotation.x;w.rotation.y=o.rotation.y;w.visible=o.visible}if(p==K.a)f1Ring(w,r.ty)}}}}
function f1Free(M){for(const l of M.lods||[])for(const g of l)g.geo.dispose();for(const m of(M.skins||new Map()).values()){m.lv.lT.value&&m.lv.lT.value.dispose();const i=SHINY.indexOf(m);if(i>=0)SHINY.splice(i,1);m.dispose()}if(M.dark){const i=SHINY.indexOf(M.dark);if(i>=0)SHINY.splice(i,1);M.dark.dispose()}}

// ---------- the paint shop in the race menu
function f1Shop(){const s=$('fsp');if(!s)return;const w=$('fpp'),L=f1Look(save.team,1),set=o=>{save.livery=Object.assign({},f1Look(save.team,1),o);store();moto.team=-1;raceMe(GS-14,1.5);f1Shop()};s.textContent=w.hidden?'Paint your car':'Done painting';s.setAttribute('aria-expanded',!w.hidden);for(const e of document.querySelectorAll('#f1set .fr,#fst,#fsd,#f1set label[for=fnm]'))e.classList.toggle('pshut',!w.hidden);if($('fsn').lastChild)$('fsn').lastChild.textContent=`Car ${L.num}, with ${DRIVERS[save.team*2+1][0]}`;if(w.hidden)return;
  for(const[id,k,n]of[['fpa','a','Main colour'],['fpb','b','Second colour'],['fpc','c','Line colour']]){const d=$(id);d.textContent='';F1COL.forEach((h,i)=>{const b=document.createElement('button');b.style.background=h;b.setAttribute('aria-label',`${n} ${i+1}`);b.setAttribute('aria-pressed',L[k]==h);b.onclick=()=>set({[k]:h});d.append(b)})}
  const d=$('fps');d.textContent='';for(const[k,n]of F1STY){const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',+L.p==+k);b.onclick=()=>set({p:+k});d.append(b)}
  const n=$('fpn'),t=$('fpt');if(document.activeElement!=n)n.value=L.num;if(document.activeElement!=t)t.value=L.txt;n.onchange=()=>set({num:clamp(parseInt(n.value)||1,1,99)});t.onchange=()=>set({txt:t.value.toUpperCase().replace(/[^A-Z0-9 .&-]/g,'').trim().slice(0,14)||'DISKOVER US'});$('fpr').onclick=()=>{save.livery=null;store();moto.team=-1;raceMe(GS-14,1.5);f1Shop()}}
