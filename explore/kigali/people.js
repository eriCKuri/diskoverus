'use strict';
// People: rigged public-domain characters (Quaternius), recoloured and posed here. Cars: public-domain bodies (Kayque Rotondo).
let ASSETS;const un=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
const RIG={},POOL={};
function initAssets(){
  for(const k in ASSETS.people){const a=ASSETS.people[k];if(a.of){const im=new Image(),map=new T.Texture(im);map.encoding=T.sRGBEncoding;map.flipY=false;map.anisotropy=Q?8:1;im.onload=()=>map.needsUpdate=true;im.src=a.tex;const m=RIG[a.of].mat.clone();m.map=map;RIG[k]={...RIG[a.of],mat:m};POOL[k]=[];continue}const f=(q,A,d)=>{const x=un(q,A),o=new Float32Array(x.length);for(let i=0;i<x.length;i++)o[i]=x[i]/d;return o},P=f(a.p,Int16Array,8000),N=f(a.n,Int8Array,127),U=f(a.u,Uint16Array,65535),w=un(a.w,Uint8Array),W=new Float32Array(w.length);for(let i=0;i<w.length;i+=4){const s=w[i]+w[i+1]+w[i+2]+w[i+3]||1;for(let j=0;j<4;j++)W[i+j]=w[i+j]/s}
    const im=new Image(),map=new T.Texture(im);map.encoding=T.sRGBEncoding;map.flipY=false;map.anisotropy=Q?8:1;im.onload=()=>map.needsUpdate=true;im.src=a.tex;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(un(a.j,Uint8Array)),4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.setIndex(new T.BufferAttribute(un(a.i,Uint16Array),1));
    const R=a.rest.map(q=>new T.Vector3(...q)),dn=(i,j)=>Math.atan2(R[i].y-R[j].y,Math.abs(R[j].x-R[i].x));RIG[k]={g,mat:new T.MeshLambertMaterial({map,color:new T.Color(1.42,1.4,1.36),skinning:true,alphaTest:.42,side:T.DoubleSide}),rest:R,aU:dn(7,8),aF:dn(8,9)};POOL[k]=[]}
}
function newBody(k){const r=RIG[k],b=r.rest.map(()=>{const o=new T.Bone();o.matrixAutoUpdate=false;return o}),m=new T.SkinnedMesh(r.g,r.mat);m.frustumCulled=false;m.castShadow=Q>0;m.bindMode='detached';m.bind(new T.Skeleton(b,r.rest.map(v=>new T.Matrix4().makeTranslation(-v.x,-v.y,-v.z))),new T.Matrix4());scene.add(m);return{k,m,b}}
const FEM=['wCasual','wKit','wSuit','wShirt','wOchre','wKit','wCoral','wDress'],MEN=['mShirt','mKit','mCasual','mRust','mWhite','mKit2','mSuit','mHood'];
const _D=[...Array(20)].map(()=>new T.Quaternion()),_P=[...Array(20)].map(()=>new T.Vector3()),_x=new T.Quaternion(),_z=new T.Quaternion(),_y=new T.Quaternion(),AX=new T.Vector3(1,0,0),AZ=new T.Vector3(0,0,1),AY=new T.Vector3(0,1,0),_bm=new T.Matrix4(),_u1=new T.Vector3(1,1,1);
const rx=(q,a)=>q.multiply(_x.setFromAxisAngle(AX,a)),rz=(q,a)=>q.multiply(_z.setFromAxisAngle(AZ,a)),ry_=(q,a)=>q.multiply(_y.setFromAxisAngle(AY,a));
function poseBody(p,base){     // bones: 0 hips 1-3 spine 4 neck 5 head 6-9 left arm 10-13 right arm 14-16 left leg 17-19 right leg
  const b=p.body,r=RIG[b.k],R=r.rest,bike=p.pose=='bike',ride=p.pose=='ride'||bike,sit=p.pose=='sit',still=ride||sit||p.pose=='fall',run=p.v>3,amp=still?0:Math.min(run?.95:.62,p.v*.42),w=Math.sin(p.ph),bob=still?0:Math.abs(Math.cos(p.ph))*.035*Math.min(1,p.v),lean=bike?.5:ride?(p.pill?.05:.2):run?.2:.03,D=_D;
  D[0].identity();if(!still)ry_(D[0],-w*.12*Math.min(1,p.v));D[1].identity();rx(D[1],lean*.5);D[2].copy(D[1]);rx(D[2],lean*.3);D[3].copy(D[2]);rx(D[3],lean*.2);if(!still)ry_(D[3],w*.16*Math.min(1,p.v));D[4].identity();rx(D[4],lean*.5);D[5].identity();rx(D[5],ride?.02:Math.sin(clock*.6+p.ph0)*.05);ry_(D[5],still?0:Math.sin(clock*.35+p.ph0)*.3);
  for(const[S,a0,sg]of[[1,6,1],[-1,10,-1]]){const side=Math.sign(R[a0+1].x)||S;D[a0].copy(D[3]);const R1=S>0,eatK=p.eat?Math.max(0,Math.sin(clock*.55+p.ph0*3+(R1?0:2.2)))**6:0,wave=p.wave&&R1,ph=w*(S>0?1:-1),up=wave?-2.85+Math.sin(clock*7)*.2:p.reach?-2.7:p.talk?(R1?-.62+Math.sin(clock*2.3)*.12:-.38):p.eat?-.72-eatK*.25:bike&&!p.pill?-1.02:ride&&!p.pill?-.98:ride||sit?-.8:-ph*amp*.85,fo=wave?-.25:p.reach?-.2:p.talk?(R1?-1.25+Math.sin(clock*3.1)*.22:-1.5):p.eat?-.92-eatK*1.15:bike&&!p.pill?-.18:ride&&!p.pill?-.42:sit||ride?-.75:run?-1.35:-.22-Math.max(0,ph)*amp*.5,spread=ride&&!p.pill?1.3:1.42;
    D[a0+1].copy(D[3]);rx(D[a0+1],up);rz(D[a0+1],-side*(spread-r.aU));D[a0+2].copy(D[3]);rx(D[a0+2],up+fo);rz(D[a0+2],-side*((ride&&!p.pill?1.62:1.5)-r.aF));D[a0+3].copy(D[a0+2])}
  for(const[S,l]of[[1,14],[-1,17]]){const side=Math.sign(R[l].x)||S,ph=w*(S>0?-1:1),pd=(p.ped||0)+(S>0?Math.PI:0);let th,kn;if(bike){th=-.98+Math.sin(pd)*.4;kn=1.15-Math.sin(pd+.8)*.5}else if(ride||sit){th=-1.22;kn=ride?1.42:1.25}else{th=-ph*amp;kn=Math.max(0,ph<0?-ph*.35:Math.cos(p.ph)*(S>0?-1:1)>0?ph*1.1:ph*.75)*amp*1.6+.05}
    D[l].copy(D[0]);if(ride&&!bike)rz(D[l],side*.26);rx(D[l],th);D[l+1].copy(D[l]);rx(D[l+1],kn);D[l+2].copy(D[l+1]);rx(D[l+2],still?-(th+kn)*.9:-(th+kn)*.55)}
  const hy=ride||sit?-R[0].y:bob-(run?.04:0);_P[0].set(R[0].x,R[0].y+hy,R[0].z*(ride||sit?.2:1));for(let i=1;i<20;i++){const q=ASSETS.par[i];_P[i].copy(R[i]).sub(R[q]).applyQuaternion(D[q]).add(_P[q])}
  for(let i=0;i<20;i++)b.b[i].matrixWorld.multiplyMatrices(base,_bm.compose(_P[i],D[i],_u1));return b.b[5].matrixWorld}
