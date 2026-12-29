'use strict';
// The driver's view: dashboard, leather wheel that turns, hands, mirrors, and two screens showing real speed, street and map.
const CAB={g:null,on:0,t:0};
const CABK={sport:[0,0,.0],gt:[0,.02,0],ev:[0,.06,0],muscle:[0,.06,0],hyper:[0,-.02,0],race:0,hatch:[0,.10,0],sedan:[0,.05,0],suv:[0,.42,.1],pickup:[0,.42,.1],police:[0,.10,0],bus:[0,1.05,2.6]};
function cabTex(w,h,f){const c=cvs(w,h,f),t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;t.live=1;return[c,t]}
function buildCab(){
  const G=CAB.g=new T.Group();G.visible=false;G.matrixAutoUpdate=false;scene.add(G);
  const lea=cvs(128,128,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h,r=1.6+rnd()*2.6,v=104+rnd()*60|0;for(const[X,Y]of[[x,y],[x-w,y],[x,y-h],[x-w,y-h]]){g.fillStyle=`rgba(${v},${v},${v},.7)`;g.beginPath();g.ellipse(X,Y,r,r*.8,rnd()*3,0,7);g.fill();g.strokeStyle='rgba(60,60,60,.55)';g.lineWidth=.7;g.stroke()}}}),bump=new T.CanvasTexture(lea);bump.wrapS=bump.wrapT=T.RepeatWrapping;
  const L=(c,r=.62,k=.0016)=>{const m=new T.MeshStandardMaterial({color:col(c),roughness:r,metalness:.02,envMap:ENV,bumpMap:bump,bumpScale:k,side:T.DoubleSide});m.k=.55;SHINY.push(m);return m};
  const M={dash:L('#33353a',.66),pan:L('#8a5730',.58),blk:L('#17181b',.5),lin:L('#5b5a58',.95,.003),rim:L('#1d1e22',.55),sat:shiny({color:col('#8d9298'),roughness:.32,metalness:.9}),gls:shiny({color:col('#07090b'),roughness:.12,metalness:.3}),skin:new T.MeshStandardMaterial({color:col('#7a4d33'),roughness:.62,envMap:ENV,envMapIntensity:.25}),slv:new T.MeshLambertMaterial({color:col('#2b3442')}),st:new T.MeshBasicMaterial({color:col('#b9854a')}),mir:new T.MeshBasicMaterial({map:new T.CanvasTexture(cvs(64,64,g=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'#7f9bb5');q.addColorStop(.5,'#c3ccd0');q.addColorStop(.54,'#7f8878');q.addColorStop(.66,'#5d5f5c');q.addColorStop(1,'#47494b');g.fillStyle=q;g.fillRect(0,0,64,64);g.fillStyle='#e6e4da';g.beginPath();g.moveTo(33,35);g.lineTo(35,35);g.lineTo(48,64);g.lineTo(42,64);g.fill()}))})};
  CAB.M=M;const add=(g,m,p=G)=>{const o=new T.Mesh(g,m);o.receiveShadow=false;p.add(o);return o};
  // sweep an outline (z,y) sideways, bowing it like a real dashboard
  const sweep=(pf,x0,x1,n,bow=.10,uv=9)=>{const p=[],u=[],ix=[],k=pf.length;let L0=[0];for(let j=1;j<k;j++)L0.push(L0[j-1]+Math.hypot(pf[j][0]-pf[j-1][0],pf[j][1]-pf[j-1][1]));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),b=x*x*bow;for(let j=0;j<k;j++){p.push(x,pf[j][1]-b*.10,pf[j][0]-b);u.push(x*uv,L0[j]*uv)}}for(let i=0;i<n;i++)for(let j=0;j<k-1;j++){const a=i*k+j;ix.push(a,a+k,a+1,a+1,a+k,a+k+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g};
  const arc=(z,y,r,a0,a1,n=6)=>[...Array(n+1)].map((_,i)=>{const a=lerp(a0,a1,i/n);return[z+Math.cos(a)*r,y+Math.sin(a)*r]}),PI=Math.PI;
  add(sweep([[1.22,.885],[1.0,.915],[.80,.925],...arc(.70,.895,.032,PI/2,PI*1.25)],-.86,.86,28),M.dash);
  add(sweep([[.678,.873],[.70,.85],[.735,.835],[.74,.79],[.715,.775]],-.86,.86,28),M.blk);
  add(sweep([...arc(.705,.755,.022,PI/2,PI),[.683,.68],[.70,.60],[.74,.54],[.86,.46]],-.86,.86,28),M.pan);
  add(sweep([[.681,.737],[.680,.734],[.6805,.731]],-.86,.86,28),M.st);add(sweep([[.672,.905],[.671,.902],[.671,.899]],-.86,.86,28),M.st);
  add(sweep([[.76,.55],[.80,.30],[1.0,.12]],-.86,.86,8),M.blk);
  // vents
  const vent=(x,w)=>{const z=.705-x*x*.1;add(rbox(w+.02,.062,.03,.012),M.blk).position.set(x,.812,z);for(let i=-1;i<2;i++)add(box(w,.004,.02),M.sat).position.set(x,.812+i*.016,z-.012);add(rbox(.012,.03,.02,.004),M.sat).position.set(x,.812,z-.02)};vent(.72,.16);vent(-.70,.18);vent(-.30,.16);
  // centre console and its buttons
  add(rbox(.30,.05,.75,.02),M.blk).position.set(0,.50,.42);add(rbox(.24,.03,.5,.012),M.pan).position.set(0,.525,.30);add(rbox(.05,.09,.06,.02),M.sat).position.set(0,.57,.42);for(let i=0;i<6;i++)add(rbox(.036,.018,.012,.004),M.sat).position.set(-.115+i*.046,.655,.672);
  // driver's screen under a leather hood
  const X=.36;[CAB.c1,CAB.t1]=cabTex(640,280,()=>{});[CAB.c2,CAB.t2]=cabTex(480,320,()=>{});
  const sc=t=>new T.MeshBasicMaterial({map:t,toneMapped:false});
  const hood=sweep([[.86,.90],[.66,.915],...arc(.640,.900,.014,PI/2,PI*1.4,4),[.67,.884]],-.215,.215,20,.3);{const p=hood.attributes.position;for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i))/.205;p.setY(i,p.getY(i)-Math.pow(x,7)*.135)}hood.computeVertexNormals()}add(hood,M.dash).position.x=X;
  add(rbox(.40,.178,.03,.02),M.gls).position.set(X,.800,.695);{const s=add(new T.PlaneGeometry(.375,.164),sc(CAB.t1));s.rotation.y=PI;s.position.set(X,.802,.678)}
  {const s=new T.Group();s.position.set(-.075,.875,.60);s.rotation.y=PI-.16;s.rotation.x=.06;G.add(s);add(rbox(.262,.178,.016,.012),M.gls,s);add(new T.PlaneGeometry(.246,.164),sc(CAB.t2),s).position.z=.0085}
  // steering wheel
  const W=CAB.w=new T.Group(),tilt=new T.Group();tilt.position.set(X,.80,.45);tilt.rotation.x=.36;tilt.add(W);G.add(tilt);
  const R=.182,rim=new T.TorusGeometry(R,.0158,14,72);rim.scale(1,.955,1);add(rim,M.rim,W);
  for(const s of[-1,1]){const st=new T.TorusGeometry(R-.0145,.0011,5,40,.62);st.scale(1,.955,1);const o=add(st,M.st,W);o.rotation.z=(s>0?0:PI)-.31}
  {const m=new T.TorusGeometry(R,.0164,14,8,.15);m.scale(1,.955,1);m.rotateZ(PI/2-.075);add(m,M.pan,W)}
  add(rbox(.125,.088,.045,.022),M.rim,W).position.z=.012;add(rbox(.108,.072,.006,.003),M.blk,W).position.z=-.013;{const r=new T.TorusGeometry(.010,.0016,6,20);add(r,M.sat,W).position.z=-.018}
  for(const s of[-1,1]){const a=add(rbox(.118,.040,.018,.009),M.blk,W);a.position.set(s*.112,.006,.004);for(let i=0;i<2;i++){add(rbox(.018,.013,.006,.003),M.sat,W).position.set(s*(.088+i*.032),.013,-.007);add(rbox(.018,.009,.006,.003),M.gls,W).position.set(s*(.088+i*.032),-.005,-.007)}const p=add(rbox(.034,.10,.006,.003),M.sat,W);p.position.set(s*.118,.045,.034);p.rotation.z=s*-.18}
  {const a=add(rbox(.040,.10,.018,.009),M.blk,W);a.position.set(0,-.098,.006)}
  add(cylAB([0,0,.02],[0,-.02,.28],.035,.045,12),M.blk,tilt);
  // hands: a palm, four curled fingers, a thumb along the rim, wrist and sleeve. s=-1 right hand, 1 left hand
  const seg=(P,r)=>{const cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),n=16,k=9,g=new T.TubeGeometry(cv,n,1,k,false),p=g.attributes.position,q=new T.Vector3();for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),t=i/n*(r.length-1),a=Math.floor(t),rr=lerp(r[a],r[Math.min(a+1,r.length-1)],t-a);for(let j=0;j<=k;j++){const m=i*(k+1)+j;q.fromBufferAttribute(p,m).sub(c).multiplyScalar(rr).add(c);p.setXYZ(m,q.x,q.y,q.z)}}g.computeVertexNormals();return g};
  const blob=(x,y,z,a,b,c)=>{const g=new T.SphereGeometry(1,16,12);g.scale(a,b,c);g.translate(x,y,z);return g};
  CAB.h=[-1,1].map(s=>{const H1=new T.Group(),m=M.skin;W.add(H1);H1.position.set(s*R,0,0);H1.rotation.z=s*.10;const S=p=>p.map(([x,y,z])=>[s*x,y,z]);
    for(let i=0;i<4;i++){const y=.036-i*.0215,l=[.94,1.04,1,.86][i];add(seg(S([[.034,y+.002,-.020],[.030*l,y+.003,.010],[.012,y,.027*l],[-.013*l,y-.002,.022],[-.021*l,y-.003,.004]]),[.0106,.0104,.0098,.0090,.0064]),m,H1)
      add(blob(s*.035,y+.002,-.019,.0118,.0108,.0112),m,H1)}
    add(blob(s*.036,-.004,-.030,.0165,.044,.026),m,H1);add(blob(s*.026,-.022,-.032,.019,.030,.022),m,H1);
    add(seg(S([[.030,-.022,-.040],[.014,.004,-.034],[.004,.030,-.022],[.000,.050,-.0165]]),[.0160,.0128,.0108,.0072]),m,H1);
    add(blob(s*.0005,.0475,-.0225,.0052,.0080,.0022),new T.MeshStandardMaterial({color:col('#a87a62'),roughness:.4}),H1);
    add(seg(S([[.034,-.026,-.036],[.040,-.060,-.060],[.050,-.10,-.10]]),[.026,.0225,.026]),m,H1);
    const cuff=add(seg(S([[.046,-.086,-.086],[.062,-.14,-.15],[.10,-.25,-.30]]),[.0325,.040,.052]),M.slv,H1);
    if(s>0){const w=add(seg(S([[.0405,-.0635,-.0635],[.0445,-.077,-.0765]]),[.0272,.0272]),M.blk,H1);const f=add(new T.CylinderGeometry(.0155,.0155,.007,20),M.sat,H1);f.position.set(s*.0395,-.055,-.094);f.rotation.x=.9;const d=add(new T.CylinderGeometry(.0132,.0132,.008,20),M.gls,H1);d.position.copy(f.position);d.position.y+=.0004;d.position.z-=.0006;d.rotation.x=.9}return H1});
  // pillars, roof edge, lining, doors
  for(const s of[-1,1]){add(seg([[s*.90,.90,1.02],[s*.845,1.10,.78],[s*.76,1.32,.44],[s*.70,1.41,.12],[s*.70,1.43,-.4]],[.055,.042,.038,.042,.05]),M.lin);
    const d=sweep([[.0,.0]],0,1,1);d.dispose();const dp=new T.Shape();dp.moveTo(-.9,.32);dp.lineTo(1.05,.32);dp.lineTo(1.05,.885);dp.quadraticCurveTo(.6,.93,-.9,.95);const dg=new T.ExtrudeGeometry(dp,{depth:.05,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:4,curveSegments:10});dg.rotateY(-PI/2);const o=add(dg,M.dash);o.position.x=s>0?.93:-.86;
    const arm=add(rbox(.09,.05,.55,.022),M.pan);arm.position.set(s*.83,.70,.12);add(rbox(.02,.02,.16,.008),M.sat).position.set(s*.80,.80,.42);
    // outside mirrors
    const mg=new T.Group();mg.position.set(s*1.08,.965,.92);mg.rotation.y=s*.30;G.add(mg);const sh=rbox(.205,.125,.085,.04);CAB['m'+s]=add(sh,M.blk,mg);const gl=add(rbox(.178,.098,.008,.03),M.mir,mg);gl.position.z=-.0415;add(cylAB([-s*.06,-.04,0],[-s*.17,-.085,.02],.014,.018,8),M.blk,mg)}
  add(seg([[-.74,1.385,.30],[-.4,1.425,.36],[0,1.437,.38],[.4,1.425,.36],[.74,1.385,.30]],[.04,.045,.047,.045,.04]),M.lin);
  {const g=new T.PlaneGeometry(1.5,1.3,8,6).rotateX(PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,1.44-Math.pow(p.getX(i)/.75,4)*.05);g.translate(0,0,-.28);g.computeVertexNormals();add(g,M.lin)}
  {const mg=new T.Group();mg.position.set(.02,1.315,.40);mg.rotation.y=.36;mg.rotation.x=.05;G.add(mg);add(rbox(.235,.066,.024,.024),M.gls,mg);add(rbox(.220,.053,.006,.022),M.mir,mg).position.z=-.0125;add(cylAB([0,.03,.01],[0,.09,.03],.008,.012,8),M.gls,mg)}
  {const v=add(rbox(.36,.13,.014,.012),M.lin);v.position.set(.38,1.415,.20);v.rotation.x=1.42;const w=add(rbox(.36,.13,.014,.012),M.lin);w.position.set(-.38,1.415,.20);w.rotation.x=1.42}
  // bonnet with raised wings, painted like the car
  const hg=new T.PlaneGeometry(1.86,1.15,30,16).rotateX(-PI/2),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const x=hp.getX(i),t=(hp.getZ(i)+.575)/1.15,w=Math.abs(x);hp.setY(i,.885-.20*t*t+.055*Math.exp(-Math.pow((w-.70)/.13,2))*Math.sin(Math.min(1,.35+t)*PI*.62)-Math.pow(Math.max(0,w-.78)/.15,2)*.10+.012*(Math.abs(w-.34)<.03?1:0));hp.setZ(i,hp.getZ(i)+1.62-x*x*.10)}hg.computeVertexNormals();CAB.hm=shiny({color:col('#c0202a'),roughness:.22,metalness:.35,side:T.DoubleSide});CAB.hood=add(hg,CAB.hm);
  for(const s of[.05,.62])add(seg([[s,.925,1.06],[s-.20,.945,1.0],[s-.46,.942,.985]],[.006,.005,.004]),M.blk);
  // soft shade where parts meet
  const sg=cvs(8,64,g=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,8,64)}),sm=new T.MeshBasicMaterial({map:new T.CanvasTexture(sg),transparent:true,depthWrite:false});const s1=add(new T.PlaneGeometry(1.7,.16),sm);s1.rotation.y=PI;s1.position.set(0,.66,.676);
  G.traverse(o=>{o.frustumCulled=false});
}
function cabScreens(v){const k=Math.round(Math.abs(v.v)*3.6),n=P.nr&&P.nr.e.n>=0?C.names[P.nr.e.n]:'',g=CAB.c1.getContext('2d'),w=640,h=280,gear=v.v<-.4?'R':k<1?'N':''+Math.min(7,1+Math.floor(k/(v.K.max*3.6/6.4))),hh=(hour|0)+':'+String(hour%1*60|0).padStart(2,'0'),F=(s,b=600)=>`${b} ${s}px Inter,system-ui,sans-serif`;
  const go=target?Math.hypot(target.x-P.x,target.z-P.z):0,gt=go>950?(go/1000).toFixed(1)+' km':Math.round(go/10)*10+' m';
  g.fillStyle='#07090c';g.fillRect(0,0,w,h);const f=clamp(k/(v.K.max*3.6),0,1),gr=k<1?.1:clamp((k/(v.K.max*3.6/6.4))%1*.72+.24,.1,1);g.lineWidth=3;for(let i=0;i<=40;i++){const a=Math.PI*(1.13+i/40*.74),r=430,x=w/2+Math.cos(a)*r*.68,y=430+Math.sin(a)*r*.93,q=i%5?10:20,u=i/40<=gr;g.strokeStyle=i>33?(u?'#ff5a3c':'#6e2b22'):u?'#f2f4f5':'#4b5258';g.beginPath();g.moveTo(x,y);g.lineTo(x-Math.cos(a)*q,y-Math.sin(a)*q);g.stroke()}
  g.textAlign='center';g.fillStyle=P.over?'#ff6b5a':'#fff';g.font=F(112);g.fillText(k,w/2,168);g.fillStyle='#9aa3a9';g.font=F(20);g.fillText('km/h',w/2,196);
  g.strokeStyle='#7b848a';g.lineWidth=2;g.strokeRect(462,112,42,42);g.fillStyle='#fff';g.font=F(28,700);g.fillText(gear,483,143);if(P.lim){g.beginPath();g.arc(540,133,22,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=6;g.strokeStyle='#c4211f';g.stroke();g.fillStyle='#111';g.font=F(20,700);g.fillText(P.lim,540,140)}
  g.textAlign='left';g.fillStyle='#fff';g.font=F(30,700);if(target){const a=Math.atan2(target.x-P.x,target.z-P.z)-v.a;g.save();g.translate(96,130);g.rotate(-a);g.fillStyle='#f0a24a';g.beginPath();g.moveTo(0,-15);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.fill();g.restore();g.fillText(gt,118,141);g.font=F(17);g.fillStyle='#c3cacf';g.fillText((target.label||'').slice(0,22),82,172)}
  g.font=F(20);g.fillStyle='#c3cacf';g.fillText(hh,70,250);g.textAlign='center';g.fillText(n,w/2,250);g.textAlign='right';g.fillText(['N','NW','W','SW','S','SE','E','NE'][Math.round(((v.a+Math.PI)/(Math.PI/4))+80)%8],570,250);CAB.t1.needsUpdate=true;
  const q=CAB.c2.getContext('2d');q.save();q.beginPath();q.rect(0,44,480,220);q.clip();q.translate(0,44);drawMap(q,480,220,P.x,P.z,480/420,v.a+Math.PI,false);q.restore();q.fillStyle='#0a0d10';q.fillRect(0,0,480,46);q.fillRect(0,262,480,58);q.fillStyle='#fff';q.font=F(21);q.textAlign='left';q.fillText(n||'Kigali',18,31);q.textAlign='right';q.fillText(hh,462,31);q.textAlign='left';q.font=F(20);q.fillText(target?(target.label||'').slice(0,26):'Diskover Kigali',18,298);if(target){q.textAlign='right';q.fillStyle='#f0a24a';q.fillText(gt,462,298)}CAB.t2.needsUpdate=true}
function cabin(v,dt){const on=v&&!v.rb&&view==2&&!v.K.two&&v.kind!='race'&&!race&&v.kind!='bike';if(!on){if(CAB.on){CAB.on=0;CAB.g.visible=false;if(CAB.v)CAB.v.g.visible=true;CAB.v=null;document.body.classList.remove('cab')}return 0}
  if(!CAB.g)buildCab();if(CAB.v&&CAB.v!=v)CAB.v.g.visible=true;const k=CABK[v.kind]||[0,.06,0];if(!CAB.on||CAB.v!=v){CAB.on=1;CAB.v=v;CAB.t=0;CAB.g.visible=true;document.body.classList.add('cab');CAB.hood.visible=v.kind!='bus';CAB.hm.color.copy(v.kind=='police'?col('#f4f5f6'):v==moto&&save.color?col(save.color):col('#c9ccd0'));const b=P.body;if(b){if(b.skinC)CAB.M.skin.color.copy(b.skinC).lerp(col('#6b4a38'),.35);if(b.topC)CAB.M.slv.color.copy(b.topC).lerp(col('#23262c'),.55)}}
  v.g.visible=false;const G=CAB.g;G.matrix.copy(v.g.matrix).multiply(CAB.mt=(CAB.mt||new T.Matrix4()).makeTranslation(k[0],k[1],k[2]));G.matrixWorldNeedsUpdate=true;CAB.s=lerp(CAB.s||0,clamp((v.steer||0),-1,1),Math.min(1,dt*9));CAB.w.rotation.z=CAB.s*-1.25;
  CAB.M.mir.color.setScalar(lerp(1,.12,WORLD.night.value));if((CAB.t-=dt)<0){CAB.t=.12;cabScreens(v)}CAB.G=G;return 1}