const ATT={};
function initPeople(){const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:10,specular:0x141414}),gloss=new T.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x666666}),D=peopleParts();for(const k of['short','afro','braids','wrap','helmet','visor','bag']){const m=new T.InstancedMesh(bake(D[k]),k=='helmet'||k=='visor'?gloss:mat,PMAX);m.frustumCulled=false;m.castShadow=Q>0;m.setColorAt(0,col('#fff'));m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);PARTS[k]=m;scene.add(m)}initAssets()}
const FAR2=[70,110,190][Q],MAXB=[12,20,60][Q];
function drawPeople(){
  const n={};for(const k in PARTS)n[k]=0;const put=(k,m,c)=>{const M=PARTS[k];if(n[k]>=PMAX)return;M.setMatrixAt(n[k],m);M.setColorAt(n[k]++,c)};let blobs=0,cnt=0;
  const L=people.filter(p=>{p._d=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);return !p.hide&&p._d<FAR2}).sort((a,b)=>a._d-b._d).slice(0,MAXB),S=new Set(L);
  for(const k in POOL)for(const b of POOL[k])if(b.p&&!S.has(b.p)){b.p.body=null;b.p=null;b.m.visible=false}
  for(const p of L){if(!p.body){const P2=POOL[p.model];let b=P2.find(b=>!b.p);if(!b){b=newBody(p.model);P2.push(b)}b.p=p;p.body=b;b.m.visible=true}
    p.body.m.castShadow=Q>0&&p._d<(Q==2?60:22);const fall=p.pose=='fall';if(p.base)_a.multiplyMatrices(p.base,L4(_b,p.ox||0,p.oy,p.oz));else L4(_a,p.x,p.y+(fall?.22:0),p.z,0,p.a,0);if(fall){_c.makeRotationX(-1.5);_a.multiply(_c)}_b.makeScale(p.h,p.h,p.h);_a.multiply(_b);
    const hd=poseBody(p,_a),r=RIG[p.model];_c.makeTranslation(0,.125,.022);const H2=new T.Matrix4().multiplyMatrices(hd,_c);H2.multiply(_b.makeScale(.93,.93,.98));
    if(p.helmet){H2.multiply(_b.makeScale(1.02,1.02,1.0));put('helmet',H2,p.helmetC);put('visor',H2,p.vis)}
    if(p.bag){const t=new T.Matrix4().multiplyMatrices(p.body.b[2].matrixWorld,_c.makeTranslation(0,.12,-.02));put('bag',t,p.bagC)}
    if(BLOB.p&&!p.base&&blobs<PMAX){_a.makeScale(.9,1,.9);_a.setPosition(p.x,p.y+.04,p.z);BLOB.p.setMatrixAt(blobs++,_a)}}
  if(BLOB.p){BLOB.p.count=blobs;BLOB.p.instanceMatrix.needsUpdate=true}
  for(const k in PARTS){const M=PARTS[k];M.count=n[k];M.instanceMatrix.needsUpdate=true;if(M.instanceColor)M.instanceColor.needsUpdate=true}
}

// ---------- cars from the free pack
const NOLAMP=new T.BufferGeometry();NOLAMP.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));NOLAMP.setAttribute('uv',new T.BufferAttribute(new Float32Array(6),2));
function assetCar(key,sy=1,sr=1){
  const a=ASSETS.cars[key],geo=(o)=>{const p=un(o.p,Int16Array),n=un(o.n,Int8Array),P=new Float32Array(p.length),N=new Float32Array(n.length);for(let i=0;i<p.length;i+=3){P[i]=p[i]/4000;P[i+1]=p[i+1]/4000*sy+(sr-1)*a.w[0][4];P[i+2]=p[i+2]/4000;for(let j=0;j<3;j++)N[i+j]=n[i+j]/127}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));if(o.u)g.setAttribute('uv',new T.BufferAttribute(un(o.u,Float32Array),2));g.setIndex(new T.BufferAttribute(un(o.i,Uint16Array),1));
      if(o.c){const c=un(o.c,Uint8Array),C2=new Float32Array(c.length);for(let i=0;i<c.length;i++){const v=c[i]/255;C2[i]=v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)}g.setAttribute('color',new T.BufferAttribute(C2,3))}return g},
    im=new Image();const map=new T.Texture(im);map.encoding=T.sRGBEncoding;map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;im.onload=()=>map.needsUpdate=true;im.src=a.tex;
  const wr=a.w[0][4]*sr,wheel=carWheel(wr,a.w[0][5]*1.05),wheels=a.w.map(w=>[w[1],w[2]*sr,w[3],w[3]>0]),glass=geo(a.glass),trim=geo(a.trim).toNonIndexed(),g2=glass.toNonIndexed(),K=new Float32Array(g2.attributes.position.array.length);for(let i=0;i<K.length;i+=3){K[i]=.006;K[i+1]=.01;K[i+2]=.014}g2.deleteAttribute('uv');g2.setAttribute('color',new T.BufferAttribute(K,3));trim.deleteAttribute('uv');
  return{paint:geo(a.body),lamp:a.lamp?geo(a.lamp):NOLAMP,dark:mergeBaked([trim,g2]),wheels,wheel,map,light:null}}
function carPaint(map,color){const m=shiny({color:col(color),map,roughness:.26,metalness:.2});m.k=1.15;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor=vec4(1.,1.,1.,opacity);').replace('#include <map_fragment>','vec4 tx=mapTexelToLinear(texture2D(map,vUv));float pm=clamp((tx.a-.16)/.84,0.,1.);diffuseColor.rgb=tx.rgb*mix(vec3(1.),diffuse,pm);')};return m}
